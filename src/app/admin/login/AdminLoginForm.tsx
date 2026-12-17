"use client";
import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { adminLogin } from "@/app/actions/auth";

export default function AdminLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(adminLogin, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="username" className="input" /></label>
      <label className="block"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" className="input" /></label>
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button className="btn-dark w-full py-3" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}Sign in to admin</button>
    </form>
  );
}
