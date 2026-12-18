"use client";
import { useActionState, useState } from "react";
import { Loader2, Lock, Mail, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import { adminLogin } from "@/app/actions/auth";

export default function AdminLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(adminLogin, null);
  const [show, setShow] = useState(false);
  const field = "h-12 w-full rounded-xl border border-zinc-300 bg-white pl-11 pr-3 text-base outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700">Email</span>
        <span className="relative block">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-zinc-400" aria-hidden />
          <input name="email" type="email" required autoComplete="username" inputMode="email" placeholder="you@swipecart.in" className={field} />
        </span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-700">Password</span>
        <span className="relative block">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-zinc-400" aria-hidden />
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••" className={`${field} pr-12`} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100">
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </span>
      </label>
      {state?.error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"><AlertCircle className="size-4 shrink-0" />{state.error}</p>}
      <button className="btn-primary h-12 w-full text-base" disabled={pending}>
        {pending ? <Loader2 className="size-5 animate-spin" /> : null}{pending ? "Signing in…" : <>Sign in <ArrowRight className="size-5" /></>}
      </button>
    </form>
  );
}
