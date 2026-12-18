"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, BarChart3, ShoppingCart, MessageSquare, Users, Star, Package, Boxes, FolderTree, Gift, Ticket,
  Image as ImageIcon, Mail, Wallet, FileText, Settings, Store, LogOut, Menu, X, Search, ExternalLink,
  Quote,
} from "lucide-react";
import { adminLogout } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

type Badges = { orders: number; enquiries: number; reviews: number; lowStock: number };
type Item = { href: string; label: string; icon: typeof Store; badge?: keyof Badges; tone?: string };

const NAV: { title: string; items: Item[] }[] = [
  { title: "Overview", items: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/analytics", label: "Traffic analytics", icon: BarChart3 },
  ] },
  { title: "Sales", items: [
    { href: "/admin/orders", label: "Orders & tracking", icon: ShoppingCart, badge: "orders" },
    { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare, badge: "enquiries" },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/reviews", label: "Reviews", icon: Star, badge: "reviews" },
  ] },
  { title: "Catalogue", items: [
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/inventory", label: "Inventory", icon: Boxes, badge: "lowStock", tone: "bg-amber-500" },
    { href: "/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/admin/addons", label: "Add-ons", icon: Gift },
  ] },
  { title: "Marketing", items: [
    { href: "/admin/coupons", label: "Coupons", icon: Ticket },
    { href: "/admin/banners", label: "Home banners", icon: ImageIcon },
    { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
    { href: "/admin/wallet", label: "Referrals & wallet", icon: Wallet },
    { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  ] },
  { title: "Store", items: [
    { href: "/admin/pages", label: "Pages & policies", icon: FileText },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ] },
];

export default function AdminShell({ user, badges, live, children }: { user: { name: string; email: string }; badges: Badges; live: number; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));
  const current = NAV.flatMap((g) => g.items).filter((i) => active(i.href)).sort((a, b) => b.href.length - a.href.length)[0];

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-2 px-5 py-4 text-lg font-bold text-white">
        <Logo variant="white" className="h-8 w-auto" />
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">Admin</span>
      </Link>
      <div className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {NAV.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((i) => {
                const n = i.badge ? badges[i.badge] : 0;
                const on = current?.href === i.href;
                return (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={on ? "page" : undefined} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition lg:py-1.5", on ? "bg-white/10 font-medium text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white")}>
                      <i.icon className={cn("size-4", on && "text-brand-400")} aria-hidden />
                      <span className="flex-1">{i.label}</span>
                      {n > 0 && <span className={cn("rounded-full px-1.5 text-[11px] font-semibold text-white", i.tone ?? "bg-brand-600")}>{n}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-white"><Store className="size-4" />View store<ExternalLink className="ml-auto size-3.5" /></Link>
        <form action={adminLogout} className="lg:hidden"><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-white/5"><LogOut className="size-4" />Log out</button></form>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-zinc-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-zinc-950 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-zinc-950 pt-[env(safe-area-inset-top)]">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-5 text-zinc-400"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-2 gap-y-2 border-b bg-white/95 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+8px)] backdrop-blur sm:h-16 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-0 lg:px-8">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-zinc-100 lg:hidden"><Menu className="size-5" /></button>
          <p className="min-w-0 flex-1 truncate font-semibold text-zinc-900 sm:flex-none">{current?.label ?? "Admin"}</p>
          <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); if (q) router.push(`/admin/search?q=${encodeURIComponent(String(q))}`); }} className="relative order-last w-full sm:order-none sm:ml-auto sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden />
            <input name="q" aria-label="Search admin" placeholder="Search orders, phone, customers, products…" className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-base outline-none focus:border-brand-500 focus:bg-white sm:text-sm" />
          </form>
          <Link href="/admin/analytics" className="flex shrink-0 items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800" title="Visitors active in the last 5 minutes">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-600" /></span>
            {live} live
          </Link>
          <div className="group relative">
            <button className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-zinc-100" aria-haspopup="menu">
              <span className="grid size-8 place-items-center rounded-full bg-zinc-900 text-sm font-semibold text-white">{user.name.charAt(0).toUpperCase()}</span>
              <span className="hidden text-left text-sm leading-tight xl:block"><b className="block font-medium">{user.name}</b><span className="text-xs text-zinc-500">{user.email}</span></span>
            </button>
            <div className="invisible absolute right-0 top-full w-48 rounded-xl border bg-white p-1 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100" role="menu">
              <Link href="/admin/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-zinc-100"><Settings className="size-4" />Settings</Link>
              <Link href="/" target="_blank" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-zinc-100"><Store className="size-4" />View store</Link>
              <form action={adminLogout}><button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="size-4" />Log out</button></form>
            </div>
          </div>
        </header>
        <main className="admin-main min-w-0 p-3 pb-24 sm:p-4 sm:pb-24 lg:p-8">{children}</main>
      </div>

      {/* Phone: quick tabs for the screens used most */}
      <nav aria-label="Admin quick navigation" className="fixed inset-x-0 bottom-0 z-40 border-t bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,.06)] lg:hidden">
        <ul className="grid h-16 grid-cols-5">
          {([["/admin", "Home", LayoutDashboard, 0], ["/admin/orders", "Orders", ShoppingCart, badges.orders], ["/admin/products", "Products", Package, badges.lowStock], ["/admin/enquiries", "Enquiries", MessageSquare, badges.enquiries]] as const).map(([h, l, I, n]) => {
            const on = h === "/admin" ? path === "/admin" : path.startsWith(h) || (h === "/admin/products" && path.startsWith("/admin/inventory"));
            return (
              <li key={h}><Link href={h} aria-current={on ? "page" : undefined} className={cn("relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold", on ? "text-brand-600" : "text-zinc-600")}>
                <span className="relative"><I className="size-5" aria-hidden />{n > 0 && <span className="absolute -right-3 -top-2 min-w-[18px] rounded-full bg-rose-600 px-1 text-center text-[10px] leading-[18px] text-white">{n}</span>}</span>{l}
              </Link></li>
            );
          })}
          <li><button onClick={() => setOpen(true)} className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-zinc-600"><Menu className="size-5" aria-hidden />Menu</button></li>
        </ul>
      </nav>
    </div>
  );
}
