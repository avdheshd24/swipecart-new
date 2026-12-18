"use client";
import { useSettings } from "@/components/SettingsProvider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, MapPin, Plus, CreditCard, Banknote, Gift, Loader2, Truck, AlertTriangle, Lock, Wallet } from "lucide-react";
import type { Address } from "@prisma/client";
import { useStore } from "@/lib/store";
import { inr, cn } from "@/lib/utils";
import { estimateDelivery } from "@/lib/delivery";
import AddressForm from "@/components/AddressForm";
import CouponBox, { type CouponInfo } from "@/components/CouponBox";
import Summary from "@/components/Summary";
import CustomSummary from "@/components/CustomSummary";
import { useQuote } from "@/components/useQuote";
import { placeOrder, verifyPayment } from "@/app/actions/checkout";
import Img from "@/components/Img";

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void } } }

function loadRazorpay() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true); s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export default function CheckoutClient({ user, addresses, coupons, online }: {
  user: { name: string; phone: string }; addresses: Address[]; coupons: CouponInfo[]; online: boolean;
}) {
  const router = useRouter();
  const settings = useSettings();
  const { cart, coupon, clearCart, setPincode } = useStore();
  const [mounted, setMounted] = useState(false);
  const [addrId, setAddrId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "");
  const [adding, setAdding] = useState(addresses.length === 0);
  const [pay, setPay] = useState<"COD" | "RAZORPAY">(online ? "RAZORPAY" : "COD");
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMsg, setGiftMsg] = useState("");
  const [useWallet, setUseWallet] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);

  const { q } = useQuote(mounted ? cart : [], coupon?.code ?? null, { cod: pay === "COD", giftWrap, useWallet });
  const addr = addresses.find((a) => a.id === addrId);
  const deliv = addr ? estimateDelivery(addr.pincode) : null;
  const hasCustom = cart.some((c) => c.customization);
  useEffect(() => { if (addr) setPincode(addr.pincode); }, [addr, setPincode]);
  useEffect(() => { if (deliv && !deliv.cod && pay === "COD" && online) setPay("RAZORPAY"); }, [deliv, pay, online]);

  if (!mounted) return <div className="container-x py-10"><div className="card h-64 animate-pulse" /></div>;
  if (!cart.length) return (
    <div className="container-x py-24 text-center">
      <h1 className="text-2xl font-bold">Your cart is empty</h1>
      <Link href="/shop" className="btn-primary mt-4">Shop now</Link>
    </div>
  );

  const mrpTotal = cart.reduce((a, c) => a + Math.max(c.mrp, c.unitPrice) * c.quantity, 0);

  async function submit() {
    if (!addrId) { setErr("Please add a delivery address"); return; }
    setPlacing(true); setErr(null);
    const r = await placeOrder({
      lines: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity, customization: c.customization, addOnIds: c.addOns?.map((a) => a.id) })),
      coupon: q?.coupon?.ok ? coupon?.code : null, addressId: addrId, paymentMethod: pay, giftWrap, giftMessage: giftMsg, useWallet,
    });
    if ("error" in r) { setErr(r.error); setPlacing(false); return; }
    if (!r.razorpay) { clearCart(); router.push(`/order/${r.orderNumber}`); return; }

    const ok = await loadRazorpay();
    if (!ok || !window.Razorpay) { setErr("Could not load payment gateway"); setPlacing(false); return; }
    const rz = new window.Razorpay({
      key: r.razorpay.key, amount: r.razorpay.amount, currency: "INR", name: "Swipecart", description: `Order ${r.orderNumber}`,
      order_id: r.razorpay.orderId, prefill: { name: r.razorpay.name, email: r.razorpay.email, contact: r.razorpay.phone }, theme: { color: "#e11d48" },
      handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const v = await verifyPayment({ orderNumber: r.orderNumber, ...resp });
        clearCart();
        router.push(`/order/${r.orderNumber}${v.ok ? "" : "?payment=failed"}`);
      },
      modal: { ondismiss: () => { clearCart(); router.push(`/order/${r.orderNumber}?payment=pending`); } },
    });
    rz.open();
  }

  return (
    <div className="container-x py-8">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold"><Lock className="size-5 text-emerald-600" />Secure checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {/* 1. Address */}
          <Step n={1} title="Delivery address" done={!!addr && !adding}>
            {addresses.length > 0 && !adding && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <label key={a.id} className={cn("cursor-pointer rounded-xl border-2 p-3 text-sm transition", addrId === a.id ? "border-brand-600 bg-brand-50/40" : "border-zinc-200")}>
                    <input type="radio" name="addr" className="hidden" checked={addrId === a.id} onChange={() => setAddrId(a.id)} />
                    <div className="mb-1 flex items-center gap-2"><b>{a.fullName}</b><span className="chip py-0 text-[10px]">{a.label}</span>{a.isDefault && <span className="text-[10px] text-zinc-500">Default</span>}</div>
                    <p className="text-zinc-600">{[a.line1, a.line2, a.landmark, `${a.city}, ${a.state} – ${a.pincode}`].filter(Boolean).join(", ")}</p>
                    <p className="mt-1 text-zinc-600">📞 {a.phone}</p>
                  </label>
                ))}
                <button onClick={() => setAdding(true)} className="flex min-h-28 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 text-sm font-semibold text-zinc-600 hover:border-brand-500 hover:text-brand-600"><Plus className="size-4" />Add new address</button>
              </div>
            )}
            {adding && (
              <AddressForm
                initial={{ fullName: user.name, phone: user.phone }}
                onCancel={addresses.length ? () => setAdding(false) : undefined}
                onSaved={(id) => { setAddrId(id); setAdding(false); router.refresh(); }}
              />
            )}
            {deliv && !adding && (
              <p className={cn("mt-3 flex items-center gap-2 text-sm", deliv.serviceable ? "text-emerald-700" : "text-rose-600")}>
                <Truck className="size-4" />{deliv.serviceable ? `Estimated delivery by ${deliv.date}${hasCustom ? " (+1–2 days for personalised items)" : ""}` : deliv.message}
              </p>
            )}
          </Step>

          {/* 2. Review items */}
          <Step n={2} title={`Review items (${cart.length})`} done>
            <ul className="divide-y">
              {cart.map((i) => (
                <li key={i.key} className="flex gap-3 py-3">
                  <span className="relative block shrink-0 overflow-hidden size-16 rounded-lg bg-zinc-100"><Img src={i.image} alt="" sizes="128px" /></span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-xs text-zinc-500">{[i.color, i.size, `Qty ${i.quantity}`].filter(Boolean).join(" · ")}</p>
                    <CustomSummary c={i.customization} addOns={i.addOns} />
                  </div>
                  <span className="text-sm font-semibold">{inr(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 rounded-xl bg-zinc-50 p-3">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="accent-brand-600" /><Gift className="size-4 text-brand-600" />Add gift wrap (+₹{settings.giftWrapFee})</label>
              <textarea value={giftMsg} onChange={(e) => setGiftMsg(e.target.value)} maxLength={300} rows={2} placeholder="Gift message (optional) — we'll print it on a card" className="input mt-2" />
            </div>
          </Step>

          {/* 3. Payment */}
          <Step n={3} title="Payment method" done={false}>
            <div className="space-y-2">
              {online && (
                <PayOpt on={pay === "RAZORPAY"} onClick={() => setPay("RAZORPAY")} icon={<CreditCard className="size-5" />} title="UPI / Cards / Netbanking / Wallets" sub="Pay securely via Razorpay" />
              )}
              {settings.codEnabled && <PayOpt on={pay === "COD"} disabled={!!deliv && !deliv.cod} onClick={() => setPay("COD")} icon={<Banknote className="size-5" />} title="Cash on Delivery" sub={deliv && !deliv.cod ? "Not available for this pincode" : settings.codFee ? `₹${settings.codFee} COD handling fee applies` : "No extra charges"} />}
              {!online && <p className="text-xs text-zinc-500">Online payment is currently unavailable.</p>}
            </div>
          </Step>
        </div>

        <div className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <CouponBox q={q} available={coupons} />
          {q && q.walletBalance > 0 && (
            <label className="card flex cursor-pointer items-center gap-3 p-4 text-sm">
              <input type="checkbox" checked={useWallet} onChange={(e) => setUseWallet(e.target.checked)} className="size-4 accent-brand-600" />
              <span className="flex-1"><b>Use wallet balance</b><br /><span className="text-xs text-zinc-600">{inr(q.walletBalance)} available · up to {inr(q.walletMax)} usable on this order</span></span>
              <Wallet className="size-5 text-brand-600" />
            </label>
          )}
          <Summary q={q} mrpTotal={mrpTotal}>
            {q?.errors.map((e) => <p key={e} className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800"><AlertTriangle className="size-4" />{e}</p>)}
            {err && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">{err}</p>}
            <button onClick={submit} disabled={placing || !addr || adding || !q || q.errors.length > 0 || (deliv != null && !deliv.serviceable)} className="btn-primary mt-4 hidden w-full py-3.5 text-base lg:flex">
              {placing ? <Loader2 className="size-5 animate-spin" /> : null}
              {pay === "COD" ? `Place order · ${q ? inr(q.total) : ""}` : `Pay ${q ? inr(q.total) : ""}`}
            </button>
            <p className="mt-2 text-center text-[11px] text-zinc-500">By placing the order you agree to our <Link href="/pages/terms" className="underline">terms</Link>.</p>
          </Summary>
        </div>
      </div>
      {/* Phone pay bar */}
      <div className="h-24 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white px-4 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] shadow-[0_-4px_16px_rgba(0,0,0,.08)] lg:hidden">
        <div className="leading-tight"><p className="text-lg font-bold">{q ? inr(q.total) : "…"}</p><p className="text-[11px] text-zinc-500">{pay === "COD" ? "Cash on delivery" : "Pay online"}</p></div>
        <button onClick={submit} disabled={placing || !addr || adding || !q || q.errors.length > 0 || (deliv != null && !deliv.serviceable)} className="app-press btn ml-auto h-12 flex-1 bg-accent-500 text-zinc-900">
          {placing ? <Loader2 className="size-5 animate-spin" /> : null}{pay === "COD" ? "Place order" : "Pay now"}
        </button>
      </div>
    </div>
  );
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 flex items-center gap-3 font-semibold">
        <span className={cn("grid size-7 place-items-center rounded-full text-sm", done ? "bg-emerald-600 text-white" : "bg-zinc-900 text-white")}>{done ? <Check className="size-4" /> : n}</span>
        {title}
        {n === 1 && <MapPin className="ml-auto size-4 text-zinc-400" />}
      </h2>
      {children}
    </section>
  );
}

function PayOpt({ on, onClick, icon, title, sub, disabled }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={cn("flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition disabled:opacity-50", on ? "border-brand-600 bg-brand-50/40" : "border-zinc-200")}>
      <span className={cn("grid size-5 place-items-center rounded-full border-2", on ? "border-brand-600" : "border-zinc-300")}>{on && <span className="size-2.5 rounded-full bg-brand-600" />}</span>
      {icon}
      <span><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-zinc-500">{sub}</span></span>
    </button>
  );
}
