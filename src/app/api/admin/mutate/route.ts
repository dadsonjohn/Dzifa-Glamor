import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, products, settings, shippingZones } from "@/db/schema";
import { isAuthorized } from "@/lib/admin-auth";
import { SIZES } from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  kind?: "product" | "order" | "zone" | "setting";
  id?: number | string;
  patch?: Record<string, unknown>;
};

export async function POST(req: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as Body;
  const patch = body.patch ?? {};

  try {
    if (body.kind === "product" && body.id) {
      const clean: Record<string, unknown> = {};
      const allowed = [
        "name",
        "category",
        "collection",
        "colorway",
        "blurb",
        "story",
        "fabric",
        "care",
        "pricePesewas",
        "compareAtPesewas",
        "weightGrams",
        "isTaxInclusive",
        "featured",
        "active",
        "badges",
        "stockBySize",
        "imagePrimary",
        "imageSecondary",
      ];
      for (const key of allowed) if (key in patch) clean[key] = patch[key];

      if (clean.stockBySize && typeof clean.stockBySize === "object") {
        const next: Record<string, number> = {};
        for (const s of SIZES) {
          const v = (clean.stockBySize as Record<string, unknown>)[s];
          next[s] = Math.max(0, Math.min(999, Number(v) || 0));
        }
        clean.stockBySize = next;
      }
      if (typeof clean.weightGrams === "string") {
        clean.weightGrams = Math.round(Number(clean.weightGrams) * 1000);
      }

      const [row] = await getDb()
        .update(products)
        .set(clean)
        .where(eq(products.id, Number(body.id)))
        .returning();
      return NextResponse.json({ ok: true, product: row });
    }

    if (body.kind === "order" && body.id) {
      const [row] = await getDb()
        .update(orders)
        .set({ status: String(patch.status ?? "processing") })
        .where(eq(orders.id, Number(body.id)))
        .returning();
      return NextResponse.json({ ok: true, order: row });
    }

    if (body.kind === "zone" && body.id) {
      const [row] = await getDb()
        .update(shippingZones)
        .set({
          baseFeePesewas: Number(patch.baseFeePesewas ?? 0),
          perKgPesewas: Number(patch.perKgPesewas ?? 0),
          freeOverPesewas: Number(patch.freeOverPesewas ?? 0),
        })
        .where(eq(shippingZones.id, Number(body.id)))
        .returning();
      return NextResponse.json({ ok: true, zone: row });
    }

    if (body.kind === "setting" && body.id) {
      const key = String(body.id);
      await getDb()
        .insert(settings)
        .values({ key, value: patch.value })
        .onConflictDoUpdate({ target: settings.key, set: { value: patch.value } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown mutation" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 },
    );
  }
}
