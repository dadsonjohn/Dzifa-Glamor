"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowDownLeft,
  CircleDollarSign,
  Download,
  KeyRound,
  Layers,
  LogOut,
  Lock,
  Package,
  RefreshCw,
  Save,
  Settings2,
  ShieldAlert,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Wordmark } from "@/components/brand";
import { SITE } from "@/lib/site";

type AnyRow = Record<string, unknown>;

export interface AdminData {
  products: AnyRow[];
  orders: AnyRow[];
  zones: AnyRow[];
}

const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
const ghs = (p: number) => `₵${(p / 100).toLocaleString("en-US")}`;

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-[78vh] items-center justify-center bg-obsidian px-4 py-20">
      <motion.form
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          const res = await fetch("/api/admin/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          setBusy(false);
          if (res.ok) window.location.reload();
          else setError((await res.json()).error ?? "Access denied.");
        }}
        className="w-full max-w-md rounded-[1.6rem] border border-gold/25 bg-obsidian-soft/60 p-8 text-ivory backdrop-blur"
      >
        <Wordmark tone="light" />
        <h1 className="mt-8 font-display text-4xl leading-none font-light">
          Owner access
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-ivory/60">
          Single-owner boutique console for {SITE.email}. Manage the fifteen launch
          pieces, S–XX stock, weights, tax flags, shipping zones and incoming orders.
        </p>

        <label className="mt-8 block text-[10px] font-bold tracking-[0.2em] text-ivory/60 uppercase">
          Access key
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-ivory/20 px-3.5 focus-within:border-gold">
          <KeyRound size={15} className="shrink-0 text-gold" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            className="w-full bg-transparent py-3.5 text-[14px] outline-none placeholder:text-ivory/25"
          />
        </div>

        {error && (
          <p className="mt-3 flex items-center gap-2 text-[12px] text-red-300">
            <ShieldAlert size={14} /> {error}
          </p>
        )}

        <button
          disabled={busy}
          className="mt-6 w-full rounded-full bg-gold px-6 py-3.5 text-[11px] font-bold tracking-[0.22em] text-obsidian uppercase transition-colors hover:bg-gold-deep hover:text-ivory disabled:opacity-60"
        >
          {busy ? "Unlocking…" : "Enter console"}
        </button>

        <p className="mt-5 text-[11px] leading-relaxed text-ivory/40">
          Set <code className="text-gold">ADMIN_PASSWORD</code> in the environment for
          production. Until then the demo key is{" "}
          <code className="rounded bg-ivory/10 px-1.5 py-0.5 text-gold">
            dzifa-glamour-2026
          </code>
          .
        </p>

        <a
          href="/download/dzifas-glamour.zip"
          download
          className="mt-6 flex items-center justify-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-[10px] font-bold tracking-[0.18em] text-gold uppercase transition-colors hover:bg-gold hover:text-obsidian"
        >
          <Download size={14} /> Download project source
        </a>
      </motion.form>
    </div>
  );
}

export function AdminDashboard({ initial }: { initial: AdminData }) {
  const [data, setData] = useState<AdminData>(initial);
  const [tab, setTab] = useState<"orders" | "catalog" | "settings">("orders");
  const [syncing, setSyncing] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const revenue = data.orders.reduce(
    (a, o) => a + Number(o.totalPesewas ?? 0),
    0,
  );
  const units = data.orders.reduce(
    (a, o) =>
      a +
      ((o.items as { qty: number }[] | null)?.reduce((s, i) => s + Number(i.qty ?? 0), 0) ??
        0),
    0,
  );
  const lowStock = data.products.filter((p) => {
    const stock = (p.stockBySize ?? {}) as Record<string, number>;
    const total = Object.values(stock).reduce((a, b) => a + Number(b ?? 0), 0);
    return total <= 6;
  });

  const refresh = async () => {
    setSyncing(true);
    const res = await fetch("/api/admin/data");
    if (res.ok) setData((await res.json()) as AdminData);
    setSyncing(false);
    setNote("Synced with the boutique database.");
    setTimeout(() => setNote(null), 2400);
  };

  const mutate = async (kind: string, id: number | string, patch: AnyRow) => {
    const res = await fetch("/api/admin/mutate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, patch }),
    });
    if (!res.ok) {
      setNote(((await res.json()).error as string) ?? "Update failed");
      setTimeout(() => setNote(null), 2600);
      return false;
    }
    setNote("Saved.");
    setTimeout(() => setNote(null), 1800);
    return true;
  };

  return (
    <div className="min-h-[80vh] bg-ivory-deep/40 pb-24">
      {/* top bar */}
      <div className="sticky top-[61px] z-40 border-b border-obsidian/10 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div>
            <p className="eyebrow text-gold-deep">Owner console</p>
            <h1 className="mt-1 font-display text-2xl leading-none">
              Boutique operations
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {note && (
              <span className="rounded-full bg-obsidian px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-gold uppercase">
                {note}
              </span>
            )}
            <button
              onClick={refresh}
              className="flex items-center gap-2 rounded-full border border-obsidian/20 px-4 py-2.5 text-[10px] font-bold tracking-[0.16em] uppercase transition-colors hover:bg-obsidian hover:text-ivory"
            >
              <RefreshCw size={13} className={syncing ? "animate-spin" : ""} /> Sync
            </button>
            <Link
              href="/"
              className="rounded-full border border-obsidian/20 px-4 py-2.5 text-[10px] font-bold tracking-[0.16em] uppercase transition-colors hover:bg-obsidian hover:text-ivory"
            >
              View store
            </Link>
            <button
              onClick={async () => {
                await fetch("/api/admin/auth", { method: "DELETE" });
                window.location.reload();
              }}
              className="flex items-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-[10px] font-bold tracking-[0.16em] text-ivory uppercase transition-colors hover:bg-gold hover:text-obsidian"
            >
              <LogOut size={13} /> Lock
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1400px] gap-1.5 px-4 pb-3 sm:px-8">
          {(
            [
              { id: "orders", label: `Orders (${data.orders.length})`, Icon: ShoppingBag },
              { id: "catalog", label: `Catalog (${data.products.length})`, Icon: Layers },
              { id: "settings", label: "Shipping & currency", Icon: Settings2 },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold tracking-[0.16em] uppercase transition-all ${
                tab === t.id
                  ? "bg-obsidian text-ivory"
                  : "text-obsidian/55 hover:text-obsidian"
              }`}
            >
              <t.Icon size={13} /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-8">
        {/* KPIs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi Icon={CircleDollarSign} label="Booked revenue" value={ghs(revenue)} sub="All orders, GHS" />
          <Kpi Icon={ShoppingBag} label="Orders" value={String(data.orders.length)} sub="Guest checkout" />
          <Kpi Icon={Package} label="Units sold" value={String(units)} sub="Across S–XX" />
          <Kpi Icon={ArrowDownLeft} label="Low stock" value={String(lowStock.length)} sub="≤ 6 pieces left" />
        </div>

        {tab === "orders" && (
          <OrdersTable
            orders={data.orders}
            onStatus={async (id, status) => {
              const ok = await mutate("order", id, { status });
              if (ok)
                setData((d) => ({
                  ...d,
                  orders: d.orders.map((o) =>
                    Number(o.id) === id ? { ...o, status } : o,
                  ),
                }));
            }}
          />
        )}

        {tab === "catalog" && (
          <CatalogTable
            products={data.products}
            onSave={async (id, patch) => {
              const ok = await mutate("product", id, patch);
              if (ok)
                setData((d) => ({
                  ...d,
                  products: d.products.map((p) =>
                    Number(p.id) === id ? { ...p, ...patch } : p,
                  ),
                }));
            }}
          />
        )}

        {tab === "settings" && (
          <SettingsPanel
            zones={data.zones}
            onSave={async (id, patch) => {
              const ok = await mutate("zone", id, patch);
              if (ok)
                setData((d) => ({
                  ...d,
                  zones: d.zones.map((z) =>
                    Number(z.id) === id ? { ...z, ...patch } : z,
                  ),
                }));
            }}
            onRate={async (value) => {
              await mutate("setting", "exchange_rate", { value });
            }}
          />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------- KPI */
function Kpi({
  Icon,
  label,
  value,
  sub,
}: {
  Icon: typeof Truck;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-obsidian/12 bg-ivory p-5">
      <div className="flex items-center justify-between">
        <p className="text-[9.5px] font-bold tracking-[0.2em] text-obsidian/45 uppercase">
          {label}
        </p>
        <Icon size={15} className="text-gold-deep" />
      </div>
      <p className="mt-2.5 font-display text-3xl leading-none">{value}</p>
      <p className="mt-1.5 text-[11px] text-obsidian/45">{sub}</p>
    </div>
  );
}

/* ------------------------------------------------- orders */
function OrdersTable({
  orders,
  onStatus,
}: {
  orders: AnyRow[];
  onStatus: (id: number, status: string) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);

  if (orders.length === 0)
    return (
      <EmptyState
        title="No orders yet"
        body="Once a shopper pays — or previews checkout in test mode — the order lands here instantly."
      />
    );

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-obsidian/12 bg-ivory">
      <div className="hidden grid-cols-[1.1fr_1.4fr_1fr_0.9fr_0.8fr_1fr] gap-3 border-b border-obsidian/10 bg-ivory-deep/50 px-5 py-3 text-[9.5px] font-bold tracking-[0.16em] text-obsidian/50 uppercase lg:grid">
        <span>Reference</span>
        <span>Customer</span>
        <span>Fulfilment</span>
        <span>Total</span>
        <span>Channel</span>
        <span>Status</span>
      </div>
      <div className="divide-y divide-obsidian/8">
        {orders.map((o) => {
          const id = Number(o.id);
          const isOpen = open === id;
          const items = (o.items as { name: string; size: string; qty: number }[] | null) ?? [];
          return (
            <div key={id}>
              <button
                onClick={() => setOpen(isOpen ? null : id)}
                className="grid w-full grid-cols-2 items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-ivory-deep/40 lg:grid-cols-[1.1fr_1.4fr_1fr_0.9fr_0.8fr_1fr]"
              >
                <span className="text-[12px] font-bold">{String(o.reference)}</span>
                <span className="truncate text-[12.5px]">
                  {String(o.fullName)}
                  <span className="block text-[11px] text-obsidian/45">{String(o.phone)}</span>
                </span>
                <span className="text-[11.5px]">
                  {o.fulfillment === "pickup" ? "Pickup" : `Delivery · ${String(o.region)}`}
                </span>
                <span className="text-[12.5px] font-bold">
                  {ghs(Number(o.totalPesewas))}
                </span>
                <span className="text-[11px] uppercase">{String(o.paymentChannel)}</span>
                <span className="flex items-center gap-2">
                  <StatusPill status={String(o.status)} />
                  {o.paymentMode === "sandbox" && (
                    <span className="rounded-full bg-obsidian/6 px-2 py-0.5 text-[8.5px] font-bold tracking-[0.12em] uppercase">
                      Test
                    </span>
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="grid gap-4 border-t border-obsidian/8 bg-ivory-deep/30 px-5 py-4 text-[12px] lg:grid-cols-2">
                  <div className="space-y-1.5">
                    <p className="text-[9.5px] font-bold tracking-[0.18em] text-obsidian/45 uppercase">
                      Ship to
                    </p>
                    <p>{String(o.address || "—")}, {String(o.city)}</p>
                    <p>{String(o.region)}</p>
                    <p className="text-gold-deep">
                      Landmark / GhanaPostGPS: {String(o.landmark || "—")}
                    </p>
                    <p className="text-obsidian/55">{String(o.email)}</p>
                    {String(o.notes) && <p className="italic">Note: {String(o.notes)}</p>}
                    <a
                      href={`https://wa.me/${String(o.phone).replace(/\D/g, "").replace(/^0/, "233")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block rounded-full bg-obsidian px-4 py-2 text-[9.5px] font-bold tracking-[0.16em] text-ivory uppercase"
                    >
                      WhatsApp customer
                    </a>
                  </div>
                  <div>
                    <p className="text-[9.5px] font-bold tracking-[0.18em] text-obsidian/45 uppercase">
                      Items
                    </p>
                    <ul className="mt-2 space-y-1">
                      {items.map((i, k) => (
                        <li key={k} className="flex justify-between">
                          <span>
                            {i.name} · {i.size} × {i.qty}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <label className="mt-4 block text-[9.5px] font-bold tracking-[0.18em] text-obsidian/45 uppercase">
                      Update status
                    </label>
                    <select
                      value={String(o.status)}
                      onChange={(e) => onStatus(id, e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-obsidian/18 bg-ivory px-3 py-2.5 text-[12.5px] outline-none focus:border-obsidian"
                    >
                      {[
                        "awaiting_payment",
                        "processing",
                        "packed",
                        "ready",
                        "shipped",
                        "completed",
                        "cancelled",
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "completed" || status === "shipped"
      ? "bg-gold/20 text-gold-deep"
      : status === "cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-obsidian/8 text-obsidian/70";
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] uppercase ${tone}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

/* ------------------------------------------------- catalog */
function CatalogTable({
  products,
  onSave,
}: {
  products: AnyRow[];
  onSave: (id: number, patch: AnyRow) => void;
}) {
  return (
    <div className="mt-8 space-y-4">
      {products.map((p) => {
        const id = Number(p.id);
        const stock = (p.stockBySize ?? {}) as Record<string, number>;
        const priceCedis = Number(p.pricePesewas ?? 0) / 100;
        const weightKg = Number(p.weightGrams ?? 0) / 1000;

        const save = (patch: AnyRow) => onSave(id, patch);

        return (
          <div
            key={id}
            className="grid gap-5 rounded-2xl border border-obsidian/12 bg-ivory p-4 lg:grid-cols-[auto_1.4fr_1fr_1.4fr]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={String(p.imagePrimary)}
              alt={String(p.name)}
              className="h-24 w-[72px] rounded-xl object-cover"
            />

            <div>
              <p className="text-[9px] font-bold tracking-[0.18em] text-gold-deep uppercase">
                {String(p.category)}
              </p>
              <input
                defaultValue={String(p.name)}
                onBlur={(e) => e.target.value !== String(p.name) && save({ name: e.target.value })}
                className="mt-1 w-full border-b border-transparent bg-transparent font-display text-lg outline-none focus:border-gold"
              />
              <p className="mt-1 text-[11px] text-obsidian/45">
                {String(p.slug)} · {String(p.colorway)}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(Array.isArray(p.badges) ? (p.badges as string[]) : []).map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-obsidian/6 px-2 py-0.5 text-[8.5px] font-bold tracking-[0.12em] uppercase"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Mini label="Price ₵">
                <input
                  type="number"
                  step="1"
                  defaultValue={priceCedis}
                  onBlur={(e) =>
                    save({ pricePesewas: Math.round(Number(e.target.value) * 100) })
                  }
                />
              </Mini>
              <Mini label="Compare ₵">
                <input
                  type="number"
                  step="1"
                  defaultValue={p.compareAtPesewas ? Number(p.compareAtPesewas) / 100 : 0}
                  onBlur={(e) =>
                    save({
                      compareAtPesewas: Number(e.target.value)
                        ? Math.round(Number(e.target.value) * 100)
                        : null,
                    })
                  }
                />
              </Mini>
              <Mini label="Weight kg">
                <input
                  type="number"
                  step="0.05"
                  defaultValue={weightKg}
                  onBlur={(e) =>
                    save({ weightGrams: Math.round(Number(e.target.value) * 1000) })
                  }
                />
              </Mini>
              <Mini label="Collection">
                <input
                  defaultValue={String(p.collection)}
                  onBlur={(e) => save({ collection: e.target.value })}
                />
              </Mini>
            </div>

            <div>
              <p className="text-[9.5px] font-bold tracking-[0.18em] text-obsidian/45 uppercase">
                Stock · S to XX
              </p>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {SIZES.map((s) => (
                  <label key={s} className="block">
                    <span
                      className={`block text-center text-[9.5px] font-bold tracking-wide ${
                        Number(stock[s] ?? 0) === 0 ? "text-red-500" : "text-obsidian/50"
                      }`}
                    >
                      {s === "XXL" ? "XX" : s}
                    </span>
                    <input
                      type="number"
                      min={0}
                      defaultValue={Number(stock[s] ?? 0)}
                      onBlur={(e) =>
                        save({
                          stockBySize: {
                            ...stock,
                            [s]: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className={`mt-1 w-full rounded-lg border bg-ivory px-1 py-2 text-center text-[12.5px] font-bold outline-none focus:border-obsidian ${
                        Number(stock[s] ?? 0) === 0
                          ? "border-red-300 bg-red-50/60"
                          : "border-obsidian/15"
                      }`}
                    />
                  </label>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Toggle
                  on={Boolean(p.isTaxInclusive)}
                  label="VAT inclusive"
                  onClick={() => save({ isTaxInclusive: !p.isTaxInclusive })}
                />
                <Toggle
                  on={Boolean(p.featured)}
                  label="Featured"
                  onClick={() => save({ featured: !p.featured })}
                />
                <Toggle
                  on={Boolean(p.active)}
                  label="Live"
                  onClick={() => save({ active: !p.active })}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const INPUT_CLS =
  "[&_input]:mt-1 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-obsidian/15 [&_input]:bg-ivory [&_input]:px-2.5 [&_input]:py-2 [&_input]:text-[12.5px] [&_input]:font-semibold [&_input]:outline-none [&_input]:transition-colors focus-within:[&_input]:border-obsidian";

function Mini({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className={`block ${INPUT_CLS}`}>
      <span className="text-[9px] font-bold tracking-[0.16em] text-obsidian/45 uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}

function Toggle({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase transition-all ${
        on
          ? "border-gold bg-gold/15 text-gold-deep"
          : "border-obsidian/15 text-obsidian/45"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${on ? "bg-gold" : "bg-obsidian/25"}`}
      />
      {label}
    </button>
  );
}

/* ------------------------------------------------- settings */
function SettingsPanel({
  zones,
  onSave,
  onRate,
}: {
  zones: AnyRow[];
  onSave: (id: number, patch: AnyRow) => void;
  onRate: (value: number) => void;
}) {
  const [rate, setRate] = useState("15.5");

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-obsidian/12 bg-ivory p-6">
        <div className="flex items-center gap-2">
          <Truck size={15} className="text-gold-deep" />
          <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase">
            Weight-based shipping zones
          </h2>
        </div>
        <p className="mt-2 text-[11.5px] text-obsidian/50">
          Fee = base fee (covers the first 2 kg) + per-kg uplift. Free once the
          subtotal clears the threshold.
        </p>

        <div className="mt-5 space-y-4">
          {zones.map((z) => (
            <div key={String(z.code)} className="rounded-xl border border-obsidian/10 p-4">
              <p className="text-[12px] font-bold">{String(z.label)}</p>
              {String(z.code) === "pickup" ? (
                <p className="mt-1 text-[11.5px] text-obsidian/50">
                  Fixed ₵0 · counter pickup at the boutique.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <Mini label="Base ₵">
                    <input
                      type="number"
                      step="5"
                      defaultValue={Number(z.baseFeePesewas) / 100}
                      onBlur={(e) =>
                        onSave(Number(z.id), {
                          baseFeePesewas: Math.round(Number(e.target.value) * 100),
                          perKgPesewas: Number(z.perKgPesewas),
                          freeOverPesewas: Number(z.freeOverPesewas),
                        })
                      }
                    />
                  </Mini>
                  <Mini label="Per kg ₵">
                    <input
                      type="number"
                      step="1"
                      defaultValue={Number(z.perKgPesewas) / 100}
                      onBlur={(e) =>
                        onSave(Number(z.id), {
                          baseFeePesewas: Number(z.baseFeePesewas),
                          perKgPesewas: Math.round(Number(e.target.value) * 100),
                          freeOverPesewas: Number(z.freeOverPesewas),
                        })
                      }
                    />
                  </Mini>
                  <Mini label="Free over ₵">
                    <input
                      type="number"
                      step="50"
                      defaultValue={Number(z.freeOverPesewas) / 100}
                      onBlur={(e) =>
                        onSave(Number(z.id), {
                          baseFeePesewas: Number(z.baseFeePesewas),
                          perKgPesewas: Number(z.perKgPesewas),
                          freeOverPesewas: Math.round(Number(e.target.value) * 100),
                        })
                      }
                    />
                  </Mini>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-obsidian/12 bg-ivory p-6">
          <div className="flex items-center gap-2">
            <Lock size={15} className="text-gold-deep" />
            <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase">
              Currency &amp; tax
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Mini label="GHS per USD">
              <input
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                type="number"
                step="0.1"
              />
            </Mini>
            <div className="flex items-end">
              <button
                onClick={() => onRate(Number(rate))}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-obsidian px-4 py-2.5 text-[10px] font-bold tracking-[0.16em] text-ivory uppercase hover:bg-gold hover:text-obsidian"
              >
                <Save size={13} /> Save rate
              </button>
            </div>
          </div>
          <p className="mt-3 text-[11.5px] text-obsidian/50">
            Ghana VAT is fixed at 5% and only applied to products flagged
            VAT-exclusive. All other prices display VAT-inclusive in ₵ or $.
          </p>
        </div>

        <div className="rounded-2xl border border-gold/35 bg-gold/8 p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert size={15} className="text-gold-deep" />
            <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase">
              Paystack activation
            </h2>
          </div>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-obsidian/65">
            <li>
              Public key{" "}
              <code className="rounded bg-obsidian/6 px-1.5 py-0.5">
                NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY
              </code>{" "}
              — used by the checkout UI.
            </li>
            <li>
              Secret key{" "}
              <code className="rounded bg-obsidian/6 px-1.5 py-0.5">
                PAYSTACK_SECRET_KEY
              </code>{" "}
              — required for live MTN MoMo, Telecel Cash, AirtelTigo Money &amp; card.
            </li>
            <li>
              Until both are set, checkout runs in{" "}
              <strong className="font-semibold">test / pending activation</strong> mode
              so you can preview the entire flow.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-obsidian/20 bg-ivory p-14 text-center">
      <p className="font-display text-3xl font-light">{title}</p>
      <p className="mx-auto mt-3 max-w-md text-[13px] text-obsidian/55">{body}</p>
    </div>
  );
}
