"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, type Product } from "@/lib/media";

type Sort = "featured" | "low" | "high" | "new";

const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "low", label: "Price ↑" },
  { id: "high", label: "Price ↓" },
  { id: "new", label: "New in" },
];

export default function Collection({ products }: { products: Product[] }) {
  const [cat, setCat] = useState<string>("All");
  const [sort, setSort] = useState<Sort>("featured");

  const list = useMemo(() => {
    const filtered =
      cat === "All" ? products : products.filter((p) => p.category === cat);
    const sorted = [...filtered];
    if (sort === "low") sorted.sort((a, b) => a.pricePesewas - b.pricePesewas);
    if (sort === "high") sorted.sort((a, b) => b.pricePesewas - a.pricePesewas);
    if (sort === "new") sorted.sort((a, b) => b.id - a.id);
    if (sort === "featured")
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    return sorted;
  }, [products, cat, sort]);

  return (
    <section id="collection" className="relative scroll-mt-24 bg-ivory py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        {/* header */}
        <div className="flex flex-col gap-8 border-b border-obsidian/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-3 text-gold-deep">
              <span className="h-px w-8 bg-gold/60" /> The Signature Edit
            </p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(2.4rem,6vw,4.4rem)] leading-[0.95] font-light">
              Fifteen pieces,
              <span className="italic text-gold-deep"> cut to be worn</span> on repeat.
            </h2>
            <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-obsidian/55">
              Hover any look for the second angle, tap a size pill from S to XX
              to add instantly, and switch between ₵ Cedis and $ USD at any time.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-obsidian/45 uppercase">
              <SlidersHorizontal size={13} /> {list.length} of {products.length} pieces
            </div>
            <div className="no-scrollbar -mx-1 flex max-w-full items-center gap-1.5 overflow-x-auto px-1">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSort(s.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase transition-all duration-400 ${
                    sort === s.id
                      ? "border-obsidian bg-obsidian text-ivory"
                      : "border-obsidian/15 text-obsidian/60 hover:border-obsidian/45"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* category chips */}
        <div className="no-scrollbar sticky top-[61px] z-40 -mx-4 mt-6 overflow-x-auto bg-ivory/85 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
          <LayoutGroup id="cats">
            <div className="flex items-center gap-2">
              {CATEGORIES.map((c) => {
                const active = cat === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={`relative shrink-0 rounded-full px-4 py-2 text-[10.5px] font-bold tracking-[0.16em] uppercase transition-colors duration-400 ${
                      active ? "text-obsidian" : "text-obsidian/50 hover:text-obsidian"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cat-pill"
                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-gold/25 ring-1 ring-gold/60"
                      />
                    )}
                    <span className="relative z-10">{c}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* grid */}
        <LayoutGroup id="grid">
          <motion.div
            layout
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-7"
          >
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductCard product={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {list.length === 0 && (
          <p className="py-16 text-center font-display text-2xl text-obsidian/45">
            Nothing in this category yet — the atelier is tailoring more.
          </p>
        )}
      </div>
    </section>
  );
}
