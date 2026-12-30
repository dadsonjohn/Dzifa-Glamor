"use client";

import { useCallback } from "react";
import { useStore } from "@/components/providers";
import { formatMoney, type Currency } from "@/lib/pricing";

/** Currency-aware money formatter bound to the live switcher state. */
export function useMoney() {
  const { currency, rate, hydrated } = useStore();
  const active: Currency = hydrated ? currency : "GHS";
  return useCallback(
    (pesewas: number, opts: { hideCents?: boolean } = {}) =>
      formatMoney(pesewas, active, rate, opts),
    [active, rate],
  );
}
