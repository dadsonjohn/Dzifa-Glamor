"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_EXCHANGE_RATE,
  DEFAULT_ZONES,
  calcTotals,
  type Currency,
  type PricingLine,
  type ShippingZone,
  type Size,
  type Totals,
} from "@/lib/pricing";

export interface CartItem {
  slug: string;
  name: string;
  category: string;
  size: Size;
  qty: number;
  pricePesewas: number;
  image: string;
  weightGrams: number;
  isTaxInclusive: boolean;
  stock: number;
}

interface Toast {
  id: number;
  title: string;
  body?: string;
  image?: string;
}

interface StoreCtx {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rate: number;
  items: CartItem[];
  addItem: (item: CartItem) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  removeItem: (slug: string, size: string) => void;
  clearCart: () => void;
  lines: PricingLine[];
  totals: Totals;
  zone: ShippingZone | undefined;
  zoneCode: string;
  setZoneCode: (code: string) => void;
  zones: ShippingZone[];
  setZones: (z: ShippingZone[]) => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  sandbox: boolean;
  setSandbox: (v: boolean) => void;
  toasts: Toast[];
  pushToast: (t: Omit<Toast, "id">) => void;
  hydrated: boolean;
}

const Ctx = createContext<StoreCtx | null>(null);

const KEY = "dzifa-store-v1";

export function StoreProvider({
  children,
  initialZones,
  initialRate = DEFAULT_EXCHANGE_RATE,
}: {
  children: ReactNode;
  initialZones?: ShippingZone[];
  initialRate?: number;
}) {
  const [currency, setCurrency] = useState<Currency>("GHS");
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [zoneCode, setZoneCode] = useState<string>("accra");
  const [sandbox, setSandbox] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [zones, setZones] = useState<ShippingZone[]>(initialZones ?? DEFAULT_ZONES);
  const toastId = useRef(0);

  /* -------- hydrate from localStorage (no SSR mismatch) -------- */
  useEffect(() => {
    // Defer localStorage hydration by one tick. This keeps the first client
    // render aligned with SSR while avoiding synchronous state updates in an
    // effect body (which can trigger cascading renders).
    const timeout = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<{
            currency: Currency;
            items: CartItem[];
            zoneCode: string;
            sandbox: boolean;
          }>;
          if (saved.currency) setCurrency(saved.currency);
          if (Array.isArray(saved.items)) setItems(saved.items);
          if (saved.zoneCode) setZoneCode(saved.zoneCode);
          if (typeof saved.sandbox === "boolean") setSandbox(saved.sandbox);
        }
      } catch {
        /* ignore */
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ currency, items, zoneCode, sandbox }),
      );
    } catch {
      /* ignore */
    }
  }, [hydrated, currency, items, zoneCode, sandbox]);

  /* -------- lock body scroll while drawer open -------- */
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  const pushToast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3600);
  }, []);

  const addItem = useCallback(
    (item: CartItem) => {
      setItems((prev) => {
        const found = prev.find(
          (p) => p.slug === item.slug && p.size === item.size,
        );
        if (found) {
          return prev.map((p) =>
            p.slug === item.slug && p.size === item.size
              ? { ...p, qty: Math.min(p.stock || 99, p.qty + item.qty) }
              : p,
          );
        }
        return [...prev, item];
      });
    },
    [],
  );

  const setQty = useCallback((slug: string, size: string, qty: number) => {
    setItems((prev) =>
      prev.map((p) =>
        p.slug === slug && p.size === size
          ? { ...p, qty: Math.max(1, Math.min(p.stock || 99, qty)) }
          : p,
      ),
    );
  }, []);

  const removeItem = useCallback((slug: string, size: string) => {
    setItems((prev) => prev.filter((p) => !(p.slug === slug && p.size === size)));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const lines = useMemo<PricingLine[]>(
    () =>
      items.map((i) => ({
        slug: i.slug,
        name: i.name,
        size: i.size,
        qty: i.qty,
        unitPricePesewas: i.pricePesewas,
        weightGrams: i.weightGrams,
        isTaxInclusive: i.isTaxInclusive,
      })),
    [items],
  );

  const zone = useMemo(
    () => zones.find((z) => z.code === zoneCode) ?? zones[1],
    [zones, zoneCode],
  );

  const totals = useMemo(() => calcTotals(lines, zone), [lines, zone]);

  const value: StoreCtx = {
    currency,
    setCurrency,
    rate: initialRate,
    items,
    addItem,
    setQty,
    removeItem,
    clearCart,
    lines,
    totals,
    zone,
    zoneCode: zone?.code ?? "accra",
    setZoneCode,
    zones,
    setZones,
    cartOpen,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    sandbox,
    setSandbox,
    toasts,
    pushToast,
    hydrated,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <Toaster toasts={toasts} />
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/* --------------------------------------------------------- Toasts */
function Toaster({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-8">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full border border-gold/25 bg-obsidian/92 px-4 py-3 text-ivory shadow-[0_18px_50px_-20px_rgba(20,20,20,0.75)] backdrop-blur-xl"
          >
            {t.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={t.image}
                alt=""
                className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-gold/40"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-obsidian">
                <Check size={16} strokeWidth={2.5} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold tracking-tight">
                {t.title}
              </p>
              {t.body ? (
                <p className="truncate text-[11px] text-ivory/60">{t.body}</p>
              ) : null}
            </div>
            <X size={15} className="shrink-0 text-ivory/40" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
