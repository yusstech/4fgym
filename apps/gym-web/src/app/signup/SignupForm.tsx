'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Button, Card, Field, Input } from '@4fx/ui';
import { signUpAction, type SignupActionState } from './actions';
import styles from './signup.module.css';

const INITIAL: SignupActionState = {};

export function SignupForm() {
  const [state, action, pending] = useActionState(signUpAction, INITIAL);

  return (
    <Card variant="raised" className={styles.card}>
      <form action={action} className={styles.form} noValidate>
        {state.error && <p className={styles.formError}>{state.error}</p>}
        <Field label="Full name" error={state.fieldErrors?.fullName}>
          {(p) => (
            <Input
              {...p}
              name="fullName"
              type="text"
              autoComplete="name"
              required
              defaultValue={state.values?.fullName}
            />
          )}
        </Field>
        <Field label="Email" error={state.fieldErrors?.email}>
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
        <Field
          label="Phone"
          hint="Optional. We'll use it for class booking reminders."
          error={state.fieldErrors?.phone}
        >
          {(p) => (
            <Input
              {...p}
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={state.values?.phone}
            />
          )}
        </Field>
        <Field label="Password" hint="Min 8 characters with letters and numbers." error={state.fieldErrors?.password}>
          {(p) => (
            <Input
              {...p}
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          )}
        </Field>
        <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
        <p className={styles.fineprint}>
          Already a member?{' '}
          <Link href="/login" className={styles.link}>
            Sign in
          </Link>
          .
        </p>
      </form>
    </Card>
  );
}
