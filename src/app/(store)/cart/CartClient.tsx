"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, AlertTriangle } from "lucide-react";
import { useStore } from "@/lib/store";
import { inr } from "@/lib/utils";
import CustomSummary from "@/components/CustomSummary";
import CouponBox, { type CouponInfo } from "@/components/CouponBox";
import Summary from "@/components/Summary";
import { useQuote } from "@/components/useQuote";
import { toggleWishlist } from "@/app/actions/wishlist";
import { toast } from "@/components/Toast";
import Img from "@/components/Img";

export default function CartClient({ coupons }: { coupons: CouponInfo[] }) {
  const { cart, setQty, remove, coupon, wishlist, setWishlist } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { q } = useQuote(mounted ? cart : [], coupon?.code ?? null);
  // The cart lives in this browser (localStorage), so its rows appear after the page starts. The heading
  // is rendered on the server straight away, so the screen paints at once instead of waiting for JavaScript.
  if (!mounted) return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart</h1>
      <div className="card h-64 animate-pulse" aria-busy="true" />
    </div>
  );

  if (!cart.length) return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart</h1>
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <ShoppingBag className="size-16 text-zinc-300" />
        <h2 className="text-lg font-semibold">Your cart is empty</h2>
        <p className="text-sm text-zinc-500">Add something you love.</p>
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
      </div>
    </div>
  );

  const mrpTotal = cart.reduce((a, c) => a + Math.max(c.mrp, c.unitPrice) * c.quantity, 0);
  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart ({cart.length})</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {q?.errors.map((e) => <p key={e} className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><AlertTriangle className="size-4" />{e}</p>)}
          {cart.map((i) => (
            <div key={i.key} className="card flex gap-4 p-4">
              <span className="relative block shrink-0 overflow-hidden size-24 rounded-lg bg-zinc-100 sm:size-28"><Img src={i.image} alt="" sizes="192px" /></span>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${i.slug}`} className="font-medium hover:text-brand-600">{i.name}</Link>
                <p className="text-sm text-zinc-500">{[i.color && `Colour: ${i.color}`, i.size && `Size: ${i.size}`].filter(Boolean).join(" · ")}</p>
                <CustomSummary c={i.customization} addOns={i.addOns} />
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-semibold">{inr(i.unitPrice)}</span>
                  {i.mrp > i.unitPrice && <span className="text-xs text-zinc-400 line-through">{inr(i.mrp)}</span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <div className="flex items-center rounded-lg border">
                    <button className="p-2" onClick={() => setQty(i.key, i.quantity - 1)}><Minus className="size-3.5" /></button>
                    <span className="w-8 text-center text-sm">{i.quantity}</span>
                    <button className="p-2" onClick={() => setQty(i.key, i.quantity + 1)}><Plus className="size-3.5" /></button>
                  </div>
                  <button onClick={() => remove(i.key)} className="flex items-center gap-1 text-sm text-zinc-500 hover:text-rose-600"><Trash2 className="size-4" />Remove</button>
                  {!wishlist.includes(i.productId) && (
                    <button onClick={async () => {
                      const r = await toggleWishlist(i.productId);
                      if (r.login) { toast("Log in to save items", "err"); return; }
                      setWishlist(r.ids!); remove(i.key); toast("Moved to wishlist");
                    }} className="text-sm text-zinc-500 hover:text-brand-600">Move to wishlist</button>
                  )}
                </div>
              </div>
              <span className="hidden font-semibold sm:block">{inr(i.unitPrice * i.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <CouponBox q={q} available={coupons} />
          <Summary q={q} mrpTotal={mrpTotal}>
            <Link href="/checkout" className="btn-primary mt-4 hidden w-full py-3 lg:flex">Proceed to checkout</Link>
          </Summary>
        </div>
      </div>
      {/* Phone checkout bar, above the tab bar */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-[var(--bottom-offset)] z-30 flex items-center gap-3 border-t bg-white px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,.06)] lg:hidden">
        <div className="leading-tight"><p className="text-lg font-bold">{q ? inr(q.total) : "…"}</p><p className="text-[11px] text-zinc-500">{cart.length} item{cart.length === 1 ? "" : "s"} · incl. taxes</p></div>
        <Link href="/checkout" className="app-press btn ml-auto h-12 flex-1 bg-accent-500 text-zinc-900">Checkout</Link>
      </div>
    </div>
  );
}
