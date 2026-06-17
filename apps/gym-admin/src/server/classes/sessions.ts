import { prisma } from '@4fx/db';

export type SessionResult =
  | { ok: true; id: string }
  | { ok: false; code: 'not_found' | 'already_cancelled' | 'invalid'; message: string };

/**
 * Cancel a class session. Bookings stay attached — members see "Cancelled by
 * gym" in /account/classes. Cancellations are not allowed for sessions whose
 * end time is already in the past (no value in surfacing them as "cancelled").
 */
export async function cancelSession(
  id: string,
  reason: string | null,
  now: Date = new Date(),
): Promise<SessionResult> {
  const session = await prisma.classSession.findUnique({
    where: { id },
    select: { id: true, cancelledAt: true, endsAt: true },
  });
  if (!session) return { ok: false, code: 'not_found', message: 'Session not found.' };
  if (session.cancelledAt) {
    return { ok: false, code: 'already_cancelled', message: 'Already cancelled.' };
  }
  if (session.endsAt.getTime() < now.getTime()) {
    return { ok: false, code: 'invalid', message: 'Session has already ended.' };
  }

  const trimmed = (reason ?? '').trim().slice(0, 500);
  await prisma.classSession.update({
    where: { id },
    data: { cancelledAt: now, cancelReason: trimmed.length > 0 ? trimmed : null },
  });
  return { ok: true, id };
}

/**
 * Upcoming sessions for the admin schedule view. Includes booking counts
 * (active only) and the trainer name. Defaults to the next 7 days.
 */
export async function listUpcomingSessions(opts: {
  from?: Date;
  to?: Date;
  trainerId?: string;
  includeCancelled?: boolean;
} = {}) {
  const now = new Date();
  const from = opts.from ?? now;
  const to = opts.to ?? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return prisma.classSession.findMany({
    where: {
      startsAt: { gte: from, lte: to },
      ...(opts.includeCancelled ? {} : { cancelledAt: null }),
      ...(opts.trainerId ? { trainerId: opts.trainerId } : {}),
    },
    orderBy: { startsAt: 'asc' },
    select: {
      id: true,
      name: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      cancelledAt: true,
      trainer: { select: { id: true, fullName: true } },
      _count: { select: { bookings: { where: { cancelledAt: null } } } },
    },
  });
}
