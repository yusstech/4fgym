/**
 * Seed a demo trainer + template so /classes has visible content.
 * Idempotent — safe to re-run.
 */
import { prisma } from '@4fx/db';
import { createTemplate } from '../../gym-admin/src/server/classes/templates';

async function main() {
  const trainer = await prisma.trainer.upsert({
    where: { id: 'demo-trainer-sade' },
    create: {
      id: 'demo-trainer-sade',
      fullName: 'Sade Adekunle',
      bio: 'Certified PT specialising in conditioning and strength.',
      specialties: ['HIIT', 'Strength', 'Mobility'],
      active: true,
    },
    update: { active: true, fullName: 'Sade Adekunle' },
  });
  console.info('✓ trainer:', trainer.fullName);

  const trainer2 = await prisma.trainer.upsert({
    where: { id: 'demo-trainer-tunde' },
    create: {
      id: 'demo-trainer-tunde',
      fullName: 'Tunde Bello',
      bio: 'Olympic-style lifting and athletic performance.',
      specialties: ['Powerlifting', 'Conditioning'],
      active: true,
    },
    update: { active: true, fullName: 'Tunde Bello' },
  });
  console.info('✓ trainer:', trainer2.fullName);

  const todayYmd = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });

  // Wipe any existing demo templates so re-runs produce a clean schedule.
  await prisma.classBooking.deleteMany({
    where: { session: { templateId: { in: ['demo-tpl-hiit', 'demo-tpl-lift'] } } },
  });
  await prisma.classSession.deleteMany({
    where: { templateId: { in: ['demo-tpl-hiit', 'demo-tpl-lift'] } },
  });
  await prisma.classTemplate.deleteMany({
    where: { id: { in: ['demo-tpl-hiit', 'demo-tpl-lift'] } },
  });

  const hiit = await prisma.classTemplate.create({
    data: {
      id: 'demo-tpl-hiit',
      name: 'HIIT Express',
      description: '45 minutes of high-intensity intervals. Suitable for all levels.',
      trainerId: trainer.id,
      capacity: 12,
      durationMin: 45,
      weekdays: [1, 3, 5], // Mon/Wed/Fri
      startTime: '06:00',
      startsOn: new Date(todayYmd + 'T00:00:00Z'),
      active: true,
    },
  });

  const lift = await prisma.classTemplate.create({
    data: {
      id: 'demo-tpl-lift',
      name: 'Strength Foundations',
      description: 'Barbell technique, mobility, and progressive loading.',
      trainerId: trainer2.id,
      capacity: 8,
      durationMin: 60,
      weekdays: [2, 4, 6], // Tue/Thu/Sat
      startTime: '18:00',
      startsOn: new Date(todayYmd + 'T00:00:00Z'),
      active: true,
    },
  });

  const r1 = await createTemplate({
    name: hiit.name,
    description: hiit.description ?? '',
    trainerId: hiit.trainerId,
    capacity: String(hiit.capacity),
    durationMin: String(hiit.durationMin),
    weekdays: hiit.weekdays.join(','),
    startTime: hiit.startTime,
    startsOn: todayYmd,
    endsOn: '',
    active: 'true',
  });
  // The createTemplate call above produces an *additional* template; we don't
  // want that — just want the regen for the demo templates. Easier path: call
  // regenerateSessions directly through prisma.
  if (r1.ok) {
    await prisma.classTemplate.delete({ where: { id: r1.id } });
  }

  // Use the regenerator on our seeded templates.
  const { regenerateSessions } = await import('../../gym-admin/src/server/classes/templates');
  const a = await regenerateSessions(hiit.id);
  const b = await regenerateSessions(lift.id);
  console.info('✓ HIIT sessions:', a);
  console.info('✓ Lift sessions:', b);

  console.info('\nDemo data ready. Visit http://localhost:3000/classes');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
