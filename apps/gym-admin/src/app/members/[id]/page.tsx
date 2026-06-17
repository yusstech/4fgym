import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { formatNaira } from '@/lib/money';
import styles from './member-detail.module.css';

export const metadata: Metadata = { title: 'Member · 4FX Admin' };

const LAGOS_TZ = 'Africa/Lagos';
const dateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: LAGOS_TZ,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: LAGOS_TZ,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function fmtDate(d: Date | null | undefined): string {
  return d ? dateFmt.format(d) : '—';
}

function fmtDateTime(d: Date | null | undefined): string {
  return d ? dateTimeFmt.format(d) : '—';
}

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const now = new Date();

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      emailVerifiedAt: true,
      createdAt: true,
      memberProfile: {
        select: {
          fullName: true,
          phone: true,
          photoUrl: true,
          dob: true,
          emergencyContact: true,
        },
      },
      subscriptions: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          status: true,
          startsAt: true,
          expiresAt: true,
          cancelledAt: true,
          createdAt: true,
          plan: { select: { name: true, priceKobo: true } },
        },
      },
      checkIns: {
        orderBy: { checkedInAt: 'desc' },
        take: 20,
        select: { id: true, checkedInAt: true, method: true },
      },
      classBookings: {
        orderBy: { bookedAt: 'desc' },
        take: 20,
        select: {
          id: true,
          bookedAt: true,
          cancelledAt: true,
          session: {
            select: {
              name: true,
              startsAt: true,
              trainer: { select: { fullName: true } },
            },
          },
        },
      },
    },
  });

  if (!user || user.role !== 'CUSTOMER' || !user.memberProfile) {
    notFound();
  }

  const activeSub = user.subscriptions.find(
    (s) => s.status === 'ACTIVE' && (s.expiresAt === null || s.expiresAt > now),
  );
  const subBadge = activeSub
    ? <Badge tone="success">Active</Badge>
    : user.subscriptions.length > 0
      ? <Badge tone="warning">Expired</Badge>
      : <Badge tone="neutral">No subscription</Badge>;

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <Link href="/members" className={styles.back}>
            ← All members
          </Link>
          <h1 className={styles.title}>{user.memberProfile.fullName}</h1>
          <p className={styles.lede}>{user.email}</p>
        </div>
        <div className={styles.headerBadges}>
          {subBadge}
          {user.emailVerifiedAt ? (
            <Badge tone="info">Email verified</Badge>
          ) : (
            <Badge tone="warning">Email unverified</Badge>
          )}
        </div>
      </header>

      <section className={styles.profileGrid}>
        <Card variant="raised" className={styles.factCard}>
          <span className={styles.factLabel}>Phone</span>
          <span className={styles.factValue}>{user.memberProfile.phone ?? '—'}</span>
        </Card>
        <Card variant="raised" className={styles.factCard}>
          <span className={styles.factLabel}>Date of birth</span>
          <span className={styles.factValue}>{fmtDate(user.memberProfile.dob)}</span>
        </Card>
        <Card variant="raised" className={styles.factCard}>
          <span className={styles.factLabel}>Emergency contact</span>
          <span className={styles.factValue}>
            {user.memberProfile.emergencyContact ?? '—'}
          </span>
        </Card>
        <Card variant="raised" className={styles.factCard}>
          <span className={styles.factLabel}>Signed up</span>
          <span className={styles.factValue}>{fmtDate(user.createdAt)}</span>
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Subscriptions</h2>
        {user.subscriptions.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No subscriptions on record.</p>
          </Card>
        ) : (
          <Card variant="raised" className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Plan</th>
                    <th scope="col">Price</th>
                    <th scope="col">Status</th>
                    <th scope="col">Started</th>
                    <th scope="col">Expires</th>
                    <th scope="col">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {user.subscriptions.map((s) => (
                    <tr key={s.id}>
                      <td>{s.plan.name}</td>
                      <td>{formatNaira(s.plan.priceKobo)}</td>
                      <td>{s.status}</td>
                      <td>{fmtDate(s.startsAt)}</td>
                      <td>{fmtDate(s.expiresAt)}</td>
                      <td>{fmtDate(s.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent check-ins</h2>
        {user.checkIns.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No check-ins yet.</p>
          </Card>
        ) : (
          <Card variant="raised" className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Method</th>
                  </tr>
                </thead>
                <tbody>
                  {user.checkIns.map((c) => (
                    <tr key={c.id}>
                      <td>{fmtDateTime(c.checkedInAt)}</td>
                      <td>{c.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent class bookings</h2>
        {user.classBookings.length === 0 ? (
          <Card variant="outlined" className={styles.empty}>
            <p>No class bookings yet.</p>
          </Card>
        ) : (
          <Card variant="raised" className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Class</th>
                    <th scope="col">Trainer</th>
                    <th scope="col">Session start</th>
                    <th scope="col">Status</th>
                    <th scope="col">Booked</th>
                  </tr>
                </thead>
                <tbody>
                  {user.classBookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.session.name}</td>
                      <td>{b.session.trainer.fullName}</td>
                      <td>{fmtDateTime(b.session.startsAt)}</td>
                      <td>{b.cancelledAt ? 'Cancelled' : 'Booked'}</td>
                      <td>{fmtDate(b.bookedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </main>
  );
}
