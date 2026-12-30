import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { getProducts, getZones } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function databaseHost() {
  try {
    return new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
}

async function check(name: string, fn: () => Promise<unknown>) {
  const started = Date.now();
  try {
    const value = await fn();
    return {
      name,
      ok: true,
      ms: Date.now() - started,
      count: Array.isArray(value) ? value.length : undefined,
    };
  } catch (error) {
    return {
      name,
      ok: false,
      ms: Date.now() - started,
      error: error instanceof Error ? error.name : typeof error,
      code: (error as { code?: string } | null)?.code ?? null,
    };
  }
}

export async function GET() {
  const checks = [];
  checks.push(await check("select1", () => getDb().execute(sql`select 1`)));
  checks.push(
    await check("productQuery", () => getDb().select().from(products).limit(1)),
  );
  checks.push(await check("catalog", () => getProducts()));
  checks.push(await check("zones", () => getZones()));

  return NextResponse.json({
    node: process.version,
    vercelEnv: process.env.VERCEL_ENV ?? null,
    databaseHost: databaseHost(),
    checks,
  });
}
