import { Hero } from '@/components/landing/Hero';
import { PlanGrid } from '@/components/landing/PlanGrid';
import { LiveStrip } from '@/components/landing/LiveStrip';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SiteFooter } from '@/components/marketing/SiteFooter';

// ISR: regenerate at most once a minute, so the landing reflects plan
// changes admins make without paying the dynamic-render cost on every hit.
// Mutations in gym-admin also call revalidatePath('/') so urgent changes
// (e.g. archiving a plan) show up immediately.
export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <LiveStrip />
        <PlanGrid />
      </main>
      <SiteFooter />
    </>
  );
}
