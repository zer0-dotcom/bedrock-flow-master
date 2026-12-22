export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { validateAethexerKey, PROTOCOL_VERSION } from '@/lib/aethexer-auth';
import { enforceAdminApiRateLimit, adminApiNotFound } from '@/lib/admin-guard';

/**
 * GET /api/v1/admin/partners
 *
 * READ-ONLY — Returns all PartnerProfile rows (specialist + referrer
 * applications) with the associated user name + email, newest first.
 *
 * REQUIRES (dual auth — mirrors purge-test-artifacts):
 *   1. Valid Aethexer authentication, OR
 *   2. Browser session with platform:manage permission (Founder/Admin)
 */
export async function GET(request: NextRequest) {
  try {
    // MP-C (1C) — admin API rate limit (>30 req/min → 429) before any work.
    const limited = enforceAdminApiRateLimit(request);
    if (limited) return limited;

    // Dual auth: Aethexer key OR browser session (Founder/Admin)
    const aethexerAuth = await validateAethexerKey(request);
    let authed = aethexerAuth.valid;

    if (!authed) {
      const { extractUser } = await import('@/lib/rbac-guard');
      const { hasPermission } = await import('@/lib/rbac');
      const user = extractUser(request);
      if (user && hasPermission(user.role, 'platform:manage')) {
        authed = true;
      }
    }

    if (!authed) {
      // MP-C (1C) — stealth 404 (was 401) so the route does not reveal itself.
      return adminApiNotFound();
    }

    const profiles = await prisma.partnerProfile.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });

    const rows = profiles.map((p) => ({
      id: p.id,
      partnerType: p.partnerType,
      refCode: p.refCode,
      specCode: p.specCode,
      companyName: p.companyName,
      createdAt: p.createdAt,
      user: p.user ? { name: p.user.name, email: p.user.email } : null,
    }));

    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json(
      { protocol: PROTOCOL_VERSION, error: 'INTERNAL_ERROR', message: 'Failed to load partner profiles.' },
      { status: 500 }
    );
  }
}
