import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppFab from "@/components/WhatsAppFab";
import { StoreProvider } from "@/components/providers";
import { getSetting, getZones } from "@/lib/catalog";
import { DEFAULT_EXCHANGE_RATE } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — Fashion, Apparel & Glamour Retail · Accra`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Dzifa's Glamour — editorial ready-to-wear, Ankara couture and fine gold, cut and sewn in Accra. Sizes S–XX, nationwide delivery, in-store pickup, MTN MoMo & card checkout in ₵ Cedis or $ USD.",
  keywords: [
    "Dzifa's Glamour",
    "Ghana fashion",
    "Accra boutique",
    "Ankara couture",
    "ready to wear Ghana",
    "MTN MoMo fashion store",
  ],
  openGraph: {
    title: `${SITE.name} — Glamour, tailored in Accra`,
    description:
      "Fifteen signature pieces. Sizes S–XX. Nationwide delivery & in-store pickup. Pay with MoMo or card.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [zones, rate] = await Promise.all([
    getZones(),
    getSetting<number>("exchange_rate", DEFAULT_EXCHANGE_RATE),
  ]);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.pexels.com" />
        {/* eslint-disable-next-line react/no-danger */}
        <style
          dangerouslySetInnerHTML={{
            __html: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');`,
          }}
        />
      </head>
      <body className="bg-ivory text-obsidian antialiased">
        <StoreProvider initialZones={zones} initialRate={rate}>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFab />
        </StoreProvider>
      </body>
    </html>
  );
}
