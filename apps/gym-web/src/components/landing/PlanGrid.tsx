import Link from 'next/link';
import { Button, Card, Badge } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { formatNaira } from '@/lib/money';
import styles from './PlanGrid.module.css';

function durationLabel(days: number): string {
  if (days === 1) return 'day pass';
  if (days < 30) return `${days} days`;
  if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? 'per month' : `per ${months} months`;
  }
  const years = Math.round(days / 365);
  return years === 1 ? 'per year' : `per ${years} years`;
}

export async function PlanGrid() {
  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: { priceKobo: 'asc' },
    take: 3,
    select: { id: true, name: true, priceKobo: true, durationDays: true, perks: true },
  });

  return (
    <section className={styles.root}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Membership</span>
          <h2 className={styles.title}>Pick a plan. Show up.</h2>
        </header>

        {plans.length === 0 ? (
          <Card variant="outlined" className={styles.emptyCard}>
            <p className={styles.emptyText}>
              Plans are coming soon. Create an account and we&apos;ll let you know when they go live.
            </p>
            <Link href="/signup">
              <Button variant="primary" size="lg">
                Create account
              </Button>
            </Link>
          </Card>
        ) : (
          <div className={`${styles.grid} grid grid-cols-1 md:grid-cols-3 gap-6`}>
            {plans.map((plan, i) => {
              const featured = plans.length > 1 ? i === Math.floor(plans.length / 2) : false;
              return (
                <Card
                  key={plan.id}
                  variant={featured ? 'raised' : 'outlined'}
                  className={`${styles.plan} ${featured ? styles.featured : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className={styles.planName}>{plan.name}</h3>
                    {featured && <Badge tone="brand">Most popular</Badge>}
                  </div>
                  <p className={styles.price}>
                    <span className={styles.priceValue}>{formatNaira(plan.priceKobo)}</span>
                    <span className={styles.priceCadence}> · {durationLabel(plan.durationDays)}</span>
                  </p>
                  {plan.perks.length > 0 && (
                    <ul className={styles.perks}>
                      {plan.perks.slice(0, 4).map((perk, p) => (
                        <li key={p}>{perk}</li>
                      ))}
                    </ul>
                  )}
                  <Link href="/plans" className="mt-auto">
                    <Button variant={featured ? 'primary' : 'secondary'} fullWidth>
                      Subscribe
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        )}

        {plans.length > 0 && (
          <p className={styles.seeAll}>
            <Link href="/plans">See all plans →</Link>
          </p>
        )}
      </div>
    </section>
  );
}
