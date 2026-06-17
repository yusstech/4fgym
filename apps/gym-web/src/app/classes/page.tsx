import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@4fx/ui';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { listUpcomingForMember, type BrowseEntry } from '@/server/classes/browse';
import styles from './classes.module.css';

export const metadata: Metadata = { title: 'Classes' };
export const dynamic = 'force-dynamic';

const LAGOS_TZ = 'Africa/Lagos';

function lagosKey(d: Date): string {
  return d.toLocaleDateString('en-CA', { timeZone: LAGOS_TZ });
}

function fmtDayLabel(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    timeZone: LAGOS_TZ,
    weekday: 'long',
  });
}

function fmtDayDate(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    timeZone: LAGOS_TZ,
    day: 'numeric',
    month: 'long',
  });
}

function fmtTime(d: Date): string {
  return d.toLocaleTimeString('en-GB', {
    timeZone: LAGOS_TZ,
    hour: '2-digit',
    minute: '2-digit',
  });
}

function groupByDay(entries: BrowseEntry[]): Array<{ key: string; date: Date; sessions: BrowseEntry[] }> {
  const groups = new Map<string, { date: Date; sessions: BrowseEntry[] }>();
  for (const e of entries) {
    const k = lagosKey(e.startsAt);
    const g = groups.get(k);
    if (g) g.sessions.push(e);
    else groups.set(k, { date: e.startsAt, sessions: [e] });
  }
  return Array.from(groups, ([key, value]) => ({ key, ...value }));
}

export default async function ClassesPage() {
  const session = await auth();
  const memberId = session?.user?.id ?? null;
  const upcoming = await listUpcomingForMember(memberId);
  const days = groupByDay(upcoming);

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Schedule</span>
          <h1 className={styles.title}>Classes</h1>
          <p className={styles.lede}>
            Next 14 days at 4FX. Tap a class to see details and reserve your spot.
            {!memberId && ' Sign in to book.'}
          </p>
        </header>

        {days.length === 0 ? (
          <div className={styles.empty}>
            <p>No classes scheduled this fortnight. Check back soon.</p>
          </div>
        ) : (
          days.map((day) => (
            <section key={day.key} className={styles.day}>
              <div className={styles.dayHeader}>
                <span className={styles.dayLabel}>{fmtDayLabel(day.date)}</span>
                <span className={styles.dayDate}>{fmtDayDate(day.date)}</span>
              </div>
              <div className={styles.cards}>
                {day.sessions.map((s) => (
                  <Link key={s.id} href={`/classes/${s.id}`} className={styles.card}>
                    <div className={styles.cardTime}>
                      <span className={styles.cardTimeValue}>{fmtTime(s.startsAt)}</span>
                      <span className={styles.cardCapacity}>
                        {s.activeBookings}/{s.capacity}
                      </span>
                    </div>
                    <p className={styles.cardName}>{s.name}</p>
                    <p className={styles.cardTrainer}>with {s.trainer.fullName}</p>
                    <div className={styles.tags}>
                      {s.memberBooked && <Badge tone="success">Booked</Badge>}
                      {!s.memberBooked && s.full && <Badge tone="warning">Full</Badge>}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))
        )}
      </main>
    </>
  );
}
