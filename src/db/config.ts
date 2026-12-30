type DbEnv = Record<string, string | undefined>;

/**
 * Runtime connection for the app (server components, route handlers, server
 * actions). On Supabase, use the Transaction pooler URI (port 6543) so
 * serverless functions on Vercel connect over IPv4 and release connections
 * quickly. POSTGRES_URL is the name injected by the Supabase/Vercel integration.
 */
export function getRuntimeDatabaseUrl(env: DbEnv = process.env): string {
  return env.DATABASE_URL?.trim() || env.POSTGRES_URL?.trim() || "";
}

/**
 * Connection for Drizzle Kit (`db:push`, `db:studio`). Prefer the Session
 * pooler or direct URI (port 5432), which supports the long-lived connection
 * and prepared statements that schema tooling may need.
 */
export function getMigrationDatabaseUrl(env: DbEnv = process.env): string {
  return (
    env.DIRECT_URL?.trim() ||
    env.POSTGRES_URL_NON_POOLING?.trim() ||
    getRuntimeDatabaseUrl(env)
  );
}

export function requireRuntimeDatabaseUrl(env: DbEnv = process.env): string {
  const url = getRuntimeDatabaseUrl(env);
  if (!url) {
    throw new Error(
      "Missing DATABASE_URL. Add your Supabase Transaction pooler connection string (port 6543) to .env.local or your Vercel environment variables.",
    );
  }
  return url;
}
