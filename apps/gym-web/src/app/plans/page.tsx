import type { Metadata } from 'next';
import { prisma } from '@4fx/db';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { PlansList } from './PlansList';
import styles from './plans.module.css';

export const metadata: Metadata = { title: 'Plans' };
export const dynamic = 'force-dynamic';

const ERROR_MESSAGES: Record<string, string> = {
  plan_not_found: 'That plan no longer exists. Pick another below.',
  plan_inactive: 'That plan was just archived. Pick another below.',
  paystack_not_configured:
    'Online payments are not configured yet. Please contact the gym to subscribe.',
  paystack_failed: "We couldn't reach the payment provider. Try again in a moment.",
};

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const errorMessage = sp.error ? ERROR_MESSAGES[sp.error] : undefined;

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
        {errorMessage && <p className={styles.errorBanner}>{errorMessage}</p>}
        <PlansList plans={plans} />
      </main>
      <SiteFooter />
    </>
  );
}
