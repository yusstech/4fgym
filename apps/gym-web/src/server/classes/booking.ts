import { prisma, SubscriptionStatus } from '@4fx/db';

// Members cannot cancel within this window before a session starts.
export const CANCEL_CUTOFF_MS = 60 * 60 * 1000;

export type BookingResult =
  | {
      ok: true;
      sessionId: string;
      status: 'booked' | 'cancelled';
    }
  | {
      ok: false;
      code:
        | 'not_found'
        | 'session_cancelled'
        | 'session_started'
        | 'no_active_subscription'
        | 'full'
        | 'too_late'
        | 'not_booked';
      message: string;
    };

async function hasActiveSubscription(memberId: string, now: Date): Promise<boolean> {
  const sub = await prisma.subscription.findFirst({
    where: {
      userId: memberId,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
  });
  return sub !== null;
}

/**
 * Book a member onto a session. Returns a typed result instead of throwing so
 * the server action can surface friendly errors.
 *
 * Wrapped in a Serializable transaction so concurrent bookings can't race past
 * capacity — the count is performed inside the same isolated snapshot as the
 * upsert.
 */
export async function bookSession(memberId: string, sessionId: string): Promise<BookingResult> {
  const now = new Date();

  const session = await prisma.classSession.findUnique({
    where: { id: sessionId },
    select: { id: true, capacity: true, startsAt: true, cancelledAt: true },
  });
  if (!session) return { ok: false, code: 'not_found', message: 'Class not found.' };
  if (session.cancelledAt) {
    return { ok: false, code: 'session_cancelled', message: 'This class has been cancelled.' };
  }
  if (session.startsAt.getTime() <= now.getTime()) {
    return { ok: false, code: 'session_started', message: 'This class has already started.' };
  }

  if (!(await hasActiveSubscription(memberId, now))) {
    return {
      ok: false,
      code: 'no_active_subscription',
      message: 'You need an active subscription to book classes.',
    };
  }

  try {
    return await prisma.$transaction<BookingResult>(
      async (tx) => {
        const activeCount = await tx.classBooking.count({
          where: { sessionId, cancelledAt: null },
        });

        // Find an existing row (active or cancelled) so we know whether to insert
        // or just clear the cancellation.
        const existing = await tx.classBooking.findUnique({
          where: { sessionId_memberId: { sessionId, memberId } },
          select: { id: true, cancelledAt: true },
        });

        if (existing && existing.cancelledAt === null) {
          // already booked — idempotent success
          return { ok: true, sessionId, status: 'booked' };
        }

        if (activeCount >= session.capacity) {
          return { ok: false, code: 'full', message: 'This class is full.' };
        }

        if (existing) {
          await tx.classBooking.update({
            where: { id: existing.id },
            data: { cancelledAt: null, bookedAt: now },
          });
        } else {
          await tx.classBooking.create({
            data: { sessionId, memberId },
          });
        }
        return { ok: true, sessionId, status: 'booked' };
      },
      { isolationLevel: 'Serializable' },
    );
  } catch (err) {
    // Serializable can throw P2034 (write conflict) when two bookings race;
    // surfacing as "full" is the safe user-facing answer — the loser of the
    // race retries on next click and sees the real state.
    if (isSerializationFailure(err)) {
      return { ok: false, code: 'full', message: 'This class just filled up.' };
    }
    throw err;
  }
}

/**
 * Cancel a member's booking. Honours a 1-hour-before-start cutoff so members
 * can't repeatedly book/cancel to game capacity right before a class.
 */
export async function cancelBooking(memberId: string, sessionId: string): Promise<BookingResult> {
  const now = new Date();

  const session = await prisma.classSession.findUnique({
    where: { id: sessionId },
    select: { id: true, startsAt: true },
  });
  if (!session) return { ok: false, code: 'not_found', message: 'Class not found.' };

  if (session.startsAt.getTime() - CANCEL_CUTOFF_MS <= now.getTime()) {
    return {
      ok: false,
      code: 'too_late',
      message: 'Cancellations must be at least an hour before the class.',
    };
  }

  const booking = await prisma.classBooking.findUnique({
    where: { sessionId_memberId: { sessionId, memberId } },
    select: { id: true, cancelledAt: true },
  });
  if (!booking || booking.cancelledAt) {
    return { ok: false, code: 'not_booked', message: 'You are not booked into this class.' };
  }

  await prisma.classBooking.update({
    where: { id: booking.id },
    data: { cancelledAt: now },
  });
  return { ok: true, sessionId, status: 'cancelled' };
}

function isSerializationFailure(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2034'
  );
}
