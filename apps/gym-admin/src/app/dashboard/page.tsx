import Link from 'next/link';
import { Card, Badge } from '@4fx/ui';
import styles from './dashboard.module.css';

const SECTIONS = [
  {
    title: 'Members',
    href: '/members',
    desc: 'Search, view, and manage member profiles',
    badge: 'Milestone 1',
  },
  {
    title: 'Check-in',
    href: '/check-in',
    desc: 'Scan QR or look up members at the front desk',
    badge: 'Milestone 3',
  },
  {
    title: 'Plans',
    href: '/plans',
    desc: 'Define subscription tiers and pricing',
    badge: 'Milestone 2',
  },
  {
    title: 'Classes & trainers',
    href: '/classes',
    desc: 'Schedule classes, manage trainers',
    badge: 'Milestone 4',
  },
  {
    title: 'Payments',
    href: '/payments',
    desc: 'Reconcile Paystack transactions',
    badge: 'Milestone 2',
  },
  {
    title: 'Reports',
    href: '/reports',
    desc: 'Check-ins, MRR, active members',
    badge: 'Milestone 5',
  },
];

export default function DashboardPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>4FX Gym · Admin</span>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.lede}>
          Foundation in place. Sections below come online as each milestone ships.
        </p>
      </header>
      <section className={`${styles.grid} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`}>
        {SECTIONS.map((s) => (
          <Card key={s.title} variant="outlined" className={styles.cell}>
            <div className="flex items-center justify-between">
              <h2 className={styles.cellTitle}>{s.title}</h2>
              <Badge tone="neutral">{s.badge}</Badge>
            </div>
            <p className={styles.cellDesc}>{s.desc}</p>
            <Link href={s.href} className={styles.cellLink} aria-disabled>
              Open →
            </Link>
          </Card>
        ))}
      </section>
    </main>
  );
}
