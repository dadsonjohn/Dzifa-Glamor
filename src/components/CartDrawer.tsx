"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock3,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CurrencyToggle from "@/components/CurrencyToggle";
import { Magnetic } from "@/components/brand";
import { useStore } from "@/components/providers";
import { gramsToLabel } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import { useMoney } from "@/lib/useMoney";

export default function CartDrawer() {
  const {
    cartOpen,
    closeCart,
    items,
    setQty,
    removeItem,
    totals,
    zones,
    zone,
    zoneCode,
    setZoneCode,
    hydrated,
  } = useStore();
  const money = useMoney();
  const router = useRouter();

  const count = hydrated ? totals.itemCount : 0;
  const pickup = zoneCode === "pickup";
  const zoneLabel = zone?.label ?? "Greater Accra";
  const threshold = zone?.freeOverPesewas ?? 0;
  const remaining = Math.max(0, threshold - totals.subtotalPesewas);
  const progress = threshold
    ? Math.min(100, (totals.subtotalPesewas / threshold) * 100)
    : 100;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            key="scrim"
            aria-label="Close bag"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[80] bg-obsidian/45 backdrop-blur-[3px]"
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36, mass: 0.9 }}
            className="fixed top-0 right-0 z-[85] flex h-full w-full max-w-[440px] flex-col bg-ivory shadow-[-30px_0_70px_-40px_rgba(20,20,20,0.6)]"
          >
            {/* head */}
            <header className="flex items-center justify-between border-b border-obsidian/10 px-5 py-4">
              <div>
                <p className="eyebrow text-gold-deep">Dzifa&rsquo;s Glamour</p>
                <h2 className="mt-1 font-display text-2xl leading-none">
                  Your Bag{" "}
                  <span className="text-obsidian/40">({count})</span>
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <CurrencyToggle />
                <button
                  onClick={closeCart}
                  aria-label="Close bag"
                  className="rounded-full border border-obsidian/15 p-2 transition-colors hover:border-obsidian hover:bg-obsidian hover:text-ivory"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            {/* free shipping meter */}
            {count > 0 && (
              <div className="border-b border-obsidian/10 bg-ivory-deep/60 px-5 py-3">
                <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.14em] uppercase">
                  <span className="flex items-center gap-1.5 text-obsidian/70">
                    {pickup ? <Store size={12} /> : <Truck size={12} />}
                    {pickup ? "In-store pickup · ₵0" : zoneLabel}
                  </span>
                  <span className="text-gold-deep">
                    {pickup
                      ? "Ready in 2–3 days"
                      : totals.freeShipping
                        ? "Free delivery"
                        : `${money(remaining)} to free delivery`}
                  </span>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-obsidian/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-gold-light to-gold"
                    initial={false}
                    animate={{ width: `${pickup ? 100 : progress}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            )}

            {/* items */}
            <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">
              {count === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="rounded-full border border-obsidian/12 p-4 text-obsidian/40">
                    <ShoppingBag size={26} strokeWidth={1.4} />
                  </span>
                  <p className="mt-5 font-display text-2xl">Your bag is bare.</p>
                  <p className="mt-2 max-w-[240px] text-[12.5px] text-obsidian/50">
                    Add a size from the collection — every piece ships with a
                    styling note.
                  </p>
                  <button
                    onClick={closeCart}
                    className="mt-6 rounded-full bg-obsidian px-6 py-3 text-[10px] font-bold tracking-[0.2em] text-ivory uppercase"
                  >
                    Browse the edit
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  <AnimatePresence initial={false}>
                    {items.map((it) => (
                      <motion.li
                        key={`${it.slug}-${it.size}`}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="flex gap-3.5 overflow-hidden"
                      >
                        <Link
                          href={`/product/${it.slug}`}
                          onClick={closeCart}
                          className="shrink-0 overflow-hidden rounded-xl bg-ivory-deep"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={it.image}
                            alt={it.name}
                            className="h-24 w-[72px] object-cover transition-transform duration-700 hover:scale-105"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold">
                                {it.name}
                              </p>
                              <p className="mt-0.5 text-[10.5px] tracking-[0.12em] text-obsidian/45 uppercase">
                                Size {it.size} · {gramsToLabel(it.weightGrams)}
                              </p>
                              {!it.isTaxInclusive && (
                                <p className="mt-0.5 text-[9.5px] font-semibold tracking-wide text-gold-deep uppercase">
                                  VAT added at checkout
                                </p>
                              )}
                            </div>
                            <p className="shrink-0 text-[13px] font-bold">
                              {money(it.pricePesewas * it.qty)}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-full border border-obsidian/15">
                              <button
                                onClick={() => setQty(it.slug, it.size, it.qty - 1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 transition-colors hover:text-gold-deep disabled:opacity-30"
                                disabled={it.qty <= 1}
                              >
                                <Minus size={13} />
                              </button>
                              <span className="w-6 text-center text-[12px] font-bold tabular-nums">
                                {it.qty}
                              </span>
                              <button
                                onClick={() => setQty(it.slug, it.size, it.qty + 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 transition-colors hover:text-gold-deep"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <button
                              onClick={() => removeItem(it.slug, it.size)}
                              className="flex items-center gap-1 text-[10px] tracking-[0.12em] text-obsidian/40 uppercase transition-colors hover:text-obsidian"
                            >
                              <Trash2 size={12} /> Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* summary */}
            {count > 0 && (
              <footer className="border-t border-obsidian/10 bg-ivory px-5 pt-4 pb-5">
                <div className="flex items-center gap-2">
                  {[
                    { code: "pickup", label: "Pickup ₵0", Icon: Store },
                    { code: "accra", label: "Accra", Icon: Truck },
                    { code: "regions", label: "Nationwide", Icon: Truck },
                  ].map(({ code, label, Icon }) => (
                    <button
                      key={code}
                      onClick={() => setZoneCode(code)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-[9.5px] font-bold tracking-[0.12em] uppercase transition-all duration-400 ${
                        zoneCode === code
                          ? "border-obsidian bg-obsidian text-ivory"
                          : "border-obsidian/15 text-obsidian/55 hover:border-obsidian/45"
                      }`}
                    >
                      <Icon size={11} /> {label}
                    </button>
                  ))}
                </div>

                <dl className="mt-4 space-y-1.5 text-[12.5px]">
                  <Row label="Subtotal" value={money(totals.subtotalPesewas)} />
                  {totals.taxPesewas > 0 && (
                    <Row
                      label={`VAT (5%) on ${money(totals.taxableBasePesewas)}`}
                      value={money(totals.taxPesewas)}
                    />
                  )}
                  <Row
                    label={`Delivery · ${gramsToLabel(totals.totalWeightGrams)}`}
                    value={
                      totals.shippingPesewas === 0
                        ? "Free"
                        : money(totals.shippingPesewas)
                    }
                  />
                  <div className="flex items-end justify-between border-t border-obsidian/10 pt-2.5">
                    <dt className="text-[10px] font-bold tracking-[0.2em] uppercase">
                      Total
                    </dt>
                    <dd className="font-display text-2xl leading-none">
                      {money(totals.totalPesewas)}
                    </dd>
                  </div>
                </dl>

                <Magnetic className="mt-4 block">
                  <button
                    onClick={() => {
                      closeCart();
                      router.push("/checkout");
                    }}
                    className="group/cta flex w-full items-center justify-center gap-2 rounded-full bg-obsidian px-6 py-4 text-[11px] font-bold tracking-[0.22em] text-ivory uppercase transition-all duration-500 hover:bg-gold hover:text-obsidian"
                  >
                    Secure checkout
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-500 group-hover/cta:translate-x-1"
                    />
                  </button>
                </Magnetic>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[9.5px] font-semibold tracking-[0.14em] text-obsidian/45 uppercase">
                  <Clock3 size={11} className="text-gold-deep" />
                  {SITE.processingNotice}
                </p>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-obsidian/55">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
