import { describe, it, expect } from 'vitest';
import { ProfileUpdateSchema } from './update';

describe('ProfileUpdateSchema', () => {
  const valid = {
    fullName: 'Ada Lovelace',
    phone: '+2348012345678',
    photoUrl: 'https://example.com/me.jpg',
    emergencyContact: 'Charles Babbage · +44 7700 900123',
    dob: '1990-12-10',
  };

  it('accepts a well-formed update', () => {
    const r = ProfileUpdateSchema.safeParse(valid);
    expect(r.success).toBe(true);
  });

  it('treats empty strings as cleared optionals', () => {
    const r = ProfileUpdateSchema.safeParse({
      fullName: 'Ada Lovelace',
      phone: '',
      photoUrl: '',
      emergencyContact: '',
      dob: '',
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.phone).toBeUndefined();
      expect(r.data.photoUrl).toBeUndefined();
      expect(r.data.emergencyContact).toBeUndefined();
      expect(r.data.dob).toBeUndefined();
    }
  });

  it('requires full name ≥ 2 chars', () => {
    const r = ProfileUpdateSchema.safeParse({ ...valid, fullName: 'A' });
    expect(r.success).toBe(false);
  });

  it('rejects malformed photo URL', () => {
    const r = ProfileUpdateSchema.safeParse({ ...valid, photoUrl: 'not-a-url' });
    expect(r.success).toBe(false);
  });

  it('parses ISO date string to Date', () => {
    const r = ProfileUpdateSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.dob).toBeInstanceOf(Date);
      expect(r.data.dob?.toISOString().slice(0, 10)).toBe('1990-12-10');
    }
  });

  it('rejects garbage date string', () => {
    const r = ProfileUpdateSchema.safeParse({ ...valid, dob: 'not-a-date' });
    expect(r.success).toBe(false);
  });
});
