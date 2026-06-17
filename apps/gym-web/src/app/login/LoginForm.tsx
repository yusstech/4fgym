'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { Button, Card, Field, Input } from '@4fx/ui';
import styles from './login.module.css';

export function LoginForm({
  callbackUrl,
  initialError,
}: {
  callbackUrl?: string;
  initialError?: string;
}) {
  const [error, setError] = useState<string | undefined>(initialError);
  const [pending, setPending] = useState(false);

  // We deliberately call the client-side `signIn` (which posts to
  // /api/auth/callback/credentials) instead of a server action. NextAuth v5
  // beta + Next.js 15 server actions don't reliably propagate the
  // Set-Cookie header from signIn() to the browser; the direct callback
  // route does. On success NextAuth issues the redirect itself.
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    setPending(true);
    const data = new FormData(e.currentTarget);
    const res = await signIn('credentials', {
      email: String(data.get('email') ?? ''),
      password: String(data.get('password') ?? ''),
      redirect: true,
      callbackUrl: callbackUrl ?? '/account',
    });
    // If we get here, signIn returned without redirecting — treat as failure.
    if (res?.error) {
      setError("Those credentials don't match — or your email isn't verified yet.");
    }
    setPending(false);
  }

  return (
    <Card variant="raised" className={styles.card}>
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
        <p className={styles.fineprint}>
          New here?{' '}
          <Link href="/signup" className={styles.link}>
            Create an account
          </Link>
          .
        </p>
      </form>
    </Card>
  );
}
