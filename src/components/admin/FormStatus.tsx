"use client";
import { CheckCircle2, AlertCircle } from "lucide-react";
export default function FormStatus({ state }: { state: { ok?: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
      {state.ok ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}{state.message}
    </p>
  );
}
