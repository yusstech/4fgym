import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Card, Badge } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import styles from './attendance.module.css';

export const metadata: Metadata = { title: 'Attendance' };
export const dynamic = 'force-dynamic';

const FORMAT_OPTS: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Africa/Lagos',
};

export default async function AttendancePage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/account/attendance');

  const checkIns = await prisma.checkIn.findMany({
    where: { memberId: session.user.id },
    orderBy: { checkedInAt: 'desc' },
    take: 30,
    select: { id: true, checkedInAt: true, method: true },
  });

  const total30Days = checkIns.filter(
    (c) => c.checkedInAt.getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000,
  ).length;

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Member</span>
          <h1 className={styles.title}>Attendance</h1>
          <p className={styles.lede}>Your last 30 visits.</p>
        </header>

        <Card variant="raised" className={styles.summaryCard}>
          <p className={styles.summaryLabel}>Visits in the last 30 days</p>
          <p className={styles.summaryValue}>{total30Days}</p>
        </Card>

        {checkIns.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No visits yet. Come train.</p>
          </Card>
        ) : (
          <Card variant="outlined" className={styles.list}>
            <ul>
              {checkIns.map((c) => (
                <li key={c.id} className={styles.row}>
                  <div>
                    <p className={styles.rowDate}>
                      {c.checkedInAt.toLocaleString('en-NG', FORMAT_OPTS)}
                    </p>
                    <p className={styles.rowMeta}>
                      {c.method === 'QR' ? 'Scanned at the door' : 'Logged by staff'}
                    </p>
                  </div>
                  <Badge tone={c.method === 'QR' ? 'success' : 'neutral'}>{c.method}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Link href="/account" className={styles.back}>
          ← Back to account
        </Link>
      </main>
    </>
  );
}
