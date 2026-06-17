'use client';

import { useActionState } from 'react';
import { Button, Field, Input } from '@4fx/ui';
import type { TrainerFormState } from './trainers/new/actions';
import formStyles from './trainer-form.module.css';

const INITIAL: TrainerFormState = {};

type Props = {
  action: (prev: TrainerFormState, formData: FormData) => Promise<TrainerFormState>;
  submitLabel: string;
  initial?: {
    fullName: string;
    bio: string;
    specialties: string;
    photoUrl: string;
    active: boolean;
  };
};

export function TrainerForm({ action, submitLabel, initial }: Props) {
  const [state, dispatch, pending] = useActionState(action, INITIAL);
  const v = state.values ?? initial;

  const activeChecked = state.values
    ? state.values.active === 'true'
    : initial?.active ?? true;

  return (
    <form action={dispatch} className={formStyles.form} noValidate>
      {state.error && <p className={formStyles.formError}>{state.error}</p>}

      <Field label="Full name" error={state.fieldErrors?.fullName}>
        {(p) => (
          <Input {...p} name="fullName" type="text" required defaultValue={v?.fullName} />
        )}
      </Field>

      <Field label="Bio" hint="Optional. Shown to customers on the class detail page." error={state.fieldErrors?.bio}>
        {(p) => (
          <textarea
            {...p}
            name="bio"
            rows={4}
            className={formStyles.textarea}
            defaultValue={v?.bio ?? ''}
          />
        )}
      </Field>

      <Field
        label="Specialties"
        hint="One per line. Up to 12 — first few show as chips."
        error={state.fieldErrors?.specialties}
      >
        {(p) => (
          <textarea
            {...p}
            name="specialties"
            rows={4}
            className={formStyles.textarea}
            defaultValue={v?.specialties ?? ''}
            placeholder={'HIIT\nStrength\nMobility'}
          />
        )}
      </Field>

      <Field label="Photo URL" hint="https://… (optional)" error={state.fieldErrors?.photoUrl}>
        {(p) => (
          <Input
            {...p}
            name="photoUrl"
            type="url"
            defaultValue={v?.photoUrl ?? ''}
            placeholder="https://"
          />
        )}
      </Field>

      <label className={formStyles.checkboxRow}>
        <input
          type="checkbox"
          name="active"
          defaultChecked={activeChecked}
          className={formStyles.checkbox}
        />
        <span>Active — available when scheduling classes</span>
      </label>

      <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
        {pending ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
