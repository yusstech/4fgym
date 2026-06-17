import { prisma } from '@4fx/db';
import { CANCEL_CUTOFF_MS } from './booking';

const DEFAULT_WINDOW_DAYS = 14;

export type BrowseEntry = {
  id: string;
  name: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  activeBookings: number;
  full: boolean;
  cancelledAt: Date | null;
  trainer: { id: string; fullName: string; photoUrl: string | null };
  memberBooked: boolean;
  withinCancelCutoff: boolean;
};

/**
 * Sessions visible to a customer for the next 14 days (by default). Includes
 * whether THIS member is already booked, and whether cancellation is still
 * allowed at read-time so the UI can pick the right CTA.
 */
export async function listUpcomingForMember(
  memberId: string | null,
  opts: { from?: Date; to?: Date } = {},
): Promise<BrowseEntry[]> {
  const now = new Date();
  const from = opts.from ?? now;
  const to = opts.to ?? new Date(now.getTime() + DEFAULT_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const sessions = await prisma.classSession.findMany({
    where: {
      startsAt: { gte: from, lte: to },
      cancelledAt: null,
    },
    orderBy: { startsAt: 'asc' },
    include: {
      trainer: { select: { id: true, fullName: true, photoUrl: true } },
      _count: { select: { bookings: { where: { cancelledAt: null } } } },
      bookings: memberId
        ? {
            where: { memberId, cancelledAt: null },
            select: { id: true },
            take: 1,
          }
        : false,
    },
  });

  return sessions.map((s) => {
    const activeBookings = s._count.bookings;
    return {
      id: s.id,
      name: s.name,
      description: s.description,
      startsAt: s.startsAt,
      endsAt: s.endsAt,
      capacity: s.capacity,
      activeBookings,
      full: activeBookings >= s.capacity,
      cancelledAt: s.cancelledAt,
      trainer: s.trainer,
      memberBooked: Boolean(memberId && 'bookings' in s && s.bookings.length > 0),
      withinCancelCutoff: s.startsAt.getTime() - CANCEL_CUTOFF_MS > now.getTime(),
    };
  });
}

/**
 * A single session shaped like a BrowseEntry. Used by /classes/[id].
 */
export async function getSessionForMember(
  sessionId: string,
  memberId: string | null,
): Promise<BrowseEntry | null> {
  const session = await prisma.classSession.findUnique({
    where: { id: sessionId },
    include: {
      trainer: { select: { id: true, fullName: true, photoUrl: true } },
      _count: { select: { bookings: { where: { cancelledAt: null } } } },
      bookings: memberId
        ? {
            where: { memberId, cancelledAt: null },
            select: { id: true },
            take: 1,
          }
        : false,
    },
  });
  if (!session) return null;
  const now = new Date();
  return {
    id: session.id,
    name: session.name,
    description: session.description,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    capacity: session.capacity,
    activeBookings: session._count.bookings,
    full: session._count.bookings >= session.capacity,
    cancelledAt: session.cancelledAt,
    trainer: session.trainer,
    memberBooked: Boolean(memberId && 'bookings' in session && session.bookings.length > 0),
    withinCancelCutoff: session.startsAt.getTime() - CANCEL_CUTOFF_MS > now.getTime(),
  };
}

/**
 * A member's own bookings, split into upcoming vs past.
 */
export async function listMemberBookings(memberId: string) {
  const now = new Date();
  const all = await prisma.classBooking.findMany({
    where: { memberId },
    orderBy: { session: { startsAt: 'desc' } },
    include: {
      session: {
        include: {
          trainer: { select: { fullName: true } },
        },
      },
    },
  });
  const upcoming = all
    .filter((b) => b.session.startsAt.getTime() > now.getTime())
    .sort((a, b) => a.session.startsAt.getTime() - b.session.startsAt.getTime());
  const past = all.filter((b) => b.session.startsAt.getTime() <= now.getTime());
  return { upcoming, past };
}
