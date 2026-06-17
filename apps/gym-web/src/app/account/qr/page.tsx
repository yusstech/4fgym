import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button, Card, Badge } from '@4fx/ui';
import { prisma, SubscriptionStatus } from '@4fx/db';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SelfCheckInScanner } from './SelfCheckInScanner';
import styles from './qr.module.css';

export const metadata: Metadata = { title: 'Check in' };
export const dynamic = 'force-dynamic';

export default async function CheckInPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/account/qr');

  const now = new Date();
  const activeSub = await prisma.subscription.findFirst({
    where: {
      userId: session.user.id,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { plan: { select: { name: true } } },
  });

  if (!activeSub) {
    return (
      <>
        <SiteNav />
        <main className={styles.root}>
          <Card variant="raised" className={styles.card}>
            <Badge tone="warning">No active subscription</Badge>
            <h1 className={styles.title}>Subscribe first.</h1>
            <p className={styles.lede}>
              Pick a plan and pay before you can check in at the gym.
            </p>
            <Link href="/plans">
              <Button variant="primary" size="lg" fullWidth>
                See plans
              </Button>
            </Link>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <header className={styles.header}>
            <span className={styles.eyebrow}>Member · {activeSub.plan.name}</span>
            <h1 className={styles.title}>Check in</h1>
            <p className={styles.lede}>
              Scan the QR code at the front desk to record your visit.
            </p>
          </header>
          <SelfCheckInScanner />
          <Link href="/account" className={styles.back}>
            ← Back to account
          </Link>
        </Card>
      </main>
    </>
  );
}
