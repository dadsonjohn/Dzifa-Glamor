"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ReactNode } from "react";

/* ----------------------------------------------------------
   Monogram — a custom D/G ligature lockup drawn in SVG paths
   so it can be swapped for a supplied vector later.
   ---------------------------------------------------------- */
export function Monogram({
  className = "h-10 w-10",
  stroke = "currentColor",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <circle cx="32" cy="32" r="30.2" stroke={stroke} strokeOpacity="0.4" strokeWidth="0.7" />
      <circle cx="32" cy="32" r="26" stroke={stroke} strokeOpacity="0.18" strokeWidth="0.5" />
      {/* D */}
      <path
        d="M22.4 20.5h6.9c6.4 0 10.4 4.6 10.4 11.5s-4 11.5-10.4 11.5h-6.9V20.5Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* G overlapping */}
      <path
        d="M40.2 24.4a9.7 9.7 0 1 0 .1 12.7"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M35.6 32.6h6.3" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="32" cy="8.6" r="1.15" fill={stroke} />
    </svg>
  );
}

/* ----------------------------------------------------------
   Wordmark — editorial serif with wide tracking + hairline rule
   ---------------------------------------------------------- */
export function Wordmark({
  tone = "dark",
  compact = false,
  className = "",
}: {
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  const color = tone === "dark" ? "text-obsidian" : "text-ivory";
  return (
    <span className={`group/word inline-flex items-center gap-2.5 ${color} ${className}`}>
      <Monogram className="h-8 w-8 shrink-0 transition-transform duration-700 group-hover/word:rotate-[18deg]" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-semibold leading-none tracking-[0.16em] uppercase">
            Dzifa&rsquo;s
          </span>
          <span className="mt-[3px] flex items-center gap-1.5">
            <span className="h-px w-4 bg-gold transition-all duration-500 group-hover/word:w-6" />
            <span className="text-[8.5px] font-semibold tracking-[0.42em] uppercase opacity-70">
              Glamour
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

/* ----------------------------------------------------------
   Magnetic — tactile CTA that leans toward the cursor
   ---------------------------------------------------------- */
export function Magnetic({
  children,
  strength = 0.32,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  return (
    <motion.span
      style={{ x: sx, y: sy }}
      className={`inline-block will-change-transform ${className}`}
      onPointerMove={(e) => {
        if (window.matchMedia("(pointer: coarse)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* ----------------------------------------------------------
   Editorial buttons
   ---------------------------------------------------------- */
export function ActionButton({
  children,
  onClick,
  href,
  variant = "solid",
  className = "",
  disabled,
  type = "button",
  magnetic = true,
  target,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "solid" | "outline" | "gold" | "ghost";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  magnetic?: boolean;
  target?: string;
}) {
  const base =
    "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] transition-all duration-500 disabled:cursor-not-allowed disabled:opacity-45";
  const styles = {
    solid:
      "bg-obsidian text-ivory hover:shadow-[0_18px_40px_-18px_rgba(20,20,20,0.8)] hover:bg-obsidian-soft",
    gold: "bg-gold text-obsidian hover:bg-gold-deep hover:text-ivory",
    outline:
      "border border-obsidian/25 text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-ivory",
    ghost: "text-obsidian hover:text-gold-deep",
  }[variant];

  const inner = (
    <>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {variant !== "ghost" && (
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-full" />
      )}
    </>
  );

  const cls = `${base} ${styles} ${className}`;
  const node = href ? (
    <a href={href} target={target} rel={target === "_blank" ? "noreferrer" : undefined} className={cls}>
      {inner}
    </a>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {inner}
    </button>
  );

  return magnetic ? <Magnetic>{node}</Magnetic> : node;
}
