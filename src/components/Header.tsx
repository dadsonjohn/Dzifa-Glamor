"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CurrencyToggle from "@/components/CurrencyToggle";
import { Wordmark } from "@/components/brand";
import { useStore } from "@/components/providers";
import { NAV_LINKS, SITE } from "@/lib/site";

const TICKER = [
  SITE.processingNotice,
  "Nationwide delivery · weight-based courier rates",
  "In-store pickup at Dzifa's Glamour — ₵0",
  "MTN MoMo · Telecel Cash · AirtelTigo · Card",
  `Styling help on WhatsApp ${SITE.phoneDisplay}`,
];

export default function Header() {
  const { cartOpen, openCart, closeCart, totals, hydrated } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const barOpacity = useTransform(scrollY, [0, 120], [0, 1]);
  void barOpacity;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const solid = scrolled || !isHome;

  const count = hydrated ? totals.itemCount : 0;

  return (
    <>
      {/* ---------- Announcement ticker ---------- */}
      <div className="relative z-50 overflow-hidden border-b border-gold/15 bg-obsidian py-2 text-ivory">
        <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-10 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex gap-10" aria-hidden={dup === 1}>
              {TICKER.map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-3 text-[9.5px] font-semibold tracking-[0.28em] uppercase"
                >
                  <span className="h-1 w-1 rounded-full bg-gold" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Main bar ---------- */}
      <header
        className={`sticky top-0 z-[60] transition-all duration-500 ${
          solid
            ? "glass border-b border-obsidian/8 shadow-[0_10px_40px_-30px_rgba(20,20,20,0.9)]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              className="text-obsidian transition-colors hover:text-gold-deep lg:hidden"
            >
              <Menu size={21} strokeWidth={1.6} />
            </button>
            <nav className="hidden items-center gap-7 lg:flex">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="link-underline text-[10.5px] font-semibold tracking-[0.22em] text-obsidian/70 uppercase transition-colors hover:text-obsidian"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            aria-label={`${SITE.name} home`}
            className="shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            <Wordmark />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <CurrencyToggle />
            <Link
              href={`tel:${SITE.phoneShort}`}
              className="hidden text-[10px] font-semibold tracking-[0.16em] text-obsidian/55 uppercase transition-colors hover:text-gold-deep xl:block"
            >
              {SITE.phoneShort}
            </Link>
            <button
              onClick={() => (cartOpen ? closeCart() : openCart())}
              className="group relative flex items-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-ivory transition-all duration-500 hover:bg-gold hover:text-obsidian"
              aria-label={`Open bag, ${count} items`}
            >
              <ShoppingBag size={15} strokeWidth={1.8} />
              <span className="text-[10px] font-bold tracking-[0.18em] uppercase">
                Bag
              </span>
              <span
                className={`min-w-5 rounded-full px-1 text-center text-[10px] font-bold leading-5 transition-all ${
                  count > 0
                    ? "bg-gold text-obsidian group-hover:bg-obsidian group-hover:text-ivory"
                    : "bg-ivory/15 text-ivory/70"
                }`}
              >
                {count}
              </span>
            </button>
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
      </header>

      {/* ---------- Mobile menu ---------- */}
      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-obsidian/96 backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center justify-between px-4 py-4">
              <Wordmark tone="light" />
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="text-ivory">
                <X size={22} />
              </button>
            </div>
            <nav className="mt-8 flex flex-col px-6">
              {NAV_LINKS.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i + 0.1 }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setMenu(false)}
                    className="border-b border-ivory/10 py-5 font-display text-4xl text-ivory"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex items-center gap-3"
              >
                <CurrencyToggle tone="light" size="md" />
                <Link
                  href="/shop"
                  onClick={() => setMenu(false)}
                  className="flex items-center gap-2 rounded-full border border-ivory/25 px-5 py-2.5 text-[10px] font-bold tracking-[0.2em] text-ivory uppercase"
                >
                  <Search size={13} /> Shop all
                </Link>
              </motion.div>
              <p className="mt-6 text-[11px] leading-relaxed text-ivory/50">
                {SITE.addressLine}
                <br />
                {SITE.phoneDisplay} · {SITE.email}
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
