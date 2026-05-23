import { Hero } from '@/components/landing/Hero';
import { PlanGrid } from '@/components/landing/PlanGrid';
import { LiveStrip } from '@/components/landing/LiveStrip';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SiteFooter } from '@/components/marketing/SiteFooter';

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
