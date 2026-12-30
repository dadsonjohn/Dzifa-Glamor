import { NextResponse } from "next/server";
import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, products, shippingZones } from "@/db/schema";
import { isAuthorized } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [rows, ords, zones] = await Promise.all([
    getDb().select().from(products).orderBy(asc(products.id)),
    getDb().select().from(orders).orderBy(desc(orders.createdAt)).limit(80),
    getDb().select().from(shippingZones).orderBy(asc(shippingZones.sortOrder)),
  ]);

  return NextResponse.json({ products: rows, orders: ords, zones });
}
