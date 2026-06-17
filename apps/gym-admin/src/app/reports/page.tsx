import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@4fx/ui';
import { getDashboardMetrics } from '@/server/reports/dashboard';
import { formatNaira } from '@/lib/money';
import styles from './reports.module.css';

export const metadata: Metadata = { title: 'Reports · 4FX Admin' };
export const dynamic = 'force-dynamic';

const LAGOS_TZ = 'Africa/Lagos';
const shortDayFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: LAGOS_TZ,
  weekday: 'short',
});

function formatDayLabel(ymd: string): string {
  // Render the YYYY-MM-DD as a "Mon" / "Tue" / etc. label
  const parts = ymd.split('-').map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  // Use noon UTC so timezone math doesn't shift the displayed weekday.
  return shortDayFmt.format(new Date(Date.UTC(y, m - 1, d, 12)));
}

export default async function ReportsPage() {
  const m = await getDashboardMetrics();
  const peak = Math.max(1, ...m.checkInsLast7Days.map((d) => d.count));

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>Admin</span>
        <h1 className={styles.title}>Reports</h1>
        <p className={styles.lede}>
          Live snapshot of revenue, members, and attendance. Numbers refresh on each page load.
        </p>
      </header>

      <section className={styles.kpiGrid}>
        <Card variant="raised" className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Monthly recurring revenue</span>
          <span className={styles.kpiValue}>{formatNaira(m.mrrKobo)}</span>
          <span className={styles.kpiHint}>From currently-active subscriptions</span>
        </Card>
        <Card variant="raised" className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active members</span>
          <span className={styles.kpiValue}>{m.activeMembers}</span>
          <span className={styles.kpiHint}>
            <Link href="/members?status=expired" className={styles.kpiLink}>
              View lapsed members →
            </Link>
          </span>
        </Card>
        <Card variant="raised" className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Check-ins today</span>
          <span className={styles.kpiValue}>{m.checkInsToday}</span>
          <span className={styles.kpiHint}>Africa/Lagos calendar day</span>
        </Card>
      </section>

      <section className={styles.chartSection}>
        <header className={styles.chartHeader}>
          <h2 className={styles.chartTitle}>Check-ins · last 7 days</h2>
          <span className={styles.chartHint}>Peak: {peak}</span>
        </header>
        <Card variant="raised" className={styles.chartCard}>
          <div className={styles.chart} role="img" aria-label="7-day check-in bar chart">
            {m.checkInsLast7Days.map((d, idx) => {
              const heightPct = Math.round((d.count / peak) * 100);
              const isToday = idx === m.checkInsLast7Days.length - 1;
              return (
                <div key={d.date} className={styles.bar}>
                  <div className={styles.barValue}>{d.count}</div>
                  <div
                    className={`${styles.barFill} ${isToday ? styles.barFillToday : ''}`}
                    style={{ height: `${heightPct}%` }}
                    aria-hidden="true"
                  />
                  <div className={styles.barLabel}>{formatDayLabel(d.date)}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
    </main>
  );
}
