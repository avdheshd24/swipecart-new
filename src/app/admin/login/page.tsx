import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ next?: string; denied?: string }> }) {
  const sp = await searchParams;
  const u = await getUser();
  if (u?.role === "ADMIN") redirect("/admin");
  return (
    <div className="grid min-h-screen bg-zinc-950 lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-700 to-zinc-950 p-12 text-white lg:flex">
        <p className="text-2xl font-bold">swipe<span className="text-brand-300">cart</span> <span className="ml-2 rounded bg-white/15 px-2 py-0.5 align-middle text-xs font-semibold uppercase tracking-wider">Admin</span></p>
        <div>
          <h1 className="text-4xl font-bold leading-tight">Run your whole store<br />from one place.</h1>
          <p className="mt-4 max-w-md text-white/75">Orders & shipping, products & stock, enquiries, customers & wallet, coupons, content, settings and live traffic.</p>
        </div>
        <p className="text-sm text-white/50">© {new Date().getFullYear()} Swipecart.in</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
          <p className="text-xl font-bold lg:hidden">swipe<span className="text-brand-600">cart</span> admin</p>
          <h2 className="mt-2 text-2xl font-bold lg:mt-0">Sign in</h2>
          <p className="mb-6 text-sm text-zinc-600">Admin accounts only.</p>
          {sp.denied && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">You are signed in with an account that has no admin access. Sign in with an admin account.</p>}
          <AdminLoginForm next={sp.next ?? "/admin"} />
        </div>
      </div>
    </div>
  );
}
