"use client";
import { useState } from "react";
import { MapPin, X, LocateFixed, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { locateMe } from "@/lib/geo";

export default function LocationPicker({ onClose }: { onClose: () => void }) {
  const { pincode, setPincode } = useStore();
  const [pin, setPin] = useState(pincode);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(p: string) {
    setBusy(true); setMsg(null);
    const d = await fetch(`/api/pincode/${p}`).then((r) => r.json());
    setBusy(false);
    if (!d.serviceable) { setMsg(d.message); return; }
    setPincode(p);
    setMsg(`✓ ${d.city ? d.city + ", " : ""}${d.message}`);
    setTimeout(onClose, 900);
  }

  return (
    <div className="fixed inset-0 z-50 grid items-end bg-black/40 sm:place-items-center sm:p-4" onClick={onClose}>
      <div className="sheet-up w-full rounded-t-3xl bg-white p-5 pb-[calc(env(safe-area-inset-bottom)+20px)] sm:max-w-sm sm:rounded-2xl sm:pb-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold"><MapPin className="size-5 text-brand-600" />Choose delivery location</h3>
          <button onClick={onClose}><X className="size-5" /></button>
        </div>
        <p className="mb-3 text-xs text-zinc-500">Delivery dates and Cash on Delivery availability depend on your pincode.</p>
        <form onSubmit={(e) => { e.preventDefault(); check(pin); }} className="flex gap-2">
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Enter 6-digit pincode" className="input" />
          <button className="btn-dark" disabled={pin.length !== 6 || busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Apply"}</button>
        </form>
        <button
          onClick={async () => {
            setBusy(true); setMsg(null);
            try { const a = await locateMe(); setPin(a.pincode); if (a.pincode) await check(a.pincode); else setMsg("Couldn't find a pincode here"); }
            catch (e) { setMsg((e as Error).message); }
            setBusy(false);
          }}
          className="btn-ghost mt-2 w-full text-brand-600"
        >
          <LocateFixed className="size-4" /> Use my current location
        </button>
        {msg && <p className="mt-2 text-sm">{msg}</p>}
      </div>
    </div>
  );
}
