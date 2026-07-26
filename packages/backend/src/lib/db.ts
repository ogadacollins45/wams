import { PrismaClient } from 'shared';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import logger from './logger.js';

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || 'file:./dev.db',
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
