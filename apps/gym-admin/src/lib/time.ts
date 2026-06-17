const LAGOS_TZ = 'Africa/Lagos';
// Lagos has been UTC+1 (WAT) with no DST since independence. If that ever
// changes we'd need to derive the offset via Intl per-date instead.
const LAGOS_OFFSET_MINUTES = 60;

/**
 * Convert a calendar date + local time "HH:mm" interpreted in Africa/Lagos
 * into the UTC instant it represents.
 *
 * The `dateOnly` arg is read as a Lagos calendar date — we extract YYYY-MM-DD
 * in Lagos so a Date created at UTC midnight still maps to the correct day.
 */
export function lagosDateTimeToUtc(dateOnly: Date, hhmm: string): Date {
  const ymd = dateOnly.toLocaleDateString('en-CA', { timeZone: LAGOS_TZ });
  const dateParts = ymd.split('-').map(Number);
  const timeParts = hhmm.split(':').map(Number);
  const y = dateParts[0] ?? 1970;
  const m = dateParts[1] ?? 1;
  const d = dateParts[2] ?? 1;
  const hh = timeParts[0] ?? 0;
  const mm = timeParts[1] ?? 0;
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - LAGOS_OFFSET_MINUTES * 60_000);
}

/**
 * Lagos-local YYYY-MM-DD for a given instant. Mirrors todayInLagos() in
 * apps/gym-admin/src/server/checkin/token.ts.
 */
export function lagosDateString(instant: Date = new Date()): string {
  return instant.toLocaleDateString('en-CA', { timeZone: LAGOS_TZ });
}

/**
 * JS Date#getDay() weekday (0=Sun..6=Sat) for an instant, evaluated in Lagos.
 */
export function lagosWeekday(instant: Date): number {
  // 'short' yields Sun/Mon/.../Sat reliably across ICU versions.
  const label = instant.toLocaleDateString('en-US', { timeZone: LAGOS_TZ, weekday: 'short' });
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(label);
}

/**
 * Parse a YYYY-MM-DD string into a Date at Lagos midnight UTC-instant.
 * Used so a date picker value can be persisted as a stable "calendar date".
 */
export function parseLagosDate(ymd: string): Date {
  const parts = ymd.split('-').map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  return new Date(Date.UTC(y, m - 1, d) - LAGOS_OFFSET_MINUTES * 60_000);
}
