import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, settings, shippingZones } from "@/db/schema";
import { DEFAULT_ZONES, type ShippingZone, type StockBySize } from "@/lib/pricing";

/* Client-safe constants live in @/lib/media so UI bundles never import `pg`. */
export { px, HERO_STILL, HERO_VIDEO, CATEGORIES, stockLeft } from "@/lib/media";
export type { Product } from "@/lib/media";

import { px, type Product } from "@/lib/media";

type Seed = Omit<Product, "id" | "weightKg">;

const px2 = (id: number) => px(id, 1000, 1320);

/* ------------------------------------------------------------ *
   15 SIGNATURE LAUNCH PIECES
   ------------------------------------------------------------ */
export const CATALOG: Seed[] = [
  {
    slug: "ama-silk-slip-dress",
    name: "Ama Silk Slip Dress",
    category: "Dresses",
    collection: "Signature",
    colorway: "Champagne",
    blurb: "Bias-cut charmeuse slip with a cowl neck and adjustable straps.",
    story:
      "Cut on the bias so it moves like liquid, the Ama is the piece our stylists reach for every event season. Hand-finished in our Accra atelier with French seams and a tonal satin lining.",
    fabric: "100% grade-A charmeuse silk, 19 momme · fully lined",
    care: "Dry clean only. Cool iron on reverse, hang in a breathable garment bag.",
    pricePesewas: 125000,
    compareAtPesewas: 145000,
    weightGrams: 600,
    isTaxInclusive: true,
    imagePrimary: px2(19816456),
    imageSecondary: px2(31422865),
    stockBySize: { S: 4, M: 7, L: 5, XL: 2, XXL: 0 },
    badges: ["Bestseller"],
    featured: true,
    active: true,
  },
  {
    slug: "kofi-linen-oversized-shirt",
    name: "Kofi Linen Oversized Shirt",
    category: "Ready-to-Wear",
    collection: "Everyday",
    colorway: "Obsidian",
    blurb: "Boxy heavyweight linen shirt with mother-of-pearl buttons.",
    story:
      "Our unisex shirting built for 32° afternoons — woven from European flax, garment-washed so it arrives already soft, and cut long enough to knot or layer.",
    fabric: "100% garment-washed European flax linen, 185 gsm",
    care: "Machine wash cold on gentle. Line dry in shade; warm iron while damp.",
    pricePesewas: 42000,
    compareAtPesewas: null,
    weightGrams: 500,
    isTaxInclusive: true,
    imagePrimary: px2(16250630),
    imageSecondary: px2(9211608),
    stockBySize: { S: 6, M: 8, L: 6, XL: 4, XXL: 3 },
    badges: [],
    featured: false,
    active: true,
  },
  {
    slug: "nyameyaa-ankara-two-piece",
    name: "Nyameyaa Ankara Two-Piece",
    category: "Sets & Kaftans",
    collection: "Ankara Couture",
    colorway: "Sunset Wax",
    blurb: "Wax-print cropped top with a high-waisted wrap skirt.",
    story:
      "Wax-printed in Ghana, cut for curve. The Nyameyaa pair is pre-washed twice so the colour stays saturated wash after wash — styled here with a matching head tie.",
    fabric: "100% cotton Dutch wax print, double-lined skirt",
    care: "Hand wash cold separately for first wash. Dry in shade, cool iron.",
    pricePesewas: 78000,
    compareAtPesewas: 92000,
    weightGrams: 900,
    isTaxInclusive: true,
    imagePrimary: px2(20419138),
    imageSecondary: px2(34249461),
    stockBySize: { S: 3, M: 5, L: 4, XL: 0, XXL: 2 },
    badges: ["Limited Drop"],
    featured: true,
    active: true,
  },
  {
    slug: "adom-satin-kaftan",
    name: "Adom Satin Kaftan",
    category: "Sets & Kaftans",
    collection: "Ankara Couture",
    colorway: "Rose Nude",
    blurb: "Floor-skimming kaftan with tonal gold cuff embroidery.",
    story:
      "A celebration piece. Adom drapes without clinging, with hand-embroidered cuffs that catch light as you move — our most requested wedding-guest silhouette.",
    fabric: "Heavy satin crepe, 100% polyester · hand-embroidered cuffs",
    care: "Dry clean recommended. Steam on low; do not press embroidery directly.",
    pricePesewas: 95000,
    compareAtPesewas: null,
    weightGrams: 850,
    isTaxInclusive: true,
    imagePrimary: px2(30088728),
    imageSecondary: px2(37616472),
    stockBySize: { S: 5, M: 6, L: 3, XL: 3, XXL: 1 },
    badges: [],
    featured: false,
    active: true,
  },
  {
    slug: "akosua-tailored-blazer",
    name: "Akosua Tailored Blazer",
    category: "Outerwear",
    collection: "Boardroom",
    colorway: "Espresso",
    blurb: "Double-breasted, lightly padded shoulder, fully canvassed.",
    story:
      "Imported suiting cloth, tailored in Accra. Priced tax-exclusive — VAT is calculated transparently at checkout so corporates can claim it back.",
    fabric: "Imported wool-blend suiting · Bemberg lining",
    care: "Dry clean only. Steam to refresh; store on a broad-shouldered hanger.",
    pricePesewas: 89000,
    compareAtPesewas: null,
    weightGrams: 1200,
    isTaxInclusive: false,
    imagePrimary: px2(33401555),
    imageSecondary: px2(16564574),
    stockBySize: { S: 2, M: 4, L: 5, XL: 2, XXL: 0 },
    badges: ["VAT Separate"],
    featured: false,
    active: true,
  },
  {
    slug: "esi-pleated-midi-skirt",
    name: "Esi Pleated Midi Skirt",
    category: "Ready-to-Wear",
    collection: "Signature",
    colorway: "Verdant",
    blurb: "Knife-pleated midi with an invisible zip and satin waistband.",
    story:
      "Heat-set pleats that survive Ghana humidity. Wear it with the Kofi linen shirt tucked, or alone with gold.",
    fabric: "Recycled poly georgette, heat-set knife pleats",
    care: "Hand wash cold, hang to dry. Never iron the pleats flat.",
    pricePesewas: 46000,
    compareAtPesewas: 54000,
    weightGrams: 550,
    isTaxInclusive: true,
    imagePrimary: px2(38992119),
    imageSecondary: px(36701535, 1000, 1320),
    stockBySize: { S: 8, M: 9, L: 7, XL: 4, XXL: 2 },
    badges: ["Restocked"],
    featured: false,
    active: true,
  },
  {
    slug: "zaraia-corset-bustier",
    name: "Zaraia Corset Bustier",
    category: "Ready-to-Wear",
    collection: "Night",
    colorway: "Obsidian",
    blurb: "Boned bustier with a court busk front and modest back lace-up.",
    story:
      "Six spiral bones and two flat steels give structure without a bra. Fully lined, dressed here for a night out in Osu.",
    fabric: "Duchess satin shell, cotton twill lining, spiral boning",
    care: "Spot clean or dry clean only. Store flat, laces tied.",
    pricePesewas: 52000,
    compareAtPesewas: null,
    weightGrams: 450,
    isTaxInclusive: true,
    imagePrimary: px2(31568688),
    imageSecondary: px2(11757397),
    stockBySize: { S: 5, M: 3, L: 0, XL: 2, XXL: 1 },
    badges: ["New In"],
    featured: false,
    active: true,
  },
  {
    slug: "naa-knit-co-ord",
    name: "Naa Knit Co-Ord Set",
    category: "Sets & Kaftans",
    collection: "Everyday",
    colorway: "Ivory Cream",
    blurb: "Ribbed crop and long skirt set in breathable viscose blend.",
    story:
      "Airport-to-dinner uniform. Two pieces, one thread, so the set always matches — knit to order in two sizes of stretch recovery.",
    fabric: "70% viscose / 30% nylon rib knit, 14 gg",
    care: "Hand wash cold, dry flat. Do not hang — knit will stretch.",
    pricePesewas: 68000,
    compareAtPesewas: 76000,
    weightGrams: 1100,
    isTaxInclusive: true,
    imagePrimary: px2(32995268),
    imageSecondary: px2(8205499),
    stockBySize: { S: 4, M: 4, L: 6, XL: 5, XXL: 4 },
    badges: [],
    featured: false,
    active: true,
  },
  {
    slug: "abena-ankara-wrap-gown",
    name: "Abena Ankara Wrap Gown",
    category: "Dresses",
    collection: "Ankara Couture",
    colorway: "Marigold",
    blurb: "True-wrap gown with a shoulder tie and side vent.",
    story:
      "Our most photographed gown — the wrap is secured with an inner tie so it never gapes, and the vent is cut high enough to walk in.",
    fabric: "Cotton wax print with cotton voile underlayer",
    care: "Hand wash cold separately. Dry in shade, iron on reverse.",
    pricePesewas: 108000,
    compareAtPesewas: null,
    weightGrams: 1000,
    isTaxInclusive: true,
    imagePrimary: px2(41268357),
    imageSecondary: px2(37439166),
    stockBySize: { S: 3, M: 6, L: 4, XL: 3, XXL: 2 },
    badges: ["Editor's Pick"],
    featured: true,
    active: true,
  },
  {
    slug: "tema-cropped-denim-jacket",
    name: "Tema Cropped Denim Jacket",
    category: "Outerwear",
    collection: "Everyday",
    colorway: "Washed Indigo",
    blurb: "Cropped trucker jacket in rigid 12 oz denim.",
    story:
      "Rigid denim that moulds to you. Slightly boxy shoulders, cropped to sit on the waist — the layer that fixes every outfit.",
    fabric: "100% cotton 12 oz rigid denim, antique brass hardware",
    care: "Machine wash cold inside out. Line dry; iron if needed.",
    pricePesewas: 59000,
    compareAtPesewas: null,
    weightGrams: 1300,
    isTaxInclusive: true,
    imagePrimary: px2(9788222),
    imageSecondary: px2(3321543),
    stockBySize: { S: 2, M: 5, L: 5, XL: 3, XXL: 2 },
    badges: [],
    featured: false,
    active: true,
  },
  {
    slug: "dzitso-beaded-clutch",
    name: "Dzitso Beaded Clutch",
    category: "Bags",
    collection: "Accessories",
    colorway: "Gold Leaf",
    blurb: "Hand-strung glass-bead clutch with a detachable chain.",
    story:
      "Six thousand glass beads, strung by hand over four days in Accra. Fits a phone, cardholder and lipstick — nothing else, by design.",
    fabric: "Glass seed beads on brass frame · detachable gold chain",
    care: "Wipe with a dry cloth. Store flat in the dust pouch provided.",
    pricePesewas: 38000,
    compareAtPesewas: null,
    weightGrams: 700,
    isTaxInclusive: true,
    imagePrimary: px2(34965306),
    imageSecondary: px2(20380733),
    stockBySize: { S: 6, M: 4, L: 0, XL: 0, XXL: 0 },
    badges: ["Handmade"],
    featured: false,
    active: true,
  },
  {
    slug: "ahyeu-gold-hoop-set",
    name: "Ahyeu Gold Hoop Set",
    category: "Jewellery",
    collection: "Accessories",
    colorway: "18k Gold",
    blurb: "Three-piece hoop set in 18k gold vermeil on sterling.",
    story:
      "A stackable trio — 15 mm, 25 mm and a huggie — in true gold vermeil so it survives sweat, harmattan and sea air.",
    fabric: "18k gold vermeil over 925 sterling silver",
    care: "Avoid perfume and chlorine. Polish with the included cloth.",
    pricePesewas: 24000,
    compareAtPesewas: 28000,
    weightGrams: 120,
    isTaxInclusive: true,
    imagePrimary: px2(28716774),
    imageSecondary: px2(30541187),
    stockBySize: { S: 12, M: 10, L: 8, XL: 0, XXL: 0 },
    badges: ["Bestseller"],
    featured: false,
    active: true,
  },
  {
    slug: "mansa-chain-shoulder-bag",
    name: "Mansa Chain Shoulder Bag",
    category: "Bags",
    collection: "Accessories",
    colorway: "Cognac",
    blurb: "Structured top-handle bag with brushed gold chain strap.",
    story:
      "Full-grain Ethiopian leather, saddle-stitched edges and a magnetic flap that closes with an audible click.",
    fabric: "Full-grain Ethiopian leather · brushed gold hardware",
    care: "Condition every 3 months. Keep away from direct sunlight.",
    pricePesewas: 72000,
    compareAtPesewas: 85000,
    weightGrams: 1500,
    isTaxInclusive: false,
    imagePrimary: px2(37384060),
    imageSecondary: px2(6617903),
    stockBySize: { S: 3, M: 5, L: 2, XL: 0, XXL: 0 },
    badges: ["VAT Separate"],
    featured: true,
    active: true,
  },
  {
    slug: "kweku-signet-ring-set",
    name: "Kweku Signet Ring Set",
    category: "Jewellery",
    collection: "Accessories",
    colorway: "Champagne Gold",
    blurb: "Two signet rings — one pavé-set, one blank for engraving.",
    story:
      "Cast in brass, plated in 18k gold and sealed with a protective coating. The blank can be engraved in-store at no charge.",
    fabric: "Brass with 18k gold plating · cubic zirconia pavé",
    care: "Remove before washing hands. Re-plating available in-store.",
    pricePesewas: 31000,
    compareAtPesewas: null,
    weightGrams: 90,
    isTaxInclusive: true,
    imagePrimary: px2(30541170),
    imageSecondary: px2(30541184),
    stockBySize: { S: 9, M: 7, L: 5, XL: 3, XXL: 0 },
    badges: [],
    featured: false,
    active: true,
  },
  {
    slug: "akua-kente-collar-trench",
    name: "Akua Kente-Collar Trench",
    category: "Outerwear",
    collection: "Signature",
    colorway: "Sand",
    blurb: "Storm-flap trench with a removable kente collar facia.",
    story:
      "The finale piece. Water-repellent cotton gabardine with a hand-woven kente collar that detaches for a clean city trench.",
    fabric: "Cotton gabardine, water-repellent finish · authentic kente facia",
    care: "Dry clean only. Remove kente collar before cleaning.",
    pricePesewas: 135000,
    compareAtPesewas: 155000,
    weightGrams: 1600,
    isTaxInclusive: true,
    imagePrimary: px(3765538, 1000, 1320),
    imageSecondary: px(9968539, 1000, 1320),
    stockBySize: { S: 2, M: 3, L: 3, XL: 2, XXL: 1 },
    badges: ["Made to Order"],
    featured: true,
    active: true,
  },
];

/* ------------------------------------------------------------ *
   Row → client-safe Product
   ------------------------------------------------------------ */
function mapProduct(row: {
  id: number;
  slug: string;
  name: string;
  category: string;
  collection: string;
  colorway: string;
  blurb: string;
  story: string;
  fabric: string;
  care: string;
  pricePesewas: number;
  compareAtPesewas: number | null;
  weightGrams: number;
  isTaxInclusive: boolean;
  imagePrimary: string;
  imageSecondary: string;
  stockBySize: unknown;
  badges: unknown;
  featured: boolean;
  active: boolean;
}): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    collection: row.collection,
    colorway: row.colorway,
    blurb: row.blurb,
    story: row.story,
    fabric: row.fabric,
    care: row.care,
    pricePesewas: row.pricePesewas,
    compareAtPesewas: row.compareAtPesewas,
    weightGrams: row.weightGrams,
    weightKg: row.weightGrams / 1000,
    isTaxInclusive: row.isTaxInclusive,
    imagePrimary: row.imagePrimary,
    imageSecondary: row.imageSecondary,
    stockBySize: (row.stockBySize ?? {}) as StockBySize,
    badges: Array.isArray(row.badges) ? (row.badges as string[]) : [],
    featured: row.featured,
    active: row.active,
  };
}

async function seedCatalog() {
  await getDb().insert(products).values(CATALOG).onConflictDoNothing();
}

async function seedZones() {
  await getDb()
    .insert(shippingZones)
    .values(
      DEFAULT_ZONES.map((z, i) => ({
        code: z.code,
        label: z.label,
        baseFeePesewas: z.baseFeePesewas,
        perKgPesewas: z.perKgPesewas,
        freeOverPesewas: z.freeOverPesewas,
        baseWeightGrams: z.baseWeightGrams,
        sortOrder: i,
      })),
    )
    .onConflictDoNothing();
}

/* ------------------------------------------------------------ *
   Reads — resilient: DB first, static catalogue as safety net
   ------------------------------------------------------------ */
export async function getProducts(): Promise<Product[]> {
  // Vercel exposes runtime credentials during `next build`. Do not open a
  // database connection while prerendering; the static catalogue is the
  // build-time fallback and Supabase remains the runtime source of truth.
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return CATALOG.map((s, i) => ({ ...s, id: i + 1, weightKg: s.weightGrams / 1000 }));
  }

  try {
    const rows = await getDb().select().from(products).orderBy(asc(products.id));
    if (rows.length === 0) {
      await seedCatalog();
      const seeded = await getDb().select().from(products).orderBy(asc(products.id));
      return seeded.map(mapProduct);
    }
    return rows.filter((r) => r.active).map(mapProduct);
  } catch {
    return CATALOG.map((s, i) => ({ ...s, id: i + 1, weightKg: s.weightGrams / 1000 }));
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getZones(): Promise<ShippingZone[]> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return DEFAULT_ZONES;
  }

  try {
    const rows = await getDb()
      .select()
      .from(shippingZones)
      .orderBy(asc(shippingZones.sortOrder));
    if (rows.length === 0) {
      await seedZones();
      const seeded = await getDb()
        .select()
        .from(shippingZones)
        .orderBy(asc(shippingZones.sortOrder));
      return seeded.map(toZone);
    }
    return rows.map(toZone);
  } catch {
    return DEFAULT_ZONES;
  }
}

function toZone(r: {
  code: string;
  label: string;
  baseFeePesewas: number;
  perKgPesewas: number;
  freeOverPesewas: number;
  baseWeightGrams: number;
  sortOrder: number;
}): ShippingZone {
  return {
    code: r.code,
    label: r.label,
    baseFeePesewas: r.baseFeePesewas,
    perKgPesewas: r.perKgPesewas,
    freeOverPesewas: r.freeOverPesewas,
    baseWeightGrams: r.baseWeightGrams,
    sortOrder: r.sortOrder,
  };
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return fallback;
  }

  try {
    const [row] = await getDb().select().from(settings).where(eq(settings.key, key));
    return row ? (row.value as T) : fallback;
  } catch {
    return fallback;
  }
}


