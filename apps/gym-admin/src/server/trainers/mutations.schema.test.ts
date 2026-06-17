import { describe, it, expect } from 'vitest';
import { TrainerInputSchema } from './mutations';

describe('TrainerInputSchema', () => {
  const valid = {
    fullName: 'Sade Adekunle',
    bio: 'Certified PT, 8 years',
    specialties: 'HIIT\nStrength\nMobility',
    photoUrl: '',
    active: 'true',
  };

  it('accepts well-formed input', () => {
    const r = TrainerInputSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.fullName).toBe('Sade Adekunle');
      expect(r.data.specialties).toEqual(['HIIT', 'Strength', 'Mobility']);
      expect(r.data.photoUrl).toBeNull();
      expect(r.data.bio).toBe('Certified PT, 8 years');
    }
  });

  it('rejects empty name', () => {
    const r = TrainerInputSchema.safeParse({ ...valid, fullName: 'A' });
    expect(r.success).toBe(false);
  });

  it('rejects a non-http photo URL', () => {
    const r = TrainerInputSchema.safeParse({ ...valid, photoUrl: 'data:image/png;base64,abc' });
    expect(r.success).toBe(false);
  });

  it('accepts an https photo URL', () => {
    const r = TrainerInputSchema.safeParse({ ...valid, photoUrl: 'https://cdn/x.jpg' });
    expect(r.success).toBe(true);
  });

  it('caps specialties at 12', () => {
    const r = TrainerInputSchema.safeParse({
      ...valid,
      specialties: Array.from({ length: 20 }, (_, i) => `Specialty ${i + 1}`).join('\n'),
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.specialties).toHaveLength(12);
  });

  it('treats empty bio as null', () => {
    const r = TrainerInputSchema.safeParse({ ...valid, bio: '' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.bio).toBeNull();
  });
});
