/**
 * End-to-end smoke for Milestone 2: plans → checkout → webhook activation.
 *
 * Stubs Paystack so it runs without real credentials. Skips the actual
 * checkout/return verify-call path; that one round-trips to Paystack.
 *
 * Run: pnpm --filter @4fx/gym-web exec tsx scripts/smoke-m2.ts
 */
import { randomBytes } from 'node:crypto';
import { prisma, UserRole, SubscriptionStatus } from '@4fx/db';
import { activateSubscriptionByReference } from '../src/server/subscription/activate';

const TEST_EMAIL = `m2-smoke-${Date.now()}@4fx.local`;

function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    console.error(`✗ ${label}${detail ? ` — ${detail}` : ''}`);
    process.exit(1);
  }
  console.info(`✓ ${label}`);
}

async function main() {
  console.info(`Smoke email: ${TEST_EMAIL}\n`);

  // --- arrange: customer + plan ------------------------------------------
  const user = await prisma.user.create({
    data: {
      email: TEST_EMAIL,
      passwordHash: 'unused-for-smoke',
      role: UserRole.CUSTOMER,
      emailVerifiedAt: new Date(),
      memberProfile: { create: { fullName: 'M2 Smoke' } },
    },
    select: { id: true, email: true },
  });
  check('user created', user.id != null);

  const plan = await prisma.plan.create({
    data: {
      name: `Smoke ${Date.now()}`,
      priceKobo: 1_500_000, // ₦15,000
      durationDays: 30,
      perks: ['Unlimited access', 'All group classes'],
      active: true,
    },
  });
  check('plan created', plan.id != null);

  // --- create a pending subscription manually (skips Paystack init) ------
  const reference = `4fx_smoke_${randomBytes(6).toString('hex')}`;
  const sub = await prisma.subscription.create({
    data: {
      userId: user.id,
      planId: plan.id,
      status: SubscriptionStatus.PENDING,
      paystackReference: reference,
    },
  });
  check('pending subscription created', sub.status === SubscriptionStatus.PENDING);

  // --- activate via webhook path ------------------------------------------
  const activate1 = await activateSubscriptionByReference({
    reference,
    paystackEvent: 'charge.success',
    status: 'success',
    amountKobo: plan.priceKobo,
    rawPayload: { event: 'charge.success', data: { reference } },
  });
  check(
    'activate: first call activates',
    activate1.ok && activate1.status === 'activated',
    JSON.stringify(activate1),
  );

  const activated = await prisma.subscription.findUnique({ where: { id: sub.id } });
  check('subscription status is ACTIVE', activated?.status === SubscriptionStatus.ACTIVE);
  check('startsAt set', activated?.startsAt != null);
  if (activated?.expiresAt && activated.startsAt) {
    const days = (activated.expiresAt.getTime() - activated.startsAt.getTime()) / (1000 * 60 * 60 * 24);
    check('expiresAt is ~30 days after startsAt', Math.abs(days - 30) < 0.1, `got ${days}`);
  } else {
    check('expiresAt and startsAt both set', false);
  }

  // --- idempotency: replay the same event ---------------------------------
  const activate2 = await activateSubscriptionByReference({
    reference,
    paystackEvent: 'charge.success',
    status: 'success',
    amountKobo: plan.priceKobo,
    rawPayload: { event: 'charge.success', data: { reference } },
  });
  check(
    'activate: replay returns duplicate_event',
    activate2.ok && activate2.status === 'duplicate_event',
    JSON.stringify(activate2),
  );

  // Exactly one PaymentEvent for that reference.
  const events = await prisma.paymentEvent.findMany({ where: { paystackReference: reference } });
  check('exactly one PaymentEvent recorded', events.length === 1, `got ${events.length}`);

  // --- different event for same reference (e.g. webhook then verify) ----
  const activate3 = await activateSubscriptionByReference({
    reference,
    paystackEvent: 'checkout.verify',
    status: 'success',
    amountKobo: plan.priceKobo,
    rawPayload: { event: 'checkout.verify' },
  });
  check(
    'activate: different event tag returns already_active',
    activate3.ok && activate3.status === 'already_active',
    JSON.stringify(activate3),
  );

  const eventsAfter = await prisma.paymentEvent.findMany({ where: { paystackReference: reference } });
  check('now two PaymentEvents (one per event tag)', eventsAfter.length === 2, `got ${eventsAfter.length}`);

  // --- unknown reference --------------------------------------------------
  const activate4 = await activateSubscriptionByReference({
    reference: 'bogus-ref-1234',
    paystackEvent: 'charge.success',
    status: 'success',
    amountKobo: 1000,
    rawPayload: {},
  });
  check(
    'activate: unknown reference returns no_subscription',
    !activate4.ok && activate4.code === 'no_subscription',
    JSON.stringify(activate4),
  );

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
