import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PDP from "@/components/PDP";
import { getProduct, getProducts } from "@/lib/catalog";
import { SITE } from "@/lib/site";
import { formatMoney } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Piece not found" };
  return {
    title: `${product.name} — ${formatMoney(product.pricePesewas, "GHS")}`,
    description: `${product.blurb} ${product.fabric}`,
    openGraph: { images: [product.imagePrimary] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, all] = await Promise.all([getProduct(slug), getProducts()]);
  if (!product) notFound();

  const related = [
    ...all.filter((p) => p.slug !== slug && p.category === product.category),
    ...all.filter((p) => p.slug !== slug && p.category !== product.category),
  ].slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.blurb,
            image: [product.imagePrimary, product.imageSecondary],
            brand: { "@type": "Brand", name: SITE.name },
            offers: {
              "@type": "Offer",
              priceCurrency: "GHS",
              price: (product.pricePesewas / 100).toFixed(2),
              availability:
                Object.values(product.stockBySize ?? {}).some((v) => (v ?? 0) > 0)
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
            },
          }),
        }}
      />
      <PDP product={product} related={related} />
    </>
  );
}
