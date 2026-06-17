import Link from 'next/link';
import { Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { TemplateForm } from '../../TemplateForm';
import { createTemplateAction } from './actions';
import styles from '../../classes.module.css';

export default async function NewTemplatePage() {
  const trainers = await prisma.trainer.findMany({
    where: { active: true },
    orderBy: { fullName: 'asc' },
    select: { id: true, fullName: true },
  });

  if (trainers.length === 0) {
    return (
      <main className={styles.root}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>Admin · Classes</span>
            <h1 className={styles.title}>New template</h1>
          </div>
          <Link href="/classes/templates" className={styles.sectionLink}>← Back</Link>
        </header>
        <Card variant="outlined" className={styles.empty}>
          <p style={{ marginBottom: '0.75rem' }}>You need at least one active trainer to create a template.</p>
          <Link href="/classes/trainers/new" className={styles.cellLink}>Add a trainer →</Link>
        </Card>
      </main>
    );
  }

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>New template</h1>
          <p className={styles.lede}>
            Sessions for the next 90 days will be generated automatically when you save.
          </p>
        </div>
        <Link href="/classes/templates" className={styles.sectionLink}>← Back</Link>
      </header>
      <Card variant="outlined" style={{ padding: '1.75rem' }}>
        <TemplateForm
          action={createTemplateAction}
          submitLabel="Create template"
          trainers={trainers}
        />
      </Card>
    </main>
  );
}
