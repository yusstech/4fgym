import Link from 'next/link';
import { Button, Card, Badge } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { formatNaira } from '@/lib/money';
import styles from './plans.module.css';

export default async function PlansPage() {
  const plans = await prisma.plan.findMany({
    orderBy: [{ active: 'desc' }, { priceKobo: 'asc' }],
    select: {
      id: true,
      name: true,
      priceKobo: true,
      durationDays: true,
      perks: true,
      active: true,
      _count: { select: { subscriptions: true } },
    },
  });

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Plans</h1>
          <p className={styles.lede}>
            Customer-visible plans appear on the gym site in price order. Archived plans stay in the
            database so existing subscriptions keep their history.
          </p>
        </div>
        <Link href="/plans/new">
          <Button variant="primary" size="md">
            New plan
          </Button>
        </Link>
      </header>

      {plans.length === 0 ? (
        <Card variant="outlined" className={styles.empty}>
          <p>No plans yet. Create one to get started.</p>
        </Card>
      ) : (
        <section className={styles.grid}>
          {plans.map((plan) => (
            <Card key={plan.id} variant={plan.active ? 'raised' : 'outlined'} className={styles.cell}>
              <div className={styles.cellHeader}>
                <h2 className={styles.cellName}>{plan.name}</h2>
                {plan.active ? (
                  <Badge tone="success">Active</Badge>
                ) : (
                  <Badge tone="neutral">Archived</Badge>
                )}
              </div>
              <p className={styles.price}>
                <span className={styles.priceValue}>{formatNaira(plan.priceKobo)}</span>
                <span className={styles.priceCadence}> · {plan.durationDays} days</span>
              </p>
              {plan.perks.length > 0 && (
                <ul className={styles.perks}>
                  {plan.perks.map((perk, i) => (
                    <li key={i}>{perk}</li>
                  ))}
                </ul>
              )}
              <footer className={styles.cellFooter}>
                <span className={styles.subCount}>
                  {plan._count.subscriptions} subscription{plan._count.subscriptions === 1 ? '' : 's'}
                </span>
                <Link href={`/plans/${plan.id}/edit`} className={styles.editLink}>
                  Edit →
                </Link>
              </footer>
            </Card>
          ))}
        </section>
      )}
    </main>
  );
}
