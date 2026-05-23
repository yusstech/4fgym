import type { PaystackInitResponse } from './types';

const PAYSTACK_API = 'https://api.paystack.co';

/**
 * Tagged error so callers can distinguish "developer forgot to set the env
 * var" from "Paystack returned 5xx" — both surface as Error otherwise.
 */
export class PaystackConfigError extends Error {
  readonly code = 'PAYSTACK_CONFIG' as const;
  constructor(message: string) {
    super(message);
    this.name = 'PaystackConfigError';
  }
}

function getSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new PaystackConfigError(
      'PAYSTACK_SECRET_KEY is not set. Add it to apps/gym-web/.env.local (use a test key from your Paystack dashboard).',
    );
  }
  return key;
}

async function paystackFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${PAYSTACK_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Paystack ${path} failed: ${res.status} ${body}`);
  }
  return (await res.json()) as T;
}

export const paystack = {
  /**
   * Initialize a one-off transaction. Returns the hosted-checkout URL the
   * client should be redirected to. Amount is in kobo (NGN * 100).
   */
  initTransaction: async (params: {
    email: string;
    amountKobo: number;
    reference: string;
    callbackUrl: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaystackInitResponse> => {
    return paystackFetch<PaystackInitResponse>('/transaction/initialize', {
      method: 'POST',
      body: JSON.stringify({
        email: params.email,
        amount: params.amountKobo,
        reference: params.reference,
        callback_url: params.callbackUrl,
        metadata: params.metadata,
      }),
    });
  },

  /**
   * Verify a transaction by reference. Always call this server-side after
   * the customer returns from the hosted checkout — never trust the redirect
   * payload alone.
   */
  verifyTransaction: async (reference: string): Promise<{ status: string; amount: number }> => {
    const res = await paystackFetch<{
      status: boolean;
      data: { status: string; amount: number };
    }>(`/transaction/verify/${encodeURIComponent(reference)}`);
    return res.data;
  },
};
