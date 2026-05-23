import { describe, it, expect } from 'vitest';
import { PlanInputSchema } from './mutations';

describe('PlanInputSchema', () => {
  const valid = {
    name: 'Monthly',
    priceNaira: '35000',
    durationDays: '30',
    perks: 'Unlimited access\nAll group classes\n1 PT session / month',
    active: 'true',
  };

  it('accepts well-formed input and coerces numeric strings', () => {
    const r = PlanInputSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.priceNaira).toBe(35000);
      expect(r.data.durationDays).toBe(30);
      expect(r.data.active).toBe(true);
    }
  });

  it('splits perks textarea into a trimmed array', () => {
    const r = PlanInputSchema.safeParse({
      ...valid,
      perks: '  Unlimited access\n   \nAll group classes\n  ',
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.perks).toEqual(['Unlimited access', 'All group classes']);
  });

  it('caps perks at 12 entries', () => {
    const r = PlanInputSchema.safeParse({
      ...valid,
      perks: Array.from({ length: 20 }, (_, i) => `Perk ${i + 1}`).join('\n'),
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.perks).toHaveLength(12);
  });

  it('rejects negative price', () => {
    const r = PlanInputSchema.safeParse({ ...valid, priceNaira: '-1' });
    expect(r.success).toBe(false);
  });

  it('rejects duration < 1 day', () => {
    const r = PlanInputSchema.safeParse({ ...valid, durationDays: '0' });
    expect(r.success).toBe(false);
  });

  it('rejects empty name', () => {
    const r = PlanInputSchema.safeParse({ ...valid, name: 'A' });
    expect(r.success).toBe(false);
  });
});
