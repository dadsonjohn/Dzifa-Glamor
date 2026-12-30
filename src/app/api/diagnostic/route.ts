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

const RENDER_TARGETS: Record<string, string> = {
  home: "/",
  shop: "/shop",
  product: "/product/ama-silk-slip-dress",
  checkout: "/checkout",
  diagnostic: "/diagnostic",
  html: "/api/diagnostic/html",
};

async function renderProbe(request: Request, targetName: string) {
  const targetPath = RENDER_TARGETS[targetName];
  if (!targetPath) {
    return NextResponse.json({ error: "Unknown render target" }, { status: 400 });
  }

  const target = new URL(targetPath, request.url);
  try {
    const response = await fetch(target, {
      cache: "no-store",
      redirect: "manual",
      headers: { accept: "text/html" },
    });
    const body = await response.text();
    return NextResponse.json({
      target: target.pathname,
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get("content-type"),
      location: response.headers.get("location"),
      bodyLength: body.length,
      body: body.slice(0, 12000),
    });
  } catch (error) {
    return NextResponse.json({
      target: target.pathname,
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : typeof error,
    });
  }
}

export async function GET(request: Request) {
  const renderTarget = new URL(request.url).searchParams.get("render");
  if (renderTarget) return renderProbe(request, renderTarget);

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
