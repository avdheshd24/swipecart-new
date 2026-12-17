import type { Quote } from "@/app/actions/checkout";
import { inr } from "@/lib/utils";

export default function Summary({ q, mrpTotal, children }: { q: Quote | null; mrpTotal: number; children?: React.ReactNode }) {
  if (!q) return <div className="card h-48 animate-pulse p-4" />;
  const saved = mrpTotal - q.subtotal + q.discount + q.walletUsed;
  return (
    <div className="card p-4 text-sm">
      <p className="mb-3 font-semibold">Price details</p>
      <Row k="Subtotal" v={inr(q.subtotal)} />
      {q.discount > 0 && <Row k="Coupon discount" v={`− ${inr(q.discount)}`} cls="text-emerald-700" />}
      <Row k="Shipping" v={q.shipping ? inr(q.shipping) : "FREE"} cls={q.shipping ? "" : "text-emerald-700"} />
      {q.codFee > 0 && <Row k="COD charges" v={inr(q.codFee)} />}
      {q.giftWrap > 0 && <Row k="Gift wrap" v={inr(q.giftWrap)} />}
      {q.walletUsed > 0 && <Row k="Wallet" v={`− ${inr(q.walletUsed)}`} cls="text-emerald-700" />}
      <div className="my-2 border-t border-dashed" />
      <Row k={<b className="text-base">Total</b>} v={<b className="text-base">{inr(q.total)}</b>} />
      {saved > 0 && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-center text-xs font-semibold text-emerald-700">You save {inr(saved)} on this order 🎉</p>}
      {children}
    </div>
  );
}
function Row({ k, v, cls = "" }: { k: React.ReactNode; v: React.ReactNode; cls?: string }) {
  return <div className={`flex justify-between py-1 ${cls}`}><span>{k}</span><span>{v}</span></div>;
}
