import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/lib/db/schema";

function createDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  return drizzle({ client: pool, schema });
}

const globalForDb = globalThis as unknown as {
  saveBotDb?: ReturnType<typeof createDb>;
};

export function getDb() {
  globalForDb.saveBotDb ??= createDb();
  return globalForDb.saveBotDb;
}

export async function closeDb() {
  await globalForDb.saveBotDb?.$client.end();
  delete globalForDb.saveBotDb;
}
