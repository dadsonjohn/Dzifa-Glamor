"use client";

import { motion } from "framer-motion";
import { useStore } from "@/components/providers";
import { CURRENCY_META, type Currency } from "@/lib/pricing";

const ORDER: Currency[] = ["GHS", "USD"];

export default function CurrencyToggle({
  tone = "dark",
  size = "sm",
}: {
  tone?: "dark" | "light";
  size?: "sm" | "md";
}) {
  const { currency, setCurrency, hydrated } = useStore();
  const active = hydrated ? currency : "GHS";

  return (
    <div
      role="group"
      aria-label="Currency"
      className={`relative flex items-center rounded-full border p-0.5 ${
        tone === "dark"
          ? "border-obsidian/15 bg-ivory/70 backdrop-blur"
          : "border-ivory/25 bg-obsidian/35 backdrop-blur-md"
      }`}
    >
      {ORDER.map((c) => {
        const isActive = active === c;
        return (
          <button
            key={c}
            type="button"
            onClick={() => setCurrency(c)}
            aria-pressed={isActive}
            className={`relative rounded-full font-bold tracking-[0.12em] uppercase transition-colors duration-300 ${
              size === "sm" ? "px-2.5 py-1 text-[10px]" : "px-4 py-2 text-[11px]"
            } ${
              isActive
                ? tone === "dark"
                  ? "text-obsidian"
                  : "text-obsidian"
                : tone === "dark"
                  ? "text-obsidian/45 hover:text-obsidian/80"
                  : "text-ivory/60 hover:text-ivory"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`cur-${tone}-${size}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-gold"
              />
            )}
            <span className="relative z-10 whitespace-nowrap">
              {CURRENCY_META[c].symbol} {c}
            </span>
          </button>
        );
      })}
    </div>
  );
}
