import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, Card } from '@4fx/ui';
import { prisma } from '@4fx/db';
import { TemplateForm } from '../../../TemplateForm';
import {
  archiveTemplateAction,
  refillScheduleAction,
  updateTemplateAction,
} from './actions';
import type { TemplateFormState } from '../../new/actions';
import styles from '../../../classes.module.css';

const LAGOS_TZ = 'Africa/Lagos';

function ymd(d: Date): string {
  return d.toLocaleDateString('en-CA', { timeZone: LAGOS_TZ });
}

export default async function EditTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [template, trainers] = await Promise.all([
    prisma.classTemplate.findUnique({ where: { id } }),
    prisma.trainer.findMany({
      where: { active: true },
      orderBy: { fullName: 'asc' },
      select: { id: true, fullName: true },
    }),
  ]);

  if (!template) notFound();

  // Make sure the template's current trainer is in the picker even if archived.
  if (!trainers.some((t) => t.id === template.trainerId)) {
    const t = await prisma.trainer.findUnique({
      where: { id: template.trainerId },
      select: { id: true, fullName: true },
    });
    if (t) trainers.unshift(t);
  }

  const boundUpdate = async (prev: TemplateFormState, formData: FormData) => {
    'use server';
    return updateTemplateAction(id, prev, formData);
  };
  const boundArchive = async () => {
    'use server';
    await archiveTemplateAction(id);
  };
  const boundRefill = async () => {
    'use server';
    await refillScheduleAction(id);
  };

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin · Classes</span>
          <h1 className={styles.title}>Edit template</h1>
        </div>
        <Link href="/classes/templates" className={styles.sectionLink}>← Back</Link>
      </header>

      <Card variant="outlined" style={{ padding: '1.75rem' }}>
        <TemplateForm
          action={boundUpdate}
          submitLabel="Save changes"
          trainers={trainers}
          initial={{
            name: template.name,
            description: template.description ?? '',
            trainerId: template.trainerId,
            capacity: String(template.capacity),
            durationMin: String(template.durationMin),
            weekdays: template.weekdays,
            startTime: template.startTime,
            startsOn: ymd(template.startsOn),
            endsOn: template.endsOn ? ymd(template.endsOn) : '',
            active: template.active,
          }}
        />
      </Card>

      <Card variant="outlined" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
        <form action={boundRefill}>
          <p className={styles.cellMeta} style={{ marginBottom: '0.75rem' }}>
            Regenerate sessions for the next 90 days. Sessions with bookings are left as-is.
          </p>
          <Button type="submit" variant="secondary" size="md">
            Refill schedule
          </Button>
        </form>
      </Card>

      {template.active && (
        <Card variant="outlined" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
          <form action={boundArchive}>
            <p className={styles.cellMeta} style={{ marginBottom: '0.75rem' }}>
              Archive removes this template from the customer schedule and drops any
              unbooked future sessions. Booked sessions are retained.
            </p>
            <Button type="submit" variant="secondary" size="md">
              Archive template
            </Button>
          </form>
        </Card>
      )}
    </main>
  );
}
