import { describe, it, expect } from 'vitest';
import { TemplateInputSchema } from './templates';

describe('TemplateInputSchema', () => {
  const valid = {
    name: 'HIIT',
    description: 'High-intensity',
    trainerId: 'trainer_123',
    capacity: '15',
    durationMin: '45',
    weekdays: '1,3,5',
    startTime: '06:00',
    startsOn: '2026-06-01',
    endsOn: '',
    active: 'true',
  };

  it('accepts well-formed input and coerces types', () => {
    const r = TemplateInputSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.capacity).toBe(15);
      expect(r.data.durationMin).toBe(45);
      expect(r.data.weekdays).toEqual([1, 3, 5]);
      expect(r.data.endsOn).toBeNull();
    }
  });

  it('rejects an empty weekday list', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, weekdays: '' });
    expect(r.success).toBe(false);
  });

  it('rejects a bad time string', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, startTime: '25:00' });
    expect(r.success).toBe(false);
  });

  it('rejects capacity 0', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, capacity: '0' });
    expect(r.success).toBe(false);
  });

  it('rejects duration < 10 minutes', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, durationMin: '5' });
    expect(r.success).toBe(false);
  });

  it('rejects endsOn before startsOn', () => {
    const r = TemplateInputSchema.safeParse({
      ...valid,
      startsOn: '2026-06-15',
      endsOn: '2026-06-01',
    });
    expect(r.success).toBe(false);
  });

  it('deduplicates and sorts weekdays', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, weekdays: '5,1,3,1,5' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.weekdays).toEqual([1, 3, 5]);
  });

  it('rejects weekday out of range', () => {
    const r = TemplateInputSchema.safeParse({ ...valid, weekdays: '1,7' });
    expect(r.success).toBe(false);
  });
});
