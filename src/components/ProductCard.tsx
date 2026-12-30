"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/providers";
import type { Product } from "@/lib/media";
import { SIZES, type Size } from "@/lib/pricing";
import { useMoney } from "@/lib/useMoney";

export default function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const money = useMoney();
  const { addItem, openCart, pushToast, currency } = useStore();
  const [picked, setPicked] = useState<Size | null>(null);

  const total = Object.values(product.stockBySize ?? {}).reduce(
    (a, b) => a + (b ?? 0),
    0,
  );
  const soldOut = total === 0;

  const quickAdd = (size: Size) => {
    const stock = product.stockBySize?.[size] ?? 0;
    if (stock <= 0) return;
    setPicked(size);
    addItem({
      slug: product.slug,
      name: product.name,
      category: product.category,
      size,
      qty: 1,
      pricePesewas: product.pricePesewas,
      image: product.imagePrimary,
      weightGrams: product.weightGrams,
      isTaxInclusive: product.isTaxInclusive,
      stock,
    });
    pushToast({
      title: `${product.name} · Size ${size}`,
      body: "Added to your bag",
      image: product.imagePrimary,
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: Math.min(index * 0.05, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative block overflow-hidden rounded-[1.25rem] bg-ivory-deep"
        aria-label={product.name}
      >
        {/* fixed aspect = zero layout shift */}
        <div className="relative aspect-[3/4] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imagePrimary}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />
          {/* secondary angle reveal */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageSecondary}
            alt={`${product.name} — alternate angle`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/45 via-transparent to-transparent opacity-70" />

          {product.badges.length > 0 && (
            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
              {product.badges.map((b) => (
                <span
                  key={b}
                  className="glass rounded-full px-2.5 py-1 text-[8.5px] font-bold tracking-[0.18em] text-obsidian uppercase"
                >
                  {b}
                </span>
              ))}
            </div>
          )}

          {!product.isTaxInclusive && (
            <span className="absolute top-3 right-3 rounded-full bg-obsidian/70 px-2.5 py-1 text-[8px] font-bold tracking-[0.14em] text-gold uppercase backdrop-blur">
              VAT at checkout
            </span>
          )}

          {soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-ivory/70 backdrop-blur-[2px]">
              <span className="rounded-full border border-obsidian/30 px-4 py-2 text-[10px] font-bold tracking-[0.24em] uppercase">
                Sold out
              </span>
            </div>
          )}

          {/* quick sizes — slide up on hover */}
          <div className="absolute inset-x-2.5 bottom-2.5 translate-y-3 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 max-lg:translate-y-0 max-lg:opacity-100">
            <div className="glass flex items-center justify-between gap-1.5 rounded-full px-2 py-1.5">
              {SIZES.map((s) => {
                const stock = product.stockBySize?.[s] ?? 0;
                const oos = stock <= 0;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={oos}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      quickAdd(s);
                    }}
                    title={oos ? `${s} — out of stock` : `Add size ${s}`}
                    className={`relative h-8 min-w-8 rounded-full px-1.5 text-[10px] font-bold tracking-wide uppercase transition-all duration-300 ${
                      oos
                        ? "cursor-not-allowed text-obsidian/25"
                        : picked === s
                          ? "bg-obsidian text-ivory"
                          : "text-obsidian hover:bg-gold"
                    }`}
                  >
                    {s === "XXL" ? "XX" : s}
                    {oos && (
                      <span className="pointer-events-none absolute inset-x-1 top-1/2 h-px -rotate-[18deg] bg-obsidian/30" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Link>

      <div className="mt-4 flex flex-1 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-[0.22em] text-gold-deep uppercase">
            {product.category}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="mt-1 block truncate font-display text-[20px] leading-tight text-obsidian transition-colors hover:text-gold-deep"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 truncate text-[11.5px] text-obsidian/50">
            {product.colorway} · {product.blurb}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[14px] font-bold tracking-tight text-obsidian">
            {money(product.pricePesewas)}
          </p>
          {product.compareAtPesewas ? (
            <p className="text-[11px] text-obsidian/40 line-through">
              {money(product.compareAtPesewas)}
            </p>
          ) : null}
          <p className="mt-0.5 text-[9px] tracking-[0.14em] text-obsidian/40 uppercase">
            {currency === "USD" ? "≈ USD" : "Incl. VAT"}
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          const size =
            picked ??
            (SIZES.find((s) => (product.stockBySize?.[s] ?? 0) > 0) as Size);
          if (size) quickAdd(size);
          else openCart();
        }}
        disabled={soldOut}
        className="mt-4 flex items-center justify-between rounded-full border border-obsidian/15 px-4 py-2.5 text-[10px] font-bold tracking-[0.2em] uppercase transition-all duration-500 hover:border-obsidian hover:bg-obsidian hover:text-ivory disabled:opacity-40"
      >
        {soldOut ? "Notify me" : picked ? `Add · Size ${picked}` : "Add to bag"}
        <ArrowUpRight
          size={15}
          className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </button>
    </motion.article>
  );
}
