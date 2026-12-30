import type { Metadata } from "next";
import Checkout from "@/components/Checkout";
import { getZones } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure checkout · MoMo & card",
  description:
    "Guest checkout with MTN MoMo, Telecel Cash, AirtelTigo Money or card. Nationwide delivery or free in-store pickup.",
};

export default async function CheckoutPage() {
  const zones = await getZones();
  return <Checkout zones={zones} />;
}
