import { PrismaClient } from '@prisma/client';

/**
 * Singleton PrismaClient. Re-imported across the monorepo via @4fx/db.
 *
 * In dev, Next.js hot-reloads modules and would create a new client on every
 * change, exhausting the Postgres connection pool. The globalThis trick keeps
 * a single instance across reloads.
 */
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export * from '@prisma/client';
