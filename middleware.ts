import { NextRequest, NextResponse } from 'next/server';

const SIGNIN_PATH = '/signin';

// Cookie names set by the backend (src/auth/auth-cookie.config.ts).
const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';

/**
 * Only checks that a session cookie exists. The backend validates the token
 * on every API call, and the axios client refreshes or redirects on 401.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession =
    request.cookies.has(ACCESS_TOKEN_COOKIE) ||
    request.cookies.has(REFRESH_TOKEN_COOKIE);

  if (pathname === SIGNIN_PATH) {
    return NextResponse.next();
  }

  if (!hasSession) {
    const signInUrl = new URL(SIGNIN_PATH, request.url);
    signInUrl.searchParams.set('callbackUrl', `${pathname}${search}`);

    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Skip API proxy calls, Next.js internals and static files.
  matcher: ['/((?!api/|_next/|.*\\..*).*)'],
};
