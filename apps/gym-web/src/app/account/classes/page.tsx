import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Badge } from '@4fx/ui';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { listMemberBookings } from '@/server/classes/browse';
import styles from './my-classes.module.css';

export const metadata: Metadata = { title: 'My classes' };
export const dynamic = 'force-dynamic';

const LAGOS_TZ = 'Africa/Lagos';

function fmtFull(d: Date): string {
  return d.toLocaleString('en-GB', {
    timeZone: LAGOS_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function MyClassesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/account/classes');

  const { upcoming, past } = await listMemberBookings(session.user.id);

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Member</span>
          <h1 className={styles.title}>My classes</h1>
          <p className={styles.lede}>Your upcoming bookings and recent history.</p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Upcoming</h2>
          {upcoming.length === 0 ? (
            <div className={styles.empty}>
              <p>No upcoming classes. <Link href="/classes" style={{ color: 'var(--color-brand)' }}>Browse the schedule →</Link></p>
            </div>
          ) : (
            <div className={styles.list}>
              {upcoming.map((b) => (
                <Link key={b.id} href={`/classes/${b.session.id}`} className={styles.row}>
                  <div>
                    <p className={styles.rowWhen}>{fmtFull(b.session.startsAt)}</p>
                    <p className={styles.rowName}>
                      {b.session.name} · {b.session.trainer.fullName}
                    </p>
                  </div>
                  {b.cancelledAt ? (
                    <Badge tone="neutral">Cancelled</Badge>
                  ) : b.session.cancelledAt ? (
                    <Badge tone="danger">Cancelled by gym</Badge>
                  ) : (
                    <Badge tone="success">Booked</Badge>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>History</h2>
            <div className={styles.list}>
              {past.slice(0, 20).map((b) => (
                <div key={b.id} className={`${styles.row} ${styles.dim}`}>
                  <div>
                    <p className={styles.rowWhen}>{fmtFull(b.session.startsAt)}</p>
                    <p className={styles.rowName}>
                      {b.session.name} · {b.session.trainer.fullName}
                    </p>
                  </div>
                  {b.cancelledAt ? (
                    <Badge tone="neutral">You cancelled</Badge>
                  ) : b.session.cancelledAt ? (
                    <Badge tone="danger">Cancelled</Badge>
                  ) : (
                    <Badge tone="success">Attended</Badge>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <Link href="/account" className={styles.back}>← Back to account</Link>
      </main>
    </>
  );
}
