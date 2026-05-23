import { prisma, CheckInMethod, SubscriptionStatus } from '@4fx/db';
import { todayInLagos } from './token';

export type CheckInResult =
  | {
      ok: true;
      memberId: string;
      memberName: string;
      planName: string | null;
      expiresAt: Date | null;
    }
  | {
      ok: false;
      code: 'invalid_token' | 'member_not_found' | 'no_active_subscription';
      message: string;
      // When the member exists but their subscription has lapsed we still
      // return their identity so staff can upsell a renewal.
      member?: { id: string; name: string };
    };

async function findActiveSubscription(memberId: string) {
  const now = new Date();
  return prisma.subscription.findFirst({
    where: {
      userId: memberId,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    include: { plan: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Record a check-in via the rotating QR token. The token is only valid for
 * today's date (Africa/Lagos). On success the CheckIn row is written; on
 * "no active subscription" the row is NOT written — we only log attendance
 * for paid-up members so reports stay clean.
 */
export async function recordCheckInByToken(
  token: string,
  staffId: string,
): Promise<CheckInResult> {
  if (!token || !token.startsWith('4fx_')) {
    return { ok: false, code: 'invalid_token', message: 'That QR code is not a 4FX member token.' };
  }

  const today = todayInLagos();
  const profile = await prisma.memberProfile.findFirst({
    where: { qrToken: token, qrTokenDate: today },
    include: {
      user: { select: { id: true, email: true } },
    },
  });

  if (!profile) {
    return {
      ok: false,
      code: 'invalid_token',
      message: 'QR code is invalid or expired (regenerated daily).',
    };
  }

  return finalizeCheckIn(profile.userId, profile.fullName, staffId, CheckInMethod.QR);
}

/**
 * Record a check-in for a member the staff member already identified
 * (e.g. from the search box). Uses the same gate as the QR path.
 */
export async function recordCheckInByMemberId(
  memberId: string,
  staffId: string,
): Promise<CheckInResult> {
  const profile = await prisma.memberProfile.findUnique({
    where: { userId: memberId },
    select: { userId: true, fullName: true },
  });
  if (!profile) {
    return { ok: false, code: 'member_not_found', message: 'No matching member.' };
  }
  return finalizeCheckIn(profile.userId, profile.fullName, staffId, CheckInMethod.MANUAL);
}

async function finalizeCheckIn(
  memberId: string,
  memberName: string,
  staffId: string,
  method: CheckInMethod,
): Promise<CheckInResult> {
  const sub = await findActiveSubscription(memberId);

  if (!sub) {
    return {
      ok: false,
      code: 'no_active_subscription',
      message: `${memberName} has no active subscription. Sell them one before check-in.`,
      member: { id: memberId, name: memberName },
    };
  }

  await prisma.checkIn.create({
    data: { memberId, checkedInByStaffId: staffId, method },
  });

  return {
    ok: true,
    memberId,
    memberName,
    planName: sub.plan.name,
    expiresAt: sub.expiresAt,
  };
}
