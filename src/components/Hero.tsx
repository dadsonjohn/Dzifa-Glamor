"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import CurrencyToggle from "@/components/CurrencyToggle";
import { ActionButton, Magnetic } from "@/components/brand";
import { HERO_STILL, HERO_VIDEO, px } from "@/lib/media";
import { SITE, WHATSAPP_PREFILL } from "@/lib/site";

export default function Hero({ featuredCount }: { featuredCount: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const cardY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={ref}
      id="hero"
      className="grain relative -mt-[61px] min-h-[100svh] overflow-hidden bg-obsidian pt-[61px]"
    >
      {/* Parallax editorial backdrop */}
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_STILL}
          alt="Dzifa's Glamour editorial campaign"
          className="h-full w-full object-cover object-[58%_center]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/72 to-obsidian/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/45" />
      </motion.div>

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-4 pt-14 pb-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20 lg:pb-28">
        {/* ---------------- Copy ---------------- */}
        <motion.div style={{ y: copyY, opacity: fade }} className="max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="eyebrow flex items-center gap-3 text-gold"
          >
            <span className="h-px w-10 bg-gold/70" />
            Accra · Ready-to-Wear · Ankara Couture
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-[clamp(3rem,10vw,6.6rem)] leading-[0.86] font-light text-ivory"
          >
            Glamour,
            <span className="block italic font-medium text-gold">tailored</span>
            <span className="block">in Accra.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.22 }}
            className="mt-7 max-w-md text-[15px] leading-relaxed text-ivory/70"
          >
            {SITE.mission} Fifteen signature pieces, sizes S–XXL, shipped
            nationwide from our East Legon boutique.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.32 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <ActionButton href="#collection" variant="gold">
              Shop the {featuredCount}-piece drop
              <ArrowDown size={14} className="transition-transform duration-500 group-hover/btn:translate-y-0.5" />
            </ActionButton>
            <ActionButton href={WHATSAPP_PREFILL()} target="_blank" variant="outline" className="!border-ivory/30 !text-ivory hover:!bg-ivory hover:!text-obsidian">
              Style concierge
            </ActionButton>
            <div className="ml-1 hidden sm:block">
              <CurrencyToggle tone="light" size="md" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[10px] font-semibold tracking-[0.18em] text-ivory/50 uppercase"
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-gold" /> Secure MoMo &amp; card
            </span>
            <span className="flex items-center gap-1.5">
              <Star size={13} className="text-gold" /> 4.9 · 380+ styled clients
            </span>
            <span className="sm:hidden">
              <CurrencyToggle tone="light" />
            </span>
          </motion.div>
        </motion.div>

        {/* ---------------- Floating film card ---------------- */}
        <motion.div
          style={{ y: cardY }}
          className="relative mx-auto hidden w-full max-w-[430px] lg:block"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="glass-dark relative aspect-[3/4] overflow-hidden rounded-[2rem] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
              <video
                src={HERO_VIDEO}
                poster={px(7626975, 800, 1060)}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
              <div className="absolute inset-x-5 bottom-5">
                <p className="eyebrow text-gold">Reel 01</p>
                <p className="mt-1.5 font-display text-2xl text-ivory">
                  The Signature Drop
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-ivory/15 pt-3 text-[10px] tracking-[0.16em] text-ivory/60 uppercase">
                  <span>15 pieces</span>
                  <span>S — XX</span>
                </div>
              </div>
            </div>

            <Magnetic className="absolute -top-6 -left-10">
              <Link
                href="/product/ama-silk-slip-dress"
                className="glass flex items-center gap-3 rounded-2xl px-4 py-3 shadow-[0_20px_50px_-24px_rgba(20,20,20,0.8)] transition-transform duration-500 hover:scale-[1.03]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={px(19816456, 200, 260)}
                  alt="Ama Silk Slip Dress"
                  className="h-14 w-11 rounded-lg object-cover"
                />
                <span>
                  <span className="block text-[9px] font-bold tracking-[0.22em] text-gold-deep uppercase">
                    Bestseller
                  </span>
                  <span className="block text-[12px] font-semibold text-obsidian">
                    Ama Silk Slip
                  </span>
                  <span className="block text-[10px] text-obsidian/55">₵1,250</span>
                </span>
              </Link>
            </Magnetic>

            <div className="glass absolute -right-8 top-1/2 hidden rounded-2xl px-4 py-3 text-center xl:block">
              <p className="font-display text-3xl leading-none text-obsidian">₵0</p>
              <p className="mt-1 text-[9px] font-bold tracking-[0.16em] text-obsidian/60 uppercase">
                In-store pickup
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* scroll cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
        <motion.span
          animate={{ y: [0, 9, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 text-[9px] font-semibold tracking-[0.3em] text-ivory/50 uppercase"
        >
          Scroll
          <span className="h-9 w-px bg-gradient-to-b from-gold to-transparent" />
        </motion.span>
      </div>
    </section>
  );
}
