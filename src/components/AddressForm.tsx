"use client";
import { useState } from "react";
import { LocateFixed, Loader2 } from "lucide-react";
import { saveAddress } from "@/app/actions/account";
import { locateMe } from "@/lib/geo";
import { cn } from "@/lib/utils";

export type Addr = {
  id?: string; label: string; fullName: string; phone: string; line1: string; line2?: string | null; landmark?: string | null;
  city: string; state: string; pincode: string; isDefault?: boolean; lat?: number | null; lng?: number | null;
};

const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

export default function AddressForm({ initial, onSaved, onCancel }: { initial?: Partial<Addr>; onSaved: (id: string) => void; onCancel?: () => void }) {
  const [a, setA] = useState<Addr>({ label: "Home", fullName: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "", ...initial } as Addr);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const set = (k: keyof Addr, v: string | boolean | number) => setA((s) => ({ ...s, [k]: v }));

  async function lookupPin(pin: string) {
    if (pin.length !== 6) return;
    const d = await fetch(`/api/pincode/${pin}`).then((r) => r.json());
    if (!d.serviceable) setErr(d.message); else setErr(null);
    setA((s) => ({ ...s, city: s.city || d.city, state: s.state || d.state }));
  }

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr(null);
        const r = await saveAddress(a as unknown as Record<string, unknown>);
        setBusy(false);
        if (r.ok) onSaved(r.id); else setErr(r.message);
      }}
    >
      <button type="button" disabled={locating} onClick={async () => {
        setLocating(true); setErr(null);
        try {
          const g = await locateMe();
          setA((s) => ({ ...s, pincode: g.pincode || s.pincode, city: g.city || s.city, state: STATES.find((x) => x.toLowerCase() === g.state.toLowerCase()) ?? (g.state || s.state), line2: g.line || s.line2, lat: g.lat, lng: g.lng }));
        } catch (e) { setErr((e as Error).message); }
        setLocating(false);
      }} className="btn-outline w-full text-brand-600">
        {locating ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />} Use my current location
      </button>
      <div className="grid gap-3 sm:grid-cols-2">
        <F label="Full name"><input required value={a.fullName} onChange={(e) => set("fullName", e.target.value)} className="input" /></F>
        <F label="Mobile number"><input required value={a.phone} inputMode="numeric" maxLength={10} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} className="input" /></F>
        <F label="Pincode"><input required value={a.pincode} inputMode="numeric" maxLength={6} onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); set("pincode", v); lookupPin(v); }} className="input" /></F>
        <F label="City / District"><input required value={a.city} onChange={(e) => set("city", e.target.value)} className="input" /></F>
        <F label="House no., building, street" wide><input required value={a.line1} onChange={(e) => set("line1", e.target.value)} className="input" /></F>
        <F label="Area, locality (optional)" wide><input value={a.line2 ?? ""} onChange={(e) => set("line2", e.target.value)} className="input" /></F>
        <F label="Landmark (optional)"><input value={a.landmark ?? ""} onChange={(e) => set("landmark", e.target.value)} className="input" /></F>
        <F label="State">
          <select required value={a.state} onChange={(e) => set("state", e.target.value)} className="input">
            <option value="">Select state</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </F>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {["Home", "Work", "Other"].map((l) => (
          <button type="button" key={l} onClick={() => set("label", l)} className={cn("chip", a.label === l && "border-zinc-900 bg-zinc-900 text-white")}>{l}</button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm"><input type="checkbox" checked={!!a.isDefault} onChange={(e) => set("isDefault", e.target.checked)} className="accent-brand-600" />Make default</label>
      </div>
      {err && <p className="text-sm text-rose-600">{err}</p>}
      <div className="flex gap-2">
        <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" />}Save address</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>}
      </div>
    </form>
  );
}
function F({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return <label className={wide ? "sm:col-span-2" : ""}><span className="label">{label}</span>{children}</label>;
}
