import Link from 'next/link';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.root}>
      <div className={`${styles.inner} flex flex-col md:flex-row md:items-center md:justify-between gap-6`}>
        <div>
          <p className={styles.mark}>
            <span className={styles.brand}>4FX</span> GYM
          </p>
          <p className={styles.tagline}>Train. Sweat. Recover.</p>
        </div>
        <nav className={`${styles.nav} flex flex-wrap gap-6`}>
          <Link href="/plans">Plans</Link>
          <Link href="/classes">Classes</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <p className={styles.legal}>© {new Date().getFullYear()} 4FEXELLENCE. All rights reserved.</p>
    </footer>
  );
}
