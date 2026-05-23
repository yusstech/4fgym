'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

export type LoginActionState = {
  error?: string;
  values?: { email: string };
};

export async function loginAction(
  _prev: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const emailValue = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const callbackUrl = String(formData.get('callbackUrl') ?? '/account');

  try {
    await signIn('credentials', {
      email: emailValue,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (err) {
    if (err instanceof AuthError) {
      const message =
        err.type === 'CredentialsSignin'
          ? "Those credentials don't match — or your email isn't verified yet."
          : 'Sign in failed. Try again.';
      return { error: message, values: { email: emailValue } };
    }
    throw err;
  }
}
