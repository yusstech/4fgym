import type { Metadata } from 'next';
import { CheckInDesk } from './CheckInDesk';
import styles from './check-in.module.css';

export const metadata: Metadata = { title: 'Check-in' };

export default function CheckInPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>Front desk</span>
        <h1 className={styles.title}>Check in</h1>
        <p className={styles.lede}>
          Scan a member&apos;s QR code, or switch to manual to look them up.
        </p>
      </header>
      <CheckInDesk />
    </main>
  );
}
