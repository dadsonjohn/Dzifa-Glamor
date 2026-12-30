"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MapPin, MessageCircle } from "lucide-react";

const InstagramGlyph = ({ size = 14 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);
import { SITE, WHATSAPP_PREFILL } from "@/lib/site";

/* Persistent bottom-right concierge with pulse ring + hover card */
export default function WhatsAppFab() {
  return (
    <div className="fixed right-4 bottom-4 z-[70] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <a
        href={SITE.mapsLink}
        target="_blank"
        rel="noreferrer"
        className="glass hidden items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-semibold tracking-[0.16em] text-obsidian uppercase shadow-[0_10px_30px_-16px_rgba(20,20,20,0.6)] transition-all duration-500 hover:-translate-y-0.5 hover:text-gold-deep sm:flex"
      >
        <MapPin size={13} className="text-gold-deep" />
        Accra · Pickup available
      </a>

      <a
        href={WHATSAPP_PREFILL()}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Dzifa's Glamour on WhatsApp"
        className="group relative flex items-center"
      >
        <span className="absolute right-2 bottom-2 h-11 w-11 rounded-full bg-[#25D366]/40 animate-[pulseRing_2.6s_ease-out_infinite]" />
        <span className="glass relative flex items-center gap-0 overflow-hidden rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_16px_38px_-14px_rgba(37,211,102,0.75)] transition-all duration-500 group-hover:pr-5 group-hover:shadow-[0_22px_48px_-14px_rgba(37,211,102,0.9)]">
          <MessageCircle size={20} strokeWidth={2.2} className="shrink-0" />
          <AnimatePresence>
            <motion.span
              initial={false}
              className="max-w-0 overflow-hidden whitespace-nowrap text-[10px] font-bold tracking-[0.2em] uppercase transition-all duration-500 group-hover:ml-2.5 group-hover:max-w-[168px]"
            >
              Style Concierge
            </motion.span>
          </AnimatePresence>
        </span>
      </a>

      <div className="flex items-center gap-1.5">
        <a
          href={SITE.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
          className="glass flex h-8 w-8 items-center justify-center rounded-full text-obsidian transition-colors hover:text-gold-deep"
        >
          <InstagramGlyph />
        </a>
        <span className="text-[9px] font-semibold tracking-[0.18em] text-obsidian/45 uppercase">
          {SITE.socialHandle}
        </span>
      </div>
    </div>
  );
}
