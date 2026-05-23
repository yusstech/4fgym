import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button, Card, Badge } from '@4fx/ui';
import QRCode from 'qrcode';
import { prisma, SubscriptionStatus } from '@4fx/db';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { getOrCreateTodayToken, todayInLagos } from '@/server/checkin/token';
import styles from './qr.module.css';

export const metadata: Metadata = { title: 'Check-in QR' };
export const dynamic = 'force-dynamic';

export default async function QrPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/account/qr');

  // Verify they have an active subscription — no point showing a QR that
  // staff will reject.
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

  const token = await getOrCreateTodayToken(session.user.id);
  const svg = await QRCode.toString(token, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: { dark: '#09090b', light: '#ffffff' },
  });

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <header className={styles.header}>
            <span className={styles.eyebrow}>Member · {activeSub.plan.name}</span>
            <h1 className={styles.title}>Show this at the door.</h1>
            <p className={styles.lede}>
              A new code rotates daily. Today&apos;s code is valid until midnight (Lagos time).
            </p>
          </header>
          <div
            className={styles.qrFrame}
            dangerouslySetInnerHTML={{ __html: svg }}
            aria-label="Your check-in QR code"
          />
          <p className={styles.tokenMeta}>
            Valid for {todayInLagos()} · Africa/Lagos
          </p>
          <Link href="/account" className={styles.back}>
            ← Back to account
          </Link>
        </Card>
      </main>
    </>
  );
}
