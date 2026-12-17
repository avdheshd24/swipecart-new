"use client";
import { useEffect, useState } from "react";
import { quote, type Quote } from "@/app/actions/checkout";
import type { CartItem } from "@/lib/types";

/** Live server-side pricing of the cart (prices, stock, coupon, shipping). */
export function useQuote(cart: CartItem[], coupon: string | null, opts: { cod?: boolean; giftWrap?: boolean; useWallet?: boolean } = {}) {
  const [q, setQ] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const sig = JSON.stringify([cart.map((c) => [c.productId, c.variantId, c.quantity, c.customization, c.addOns]), coupon, opts]);
  useEffect(() => {
    let live = true;
    setLoading(true);
    quote({ lines: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity, customization: c.customization, addOnIds: c.addOns?.map((a) => a.id) })), coupon, ...opts })
      .then((r) => { if (live) { setQ(r); setLoading(false); } });
    return () => { live = false; };
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return { q, loading };
}
