# Dzifa's Glamour — Agent Handoff Brief

> Read this first if you are resuming this project in a new session. It captures every
> decision, token, and convention from the original build conversation.

## 1. Status

- **State:** Production-ready, fully validated. Typegen, `tsc --noEmit`, `npm run build`
  and `build_and_start` all pass. All routes return 200.
- **Stack:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4,
  Framer Motion, Lucide, Drizzle ORM + `postgres.js` + Supabase Postgres.
- **Database (Supabase):** Runtime `DATABASE_URL` is the Supabase **Transaction pooler**
  URI (port `6543`) with `prepare: false`, SSL required and `max: 1` connection in
  production. Set `max_pipeline: 1` and `query_timeout: 10`: Supavisor can hang on
  pipelined transaction-mode queries, and the timeout lets catalog fallbacks render.
  Schema changes run through `npm run db:push` using `DIRECT_URL` = **Session
  pooler** URI (port `5432`). `POSTGRES_URL` / `POSTGRES_URL_NON_POOLING` are fallbacks
  for Vercel's Supabase integration. All tables call `.enableRLS()` with no policies so
  the anon/authenticated roles cannot use Supabase's Data API; the app uses the server-side
  Postgres owner connection, which bypasses RLS. Never expose DB URLs to the browser.
  URL resolution lives in `src/db/config.ts`; Drizzle Kit config is `drizzle.config.ts`.
- **Live routes:** `/`, `/shop`, `/product/[slug]`, `/checkout`, `/order/[ref]`, `/admin`,
  `/api/health`, `/api/orders`, `/api/paystack/callback`, `/api/admin/*`.

## 2. Brand (do not drift from these)

| Token | Value |
| --- | --- |
| Background | `#FAF8F5` (`ivory`) |
| Text | `#141414` (`obsidian`) |
| Primary accent | `#C5A059` (`gold`) |
| Secondary | `#E8DCD5` (`rose`) |
| Display font | Cormorant Garamond (editorial serif) |
| UI font | Plus Jakarta Sans |

- Tone: modern editorial, tactile luxury, warm contrast, soft glassmorphism, generous whitespace.
- All tokens live in `src/app/globals.css` under `@theme`. Utilities: `glass`, `glass-dark`,
  `eyebrow`, `hairline`, `no-scrollbar`.
- Contact constants are centralised in `src/lib/site.ts` — edit there, never inline.
  - Email `Prettycardi92@gmail.com`, WhatsApp `+233 53 859 4808` (`wa.me/233538594808`),
    social `@Dzifa's_glamour`, Google Maps pickup link.
- **Logo:** no client file supplied. `src/components/brand.tsx` renders a hand-drawn SVG
  D/G monogram + wordmark. Swap the `<Monogram>` paths when a real SVG arrives — one
  component, whole-site update.

## 3. Commerce logic

- **Money is stored in pesewas** (1 GHS = 100 p) as integers. Never use floats.
  - `GHS ↔ USD` reference rate: 15.5, editable in `/admin` → stored in `settings`.
  - Formatter: `formatMoney()` / `useMoney()` hook. Every price in the UI must go through it.
- **Currency:** dual `GHS`/`USD` toggle, persisted to `localStorage` key `dzifa-store-v1`
  alongside cart, zone and sandbox state. `StoreProvider` in `src/components/providers.tsx`
  is the single source of state.
- **Sizes:** `S | M | L | XL | XXL`, displayed as `XX` for XXL. Stock is per-size JSONB.
- **Tax:** per-product `isTaxInclusive` boolean, defaults true. Only tax-exclusive lines
  incur the 5% VAT, calculated at checkout. Two seed products are VAT-exclusive.
- **Shipping:** weight-based. Every product carries `weightGrams`.
  `fee = baseFee + ceil(kg over baseWeightGrams) × perKg`.
  - `pickup` → ₵0 · `accra` → ₵25 base + ₵7/kg over 2 kg · `regions` → ₵45 + ₵13/kg.
  - Zones live in `shipping_zones` and are editable in `/admin`.
- **Fulfilment badge** "Orders are processed within 2–3 business days" appears on PDP,
  cart drawer, checkout and footer. Keep it in all four places.

## 4. Payments

- Paystack, Ghana mobile money (MTN MoMo, Telecel Cash, AirtelTigo Money) + card fallback.
- **Currently in sandbox / pending merchant activation.** No live keys are set.
- Required env vars: `DATABASE_URL` (Supabase Transaction pooler, runtime),
  `DIRECT_URL` (Supabase Session pooler, schema pushes), `PAYSTACK_SECRET_KEY` (server,
  initialize + verify), `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (UI badge),
  `NEXT_PUBLIC_APP_URL` (callback URL), `ADMIN_PASSWORD` (required in production;
  local development may use the demo key `dzifa-glamour-2026`).
- `/api/orders` re-prices the entire order server-side from the catalogue — client totals
  are never trusted. `/api/paystack/callback` verifies then redirects to the receipt.

## 5. Admin

- `/admin` is single-owner, cookie-authed via SHA-256 of `ADMIN_PASSWORD`.
  Login card is `AdminLogin`, dashboard is `AdminDashboard` in `src/components/Admin.tsx`.
- Mutations go through `/api/admin/mutate` with `kind: product | order | zone | setting`.
- Editing model is **save-on-blur**, optimistic local state + `Sync` button.

## 6. Conventions

- Client components must **never** import `@/lib/catalog` or `@/db` — that pulls the
  server-only `postgres.js` database client into the browser bundle and breaks the build.
  Use `@/lib/media` (client-safe constants, types, image helper) and `@/lib/pricing`
  (pure functions).
- Images are Pexels CDN URLs via `px(id, w, h)` with fixed aspect ratios (`aspect-[3/4]`)
  to guarantee zero CLS. `next/image` is intentionally unused here.
- Ease curve: `cubic-bezier(0.22, 1, 0.36, 1)`. Standard duration `duration-500`.
- No emoji in UI. Use Lucide or inline SVG.

## 7. Recommended next steps (priority order)

1. **Decrement stock on order.** `/api/orders` does not reduce `stockBySize`. Needed before
   real launch or the shop will oversell. Do it in the same transaction as the insert.
2. **Order confirmation email** to the customer plus an order alert to the owner
   (`Prettycardi92@gmail.com`). Currently nothing is emailed.
3. **Paystack webhook** (`/api/paystack/webhook`) with HMAC signature verification — the
   callback redirect alone misses abandoned-then-paid checkouts.
4. Swap placeholder imagery for real product photography (secondary-angle reveal is ready).
5. Real SVG logo handoff into `src/components/brand.tsx`.
6. `/admin`: add CSV export, order search, and a create-product flow (catalog is
   edit-only today).
