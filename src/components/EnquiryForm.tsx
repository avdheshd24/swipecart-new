"use client";
import { useActionState, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function EnquiryForm({ type: initialType, product }: { type: "PRODUCT" | "BULK" | "GENERAL"; product?: { id: string; name: string } | null }) {
  const [state, action, pending] = useActionState(submitEnquiry, null);
  const [type, setType] = useState(initialType);
  const me = useStore((s) => s.me);
  if (state?.ok) return <div className="py-10 text-center"><CheckCircle2 className="mx-auto size-12 text-emerald-600" /><p className="mt-3 font-semibold">{state.message}</p></div>;
  return (
    <form action={action} className="space-y-3">
      {!product && (
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Enquiry type">
          {(["GENERAL", "BULK"] as const).map((t) => (
            <button type="button" role="radio" aria-checked={type === t} key={t} onClick={() => setType(t)} className={cn("rounded-lg border-2 p-2 text-sm font-medium", type === t ? "border-brand-600 bg-brand-50" : "border-zinc-200")}>
              {t === "BULK" ? "Bulk / corporate" : "General question"}
            </button>
          ))}
        </div>
      )}
      <input type="hidden" name="type" value={type} />
      {product && <><input type="hidden" name="productId" value={product.id} /><p className="rounded-lg bg-zinc-50 p-2 text-sm">About: <b>{product.name}</b></p></>}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="block"><span className="label">Your name *</span><input name="name" required defaultValue={me?.name ?? ""} autoComplete="name" className="input" /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className="label">Mobile *</span><input name="phone" required inputMode="numeric" maxLength={10} autoComplete="tel" className="input" /></label>
        <label className="block"><span className="label">{type === "BULK" ? "Quantity *" : "Quantity"}</span><input name="quantity" type="number" min={1} required={type === "BULK"} className="input" /></label>
      </div>
      <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" className="input" /></label>
      <label className="block"><span className="label">Message *</span><textarea name="message" required rows={5} placeholder={type === "BULK" ? "Products, quantity, logo/print details, delivery date, budget…" : "How can we help?"} className="input" /></label>
      {state && !state.ok && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{state.message}</p>}
      <button className="btn-primary w-full py-3" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}Send enquiry</button>
    </form>
  );
}
