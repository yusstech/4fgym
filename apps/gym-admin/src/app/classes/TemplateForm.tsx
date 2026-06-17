'use client';

import { useActionState } from 'react';
import { Button, Field, Input } from '@4fx/ui';
import type { TemplateFormState } from './templates/new/actions';
import formStyles from './trainer-form.module.css';
import styles from './template-form.module.css';

const INITIAL: TemplateFormState = {};

const WEEKDAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

type Props = {
  action: (prev: TemplateFormState, formData: FormData) => Promise<TemplateFormState>;
  submitLabel: string;
  trainers: Array<{ id: string; fullName: string }>;
  initial?: {
    name: string;
    description: string;
    trainerId: string;
    capacity: string;
    durationMin: string;
    weekdays: number[];
    startTime: string;
    startsOn: string;
    endsOn: string;
    active: boolean;
  };
};

export function TemplateForm({ action, submitLabel, trainers, initial }: Props) {
  const [state, dispatch, pending] = useActionState(action, INITIAL);
  const v = state.values ?? initial;

  const selectedWeekdays = (() => {
    if (state.values?.weekdays !== undefined) {
      return new Set(
        state.values.weekdays
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n)),
      );
    }
    return new Set(initial?.weekdays ?? []);
  })();

  const activeChecked = state.values
    ? state.values.active === 'true'
    : initial?.active ?? true;

  return (
    <form action={dispatch} className={formStyles.form} noValidate>
      {state.error && <p className={formStyles.formError}>{state.error}</p>}

      <Field label="Class name" error={state.fieldErrors?.name}>
        {(p) => <Input {...p} name="name" type="text" required defaultValue={v?.name} />}
      </Field>

      <Field label="Description" hint="Optional. Shown on the class detail page." error={state.fieldErrors?.description}>
        {(p) => (
          <textarea
            {...p}
            name="description"
            rows={3}
            className={formStyles.textarea}
            defaultValue={v?.description ?? ''}
          />
        )}
      </Field>

      <Field label="Trainer" error={state.fieldErrors?.trainerId}>
        {(p) => (
          <select
            {...p}
            name="trainerId"
            required
            defaultValue={v?.trainerId ?? ''}
            className={styles.select}
          >
            <option value="" disabled>
              Choose a trainer…
            </option>
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName}
              </option>
            ))}
          </select>
        )}
      </Field>

      <div className={styles.row3}>
        <Field label="Capacity" error={state.fieldErrors?.capacity}>
          {(p) => (
            <Input
              {...p}
              name="capacity"
              type="number"
              min={1}
              step={1}
              required
              defaultValue={v?.capacity ?? '15'}
            />
          )}
        </Field>
        <Field label="Duration (min)" error={state.fieldErrors?.durationMin}>
          {(p) => (
            <Input
              {...p}
              name="durationMin"
              type="number"
              min={10}
              step={5}
              required
              defaultValue={v?.durationMin ?? '45'}
            />
          )}
        </Field>
        <Field label="Start time" hint="Local (Lagos)" error={state.fieldErrors?.startTime}>
          {(p) => (
            <Input
              {...p}
              name="startTime"
              type="time"
              required
              defaultValue={v?.startTime ?? '06:00'}
            />
          )}
        </Field>
      </div>

      <Field label="Weekdays" error={state.fieldErrors?.weekdays}>
        {() => (
          <div className={styles.weekdayRow}>
            {WEEKDAYS.map((d) => {
              const checked = selectedWeekdays.has(d.value);
              return (
                <label key={d.value} className={`${styles.weekday} ${checked ? styles.weekdayOn : ''}`}>
                  <input
                    type="checkbox"
                    name="weekdays"
                    value={d.value}
                    defaultChecked={checked}
                  />
                  <span>{d.label}</span>
                </label>
              );
            })}
          </div>
        )}
      </Field>

      <div className={styles.row2}>
        <Field label="Starts on" error={state.fieldErrors?.startsOn}>
          {(p) => (
            <Input
              {...p}
              name="startsOn"
              type="date"
              required
              defaultValue={v?.startsOn ?? ''}
            />
          )}
        </Field>
        <Field label="Ends on" hint="Optional" error={state.fieldErrors?.endsOn}>
          {(p) => (
            <Input
              {...p}
              name="endsOn"
              type="date"
              defaultValue={v?.endsOn ?? ''}
            />
          )}
        </Field>
      </div>

      <label className={formStyles.checkboxRow}>
        <input
          type="checkbox"
          name="active"
          defaultChecked={activeChecked}
          className={formStyles.checkbox}
        />
        <span>Active — generate sessions and show on the customer schedule</span>
      </label>

      <Button type="submit" variant="primary" size="lg" loading={pending} fullWidth>
        {pending ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
