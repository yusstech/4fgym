const TIMEZONE = 'Africa/Lagos';

/**
 * Today's date as YYYY-MM-DD in Africa/Lagos. Using a string (not a Date)
 * sidesteps any tz drift between the server's wall clock and the gym
 * floor's clock when comparing "what day was the check-in?".
 */
export function todayInLagos(now: Date = new Date()): string {
  // en-CA happens to format dates as YYYY-MM-DD
  return now.toLocaleDateString('en-CA', { timeZone: TIMEZONE });
}
