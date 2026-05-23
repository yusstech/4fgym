import { useId, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Field.module.css';

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode;
  className?: string;
};

export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  const descId = hint || error ? `${id}-desc` : undefined;
  return (
    <div className={cx(styles.root, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': descId,
      })}
      {(hint || error) && (
        <p id={descId} className={cx(styles.desc, error && styles.error)}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
