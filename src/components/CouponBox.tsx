"use client";
import { useState } from "react";
import { Tag, X, ChevronDown } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Quote } from "@/app/actions/checkout";

export type CouponInfo = { code: string; description: string | null; minOrder: number };

export default function CouponBox({ q, available }: { q: Quote | null; available: CouponInfo[] }) {
  const { coupon, setCoupon } = useStore();
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const result = q?.coupon;
  const apply = (c: string) => { setCoupon({ code: c.toUpperCase(), discount: 0, freeShipping: false, message: "" }); setCode(""); };

  return (
    <div className="card p-4">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Tag className="size-4" />Coupons & offers</p>
      {coupon ? (
        <div className={`flex items-center justify-between rounded-lg border-2 border-dashed px-3 py-2 ${result?.ok ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}>
          <div>
            <p className="font-mono font-bold">{coupon.code}</p>
            <p className={`text-xs ${result?.ok ? "text-emerald-700" : "text-rose-700"}`}>{result ? result.message : "Checking…"}</p>
          </div>
          <button onClick={() => setCoupon(null)} className="text-zinc-500"><X className="size-4" /></button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) apply(code); }} className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter coupon code" className="input font-mono uppercase" />
          <button className="btn-dark">Apply</button>
        </form>
      )}
      {available.length > 0 && (
        <>
          <button onClick={() => setShow((s) => !s)} className="mt-2 flex items-center gap-1 text-xs font-semibold text-brand-600">View available coupons <ChevronDown className={`size-3 transition ${show ? "rotate-180" : ""}`} /></button>
          {show && (
            <ul className="mt-2 space-y-2">
              {available.map((c) => (
                <li key={c.code} className="flex items-center justify-between rounded-lg bg-zinc-50 p-2">
                  <div><p className="font-mono text-sm font-bold">{c.code}</p><p className="text-xs text-zinc-500">{c.description}</p></div>
                  <button onClick={() => apply(c.code)} className="text-xs font-bold text-brand-600">APPLY</button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
