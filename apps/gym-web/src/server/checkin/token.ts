import { randomBytes } from 'node:crypto';
import { prisma } from '@4fx/db';

const TIMEZONE = 'Africa/Lagos';

/**
 * Today's date as YYYY-MM-DD in Africa/Lagos. The whole token rotation
 * pivots on this: a member's QR is "today's" if their qrTokenDate matches
 * this string. Using a string (not a Date) sidesteps any tz drift between
 * the server's wall clock and the gym floor's clock.
 */
export function todayInLagos(now: Date = new Date()): string {
  // en-CA happens to format dates as YYYY-MM-DD
  return now.toLocaleDateString('en-CA', { timeZone: TIMEZONE });
}

/**
 * Return the member's QR token for today, generating a fresh one if the
 * stored one is from a different day (or doesn't exist).
 *
 * The token format is `4fx_<16-byte-hex>` — long enough to be unguessable,
 * short enough to render as a sharp QR on a phone screen.
 */
export async function getOrCreateTodayToken(userId: string): Promise<string> {
  const today = todayInLagos();

  const existing = await prisma.memberProfile.findUnique({
    where: { userId },
    select: { qrToken: true, qrTokenDate: true },
  });

  if (existing?.qrToken && existing.qrTokenDate === today) {
    return existing.qrToken;
  }

  // Mint a new token. The `4fx_` prefix is the same one we use for Paystack
  // references — keeps tokens recognisable in logs if they ever leak there.
  const newToken = `4fx_${randomBytes(16).toString('hex')}`;

  await prisma.memberProfile.update({
    where: { userId },
    data: { qrToken: newToken, qrTokenDate: today },
  });

  return newToken;
}
