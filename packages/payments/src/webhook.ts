import { createHmac, timingSafeEqual } from 'node:crypto';
import type { PaystackEvent } from './types';

/**
 * Verify a Paystack webhook signature.
 *
 * Paystack signs every webhook body with HMAC-SHA512 using your secret key,
 * sent as the `x-paystack-signature` header. We compare using constant-time
 * comparison to avoid timing attacks.
 *
 * @returns true if the signature is valid for the given raw body
 */
export function verifyPaystackSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;

  const expected = createHmac('sha512', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function parsePaystackEvent(rawBody: string): PaystackEvent {
  return JSON.parse(rawBody) as PaystackEvent;
}
