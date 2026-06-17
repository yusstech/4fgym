import { describe, it, expect } from 'vitest';
import { ListPaymentEventsInputSchema, PaymentStatusFilter } from './list';

describe('PaymentStatusFilter', () => {
  it.each(['all', 'success', 'failed', 'other'] as const)('accepts %s', (s) => {
    expect(PaymentStatusFilter.safeParse(s).success).toBe(true);
  });

  it('rejects unknown status', () => {
    expect(PaymentStatusFilter.safeParse('pending').success).toBe(false);
  });
});

describe('ListPaymentEventsInputSchema', () => {
  it('applies defaults when given an empty object', () => {
    const r = ListPaymentEventsInputSchema.parse({});
    expect(r.status).toBe('all');
    expect(r.page).toBe(1);
    expect(r.pageSize).toBe(20);
    expect(r.search).toBeUndefined();
  });

  it('coerces numeric strings', () => {
    const r = ListPaymentEventsInputSchema.parse({ page: '3', pageSize: '50' });
    expect(r.page).toBe(3);
    expect(r.pageSize).toBe(50);
  });

  it('trims search whitespace', () => {
    const r = ListPaymentEventsInputSchema.parse({ search: '  4fx_abc  ' });
    expect(r.search).toBe('4fx_abc');
  });

  it('rejects page < 1', () => {
    expect(ListPaymentEventsInputSchema.safeParse({ page: '0' }).success).toBe(false);
  });

  it('caps pageSize at 100', () => {
    expect(ListPaymentEventsInputSchema.safeParse({ pageSize: '500' }).success).toBe(false);
  });

  it('rejects search longer than 120 chars', () => {
    expect(
      ListPaymentEventsInputSchema.safeParse({ search: 'a'.repeat(121) }).success,
    ).toBe(false);
  });

  it('accepts a fully populated input', () => {
    const r = ListPaymentEventsInputSchema.parse({
      status: 'success',
      search: '4fx_abc123',
      page: '2',
      pageSize: '10',
    });
    expect(r).toEqual({
      status: 'success',
      search: '4fx_abc123',
      page: 2,
      pageSize: 10,
    });
  });
});
