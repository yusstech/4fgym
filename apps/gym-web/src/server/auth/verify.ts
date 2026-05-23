import { prisma } from '@4fx/db';

export type VerifyResult =
  | { ok: true; alreadyVerified: boolean }
  | { ok: false; code: 'missing' | 'expired' | 'used' };

/**
 * Consume an email-verify token. Idempotent for already-verified accounts
 * (returns alreadyVerified=true) so a user clicking the link twice doesn't
 * see a confusing error.
 */
export async function verifyEmail(token: string | null | undefined): Promise<VerifyResult> {
  if (!token || token.length < 32) return { ok: false, code: 'missing' };

  const row = await prisma.emailVerifyToken.findUnique({
    where: { token },
    include: { user: { select: { id: true, emailVerifiedAt: true } } },
  });

  if (!row) return { ok: false, code: 'missing' };

  if (row.user.emailVerifiedAt) {
    return { ok: true, alreadyVerified: true };
  }

  if (row.usedAt) return { ok: false, code: 'used' };
  if (row.expiresAt.getTime() < Date.now()) return { ok: false, code: 'expired' };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: row.userId },
      data: { emailVerifiedAt: new Date() },
    }),
    prisma.emailVerifyToken.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return { ok: true, alreadyVerified: false };
}
