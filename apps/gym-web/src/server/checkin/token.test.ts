import { describe, it, expect } from 'vitest';
import { todayInLagos } from './token';

describe('todayInLagos', () => {
  it('returns a YYYY-MM-DD string', () => {
    const s = todayInLagos();
    expect(s).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('rolls over to the next day at Lagos midnight (WAT, UTC+1), not UTC midnight', () => {
    // 23:30 UTC on March 14 == 00:30 March 15 in Lagos.
    const utcDate = new Date('2027-03-14T23:30:00Z');
    expect(todayInLagos(utcDate)).toBe('2027-03-15');
  });

  it('is stable across short time spans within the same Lagos day', () => {
    const morning = new Date('2027-03-15T08:00:00Z'); // 09:00 Lagos
    const evening = new Date('2027-03-15T20:00:00Z'); // 21:00 Lagos
    expect(todayInLagos(morning)).toBe(todayInLagos(evening));
  });

  it('returns previous Lagos day for UTC times just before Lagos midnight', () => {
    const lateNight = new Date('2027-03-14T22:30:00Z'); // 23:30 Lagos on the 14th
    expect(todayInLagos(lateNight)).toBe('2027-03-14');
  });
});
