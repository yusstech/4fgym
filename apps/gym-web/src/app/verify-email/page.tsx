import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Card } from '@4fx/ui';
import { SiteNav } from '@/components/marketing/SiteNav';
import { verifyEmail } from '@/server/auth/verify';
import styles from './verify-email.module.css';

export const metadata: Metadata = { title: 'Verify email' };

const COPY: Record<string, { title: string; lede: string; tone: 'ok' | 'error' }> = {
  ok: {
    title: "You're verified.",
    lede: 'Email confirmed. Sign in to start your membership.',
    tone: 'ok',
  },
  already: {
    title: 'Already verified.',
    lede: "Looks like you've used this link before. You can sign in now.",
    tone: 'ok',
  },
  missing: {
    title: 'Link not recognised.',
    lede: 'This verification link is invalid. Try signing up again.',
    tone: 'error',
  },
  used: {
    title: 'Link already used.',
    lede: 'This link has already been claimed. Sign in to continue.',
    tone: 'error',
  },
  expired: {
    title: 'Link expired.',
    lede: 'This verification link is more than 24 hours old. Sign up again to get a fresh one.',
    tone: 'error',
  },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const result = await verifyEmail(token);

  const key = result.ok ? (result.alreadyVerified ? 'already' : 'ok') : result.code;
  const copy = COPY[key] ?? COPY.missing!;

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <div className={`${styles.icon} ${copy.tone === 'ok' ? styles.iconOk : styles.iconError}`} aria-hidden="true">
            {copy.tone === 'ok' ? '✓' : '!'}
          </div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.lede}>{copy.lede}</p>
          <Link href={copy.tone === 'ok' ? '/login?verified=1' : '/signup'}>
            <Button variant="primary" size="lg" fullWidth>
              {copy.tone === 'ok' ? 'Sign in' : 'Sign up'}
            </Button>
          </Link>
        </Card>
      </main>
    </>
  );
}
