"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import {
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ActionButton, Magnetic } from "@/components/brand";
import { px } from "@/lib/media";
import { useStore } from "@/components/providers";
import {
  GHANA_REGIONS,
  calcShippingPesewas,
  gramsToLabel,
  type ShippingZone,
} from "@/lib/pricing";
import { SITE, WHATSAPP_PREFILL } from "@/lib/site";
import { useMoney } from "@/lib/useMoney";

/* =========================================================
   Editorial lookbook strip — parallax triptych + brand marquee
   ========================================================= */
const LOOKS = [
  { id: 30088728, label: "Look 01 — Adom Satin", note: "Owusu wedding, Airport Residential" },
  { id: 39853986, label: "Look 02 — Ankara Couture", note: "Editorial, Aburi gardens" },
  { id: 7061899, label: "Look 03 — City Tailoring", note: "Street style, Osu" },
];

export function EditorialStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const yA = useTransform(scrollYProgress, [0, 1], ["6%", "-10%"]);
  const yB = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section
      id="editorial"
      ref={ref}
      className="relative scroll-mt-24 overflow-hidden border-y border-obsidian/10 bg-ivory-deep/70 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow flex items-center gap-3 text-gold-deep">
              <span className="h-px w-8 bg-gold/60" /> Editorial
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,5.4vw,4rem)] leading-[0.96] font-light">
              Worn in Accra,
              <span className="block italic text-gold-deep">photographed everywhere.</span>
            </h2>
            <p className="mt-5 max-w-md text-[13.5px] leading-relaxed text-obsidian/60">
              Every Dzifa&rsquo;s Glamour piece is styled on real clients before it
              reaches the shop — weddings in Kumasi, shoots in Aburi, boardroom
              Mondays in Cantonments.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-obsidian/12 pt-6">
              {[
                { n: "380+", l: "Clients styled" },
                { n: "16", l: "Regions delivered" },
                { n: "4.9", l: "Average rating" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-3xl text-obsidian">{s.n}</p>
                  <p className="mt-1 text-[9px] font-bold tracking-[0.18em] text-obsidian/45 uppercase">
                    {s.l}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {LOOKS.map((l, i) => (
              <motion.figure
                key={l.id}
                style={{ y: i === 1 ? yA : yB }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.12 }}
                className={`group overflow-hidden rounded-[1.1rem] bg-obsidian/5 ${
                  i === 1 ? "mt-8" : i === 2 ? "mt-4" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={px(l.id, 700, 980)}
                  alt={l.label}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
                />
                <figcaption className="mt-2.5">
                  <p className="text-[9.5px] font-bold tracking-[0.16em] text-obsidian/70 uppercase">
                    {l.label}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-obsidian/45">{l.note}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-16 overflow-hidden border-y border-obsidian/10 py-4">
        <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-8 whitespace-nowrap">
          {[0, 1].map((d) => (
            <div key={d} className="flex gap-8" aria-hidden={d === 1}>
              {[
                "Hand-finished in Accra",
                "Sizes S — XX",
                "Ankara couture",
                "MTN MoMo · Telecel · AirtelTigo",
                "Nationwide courier",
                "Pickup at Dzifa's Glamour",
              ].map((w) => (
                <span
                  key={w}
                  className="flex items-center gap-8 font-display text-2xl text-obsidian/35 sm:text-3xl"
                >
                  {w}
                  <Sparkles size={14} className="text-gold" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   Fulfillment — live weight-based shipping calculator
   ========================================================= */
export function Fulfillment({ zones }: { zones: ShippingZone[] }) {
  const { currency } = useStore();
  const money = useMoney();
  const [kg, setKg] = useState(1.8);
  const [region, setRegion] = useState(GHANA_REGIONS[0].name);

  const zoneCode = GHANA_REGIONS.find((r) => r.name === region)?.zone ?? "accra";
  const zone = zones.find((z) => z.code === zoneCode) ?? zones[1];
  const { fee, free } = calcShippingPesewas(zone, 100000, Math.round(kg * 1000));

  return (
    <section id="fulfillment" className="scroll-mt-24 bg-ivory py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          {/* Delivery panel + calculator */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative overflow-hidden rounded-[1.5rem] bg-obsidian p-7 text-ivory sm:p-9"
          >
            <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-gold/15 blur-3xl" />
            <p className="eyebrow flex items-center gap-2 text-gold">
              <Truck size={13} /> Nationwide Delivery
            </p>
            <h3 className="mt-4 font-display text-[clamp(1.9rem,4vw,2.8rem)] leading-[1.02] font-light">
              Delivery priced by <span className="italic text-gold">real weight</span>,
              not guesswork.
            </h3>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-ivory/65">
              Every product carries a weight in kg. Your courier fee is the zone
              base fee plus an uplift for each kilogram above {zone ? gramsToLabel(zone.baseWeightGrams) : "2 kg"} —
              and {currency === "GHS" ? "₵900" : "$58"}+ of orders ship free in Greater Accra.
            </p>

            <div className="mt-7 rounded-2xl border border-ivory/15 bg-ivory/5 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="kg"
                  className="text-[10px] font-bold tracking-[0.2em] text-ivory/70 uppercase"
                >
                  Parcel weight
                </label>
                <span className="font-display text-xl text-gold">
                  {kg.toFixed(1)} kg
                </span>
              </div>
              <input
                id="kg"
                type="range"
                min={0.2}
                max={12}
                step={0.1}
                value={kg}
                onChange={(e) => setKg(Number(e.target.value))}
                className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-ivory/20 accent-gold"
              />

              <label className="mt-6 block text-[10px] font-bold tracking-[0.2em] text-ivory/70 uppercase">
                Destination region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-2 w-full rounded-xl border border-ivory/20 bg-obsidian px-3 py-2.5 text-[13px] text-ivory outline-none focus:border-gold"
              >
                {GHANA_REGIONS.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>

              <div className="mt-5 flex items-end justify-between border-t border-ivory/15 pt-4">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-ivory/50 uppercase">
                    Estimated fee
                  </p>
                  <p className="mt-1 font-display text-3xl leading-none text-ivory">
                    {free ? "Free" : money(fee)}
                  </p>
                </div>
                <Link
                  href="/checkout"
                  className="text-[10px] font-bold tracking-[0.16em] text-gold uppercase underline-offset-4 hover:underline"
                >
                  Use at checkout →
                </Link>
              </div>
            </div>

            <p className="mt-5 flex items-center gap-2 rounded-full bg-gold/12 px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.1em] text-gold uppercase">
              <Clock3 size={13} /> {SITE.processingNotice}
            </p>
          </motion.div>

          {/* Pickup + concierge panels */}
          <div className="grid gap-8">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="relative overflow-hidden rounded-[1.5rem] border border-obsidian/12 bg-rose/45 p-7 sm:p-9"
            >
              <p className="eyebrow flex items-center gap-2 text-gold-deep">
                <Store size={13} /> In-Store Pickup
              </p>
              <h3 className="mt-4 font-display text-3xl leading-tight">
                Try it on at Dzifa&rsquo;s Glamour —{" "}
                <span className="text-gold-deep">₵0 delivery.</span>
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-obsidian/65">
                {SITE.pickupNote}. Choose pickup at checkout and we&rsquo;ll WhatsApp
                you the moment your parcel is bagged and tagged.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a
                    href={SITE.mapsLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-full border border-obsidian/25 px-5 py-3 text-[10px] font-bold tracking-[0.18em] uppercase transition-all hover:bg-obsidian hover:text-ivory"
                  >
                    <MapPin size={13} /> Open in Google Maps
                  </a>
                </Magnetic>
                <span className="text-[11px] text-obsidian/50">
                  {SITE.addressLine}
                </span>
              </div>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2" id="concierge">
              {[
                {
                  Icon: MessageCircle,
                  label: "WhatsApp concierge",
                  value: SITE.phoneDisplay,
                  href: WHATSAPP_PREFILL(),
                  note: "Sizing & styling in minutes",
                },
                {
                  Icon: Mail,
                  label: "Email orders",
                  value: SITE.email,
                  href: `mailto:${SITE.email}`,
                  note: "Bulk, corporate & bespoke",
                },
              ].map((c, i) => (
                <motion.a
                  key={c.label}
                  href={c.href}
                  target={c.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.08 }}
                  className="group rounded-[1.25rem] border border-obsidian/12 bg-ivory p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_50px_-30px_rgba(20,20,20,0.6)]"
                >
                  <c.Icon
                    size={20}
                    className="text-gold-deep transition-transform duration-500 group-hover:scale-110"
                  />
                  <p className="mt-4 text-[9.5px] font-bold tracking-[0.2em] text-obsidian/45 uppercase">
                    {c.label}
                  </p>
                  <p className="mt-1 text-[14px] font-semibold break-all">{c.value}</p>
                  <p className="mt-1 text-[11px] text-obsidian/50">{c.note}</p>
                </motion.a>
              ))}
            </div>
          </div>
        </div>

        {/* promise row */}
        <div className="mt-10 grid gap-4 border-t border-obsidian/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Scale, t: "True-to-size S–XX", d: "Every listing carries measurements, not vibes." },
            { Icon: Clock3, t: SITE.processingNotice, d: "Bagged, tagged and dispatched with a photo." },
            { Icon: Truck, t: "Courier across 16 regions", d: "Weight-based rates, no surprise fees." },
            { Icon: Phone, t: "MoMo, card & cash on pickup", d: "MTN · Telecel Cash · AirtelTigo Money." },
          ].map((f, i) => (
            <motion.div
              key={f.t}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className="rounded-2xl border border-obsidian/10 bg-ivory-deep/50 p-5"
            >
              <f.Icon size={17} className="text-gold-deep" />
              <p className="mt-3 text-[12.5px] font-bold">{f.t}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-obsidian/55">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   Closing CTA band
   ========================================================= */
export function FulfillmentSection({ zones }: { zones: ShippingZone[] }) {
  return <Fulfillment zones={zones} />;
}

export function ClosingCta() {
  return (
    <section className="relative overflow-hidden bg-obsidian py-20 text-ivory sm:py-24">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `url(${px(12194934, 1400, 900)})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/40" />
      <div className="relative mx-auto flex max-w-[1400px] flex-col items-start gap-8 px-4 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-gold">The next drop</p>
          <h2 className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-[0.95] font-light">
            Join the list for restocks,
            <span className="italic text-gold"> before they vanish.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton href={WHATSAPP_PREFILL()} target="_blank" variant="gold">
            <MessageCircle size={14} /> Chat on WhatsApp
          </ActionButton>
          <ActionButton
            href="/#collection"
            variant="outline"
            className="!border-ivory/30 !text-ivory hover:!bg-ivory hover:!text-obsidian"
          >
            Back to the edit
          </ActionButton>
        </div>
      </div>
    </section>
  );
}
