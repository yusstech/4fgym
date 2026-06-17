'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createTemplate } from '@/server/classes/templates';

export type TemplateFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createTemplateAction(
  _prev: TemplateFormState,
  formData: FormData,
): Promise<TemplateFormState> {
  // Multi-value checkboxes for weekdays come back as multiple form entries.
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

  const result = await createTemplate(input);
  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors, values: input };
  }

  revalidatePath('/classes');
  revalidatePath('/classes/templates');
  redirect('/classes/templates');
}
