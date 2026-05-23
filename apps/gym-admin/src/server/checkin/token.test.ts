import { describe, it, expect } from 'vitest';
import { todayInLagos } from './token';

describe('todayInLagos (admin copy)', () => {
  it('returns YYYY-MM-DD', () => {
    expect(todayInLagos()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('shares logic with gym-web — Lagos rollover at UTC+1', () => {
    expect(todayInLagos(new Date('2027-03-14T23:30:00Z'))).toBe('2027-03-15');
  });
});
