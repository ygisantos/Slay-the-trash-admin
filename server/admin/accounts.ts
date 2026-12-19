import {
  BlobNotFoundError,
  BlobPreconditionFailedError,
  get,
  put,
} from '@vercel/blob';

import {
  hashAdminPassword,
  validateAdminPassword,
  verifyAdminPassword,
} from './password.js';
import type {
  AdminAccountRecord,
  AdminAccountsFile,
  AdminPublicAccount,
} from './types.js';

const ADMIN_ACCOUNTS_PATH = 'admin/accounts-v1.json';
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._@-]{2,63}$/;
const MAX_UPDATE_ATTEMPTS = 5;

export class AdminAccountError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'AdminAccountError';
    this.status = status;
  }
}

export function normalizeAdminUsername(value: string): string {
  return value.trim().toLowerCase();
}

function validateAdminUsername(username: string): void {
  if (!USERNAME_PATTERN.test(username)) {
    throw new AdminAccountError(
      'Admin username must be 3–64 characters using letters, numbers, dots, underscores, @, or hyphens.',
    );
  }
}

function publicAccount(account: AdminAccountRecord): AdminPublicAccount {
  return {
    username: account.username,
    disabled: account.disabled,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
    lastLoginAt: account.lastLoginAt,
  };
}

function assertValidFile(value: unknown): asserts value is AdminAccountsFile {
  if (
    !value ||
    typeof value !== 'object' ||
    !Array.isArray((value as AdminAccountsFile).admins)
  ) {
    throw new Error('The admin account store is malformed.');
  }
}

async function readAdminAccountsFile(): Promise<{
  data: AdminAccountsFile;
  etag: string | null;
}> {
  try {
    const result = await get(ADMIN_ACCOUNTS_PATH, {
      access: 'private',
      useCache: false,
    });

    if (!result || result.statusCode !== 200) {
      return { data: { version: 1, admins: [] }, etag: null };
    }

    const text = await new Response(result.stream).text();
    const parsed: unknown = JSON.parse(text);
    assertValidFile(parsed);

    return { data: parsed, etag: result.blob.etag };
  } catch (error) {
    if (error instanceof BlobNotFoundError) {
      return { data: { version: 1, admins: [] }, etag: null };
    }

    throw error;
  }
}

async function writeAdminAccountsFile(
  data: AdminAccountsFile,
  etag: string | null,
): Promise<void> {
  await put(ADMIN_ACCOUNTS_PATH, JSON.stringify(data, null, 2), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: Boolean(etag),
    cacheControlMaxAge: 60,
    contentType: 'application/json',
    ...(etag ? { ifMatch: etag } : {}),
  });
}

async function updateAdminAccounts<T>(
  mutator: (data: AdminAccountsFile) => {
    data: AdminAccountsFile;
    result: T;
  },
): Promise<T> {
  for (let attempt = 0; attempt < MAX_UPDATE_ATTEMPTS; attempt += 1) {
    const current = await readAdminAccountsFile();
    const draft = structuredClone(current.data);
    const { data: next, result } = mutator(draft);

    try {
      await writeAdminAccountsFile(next, current.etag);
      return result;
    } catch (error) {
      if (
        error instanceof BlobPreconditionFailedError &&
        attempt < MAX_UPDATE_ATTEMPTS - 1
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error('The admin account store changed repeatedly. Please try again.');
}

function findAccount(
  data: AdminAccountsFile,
  username: string,
): AdminAccountRecord | undefined {
  return data.admins.find((account) => account.username === username);
}

export async function listPublicAdminAccounts(): Promise<
  AdminPublicAccount[]
> {
  const { data } = await readAdminAccountsFile();

  return data.admins
    .map(publicAccount)
    .sort((left, right) => left.username.localeCompare(right.username));
}

export async function getAdminAccount(
  username: string,
): Promise<AdminAccountRecord | null> {
  const normalized = normalizeAdminUsername(username);
  const { data } = await readAdminAccountsFile();
  return findAccount(data, normalized) ?? null;
}

export async function authenticateAdmin(
  username: string,
  password: string,
): Promise<AdminAccountRecord | null> {
  const normalized = normalizeAdminUsername(username);
  const account = await getAdminAccount(normalized);

  if (
    !account ||
    account.disabled ||
    !verifyAdminPassword(
      password,
      account.passwordHash,
      account.passwordSalt,
    )
  ) {
    return null;
  }

  return account;
}

export async function touchAdminLastLogin(username: string): Promise<void> {
  const normalized = normalizeAdminUsername(username);

  await updateAdminAccounts((data) => {
    const account = findAccount(data, normalized);

    if (!account) {
      throw new AdminAccountError('Admin account not found.', 404);
    }

    const now = new Date().toISOString();
    account.lastLoginAt = now;
    account.updatedAt = now;

    return {
      data,
      result: undefined,
    };
  });
}

export async function createAdminAccount(input: {
  username: string;
  password: string;
}): Promise<AdminPublicAccount> {
  const username = normalizeAdminUsername(input.username);
  validateAdminUsername(username);
  validateAdminPassword(input.password);
  const credentials = hashAdminPassword(input.password);

  return updateAdminAccounts((data) => {
    if (findAccount(data, username)) {
      throw new AdminAccountError(
        'That admin username is already in use.',
        409,
      );
    }

    const now = new Date().toISOString();
    const account: AdminAccountRecord = {
      username,
      passwordHash: credentials.passwordHash,
      passwordSalt: credentials.passwordSalt,
      disabled: false,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null,
    };

    data.admins.push(account);

    return {
      data,
      result: publicAccount(account),
    };
  });
}

export async function setAdminDisabled(
  actorUsername: string,
  targetUsername: string,
  disabled: boolean,
): Promise<AdminPublicAccount> {
  const actor = normalizeAdminUsername(actorUsername);
  const target = normalizeAdminUsername(targetUsername);

  return updateAdminAccounts((data) => {
    const account = findAccount(data, target);

    if (!account) {
      throw new AdminAccountError('Admin account not found.', 404);
    }

    if (disabled && target === actor) {
      throw new AdminAccountError('You cannot disable your own admin account.');
    }

    const activeAdmins = data.admins.filter((entry) => !entry.disabled);

    if (disabled && !account.disabled && activeAdmins.length <= 1) {
      throw new AdminAccountError('At least one active admin must remain.');
    }

    account.disabled = disabled;
    account.updatedAt = new Date().toISOString();

    return {
      data,
      result: publicAccount(account),
    };
  });
}

export async function removeAdminAccount(
  actorUsername: string,
  targetUsername: string,
): Promise<void> {
  const actor = normalizeAdminUsername(actorUsername);
  const target = normalizeAdminUsername(targetUsername);

  await updateAdminAccounts((data) => {
    const account = findAccount(data, target);

    if (!account) {
      throw new AdminAccountError('Admin account not found.', 404);
    }

    if (target === actor) {
      throw new AdminAccountError('You cannot remove your own admin account.');
    }

    const activeAdmins = data.admins.filter((entry) => !entry.disabled);

    if (!account.disabled && activeAdmins.length <= 1) {
      throw new AdminAccountError('At least one active admin must remain.');
    }

    return {
      data: {
        ...data,
        admins: data.admins.filter((entry) => entry.username !== target),
      },
      result: undefined,
    };
  });
}

export async function resetAdminPassword(
  username: string,
  newPassword: string,
): Promise<void> {
  const normalized = normalizeAdminUsername(username);
  validateAdminPassword(newPassword);
  const credentials = hashAdminPassword(newPassword);

  await updateAdminAccounts((data) => {
    const account = findAccount(data, normalized);

    if (!account) {
      throw new AdminAccountError('Admin account not found.', 404);
    }

    account.passwordHash = credentials.passwordHash;
    account.passwordSalt = credentials.passwordSalt;
    account.updatedAt = new Date().toISOString();

    return {
      data,
      result: undefined,
    };
  });
}

export async function changeOwnAdminPassword(
  username: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const normalized = normalizeAdminUsername(username);
  validateAdminPassword(newPassword);

  await updateAdminAccounts((data) => {
    const account = findAccount(data, normalized);

    if (!account) {
      throw new AdminAccountError('Admin account not found.', 404);
    }

    if (
      !verifyAdminPassword(
        currentPassword,
        account.passwordHash,
        account.passwordSalt,
      )
    ) {
      throw new AdminAccountError('Current password is incorrect.');
    }

    if (currentPassword === newPassword) {
      throw new AdminAccountError(
        'New password must be different from the current password.',
      );
    }

    const credentials = hashAdminPassword(newPassword);
    account.passwordHash = credentials.passwordHash;
    account.passwordSalt = credentials.passwordSalt;
    account.updatedAt = new Date().toISOString();

    return {
      data,
      result: undefined,
    };
  });
}
