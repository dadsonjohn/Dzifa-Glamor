import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import { getMigrationDatabaseUrl } from "./src/db/config";

// Prefer .env.local (Next.js convention); fall back to .env for anything missing.
config({ path: ".env.local" });
config();

const url = getMigrationDatabaseUrl();

if (!url) {
  throw new Error(
    "Missing DIRECT_URL or DATABASE_URL. Add your Supabase Session pooler connection string (port 5432) to .env.local before running Drizzle Kit.",
  );
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url,
    ssl: "require",
  },
  verbose: true,
  strict: false,
});
