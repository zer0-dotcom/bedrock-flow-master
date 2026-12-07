import crypto from 'crypto';
const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function generateCode(prefix: 'REF' | 'SPEC'): string {
  let code = '';
  const bytes = crypto.randomBytes(12);
  for (let i = 0; i < 6; i++) { code += SAFE_CHARS[bytes[i] % SAFE_CHARS.length]; }
  return `${prefix}-${code}`;
}
export async function generateUniqueRefCode(prisma: any): Promise<string> {
  let code: string; let exists = true;
  while (exists) { code = generateCode('REF'); exists = !!(await prisma.partnerProfile.findUnique({ where: { refCode: code } })); }
  return code!;
}
export async function generateUniqueSpecCode(prisma: any): Promise<string> {
  let code: string; let exists = true;
  while (exists) { code = generateCode('SPEC'); exists = !!(await prisma.partnerProfile.findUnique({ where: { specCode: code } })); }
  return code!;
}

/**
 * A1 (Option A) — Resolve a referral/specialist code to its PartnerProfile identity.
 *
 * Looks up PartnerProfile WHERE refCode = code OR specCode = code (both @unique,
 * so at most one row matches). Read-only; no writes, no mutation. The specialist
 * identity is resolved to PartnerProfile.userId per the Option A spec.
 *
 * @returns { userId, partnerType, specCode } | null  (null when code is empty or unmatched)
 */
export async function resolveSpecialistByCode(
  prisma: any,
  code: string | null | undefined,
): Promise<{ userId: string; partnerType: string; specCode: string | null } | null> {
  if (!code || typeof code !== 'string') return null;
  const trimmed = code.trim();
  if (!trimmed) return null;
  const profile = await prisma.partnerProfile.findFirst({
    where: { OR: [{ refCode: trimmed }, { specCode: trimmed }] },
  });
  if (!profile) return null;
  return {
    userId: profile.userId,
    partnerType: profile.partnerType,
    specCode: profile.specCode ?? null,
  };
}
