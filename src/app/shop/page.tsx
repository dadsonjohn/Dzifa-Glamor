import type { Metadata } from "next";
import Collection from "@/components/Collection";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop all pieces",
  description:
    "All fifteen Dzifa's Glamour signature pieces — sizes S–XX, priced in ₵ Cedis or $ USD.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const [{ cat }, products] = await Promise.all([searchParams, getProducts()]);
  const list = cat && cat !== "All" ? products.filter((p) => p.category === cat) : products;

  return (
    <div className="pt-10">
      <div className="mx-auto max-w-[1400px] px-4 pb-6 sm:px-8">
        <p className="eyebrow flex items-center gap-3 text-gold-deep">
          <span className="h-px w-8 bg-gold/60" /> Shop all
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,5rem)] leading-[0.92] font-light">
          Every piece, <span className="italic text-gold-deep">one grid.</span>
        </h1>
        <p className="mt-4 max-w-lg text-[13.5px] text-obsidian/55">
          {cat && cat !== "All" ? `Filtered to ${cat} · ` : ""}
          {list.length} pieces available across sizes S to XX. Switch currency or add
          a size straight from the grid.
        </p>
      </div>
      <Collection products={list} />
    </div>
  );
}
