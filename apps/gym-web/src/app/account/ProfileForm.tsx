'use client';

import { useActionState } from 'react';
import { Button, Card, Field, Input } from '@4fx/ui';
import { updateProfileAction, type ProfileActionState } from './actions';
import styles from './account.module.css';

const INITIAL: ProfileActionState = {};

type Props = {
  initial: {
    fullName: string;
    phone: string;
    photoUrl: string;
    emergencyContact: string;
    dob: string;
  };
};

export function ProfileForm({ initial }: Props) {
  const [state, action, pending] = useActionState(updateProfileAction, INITIAL);

  return (
    <Card variant="raised" className={styles.card}>
      <form action={action} className={styles.form} noValidate>
        {state.error && <p className={styles.formError}>{state.error}</p>}
        {state.success && <p className={styles.formSuccess}>Saved.</p>}

        <Field label="Full name" error={state.fieldErrors?.fullName}>
          {(p) => (
            <Input {...p} name="fullName" type="text" required defaultValue={initial.fullName} />
          )}
        </Field>
        <Field label="Phone" error={state.fieldErrors?.phone}>
          {(p) => <Input {...p} name="phone" type="tel" defaultValue={initial.phone} />}
        </Field>
        <Field label="Date of birth" error={state.fieldErrors?.dob}>
          {(p) => <Input {...p} name="dob" type="date" defaultValue={initial.dob} />}
        </Field>
        <Field
          label="Profile photo URL"
          hint="Paste a link to a photo (any image host)"
          error={state.fieldErrors?.photoUrl}
        >
          {(p) => (
            <Input
              {...p}
              name="photoUrl"
              type="url"
              placeholder="https://"
              defaultValue={initial.photoUrl}
            />
          )}
        </Field>
        <Field
          label="Emergency contact"
          hint="Name and phone of someone we can call"
          error={state.fieldErrors?.emergencyContact}
        >
          {(p) => (
            <Input
              {...p}
              name="emergencyContact"
              type="text"
              defaultValue={initial.emergencyContact}
            />
          )}
        </Field>
        <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
          {pending ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </Card>
  );
}
