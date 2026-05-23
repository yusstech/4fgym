import { describe, it, expect } from 'vitest';
import { SignupInputSchema } from './signup';

describe('SignupInputSchema', () => {
  const validInput = {
    email: 'Member@Example.com',
    password: 'tough-pass1',
    fullName: 'Ada Lovelace',
    phone: '+2348012345678',
  };

  it('accepts a well-formed signup', () => {
    const r = SignupInputSchema.safeParse(validInput);
    expect(r.success).toBe(true);
  });

  it('lowercases and trims email so duplicate detection works', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, email: '  MEMBER@example.com  ' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe('member@example.com');
  });

  it('rejects invalid emails', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, email: 'not-an-email' });
    expect(r.success).toBe(false);
  });

  it('requires password ≥ 8 chars', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, password: 'short1' });
    expect(r.success).toBe(false);
  });

  it('requires password to mix letters and numbers', () => {
    const noNumbers = SignupInputSchema.safeParse({ ...validInput, password: 'allletters' });
    expect(noNumbers.success).toBe(false);
    const noLetters = SignupInputSchema.safeParse({ ...validInput, password: '12345678' });
    expect(noLetters.success).toBe(false);
  });

  it('requires full name ≥ 2 chars', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, fullName: 'A' });
    expect(r.success).toBe(false);
  });

  it('treats empty phone as undefined (it is optional)', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, phone: '' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone).toBeUndefined();
  });

  it('rejects too-short phone when provided', () => {
    const r = SignupInputSchema.safeParse({ ...validInput, phone: '123' });
    expect(r.success).toBe(false);
  });
});
