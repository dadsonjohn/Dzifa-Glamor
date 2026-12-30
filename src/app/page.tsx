import Collection from "@/components/Collection";
import { ClosingCta, EditorialStrip, FulfillmentSection } from "@/components/Sections";
import Hero from "@/components/Hero";
import { getProducts, getZones } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, zones] = await Promise.all([getProducts(), getZones()]);

  return (
    <>
      <Hero featuredCount={products.length} />
      <Collection products={products} />
      <EditorialStrip />
      <FulfillmentSection zones={zones} />
      <ClosingCta />
    </>
  );
}
