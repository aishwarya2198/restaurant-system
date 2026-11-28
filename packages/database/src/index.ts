import { PrismaClient } from '@prisma/client';

// Singleton pattern — critical in development with hot reload.
// Without this, every file reload creates a new PrismaClient and
// you exhaust your Postgres connection pool within minutes.

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  globalThis.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'warn', 'error']
      : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

// Re-export Prisma types so other packages don't need to install @prisma/client
export * from '@prisma/client';