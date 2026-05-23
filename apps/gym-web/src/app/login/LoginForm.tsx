'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Button, Card, Field, Input } from '@4fx/ui';
import { loginAction, type LoginActionState } from './actions';
import styles from './login.module.css';

const INITIAL: LoginActionState = {};

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState(loginAction, INITIAL);

  return (
    <Card variant="raised" className={styles.card}>
      <form action={action} className={styles.form} noValidate>
        {state.error && <p className={styles.formError}>{state.error}</p>}
        <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/account'} />
        <Field label="Email">
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={state.values?.email}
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
