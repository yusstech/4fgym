import { z } from 'zod';
import { prisma } from '@4fx/db';

const SpecialtiesSchema = z
  .string()
  .trim()
  .max(2000)
  .transform((raw) =>
    raw
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, 12),
  );

export const TrainerInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Name is too short').max(80),
  bio: z.string().trim().max(2000).optional().transform((v) => (v && v.length > 0 ? v : null)),
  specialties: SpecialtiesSchema,
  photoUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => v === null || /^https?:\/\//i.test(v), 'Photo URL must start with http(s)://'),
  active: z.coerce.boolean().default(true),
});

export type TrainerInput = z.infer<typeof TrainerInputSchema>;

export type TrainerResult =
  | { ok: true; id: string }
  | {
      ok: false;
      code: 'invalid' | 'not_found';
      message: string;
      fieldErrors?: Record<string, string>;
    };

function toFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function createTrainer(input: unknown): Promise<TrainerResult> {
  const parsed = TrainerInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const trainer = await prisma.trainer.create({
    data: {
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
      specialties: parsed.data.specialties,
      photoUrl: parsed.data.photoUrl,
      active: parsed.data.active,
    },
    select: { id: true },
  });

  return { ok: true, id: trainer.id };
}

export async function updateTrainer(id: string, input: unknown): Promise<TrainerResult> {
  const parsed = TrainerInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const existing = await prisma.trainer.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Trainer not found.' };

  await prisma.trainer.update({
    where: { id },
    data: {
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
      specialties: parsed.data.specialties,
      photoUrl: parsed.data.photoUrl,
      active: parsed.data.active,
    },
  });

  return { ok: true, id };
}

/**
 * Soft-delete: mark active=false. Trainers are never hard-deleted because
 * past ClassSession rows reference them and we want history readable.
 */
export async function archiveTrainer(id: string): Promise<TrainerResult> {
  const existing = await prisma.trainer.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Trainer not found.' };
  await prisma.trainer.update({ where: { id }, data: { active: false } });
  return { ok: true, id };
}
