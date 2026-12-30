/* ============================================================
   DZIFA'S GLAMOUR — pricing, dual-currency, tax & weight-based
   shipping engine. Pure functions, safe on client + server.
   ============================================================ */

export type Currency = "GHS" | "USD";

/** GHS → USD reference rate (1 USD = 15.50 GHS), editable in /admin */
export const DEFAULT_EXCHANGE_RATE = 15.5;
/** Ghana VAT applied only to items flagged tax-exclusive */
export const TAX_RATE = 0.05;

export const CURRENCY_META: Record<
  Currency,
  { symbol: string; label: string; locale: string; flag: string }
> = {
  GHS: { symbol: "₵", label: "Ghana Cedi", locale: "en-GH", flag: "🇬🇭" },
  USD: { symbol: "$", label: "US Dollar", locale: "en-US", flag: "🇺🇸" },
};

export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof SIZES)[number];

export type StockBySize = Partial<Record<Size, number>>;

/* -------------------------------------------------- formatting */

export function convertFromPesewas(
  pesewas: number,
  currency: Currency,
  rate = DEFAULT_EXCHANGE_RATE,
): number {
  const cedis = pesewas / 100;
  return currency === "GHS" ? cedis : cedis / rate;
}

export function formatMoney(
  pesewas: number,
  currency: Currency,
  rate = DEFAULT_EXCHANGE_RATE,
  opts: { hideCents?: boolean } = {},
): string {
  const value = convertFromPesewas(pesewas, currency, rate);
  const symbol = CURRENCY_META[currency].symbol;
  const hideCents =
    opts.hideCents ?? (currency === "GHS" ? Number.isInteger(value) : false);
  const amount = hideCents
    ? Math.round(value).toLocaleString("en-US")
    : value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `${symbol}${amount}`;
}

/* -------------------------------------------------- cart math */

export interface PricingLine {
  slug: string;
  name: string;
  size: Size;
  qty: number;
  unitPricePesewas: number;
  weightGrams: number;
  isTaxInclusive: boolean;
}

export interface Totals {
  subtotalPesewas: number;
  taxPesewas: number;
  shippingPesewas: number;
  totalPesewas: number;
  totalWeightGrams: number;
  itemCount: number;
  taxableBasePesewas: number;
  freeShipping: boolean;
}

export interface ShippingZone {
  code: string;
  label: string;
  baseFeePesewas: number;
  perKgPesewas: number;
  freeOverPesewas: number;
  baseWeightGrams: number;
  sortOrder?: number;
}

/** Nationwide delivery zones — Greater Accra vs. the other 15 regions */
export const DEFAULT_ZONES: ShippingZone[] = [
  {
    code: "pickup",
    label: "In-Store Pickup · Dzifa's Glamour",
    baseFeePesewas: 0,
    perKgPesewas: 0,
    freeOverPesewas: 0,
    baseWeightGrams: 100000,
    sortOrder: 0,
  },
  {
    code: "accra",
    label: "Greater Accra",
    baseFeePesewas: 2500,
    perKgPesewas: 700,
    freeOverPesewas: 90000,
    baseWeightGrams: 2000,
    sortOrder: 1,
  },
  {
    code: "regions",
    label: "Other Regions (Nationwide)",
    baseFeePesewas: 4500,
    perKgPesewas: 1300,
    freeOverPesewas: 150000,
    baseWeightGrams: 2000,
    sortOrder: 2,
  },
];

/** Ghana's 16 regions mapped to a delivery zone code */
export const GHANA_REGIONS: { name: string; zone: "accra" | "regions" }[] = [
  { name: "Greater Accra", zone: "accra" },
  { name: "Ashanti", zone: "regions" },
  { name: "Eastern", zone: "regions" },
  { name: "Central", zone: "regions" },
  { name: "Western", zone: "regions" },
  { name: "Western North", zone: "regions" },
  { name: "Volta", zone: "regions" },
  { name: "Oti", zone: "regions" },
  { name: "Northern", zone: "regions" },
  { name: "Savannah", zone: "regions" },
  { name: "North East", zone: "regions" },
  { name: "Upper East", zone: "regions" },
  { name: "Upper West", zone: "regions" },
  { name: "Upper Savannah", zone: "regions" },
  { name: "Bono", zone: "regions" },
  { name: "Bono East", zone: "regions" },
  { name: "Ahafo", zone: "regions" },
  { name: "Ashanti / Kumasi Metro", zone: "regions" },
];

/** Weight-based delivery fee: base fee covers N kg, then per-kg uplift. */
export function calcShippingPesewas(
  zone: ShippingZone | undefined,
  subtotalPesewas: number,
  totalWeightGrams: number,
): { fee: number; free: boolean } {
  if (!zone || zone.code === "pickup") return { fee: 0, free: true };
  if (zone.freeOverPesewas > 0 && subtotalPesewas >= zone.freeOverPesewas) {
    return { fee: 0, free: true };
  }
  const extraKg = Math.max(0, totalWeightGrams - zone.baseWeightGrams) / 1000;
  const uplift = Math.ceil(extraKg) * zone.perKgPesewas;
  return { fee: zone.baseFeePesewas + uplift, free: false };
}

/** Tax only on lines flagged tax-exclusive (VAT added at checkout). */
export function calcTotals(
  lines: PricingLine[],
  zone: ShippingZone | undefined,
): Totals {
  let subtotal = 0;
  let taxableBase = 0;
  let weight = 0;
  let count = 0;

  for (const l of lines) {
    const lineTotal = l.unitPricePesewas * l.qty;
    subtotal += lineTotal;
    if (!l.isTaxInclusive) taxableBase += lineTotal;
    weight += l.weightGrams * l.qty;
    count += l.qty;
  }

  const tax = Math.round(taxableBase * TAX_RATE);
  const { fee, free } = calcShippingPesewas(zone, subtotal, weight);

  return {
    subtotalPesewas: subtotal,
    taxPesewas: tax,
    shippingPesewas: fee,
    totalPesewas: subtotal + tax + fee,
    totalWeightGrams: weight,
    itemCount: count,
    taxableBasePesewas: taxableBase,
    freeShipping: free,
  };
}

export function gramsToLabel(grams: number): string {
  return grams >= 1000
    ? `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)} kg`
    : `${grams} g`;
}
