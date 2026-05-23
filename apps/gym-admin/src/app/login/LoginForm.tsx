'use client';

import { useActionState } from 'react';
import { Button, Field, Input } from '@4fx/ui';
import { adminLoginAction, type AdminLoginState } from './actions';
import styles from './login.module.css';

const INITIAL: AdminLoginState = {};

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState(adminLoginAction, INITIAL);

  return (
    <form action={action} className={styles.form} noValidate>
      {state.error && <p className={styles.formError}>{state.error}</p>}
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/dashboard'} />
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
    </form>
  );
}
