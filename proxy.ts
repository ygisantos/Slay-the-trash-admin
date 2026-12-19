import { next } from '@vercel/functions';

import { renderLoginPage } from './server/admin/loginPage.js';
import {
  getSessionUsername,
  safeNextPath,
} from './server/admin/session.js';

const LOGIN_PATH = '/admin/login';
const LOGIN_API = '/api/admin/login';

function loginPageResponse(input: {
  error?: string | null;
  next?: string | null;
}): Response {
  return new Response(renderLoginPage(input), {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

function isAssetRequest(pathname: string): boolean {
  return pathname.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(pathname);
}

export default function proxy(request: Request): Response | Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === LOGIN_API) {
    return next();
  }

  let sessionUsername: string | null = null;

  try {
    sessionUsername = getSessionUsername(request);
  } catch (error) {
    console.error('Admin session validation failed.', error);
    return new Response('Admin sign-in is temporarily unavailable.', {
      status: 503,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  }

  if (pathname === LOGIN_PATH) {
    if (sessionUsername) {
      return Response.redirect(
        new URL(
          safeNextPath(url.searchParams.get('next')),
          url,
        ),
        302,
      );
    }

    return loginPageResponse({
      error: url.searchParams.get('error'),
      next: safeNextPath(url.searchParams.get('next')),
    });
  }

  if (sessionUsername) {
    return next();
  }

  if (pathname.startsWith('/api/')) {
    return Response.json(
      { error: 'Authentication required.' },
      {
        status: 401,
        headers: { 'cache-control': 'no-store' },
      },
    );
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Authentication required.', {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  if (isAssetRequest(pathname)) {
    return new Response('Authentication required.', {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  const loginUrl = new URL(LOGIN_PATH, url);
  const nextPath =
    pathname === '/' ? '/game/dashboard' : `${pathname}${url.search}`;
  loginUrl.searchParams.set('next', safeNextPath(nextPath));

  return Response.redirect(loginUrl, 302);
}
