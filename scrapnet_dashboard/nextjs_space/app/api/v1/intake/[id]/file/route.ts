// app/api/v1/intake/[id]/file/route.ts
// MP-6 — Intake document viewer. GET, guarded FOUNDER/ADMIN (platform:manage).
// Read-only: streams an already-stored CorporateIntake file from disk. No writes,
// no on-chain, no Prisma mutation. Guard mirrors the approve route exactly.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/db';
import { extractUser } from '@/lib/rbac-guard';
import { hasAnyPermission } from '@/lib/rbac';

// Must match the intake ingest route's storage root (app/api/bedrockfad/intake/route.ts).
const UPLOAD_DIR = '/home/ubuntu/bedrock-flow-master/.uploads/corporate-intake';

// Strip characters that could break or inject the Content-Disposition header value.
// The stored filename on disk is never changed — this only sanitizes the header.
function safeHeaderName(name: string): string {
  return (name || 'document').replace(/[\r\n"\\]/g, '_').slice(0, 200);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // ── Auth: FOUNDER / ADMIN only ───────────────────────────────────
  const user = extractUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'UNAUTHORIZED', message: 'Authentication required' },
      { status: 401 },
    );
  }
  if (!hasAnyPermission(user.role, ['platform:manage'])) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Founder or Admin session required.', role: user.role },
      { status: 403 },
    );
  }

  // ── Load row ─────────────────────────────────────────────────────
  const intake = await prisma.corporateIntake.findUnique({ where: { id } });
  if (!intake) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Submission not found.' },
      { status: 404 },
    );
  }

  // ── Path containment guard (defense in depth) ────────────────────
  // Resolve the stored path and refuse anything outside the upload dir, so a
  // tampered row can never be used to read arbitrary files off the VM.
  const resolved = path.resolve(intake.storagePath);
  const baseDir = path.resolve(UPLOAD_DIR) + path.sep;
  if (!resolved.startsWith(baseDir)) {
    return NextResponse.json(
      { error: 'BAD_PATH', message: 'Stored path is outside the permitted directory.' },
      { status: 400 },
    );
  }

  // ── Read bytes ───────────────────────────────────────────────────
  let bytes: Buffer;
  try {
    bytes = await readFile(resolved);
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return NextResponse.json(
        { error: 'FILE_MISSING', message: 'The stored file is no longer on disk.' },
        { status: 410 },
      );
    }
    console.error('[intake/file] read failed:', err?.message ?? err);
    return NextResponse.json(
      { error: 'READ_FAILED', message: 'Could not read the stored file.' },
      { status: 500 },
    );
  }

  // ── Stream back, inline by default; ?download=1 forces save ───────
  const download = request.nextUrl.searchParams.get('download') === '1';
  const disposition = download ? 'attachment' : 'inline';

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': intake.mimeType || 'application/octet-stream',
      'Content-Length': String(bytes.length),
      'Content-Disposition': `${disposition}; filename="${safeHeaderName(intake.fileName)}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
