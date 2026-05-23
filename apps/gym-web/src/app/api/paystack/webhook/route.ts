import type { NextRequest } from 'next/server';
import { verifyPaystackSignature, parsePaystackEvent } from '@4fx/payments/webhook';
import { activateSubscriptionByReference } from '@/server/subscription/activate';

/**
 * Paystack webhook endpoint.
 *
 * Paystack expects a 200 response within a few seconds. We:
 *  1. Verify the x-paystack-signature header against the raw body
 *  2. Parse the event
 *  3. For charge.success: activate the matching subscription (idempotent)
 *  4. Always return 200 — Paystack will retry on non-2xx, which would
 *     create duplicate processing attempts. We swallow business-logic
 *     "this reference doesn't exist" errors as 200 with a note (Paystack
 *     wouldn't be helped by retrying), but return 401 on signature mismatch.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get('x-paystack-signature');

  if (!verifyPaystackSignature(raw, signature)) {
    return new Response('invalid signature', { status: 401 });
  }

  let event;
  try {
    event = parsePaystackEvent(raw);
  } catch {
    return new Response('invalid payload', { status: 400 });
  }

  // Only charge.success carries enough info for our v1 activation logic.
  // Other events (subscription.create, invoice.update, …) are noise for v1.
  if (event.event !== 'charge.success') {
    return Response.json({ received: true, ignored: event.event });
  }

  const reference = event.data?.reference;
  const status = event.data?.status ?? 'unknown';
  const amountKobo = typeof event.data?.amount === 'number' ? event.data.amount : 0;

  if (!reference) {
    return Response.json({ received: true, error: 'missing reference' });
  }

  const result = await activateSubscriptionByReference({
    reference,
    paystackEvent: event.event,
    status,
    amountKobo,
    rawPayload: event,
  });

  if (!result.ok) {
    // Log but don't fail — Paystack would retry, which can't fix this.
    console.warn(`[paystack-webhook] activation skipped: ${result.code} ref=${reference}`);
    return Response.json({ received: true, skipped: result.code });
  }

  return Response.json({ received: true, status: result.status });
}
