import { timingSafeEqual } from 'node:crypto';
import { prisma, CheckInMethod, SubscriptionStatus } from '@4fx/db';
import { todayInLagos } from './token';

const LAGOS_OFFSET_MINUTES = 60;

export type SelfCheckInResult =
  | {
      ok: true;
      memberName: string;
      planName: string | null;
      expiresAt: Date | null;
      alreadyCheckedInToday: false;
    }
  | {
      ok: true;
      memberName: string;
      planName: string | null;
      expiresAt: Date | null;
      alreadyCheckedInToday: true;
    }
  | {
      ok: false;
      code: 'invalid_token' | 'config_missing' | 'no_active_subscription' | 'member_not_found';
      message: string;
    };

/**
 * Start-of-today in UTC for the Africa/Lagos calendar day. Used to query
 * "any check-in today" without depending on the DB's session timezone.
 */
function startOfTodayUtc(now: Date = new Date()): Date {
  const ymd = todayInLagos(now).split('-').map(Number);
  const y = ymd[0] ?? 1970;
  const m = ymd[1] ?? 1;
  const d = ymd[2] ?? 1;
  return new Date(Date.UTC(y, m - 1, d) - LAGOS_OFFSET_MINUTES * 60_000);
}

/**
 * Constant-time string compare. Returns false if either side is empty or
 * lengths differ — both deliberately, so timing attacks can't probe lengths.
 */
function tokensMatch(submitted: string, expected: string): boolean {
  if (!submitted || !expected) return false;
  const a = Buffer.from(submitted);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Member-initiated check-in: the member's phone has scanned the static
 * venue QR printed at the front desk. The token in the QR is the
 * gym-wide `VENUE_CHECKIN_TOKEN` env var; we compare against that.
 *
 * Once-per-day: if the member has already checked in today (Lagos), we
 * return ok=true with `alreadyCheckedInToday: true` instead of writing a
 * duplicate row. The UI surfaces this as a soft success ("You're already
 * in — have a good workout") so members can scan twice without harm.
 *
 * No subscription = ok=false. We don't log unattended check-ins for
 * people who haven't paid; staff are not at the door to upsell.
 */
export async function selfCheckIn(
  memberId: string,
  submittedToken: string,
): Promise<SelfCheckInResult> {
  const expected = process.env.VENUE_CHECKIN_TOKEN ?? '';
  if (!expected) {
    return {
      ok: false,
      code: 'config_missing',
      message: 'Self check-in is not configured. Ask a staff member to check you in.',
    };
  }

  if (!tokensMatch(submittedToken, expected)) {
    return {
      ok: false,
      code: 'invalid_token',
      message: 'That QR code is not the 4FX front-desk code.',
    };
  }

  const profile = await prisma.memberProfile.findUnique({
    where: { userId: memberId },
    select: { fullName: true },
  });
  if (!profile) {
    return {
      ok: false,
      code: 'member_not_found',
      message: 'We could not find your member profile.',
    };
  }

  const now = new Date();
  const sub = await prisma.subscription.findFirst({
    where: {
      userId: memberId,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    include: { plan: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  if (!sub) {
    return {
      ok: false,
      code: 'no_active_subscription',
      message: `${profile.fullName}, your subscription has lapsed. Renew before checking in.`,
    };
  }

  const existing = await prisma.checkIn.findFirst({
    where: {
      memberId,
      checkedInAt: { gte: startOfTodayUtc(now) },
    },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: true,
      memberName: profile.fullName,
      planName: sub.plan.name,
      expiresAt: sub.expiresAt,
      alreadyCheckedInToday: true,
    };
  }

  await prisma.checkIn.create({
    data: { memberId, method: CheckInMethod.SELF },
  });

  return {
    ok: true,
    memberName: profile.fullName,
    planName: sub.plan.name,
    expiresAt: sub.expiresAt,
    alreadyCheckedInToday: false,
  };
}
