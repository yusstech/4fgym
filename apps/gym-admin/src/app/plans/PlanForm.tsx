'use client';

import { useActionState } from 'react';
import { Button, Field, Input } from '@4fx/ui';
import type { PlanFormState } from './new/actions';
import styles from './plan-form.module.css';

const INITIAL: PlanFormState = {};

type Props = {
  action: (prev: PlanFormState, formData: FormData) => Promise<PlanFormState>;
  submitLabel: string;
  initial?: {
    name: string;
    priceNaira: string;
    durationDays: string;
    perks: string;
    active: boolean;
  };
};

export function PlanForm({ action, submitLabel, initial }: Props) {
  const [state, dispatch, pending] = useActionState(action, INITIAL);
  const v = state.values ?? initial;

  // Checkbox: state.values carries the submitted string ('true' | 'false');
  // initial carries the persisted boolean. Prefer the submitted value so a
  // failed validation doesn't silently re-tick a box the user just unticked.
  const activeChecked = state.values
    ? state.values.active === 'true'
    : initial?.active ?? true;

  return (
    <form action={dispatch} className={styles.form} noValidate>
      {state.error && <p className={styles.formError}>{state.error}</p>}

      <Field label="Name" error={state.fieldErrors?.name}>
        {(p) => <Input {...p} name="name" type="text" required defaultValue={v?.name} />}
      </Field>

      <div className={styles.row}>
        <Field label="Price (NGN)" hint="Whole naira, no decimals" error={state.fieldErrors?.priceNaira}>
          {(p) => (
            <Input
              {...p}
              name="priceNaira"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={v?.priceNaira ?? '0'}
            />
          )}
        </Field>
        <Field label="Duration (days)" error={state.fieldErrors?.durationDays}>
          {(p) => (
            <Input
              {...p}
              name="durationDays"
              type="number"
              min={1}
              step={1}
              required
              defaultValue={v?.durationDays ?? '30'}
            />
          )}
        </Field>
      </div>

      <Field
        label="Perks"
        hint="One per line. First few show up on the customer pricing cards."
        error={state.fieldErrors?.perks}
      >
        {(p) => (
          <textarea
            {...p}
            name="perks"
            rows={6}
            className={styles.textarea}
            defaultValue={v?.perks ?? ''}
            placeholder={'Unlimited access\nAll group classes\n1 PT session per month'}
          />
        )}
      </Field>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          name="active"
          defaultChecked={activeChecked}
          className={styles.checkbox}
        />
        <span>Active — show this plan to customers</span>
      </label>

      <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
        {pending ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
