import Link from 'next/link';
import { Button } from '@4fx/ui';
import styles from './SiteNav.module.css';

export function SiteNav() {
  return (
    <header className={styles.root}>
      <div className={`${styles.inner} flex items-center justify-between`}>
        <Link href="/" className={styles.brand} aria-label="4FEXELLENCE home">
          <span className={styles.mark}>4FX</span>
          <span className={styles.markSub}>GYM</span>
        </Link>
        <nav className={`${styles.nav} hidden md:flex items-center`}>
          <Link href="/plans" className={styles.link}>
            Plans
          </Link>
          <Link href="/classes" className={styles.link}>
            Classes
          </Link>
          <Link href="/about" className={styles.link}>
            About
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className={`${styles.link} hidden sm:inline`}>
            Sign in
          </Link>
          <Link href="/signup">
            <Button variant="primary" size="sm">
              Join now
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
