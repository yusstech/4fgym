import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import styles from './Card.module.css';

export type CardVariant = 'flat' | 'raised' | 'outlined';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  interactive?: boolean;
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'raised', interactive, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        styles.root,
        styles[`variant-${variant}`],
        interactive && styles.interactive,
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
});
