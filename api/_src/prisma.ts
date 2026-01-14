import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  // Vercel / Production environment
  const dbFileName = 'dev.db';
  
  // Try multiple locations for the source DB
  // 1. Current working directory + prisma/dev.db (standard)
  // 2. Current working directory + dev.db (sometimes flattened)
  // 3. __dirname + /../../prisma/dev.db (relative to compiled file)
  const possiblePaths = [
    path.join(process.cwd(), 'prisma', dbFileName),
    path.join(process.cwd(), dbFileName),
    path.join(__dirname, '..', '..', 'prisma', dbFileName),
  ];

  let sourcePath = '';
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      sourcePath = p;
      break;
    }
  }

  const targetPath = path.join('/tmp', dbFileName);

  try {
    if (sourcePath) {
      if (!fs.existsSync(targetPath)) {
        fs.copyFileSync(sourcePath, targetPath);
        console.log(`Database copied from ${sourcePath} to ${targetPath}`);
      }
    } else {
      console.warn('Could not find source database file in:', possiblePaths);
      // Fallback: create empty DB if missing (will likely fail query but prevent crash)
      if (!fs.existsSync(targetPath)) {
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
