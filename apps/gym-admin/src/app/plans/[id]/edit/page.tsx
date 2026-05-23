import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { PlanForm } from '../../PlanForm';
import { editPlanAction, archivePlanAction } from './actions';
import styles from '../../plans.module.css';

export default async function EditPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) notFound();

  const initial = {
    name: plan.name,
    priceNaira: String(Math.round(plan.priceKobo / 100)),
    durationDays: String(plan.durationDays),
    perks: plan.perks.join('\n'),
    active: plan.active,
  };

  const action = editPlanAction.bind(null, id);
  const archiveBound = archivePlanAction.bind(null, id);

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Plans</span>
          <h1 className={styles.title}>{plan.name}</h1>
          <p className={styles.lede}>Update name, price, duration, or perks.</p>
        </div>
        <Link href="/plans">Back to plans</Link>
      </header>
      <Card variant="raised">
        <PlanForm action={action} submitLabel="Save changes" initial={initial} />
      </Card>
      {plan.active && (
        <form action={archiveBound} style={{ marginTop: '1.5rem' }}>
          <Button type="submit" variant="ghost" size="sm">
            Archive this plan
          </Button>
        </form>
      )}
    </main>
  );
}
