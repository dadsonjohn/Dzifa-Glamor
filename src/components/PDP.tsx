"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Clock3,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import CurrencyToggle from "@/components/CurrencyToggle";
import { ActionButton, Magnetic } from "@/components/brand";
import { useStore } from "@/components/providers";
import type { Product } from "@/lib/media";
import { SIZES, gramsToLabel, type Size } from "@/lib/pricing";
import { SITE, WHATSAPP_PREFILL } from "@/lib/site";
import { useMoney } from "@/lib/useMoney";

const MEASUREMENTS = [
  { size: "S", bust: "32–34", waist: "24–26", hip: "34–36", length: "48" },
  { size: "M", bust: "35–37", waist: "27–29", hip: "37–39", length: "49" },
  { size: "L", bust: "38–40", waist: "30–32", hip: "40–42", length: "50" },
  { size: "XL", bust: "41–43", waist: "33–35", hip: "43–45", length: "51" },
  { size: "XXL", bust: "44–46", waist: "36–38", hip: "46–48", length: "52" },
];

export default function PDP({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const money = useMoney();
  const { addItem, openCart, pushToast, currency } = useStore();
  const [size, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const [shot, setShot] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end end"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], ["-5%", "6%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["4%", "-6%"]);

  const shots = [product.imagePrimary, product.imageSecondary];
  const stock = size ? (product.stockBySize?.[size] ?? 0) : 0;
  const totalStock = Object.values(product.stockBySize ?? {}).reduce(
    (a, b) => a + (b ?? 0),
    0,
  );

  const add = () => {
    if (!size) {
      document.getElementById("size-selector")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      pushToast({ title: "Pick a size first", body: "Choose from S to XX." });
      return;
    }
    addItem({
      slug: product.slug,
      name: product.name,
      category: product.category,
      size,
      qty,
      pricePesewas: product.pricePesewas,
      image: product.imagePrimary,
      weightGrams: product.weightGrams,
      isTaxInclusive: product.isTaxInclusive,
      stock,
    });
    pushToast({
      title: `${product.name} · ${size} × ${qty}`,
      body: "Added to your bag",
      image: product.imagePrimary,
    });
    openCart();
  };

  return (
    <div className="bg-ivory pb-24">
      {/* breadcrumb */}
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 pt-6 sm:px-8">
        <Link
          href="/#collection"
          className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-obsidian/50 uppercase transition-colors hover:text-obsidian"
        >
          <ArrowLeft size={13} /> {product.category}
        </Link>
        <CurrencyToggle />
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-6 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        {/* ---------------- Gallery ---------------- */}
        <div ref={galleryRef} className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <motion.figure
              key={i}
              style={{ y: i === 0 ? y1 : y2 }}
              className={`overflow-hidden rounded-[1.4rem] bg-ivory-deep ${
                i === 1 ? "sm:mt-10" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shots[i]}
                alt={`${product.name} — view ${i + 1}`}
                className="aspect-[3/4] w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.06]"
                onMouseEnter={() => setShot(i)}
              />
            </motion.figure>
          ))}

          <div className="sm:col-span-2">
            <AccordionGroup product={product} />
          </div>
        </div>

        {/* ---------------- Sticky summary ---------------- */}
        <div className="lg:sticky lg:top-24 lg:h-fit">
          <p className="eyebrow flex items-center gap-3 text-gold-deep">
            <span className="h-px w-7 bg-gold/60" />
            {product.collection} · {product.colorway}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] font-light">
            {product.name}
          </h1>

          <div className="mt-5 flex items-end gap-3">
            <p className="font-display text-3xl leading-none">{money(product.pricePesewas)}</p>
            {product.compareAtPesewas ? (
              <p className="pb-1 text-[14px] text-obsidian/40 line-through">
                {money(product.compareAtPesewas)}
              </p>
            ) : null}
            <span className="mb-1 rounded-full bg-obsidian/6 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] uppercase">
              {product.isTaxInclusive ? "VAT inclusive" : "VAT at checkout"}
            </span>
          </div>

          <p className="mt-5 text-[14px] leading-relaxed text-obsidian/65">
            {product.story}
          </p>

          {/* size selector */}
          <div id="size-selector" className="mt-8 scroll-mt-28">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase">
                Select size{" "}
                <span className="ml-1 font-medium tracking-normal text-obsidian/45 normal-case">
                  {size ? `· ${size}` : "· S to XX"}
                </span>
              </p>
              <button
                onClick={() => setGuide(true)}
                className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-obsidian/55 uppercase underline-offset-4 hover:text-gold-deep hover:underline"
              >
                <Ruler size={13} /> Size guide
              </button>
            </div>

            <div className="mt-3 grid grid-cols-5 gap-2">
              {SIZES.map((s) => {
                const left = product.stockBySize?.[s] ?? 0;
                const oos = left <= 0;
                const active = size === s;
                return (
                  <button
                    key={s}
                    onClick={() => !oos && setSize(s)}
                    disabled={oos}
                    className={`relative overflow-hidden rounded-xl border py-3 text-[12px] font-bold tracking-wide uppercase transition-all duration-400 ${
                      oos
                        ? "cursor-not-allowed border-obsidian/10 text-obsidian/25"
                        : active
                          ? "border-obsidian bg-obsidian text-ivory"
                          : "border-obsidian/20 hover:-translate-y-0.5 hover:border-obsidian"
                    }`}
                  >
                    {s === "XXL" ? "XX" : s}
                    {oos && (
                      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px rotate-[-14deg] bg-obsidian/30" />
                    )}
                    {!oos && left <= 2 && (
                      <span className="absolute top-1 right-1.5 text-[7px] font-bold tracking-wide text-gold-deep">
                        {left} left
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-[10.5px] text-obsidian/50">
              <span>
                {totalStock > 0
                  ? `${totalStock} in stock · ships from Accra`
                  : "Made to order in 5–7 days"}
              </span>
              <button
                onClick={() => setGuide(true)}
                className="underline underline-offset-4 hover:text-obsidian"
              >
                Measurements
              </button>
            </div>
          </div>

          {/* qty + add */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full border border-obsidian/20">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease"
                className="p-3.5 transition-colors hover:text-gold-deep"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-[14px] font-bold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(size ? stock || 99 : 99, q + 1))}
                aria-label="Increase"
                className="p-3.5 transition-colors hover:text-gold-deep"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="flex-1">
              <Magnetic className="block">
                <button
                  onClick={add}
                  className="group/add flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-obsidian px-6 py-4 text-[11px] font-bold tracking-[0.22em] text-ivory uppercase transition-all duration-500 hover:bg-gold hover:text-obsidian"
                >
                  <ShoppingBag size={15} />
                  {totalStock === 0 ? "Request restock" : "Add to bag"}
                </button>
              </Magnetic>
            </div>
          </div>

          <a
            href={WHATSAPP_PREFILL(product.name)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-obsidian/20 py-3.5 text-[10.5px] font-bold tracking-[0.18em] uppercase transition-all hover:border-obsidian hover:bg-obsidian hover:text-ivory"
          >
            <MessageCircle size={14} /> Ask about fit &amp; fabric
          </a>

          {/* fulfilment badges */}
          <div className="mt-7 space-y-3 rounded-2xl border border-obsidian/12 bg-ivory-deep/50 p-5">
            <Badge Icon={Clock3} tone>
              {SITE.processingNotice}
            </Badge>
            <Badge Icon={Truck}>
              Nationwide courier from {money(4500)} · {gramsToLabel(product.weightGrams)} shipped weight
            </Badge>
            <Badge Icon={Store}>
              Free in-store pickup · {SITE.pickupNote}
            </Badge>
            <Badge Icon={ShieldCheck}>
              Pay with MTN MoMo, Telecel Cash, AirtelTigo Money or card
            </Badge>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] tracking-[0.14em] text-obsidian/45 uppercase">
            <span>Order ref shown instantly</span>
            <span className="h-1 w-1 rounded-full bg-gold" />
            <span>{currency === "USD" ? "USD converted live at ₵" : "Prices in Ghana Cedis"}</span>
            <span className="h-1 w-1 rounded-full bg-gold" />
            <span>{SITE.socialHandle}</span>
          </div>
        </div>
      </div>

      {/* related */}
      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-[1400px] px-4 sm:px-8">
          <div className="flex items-end justify-between border-b border-obsidian/10 pb-5">
            <h2 className="font-display text-3xl font-light">Styled with</h2>
            <Link
              href="/#collection"
              className="text-[10px] font-bold tracking-[0.18em] text-obsidian/50 uppercase hover:text-obsidian"
            >
              All pieces →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-7">
            {related.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-[65] flex items-center gap-3 border-t border-obsidian/10 bg-ivory/95 px-4 py-3 backdrop-blur-lg lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold">{product.name}</p>
          <p className="text-[11px] text-obsidian/55">
            {money(product.pricePesewas)} {size ? `· ${size}` : "· select size"}
          </p>
        </div>
        <button
          onClick={add}
          className="shrink-0 rounded-full bg-obsidian px-5 py-3 text-[10px] font-bold tracking-[0.18em] text-ivory uppercase"
        >
          Add to bag
        </button>
      </div>

      <SizeGuideModal open={guide} onClose={() => setGuide(false)} name={product.name} />
    </div>
  );
}

/* ------------------------------------------------ helpers */

function Badge({
  Icon,
  children,
  tone,
}: {
  Icon: typeof Truck;
  children: React.ReactNode;
  tone?: boolean;
}) {
  return (
    <p
      className={`flex items-start gap-2.5 text-[11.5px] leading-snug ${
        tone ? "font-semibold text-gold-deep" : "text-obsidian/65"
      }`}
    >
      <Icon size={14} className="mt-0.5 shrink-0 text-gold-deep" />
      {children}
    </p>
  );
}

function AccordionGroup({ product }: { product: Product }) {
  const [open, setOpen] = useState<string | null>("Fabric & Care");
  const items = [
    {
      title: "Fabric & Care",
      body: `${product.fabric}. Care: ${product.care}`,
    },
    {
      title: "Sizing & Fit",
      body: "Model is 5'8\" wearing size S. Our fit runs true to the measurement chart — if you're between sizes on a woven piece, size up. Knit and bias-cut styles are designed to hug; take your usual size. Alterations are complimentary in-store within 7 days.",
    },
    {
      title: "Nationwide Delivery & Pickup",
      body: `${SITE.processingNotice}. Delivery is calculated by parcel weight and destination region — Greater Accra and other regions have separate rates. Choose in-store pickup at ${SITE.addressLine} for ₵0 delivery. Every dispatch is photographed and sent to your WhatsApp before it leaves the boutique.`,
    },
    {
      title: "Tax & Currency",
      body: product.isTaxInclusive
        ? "This price is VAT-inclusive for both ₵ Cedi and $ USD display. Switching currency in the header re-prices the entire store instantly."
        : "This piece is priced VAT-exclusive — Ghana VAT (5%) is added at checkout and itemised on your receipt so corporate buyers can reclaim it.",
    },
  ];

  return (
    <div className="mt-2 divide-y divide-obsidian/10 border-y border-obsidian/10">
      {items.map((it) => {
        const isOpen = open === it.title;
        return (
          <div key={it.title}>
            <button
              onClick={() => setOpen(isOpen ? null : it.title)}
              className="flex w-full items-center justify-between py-4 text-left"
            >
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase">
                {it.title}
              </span>
              <ChevronDown
                size={16}
                className={`shrink-0 transition-transform duration-500 ${
                  isOpen ? "rotate-180 text-gold-deep" : "text-obsidian/45"
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.p
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden text-[13px] leading-relaxed text-obsidian/60"
                >
                  <span className="block pb-5">{it.body}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function SizeGuideModal({
  open,
  onClose,
  name,
}: {
  open: boolean;
  onClose: () => void;
  name: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-obsidian/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-t-[1.5rem] bg-ivory sm:rounded-[1.5rem]"
          >
            <div className="flex items-start justify-between border-b border-obsidian/10 px-6 py-5">
              <div>
                <p className="eyebrow text-gold-deep">Fit chart · inches</p>
                <h3 className="mt-1.5 font-display text-2xl">{name}</h3>
              </div>
              <button onClick={onClose} aria-label="Close size guide" className="p-1">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5">
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="text-[9.5px] tracking-[0.16em] text-obsidian/45 uppercase">
                    <th className="pb-2 text-left">Size</th>
                    <th className="pb-2 text-left">Bust</th>
                    <th className="pb-2 text-left">Waist</th>
                    <th className="pb-2 text-left">Hip</th>
                    <th className="pb-2 text-right">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/8">
                  {MEASUREMENTS.map((m) => (
                    <tr key={m.size}>
                      <td className="py-2.5 font-bold">{m.size === "XXL" ? "XX" : m.size}</td>
                      <td className="py-2.5 text-obsidian/65">{m.bust}</td>
                      <td className="py-2.5 text-obsidian/65">{m.waist}</td>
                      <td className="py-2.5 text-obsidian/65">{m.hip}</td>
                      <td className="py-2.5 text-right text-obsidian/65">{m.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="mt-5 space-y-1.5 text-[11.5px] text-obsidian/55">
                <li className="flex gap-2">
                  <Check size={13} className="mt-0.5 shrink-0 text-gold-deep" />
                  Measure over underwear, keeping the tape snug but not tight.
                </li>
                <li className="flex gap-2">
                  <Check size={13} className="mt-0.5 shrink-0 text-gold-deep" />
                  Between two sizes on a woven style? Take the larger one.
                </li>
                <li className="flex gap-2">
                  <Check size={13} className="mt-0.5 shrink-0 text-gold-deep" />
                  Complimentary in-store alterations within 7 days of pickup.
                </li>
              </ul>

              <div className="mt-6 flex items-center gap-3">
                <ActionButton href={WHATSAPP_PREFILL(name)} target="_blank" variant="solid">
                  <MessageCircle size={14} /> Ask a stylist
                </ActionButton>
                <button
                  onClick={onClose}
                  className="text-[10px] font-bold tracking-[0.18em] text-obsidian/50 uppercase hover:text-obsidian"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
