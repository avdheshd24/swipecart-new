import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { redirect } from "next/navigation";
import { ArrowLeft, Package, BarChart3, Boxes, MessageSquare, ShieldCheck } from "lucide-react";
import { getUser } from "@/lib/auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

const FEATURES = [
  [Package, "Orders & shipping", "Update status, AWB and tracking in one tap"],
  [Boxes, "Products & stock", "Colours, sizes, photos and low-stock alerts"],
  [MessageSquare, "Enquiries & customers", "Bulk quotes, wallet and referrals"],
  [BarChart3, "Live traffic", "Visitors right now, today and top pages"],
] as const;

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ next?: string; denied?: string }> }) {
  const sp = await searchParams;
  const u = await getUser();
  if (u?.role === "ADMIN") redirect("/admin");
  const demo = process.env.NODE_ENV !== "production";
  return (
    <div className="min-h-dvh bg-zinc-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel (desktop) / brand header (phone) */}
      <aside className="relative overflow-hidden bg-brand-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/10" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-accent-500/20" aria-hidden />
        <div className="relative flex h-full flex-col px-6 pb-20 pt-[calc(env(safe-area-inset-top)+20px)] lg:justify-between lg:p-12">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2"><Logo variant="white" className="h-9 w-auto lg:h-10" /><span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">Admin</span></span>
            <Link href="/" className="flex items-center gap-1 text-sm text-white/80 hover:text-white"><ArrowLeft className="size-4" />Store</Link>
          </div>
          <div className="mt-6 lg:mt-0">
            <h1 className="text-2xl font-bold leading-tight lg:text-4xl">Manage your whole store<br className="hidden lg:block" /> from one place</h1>
            <p className="mt-2 text-sm text-white/80 lg:mt-4 lg:max-w-md lg:text-base">Works the same on your phone and your computer.</p>
            <ul className="mt-8 hidden max-w-md space-y-4 lg:block">
              {FEATURES.map(([Icon, t, d]) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15"><Icon className="size-5" aria-hidden /></span>
                  <span><b className="block">{t}</b><span className="text-sm text-white/75">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <p className="hidden text-sm text-white/60 lg:block">© {new Date().getFullYear()} Swipecart.in</p>
        </div>
      </aside>

      {/* Form */}
      <main className="relative -mt-12 flex justify-center px-4 pb-10 lg:mt-0 lg:items-center lg:p-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-zinc-900/5 ring-1 ring-zinc-100 sm:p-8 lg:shadow-none lg:ring-0">
          <h2 className="text-2xl font-bold">Welcome back 👋</h2>
          <p className="mt-1 text-sm text-zinc-600">Sign in with your admin account to continue.</p>
          {sp.denied && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">This account has no admin access. Please sign in with an admin account.</p>}
          <div className="mt-6"><AdminLoginForm next={sp.next ?? "/admin"} /></div>
          {demo && (
            <p className="mt-5 rounded-xl border border-dashed border-brand-200 bg-brand-50 p-3 text-xs text-brand-800">
              <b>Local demo login</b> (hidden on the live site): admin@swipecart.in / admin123
            </p>
          )}
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-zinc-500"><ShieldCheck className="size-4 text-emerald-600" aria-hidden />Secure, encrypted session · admins only</p>
        </div>
      </main>
    </div>
  );
}
