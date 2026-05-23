import { randomBytes } from 'node:crypto';
import { prisma, SubscriptionStatus } from '@4fx/db';
import { paystack, PaystackConfigError } from '@4fx/payments';

export type StartCheckoutResult =
  | { ok: true; authorizationUrl: string; reference: string }
  | {
      ok: false;
      code: 'plan_not_found' | 'plan_inactive' | 'paystack_not_configured' | 'paystack_failed';
      message: string;
    };

/**
 * Begin a checkout: create a PENDING Subscription with a fresh reference and
 * hand the customer off to Paystack's hosted checkout. The webhook (or the
 * return-page verify call) will flip it to ACTIVE on payment success.
 *
 * The reference must be unique per attempt — we don't reuse a PENDING
 * subscription's reference because if the user clicks "Subscribe" again
 * we want a fresh transaction window.
 */
export async function startCheckout(params: {
  userId: string;
  userEmail: string;
  planId: string;
  baseUrl: string;
}): Promise<StartCheckoutResult> {
  const plan = await prisma.plan.findUnique({
    where: { id: params.planId },
    select: { id: true, name: true, priceKobo: true, active: true },
  });
  if (!plan) return { ok: false, code: 'plan_not_found', message: 'That plan no longer exists.' };
  if (!plan.active) return { ok: false, code: 'plan_inactive', message: 'That plan is no longer available.' };

  const reference = `4fx_${randomBytes(8).toString('hex')}`;

  await prisma.subscription.create({
    data: {
      userId: params.userId,
      planId: plan.id,
      status: SubscriptionStatus.PENDING,
      paystackReference: reference,
    },
  });

  const callbackUrl = `${params.baseUrl.replace(/\/$/, '')}/checkout/return`;

  try {
    const init = await paystack.initTransaction({
      email: params.userEmail,
      amountKobo: plan.priceKobo,
      reference,
      callbackUrl,
      metadata: {
        planId: plan.id,
        planName: plan.name,
        userId: params.userId,
      },
    });
    return { ok: true, authorizationUrl: init.data.authorization_url, reference };
  } catch (err) {
    // Tear down the pending subscription so we don't leave orphans on Paystack errors.
    await prisma.subscription.delete({ where: { paystackReference: reference } }).catch(() => undefined);

    if (err instanceof PaystackConfigError) {
      console.error(`[checkout] ${err.message}`);
      return {
        ok: false,
        code: 'paystack_not_configured',
        message: 'Online payments are not configured yet. Please contact the gym.',
      };
    }

    const message = err instanceof Error ? err.message : 'Payment provider unavailable.';
    console.error(`[checkout] Paystack init failed: ${message}`);
    return { ok: false, code: 'paystack_failed', message };
  }
}
