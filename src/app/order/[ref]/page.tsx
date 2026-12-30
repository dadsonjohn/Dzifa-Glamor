import { eq } from "drizzle-orm";
import { CheckCircle2, Clock3, Copy, Mail, MapPin, MessageCircle, Store, Truck } from "lucide-react";
import Link from "next/link";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { formatMoney } from "@/lib/pricing";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

type Line = {
  slug: string;
  name: string;
  size: string;
  qty: number;
  unitPricePesewas: number;
  weightGrams: number;
  image: string;
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const [{ ref }, q] = await Promise.all([params, searchParams]);
  const [order] = await getDb().select().from(orders).where(eq(orders.reference, decodeURIComponent(ref)));

  if (!order) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
        <span className="rounded-full border border-obsidian/12 p-5 text-obsidian/35">
          <Clock3 size={28} strokeWidth={1.3} />
        </span>
        <h1 className="mt-6 font-display text-4xl font-light">Order not on file.</h1>
        <p className="mt-3 text-[13.5px] text-obsidian/55">
          We couldn&rsquo;t find <strong>{decodeURIComponent(ref)}</strong> in the
          boutique book. WhatsApp us the reference and we&rsquo;ll track it down.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={`${SITE.whatsappLink}?text=${encodeURIComponent(
              `Hi Dzifa's Glamour, I'm checking on order ${decodeURIComponent(ref)}`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-obsidian px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] text-ivory uppercase"
          >
            <MessageCircle size={14} className="mr-2 inline" /> Chat with us
          </a>
          <Link
            href="/#collection"
            className="rounded-full border border-obsidian/25 px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] uppercase"
          >
            Back to the edit
          </Link>
        </div>
      </div>
    );
  }

  const lines = (order.items ?? []) as Line[];
  const money = (p: number) =>
    formatMoney(p, order.currency === "USD" ? "USD" : "GHS", order.exchangeRate / 100);
  const isPickup = order.fulfillment === "pickup";
  const fresh = q.new === "1";

  return (
    <div className="bg-ivory pb-28">
      <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/20 text-gold-deep">
            <CheckCircle2 size={22} />
          </span>
          <div>
            <p className="eyebrow text-gold-deep">
              {order.paymentMode === "sandbox" ? "Test payment confirmed" : "Payment initiated"}
            </p>
            <h1 className="mt-1 font-display text-[clamp(2rem,5vw,3.2rem)] leading-none font-light">
              Thank you, {order.fullName.split(" ")[0] || "gorgeous"}.
            </h1>
          </div>
        </div>

        <p className="mt-6 text-[14px] leading-relaxed text-obsidian/65">
          {fresh
            ? "Your order is in the boutique book. A receipt is headed to "
            : "Here is the current state of this order. We keep receipts at "}
          <strong className="font-semibold text-obsidian">{order.email}</strong> and
          we’ll WhatsApp {order.phone} the moment your parcel is bagged.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Stat label="Order reference" value={order.reference} copy />
          <Stat
            label="Fulfilment"
            value={isPickup ? "In-store pickup" : `Delivery · ${order.region}`}
          />
          <Stat label="Status" value={statusLabel(order.status)} />
        </div>

        <div className="mt-8 rounded-[1.4rem] border border-obsidian/12 bg-ivory-deep/40 p-6">
          <div className="flex items-center gap-2 border-b border-obsidian/10 pb-4">
            <Clock3 size={15} className="text-gold-deep" />
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase">
              {SITE.processingNotice}
            </p>
          </div>

          <ul className="divide-y divide-obsidian/8">
            {lines.map((l, i) => (
              <li key={`${l.slug}-${l.size}-${i}`} className="flex items-center gap-3 py-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt={l.name} className="h-16 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${l.slug}`}
                    className="block truncate text-[13.5px] font-semibold hover:text-gold-deep"
                  >
                    {l.name}
                  </Link>
                  <p className="text-[11px] text-obsidian/50">
                    Size {l.size} · Qty {l.qty}
                  </p>
                </div>
                <p className="text-[13px] font-bold">{money(l.unitPricePesewas * l.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-2 border-t border-obsidian/10 pt-4 text-[13px]">
            <Row label="Subtotal" value={money(order.subtotalPesewas)} />
            {order.taxPesewas > 0 && <Row label="VAT (5%)" value={money(order.taxPesewas)} />}
            <Row
              label={isPickup ? "In-store pickup" : "Nationwide delivery"}
              value={order.shippingPesewas === 0 ? "Free" : money(order.shippingPesewas)}
            />
            <div className="flex items-end justify-between border-t border-obsidian/10 pt-3">
              <dt className="text-[10px] font-bold tracking-[0.2em] uppercase">Paid</dt>
              <dd className="font-display text-3xl leading-none">
                {money(order.totalPesewas)}
              </dd>
            </div>
          </dl>

          <div className="mt-5 space-y-2 text-[12.5px] text-obsidian/60">
            <p className="flex items-start gap-2">
              {isPickup ? (
                <Store size={14} className="mt-0.5 shrink-0 text-gold-deep" />
              ) : (
                <Truck size={14} className="mt-0.5 shrink-0 text-gold-deep" />
              )}
              {isPickup
                ? SITE.addressLine
                : `${order.address}, ${order.city} · ${order.region}`}
            </p>
            {order.landmark && (
              <p className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-gold-deep" />
                Landmark / GhanaPostGPS: {order.landmark}
              </p>
            )}
            <p className="flex items-start gap-2">
              <Mail size={14} className="mt-0.5 shrink-0 text-gold-deep" />
              Paid via {channelLabel(order.paymentChannel)} · receipt ref{" "}
              {order.paymentRef}
            </p>
            {order.saveAccount && (
              <p className="text-[11.5px] text-obsidian/45">
                Account save requested — we&rsquo;ll email a login link to {order.email}.
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={`${SITE.whatsappLink}?text=${encodeURIComponent(
              `Hi Dzifa's Glamour! Order ${order.reference} — I'd love a dispatch update.`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-obsidian px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-gold hover:text-obsidian"
          >
            <MessageCircle size={14} className="mr-2 inline" /> Track on WhatsApp
          </a>
          <Link
            href="/#collection"
            className="rounded-full border border-obsidian/25 px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] uppercase transition-colors hover:bg-obsidian hover:text-ivory"
          >
            Keep shopping
          </Link>
        </div>

        <p className="mt-8 text-center text-[11px] text-obsidian/45">
          Save your reference — it&rsquo;s how the boutique finds your parcel. Support:{" "}
          {SITE.phoneDisplay} · {SITE.email}
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-obsidian/55">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function Stat({ label, value, copy }: { label: string; value: string; copy?: boolean }) {
  return (
    <div className="relative rounded-2xl border border-obsidian/12 bg-ivory px-4 py-3.5">
      <p className="text-[9px] font-bold tracking-[0.2em] text-obsidian/45 uppercase">{label}</p>
      <p className="mt-1 truncate text-[14px] font-bold">{value}</p>
      {copy && (
        <span className="absolute top-3.5 right-3 text-obsidian/30">
          <Copy size={13} />
        </span>
      )}
    </div>
  );
}

function statusLabel(s: string) {
  return (
    {
      pending: "Awaiting payment",
      awaiting_payment: "Awaiting payment",
      processing: "In the atelier",
      packed: "Packed",
      shipped: "Dispatched",
      ready: "Ready for pickup",
      completed: "Completed",
      cancelled: "Cancelled",
    }[s] ?? s
  );
}

function channelLabel(c: string) {
  return (
    {
      mtn_momo: "MTN MoMo",
      telecel_cash: "Telecel Cash",
      airteltigo: "AirtelTigo Money",
      card: "debit / credit card",
      momo: "mobile money",
    }[c] ?? c
  );
}
