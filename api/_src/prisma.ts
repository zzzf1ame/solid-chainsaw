import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  // Vercel / Production environment
  // Copy database to /tmp to allow write access (ephemeral)
  const dbFileName = 'dev.db';
  const sourcePath = path.join(process.cwd(), 'prisma', dbFileName);
  const targetPath = path.join('/tmp', dbFileName);

  try {
    // Always copy to ensure fresh start or persistence if /tmp is kept
    // Note: Vercel functions might reuse /tmp across invocations
    if (!fs.existsSync(targetPath)) {
      if (fs.existsSync(sourcePath)) {
        fs.copyFileSync(sourcePath, targetPath);
        console.log(`Database copied from ${sourcePath} to ${targetPath}`);
      } else {
        console.error(`Source database not found at ${sourcePath}`);
        // Create empty file to avoid crash, though prisma might fail
        fs.writeFileSync(targetPath, '');
      }
    }
  } catch (err) {
    console.error('Failed to copy database to /tmp:', err);
  }

  prisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${targetPath}`,
      },
    },
  });
} else {
  // Local development
  prisma = new PrismaClient();
}

export default prisma;
