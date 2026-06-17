import { z } from 'zod';
import { prisma } from '@4fx/db';

export const MemberStatusFilter = z.enum(['all', 'active', 'expired', 'none']);
export type MemberStatusFilter = z.infer<typeof MemberStatusFilter>;

export const ListMembersInputSchema = z.object({
  status: MemberStatusFilter.default('all'),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListMembersInput = z.infer<typeof ListMembersInputSchema>;

export type MemberRow = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  signedUpAt: Date;
  subscriptionStatus: 'active' | 'expired' | 'none';
  subscriptionExpiresAt: Date | null;
  lastCheckInAt: Date | null;
};

export type ListMembersResult = {
  items: MemberRow[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

/**
 * Staff-side paginated member list. Computes subscription status at query
 * time from the most-recent subscription row (ACTIVE + not-yet-expired =
 * active; anything else with at least one sub = expired; no subs = none).
 */
export async function listMembers(input: unknown): Promise<ListMembersResult> {
  const { status, search, page, pageSize } = ListMembersInputSchema.parse(input);
  const now = new Date();
  const q = search?.trim();

  const searchFilter = q && q.length >= 2
    ? {
        OR: [
          { email: { contains: q.toLowerCase() } },
          { memberProfile: { fullName: { contains: q, mode: 'insensitive' as const } } },
          { memberProfile: { phone: { contains: q } } },
        ],
      }
    : {};

  const statusFilter =
    status === 'active'
      ? {
          subscriptions: {
            some: {
              status: 'ACTIVE' as const,
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            },
          },
        }
      : status === 'expired'
        ? {
            AND: [
              { subscriptions: { some: {} } },
              {
                subscriptions: {
                  none: {
                    status: 'ACTIVE' as const,
                    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
                  },
                },
              },
            ],
          }
        : status === 'none'
          ? { subscriptions: { none: {} } }
          : {};

  const where = {
    role: 'CUSTOMER' as const,
    memberProfile: { isNot: null },
    ...searchFilter,
    ...statusFilter,
  };

  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        email: true,
        createdAt: true,
        memberProfile: { select: { fullName: true, phone: true } },
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { status: true, expiresAt: true },
        },
        checkIns: {
          orderBy: { checkedInAt: 'desc' },
          take: 1,
          select: { checkedInAt: true },
        },
      },
    }),
  ]);

  const items: MemberRow[] = rows.map((u) => {
    const sub = u.subscriptions[0];
    let subscriptionStatus: MemberRow['subscriptionStatus'] = 'none';
    if (sub) {
      const stillValid = sub.status === 'ACTIVE' && (sub.expiresAt === null || sub.expiresAt > now);
      subscriptionStatus = stillValid ? 'active' : 'expired';
    }
    return {
      id: u.id,
      email: u.email,
      fullName: u.memberProfile?.fullName ?? '—',
      phone: u.memberProfile?.phone ?? null,
      signedUpAt: u.createdAt,
      subscriptionStatus,
      subscriptionExpiresAt: sub?.expiresAt ?? null,
      lastCheckInAt: u.checkIns[0]?.checkedInAt ?? null,
    };
  });

  return {
    items,
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}
