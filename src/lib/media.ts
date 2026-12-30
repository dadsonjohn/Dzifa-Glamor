import type { StockBySize } from "@/lib/pricing";

/* ------------------------------------------------------------ *
   Client-safe catalogue constants: imagery + types + taxonomy.
   (Nothing here touches the database.)
   ------------------------------------------------------------ */

export const px = (id: number, w = 900, h = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const HERO_VIDEO =
  "https://videos.pexels.com/video-files/7626975/7626975-hd_1080_1920_25fps.mp4";
export const HERO_STILL = px(36701535, 1600, 1000);

export interface Product {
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
  weightKg: number;
  isTaxInclusive: boolean;
  imagePrimary: string;
  imageSecondary: string;
  stockBySize: StockBySize;
  badges: string[];
  featured: boolean;
  active: boolean;
}

export const CATEGORIES = [
  "All",
  "Dresses",
  "Ready-to-Wear",
  "Sets & Kaftans",
  "Outerwear",
  "Bags",
  "Jewellery",
] as const;

export const stockLeft = (p: Product) =>
  Object.values(p.stockBySize ?? {}).reduce<number>((a, b) => a + (b ?? 0), 0);
