import { PrismaClient } from '@prisma/client';

// Use a global variable to prevent multiple instances in development (hot reload)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

function getSanitizedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  let value = raw.trim();
  const prefixMatch = value.match(/^DATABASE_URL\s*=\s*(.*)$/i);
  if (prefixMatch?.[1]) value = prefixMatch[1].trim();
  value = value.replace(/^['\"]+|['\"]+$/g, '').trim();
  value = value.replace(/[\r\n\t\s]+/g, '');
  if (value.startsWith('postgres://')) value = `postgresql://${value.slice('postgres://'.length)}`;
  return value || undefined;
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
