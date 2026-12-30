import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/*
 * Supabase exposes the `public` schema through its Data API. Every table below
 * calls `.enableRLS()` with no policies, so the anon/authenticated roles are
 * denied all access. The app uses the server-side Postgres owner connection,
 * which bypasses RLS — never expose that connection string to the browser.
 */

/* ---------------------------------------------------------------- *
 *  PRODUCTS — 15 signature launch pieces, S–XXL stock, weight tiers
 * ---------------------------------------------------------------- */
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  collection: varchar("collection", { length: 60 }).notNull().default("Signature"),
  colorway: varchar("colorway", { length: 60 }).notNull().default("Ivory"),
  blurb: text("blurb").notNull().default(""),
  story: text("story").notNull().default(""),
  fabric: text("fabric").notNull().default(""),
  care: text("care").notNull().default(""),
  /** Store prices in pesewas (1 GHS = 100 p) to avoid float drift */
  pricePesewas: integer("price_pesewas").notNull(),
  compareAtPesewas: integer("compare_at_pesewas"),
  /** Shipping weight in grams (exposed to the app as `weightKg`) */
  weightGrams: integer("weight_grams").notNull().default(400),
  isTaxInclusive: boolean("is_tax_inclusive").notNull().default(true),
  imagePrimary: text("image_primary").notNull(),
  imageSecondary: text("image_secondary").notNull(),
  /** { S: 4, M: 0, L: 7, XL: 2, XXL: 0 } */
  stockBySize: jsonb("stock_by_size").notNull().default({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 }),
  badges: jsonb("badges").notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

/* ---------------------------------------------------------------- *
 *  SHIPPING ZONES — weight-based delivery calculator source of truth
 * ---------------------------------------------------------------- */
export const shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  label: varchar("label", { length: 80 }).notNull(),
  baseFeePesewas: integer("base_fee_pesewas").notNull().default(0),
  perKgPesewas: integer("per_kg_pesewas").notNull().default(0),
  freeOverPesewas: integer("free_over_pesewas").notNull().default(0),
  /** Inclusive weight in grams the base fee covers (2000 = 2kg) */
  baseWeightGrams: integer("base_weight_grams").notNull().default(2000),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

/* ---------------------------------------------------------------- *
 *  ORDERS — guest checkout, MoMo / card, pickup or nationwide
 * ---------------------------------------------------------------- */
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: varchar("reference", { length: 24 }).notNull().unique(),
  fullName: varchar("full_name", { length: 140 }).notNull(),
  email: varchar("email", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  address: text("address").notNull().default(""),
  city: varchar("city", { length: 90 }).notNull().default(""),
  region: varchar("region", { length: 90 }).notNull().default("Greater Accra"),
  landmark: varchar("landmark", { length: 200 }).notNull().default(""),
  notes: text("notes").notNull().default(""),
  saveAccount: boolean("save_account").notNull().default(false),
  fulfillment: varchar("fulfillment", { length: 20 }).notNull().default("delivery"),
  zoneCode: varchar("zone_code", { length: 40 }).notNull().default("accra"),
  items: jsonb("items").notNull().default([]),
  currency: varchar("currency", { length: 3 }).notNull().default("GHS"),
  exchangeRate: integer("exchange_rate").notNull().default(1550),
  subtotalPesewas: integer("subtotal_pesewas").notNull().default(0),
  taxPesewas: integer("tax_pesewas").notNull().default(0),
  shippingPesewas: integer("shipping_pesewas").notNull().default(0),
  totalPesewas: integer("total_pesewas").notNull().default(0),
  paymentChannel: varchar("payment_channel", { length: 40 }).notNull().default("momo"),
  paymentMode: varchar("payment_mode", { length: 20 }).notNull().default("sandbox"),
  paymentRef: varchar("payment_ref", { length: 140 }).notNull().default(""),
  status: varchar("status", { length: 24 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

/* ---------------------------------------------------------------- *
 *  SETTINGS — currency rate, tax rate, sandbox toggle
 * ---------------------------------------------------------------- */
export const settings = pgTable("settings", {
  key: varchar("key", { length: 60 }).primaryKey(),
  value: jsonb("value").notNull(),
}).enableRLS();

export type ProductRow = typeof products.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type ZoneRow = typeof shippingZones.$inferSelect;
