import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'slay_admin_session';
export const SESSION_TTL_SECONDS = 12 * 60 * 60;

interface SessionPayload {
  sub: string;
  exp: number;
}

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET is not configured.');
  }

  return secret;
}

function base64UrlJson(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

export function getCookieValue(
  cookieHeader: string | null,
  name: string,
): string | null {
  if (!cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');

    if (separator < 0) {
      continue;
    }

    const key = part.slice(0, separator).trim();

    if (key === name) {
      return part.slice(separator + 1).trim();
    }
  }

  return null;
}

export function createSessionToken(
  username: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const payload = base64UrlJson(
    JSON.stringify({
      sub: username,
      exp: nowSeconds + SESSION_TTL_SECONDS,
    } satisfies SessionPayload),
  );
  const signature = createHmac('sha256', sessionSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

export function verifySessionToken(
  token: string | null,
  nowSeconds = Math.floor(Date.now() / 1000),
): SessionPayload | null {
  if (!token) {
    return null;
  }

  const separator = token.lastIndexOf('.');

  if (separator <= 0 || separator === token.length - 1) {
    return null;
  }

  const payloadPart = token.slice(0, separator);
  const signaturePart = token.slice(separator + 1);
  const expected = createHmac('sha256', sessionSecret())
    .update(payloadPart)
    .digest('base64url');
  const actualBuffer = Buffer.from(signaturePart, 'base64url');
  const expectedBuffer = Buffer.from(expected, 'base64url');

  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadPart, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;

    if (
      typeof payload.sub !== 'string' ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSeconds
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function getSessionUsername(request: Request): string | null {
  const token = getCookieValue(
    request.headers.get('cookie'),
    SESSION_COOKIE,
  );

  return verifySessionToken(token)?.sub ?? null;
}

export function buildSessionCookie(token: string, secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];

  if (secure) {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export function buildClearSessionCookie(secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];

  if (secure) {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto');

  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }

  return new URL(request.url).protocol === 'https:';
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');

  if (!origin) {
    return false;
  }

  try {
    const originUrl = new URL(origin);
    const forwardedHost = request.headers.get('x-forwarded-host');
    const forwardedProto = request.headers.get('x-forwarded-proto');
    const requestUrl = new URL(request.url);
    const expectedHost = forwardedHost
      ? forwardedHost.split(',')[0].trim()
      : requestUrl.host;
    const expectedProto = forwardedProto
      ? forwardedProto.split(',')[0].trim()
      : requestUrl.protocol.replace(':', '');

    return (
      originUrl.protocol === `${expectedProto}:` &&
      originUrl.host === expectedHost
    );
  } catch {
    return false;
  }
}

export function safeNextPath(
  value: string | null | undefined,
  fallback = '/game/dashboard',
): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.startsWith('/api/') ||
    value.startsWith('/admin/login') ||
    value.includes('\\') ||
    /[\r\n]/.test(value)
  ) {
    return fallback;
  }

  return value;
}
