"use client";
import { useActionState } from "react";
import { subscribe } from "@/app/actions/misc";

export default function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, null as null | { ok: boolean; message: string });
  return (
    <form action={action} className="mt-4 flex max-w-sm gap-2">
      <input name="email" type="email" required placeholder="Your email for offers" className="input border-zinc-700 bg-zinc-800 text-white" />
      <button className="btn-primary" disabled={pending}>Subscribe</button>
      {state && <p className={`absolute mt-12 text-xs ${state.ok ? "text-emerald-400" : "text-rose-400"}`}>{state.message}</p>}
    </form>
  );
}
