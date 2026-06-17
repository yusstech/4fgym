'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createTrainer } from '@/server/trainers/mutations';

export type TrainerFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createTrainerAction(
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

  const result = await createTrainer(input);
  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors, values: input };
  }

  revalidatePath('/classes');
  revalidatePath('/classes/trainers');
  redirect('/classes/trainers');
}
