import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle, NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "../db/schema";

let sql: NeonQueryFunction<false, false> | null = null;
let db: NeonHttpDatabase<typeof schema> | null = null;

export function createDb(databaseUrl: string): NeonHttpDatabase<typeof schema> {
  if (!sql) {
    sql = neon(databaseUrl);
  }
  if (!db) {
    db = drizzle(sql, { schema });
  }
  return db;
}

export function getDb(databaseUrl: string): NeonHttpDatabase<typeof schema> {
  return createDb(databaseUrl);
}

export type Database = NeonHttpDatabase<typeof schema>;
