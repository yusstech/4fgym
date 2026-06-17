import { prisma, CheckInMethod, SubscriptionStatus } from '@4fx/db';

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
      code: 'member_not_found' | 'no_active_subscription';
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
 * Record a check-in for a member the staff member already identified
 * (e.g. from the search box). Members normally self-check-in by scanning
 * the venue QR (see apps/gym-web/src/server/checkin/self-checkin.ts);
 * this is the staff-side fallback for walk-ins without the app.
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
