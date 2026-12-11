import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// MP-5A (hotfix) — Auth gate, EXPLICIT private-route matcher.
// Middleware now runs ONLY on the private/authenticated routes enumerated in
// config.matcher below. Every public route (/, marketing pages, /bedrockfad,
// /specialists, /referrals, /login, /signup, /api/*, /_next/*, static assets)
// bypasses middleware entirely because it is not in the matcher — so public
// bedrockesg.com pages are never bounced to fad.bedrockesg.com.
//
// Unauthenticated requests to a matched private route are 307-redirected to the
// public forensic discovery portal. Gate signal = presence of the httpOnly
// `auth-token` cookie (set at /api/auth/login). NOTE: edge middleware does NOT
// verify the JWT — route handlers / server components remain the authoritative
// check. This is a UX-level gate, not a cryptographic one: a forged/expired
// cookie passes middleware and is rejected downstream by /api/auth/me and
// per-route guards.
export function middleware(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get('auth-token')?.value);
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

export const config = {
  // Private/authenticated routes ONLY. Anything not listed here bypasses
  // middleware and stays publicly live.
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/analytics/:path*',
    '/projects/:path*',
    '/credits/:path*',
    '/biochar/:path*',
    '/metal/:path*',
    '/farmers/:path*',
    '/ledger/:path*',
    '/global-ledger/:path*',
    '/vault/:path*',
    '/vault-node/:path*',
    '/impact/:path*',
    '/impact-calculator/:path*',
    '/calculator/:path*',
    '/discovery/:path*',
    '/discover/:path*',
    '/legacy-healer/:path*',
    '/vision/:path*',
    '/onboarding/:path*',
    '/agent-portal/:path*',
    '/submission-portal/:path*',
  ],
};
