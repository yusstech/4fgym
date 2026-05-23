'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

export type AdminLoginState = {
  error?: string;
  values?: { email: string };
};

export async function adminLoginAction(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const emailValue = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const callbackUrl = String(formData.get('callbackUrl') ?? '/dashboard');

  try {
    await signIn('credentials', {
      email: emailValue,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        error: "Those credentials don't match a staff account.",
        values: { email: emailValue },
      };
    }
    throw err;
  }
}
