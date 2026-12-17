"use client";
import { useActionState, useState } from "react";
import { saveCoupon } from "@/app/actions/admin";

type C = { id: string; code: string; description: string | null; type: string; value: number; minOrder: number; maxDiscount: number | null; usageLimit: number | null; perUser: number; firstOrder: boolean; isActive: boolean; startsAt: string; expiresAt: string } | null;

export default function CouponForm({ c }: { c: C }) {
  const [state, action, pending] = useActionState(saveCoupon, null);
  const [type, setType] = useState(c?.type ?? "PERCENT");
  return (
    <form action={action} className="card h-fit space-y-3 p-5">
      <h2 className="font-semibold">{c ? `Edit ${c.code}` : "Create coupon"}</h2>
      {c && <input type="hidden" name="id" value={c.id} />}
      <L label="Code"><input name="code" required defaultValue={c?.code} className="input font-mono uppercase" placeholder="SUMMER25" /></L>
      <L label="Description (shown to customers)"><input name="description" defaultValue={c?.description ?? ""} className="input" /></L>
      <div className="grid grid-cols-2 gap-2">
        <L label="Type"><select name="type" value={type} onChange={(e) => setType(e.target.value)} className="input"><option value="PERCENT">% off</option><option value="FLAT">Flat ₹ off</option><option value="FREESHIP">Free shipping</option></select></L>
        {type !== "FREESHIP" && <L label={type === "PERCENT" ? "Percent" : "Amount (₹)"}><input name="value" type="number" required defaultValue={c?.value} className="input" /></L>}
        <L label="Min order (₹)"><input name="minOrder" type="number" defaultValue={c?.minOrder ?? 0} className="input" /></L>
        {type === "PERCENT" && <L label="Max discount (₹)"><input name="maxDiscount" type="number" defaultValue={c?.maxDiscount ?? ""} className="input" /></L>}
        <L label="Total uses limit"><input name="usageLimit" type="number" defaultValue={c?.usageLimit ?? ""} placeholder="Unlimited" className="input" /></L>
        <L label="Uses per customer"><input name="perUser" type="number" defaultValue={c?.perUser ?? 1} className="input" /></L>
        <L label="Starts"><input name="startsAt" type="date" defaultValue={c?.startsAt} className="input" /></L>
        <L label="Expires"><input name="expiresAt" type="date" defaultValue={c?.expiresAt} className="input" /></L>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="firstOrder" defaultChecked={c?.firstOrder} className="accent-brand-600" />First order only</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="accent-brand-600" />Active</label>
      {state && <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-rose-600"}`}>{state.message}</p>}
      <div className="flex gap-2"><button className="btn-primary" disabled={pending}>Save coupon</button>{c && <a href="/admin/coupons" className="btn-ghost">New</a>}</div>
    </form>
  );
}
function L({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="label">{label}</span>{children}</label>; }
