import Link from 'next/link';
import { Button, Card, Badge } from '@4fx/ui';
import styles from './PlanGrid.module.css';

const PLANS = [
  {
    name: 'Day Pass',
    price: '₦5,000',
    cadence: 'per visit',
    perks: ['Full floor access', 'Locker & shower', 'Walk-in friendly'],
    cta: 'Buy day pass',
    featured: false,
  },
  {
    name: 'Monthly',
    price: '₦35,000',
    cadence: 'per month',
    perks: ['Unlimited access', 'All group classes', '1 PT session / month'],
    cta: 'Start monthly',
    featured: true,
  },
  {
    name: 'Annual',
    price: '₦330,000',
    cadence: 'per year',
    perks: ['Everything in Monthly', '12 PT sessions', 'Save ₦90,000'],
    cta: 'Go annual',
    featured: false,
  },
];

export function PlanGrid() {
  return (
    <section className={styles.root}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Membership</span>
          <h2 className={styles.title}>Pick a plan. Show up.</h2>
        </header>
        <div className={`${styles.grid} grid grid-cols-1 md:grid-cols-3 gap-6`}>
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              variant={plan.featured ? 'raised' : 'outlined'}
              className={`${styles.plan} ${plan.featured ? styles.featured : ''}`}
            >
              <div className="flex items-center justify-between">
                <h3 className={styles.planName}>{plan.name}</h3>
                {plan.featured && <Badge tone="brand">Most popular</Badge>}
              </div>
              <p className={styles.price}>
                <span className={styles.priceValue}>{plan.price}</span>
                <span className={styles.priceCadence}> / {plan.cadence}</span>
              </p>
              <ul className={styles.perks}>
                {plan.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <Link href="/signup" className="mt-auto">
                <Button variant={plan.featured ? 'primary' : 'secondary'} fullWidth>
                  {plan.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
