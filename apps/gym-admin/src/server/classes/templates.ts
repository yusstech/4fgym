import { z } from 'zod';
import { prisma, type Prisma } from '@4fx/db';
import { lagosDateTimeToUtc, lagosWeekday, parseLagosDate, lagosDateString } from '../../lib/time';

// How far ahead we materialise sessions on every regenerate. A weekly cron
// (M5) keeps this rolling. 90 days lets a customer browse 3 months out.
const GENERATION_HORIZON_DAYS = 90;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const WeekdaysSchema = z
  .string()
  .transform((raw) =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((s) => Number(s)),
  )
  .pipe(
    z
      .array(z.number().int().min(0).max(6))
      .min(1, 'Pick at least one day')
      .transform((arr) => Array.from(new Set(arr)).sort((a, b) => a - b)),
  );

const TimeSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:mm (24-hour)');

const DateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .transform(parseLagosDate);

const OptionalDateSchema = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v),
    'End date must be YYYY-MM-DD',
  )
  .transform((v) => (v === null ? null : parseLagosDate(v)));

export const TemplateInputSchema = z
  .object({
    name: z.string().trim().min(2, 'Class name is too short').max(80),
    description: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    trainerId: z.string().min(1, 'Pick a trainer'),
    capacity: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1).max(200),
    durationMin: z.coerce
      .number({ invalid_type_error: 'Enter a number' })
      .int()
      .min(10, 'Min 10 minutes')
      .max(300, 'Max 5 hours'),
    weekdays: WeekdaysSchema,
    startTime: TimeSchema,
    startsOn: DateSchema,
    endsOn: OptionalDateSchema,
    active: z.coerce.boolean().default(true),
  })
  .refine(
    (data) => data.endsOn === null || data.endsOn.getTime() >= data.startsOn.getTime(),
    { path: ['endsOn'], message: 'End date must be on or after start date' },
  );

export type TemplateInput = z.infer<typeof TemplateInputSchema>;

export type TemplateResult =
  | { ok: true; id: string }
  | {
      ok: false;
      code: 'invalid' | 'not_found';
      message: string;
      fieldErrors?: Record<string, string>;
    };

function toFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function createTemplate(input: unknown): Promise<TemplateResult> {
  const parsed = TemplateInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const template = await prisma.classTemplate.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      trainerId: parsed.data.trainerId,
      capacity: parsed.data.capacity,
      durationMin: parsed.data.durationMin,
      weekdays: parsed.data.weekdays,
      startTime: parsed.data.startTime,
      startsOn: parsed.data.startsOn,
      endsOn: parsed.data.endsOn,
      active: parsed.data.active,
    },
    select: { id: true },
  });

  await regenerateSessions(template.id);
  return { ok: true, id: template.id };
}

export async function updateTemplate(id: string, input: unknown): Promise<TemplateResult> {
  const parsed = TemplateInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'invalid',
      message: 'Check the form and try again.',
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const existing = await prisma.classTemplate.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Template not found.' };

  await prisma.classTemplate.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      trainerId: parsed.data.trainerId,
      capacity: parsed.data.capacity,
      durationMin: parsed.data.durationMin,
      weekdays: parsed.data.weekdays,
      startTime: parsed.data.startTime,
      startsOn: parsed.data.startsOn,
      endsOn: parsed.data.endsOn,
      active: parsed.data.active,
    },
  });

  await regenerateSessions(id);
  return { ok: true, id };
}

/**
 * Archive a template. Future sessions with zero active bookings are removed
 * so they stop appearing in the customer browser; sessions with bookings
 * stay (so members see them in /account/classes and can still cancel).
 */
export async function archiveTemplate(id: string): Promise<TemplateResult> {
  const existing = await prisma.classTemplate.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { ok: false, code: 'not_found', message: 'Template not found.' };

  await prisma.$transaction(async (tx) => {
    await tx.classTemplate.update({ where: { id }, data: { active: false } });
    await deleteFutureUnbookedForTemplate(tx, id);
  });

  return { ok: true, id };
}

type TxClient = Prisma.TransactionClient;

async function deleteFutureUnbookedForTemplate(
  tx: TxClient,
  templateId: string,
  now: Date = new Date(),
): Promise<void> {
  const candidates = await tx.classSession.findMany({
    where: {
      templateId,
      startsAt: { gt: now },
    },
    select: {
      id: true,
      _count: { select: { bookings: { where: { cancelledAt: null } } } },
    },
  });
  const toDelete = candidates.filter((s) => s._count.bookings === 0).map((s) => s.id);
  if (toDelete.length > 0) {
    await tx.classSession.deleteMany({ where: { id: { in: toDelete } } });
  }
}

/**
 * (Re)materialise sessions for a template across the rolling 90-day window.
 *
 * - For each Lagos-local date in [max(today+1, startsOn), min(today+90, endsOn)]
 *   whose weekday is in template.weekdays, ensure a session exists at the
 *   correct UTC instant.
 * - Sessions with active bookings are never modified — admins must cancel
 *   them explicitly. Their template fields stay as they were at booking time.
 * - Sessions without bookings that no longer match the schedule (e.g. admin
 *   removed Wednesday) are deleted.
 * - Sessions without bookings that DO match get their denormalised fields
 *   refreshed (capacity, trainerId, name, etc.).
 *
 * Returns the count of sessions added, refreshed, and removed for logging.
 */
export async function regenerateSessions(
  templateId: string,
  now: Date = new Date(),
): Promise<{ added: number; refreshed: number; removed: number }> {
  const template = await prisma.classTemplate.findUnique({ where: { id: templateId } });
  if (!template) return { added: 0, refreshed: 0, removed: 0 };

  // Range: tomorrow (Lagos) through 90 days out, clipped by startsOn/endsOn.
  // "Tomorrow" so today's classes (which might already be starting) are left alone.
  const tomorrowLagos = parseLagosDate(lagosDateString(new Date(now.getTime() + MS_PER_DAY)));
  const horizon = new Date(now.getTime() + GENERATION_HORIZON_DAYS * MS_PER_DAY);
  const rangeStart = template.startsOn.getTime() > tomorrowLagos.getTime()
    ? template.startsOn
    : tomorrowLagos;
  const rangeEnd = template.endsOn && template.endsOn.getTime() < horizon.getTime()
    ? template.endsOn
    : horizon;

  if (!template.active || rangeStart.getTime() > rangeEnd.getTime()) {
    // Inactive or empty window — drop all future unbooked sessions.
    let removed = 0;
    await prisma.$transaction(async (tx) => {
      const before = await tx.classSession.count({ where: { templateId, startsAt: { gt: now } } });
      await deleteFutureUnbookedForTemplate(tx, templateId, now);
      const after = await tx.classSession.count({ where: { templateId, startsAt: { gt: now } } });
      removed = before - after;
    });
    return { added: 0, refreshed: 0, removed };
  }

  // Build the target set of UTC instants from weekdays + startTime.
  const targets = new Map<number, Date>(); // utc-ms → Date
  for (
    let cursor = new Date(rangeStart.getTime());
    cursor.getTime() <= rangeEnd.getTime();
    cursor = new Date(cursor.getTime() + MS_PER_DAY)
  ) {
    const weekday = lagosWeekday(cursor);
    if (!template.weekdays.includes(weekday)) continue;
    const startsAt = lagosDateTimeToUtc(cursor, template.startTime);
    if (startsAt.getTime() <= now.getTime()) continue;
    targets.set(startsAt.getTime(), startsAt);
  }

  let added = 0;
  let refreshed = 0;
  let removed = 0;

  await prisma.$transaction(async (tx) => {
    // Existing future sessions for this template.
    const existing = await tx.classSession.findMany({
      where: { templateId, startsAt: { gt: now } },
      select: {
        id: true,
        startsAt: true,
        _count: { select: { bookings: { where: { cancelledAt: null } } } },
      },
    });
    const existingByInstant = new Map(existing.map((s) => [s.startsAt.getTime(), s]));

    // 1) Delete future unbooked sessions that are no longer in the target set.
    const toDelete = existing
      .filter((s) => !targets.has(s.startsAt.getTime()) && s._count.bookings === 0)
      .map((s) => s.id);
    if (toDelete.length > 0) {
      const r = await tx.classSession.deleteMany({ where: { id: { in: toDelete } } });
      removed = r.count;
    }

    // 2) For each target instant: create or refresh.
    for (const [ms, startsAt] of targets) {
      const endsAt = new Date(startsAt.getTime() + template.durationMin * 60_000);
      const ex = existingByInstant.get(ms);
      if (!ex) {
        await tx.classSession.create({
          data: {
            templateId: template.id,
            name: template.name,
            description: template.description,
            trainerId: template.trainerId,
            capacity: template.capacity,
            startsAt,
            endsAt,
          },
        });
        added += 1;
      } else if (ex._count.bookings === 0) {
        await tx.classSession.update({
          where: { id: ex.id },
          data: {
            name: template.name,
            description: template.description,
            trainerId: template.trainerId,
            capacity: template.capacity,
            endsAt,
          },
        });
        refreshed += 1;
      }
      // booked existing sessions: leave alone.
    }
  });

  return { added, refreshed, removed };
}
