import Link from 'next/link';
import { Card } from '@4fx/ui';
import { PlanForm } from '../PlanForm';
import { createPlanAction } from './actions';
import styles from '../plans.module.css';

export default function NewPlanPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Plans</span>
          <h1 className={styles.title}>New plan</h1>
          <p className={styles.lede}>This will appear on the customer site immediately if active.</p>
        </div>
        <Link href="/plans">Back to plans</Link>
      </header>
      <Card variant="raised">
        <PlanForm action={createPlanAction} submitLabel="Create plan" />
      </Card>
    </main>
  );
}
