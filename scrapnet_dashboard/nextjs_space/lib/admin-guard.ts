/**
 * MP-C — Admin guard (server-component + API-route layers of the 3-layer RBAC).
 *
 * Layer 1 (edge): middleware.ts → stealth 404 for non-admins on /admin + /api/admin.
 * Layer 2 (server component): requireAdminPage() — canonical notFound() 404.
 * Layer 3 (API route): enforceAdminApiRateLimit() + adminApiNotFound().
 *
 * SAFETY: gate on hasPermission(role, 'platform:manage'), NOT a literal
 * role === 'ADMIN'. FOUNDER and ADMIN both carry platform:manage (see
 * lib/rbac.ts). A hard ADMIN-string check would LOCK OUT the FOUNDER account.
 *
 * This module is server-only and intentionally NOT imported by middleware.ts —
 * it pulls in next/headers + jsonwebtoken, which cannot run in the Edge runtime.
 */

import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { hasPermission } from '@/lib/rbac';
import type { AuthUser } from '@/lib/rbac-guard';

const JWT_SECRET = process.env.JWT_SECRET || 'bedrockEsg-secret-key-change-in-production';

function safeVerify(token: string): Record<string, unknown> | null {
  try {
    return jwt.verify(token, JWT_SECRET) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Layer 2 — call at the top of every admin Server Component / layout.
 * Reads the auth-token cookie (cookies() is SYNCHRONOUS in Next 14.2), verifies
 * the JWT, and requires platform:manage. Any failure → notFound() (true 404,
 * never leaks that the route exists). Returns the authenticated AuthUser.
 */
export function requireAdminPage(): AuthUser {
  const token = cookies().get('auth-token')?.value;
  const decoded = token ? safeVerify(token) : null;

  if (!decoded || !hasPermission(String(decoded.role ?? ''), 'platform:manage')) {
    notFound(); // typed (): never — execution stops here
  }

  return {
    id: (decoded.userId || decoded.id || decoded.sub || '') as string,
    email: (decoded.email || '') as string,
    name: (decoded.name || '') as string,
    role: (decoded.role || '') as string,
  };
}

// ─── Layer 3 — admin API rate limit (in-memory, per-process) ────────────────

type Bucket = { count: number; resetAt: number };

const RATE_LIMIT_MAX = 30; // requests
const RATE_LIMIT_WINDOW_MS = 60_000; // per minute
const buckets = new Map<string, Bucket>();

function rateLimitKey(req: NextRequest): string {
  const key =
    req.cookies.get('auth-token')?.value ||
    req.headers.get('Authorization')?.replace('Bearer ', '') ||
    req.headers.get('x-aethexer-key') ||
    req.headers.get('x-forwarded-for') ||
    'anonymous';
  return String(key).slice(0, 80);
}

/**
 * Fixed-window rate limiter. Returns a 429 NextResponse when the caller has
 * exceeded RATE_LIMIT_MAX within the window, otherwise null (allow).
 */
export function enforceAdminApiRateLimit(req: NextRequest): NextResponse | null {
  const now = Date.now();
  const key = rateLimitKey(req);
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return null;
  }

  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return NextResponse.json(
      { error: 'Too Many Requests' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }
  return null;
}

/**
 * Stealth 404 for admin API routes — identical shape to the middleware edge 404
 * so an unauthorized caller cannot distinguish "route exists but forbidden"
 * from "route does not exist".
 */
export function adminApiNotFound(): NextResponse {
  return NextResponse.json({ error: 'Not Found' }, { status: 404 });
}
