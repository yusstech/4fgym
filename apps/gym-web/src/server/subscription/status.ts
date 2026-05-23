import { SubscriptionStatus } from '@4fx/db';

/**
 * Compute the effective status given the stored status + dates. We don't
 * lazily mutate the row — the cron job (Milestone 5) is responsible for
 * persisting EXPIRED — but on read we want to display the right state.
 */
export function effectiveStatus(
  status: SubscriptionStatus,
  expiresAt: Date | null,
  now: Date = new Date(),
): SubscriptionStatus {
  if (status === SubscriptionStatus.ACTIVE && expiresAt && expiresAt.getTime() < now.getTime()) {
    return SubscriptionStatus.EXPIRED;
  }
  return status;
}
