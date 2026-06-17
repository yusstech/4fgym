import { describe, it, expect } from 'vitest';
import { lagosDateTimeToUtc, lagosWeekday, parseLagosDate, lagosDateString } from './time';

describe('lagosDateTimeToUtc', () => {
  it('converts 06:00 Lagos to 05:00 UTC on the same day', () => {
    const date = new Date('2026-06-01T00:00:00Z');
    const utc = lagosDateTimeToUtc(date, '06:00');
    expect(utc.toISOString()).toBe('2026-06-01T05:00:00.000Z');
  });

  it('handles midnight Lagos crossing into previous UTC day', () => {
    const date = new Date('2026-06-01T00:00:00Z');
    const utc = lagosDateTimeToUtc(date, '00:30');
    expect(utc.toISOString()).toBe('2026-05-31T23:30:00.000Z');
  });

  it('reads the Lagos calendar date even if input is constructed in UTC', () => {
    // 2026-06-01 23:00 UTC = 2026-06-02 00:00 Lagos.
    const date = new Date('2026-06-01T23:00:00Z');
    const utc = lagosDateTimeToUtc(date, '06:00');
    expect(utc.toISOString()).toBe('2026-06-02T05:00:00.000Z');
  });
});

describe('lagosWeekday', () => {
  it('returns 1 (Mon) for a Monday Lagos morning', () => {
    // 2026-06-01 is a Monday.
    expect(lagosWeekday(new Date('2026-06-01T08:00:00Z'))).toBe(1);
  });

  it('returns 0 (Sun) for late Saturday UTC that is Sunday in Lagos', () => {
    // 2026-06-06 23:30 UTC = 2026-06-07 00:30 Lagos (Sunday).
    expect(lagosWeekday(new Date('2026-06-06T23:30:00Z'))).toBe(0);
  });
});

describe('parseLagosDate', () => {
  it('produces a Date whose Lagos calendar matches the input', () => {
    const d = parseLagosDate('2026-06-15');
    expect(lagosDateString(d)).toBe('2026-06-15');
  });
});
