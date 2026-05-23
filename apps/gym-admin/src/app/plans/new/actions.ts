'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createPlan } from '@/server/plans/mutations';

export type PlanFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createPlanAction(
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

  const result = await createPlan(input);

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: result.fieldErrors,
      values: input,
    };
  }

  revalidatePath('/plans');
  // Tell gym-web's ISR landing + plans pages to drop their cache. Both apps
  // share the same Next deployment cache key conventions when deployed together.
  revalidatePath('/');
  redirect('/plans');
}
