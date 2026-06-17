import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { cancelSessionAction } from './actions';
import styles from '../../classes.module.css';
import detailStyles from './session.module.css';

const LAGOS_TZ = 'Africa/Lagos';

function fmtFull(d: Date): string {
  return d.toLocaleString('en-GB', {
    timeZone: LAGOS_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function fmtRowDate(d: Date): string {
  return d.toLocaleString('en-GB', {
    timeZone: LAGOS_TZ,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await prisma.classSession.findUnique({
    where: { id },
    include: {
      trainer: { select: { id: true, fullName: true } },
      bookings: {
        orderBy: { bookedAt: 'asc' },
        include: {
          member: {
            select: {
              email: true,
              memberProfile: { select: { fullName: true, phone: true } },
            },
          },
        },
      },
    },
  });

  if (!session) notFound();

  const active = session.bookings.filter((b) => b.cancelledAt === null);
  const cancelled = session.bookings.filter((b) => b.cancelledAt !== null);

  const isPast = session.endsAt.getTime() < Date.now();

  const boundCancel = async (formData: FormData) => {
    'use server';
    await cancelSessionAction(id, formData);
  };

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>{session.name}</h1>
          <p className={styles.lede}>{fmtFull(session.startsAt)} · {session.trainer.fullName}</p>
        </div>
        <Link href="/classes" className={styles.sectionLink}>← Back</Link>
      </header>

      {session.cancelledAt && (
        <Card variant="outlined" className={detailStyles.cancelled}>
          <Badge tone="danger">Cancelled</Badge>
          <p>
            Cancelled {fmtRowDate(session.cancelledAt)}
            {session.cancelReason ? ` · ${session.cancelReason}` : ''}
          </p>
        </Card>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            Roster ({active.length}/{session.capacity})
          </h2>
        </div>
        {active.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No bookings yet.</p>
          </Card>
        ) : (
          <Card variant="outlined" style={{ padding: 0 }}>
            <ul className={detailStyles.roster}>
              {active.map((b) => (
                <li key={b.id} className={detailStyles.rosterRow}>
                  <span className={detailStyles.rosterName}>
                    {b.member.memberProfile?.fullName ?? b.member.email}
                  </span>
                  <span className={detailStyles.rosterMeta}>
                    {b.member.memberProfile?.phone ?? b.member.email} · booked{' '}
                    {fmtRowDate(b.bookedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      {cancelled.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Cancellations ({cancelled.length})</h2>
          </div>
          <Card variant="outlined" style={{ padding: 0 }}>
            <ul className={detailStyles.roster}>
              {cancelled.map((b) => (
                <li key={b.id} className={`${detailStyles.rosterRow} ${detailStyles.dim}`}>
                  <span className={detailStyles.rosterName}>
                    {b.member.memberProfile?.fullName ?? b.member.email}
                  </span>
                  <span className={detailStyles.rosterMeta}>
                    cancelled {b.cancelledAt ? fmtRowDate(b.cancelledAt) : ''}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}

      {!session.cancelledAt && !isPast && (
        <Card variant="outlined" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
          <form action={boundCancel} className={detailStyles.cancelForm}>
            <p className={styles.cellMeta}>
              Cancel this session. Booked members will see "Cancelled by gym" on their
              classes page.
            </p>
            <input
              type="text"
              name="reason"
              maxLength={500}
              placeholder="Optional reason (e.g. trainer sick)"
              className={detailStyles.reasonInput}
            />
            <Button type="submit" variant="secondary" size="md">
              Cancel session
            </Button>
          </form>
        </Card>
      )}
    </main>
  );
}
