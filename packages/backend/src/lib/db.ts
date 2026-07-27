import { PrismaClient } from 'shared';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import logger from './logger.js';

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultDbPath = path.resolve(__dirname, '../../dev.db');
let dbUrl = process.env.DATABASE_URL || `file:${defaultDbPath}`;
if (dbUrl === 'file:./dev.db' || dbUrl === 'file:dev.db') {
  dbUrl = `file:${defaultDbPath}`;
}

if (process.env.USER_DATA_PATH) {
  const dbPath = path.join(process.env.USER_DATA_PATH, 'database.sqlite');
  
  let needsCopy = !fs.existsSync(dbPath);
  if (fs.existsSync(dbPath)) {
    try {
      const stats = fs.statSync(dbPath);
      if (stats.size < 10000) {
        logger.warn(`Database file at ${dbPath} is too small (${stats.size} bytes). Re-copying seed database...`);
        needsCopy = true;
      }
    } catch (e) {
      needsCopy = true;
    }
  }

  if (needsCopy) {
    // Locate seed dev.db from extraResources folder passed via RESOURCES_PATH
    const seedDbPath = process.env.RESOURCES_PATH
      ? path.join(process.env.RESOURCES_PATH, 'backend/dev.db')
      : path.resolve(__dirname, '../../dev.db');
    if (fs.existsSync(seedDbPath)) {
      fs.copyFileSync(seedDbPath, dbPath);
      logger.info(`Copied seed database to ${dbPath}`);
    } else {
      logger.error(`Seed database not found at ${seedDbPath}`);
    }
  }
  
  dbUrl = `file:${dbPath}`;
}

const adapter = new PrismaLibSql({
  url: dbUrl,
});

export const db = new PrismaClient({
  adapter,
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'info' },
    { emit: 'event', level: 'warn' },
  ],
});

export async function verifyDatabaseSchema() {
  try {
    await db.chat.count();
  } catch (err: any) {
    logger.warn('Database tables missing (empty database). Re-seeding database file...');
    if (process.env.USER_DATA_PATH) {
      const dbPath = path.join(process.env.USER_DATA_PATH, 'database.sqlite');
      const seedDbPath = process.env.RESOURCES_PATH
        ? path.join(process.env.RESOURCES_PATH, 'backend/dev.db')
        : path.resolve(__dirname, '../../dev.db');
      if (fs.existsSync(seedDbPath)) {
        fs.copyFileSync(seedDbPath, dbPath);
        logger.info(`Successfully re-seeded database at ${dbPath}`);
      }
    }
  }
}

// Optionally log Prisma queries to our Pino logger (only on debug level)
db.$on('query' as any, (e: any) => {
  logger.debug({ query: e.query, params: e.params, duration: e.duration }, 'Prisma Query');
});

db.$on('error' as any, (e: any) => {
  logger.error({ error: e.message }, 'Prisma Error');
});

db.$on('info' as any, (e: any) => {
  logger.info({ message: e.message }, 'Prisma Info');
});

db.$on('warn' as any, (e: any) => {
  logger.warn({ message: e.message }, 'Prisma Warn');
});
