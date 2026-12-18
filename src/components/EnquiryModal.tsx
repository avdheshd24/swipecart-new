"use client";
import { useActionState, useEffect } from "react";
import { X, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { useStore } from "@/lib/store";

const WA = process.env.NEXT_PUBLIC_WHATSAPP;

export default function EnquiryModal({ onClose, product, details, type = "PRODUCT" }: {
  onClose: () => void; product?: { id: string; name: string }; details?: string; type?: "PRODUCT" | "BULK" | "GENERAL";
}) {
  const [state, action, pending] = useActionState(submitEnquiry, null);
  const me = useStore((s) => s.me);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid items-end bg-black/50 sm:place-items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="enq-title" className="sheet-up max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 pb-[calc(env(safe-area-inset-bottom)+24px)] sm:max-w-lg sm:rounded-2xl sm:pb-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="enq-title" className="text-lg font-bold">Send an enquiry</h2>
            {product && <p className="text-sm text-zinc-600">About: <b>{product.name}</b></p>}
          </div>
          <button aria-label="Close" onClick={onClose}><X className="size-5" /></button>
        </div>
        {state?.ok ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            <p className="mt-3 font-semibold">{state.message}</p>
            <button onClick={onClose} className="btn-dark mt-4">Close</button>
          </div>
        ) : (
          <form action={action} className="space-y-3">
            <input type="hidden" name="type" value={type} />
            {product && <input type="hidden" name="productId" value={product.id} />}
            {details && <input type="hidden" name="details" value={details} />}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="label">Your name *</span><input name="name" required defaultValue={me?.name ?? ""} autoComplete="name" className="input" /></label>
              <label className="block"><span className="label">Mobile number *</span><input name="phone" required inputMode="numeric" maxLength={10} autoComplete="tel" className="input" /></label>
              <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" className="input" /></label>
              <label className="block"><span className="label">Quantity</span><input name="quantity" type="number" min={1} placeholder="e.g. 50" className="input" /></label>
            </div>
            <label className="block"><span className="label">Message *</span>
              <textarea name="message" required rows={4} className="input" defaultValue={type === "BULK" ? "Hi, I'd like a quote for a bulk order. " : ""} placeholder="Customisation details, delivery date, budget…" />
            </label>
            {details && <p className="rounded-lg bg-zinc-50 p-2 text-xs text-zinc-600">Your selection will be attached: {details}</p>}
            {state && !state.ok && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{state.message}</p>}
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary flex-1" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}Send enquiry</button>
              {WA && (
                <a target="_blank" rel="noopener" className="btn flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                  href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hi Swipecart! I have a question${product ? ` about "${product.name}"` : ""}. ${details ?? ""}`)}`}>
                  <MessageCircle className="size-4" />WhatsApp us
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
