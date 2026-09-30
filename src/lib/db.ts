import { Pool } from "pg";

const globalForDb = globalThis as unknown as { saveBotPool?: Pool };

export function getDb(): Pool {
  if (!globalForDb.saveBotPool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is required");
    }
    globalForDb.saveBotPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
    });
  }
  return globalForDb.saveBotPool;
}
