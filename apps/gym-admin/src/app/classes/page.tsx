import Link from 'next/link';
import { Badge, Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { listUpcomingSessions } from '@/server/classes/sessions';
import styles from './classes.module.css';

const LAGOS_TZ = 'Africa/Lagos';

function fmtDay(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    timeZone: LAGOS_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function fmtTime(d: Date): string {
  return d.toLocaleTimeString('en-GB', {
    timeZone: LAGOS_TZ,
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function ClassesPage() {
  const [trainerCount, templateCount, upcoming] = await Promise.all([
    prisma.trainer.count({ where: { active: true } }),
    prisma.classTemplate.count({ where: { active: true } }),
    listUpcomingSessions({ includeCancelled: true }),
  ]);

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Classes</h1>
          <p className={styles.lede}>
            Manage trainers, weekly schedules, and rosters. Customers see the schedule on
            the gym site and book sessions from their account.
          </p>
        </div>
      </header>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Trainers</h2>
          <Link href="/classes/trainers" className={styles.sectionLink}>
            Manage trainers →
          </Link>
        </div>
        <Card variant="outlined" className={styles.cell}>
          <p className={styles.cellMeta}>
            {trainerCount === 0
              ? 'No trainers yet. Add one before scheduling a class.'
              : `${trainerCount} active trainer${trainerCount === 1 ? '' : 's'}.`}
          </p>
          <Link href="/classes/trainers/new" className={styles.cellLink}>
            New trainer →
          </Link>
        </Card>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Templates</h2>
          <Link href="/classes/templates" className={styles.sectionLink}>
            Manage templates →
          </Link>
        </div>
        <Card variant="outlined" className={styles.cell}>
          <p className={styles.cellMeta}>
            {templateCount === 0
              ? 'No templates yet. A template defines a recurring schedule for a class.'
              : `${templateCount} active template${templateCount === 1 ? '' : 's'}.`}
          </p>
          <Link href="/classes/templates/new" className={styles.cellLink}>
            New template →
          </Link>
        </Card>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Next 7 days</h2>
        </div>
        {upcoming.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No sessions scheduled. Create a template to populate the calendar.</p>
            <Link href="/classes/templates/new" style={{ display: 'inline-block', marginTop: '0.75rem' }}>
              <Button variant="primary" size="md">New template</Button>
            </Link>
          </Card>
        ) : (
          <div className={styles.scheduleList}>
            {upcoming.map((s) => (
              <Link
                key={s.id}
                href={`/classes/sessions/${s.id}`}
                className={`${styles.scheduleRow} ${s.cancelledAt ? styles.cancelled : ''}`}
              >
                <span className={styles.scheduleTime}>
                  {fmtDay(s.startsAt)} · {fmtTime(s.startsAt)}
                </span>
                <span>
                  <span className={styles.scheduleName}>{s.name}</span>
                  <span className={styles.scheduleTrainer}> · {s.trainer.fullName}</span>
                </span>
                <span className={styles.scheduleCount}>
                  {s._count.bookings}/{s.capacity}
                </span>
                {s.cancelledAt ? <Badge tone="danger">Cancelled</Badge> : <span />}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
