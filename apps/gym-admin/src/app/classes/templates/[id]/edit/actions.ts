'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { archiveTemplate, regenerateSessions, updateTemplate } from '@/server/classes/templates';
import type { TemplateFormState } from '../../new/actions';

export async function updateTemplateAction(
  id: string,
  _prev: TemplateFormState,
  formData: FormData,
): Promise<TemplateFormState> {
  const weekdays = formData.getAll('weekdays').map(String).join(',');
  const input = {
    name: String(formData.get('name') ?? ''),
    description: String(formData.get('description') ?? ''),
    trainerId: String(formData.get('trainerId') ?? ''),
    capacity: String(formData.get('capacity') ?? '0'),
    durationMin: String(formData.get('durationMin') ?? '0'),
    weekdays,
    startTime: String(formData.get('startTime') ?? ''),
    startsOn: String(formData.get('startsOn') ?? ''),
    endsOn: String(formData.get('endsOn') ?? ''),
    active: formData.get('active') === 'on' ? 'true' : 'false',
  };

  const result = await updateTemplate(id, input);
  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors, values: input };
  }

  revalidatePath('/classes');
  revalidatePath('/classes/templates');
  redirect('/classes/templates');
}

export async function archiveTemplateAction(id: string): Promise<void> {
  await archiveTemplate(id);
  revalidatePath('/classes');
  revalidatePath('/classes/templates');
  redirect('/classes/templates');
}

export async function refillScheduleAction(id: string): Promise<void> {
  await regenerateSessions(id);
  revalidatePath('/classes');
}
