// Re-export the generated Prisma client and types.
// Both frontend and backend import from "shared" to access these.
export { PrismaClient } from './generated/prisma/client.js';
export type {
  Chat,
  Keyword,
  Rule,
  Match,
  Setting,
} from './generated/prisma/client.js';
