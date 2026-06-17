import { prisma, SubscriptionStatus } from '@4fx/db';
import { todayInLagos } from '../checkin/token';

export type DailyCheckIn = { date: string; count: number };

export type DashboardMetrics = {
  mrrKobo: number;
  activeMembers: number;
  checkInsToday: number;
  checkInsLast7Days: DailyCheckIn[];
};

const LAGOS_OFFSET_MINUTES = 60;

/**
 * Start-of-day in UTC for a given Lagos YYYY-MM-DD string.
 */
function lagosDayStartUtc(ymd: string): Date {
  const parts = ymd.split('-').map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  return new Date(Date.UTC(y, m - 1, d) - LAGOS_OFFSET_MINUTES * 60_000);
}

/**
 * Normalize a plan's price to monthly. A 30-day plan returns its full
 * price; a 90-day plan returns one-third; a 7-day plan returns 30/7.
 * Math is `priceKobo * 30 / durationDays`. Integer-rounded to keep MRR
 * in whole kobo.
 */
export function monthlyEquivalentKobo(priceKobo: number, durationDays: number): number {
  if (durationDays <= 0) return 0;
  return Math.round((priceKobo * 30) / durationDays);
}

/**
 * KPIs for the staff /reports dashboard. Everything here is one round-trip
 * to Postgres each; cheap to run on every page load.
 *
 * MRR is computed from CURRENTLY-active subscriptions (status=ACTIVE and
 * not yet expired) rather than from historical revenue — it answers "what
 * are we billing right now if everyone renews?" Lapsed members are
 * excluded; staff should chase those via /members?status=expired.
 */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const now = new Date();
  const todayYmd = todayInLagos(now);

  // 7-day window: today + previous 6 days. Need the start of the *earliest*
  // of those Lagos days in UTC for the query.
  const window: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    window.push(todayInLagos(d));
  }
  const windowStartUtc = lagosDayStartUtc(window[0] ?? todayYmd);

  const [activeSubs, checkInRows] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: {
        userId: true,
        plan: { select: { priceKobo: true, durationDays: true } },
      },
    }),
    prisma.checkIn.findMany({
      where: { checkedInAt: { gte: windowStartUtc } },
      select: { checkedInAt: true },
    }),
  ]);

  const mrrKobo = activeSubs.reduce(
    (sum, s) => sum + monthlyEquivalentKobo(s.plan.priceKobo, s.plan.durationDays),
    0,
  );
  const activeMembers = new Set(activeSubs.map((s) => s.userId)).size;

  const dailyCounts = new Map<string, number>();
  for (const day of window) dailyCounts.set(day, 0);
  for (const row of checkInRows) {
    const day = todayInLagos(row.checkedInAt);
    if (dailyCounts.has(day)) {
      dailyCounts.set(day, (dailyCounts.get(day) ?? 0) + 1);
    }
  }

  const checkInsLast7Days: DailyCheckIn[] = window.map((date) => ({
    date,
    count: dailyCounts.get(date) ?? 0,
  }));
  const checkInsToday = checkInsLast7Days.at(-1)?.count ?? 0;

  return { mrrKobo, activeMembers, checkInsToday, checkInsLast7Days };
}
