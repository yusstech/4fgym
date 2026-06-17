'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { archiveTrainer, updateTrainer } from '@/server/trainers/mutations';
import type { TrainerFormState } from '../../new/actions';

export async function updateTrainerAction(
  id: string,
  _prev: TrainerFormState,
  formData: FormData,
): Promise<TrainerFormState> {
  const input = {
    fullName: String(formData.get('fullName') ?? ''),
    bio: String(formData.get('bio') ?? ''),
    specialties: String(formData.get('specialties') ?? ''),
    photoUrl: String(formData.get('photoUrl') ?? ''),
    active: formData.get('active') === 'on' ? 'true' : 'false',
  };

  const result = await updateTrainer(id, input);
  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors, values: input };
  }

  revalidatePath('/classes');
  revalidatePath('/classes/trainers');
  redirect('/classes/trainers');
}

export async function archiveTrainerAction(id: string): Promise<void> {
  await archiveTrainer(id);
  revalidatePath('/classes');
  revalidatePath('/classes/trainers');
  redirect('/classes/trainers');
}
