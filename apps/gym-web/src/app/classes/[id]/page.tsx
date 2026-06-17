import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { SiteNav } from '@/components/marketing/SiteNav';
import { getSessionForMember } from '@/server/classes/browse';
import { bookSessionAction, cancelBookingAction, type BookingActionState } from './actions';
import { BookingButtons } from './BookingButtons';
import styles from './detail.module.css';

export const metadata: Metadata = { title: 'Class' };
export const dynamic = 'force-dynamic';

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

function fmtRange(start: Date, end: Date): string {
  const endTime = end.toLocaleTimeString('en-GB', {
    timeZone: LAGOS_TZ,
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${fmtFull(start)} – ${endTime}`;
}

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const memberId = session?.user?.id ?? null;
  const entry = await getSessionForMember(id, memberId);
  if (!entry) notFound();

  const buttonState: Parameters<typeof BookingButtons>[0]['state'] = (() => {
    if (entry.cancelledAt) return 'cancelled';
    if (entry.startsAt.getTime() <= Date.now()) return 'started';
    if (!memberId) return 'signed_out';
    if (entry.memberBooked) return 'booked';
    if (entry.full) return 'full';
    return 'available';
  })();

  const boundBook = async (prev: BookingActionState) => {
    'use server';
    return bookSessionAction(id, prev);
  };
  const boundCancel = async (prev: BookingActionState) => {
    'use server';
    return cancelBookingAction(id, prev);
  };

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Link href="/classes" className={styles.back}>← All classes</Link>
        <span className={styles.eyebrow}>Class</span>
        <h1 className={styles.title}>{entry.name}</h1>

        <div className={styles.meta}>
          <span className={styles.metaTime}>{fmtRange(entry.startsAt, entry.endsAt)}</span>
          <span>with {entry.trainer.fullName}</span>
        </div>

        {entry.description && <p className={styles.description}>{entry.description}</p>}

        <p className={styles.capacityRow}>
          {entry.activeBookings}/{entry.capacity} booked
          {entry.full && !entry.memberBooked ? ' · class is full' : ''}
        </p>

        <BookingButtons
          bookAction={boundBook}
          cancelAction={boundCancel}
          state={buttonState}
          withinCancelCutoff={entry.withinCancelCutoff}
        />
      </main>
    </>
  );
}
