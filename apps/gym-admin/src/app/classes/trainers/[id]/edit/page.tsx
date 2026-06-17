import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { TrainerForm } from '../../../TrainerForm';
import { archiveTrainerAction, updateTrainerAction } from './actions';
import type { TrainerFormState } from '../../new/actions';
import styles from '../../../classes.module.css';

export default async function EditTrainerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trainer = await prisma.trainer.findUnique({ where: { id } });
  if (!trainer) notFound();

  const boundUpdate = async (prev: TrainerFormState, formData: FormData) => {
    'use server';
    return updateTrainerAction(id, prev, formData);
  };
  const boundArchive = async () => {
    'use server';
    await archiveTrainerAction(id);
  };

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>Edit trainer</h1>
        </div>
        <Link href="/classes/trainers" className={styles.sectionLink}>← Back to trainers</Link>
      </header>
      <Card variant="outlined" style={{ padding: '1.75rem' }}>
        <TrainerForm
          action={boundUpdate}
          submitLabel="Save changes"
          initial={{
            fullName: trainer.fullName,
            bio: trainer.bio ?? '',
            specialties: trainer.specialties.join('\n'),
            photoUrl: trainer.photoUrl ?? '',
            active: trainer.active,
          }}
        />
      </Card>

      {trainer.active && (
        <Card variant="outlined" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
          <form action={boundArchive}>
            <p className={styles.cellMeta} style={{ marginBottom: '0.75rem' }}>
              Archive removes this trainer from the picker. Past sessions keep the attribution.
            </p>
            <Button type="submit" variant="secondary" size="md">
              Archive trainer
            </Button>
          </form>
        </Card>
      )}
    </main>
  );
}
