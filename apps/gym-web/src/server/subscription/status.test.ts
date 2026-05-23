import { describe, it, expect } from 'vitest';
import { SubscriptionStatus } from '@4fx/db';
import { effectiveStatus } from './status';

describe('effectiveStatus', () => {
  const past = new Date('2026-01-01');
  const future = new Date('2099-01-01');
  const now = new Date('2026-06-01');

  it('returns ACTIVE when expiresAt is in the future', () => {
    expect(effectiveStatus(SubscriptionStatus.ACTIVE, future, now)).toBe(SubscriptionStatus.ACTIVE);
  });

  it('flips ACTIVE → EXPIRED when expiresAt is in the past', () => {
    expect(effectiveStatus(SubscriptionStatus.ACTIVE, past, now)).toBe(SubscriptionStatus.EXPIRED);
  });

  it('leaves ACTIVE alone if expiresAt is null', () => {
    expect(effectiveStatus(SubscriptionStatus.ACTIVE, null, now)).toBe(SubscriptionStatus.ACTIVE);
  });

  it('does not mutate non-ACTIVE statuses', () => {
    expect(effectiveStatus(SubscriptionStatus.PENDING, past, now)).toBe(SubscriptionStatus.PENDING);
    expect(effectiveStatus(SubscriptionStatus.CANCELLED, past, now)).toBe(SubscriptionStatus.CANCELLED);
    expect(effectiveStatus(SubscriptionStatus.FAILED, past, now)).toBe(SubscriptionStatus.FAILED);
    expect(effectiveStatus(SubscriptionStatus.EXPIRED, past, now)).toBe(SubscriptionStatus.EXPIRED);
  });
});
