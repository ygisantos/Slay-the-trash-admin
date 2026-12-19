import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  getCookieValue,
  getSessionUsername,
  safeNextPath,
  sameOrigin,
  verifySessionToken,
} from './session';

const ORIGINAL_SECRET = process.env.ADMIN_SESSION_SECRET;

beforeAll(() => {
  process.env.ADMIN_SESSION_SECRET = 'test-admin-session-secret';
});

afterAll(() => {
  if (ORIGINAL_SECRET === undefined) {
    delete process.env.ADMIN_SESSION_SECRET;
  } else {
    process.env.ADMIN_SESSION_SECRET = ORIGINAL_SECRET;
  }
});

describe('admin sessions', () => {
  it('signs and verifies a session token', () => {
    const now = 1_800_000_000;
    const token = createSessionToken('admin', now);
    const payload = verifySessionToken(token, now + 5);

    expect(payload).toEqual({
      sub: 'admin',
      exp: now + SESSION_TTL_SECONDS,
    });
  });

  it('rejects a tampered token', () => {
    const token = createSessionToken('admin', 1_800_000_000);
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

    expect(verifySessionToken(tampered, 1_800_000_001)).toBeNull();
  });

  it('rejects an expired token', () => {
    const now = 1_800_000_000;
    const token = createSessionToken('admin', now);

    expect(verifySessionToken(token, now + SESSION_TTL_SECONDS + 1)).toBeNull();
  });

  it('builds secure and local session cookies', () => {
    const token = createSessionToken('admin', 1_800_000_000);
    const secure = buildSessionCookie(token, true);
    const local = buildSessionCookie(token, false);
    const cleared = buildClearSessionCookie(true);

    expect(secure).toContain(`${SESSION_COOKIE}=`);
    expect(secure).toContain('HttpOnly');
    expect(secure).toContain('SameSite=Lax');
    expect(secure).toContain('Secure');
    expect(local).not.toContain('; Secure');
    expect(cleared).toContain('Max-Age=0');
    expect(cleared).toContain('Secure');
  });

  it('reads the session username from a Cookie header', () => {
    const token = createSessionToken('admin', 1_800_000_000);
    const request = new Request('https://admin.example.com/game/dashboard', {
      headers: {
        cookie: `other=1; ${SESSION_COOKIE}=${token}`,
      },
    });

    expect(getCookieValue(request.headers.get('cookie'), SESSION_COOKIE)).toBe(
      token,
    );
    expect(getSessionUsername(request)).toBe('admin');
  });

  it('only accepts local next paths', () => {
    expect(safeNextPath('/game/users?search=test')).toBe(
      '/game/users?search=test',
    );
    expect(safeNextPath('//evil.example')).toBe('/game/dashboard');
    expect(safeNextPath('https://evil.example')).toBe('/game/dashboard');
    expect(safeNextPath('/api/admin/users')).toBe('/game/dashboard');
    expect(safeNextPath('/admin/login')).toBe('/game/dashboard');
    expect(safeNextPath('/game/users\\..\\x')).toBe('/game/dashboard');
    expect(safeNextPath('/game/users\nx')).toBe('/game/dashboard');
    expect(safeNextPath(null)).toBe('/game/dashboard');
  });

  it('requires a matching origin for state-changing requests', () => {
    const matching = new Request('https://admin.example.com/api/admin/users', {
      method: 'POST',
      headers: { origin: 'https://admin.example.com' },
    });
    const mismatched = new Request(
      'https://admin.example.com/api/admin/users',
      {
        method: 'POST',
        headers: { origin: 'https://evil.example' },
      },
    );
    const missing = new Request('https://admin.example.com/api/admin/users', {
      method: 'POST',
    });
    const forwarded = new Request(
      'http://internal-admin/api/admin/users',
      {
        method: 'POST',
        headers: {
          origin: 'https://admin.example.com',
          'x-forwarded-host': 'admin.example.com',
          'x-forwarded-proto': 'https',
        },
      },
    );

    expect(sameOrigin(matching)).toBe(true);
    expect(sameOrigin(mismatched)).toBe(false);
    expect(sameOrigin(missing)).toBe(false);
    expect(sameOrigin(forwarded)).toBe(true);
  });
});
