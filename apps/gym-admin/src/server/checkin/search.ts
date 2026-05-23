import { prisma } from '@4fx/db';

export type MemberSearchHit = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  photoUrl: string | null;
  hasActiveSubscription: boolean;
};

/**
 * Search members by partial name / phone / email. Case-insensitive prefix
 * match — keeps Postgres happy without needing trigram extensions.
 * Capped at 10 results so the UI stays snappy.
 */
export async function searchMembers(query: string): Promise<MemberSearchHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const now = new Date();
  const profiles = await prisma.memberProfile.findMany({
    where: {
      OR: [
        { fullName: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
        { user: { email: { contains: q.toLowerCase() } } },
      ],
    },
    take: 10,
    orderBy: { fullName: 'asc' },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          subscriptions: {
            where: {
              status: 'ACTIVE',
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            },
            select: { id: true },
            take: 1,
          },
        },
      },
    },
  });

  return profiles.map((p) => ({
    id: p.user.id,
    fullName: p.fullName,
    email: p.user.email,
    phone: p.phone,
    photoUrl: p.photoUrl,
    hasActiveSubscription: p.user.subscriptions.length > 0,
  }));
}
