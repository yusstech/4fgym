import { prisma, SubscriptionStatus, Prisma } from '@4fx/db';
import { email } from '@4fx/email';

export type ActivateResult =
  | { ok: true; status: 'activated' | 'already_active' | 'duplicate_event'; subscriptionId: string }
  | { ok: false; code: 'no_subscription' | 'plan_missing'; message: string };

/**
 * Apply a successful Paystack charge to a Subscription. Idempotent:
 * - If the (reference, event) tuple is already in PaymentEvent, returns duplicate_event
 * - If the subscription is already ACTIVE, returns already_active without touching dates
 *
 * Both webhook handler and the post-checkout verify-and-return flow call into
 * this — so it must be safe to call twice (or N times) for the same charge.
 */
export async function activateSubscriptionByReference(params: {
  reference: string;
  paystackEvent: string; // e.g. "charge.success"
  status: string; // Paystack's transaction status string ("success", "failed", …)
  amountKobo: number;
  rawPayload: unknown;
}): Promise<ActivateResult> {
  const sub = await prisma.subscription.findUnique({
    where: { paystackReference: params.reference },
    include: {
      user: { select: { email: true, memberProfile: { select: { fullName: true } } } },
      plan: { select: { id: true, name: true, durationDays: true, priceKobo: true } },
    },
  });

  if (!sub) {
    return { ok: false, code: 'no_subscription', message: 'No subscription matches this reference.' };
  }
  if (!sub.plan) {
    return { ok: false, code: 'plan_missing', message: 'Linked plan has been deleted.' };
  }

  // Idempotency: webhook may retry, and /checkout/return calls this in
  // parallel with the webhook. Pre-check the (reference, event) unique key
  // so the common-case duplicate doesn't trip Prisma's error log. The catch
  // still handles the rare race where two concurrent calls clear the check
  // and both try to insert.
  const seen = await prisma.paymentEvent.findUnique({
    where: {
      paystackReference_paystackEvent: {
        paystackReference: params.reference,
        paystackEvent: params.paystackEvent,
      },
    },
    select: { id: true },
  });
  if (seen) {
    return { ok: true, status: 'duplicate_event', subscriptionId: sub.id };
  }

  try {
    await prisma.paymentEvent.create({
      data: {
        subscriptionId: sub.id,
        paystackReference: params.reference,
        paystackEvent: params.paystackEvent,
        status: params.status,
        amountKobo: params.amountKobo,
        rawPayload: params.rawPayload as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return { ok: true, status: 'duplicate_event', subscriptionId: sub.id };
    }
    throw err;
  }

  // Already active — don't shift the dates, just acknowledge.
  if (sub.status === SubscriptionStatus.ACTIVE) {
    return { ok: true, status: 'already_active', subscriptionId: sub.id };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + sub.plan.durationDays * 24 * 60 * 60 * 1000);

  await prisma.subscription.update({
    where: { id: sub.id },
    data: {
      status: SubscriptionStatus.ACTIVE,
      startsAt: now,
      expiresAt,
    },
  });

  if (sub.user.memberProfile?.fullName) {
    await email.sendPaymentSuccess(
      sub.user.email,
      sub.user.memberProfile.fullName,
      sub.plan.name,
      expiresAt,
    );
  }

  return { ok: true, status: 'activated', subscriptionId: sub.id };
}
