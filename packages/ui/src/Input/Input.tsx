import { forwardRef, type InputHTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import styles from './Input.module.css';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      data-invalid={invalid || undefined}
      className={cx(styles.root, className)}
      {...rest}
    />
  );
});
