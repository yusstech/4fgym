import { describe, it, expect } from 'vitest';
import { monthlyEquivalentKobo } from './dashboard';

describe('monthlyEquivalentKobo', () => {
  it('returns the full price for a 30-day plan', () => {
    expect(monthlyEquivalentKobo(35_000_00, 30)).toBe(35_000_00);
  });

  it('halves the price for a 60-day plan', () => {
    expect(monthlyEquivalentKobo(60_000_00, 60)).toBe(30_000_00);
  });

  it('thirds the price for a 90-day plan', () => {
    expect(monthlyEquivalentKobo(90_000_00, 90)).toBe(30_000_00);
  });

  it('scales up a 7-day plan to 30/7 of its price', () => {
    // 10,000 NGN * 30 / 7 = 42857.14… → rounded to 4285714 kobo
    expect(monthlyEquivalentKobo(10_000_00, 7)).toBe(4_285_714);
  });

  it('returns 0 for an invalid (<=0) duration', () => {
    expect(monthlyEquivalentKobo(35_000_00, 0)).toBe(0);
    expect(monthlyEquivalentKobo(35_000_00, -5)).toBe(0);
  });

  it('returns 0 for a zero-price plan', () => {
    expect(monthlyEquivalentKobo(0, 30)).toBe(0);
  });
});
