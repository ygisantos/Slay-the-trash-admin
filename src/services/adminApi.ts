export interface AdminAccount {
  username: string;
  disabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

interface ErrorPayload {
  error?: string;
}

function loginRedirect(): never {
  const current = `${window.location.pathname}${window.location.search}`;
  const target = `/admin/login?next=${encodeURIComponent(current)}`;
  window.location.assign(target);
  throw new Error('Redirecting to admin sign-in.');
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 401) {
    loginRedirect();
  }

  let payload: unknown = {};

  try {
    payload = await response.json();
  } catch {
    // Keep the HTTP status as the fallback error detail.
  }

  if (!response.ok) {
    throw new Error(
      (payload as ErrorPayload).error ?? 'The admin request could not be completed.',
    );
  }

  return payload as T;
}

export async function fetchAdminMe(): Promise<AdminAccount> {
  const payload = await request<{ admin: AdminAccount }>('/api/admin/me');
  return payload.admin;
}

export async function fetchAdminAccounts(): Promise<AdminAccount[]> {
  const payload = await request<{ admins: AdminAccount[] }>(
    '/api/admin/users',
  );
  return payload.admins;
}

export async function createAdminAccount(input: {
  username: string;
  password: string;
}): Promise<AdminAccount> {
  const payload = await request<{ admin: AdminAccount }>('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return payload.admin;
}

export async function setAdminDisabled(
  username: string,
  disabled: boolean,
): Promise<AdminAccount> {
  const payload = await request<{ admin: AdminAccount }>('/api/admin/users', {
    method: 'PATCH',
    body: JSON.stringify({ username, disabled }),
  });

  return payload.admin;
}

export async function deleteAdminAccount(username: string): Promise<void> {
  await request<{ ok: boolean }>(
    `/api/admin/users?username=${encodeURIComponent(username)}`,
    {
      method: 'DELETE',
    },
  );
}

export async function changeAdminPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await request<{ ok: boolean }>('/api/admin/password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function signOutAdmin(): Promise<void> {
  const response = await fetch('/api/admin/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  });

  if (!response.ok && response.status !== 401) {
    throw new Error('Could not sign out. Please try again.');
  }
}
