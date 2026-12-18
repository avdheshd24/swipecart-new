"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, register } from "@/app/actions/auth";

export default function AuthForm({ mode, next, refCode }: { mode: "login" | "register"; next: string; refCode?: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : register, null);
  const isLogin = mode === "login";
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-600 to-violet-700 p-10 text-white md:flex">
          <div>
            <h2 className="text-3xl font-bold">{isLogin ? "Welcome back!" : "Join Swipecart"}</h2>
            <p className="mt-3 text-white/80">Track orders, save addresses, keep a wishlist and get exclusive member coupons.</p>
          </div>
          <ul className="space-y-2 text-sm text-white/90"><li>✓ Order tracking & history</li><li>✓ Faster checkout with saved addresses</li><li>✓ 10% off your first order with WELCOME10</li></ul>
        </div>
        <form action={action} className="space-y-4 p-8 md:p-10">
          <h1 className="text-2xl font-bold">{isLogin ? "Login" : "Create your account"}</h1>
          <input type="hidden" name="next" value={next} />
          {!isLogin && <Field label="Full name" name="name" autoComplete="name" />}
          <Field label="Email" name="email" type="email" autoComplete="email" />
          {!isLogin && <Field label="Mobile number" name="phone" inputMode="numeric" maxLength={10} autoComplete="tel" />}
          <Field label="Password" name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} />
          {!isLogin && (
            <label className="block"><span className="label">Referral code (optional)</span>
              <input name="ref" defaultValue={refCode} placeholder="e.g. AARAV100" className="input font-mono uppercase" />
              {refCode && <span className="mt-1 block text-xs text-emerald-700">🎉 You&apos;ll get a wallet bonus with this code!</span>}
            </label>
          )}
          {state?.error && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{state.error}</p>}
          <button className="btn-primary w-full py-3" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{isLogin ? "Login" : "Create account"}</button>
          <p className="text-center text-sm text-zinc-600">
            {isLogin ? <>New to Swipecart? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-600">Create an account</Link></>
              : <>Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-600">Login</Link></>}
          </p>
          {/* Demo logins are shown only while developing locally, never on the live site */}
          {isLogin && process.env.NODE_ENV !== "production" && <p className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-500">Local demo login: <b>demo@swipecart.in</b> / demo123</p>}
        </form>
      </div>
    </div>
  );
}
function Field({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block"><span className="label">{label}</span><input required {...p} className="input" /></label>;
}
