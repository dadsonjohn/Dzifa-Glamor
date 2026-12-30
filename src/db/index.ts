import "server-only";

import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { requireRuntimeDatabaseUrl } from "./config";

const globalForDb = globalThis as typeof globalThis & {
  __dzifasPostgres?: ReturnType<typeof postgres>;
};

let dbInstance: PostgresJsDatabase | undefined;

/**
 * Lazily create the database client so builds and static analysis never need
 * DATABASE_URL; the first real query opens the Supabase connection.
 */
export function getDb(): PostgresJsDatabase {
  if (dbInstance) return dbInstance;

  const sql =
    globalForDb.__dzifasPostgres ??
    postgres(requireRuntimeDatabaseUrl(), {
      // Supabase's Transaction pooler (port 6543) does not support prepared statements.
      prepare: false,
      ssl: "require",
      // Supavisor can hang when transaction-mode queries are pipelined. Keep
      // queries sequential on the single production connection and bound any
      // stalled pooler response so catalog fallbacks can still render pages.
      max_pipeline: 1,
      query_timeout: 10,
      // Keep serverless usage light; in development reuse a small pool across HMR.
      max: process.env.NODE_ENV === "production" ? 1 : 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__dzifasPostgres = sql;
  }

  dbInstance = drizzle(sql);
  return dbInstance;
}
