'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { updatePlan, archivePlan } from '@/server/plans/mutations';
import type { PlanFormState } from '../../new/actions';

export async function editPlanAction(
  id: string,
  _prev: PlanFormState,
  formData: FormData,
): Promise<PlanFormState> {
  const input = {
    name: String(formData.get('name') ?? ''),
    priceNaira: String(formData.get('priceNaira') ?? '0'),
    durationDays: String(formData.get('durationDays') ?? '0'),
    perks: String(formData.get('perks') ?? ''),
    active: formData.get('active') === 'on' ? 'true' : 'false',
  };

  const result = await updatePlan(id, input);

  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors, values: input };
  }

  revalidatePath('/plans');
  revalidatePath(`/plans/${id}/edit`);
  revalidatePath('/');
  redirect('/plans');
}

export async function archivePlanAction(id: string) {
  await archivePlan(id);
  revalidatePath('/plans');
  revalidatePath('/');
  redirect('/plans');
}
