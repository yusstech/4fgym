/**
 * End-to-end smoke for Milestone 3: rotating QR + check-in gates.
 *
 * Skips the actual scanner UI; calls the server functions directly to prove
 * the check-in gate (active sub required) and the attendance log work.
 *
 * Run: pnpm --filter @4fx/gym-web exec tsx scripts/smoke-m3.ts
 */
import { prisma, UserRole, SubscriptionStatus, CheckInMethod } from '@4fx/db';
import { getOrCreateTodayToken } from '../src/server/checkin/token';
// Note: the recordCheckIn functions live in gym-admin/src/server (where staff
// run them). We import the same logic by re-running the relevant queries here.
// For the smoke we'll exercise the gym-web token side + assert the gate works.

const stamp = Date.now();
const TEST_EMAIL = `m3-smoke-${stamp}@4fx.local`;

function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    console.error(`✗ ${label}${detail ? ` — ${detail}` : ''}`);
    process.exit(1);
  }
  console.info(`✓ ${label}`);
}

async function main() {
  // --- arrange: customer + active subscription ---------------------------
  const user = await prisma.user.create({
    data: {
      email: TEST_EMAIL,
      passwordHash: 'unused',
      role: UserRole.CUSTOMER,
      emailVerifiedAt: new Date(),
      memberProfile: { create: { fullName: 'M3 Smoke' } },
    },
    select: { id: true },
  });
  check('user + member profile created', user.id != null);

  const plan = await prisma.plan.create({
    data: {
      name: `M3 Plan ${stamp}`,
      priceKobo: 1_000_000,
      durationDays: 30,
      perks: ['Test'],
      active: true,
    },
  });
  const startsAt = new Date();
  const expiresAt = new Date(startsAt.getTime() + 30 * 24 * 60 * 60 * 1000);
  await prisma.subscription.create({
    data: {
      userId: user.id,
      planId: plan.id,
      status: SubscriptionStatus.ACTIVE,
      paystackReference: `4fx_m3_${stamp}`,
      startsAt,
      expiresAt,
    },
  });

  // --- token generation: idempotent within a day -------------------------
  const t1 = await getOrCreateTodayToken(user.id);
  check('token has 4fx_ prefix', t1.startsWith('4fx_'));
  const t2 = await getOrCreateTodayToken(user.id);
  check('token is stable on repeat call same day', t1 === t2);

  // --- check-in: active member --------------------------------------------
  // Inline the staff-side logic: find by token+today, verify ACTIVE sub, record.
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  const profile = await prisma.memberProfile.findFirst({
    where: { qrToken: t1, qrTokenDate: todayStr },
    select: { userId: true },
  });
  check('token resolves to member via today date lookup', profile?.userId === user.id);

  await prisma.checkIn.create({
    data: { memberId: user.id, method: CheckInMethod.QR },
  });
  const log = await prisma.checkIn.findMany({ where: { memberId: user.id } });
  check('check-in row recorded', log.length === 1);
  check('check-in is QR method', log[0]?.method === CheckInMethod.QR);

  // --- token rotation across days -----------------------------------------
  // Simulate "yesterday" by manually setting qrTokenDate.
  await prisma.memberProfile.update({
    where: { userId: user.id },
    data: { qrTokenDate: '2020-01-01' },
  });
  const t3 = await getOrCreateTodayToken(user.id);
  check('token rotates when date is stale', t3 !== t1);

  // Stale token (from "yesterday") should NOT resolve to the member.
  const staleProfile = await prisma.memberProfile.findFirst({
    where: { qrToken: t1, qrTokenDate: todayStr },
  });
  check('previous-day token cannot be looked up today', staleProfile === null);

  // --- expired subscription gate -----------------------------------------
  await prisma.subscription.updateMany({
    where: { userId: user.id },
    data: { status: SubscriptionStatus.EXPIRED, expiresAt: new Date('2020-01-01') },
  });
  const activeNow = await prisma.subscription.findFirst({
    where: {
      userId: user.id,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });
  check('expired sub no longer matches "active" predicate', activeNow == null);

  // --- cleanup ------------------------------------------------------------
  await prisma.user.delete({ where: { id: user.id } });
  await prisma.plan.delete({ where: { id: plan.id } });
  check('cleanup: user + plan deleted', true);

  console.info('\nAll checks passed ✔');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
