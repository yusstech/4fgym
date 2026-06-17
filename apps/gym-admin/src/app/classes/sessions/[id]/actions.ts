'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cancelSession } from '@/server/classes/sessions';

export async function cancelSessionAction(id: string, formData: FormData): Promise<void> {
  const reason = String(formData.get('reason') ?? '');
  await cancelSession(id, reason);
  revalidatePath('/classes');
  revalidatePath(`/classes/sessions/${id}`);
  redirect(`/classes/sessions/${id}`);
}
