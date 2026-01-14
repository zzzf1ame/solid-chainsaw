import { PrismaClient } from '@prisma/client';

// Use a global variable to prevent multiple instances in development (hot reload)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

function getSanitizedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const withoutQuotes = trimmed.replace(/^['"]|['"]$/g, '');
  return withoutQuotes.trim();
}

const databaseUrl = getSanitizedDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(databaseUrl
      ? {
          datasources: {
            db: {
              url: databaseUrl,
            },
          },
        }
      : {}),
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
