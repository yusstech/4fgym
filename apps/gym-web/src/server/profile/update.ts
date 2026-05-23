import { z } from 'zod';
import { prisma } from '@4fx/db';

// Pattern used across optional fields: empty string from a form input
// should be treated as "cleared", not as a literal empty string. We
// preprocess `''` → undefined so the inner schema then applies normally.
const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

export const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Tell us your full name').max(120),
  phone: z.preprocess(emptyToUndefined, z.string().trim().max(20).optional()),
  photoUrl: z.preprocess(
    emptyToUndefined,
    z.string().trim().url('Enter a valid URL or leave blank').optional(),
  ),
  emergencyContact: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  dob: z
    .preprocess(emptyToUndefined, z.string().trim().optional())
    .transform((v) => (v ? new Date(v) : undefined))
    .refine((d) => !d || !Number.isNaN(d.getTime()), 'Enter a valid date'),
});

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

export type ProfileUpdateResult =
  | { ok: true }
  | { ok: false; code: 'invalid' | 'not_found'; message: string; fieldErrors?: Record<string, string> };

export async function updateProfile(userId: string, input: unknown): Promise<ProfileUpdateResult> {
  const parsed = ProfileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? 'form';
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, code: 'invalid', message: 'Check the form and try again.', fieldErrors };
  }

  const existing = await prisma.memberProfile.findUnique({ where: { userId } });
  if (!existing) {
    return { ok: false, code: 'not_found', message: 'Profile not found.' };
  }

  await prisma.memberProfile.update({
    where: { userId },
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone ?? null,
      photoUrl: parsed.data.photoUrl ?? null,
      emergencyContact: parsed.data.emergencyContact ?? null,
      dob: parsed.data.dob ?? null,
    },
  });

  return { ok: true };
}
