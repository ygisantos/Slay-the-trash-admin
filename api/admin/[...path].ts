import { logAdminActivity } from '../../server/admin/activity.js';
import {
  AdminAccountError,
  authenticateAdmin,
  changeOwnAdminPassword,
  createAdminAccount,
  getAdminAccount,
  listPublicAdminAccounts,
  normalizeAdminUsername,
  removeAdminAccount,
  setAdminDisabled,
  touchAdminLastLogin,
} from '../../server/admin/accounts.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  getSessionUsername,
  isSecureRequest,
  safeNextPath,
  sameOrigin,
} from '../../server/admin/session.js';
import type { AdminAccountRecord } from '../../server/admin/types.js';

const LOGIN_PATH = '/admin/login';

class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function json(
  data: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

function clearSessionHeaders(request: Request): HeadersInit {
  return {
    'set-cookie': buildClearSessionCookie(isSecureRequest(request)),
  };
}

async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new ApiError('Invalid request body.', 400);
  }
}

function requiredString(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(`${label} is required.`, 400);
  }

  return value;
}

function loginRedirect(
  request: Request,
  error: string | null,
  next: string,
  cookie?: string,
): Response {
  const nextPath = safeNextPath(next);
  const headers: Record<string, string> = {
    location: nextPath,
    'cache-control': 'no-store',
  };

  if (error) {
    const target = new URL(LOGIN_PATH, request.url);
    target.searchParams.set('error', error);
    target.searchParams.set('next', nextPath);
    headers.location = `${target.pathname}${target.search}`;
  }

  if (cookie) {
    headers['set-cookie'] = cookie;
  }

  return new Response(null, { status: 303, headers });
}

async function login(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  let username = '';
  let password = '';
  let next = '/game/dashboard';

  try {
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as {
        username?: unknown;
        password?: unknown;
        next?: unknown;
      };
      username = typeof body.username === 'string' ? body.username : '';
      password = typeof body.password === 'string' ? body.password : '';
      next = typeof body.next === 'string' ? body.next : next;
    } else {
      const body = await request.formData();
      username = String(body.get('username') ?? '');
      password = String(body.get('password') ?? '');
      next = String(body.get('next') ?? next);
    }
  } catch {
    return loginRedirect(request, 'unavailable', next);
  }

  if (!username.trim() || !password) {
    return loginRedirect(request, 'missing', next);
  }

  try {
    const admin = await authenticateAdmin(username, password);

    if (!admin) {
      return loginRedirect(request, 'invalid', next);
    }

    try {
      await touchAdminLastLogin(admin.username);
    } catch (error) {
      console.error('Could not update admin last login.', error);
    }

    await logAdminActivity(admin.username, 'Administrator signed in');

    const token = createSessionToken(admin.username);
    return loginRedirect(
      request,
      null,
      next,
      buildSessionCookie(token, isSecureRequest(request)),
    );
  } catch (error) {
    console.error('Admin login failed.', error);
    return loginRedirect(request, 'unavailable', next);
  }
}

async function logout(
  request: Request,
  actor: AdminAccountRecord,
): Promise<Response> {
  await logAdminActivity(actor.username, 'Administrator signed out');

  return json({ ok: true }, 200, clearSessionHeaders(request));
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const route = url.pathname
    .replace(/^\/api\/admin\/?/, '')
    .replace(/\/+$/, '');
  const segments = route ? route.split('/') : [];

  if (
    request.method !== 'GET' &&
    request.method !== 'HEAD' &&
    !sameOrigin(request)
  ) {
    return json({ error: 'Request origin is not allowed.' }, 403);
  }

  if (request.method === 'POST' && segments[0] === 'login') {
    return login(request);
  }

  const sessionUsername = getSessionUsername(request);

  if (!sessionUsername) {
    return json(
      { error: 'Authentication required.' },
      401,
      clearSessionHeaders(request),
    );
  }

  let actor: AdminAccountRecord | null;

  try {
    actor = await getAdminAccount(sessionUsername);
  } catch (error) {
    console.error('Could not read the admin account store.', error);
    return json({ error: 'Admin sign-in is unavailable.' }, 503);
  }

  if (!actor || actor.disabled) {
    return json(
      { error: 'Admin access is no longer active.' },
      401,
      clearSessionHeaders(request),
    );
  }

  if (request.method === 'POST' && segments[0] === 'logout') {
    return logout(request, actor);
  }

  if (request.method === 'GET' && segments.length === 1 && segments[0] === 'me') {
    return json({
      admin: {
        username: actor.username,
        disabled: actor.disabled,
        createdAt: actor.createdAt,
        updatedAt: actor.updatedAt,
        lastLoginAt: actor.lastLoginAt,
      },
    });
  }

  if (
    request.method === 'POST' &&
    segments.length === 1 &&
    segments[0] === 'password'
  ) {
    const body = await readJson<{
      currentPassword?: unknown;
      newPassword?: unknown;
    }>(request);
    await changeOwnAdminPassword(
      actor.username,
      requiredString(body.currentPassword, 'Current password'),
      requiredString(body.newPassword, 'New password'),
    );
    await logAdminActivity(actor.username, 'Administrator changed their password');
    return json({ ok: true });
  }

  if (request.method === 'GET' && segments.length === 1 && segments[0] === 'users') {
    const admins = await listPublicAdminAccounts();
    return json({ admins });
  }

  if (request.method === 'POST' && segments.length === 1 && segments[0] === 'users') {
    const body = await readJson<{ username?: unknown; password?: unknown }>(
      request,
    );
    const username = normalizeAdminUsername(
      requiredString(body.username, 'Username'),
    );
    const admin = await createAdminAccount({
      username,
      password: requiredString(body.password, 'Password'),
    });

    await logAdminActivity(
      actor.username,
      `Administrator created the admin account "${admin.username}"`,
    );

    return json({ admin }, 201);
  }

  if (
    ['PATCH', 'DELETE'].includes(request.method) &&
    segments.length === 1 &&
    segments[0] === 'users'
  ) {
    if (request.method === 'DELETE') {
      const target = normalizeAdminUsername(
        requiredString(url.searchParams.get('username'), 'Username'),
      );

      await removeAdminAccount(actor.username, target);
      await logAdminActivity(
        actor.username,
        `Administrator removed the admin account "${target}"`,
      );
      return json({ ok: true });
    }

    const body = await readJson<{
      username?: unknown;
      disabled?: unknown;
    }>(request);
    const target = normalizeAdminUsername(
      requiredString(body.username, 'Username'),
    );

    if (typeof body.disabled !== 'boolean') {
      throw new ApiError('Disabled must be true or false.', 400);
    }

    const admin = await setAdminDisabled(actor.username, target, body.disabled);
    await logAdminActivity(
      actor.username,
      `Administrator ${body.disabled ? 'disabled' : 'enabled'} the admin account "${target}"`,
    );

    return json({ admin });
  }

  return json({ error: 'Not found.' }, 404);
}

async function safeHandle(request: Request): Promise<Response> {
  try {
    return await handle(request);
  } catch (error) {
    if (error instanceof ApiError || error instanceof AdminAccountError) {
      return json({ error: error.message }, error.status);
    }

    console.error('Admin API request failed.', error);
    return json({ error: 'The request could not be completed.' }, 500);
  }
}

export function GET(request: Request): Promise<Response> {
  return safeHandle(request);
}

export function POST(request: Request): Promise<Response> {
  return safeHandle(request);
}

export function PATCH(request: Request): Promise<Response> {
  return safeHandle(request);
}

export function DELETE(request: Request): Promise<Response> {
  return safeHandle(request);
}
