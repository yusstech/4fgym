import { z } from 'zod';
import { prisma } from '@4fx/db';

const PerksSchema = z
  .string()
  .trim()
  .max(2000)
  .transform((raw) =>
    raw
      .split('\n')
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .slice(0, 12),
  );

export const PlanInputSchema = z.object({
  name: z.string().trim().min(2, 'Plan name is too short').max(80),
  // Price entered in Naira; converted to kobo for storage.
  priceNaira: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Whole naira only')
    .min(0, 'Price cannot be negative')
    .max(10_000_000),
  durationDays: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Whole days only')
    .min(1, 'At least 1 day')
    .max(3650),
  perks: PerksSchema,
  active: z.coerce.boolean().default(true),
});

export type PlanInput = z.infer<typeof PlanInputSchema>;

export type PlanResult =
  | { ok: true; id: string }
  | { ok: false; code: 'invalid' | 'not_found'; message: string; fieldErrors?: Record<string, string> };

function toFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function createPlan(input: unknown): Promise<PlanResult> {
  const parsed = PlanInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const plan = await prisma.plan.create({
    data: {
      name: parsed.data.name,
      priceKobo: parsed.data.priceNaira * 100,
      durationDays: parsed.data.durationDays,
      perks: parsed.data.perks,
      active: parsed.data.active,
    },
    select: { id: true },
  });

  return { ok: true, id: plan.id };
}

export async function updatePlan(id: string, input: unknown): Promise<PlanResult> {
  const parsed = PlanInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const existing = await prisma.plan.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Plan not found.' };

  await prisma.plan.update({
    where: { id },
    data: {
      name: parsed.data.name,
      priceKobo: parsed.data.priceNaira * 100,
      durationDays: parsed.data.durationDays,
      perks: parsed.data.perks,
      active: parsed.data.active,
    },
  });

  return { ok: true, id };
}

/**
 * Soft-delete: mark active=false. We never hard-delete plans because
 * existing Subscriptions reference them and we want history to stay readable.
 */
export async function archivePlan(id: string): Promise<PlanResult> {
  const existing = await prisma.plan.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Plan not found.' };
  await prisma.plan.update({ where: { id }, data: { active: false } });
  return { ok: true, id };
}
