import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@4fx/ui';
import { CheckInDesk } from './CheckInDesk';
import styles from './check-in.module.css';

export const metadata: Metadata = { title: 'Check-in' };

export default function CheckInPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Front desk</span>
          <h1 className={styles.title}>Check in</h1>
          <p className={styles.lede}>
            Members normally check themselves in by scanning the venue QR. Use this for
            walk-ins, forgotten phones, or anything else — look the member up by name,
            email, or phone.
          </p>
        </div>
        <Link href="/check-in/venue-qr">
          <Button variant="secondary" size="md">
            Front-desk QR
          </Button>
        </Link>
      </header>
      <CheckInDesk />
    </main>
  );
}
