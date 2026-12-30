# Dzifa's Glamour — Fashion, Apparel & Glamour Retail

A fluid, high-converting e-commerce storefront for **Dzifa's Glamour** (Accra, Ghana).
Editorial luxury aesthetic, dual-currency pricing, weight-based nationwide delivery,
Paystack mobile-money checkout, and a single-owner admin console.

> **Start with `AGENT_HANDOFF.md`** — it documents every design token, convention and
> known gap from the original build.

---

## Supabase setup

The app uses **Supabase Postgres** through Drizzle ORM and `postgres.js`. It does not use
Supabase Auth, Storage or the public Data API — all database access happens server-side.

1. Open your project at [supabase.com](https://supabase.com) → **Connect** (top bar).
2. Copy the **Transaction pooler** URI (port `6543`) → `DATABASE_URL`.
3. Copy the **Session pooler** URI (port `5432`) → `DIRECT_URL` (used for schema pushes).
4. Put both in `.env.local` (see `.env.example`) and replace `[YOUR-DB-PASSWORD]`.
   URL-encode special characters in the password (for example `@` → `%40`).
5. Push the schema: `npm run db:push`.

Use the pooler host (`*.pooler.supabase.com`) rather than the direct `db.*.supabase.co`
host: the direct host is IPv6-only on the free plan, which breaks local machines and
Vercel functions without IPv6.

If the project is linked through the Vercel Supabase integration, the injected
`POSTGRES_URL` (transaction pooler) and `POSTGRES_URL_NON_POOLING` (session pooler) are
picked up automatically when `DATABASE_URL` / `DIRECT_URL` are not set.

> **Security:** Row Level Security is enabled on every table with no policies, so the
> Supabase anon/authenticated roles cannot read or write through the public Data API.
> The app connects as the Postgres owner role via the secret `DATABASE_URL`, which
> bypasses RLS. Never expose that URL in the browser or prefix it with `NEXT_PUBLIC_`.
> `supabase-js`, the anon key and the `service_role` key are not needed.

## Quick start

```bash
npm install
cp .env.example .env.local   # add your Supabase connection strings
npm run db:push              # create tables in Supabase
npm run dev                  # http://localhost:3000
```

The catalogue self-seeds: **15 products** and **3 shipping zones** are inserted on first
page load if the tables are empty. No seed script to run.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build (Turbopack) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | Apply `src/db/schema.ts` to Supabase via `DIRECT_URL` |
| `npm run db:studio` | Browse Supabase data in Drizzle Studio |

---

## Environment variables

| Key | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Supabase **Transaction pooler** URI (port `6543`) used by the app at runtime |
| `DIRECT_URL` | ⭐ | Supabase **Session pooler** URI (port `5432`) used by `db:push` / `db:studio` |
| `ADMIN_PASSWORD` | ⚠️ | Unlocks `/admin`. Falls back to `dzifa-glamour-2026` |
| `PAYSTACK_SECRET_KEY` | ⚠️ | Live MoMo/card charges + verification. Absent ⇒ sandbox |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | ⚠️ | Shown in the checkout UI badge |
| `NEXT_PUBLIC_APP_URL` | ⚠️ | Public origin, used for the Paystack callback URL |

✅ required to run · ⭐ required for schema changes · ⚠️ required to go live

`POSTGRES_URL` / `POSTGRES_URL_NON_POOLING` are accepted as fallbacks for `DATABASE_URL` /
`DIRECT_URL`. Keep all connection strings and server secrets in `.env.local` locally and
in the Vercel project's Environment Variables for deployments.

**Sandbox mode:** with no `PAYSTACK_SECRET_KEY`, checkout runs in
*"Test / pending merchant activation"* — the full flow works, orders persist, nothing is
charged. Toggle it per-session from the checkout page too.

---

## Routes

| Route | What it is |
| --- | --- |
| `/` | Hero, 15-piece grid, editorial strip, shipping calculator, CTA |
| `/shop` | All pieces, optional `?cat=` filter |
| `/product/[slug]` | PDP: sticky summary, gallery, size guide, accordions |
| `/checkout` | Guest checkout, fulfillment toggle, MoMo selection |
| `/order/[ref]` | Order receipt, shareable by reference |
| `/admin` | Owner console (password-gated) |
| `/api/health` | Healthcheck |
| `/api/orders` | `POST` create (server re-prices) · `GET` fetch |
| `/api/paystack/callback` | Verifies transaction, redirects to receipt |
| `/api/admin/auth` · `/data` · `/mutate` | Admin session, read, write |

---

## Project structure

```
src/
├─ app/
│  ├─ layout.tsx            Shell: header, footer, cart drawer, WhatsApp FAB
│  ├─ globals.css           ALL design tokens (@theme) + utilities
│  ├─ page.tsx              Home
│  ├─ shop/page.tsx         Catalog grid
│  ├─ product/[slug]/       PDP + JSON-LD
│  ├─ checkout/page.tsx     Checkout
│  ├─ order/[ref]/page.tsx  Receipt
│  ├─ admin/page.tsx        Owner console
│  ├─ not-found.tsx         404
│  └─ api/                  Route handlers
│
├─ components/
│  ├─ providers.tsx         StoreProvider — cart, currency, zone, sandbox, toasts
│  ├─ brand.tsx             SVG monogram, wordmark, Magnetic, ActionButton
│  ├─ CurrencyToggle.tsx    GHS ⇄ USD segmented switch
│  ├─ Header.tsx            Ticker + sticky bar + mobile menu
│  ├─ Hero.tsx              Parallax hero + floating reel card
│  ├─ ProductCard.tsx       Hover second-angle, quick S–XXL add
│  ├─ Collection.tsx        Filter + sort + animated grid
│  ├─ CartDrawer.tsx        Slide-out bag, free-shipping meter
│  ├─ PDP.tsx               Gallery, size guide modal, accordions
│  ├─ Checkout.tsx          Address, fulfillment, MoMo, summary
│  ├─ Sections.tsx          Editorial, fulfillment calculator, CTA band
│  ├─ WhatsAppFab.tsx       Persistent concierge button
│  ├─ Footer.tsx            Newsletter + contact
│  └─ Admin.tsx             Login + dashboard (orders, catalog, settings)
│
├─ lib/
│  ├─ pricing.ts            💰 Pure money/tax/shipping math — no DB, no React
│  ├─ media.ts              ✅ Client-safe constants, types, px() image helper
│  ├─ catalog.ts            🖥️ Server-only DB reads + seeding
│  ├─ site.ts               Brand constants — the ONLY place to edit contact info
│  ├─ admin-auth.ts         Cookie session for /admin
│  └─ useMoney.ts           Currency-aware formatter hook
│
└─ db/
   ├─ config.ts             Runtime + migration URL resolution (Supabase poolers)
   ├─ index.ts              Lazy server-only Drizzle client (postgres.js, pooler-safe)
   └─ schema.ts             products, shipping_zones, orders, settings
```

`drizzle.config.ts` reads `.env.local` (then `.env`) and pushes the schema using
`DIRECT_URL`, falling back to `DATABASE_URL`.

Legend: 💰 pure · ✅ client-safe · 🖥️ server-only

---

## Core conventions

**Money is stored in pesewas** (1 GHS = 100 p) as integers — never floats.
All display goes through `formatMoney()` or the `useMoney()` hook.

**Client components must never import `@/lib/catalog` or `@/db`.** Either pulls the
server-only database client (`postgres.js`) into the browser bundle and the build fails.
Use `@/lib/media` for constants/types and
`@/lib/pricing` for math. This was the one build-breaking trap in the original build.

**Sizes** are `S | M | L | XL | XXL`, rendered as `XX` for XXL. Stock is per-size JSONB.

**Tax:** per-product `isTaxInclusive` (default `true`). Only tax-exclusive lines incur
the 5% VAT, added at checkout and itemised.

**Shipping:** weight-based — `baseFee + ceil(kg beyond baseWeightGrams) × perKg`.
Zones are rows in `shipping_zones`, editable in `/admin`.

**Images:** Pexels CDN URLs via `px(id, w, h)` with fixed `aspect-[3/4]` wrappers —
this is what guarantees zero CLS. `next/image` is intentionally unused.

**Ease curve:** `cubic-bezier(0.22, 1, 0.36, 1)` at `duration-500`.

---

## Admin console

Visit `/admin` and enter `ADMIN_PASSWORD`. Production fails closed until a strong
password is configured; local development retains the demo key `dzifa-glamour-2026`.
Login sets an HTTP-only cookie valid 7 days.

- **Orders** — KPIs, expandable rows, status dropdown, WhatsApp-the-customer link
- **Catalog** — inline save-on-blur editing: price, compare-at, weight kg, VAT flag,
  featured/live, per-size S–XXL stock
- **Shipping & currency** — zone fees, free-delivery thresholds, GHS→USD rate

---

## Brand constants

Name, email, WhatsApp, socials, pickup address and the processing notice all live in
`src/lib/site.ts`. Change them there — never inline in a component.

The logo is a hand-drawn SVG D/G monogram in `src/components/brand.tsx`. When a real
logo file arrives, replace the paths inside `<Monogram>` — one component, whole site.

---

## Known gaps before launch

In priority order:

1. **Stock does not decrement** on order. `/api/orders` inserts without reducing
   `stockBySize` — the shop can oversell. Fix in the same transaction as the insert.
2. **No email.** Add customer receipt + owner alert to `Prettycardi92@gmail.com`.
3. **No Paystack webhook.** `/api/paystack/callback` alone misses
   abandoned-then-paid checkouts. Add HMAC-verified `/api/paystack/webhook`.
4. Swap placeholder imagery for real product photography.
5. Replace the SVG monogram with the real logo.
6. `/admin` lacks CSV export, order search and create-product (edit-only today).

---

## Deployment

Vercel + Supabase (any Node host works too):

1. In Supabase, copy the Transaction pooler URI (port `6543`) and Session pooler URI
   (port `5432`) for the project you want to use in production.
2. Apply the schema from your machine with the Session pooler URI:
   `DIRECT_URL=... npm run db:push` (on Windows, set it in `.env.local` and run
   `npm run db:push`).
3. In Vercel → Project → Settings → Environment Variables, add:
   - `DATABASE_URL` — Supabase Transaction pooler URI (required; runtime)
   - `DIRECT_URL` — Supabase Session pooler URI (optional at runtime; useful for tooling)
   - `ADMIN_PASSWORD` — a strong password for `/admin`
   - `NEXT_PUBLIC_APP_URL` — your final Vercel URL, e.g. `https://your-project.vercel.app`
   - Paystack keys when going live
4. Deploy. The runtime client uses `postgres.js` with `prepare: false`, SSL required,
   and a single connection per serverless instance, which is compatible with Supabase's
   Transaction pooler.
5. After the first deploy, update `NEXT_PUBLIC_APP_URL` to the production URL and redeploy.

For live payments, add `PAYSTACK_SECRET_KEY` and set the Paystack callback URL to
`{NEXT_PUBLIC_APP_URL}/api/paystack/callback`.
