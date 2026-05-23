import { type HTMLAttributes, type CSSProperties } from 'react';
import { cx } from '../utils/cx';
import styles from './Stack.module.css';

export type StackProps = HTMLAttributes<HTMLDivElement> & {
  direction?: 'row' | 'column';
  gap?: number;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
};

export function Stack({
  direction = 'column',
  gap = 4,
  align,
  justify,
  wrap,
  className,
  style,
  ...rest
}: StackProps) {
  const cssVars: CSSProperties = { '--stack-gap': `${gap * 0.25}rem` } as CSSProperties;
  return (
    <div
      className={cx(
        styles.root,
        styles[`dir-${direction}`],
        align && styles[`align-${align}`],
        justify && styles[`justify-${justify}`],
        wrap && styles.wrap,
        className,
      )}
      style={{ ...cssVars, ...style }}
      {...rest}
    />
  );
}
