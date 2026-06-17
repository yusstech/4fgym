import Link from 'next/link';
import { Badge, Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import styles from '../classes.module.css';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default async function TemplatesPage() {
  const templates = await prisma.classTemplate.findMany({
    orderBy: [{ active: 'desc' }, { name: 'asc' }],
    include: {
      trainer: { select: { fullName: true } },
      _count: { select: { sessions: true } },
    },
  });

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>Templates</h1>
          <p className={styles.lede}>
            A template defines a recurring class — name, trainer, days of the week, time,
            capacity. Sessions are generated automatically across the next 90 days.
          </p>
        </div>
        <Link href="/classes/templates/new">
          <Button variant="primary" size="md">New template</Button>
        </Link>
      </header>

      {templates.length === 0 ? (
        <Card variant="outlined" className={styles.empty}>
          <p>No templates yet.</p>
        </Card>
      ) : (
        <div className={styles.grid}>
          {templates.map((t) => (
            <Card key={t.id} variant={t.active ? 'raised' : 'outlined'} className={styles.cell}>
              <div className={styles.cellHeader}>
                <h2 className={styles.cellName}>{t.name}</h2>
                {t.active ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Archived</Badge>}
              </div>
              <p className={styles.cellMeta}>
                {t.trainer.fullName} · {t.weekdays.map((d) => WEEKDAY_SHORT[d]).join('/')} ·{' '}
                {t.startTime} · {t.durationMin} min · cap {t.capacity}
              </p>
              <p className={styles.cellMeta}>
                {t._count.sessions} session{t._count.sessions === 1 ? '' : 's'} generated
              </p>
              <Link href={`/classes/templates/${t.id}/edit`} className={styles.cellLink}>
                Edit →
              </Link>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
