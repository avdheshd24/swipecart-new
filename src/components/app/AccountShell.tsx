"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Heart, MapPin, Wallet, User, MessageSquare, Gift, Truck, LayoutDashboard, LogOut, ChevronRight, FileText, Phone, MessageCircle } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { useSettings } from "@/components/SettingsProvider";
import { cn } from "@/lib/utils";

type U = { name: string; email: string; isAdmin: boolean; wallet: number; orders: number; wishlist: number };

/**
 * On phones, /account is an app-style "Me" screen (profile card, quick tiles, menu list);
 * profile editing lives on /account/profile. On desktop the regular sidebar layout is used.
 */
export default function AccountShell({ user, pages, children }: { user: U; pages: { slug: string; title: string }[]; children: React.ReactNode }) {
  const path = usePathname();
  const s = useSettings();
  const home = path === "/account";
  const row = "app-press flex items-center gap-3 px-4 py-3.5 text-sm";
  return (
    <>
      {home && (
        <div className="bg-zinc-100 pb-4 lg:hidden">
          <div className="bg-brand-600 px-4 pb-14 pt-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-full bg-white text-2xl font-bold text-brand-700">{user.name[0]}</span>
              <div className="min-w-0 flex-1"><p className="truncate text-lg font-bold">{user.name}</p><p className="truncate text-xs text-white/80">{user.email}</p></div>
              <Link href="/account/profile" className="rounded-full border border-white/40 px-3 py-1 text-xs font-semibold">Edit</Link>
            </div>
          </div>
          <ul className="-mt-10 mx-3 grid grid-cols-4 gap-1 rounded-2xl bg-white p-2 shadow-sm">
            {([["/account/orders", "Orders", Package, user.orders], ["/wishlist", "Wishlist", Heart, user.wishlist], ["/account/referral", "Wallet", Wallet, `₹${user.wallet}`], ["/account/addresses", "Addresses", MapPin, null]] as const).map(([h, l, I, v]) => (
              <li key={h}><Link href={h} className="app-press flex flex-col items-center gap-1 rounded-xl py-2 text-center text-[11px] font-semibold text-zinc-700">
                <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-600"><I className="size-5" aria-hidden /></span>{l}
                {v !== null && <span className="-mt-0.5 text-[10px] font-normal text-zinc-500">{v}</span>}
              </Link></li>
            ))}
          </ul>

          <Group title="Account">
            <Item href="/account/profile" icon={User}>Profile & security</Item>
            <Item href="/account/orders" icon={Package}>My orders</Item>
            <Item href="/track" icon={Truck}>Track an order</Item>
            <Item href="/account/referral" icon={Gift}>Refer & earn</Item>
            <Item href="/account/enquiries" icon={MessageSquare}>My enquiries</Item>
            {user.isAdmin && <Item href="/admin" icon={LayoutDashboard}>Admin panel</Item>}
          </Group>
          <Group title="Help & info">
            {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className={row}><MessageCircle className="size-5 text-emerald-600" />Chat on WhatsApp<ChevronRight className="ml-auto size-4 text-zinc-400" /></a></li>}
            {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className={row}><Phone className="size-5 text-zinc-500" />Call {s.phone}<ChevronRight className="ml-auto size-4 text-zinc-400" /></a></li>}
            {pages.map((p) => <Item key={p.slug} href={`/pages/${p.slug}`} icon={FileText}>{p.title}</Item>)}
          </Group>
          <form action={logout} className="mx-3 mt-3"><button className="app-press flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-semibold text-rose-600"><LogOut className="size-4" />Logout</button></form>
          <p className="mt-4 text-center text-xs text-zinc-500">Swipecart · v1.0</p>
        </div>
      )}
      <div className={cn(home && "hidden lg:block")}>{children}</div>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-white">
      <h2 className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-zinc-500">{title}</h2>
      <ul className="divide-y divide-zinc-100">{children}</ul>
    </section>
  );
}
function Item({ href, icon: I, children }: { href: string; icon: typeof User; children: React.ReactNode }) {
  return <li><Link href={href} className="app-press flex items-center gap-3 px-4 py-3.5 text-sm"><I className="size-5 text-zinc-500" aria-hidden />{children}<ChevronRight className="ml-auto size-4 text-zinc-400" aria-hidden /></Link></li>;
}
