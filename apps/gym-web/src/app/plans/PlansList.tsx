import Link from 'next/link';
import { Button, Card, Badge } from '@4fx/ui';
import { formatNaira } from '@/lib/money';
import { startCheckoutAction } from './actions';
import styles from './plans.module.css';

type PlanCard = {
  id: string;
  name: string;
  priceKobo: number;
  durationDays: number;
  perks: string[];
};

export function PlansList({ plans }: { plans: PlanCard[] }) {
  if (plans.length === 0) {
    return (
      <Card variant="outlined" className={styles.empty}>
        <p>No plans available yet. Check back soon.</p>
        <Link href="/" className={styles.link}>
          Back to home
        </Link>
      </Card>
    );
  }

  // The mid-price plan is "Most popular" by convention.
  const featuredIdx = Math.floor(plans.length / 2);

  return (
    <section className={styles.grid}>
      {plans.map((plan, i) => {
        const featured = i === featuredIdx;
        const cadence = durationLabel(plan.durationDays);
        return (
          <Card
            key={plan.id}
            variant={featured ? 'raised' : 'outlined'}
            className={`${styles.plan} ${featured ? styles.featured : ''}`}
          >
            <div className={styles.planHeader}>
              <h2 className={styles.planName}>{plan.name}</h2>
              {featured && <Badge tone="brand">Most popular</Badge>}
            </div>
            <p className={styles.price}>
              <span className={styles.priceValue}>{formatNaira(plan.priceKobo)}</span>
              <span className={styles.priceCadence}> · {cadence}</span>
            </p>
            {plan.perks.length > 0 && (
              <ul className={styles.perks}>
                {plan.perks.slice(0, 6).map((perk, p) => (
                  <li key={p}>{perk}</li>
                ))}
              </ul>
            )}
            <form action={startCheckoutAction} className={styles.cta}>
              <input type="hidden" name="planId" value={plan.id} />
              <Button type="submit" variant={featured ? 'primary' : 'secondary'} fullWidth>
                Subscribe
              </Button>
            </form>
          </Card>
        );
      })}
    </section>
  );
}

function durationLabel(days: number): string {
  if (days === 1) return 'day pass';
  if (days < 30) return `${days} days`;
  if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? 'month' : `${months} months`;
  }
  const years = Math.round(days / 365);
  return years === 1 ? 'year' : `${years} years`;
}
