import type { Metadata } from 'next';
import { prisma } from '@4fx/db';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { PlansList } from './PlansList';
import styles from './plans.module.css';

export const metadata: Metadata = { title: 'Plans' };
export const dynamic = 'force-dynamic';

export default async function PlansPage() {
  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: { priceKobo: 'asc' },
    select: {
      id: true,
      name: true,
      priceKobo: true,
      durationDays: true,
      perks: true,
    },
  });

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.intro}>
          <span className={styles.eyebrow}>Membership</span>
          <h1 className={styles.title}>Pick a plan. Show up.</h1>
          <p className={styles.lede}>Pay once, train as often as you like for the period you pick.</p>
        </header>
        <PlansList plans={plans} />
      </main>
      <SiteFooter />
    </>
  );
}
