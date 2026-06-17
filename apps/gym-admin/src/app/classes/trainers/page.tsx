import Link from 'next/link';
import { Badge, Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import styles from '../classes.module.css';

export default async function TrainersPage() {
  const trainers = await prisma.trainer.findMany({
    orderBy: [{ active: 'desc' }, { fullName: 'asc' }],
    select: {
      id: true,
      fullName: true,
      specialties: true,
      active: true,
      _count: { select: { sessions: true } },
    },
  });

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>Trainers</h1>
          <p className={styles.lede}>
            Trainers appear on session detail pages and on customer class cards. Archived
            trainers stay in the database so past sessions keep their attribution.
          </p>
        </div>
        <Link href="/classes/trainers/new">
          <Button variant="primary" size="md">New trainer</Button>
        </Link>
      </header>

      {trainers.length === 0 ? (
        <Card variant="outlined" className={styles.empty}>
          <p>No trainers yet.</p>
        </Card>
      ) : (
        <div className={styles.grid}>
          {trainers.map((t) => (
            <Card key={t.id} variant={t.active ? 'raised' : 'outlined'} className={styles.cell}>
              <div className={styles.cellHeader}>
                <h2 className={styles.cellName}>{t.fullName}</h2>
                {t.active ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Archived</Badge>}
              </div>
              {t.specialties.length > 0 && (
                <p className={styles.cellMeta}>{t.specialties.slice(0, 3).join(' · ')}</p>
              )}
              <p className={styles.cellMeta}>
                {t._count.sessions} session{t._count.sessions === 1 ? '' : 's'} all-time
              </p>
              <Link href={`/classes/trainers/${t.id}/edit`} className={styles.cellLink}>
                Edit →
              </Link>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
