"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelOrder, requestReturn } from "@/app/actions/account";
import { toast } from "./Toast";

export default function OrderActions({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"cancel" | "return" | null>(null);
  const [reason, setReason] = useState("");
  const [pending, start] = useTransition();
  const canCancel = ["PLACED", "CONFIRMED", "PACKED"].includes(status);
  const canReturn = status === "DELIVERED";
  if (!canCancel && !canReturn) return null;
  const reasons = mode === "cancel"
    ? ["Ordered by mistake", "Found a better price", "Delivery is too late", "Want to change customisation", "Other"]
    : ["Damaged / defective", "Wrong item received", "Size doesn't fit", "Quality not as expected", "Other"];
  return (
    <div className="card p-5">
      {!mode ? (
        <div className="flex gap-3">
          {canCancel && <button onClick={() => setMode("cancel")} className="btn-outline text-rose-600">Cancel order</button>}
          {canReturn && <button onClick={() => setMode("return")} className="btn-outline">Return / replace</button>}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="font-semibold">{mode === "cancel" ? "Why are you cancelling?" : "Why are you returning?"}</p>
          <div className="flex flex-wrap gap-2">{reasons.map((r) => <button key={r} onClick={() => setReason(r)} className={`chip ${reason === r ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>{r}</button>)}</div>
          <div className="flex gap-2">
            <button disabled={!reason || pending} className={mode === "cancel" ? "btn bg-rose-600 text-white" : "btn-dark"} onClick={() => start(async () => {
              const r = mode === "cancel" ? await cancelOrder(orderId, reason) : await requestReturn(orderId, reason);
              toast(r.message, r.ok ? "ok" : "err"); setMode(null); router.refresh();
            })}>Confirm {mode}</button>
            <button onClick={() => setMode(null)} className="btn-ghost">Back</button>
          </div>
        </div>
      )}
    </div>
  );
}
