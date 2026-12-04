import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// MP-5A — Auth gate.
// Unauthenticated requests to gated app routes are redirected (307) to the public
// forensic discovery portal. The gate signal is the presence of the httpOnly
// `auth-token` cookie (set at /api/auth/login). NOTE: edge middleware does NOT
// verify the JWT — route handlers / server components remain the authoritative
// check. This is a UX-level gate (keeps anonymous visitors out of the cockpit),
// not a cryptographic one: a forged/expired cookie passes middleware and is then
// rejected downstream by /api/auth/me and per-route guards.
const REDIRECT_TARGET = 'https://fad.bedrockesg.com';

// Public routes that never require a session. Everything else that the matcher
// lets through requires the auth-token cookie.
const PUBLIC_PREFIXES = [
  '/login',
  '/signup',
  '/bedrockfad', // covers /bedrockfad and /bedrockfad/tax-credit
  '/specialists',
  '/referrals',
];

function isPublic(pathname: string): boolean {
  if (pathname === '/') return true;
  return PUBLIC_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  const hasSession = Boolean(request.cookies.get('auth-token')?.value);
  if (!hasSession) {
    return NextResponse.redirect(REDIRECT_TARGET, 307);
  }

  return NextResponse.next();
}

export const config = {
  // Run on everything EXCEPT: /api/*, Next internals, and any static asset
  // (anything containing a dot, e.g. .png/.pdf/.ico). This keeps the /api/*,
  // /_next/* and static-asset allowlist intact at the matcher level.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
