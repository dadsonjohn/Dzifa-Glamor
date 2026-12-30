"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Check,
  Clock3,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
  Smartphone,
  Store,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import CurrencyToggle from "@/components/CurrencyToggle";
import { useStore } from "@/components/providers";
import {
  GHANA_REGIONS,
  gramsToLabel,
  type ShippingZone,
} from "@/lib/pricing";
import { SITE } from "@/lib/site";
import { useMoney } from "@/lib/useMoney";

const NETWORKS = [
  { id: "mtn_momo", label: "MTN MoMo", hint: "Instant · most popular" },
  { id: "telecel_cash", label: "Telecel Cash", hint: "Formerly MTN rival" },
  { id: "airteltigo", label: "AirtelTigo Money", hint: "USSD confirm" },
  { id: "card", label: "Debit / Credit Card", hint: "Visa · Mastercard" },
];

export default function Checkout({ zones }: { zones: ShippingZone[] }) {
  const money = useMoney();
  const router = useRouter();
  const {
    items,
    totals,
    zone,
    zoneCode,
    setZoneCode,
    currency,
    rate,
    sandbox,
    setSandbox,
    clearCart,
    hydrated,
    pushToast,
  } = useStore();

  const deliveryZone = useMemo(
    () => zones.find((z) => z.code === zoneCode) ?? zones.find((z) => z.code === "accra"),
    [zones, zoneCode],
  );

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    region: "Greater Accra",
    landmark: "",
    notes: "",
    saveAccount: false,
    network: "mtn_momo",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const count = hydrated ? totals.itemCount : 0;
  const isPickup = zoneCode === "pickup";

  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onRegion = (name: string) => {
    const zoneForRegion = GHANA_REGIONS.find((r) => r.name === name)?.zone ?? "accra";
    set("region", name);
    setZoneCode(zoneForRegion);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (count === 0) {
      setError("Your bag is empty — add a piece from the collection first.");
      return;
    }
    if (!form.fullName.trim() || !form.email.includes("@") || form.phone.replace(/\D/g, "").length < 9) {
      setError("Please complete your name, a valid email and a reachable phone number.");
      return;
    }
    if (!isPickup && (!form.address.trim() || !form.city.trim() || !form.landmark.trim())) {
      setError(
        "Nationwide delivery needs a street/area, city and your GhanaPostGPS or nearest landmark.",
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ slug: i.slug, size: i.size, qty: i.qty })),
          fulfillment: isPickup ? "pickup" : "delivery",
          zoneCode: isPickup ? "pickup" : deliveryZone?.code ?? "accra",
          currency,
          sandbox,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      clearCart();
      if (data.mode === "live" && data.authUrl) {
        window.location.href = data.authUrl;
        return;
      }
      router.push(`/order/${data.reference}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment could not start.");
      setBusy(false);
    }
  };

  if (count === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
        <span className="rounded-full border border-obsidian/12 p-5 text-obsidian/35">
          <ShoppingBag size={30} strokeWidth={1.3} />
        </span>
        <h1 className="mt-7 font-display text-4xl font-light">Nothing to check out.</h1>
        <p className="mt-3 text-[13.5px] text-obsidian/55">
          Your bag is empty. Pick a size from the fifteen-piece edit and it&rsquo;ll
          land right here.
        </p>
        <Link
          href="/#collection"
          className="mt-8 rounded-full bg-obsidian px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-ivory uppercase"
        >
          Back to the edit
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-ivory pb-24">
      <div className="border-b border-obsidian/10 bg-ivory-deep/45">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-5 sm:px-8">
          <Link
            href="/#collection"
            className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-obsidian/55 uppercase hover:text-obsidian"
          >
            <ArrowLeft size={13} /> Continue shopping
          </Link>
          <p className="hidden items-center gap-2 text-[10px] font-bold tracking-[0.18em] uppercase sm:flex">
            <Lock size={12} className="text-gold-deep" /> Secure guest checkout
          </p>
          <CurrencyToggle />
        </div>
      </div>

      <form
        onSubmit={submit}
        className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-10 sm:px-8 lg:grid-cols-[1.25fr_0.75fr]"
      >
        {/* ---------------- LEFT: details ---------------- */}
        <div className="space-y-10">
          <div>
            <p className="eyebrow text-gold-deep">Checkout</p>
            <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.95] font-light">
              Almost <span className="italic text-gold-deep">yours.</span>
            </h1>
            <p className="mt-3 text-[13.5px] text-obsidian/55">
              No account needed. We&rsquo;ll send your order receipt by email and a
              dispatch photo on WhatsApp.
            </p>
          </div>

          {/* 1 — contact */}
          <Step n="01" title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={form.fullName} onChange={(v) => set("fullName", v)} required placeholder="Akosua Mensah" />
              <Field label="Email" type="email" value={form.email} onChange={(v) => set("email", v)} required placeholder="you@email.com" />
              <Field label="Phone (MoMo number)" value={form.phone} onChange={(v) => set("phone", v)} required placeholder="053 859 4808" />
              <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-obsidian/15 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={form.saveAccount}
                  onChange={(e) => set("saveAccount", e.target.checked)}
                  className="h-4 w-4 accent-[#C5A059]"
                />
                <span className="text-[12px] text-obsidian/70">
                  Create my account for faster reorders
                </span>
              </label>
            </div>
          </Step>

          {/* 2 — fulfilment */}
          <Step n="02" title="Delivery or pickup">
            <div className="grid gap-3 sm:grid-cols-2">
              <FulfillCard
                active={!isPickup}
                onClick={() => setZoneCode(deliveryZone?.code === "regions" ? "regions" : "accra")}
                Icon={Truck}
                title="Nationwide delivery"
                sub={`Weight-based · ${money(deliveryZone?.baseFeePesewas ?? 4500)} base fee`}
              />
              <FulfillCard
                active={isPickup}
                onClick={() => setZoneCode("pickup")}
                Icon={Store}
                title="In-store pickup"
                sub={`${SITE.addressLine} · ₵0`}
              />
            </div>

            {!isPickup && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <label className="block">
                  <LabelText>Region</LabelText>
                  <select
                    value={form.region}
                    onChange={(e) => onRegion(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-obsidian/18 bg-ivory px-3.5 py-3 text-[13px] outline-none focus:border-obsidian"
                  >
                    {GHANA_REGIONS.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
                <Field label="City / Town" value={form.city} onChange={(v) => set("city", v)} required placeholder="East Legon" />
                <Field
                  label="Street / Area"
                  value={form.address}
                  onChange={(v) => set("address", v)}
                  required
                  placeholder="12 Boundary Rd, near the filling station"
                  className="sm:col-span-2"
                />
                <Field
                  label="GhanaPostGPS / Nearest landmark"
                  value={form.landmark}
                  onChange={(v) => set("landmark", v)}
                  required
                  placeholder="e.g. GT1-207-0543 or Kejetia Blue Gate"
                  className="sm:col-span-2"
                  icon={<MapPin size={14} className="text-gold-deep" />}
                  hint="Courier dispatch uses this to find you — be specific."
                />
                <Field
                  label="Order notes (optional)"
                  value={form.notes}
                  onChange={(v) => set("notes", v)}
                  placeholder="Gift wrap, delivery window, alt size…"
                  className="sm:col-span-2"
                />
              </motion.div>
            )}

            {isPickup && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-2 rounded-xl bg-rose/50 px-4 py-3 text-[12.5px] text-obsidian/70"
              >
                <Building2 size={15} className="mt-0.5 shrink-0 text-gold-deep" />
                {SITE.pickupNote}. Bring your order ref{" "}
                <strong className="font-semibold">DG-XXXX</strong> and we&rsquo;ll have
                it bagged at the counter.
              </motion.p>
            )}
          </Step>

          {/* 3 — payment */}
          <Step n="03" title="Payment">
            <div className="grid gap-3 sm:grid-cols-2">
              {NETWORKS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => set("network", n.id)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-400 ${
                    form.network === n.id
                      ? "border-obsidian bg-obsidian text-ivory"
                      : "border-obsidian/15 hover:border-obsidian/45"
                  }`}
                >
                  {n.id === "card" ? (
                    <CreditCard size={17} className="mt-0.5 shrink-0 text-gold" />
                  ) : (
                    <Smartphone size={17} className="mt-0.5 shrink-0 text-gold" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-bold">{n.label}</span>
                    <span
                      className={`block text-[11px] ${
                        form.network === n.id ? "text-ivory/60" : "text-obsidian/50"
                      }`}
                    >
                      {n.hint}
                    </span>
                  </span>
                  {form.network === n.id && (
                    <BadgeCheck size={16} className="ml-auto shrink-0 text-gold" />
                  )}
                </button>
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-obsidian/55">
              <Lock size={13} className="mt-0.5 shrink-0 text-gold-deep" />
              Payments run through Paystack, configured for Ghana Mobile Money with a
              card fallback. Keys are read from{" "}
              <code className="rounded bg-obsidian/6 px-1">NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY</code>.
            </p>

            {/* sandbox toggle */}
            <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gold/40 bg-gold/8 px-4 py-3.5">
              <span>
                <span className="block text-[12px] font-bold">
                  Test mode · pending merchant activation
                </span>
                <span className="block text-[11px] text-obsidian/55">
                  {sandbox
                    ? "Preview the full flow without charging a wallet."
                    : "Live mode — real MoMo prompts will be sent."}
                </span>
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  sandbox ? "bg-gold" : "bg-obsidian/25"
                }`}
              >
                <input
                  type="checkbox"
                  checked={sandbox}
                  onChange={(e) => setSandbox(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-ivory shadow transition-all ${
                    sandbox ? "left-6" : "left-1"
                  }`}
                />
              </span>
            </label>

            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold tracking-[0.14em] uppercase">
              <span
                className={`rounded-full px-2.5 py-1 ${
                  sandbox ? "bg-gold/20 text-gold-deep" : "bg-obsidian text-gold"
                }`}
              >
                {sandbox ? "Sandbox · pending activation" : "Live · Paystack Ghana"}
              </span>
              <span className="text-obsidian/40">
                key {SITE.paystackPublicKey.slice(0, 8)}…
              </span>
            </p>

            {error && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-300/60 bg-red-50 px-4 py-3 text-[12.5px] text-red-800">
                <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}
          </Step>
        </div>

        {/* ---------------- RIGHT: summary ---------------- */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-[1.4rem] border border-obsidian/12 bg-ivory-deep/45 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">Order summary</h2>
              <span className="text-[10px] font-bold tracking-[0.16em] text-obsidian/45 uppercase">
                {count} items
              </span>
            </div>

            <ul className="mt-5 max-h-[280px] space-y-3 overflow-y-auto pr-1">
              {items.map((it) => (
                <li key={`${it.slug}-${it.size}`} className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-16 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">{it.name}</p>
                    <p className="text-[10.5px] text-obsidian/50">
                      Size {it.size} · Qty {it.qty} · {gramsToLabel(it.weightGrams * it.qty)}
                    </p>
                    {!it.isTaxInclusive && (
                      <p className="text-[9.5px] font-semibold text-gold-deep uppercase">
                        VAT separate
                      </p>
                    )}
                  </div>
                  <p className="text-[12.5px] font-bold tabular-nums">
                    {money(it.pricePesewas * it.qty)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-obsidian/12 pt-4 text-[12.5px]">
              <Line label="Subtotal" value={money(totals.subtotalPesewas)} />
              {totals.taxPesewas > 0 ? (
                <Line
                  label={`VAT 5% (${money(totals.taxableBasePesewas)})`}
                  value={money(totals.taxPesewas)}
                />
              ) : null}
              <Line
                label={isPickup ? "In-store pickup" : `Delivery · ${gramsToLabel(totals.totalWeightGrams)}`}
                value={totals.shippingPesewas === 0 ? "Free" : money(totals.shippingPesewas)}
              />
              <div className="flex items-end justify-between border-t border-obsidian/12 pt-3">
                <dt className="text-[10px] font-bold tracking-[0.2em] uppercase">Total</dt>
                <dd className="font-display text-3xl leading-none">
                  {money(totals.totalPesewas)}
                </dd>
              </div>
              {currency === "USD" && (
                <p className="text-right text-[10px] text-obsidian/45">
                  Charged in GHS at ₵{rate.toFixed(2)}/$
                </p>
              )}
            </dl>

            <p className="mt-4 flex items-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-center text-[9.5px] font-bold tracking-[0.14em] text-gold uppercase">
              <Clock3 size={12} /> {SITE.processingNotice}
            </p>

            <button
              type="submit"
              disabled={busy}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-obsidian px-6 py-4 text-[11px] font-bold tracking-[0.22em] text-ivory uppercase transition-all duration-500 hover:bg-gold hover:text-obsidian disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Starting payment…
                </>
              ) : (
                <>
                  <Check size={15} /> Pay {money(totals.totalPesewas)}
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[10px] leading-relaxed text-obsidian/45">
              By paying you agree to our exchange &amp; care policy. Questions?{" "}
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-gold-deep underline underline-offset-2"
              >
                WhatsApp {SITE.phoneShort}
              </a>
            </p>
          </div>

          <ul className="mt-4 space-y-2 text-[11px] text-obsidian/50">
            <li className="flex items-center gap-2">
              <BadgeCheck size={13} className="text-gold-deep" /> Guest checkout — no password
              required
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck size={13} className="text-gold-deep" /> Zone rates:{" "}
              {zones
                .filter((z) => z.code !== "pickup")
                .map((z) => `${z.label.split(" ")[0]} ${money(z.baseFeePesewas)}`)
                .join(" · ")}
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck size={13} className="text-gold-deep" /> Free delivery above{" "}
              {money(deliveryZone?.freeOverPesewas ?? 90000)} in Greater Accra
            </li>
          </ul>
        </aside>
      </form>
    </div>
  );
}

/* ------------------------------------------------ pieces */

function Step({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[1.4rem] border border-obsidian/12 bg-ivory p-5 sm:p-7"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="font-display text-2xl text-gold">{n}</span>
        <h2 className="text-[11px] font-bold tracking-[0.22em] uppercase">{title}</h2>
        <span className="h-px flex-1 bg-obsidian/10" />
      </div>
      {children}
    </motion.section>
  );
}

const LabelText = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9.5px] font-bold tracking-[0.18em] text-obsidian/50 uppercase">
    {children}
  </span>
);

function Field({
  label,
  value,
  onChange,
  required,
  placeholder,
  type = "text",
  className = "",
  icon,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  type?: string;
  className?: string;
  icon?: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <LabelText>
        {label} {required ? "*" : ""}
      </LabelText>
      <span className="relative mt-1.5 block">
        <input
          type={type}
          value={value}
          required={required}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border border-obsidian/18 bg-ivory py-3 pr-3.5 text-[13px] outline-none transition-colors placeholder:text-obsidian/30 focus:border-obsidian ${
            icon ? "pl-9" : "pl-3.5"
          }`}
        />
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</span>}
      </span>
      {hint && <span className="mt-1 block text-[10.5px] text-obsidian/45">{hint}</span>}
    </label>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-obsidian/55">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function FulfillCard({
  active,
  onClick,
  Icon,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  Icon: typeof Truck;
  title: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-400 ${
        active
          ? "border-obsidian bg-obsidian text-ivory"
          : "border-obsidian/15 hover:border-obsidian/45"
      }`}
    >
      <Icon size={17} className="mt-0.5 shrink-0 text-gold" />
      <span>
        <span className="block text-[12.5px] font-bold">{title}</span>
        <span
          className={`block text-[11px] ${active ? "text-ivory/60" : "text-obsidian/50"}`}
        >
          {sub}
        </span>
      </span>
      {active && <BadgeCheck size={16} className="ml-auto shrink-0 text-gold" />}
    </button>
  );
}
