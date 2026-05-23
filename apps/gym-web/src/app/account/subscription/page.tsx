import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button, Card, Badge, type BadgeTone } from '@4fx/ui';
import { prisma, SubscriptionStatus } from '@4fx/db';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { formatNaira } from '@/lib/money';
import { effectiveStatus } from '@/server/subscription/status';
import styles from './subscription.module.css';

export const metadata: Metadata = { title: 'Subscription' };
export const dynamic = 'force-dynamic';

const STATUS_TONE: Record<SubscriptionStatus, BadgeTone> = {
  PENDING: 'warning',
  ACTIVE: 'success',
  EXPIRED: 'neutral',
  CANCELLED: 'neutral',
  FAILED: 'danger',
};

export default async function SubscriptionPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/account/subscription');

  const subs = await prisma.subscription.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      plan: { select: { name: true, priceKobo: true, durationDays: true } },
      paymentEvents: {
        orderBy: { receivedAt: 'desc' },
        take: 5,
        select: { paystackReference: true, status: true, amountKobo: true, receivedAt: true },
      },
    },
  });

  const current = subs[0];
  const currentStatus = current
    ? effectiveStatus(current.status, current.expiresAt)
    : null;

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Account</span>
          <h1 className={styles.title}>Subscription</h1>
        </header>

        {!current && (
          <Card variant="raised" className={styles.empty}>
            <p className={styles.lede}>You don&apos;t have a subscription yet.</p>
            <Link href="/plans">
              <Button variant="primary" size="lg">
                Pick a plan
              </Button>
            </Link>
          </Card>
        )}

        {current && currentStatus && (
          <Card variant="raised" className={styles.currentCard}>
            <div className={styles.currentHeader}>
              <div>
                <p className={styles.currentLabel}>Current plan</p>
                <h2 className={styles.currentName}>{current.plan.name}</h2>
              </div>
              <Badge tone={STATUS_TONE[currentStatus]}>{currentStatus.toLowerCase()}</Badge>
            </div>
            <dl className={styles.meta}>
              <div>
                <dt>Price</dt>
                <dd>
                  {formatNaira(current.plan.priceKobo)}{' '}
                  <span className={styles.metaMuted}>· {current.plan.durationDays} days</span>
                </dd>
              </div>
              {current.startsAt && (
                <div>
                  <dt>Started</dt>
                  <dd>{current.startsAt.toLocaleDateString('en-NG')}</dd>
                </div>
              )}
              {current.expiresAt && (
                <div>
                  <dt>{currentStatus === SubscriptionStatus.EXPIRED ? 'Expired' : 'Renews'}</dt>
                  <dd>{current.expiresAt.toLocaleDateString('en-NG')}</dd>
                </div>
              )}
            </dl>
            {currentStatus !== SubscriptionStatus.ACTIVE && (
              <Link href="/plans">
                <Button variant="primary">
                  {currentStatus === SubscriptionStatus.PENDING ? 'Complete payment' : 'Pick a new plan'}
                </Button>
              </Link>
            )}
          </Card>
        )}

        {current && current.paymentEvents.length > 0 && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Recent payments</h3>
            <Card variant="outlined" className={styles.history}>
              <ul className={styles.historyList}>
                {current.paymentEvents.map((e) => (
                  <li key={e.paystackReference + e.receivedAt.toISOString()} className={styles.historyRow}>
                    <div>
                      <p className={styles.historyAmount}>{formatNaira(e.amountKobo)}</p>
                      <p className={styles.historyMeta}>
                        {e.receivedAt.toLocaleDateString('en-NG')} · {e.paystackReference.slice(0, 12)}…
                      </p>
                    </div>
                    <Badge tone={e.status === 'success' ? 'success' : 'neutral'}>{e.status}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        )}

        <Link href="/account" className={styles.back}>
          ← Back to account
        </Link>
      </main>
    </>
  );
}
