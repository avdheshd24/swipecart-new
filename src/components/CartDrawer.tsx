"use client";
import { useSettings } from "./SettingsProvider";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useStore, cartSubtotal } from "@/lib/store";
import { inr } from "@/lib/utils";
import CustomSummary from "./CustomSummary";
import Img from "@/components/Img";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, remove } = useStore();
  const { freeShipAbove } = useSettings();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !cartOpen) return null;
  const sub = cartSubtotal(cart);
  const toFree = Math.max(0, freeShipAbove - sub);
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold">Your cart ({cart.length})</h2>
          <button onClick={() => setCartOpen(false)}><X /></button>
        </div>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="size-12 text-zinc-300" />
            <p className="font-medium">Your cart is empty</p>
            <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-primary">Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
              {toFree > 0 ? <>Add <b>{inr(toFree)}</b> more for <b>FREE shipping</b></> : <>🎉 You&apos;ve unlocked <b>FREE shipping</b></>}
              <div className="mt-1 h-1.5 rounded bg-emerald-100"><div className="h-full rounded bg-emerald-500" style={{ width: `${Math.min(100, (sub / 499) * 100)}%` }} /></div>
            </div>
            <ul className="flex-1 divide-y overflow-y-auto">
              {cart.map((i) => (
                <li key={i.key} className="flex gap-3 p-4">
                  <span className="relative block shrink-0 overflow-hidden size-20 rounded-lg bg-zinc-100"><Img src={i.image} alt="" sizes="160px" /></span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${i.slug}`} onClick={() => setCartOpen(false)} className="line-clamp-2 text-sm font-medium">{i.name}</Link>
                    <p className="text-xs text-zinc-500">{[i.color, i.size].filter(Boolean).join(" · ")}</p>
                    <CustomSummary c={i.customization} addOns={i.addOns} />
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border">
                        <button className="p-1.5" onClick={() => setQty(i.key, i.quantity - 1)}><Minus className="size-3" /></button>
                        <span className="w-6 text-center text-sm">{i.quantity}</span>
                        <button className="p-1.5" onClick={() => setQty(i.key, i.quantity + 1)}><Plus className="size-3" /></button>
                      </div>
                      <span className="font-semibold">{inr(i.unitPrice * i.quantity)}</span>
                      <button onClick={() => remove(i.key)} className="text-zinc-400 hover:text-rose-600"><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t p-4">
              <div className="mb-3 flex justify-between font-semibold"><span>Subtotal</span><span>{inr(sub)}</span></div>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={() => setCartOpen(false)} className="btn-outline">View cart</Link>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-primary">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
