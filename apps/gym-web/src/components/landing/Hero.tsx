import Link from 'next/link';
import { Button } from '@4fx/ui';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.root}>
      <div className={`${styles.inner} flex flex-col items-start gap-8`}>
        <span className={styles.eyebrow}>4FEXELLENCE · GYM</span>
        <h1 className={styles.headline}>
          Train like
          <br />
          you mean it.
        </h1>
        <p className={styles.lede}>
          A members&apos; gym built for the people who show up. Personal training, group classes, and
          a recovery floor that actually gets used.
        </p>
        <div className={`${styles.actions} flex flex-wrap gap-4`}>
          <Link href="/signup">
            <Button size="lg" variant="primary">
              Start a membership
            </Button>
          </Link>
          <Link href="/plans">
            <Button size="lg" variant="ghost">
              See plans
            </Button>
          </Link>
        </div>
      </div>
      <div className={styles.glow} aria-hidden="true" />
    </section>
  );
}
