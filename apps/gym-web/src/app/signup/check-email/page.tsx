import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Card } from '@4fx/ui';
import { SiteNav } from '@/components/marketing/SiteNav';
import styles from './check-email.module.css';

export const metadata: Metadata = { title: 'Check your email' };

export default function CheckEmailPage() {
  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <div className={styles.icon} aria-hidden="true">
            ✓
          </div>
          <h1 className={styles.title}>Check your email.</h1>
          <p className={styles.lede}>
            We&apos;ve sent you a verification link. Click it to activate your account, then come back
            and sign in.
          </p>
          <p className={styles.fineprint}>
            Didn&apos;t get it? Check spam, or wait a minute and refresh your inbox.
          </p>
          <Link href="/login">
            <Button variant="secondary" size="lg" fullWidth>
              Back to sign in
            </Button>
          </Link>
        </Card>
      </main>
    </>
  );
}
