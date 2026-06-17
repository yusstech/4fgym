'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Button } from '@4fx/ui';
import type { BookingActionState } from './actions';
import styles from './detail.module.css';

const INITIAL: BookingActionState = {};

type Props = {
  bookAction: (prev: BookingActionState) => Promise<BookingActionState>;
  cancelAction: (prev: BookingActionState) => Promise<BookingActionState>;
  state: 'available' | 'full' | 'booked' | 'cancelled' | 'started' | 'signed_out';
  withinCancelCutoff: boolean;
};

export function BookingButtons({ bookAction, cancelAction, state, withinCancelCutoff }: Props) {
  const [bookState, dispatchBook, bookPending] = useActionState(bookAction, INITIAL);
  const [cancelState, dispatchCancel, cancelPending] = useActionState(cancelAction, INITIAL);
  const latest = cancelState.message ? cancelState : bookState;

  if (state === 'signed_out') {
    return (
      <div className={styles.actions}>
        <Link href="/login?callbackUrl=/classes">
          <Button variant="primary" size="lg" fullWidth>
            Sign in to book
          </Button>
        </Link>
        <Link href="/signup" className={styles.linkUnder}>
          New here? Create an account →
        </Link>
      </div>
    );
  }
  if (state === 'cancelled') {
    return <p className={styles.notice}>This class has been cancelled by the gym.</p>;
  }
  if (state === 'started') {
    return <p className={styles.notice}>This class has already started.</p>;
  }

  return (
    <div className={styles.actions}>
      {state === 'booked' ? (
        <form action={() => dispatchCancel()}>
          <Button type="submit" variant="secondary" size="lg" loading={cancelPending} disabled={!withinCancelCutoff}>
            {cancelPending ? 'Cancelling…' : withinCancelCutoff ? 'Cancel booking' : 'Cancel locked (<1h)'}
          </Button>
        </form>
      ) : (
        <form action={() => dispatchBook()}>
          <Button type="submit" variant="primary" size="lg" loading={bookPending} disabled={state === 'full'}>
            {bookPending ? 'Booking…' : state === 'full' ? 'Class full' : 'Book this class'}
          </Button>
        </form>
      )}
      {latest.message && (
        <p className={latest.ok ? styles.success : styles.error}>{latest.message}</p>
      )}
    </div>
  );
}
