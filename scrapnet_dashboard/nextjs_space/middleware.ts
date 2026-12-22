import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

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
// verify the JWT for the general UX gate — route handlers / server components
// remain the authoritative check. This is a UX-level gate, not a cryptographic
// one: a forged/expired cookie passes the general gate and is rejected
// downstream by /api/auth/me and per-route guards.
//
// MP-C (admin stealth) — EXCEPTION for /admin + /api/admin:
// Admin paths get a cryptographic Edge check (jose HS256) and a STEALTH 404
// response for any non-admin (missing/forged/expired token, or a valid token
// whose role is not FOUNDER/ADMIN). Never 401/403/redirect for admin paths —
// the route must appear not to exist. Server components (lib/admin-guard) and
// API handlers re-verify independently (3-layer RBAC).

const JWT_SECRET = process.env.JWT_SECRET || 'bedrockEsg-secret-key-change-in-production';
// Roles that resolve to platform:manage (see lib/rbac.ts). A literal
// role === 'ADMIN' check would LOCK OUT the FOUNDER account — never do that.
const ADMIN_ROLES = new Set(['FOUNDER', 'ADMIN']);

async function isAdminToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(JWT_SECRET),
      { algorithms: ['HS256'] }
    );
    return ADMIN_ROLES.has(String(payload.role ?? ''));
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth-token')?.value;

  // ── MP-C: admin stealth branch ─────────────────────────────────────────
  // NOTE: /api/admin is defensive/dead here because config.matcher excludes
  // /api/* entirely; admin APIs live at /api/v1/admin/* and enforce their own
  // 404 + rate-limit at the route level (lib/admin-guard). Kept for defence in
  // depth in case the matcher is ever widened.
  const isAdminPath =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/');

  if (isAdminPath) {
    const admin = await isAdminToken(token);

    if (pathname.startsWith('/api/')) {
      // API path: hard, reliable JSON 404 at the edge for any non-admin.
      if (admin) return NextResponse.next();
      console.warn(`[ADMIN-STEALTH] 404 (api) non-admin attempt: ${pathname}`);
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    // PAGE path: NEVER 307-redirect to /login (that leaks route existence).
    // Pass through to the server-component guard (lib/admin-guard →
    // requireAdminPage → notFound()), the canonical App-Router mechanism that
    // returns a TRUE 404 status + styled not-found UI. A middleware
    // rewrite('/404') has version-dependent status (can be 200) in Next 14 App
    // Router, so the server-component layer is the authoritative page 404.
    if (!admin) {
      console.warn(`[ADMIN-STEALTH] non-admin admin-page attempt: ${pathname}`);
    }
    return NextResponse.next();
  }

  // ── General UX auth gate (all other matched private routes) ─────────────
  const hasSession = Boolean(token);
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname)}`;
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
