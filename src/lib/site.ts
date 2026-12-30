/* ============================================================
   Brand constants — single source of truth for contact details
   ============================================================ */

export const SITE = {
  name: "Dzifa's Glamour",
  shortName: "Dzifa's",
  monogram: "DG",
  tagline: "Glamour, tailored in Accra.",
  mission:
    "Editorial-ready ready-to-wear, Ankara couture and fine gold — cut, sewn and styled in Accra for women who arrive.",
  email: "Prettycardi92@gmail.com",
  phoneDisplay: "+233 53 859 4808",
  phoneShort: "0538594808",
  whatsapp: "233538594808",
  whatsappLink: "https://wa.me/233538594808",
  instagram: "https://instagram.com/dzifas_glamour",
  tiktok: "https://tiktok.com/@dzifas_glamour",
  socialHandle: "@Dzifa's_glamour",
  mapsLink: "https://www.google.com/maps/search/Dzifa%27s+Glamour+Accra+Ghana",
  addressLine: "Dzifa's Glamour Boutique · East Legon, Accra, Ghana",
  pickupNote: "Pickup daily 10am – 7pm at Dzifa's Glamour",
  processingNotice: "Orders are processed within 2–3 business days",
  paystackPublicKey:
    process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? "pk_test_sandbox_dzifas_glamour",
} as const;

export const WHATSAPP_PREFILL = (productName?: string) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    productName
      ? `Hi Dzifa's Glamour! I'd love styling help with ${productName} — is it available in my size?`
      : "Hi Dzifa's Glamour! I'd love some styling help with your collection.",
  )}`;

export const NAV_LINKS = [
  { label: "Collection", href: "/#collection" },
  { label: "Editorial", href: "/#editorial" },
  { label: "Fulfillment", href: "/#fulfillment" },
  { label: "Concierge", href: "/#concierge" },
] as const;
