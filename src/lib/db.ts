import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const isVercel = process.env.VERCEL === '1' || !!process.env.VERCEL;
const dbUrl = isVercel ? 'file:/tmp/dev.db' : undefined;

if (isVercel) {
  const tempDbPath = '/tmp/dev.db';
  if (!fs.existsSync(tempDbPath)) {
    try {
      const srcDbPath = path.join(process.cwd(), 'prisma', 'dev.db');
      if (fs.existsSync(srcDbPath)) {
        fs.copyFileSync(srcDbPath, tempDbPath);
        console.log('Successfully initialized writable database at /tmp/dev.db');
      } else {
        console.error('Database template source not found at:', srcDbPath);
      }
    } catch (err) {
      console.error('Error copying SQLite database to /tmp:', err);
    }
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient(
  dbUrl ? { datasources: { db: { url: dbUrl } } } : undefined
);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
