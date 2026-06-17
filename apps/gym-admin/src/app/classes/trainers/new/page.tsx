import Link from 'next/link';
import { Card } from '@4fx/ui';
import { TrainerForm } from '../../TrainerForm';
import { createTrainerAction } from './actions';
import styles from '../../classes.module.css';

export default function NewTrainerPage() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>New trainer</h1>
          <p className={styles.lede}>
            Once saved, this trainer becomes available in the template trainer picker.
          </p>
        </div>
        <Link href="/classes/trainers" className={styles.sectionLink}>← Back to trainers</Link>
      </header>
      <Card variant="outlined" style={{ padding: '1.75rem' }}>
        <TrainerForm action={createTrainerAction} submitLabel="Create trainer" />
      </Card>
    </main>
  );
}
