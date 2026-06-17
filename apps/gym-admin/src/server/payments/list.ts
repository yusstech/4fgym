import { z } from 'zod';
import { prisma } from '@4fx/db';

export const PaymentStatusFilter = z.enum(['all', 'success', 'failed', 'other']);
export type PaymentStatusFilter = z.infer<typeof PaymentStatusFilter>;

export const ListPaymentEventsInputSchema = z.object({
  status: PaymentStatusFilter.default('all'),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListPaymentEventsInput = z.infer<typeof ListPaymentEventsInputSchema>;

export type PaymentEventRow = {
  id: string;
  receivedAt: Date;
  paystackReference: string;
  paystackEvent: string;
  status: string;
  amountKobo: number;
  memberId: string | null;
  memberName: string;
  memberEmail: string;
  planName: string;
  subscriptionId: string;
};

export type ListPaymentEventsResult = {
  items: PaymentEventRow[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

/**
 * Staff-side paginated payment-event list. The status filter buckets
 * Paystack's `status` string into three views — `success`, `failed`,
 * everything-else — so reconciliation pages aren't drowning in
 * `abandoned`/`pending` noise unless asked. Search matches either the
 * Paystack reference or the buying member's email.
 */
export async function listPaymentEvents(input: unknown): Promise<ListPaymentEventsResult> {
  const { status, search, page, pageSize } = ListPaymentEventsInputSchema.parse(input);
  const q = search?.trim();

  const searchFilter = q && q.length >= 2
    ? {
        OR: [
          { paystackReference: { contains: q, mode: 'insensitive' as const } },
          { subscription: { user: { email: { contains: q.toLowerCase() } } } },
        ],
      }
    : {};

  const statusFilter =
    status === 'success'
      ? { status: 'success' }
      : status === 'failed'
        ? { status: 'failed' }
        : status === 'other'
          ? { NOT: { status: { in: ['success', 'failed'] } } }
          : {};

  const where = { ...searchFilter, ...statusFilter };

  const [total, rows] = await Promise.all([
    prisma.paymentEvent.count({ where }),
    prisma.paymentEvent.findMany({
      where,
      orderBy: { receivedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        receivedAt: true,
        paystackReference: true,
        paystackEvent: true,
        status: true,
        amountKobo: true,
        subscriptionId: true,
        subscription: {
          select: {
            plan: { select: { name: true } },
            user: {
              select: {
                id: true,
                email: true,
                memberProfile: { select: { fullName: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  const items: PaymentEventRow[] = rows.map((r) => ({
    id: r.id,
    receivedAt: r.receivedAt,
    paystackReference: r.paystackReference,
    paystackEvent: r.paystackEvent,
    status: r.status,
    amountKobo: r.amountKobo,
    memberId: r.subscription.user.id,
    memberName: r.subscription.user.memberProfile?.fullName ?? '—',
    memberEmail: r.subscription.user.email,
    planName: r.subscription.plan.name,
    subscriptionId: r.subscriptionId,
  }));

  return {
    items,
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}
