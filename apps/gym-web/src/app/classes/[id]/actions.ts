'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { bookSession, cancelBooking, type BookingResult } from '@/server/classes/booking';

export type BookingActionState = {
  message?: string;
  ok?: boolean;
};

export async function bookSessionAction(
  sessionId: string,
  _prev: BookingActionState,
): Promise<BookingActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: 'Please sign in to book.' };
  }

  const result = await bookSession(session.user.id, sessionId);
  revalidatePath(`/classes/${sessionId}`);
  revalidatePath('/classes');
  revalidatePath('/account/classes');
  return resultToState(result, 'You are booked.');
}

export async function cancelBookingAction(
  sessionId: string,
  _prev: BookingActionState,
): Promise<BookingActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: 'Please sign in.' };
  }

  const result = await cancelBooking(session.user.id, sessionId);
  revalidatePath(`/classes/${sessionId}`);
  revalidatePath('/classes');
  revalidatePath('/account/classes');
  return resultToState(result, 'Booking cancelled.');
}

function resultToState(result: BookingResult, okMessage: string): BookingActionState {
  return result.ok ? { ok: true, message: okMessage } : { ok: false, message: result.message };
}
