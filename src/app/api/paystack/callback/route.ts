import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Paystack redirect handler. Verifies the transaction server-side with the
 * secret key, flips the order to `processing`, then returns the shopper to
 * their receipt. Only active once live MoMo keys are activated.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ref = url.searchParams.get("ref") ?? url.searchParams.get("reference") ?? "";
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (ref && secret) {
    try {
      const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      });
      const json = (await res.json()) as {
        data?: { status?: string; amount?: number; reference?: string };
      };
      if (json.data?.status === "success") {
        await getDb()
          .update(orders)
          .set({ status: "processing", paymentRef: json.data.reference ?? ref })
          .where(eq(orders.reference, ref));
      }
    } catch {
      /* leave order status untouched if verification is unreachable */
    }
  }

  return NextResponse.redirect(
    new URL(`/order/${encodeURIComponent(ref)}?new=1`, url.origin),
  );
}
