import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { getProducts, getZones } from "@/lib/catalog";
import { DEFAULT_EXCHANGE_RATE, calcTotals, type PricingLine, type Size } from "@/lib/pricing";
import { isAuthorized } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type IncomingItem = { slug: string; size: string; qty: number };
type StoredLine = PricingLine & { image: string; category: string };

function makeReference() {
  const stamp = Date.now().toString(36).slice(-5).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DG-${stamp}${rand}`;
}

async function paystackInit(args: {
  email: string;
  phone: string;
  amountPesewas: number;
  reference: string;
}) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return { mode: "sandbox" as const, authUrl: "" };

  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: args.email,
        phone: args.phone,
        amount: args.amountPesewas,
        currency: "GHS",
        reference: args.reference,
        channels: ["mobile_money", "card", "bank"],
        metadata: { brand: "Dzifa's Glamour", order: args.reference },
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/paystack/callback?ref=${
          args.reference
        }`,
      }),
    });
    const json = (await res.json()) as {
      status?: boolean;
      data?: { authorization_url?: string };
    };
    if (!json.status || !json.data?.authorization_url) {
      return { mode: "sandbox" as const, authUrl: "" };
    }
    return { mode: "live" as const, authUrl: json.data.authorization_url };
  } catch {
    return { mode: "sandbox" as const, authUrl: "" };
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const incoming = (body.items ?? []) as IncomingItem[];
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return NextResponse.json(
      { error: "Your bag is empty — add a piece before paying." },
      { status: 400 },
    );
  }

  /* ---- re-price everything server-side from the catalogue ---- */
  const [catalog, zones] = await Promise.all([getProducts(), getZones()]);
  const lines: StoredLine[] = [];
  for (const it of incoming) {
    const p = catalog.find((c) => c.slug === it.slug);
    if (!p) continue;
    const qty = Math.max(1, Math.min(20, Number(it.qty) || 1));
    lines.push({
      slug: p.slug,
      name: p.name,
      size: (["S", "M", "L", "XL", "XXL"].includes(String(it.size))
        ? String(it.size)
        : "M") as Size,
      qty,
      unitPricePesewas: p.pricePesewas,
      weightGrams: p.weightGrams,
      isTaxInclusive: p.isTaxInclusive,
      image: p.imagePrimary,
      category: p.category,
    });
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Those items are no longer listed." }, { status: 400 });
  }

  const zoneCode = String(body.zoneCode ?? "accra");
  const zone = zones.find((z) => z.code === zoneCode) ?? zones[1];
  const totals = calcTotals(lines, zone);
  if (totals.totalPesewas <= 0) {
    return NextResponse.json({ error: "Invalid order total." }, { status: 400 });
  }

  const orderRef = makeReference();
  const sandbox = body.sandbox !== false;
  const payment = sandbox
    ? ({ mode: "sandbox", authUrl: "" } as const)
    : await paystackInit({
        email: String(body.email ?? ""),
        phone: String(body.phone ?? ""),
        amountPesewas: totals.totalPesewas,
        reference: orderRef,
      });

  const [row] = await getDb()
    .insert(orders)
    .values({
      reference: orderRef,
      fullName: String(body.fullName ?? "").slice(0, 140),
      email: String(body.email ?? "").slice(0, 160),
      phone: String(body.phone ?? "").slice(0, 40),
      address: String(body.address ?? "").slice(0, 400),
      city: String(body.city ?? "").slice(0, 90),
      region: String(body.region ?? "Greater Accra").slice(0, 90),
      landmark: String(body.landmark ?? "").slice(0, 200),
      notes: String(body.notes ?? "").slice(0, 600),
      saveAccount: Boolean(body.saveAccount),
      fulfillment: body.fulfillment === "pickup" ? "pickup" : "delivery",
      zoneCode,
      items: lines,
      currency: body.currency === "USD" ? "USD" : "GHS",
      exchangeRate: Math.round(DEFAULT_EXCHANGE_RATE * 100),
      subtotalPesewas: totals.subtotalPesewas,
      taxPesewas: totals.taxPesewas,
      shippingPesewas: totals.shippingPesewas,
      totalPesewas: totals.totalPesewas,
      paymentChannel: String(body.network ?? "mtn_momo"),
      paymentMode: payment.mode,
      paymentRef: payment.mode === "live" ? orderRef : `SANDBOX-${orderRef}`,
      status: payment.mode === "live" ? "awaiting_payment" : "processing",
    })
    .returning({ id: orders.id, reference: orders.reference });

  return NextResponse.json({
    reference: row.reference,
    mode: payment.mode,
    authUrl: payment.authUrl,
    totalPesewas: totals.totalPesewas,
  });
}

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref");
  if (ref) {
    const [order] = await getDb().select().from(orders).where(eq(orders.reference, ref));
    return order
      ? NextResponse.json({ order })
      : NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const all = await getDb().select().from(orders).orderBy(desc(orders.createdAt)).limit(20);
  return NextResponse.json({ orders: all });
}
