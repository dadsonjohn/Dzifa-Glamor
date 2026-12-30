"use client";

import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Monogram } from "@/components/brand";
import { useStore } from "@/components/providers";
import { SITE } from "@/lib/site";

export default function Footer() {
  const { pushToast } = useStore();
  const [email, setEmail] = useState("");

  return (
    <footer className="relative overflow-hidden border-t border-gold/15 bg-obsidian pt-16 pb-8 text-ivory">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="grid gap-10 border-b border-ivory/10 pb-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-3">
              <Monogram className="h-11 w-11 text-gold" />
              <div>
                <p className="font-display text-xl tracking-[0.14em] uppercase">
                  Dzifa&rsquo;s
                </p>
                <p className="text-[9px] font-bold tracking-[0.42em] text-ivory/55 uppercase">
                  Glamour
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-xs text-[12.5px] leading-relaxed text-ivory/55">
              {SITE.tagline} Ready-to-wear, Ankara couture and fine gold — cut and
              sewn in Accra, shipped across Ghana.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["MTN MoMo", "Telecel Cash", "AirtelTigo Money", "Visa · Mastercard"].map(
                (m) => (
                  <span
                    key={m}
                    className="rounded-full border border-ivory/15 px-3 py-1.5 text-[9px] font-semibold tracking-[0.14em] text-ivory/60 uppercase"
                  >
                    {m}
                  </span>
                ),
              )}
            </div>
          </div>

          <FooterCol
            title="Shop"
            links={[
              { label: "The Signature Edit", href: "/#collection" },
              { label: "Dresses", href: "/shop?cat=Dresses" },
              { label: "Sets & Kaftans", href: "/shop?cat=Sets%20%26%20Kaftans" },
              { label: "Outerwear", href: "/shop?cat=Outerwear" },
              { label: "Bags & Jewellery", href: "/shop?cat=Jewellery" },
            ]}
          />
          <FooterCol
            title="Support"
            links={[
              { label: "Delivery & Pickup", href: "/#fulfillment" },
              { label: "Size Guide", href: "/product/ama-silk-slip-dress#size-selector" },
              { label: "Care Instructions", href: "/#editorial" },
              {
                label: "Track My Order",
                href: `${SITE.whatsappLink}?text=${encodeURIComponent(
                  "Hi Dzifa's Glamour, I'd like an update on my order.",
                )}`,
              },
              { label: "Admin", href: "/admin" },
            ]}
          />

          <div>
            <p className="text-[10px] font-bold tracking-[0.24em] text-gold uppercase">
              Stay in the list
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.includes("@")) {
                  pushToast({ title: "Check your email", body: "Enter a valid address." });
                  return;
                }
                pushToast({
                  title: "You're on the list",
                  body: `Restock alerts to ${email}`,
                });
                setEmail("");
              }}
              className="mt-4 flex items-center gap-2 rounded-full border border-ivory/20 p-1.5 focus-within:border-gold"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[13px] text-ivory placeholder:text-ivory/35 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-obsidian transition-transform hover:scale-105"
              >
                <ArrowRight size={15} />
              </button>
            </form>

            <ul className="mt-6 space-y-2.5 text-[12.5px] text-ivory/60">
              <li className="flex items-center gap-2">
                <Phone size={13} className="text-gold" />
                <a href={`tel:${SITE.phoneShort}`} className="link-underline">
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={13} className="text-gold" />
                <a href={`mailto:${SITE.email}`} className="link-underline break-all">
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={13} className="mt-0.5 shrink-0 text-gold" />
                <a href={SITE.mapsLink} target="_blank" rel="noreferrer" className="link-underline">
                  {SITE.addressLine}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle size={13} className="text-gold" />
                {SITE.socialHandle}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-[10px] tracking-[0.14em] text-ivory/40 uppercase sm:flex-row">
          <p>© {new Date().getFullYear()} Dzifa&rsquo;s Glamour · Accra, Ghana</p>
          <p className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-gold" />
            {SITE.processingNotice}
          </p>
          <div className="flex items-center gap-4">
            <a href={SITE.instagram} target="_blank" rel="noreferrer" className="link-underline hover:text-ivory">
              Instagram
            </a>
            <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="link-underline hover:text-ivory">
              TikTok
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-[10px] font-bold tracking-[0.24em] text-gold uppercase">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="link-underline text-[12.5px] text-ivory/60 transition-colors hover:text-ivory"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
