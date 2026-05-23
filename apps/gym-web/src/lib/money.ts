/**
 * Format an amount in kobo as a human-readable Naira string.
 * Kobo because that's Paystack's unit (NGN * 100).
 */
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(naira);
}
