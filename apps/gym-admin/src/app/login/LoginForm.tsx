'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { Button, Field, Input } from '@4fx/ui';
import styles from './login.module.css';

// Same NextAuth v5 + Next 15 server-action cookie quirk as gym-web: route
// auth through the client-side `signIn` (posts to
// /api/auth/callback/credentials) so Set-Cookie reaches the browser.
export function LoginForm({
  callbackUrl,
  initialError,
}: {
  callbackUrl?: string;
  initialError?: string;
}) {
  const [error, setError] = useState<string | undefined>(initialError);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    setPending(true);
    const data = new FormData(e.currentTarget);
    const res = await signIn('credentials', {
      email: String(data.get('email') ?? ''),
      password: String(data.get('password') ?? ''),
      redirect: true,
      callbackUrl: callbackUrl ?? '/dashboard',
    });
    if (res?.error) {
      setError("Those credentials don't match a staff account.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className={styles.form} noValidate>
      {error && <p className={styles.formError}>{error}</p>}
      <Field label="Email">
        {(p) => (
          <Input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        )}
      </Field>
      <Field label="Password">
        {(p) => (
          <Input
            {...p}
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            required
          />
        )}
      </Field>
      <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
