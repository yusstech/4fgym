'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { signUp, type SignupResult } from '@/server/auth/signup';

export type SignupActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: { email: string; fullName: string; phone: string };
};

export async function signUpAction(
  _prev: SignupActionState,
  formData: FormData,
): Promise<SignupActionState> {
  const input = {
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
    fullName: String(formData.get('fullName') ?? ''),
    phone: String(formData.get('phone') ?? ''),
  };

  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  const baseUrl = `${proto}://${host}`;

  const result: SignupResult = await signUp(input, baseUrl);

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: result.fieldErrors,
      values: { email: input.email, fullName: input.fullName, phone: input.phone },
    };
  }

  redirect('/signup/check-email');
}
