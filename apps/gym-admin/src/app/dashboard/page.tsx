import Link from 'next/link';
import { Card, Badge, type BadgeTone } from '@4fx/ui';
import styles from './dashboard.module.css';

type Section = {
  title: string;
  href: string;
  desc: string;
  status: 'live' | 'planned';
  badge: string;
  badgeTone: BadgeTone;
};

const SECTIONS: Section[] = [
  {
    title: 'Check-in',
    href: '/check-in',
    desc: 'Scan QR or look up members at the front desk',
    status: 'live',
    badge: 'Live',
    badgeTone: 'success',
  },
  {
    title: 'Plans',
    href: '/plans',
    desc: 'Define subscription tiers and pricing',
    status: 'live',
    badge: 'Live',
    badgeTone: 'success',
  },
  {
    title: 'Members',
    href: '/members',
    desc: 'Search, view, and manage member profiles',
    status: 'planned',
    badge: 'Milestone 5',
    badgeTone: 'neutral',
  },
  {
    title: 'Classes & trainers',
    href: '/classes',
    desc: 'Schedule classes, manage trainers',
    status: 'planned',
    badge: 'Milestone 4',
    badgeTone: 'neutral',
  },
  {
    title: 'Payments',
    href: '/payments',
    desc: 'Reconcile Paystack transactions',
    status: 'planned',
    badge: 'Milestone 5',
    badgeTone: 'neutral',
  },
  {
    title: 'Reports',
    href: '/reports',
    desc: 'Check-ins, MRR, active members',
    status: 'planned',
    badge: 'Milestone 5',
    badgeTone: 'neutral',
  },
];

export default function DashboardPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>4FX Gym · Admin</span>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.lede}>
          Sections marked Live are usable now. Greyed sections come online in upcoming milestones.
        </p>
      </header>
      <section className={`${styles.grid} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`}>
        {SECTIONS.map((s) => {
          const card = (
            <Card
              variant={s.status === 'live' ? 'raised' : 'outlined'}
              className={styles.cell}
              interactive={s.status === 'live'}
            >
              <div className="flex items-center justify-between">
                <h2 className={styles.cellTitle}>{s.title}</h2>
                <Badge tone={s.badgeTone}>{s.badge}</Badge>
              </div>
              <p className={styles.cellDesc}>{s.desc}</p>
              <span className={styles.cellLink}>
                {s.status === 'live' ? 'Open →' : 'Coming soon'}
              </span>
            </Card>
          );
          return s.status === 'live' ? (
            <Link key={s.title} href={s.href}>
              {card}
            </Link>
          ) : (
            <div key={s.title} aria-disabled className={styles.cellWrap}>
              {card}
            </div>
          );
        })}
      </section>
    </main>
  );
}
