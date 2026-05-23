import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createHmac } from 'node:crypto';
import { verifyPaystackSignature, parsePaystackEvent } from './webhook';

describe('verifyPaystackSignature', () => {
  const originalSecret = process.env.PAYSTACK_SECRET_KEY;

  beforeEach(() => {
    process.env.PAYSTACK_SECRET_KEY = 'sk_test_abc123';
  });
  afterEach(() => {
    process.env.PAYSTACK_SECRET_KEY = originalSecret;
  });

  it('returns true for a valid signature', () => {
    const body = JSON.stringify({ event: 'charge.success' });
    const sig = createHmac('sha512', 'sk_test_abc123').update(body).digest('hex');
    expect(verifyPaystackSignature(body, sig)).toBe(true);
  });

  it('returns false for a tampered body', () => {
    const body = JSON.stringify({ event: 'charge.success' });
    const sig = createHmac('sha512', 'sk_test_abc123').update(body).digest('hex');
    const tampered = JSON.stringify({ event: 'charge.failed' });
    expect(verifyPaystackSignature(tampered, sig)).toBe(false);
  });

  it('returns false for a missing signature', () => {
    expect(verifyPaystackSignature('{}', null)).toBe(false);
  });

  it('returns false when secret is unset', () => {
    delete process.env.PAYSTACK_SECRET_KEY;
    expect(verifyPaystackSignature('{}', 'abc')).toBe(false);
  });
});

describe('parsePaystackEvent', () => {
  it('parses a valid webhook body', () => {
    const event = parsePaystackEvent(
      JSON.stringify({ event: 'subscription.create', data: { subscription_code: 'SUB_xyz' } }),
    );
    expect(event.event).toBe('subscription.create');
    expect(event.data.subscription_code).toBe('SUB_xyz');
  });
});
