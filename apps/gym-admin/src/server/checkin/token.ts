const TIMEZONE = 'Africa/Lagos';

export function todayInLagos(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: TIMEZONE });
}
