import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma, UserRole, Prisma } from '@4fx/db';
import { email } from '@4fx/email';

export const SignupInputSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .max(128, 'Too long')
    .refine((p) => /[a-zA-Z]/.test(p) && /[0-9]/.test(p), 'Mix letters and numbers'),
  fullName: z.string().trim().min(2, 'Tell us your full name').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .max(20)
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

export type SignupInput = z.infer<typeof SignupInputSchema>;

export type SignupResult =
  | { ok: true; userId: string }
  | { ok: false; code: 'invalid' | 'duplicate' | 'server'; message: string; fieldErrors?: Record<string, string> };

const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24h

/**
 * Create a new customer user, member profile, and email-verify token in a
 * single transaction. Sends a welcome email with the verify link.
 *
 * On a duplicate email we deliberately return the same `duplicate` code
 * regardless of whether the existing user is verified — we don't want to
 * leak which emails are already registered.
 */
export async function signUp(input: unknown, baseUrl: string): Promise<SignupResult> {
  const parsed = SignupInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? 'form';
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, code: 'invalid', message: 'Check the form and try again.', fieldErrors };
  }

  const data = parsed.data;

  // Pre-check: avoid the noisy "Unique constraint failed" log when we can
  // tell up-front the email is taken. We still keep the catch below for the
  // rare race where two concurrent signups beat us between check and insert.
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, code: 'duplicate', message: 'An account with that email already exists.' };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);

  let userId: string;
  try {
    userId = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: UserRole.CUSTOMER,
          memberProfile: {
            create: {
              fullName: data.fullName,
              phone: data.phone,
            },
          },
          emailVerifyTokens: {
            create: { token, expiresAt },
          },
        },
        select: { id: true },
      });
      return user.id;
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return { ok: false, code: 'duplicate', message: 'An account with that email already exists.' };
    }
    throw err;
  }

  const verifyUrl = `${baseUrl.replace(/\/$/, '')}/verify-email?token=${token}`;
  const sendResult = await email.sendWelcome(data.email, data.fullName, verifyUrl);
  if (!sendResult.ok) {
    console.error(`[signup] Resend send failed for ${data.email}: ${sendResult.error}`);
  }

  return { ok: true, userId };
}
