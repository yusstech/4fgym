import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock @4fx/db before importing the module under test
vi.mock('@4fx/db', () => ({
  CheckInMethod: { QR: 'QR', MANUAL: 'MANUAL', SELF: 'SELF' },
  SubscriptionStatus: { PENDING: 'PENDING', ACTIVE: 'ACTIVE', EXPIRED: 'EXPIRED' },
  prisma: {
    memberProfile: { findUnique: vi.fn() },
    subscription: { findFirst: vi.fn() },
    checkIn: { findFirst: vi.fn(), create: vi.fn() },
  },
}));

import { prisma } from '@4fx/db';
import { selfCheckIn } from './self-checkin';

const validToken = 'a'.repeat(64);

beforeEach(() => {
  vi.clearAllMocks();
  process.env.VENUE_CHECKIN_TOKEN = validToken;
});

describe('selfCheckIn', () => {
  it('returns config_missing when env var is empty', async () => {
    process.env.VENUE_CHECKIN_TOKEN = '';
    const r = await selfCheckIn('m1', validToken);
    expect(r).toMatchObject({ ok: false, code: 'config_missing' });
    expect(prisma.memberProfile.findUnique).not.toHaveBeenCalled();
  });

  it('rejects a token of the wrong length', async () => {
    const r = await selfCheckIn('m1', 'short');
    expect(r).toMatchObject({ ok: false, code: 'invalid_token' });
  });

  it('rejects a token that does not match', async () => {
    const r = await selfCheckIn('m1', 'b'.repeat(64));
    expect(r).toMatchObject({ ok: false, code: 'invalid_token' });
  });

  it('rejects when the member has no profile', async () => {
    vi.mocked(prisma.memberProfile.findUnique).mockResolvedValueOnce(null);
    const r = await selfCheckIn('m1', validToken);
    expect(r).toMatchObject({ ok: false, code: 'member_not_found' });
  });

  it('rejects when there is no active subscription', async () => {
    vi.mocked(prisma.memberProfile.findUnique).mockResolvedValueOnce({ fullName: 'Yusuf' } as never);
    vi.mocked(prisma.subscription.findFirst).mockResolvedValueOnce(null);
    const r = await selfCheckIn('m1', validToken);
    expect(r).toMatchObject({ ok: false, code: 'no_active_subscription' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain('Yusuf');
  });

  it('writes a CheckIn on first scan of the day', async () => {
    vi.mocked(prisma.memberProfile.findUnique).mockResolvedValueOnce({ fullName: 'Yusuf' } as never);
    vi.mocked(prisma.subscription.findFirst).mockResolvedValueOnce({
      plan: { name: 'Monthly' },
      expiresAt: new Date('2027-01-01'),
    } as never);
    vi.mocked(prisma.checkIn.findFirst).mockResolvedValueOnce(null);

    const r = await selfCheckIn('m1', validToken);
    expect(r).toMatchObject({
      ok: true,
      memberName: 'Yusuf',
      planName: 'Monthly',
      alreadyCheckedInToday: false,
    });
    expect(prisma.checkIn.create).toHaveBeenCalledWith({
      data: { memberId: 'm1', method: 'SELF' },
    });
  });

  it('does not write a duplicate CheckIn on a same-day re-scan', async () => {
    vi.mocked(prisma.memberProfile.findUnique).mockResolvedValueOnce({ fullName: 'Yusuf' } as never);
    vi.mocked(prisma.subscription.findFirst).mockResolvedValueOnce({
      plan: { name: 'Monthly' },
      expiresAt: new Date('2027-01-01'),
    } as never);
    vi.mocked(prisma.checkIn.findFirst).mockResolvedValueOnce({ id: 'ci-1' } as never);

    const r = await selfCheckIn('m1', validToken);
    expect(r).toMatchObject({
      ok: true,
      alreadyCheckedInToday: true,
    });
    expect(prisma.checkIn.create).not.toHaveBeenCalled();
  });
});
