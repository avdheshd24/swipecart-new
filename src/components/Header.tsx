"use client";
import { useSettings } from "./SettingsProvider";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Search, ShoppingBag, Heart, User, MapPin, Menu, X, GitCompare, Package, LogOut, LayoutDashboard, ChevronDown, Truck,
} from "lucide-react";
import { useStore, cartCount } from "@/lib/store";
import { logout } from "@/app/actions/auth";
import LocationPicker from "./LocationPicker";
import Img from "@/components/Img";

type MenuItem = { name: string; slug: string; children: { name: string; slug: string }[] };
const OCCASIONS = [["Birthday", "birthday"], ["Anniversary", "anniversary"], ["Valentine's", "valentine"], ["Wedding", "wedding"], ["Friendship", "friendship"], ["Corporate", "corporate"]];

export default function Header({ menu }: { menu: MenuItem[] }) {
  const settings = useSettings();
  const { cart, compare, wishlist, setWishlist, pincode, setCartOpen, me: user, setMe } = useStore();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  useEffect(() => setMounted(true), []);
  // Session is read on the client so every storefront page can be served from cache.
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((d) => { setMe(d.user); setWishlist(d.wishlist ?? []); }).catch(() => setMe(null));
  }, [pathname, setMe, setWishlist]);

  const count = mounted ? cartCount(cart) : 0;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-zinc-900 py-1.5 text-center text-xs text-white">
        <Link href={settings.announcementLink || "/shop"} className="hover:underline"><Truck className="mr-1 inline size-3.5" aria-hidden /> {settings.announcement}</Link>
      </div>
      <div className="container-x flex h-16 items-center gap-3">
        <button className="lg:hidden" onClick={() => setMobile(true)} aria-label="Menu"><Menu /></button>
        <Link href="/" className="flex items-center gap-1 text-2xl font-bold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-base text-white">S</span>
          <span>swipe<span className="text-brand-600">cart</span></span>
        </Link>

        <button onClick={() => setLocOpen(true)} className="ml-2 hidden items-center gap-1.5 rounded-lg px-2 py-1 text-left hover:bg-zinc-100 md:flex">
          <MapPin className="size-4 text-brand-600" />
          <span className="leading-tight">
            <span className="block text-[10px] text-zinc-500">Deliver to</span>
            <span className="block text-xs font-semibold">{mounted && pincode ? pincode : "Select location"}</span>
          </span>
        </button>

        <SearchBox />

        <nav className="ml-auto flex items-center gap-1">
          <Link href="/compare" className="relative hidden rounded-lg p-2 hover:bg-zinc-100 sm:block" title="Compare">
            <GitCompare className="size-5" />
            {mounted && compare.length > 0 && <Badge n={compare.length} />}
          </Link>
          <Link href="/wishlist" className="relative hidden rounded-lg p-2 hover:bg-zinc-100 sm:block" title="Wishlist">
            <Heart className="size-5" />
            {mounted && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <AccountMenu user={mounted ? user : null} />
          <button onClick={() => setCartOpen(true)} className="relative rounded-lg p-2 hover:bg-zinc-100" title="Cart">
            <ShoppingBag className="size-5" />
            {count > 0 && <Badge n={count} />}
          </button>
        </nav>
      </div>

      <div className="container-x pb-2 sm:hidden"><SearchBox className="relative block" /></div>

      {/* Mega menu */}
      <div className="hidden border-t border-zinc-100 lg:block">
        <ul className="container-x flex items-center gap-1 text-sm font-medium">
          {menu.map((m) => (
            <li key={m.slug} className="group relative">
              <Link href={`/category/${m.slug}`} className="flex items-center gap-1 px-3 py-3 hover:text-brand-600">
                {m.name}{m.children.length > 0 && <ChevronDown className="size-3.5" />}
              </Link>
              {m.children.length > 0 && (
                <div className="invisible absolute left-0 top-full z-50 w-64 translate-y-1 rounded-xl border border-zinc-100 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {m.children.map((c) => (
                    <Link key={c.slug} href={`/category/${c.slug}`} className="block rounded-lg px-3 py-2 hover:bg-zinc-50 hover:text-brand-600">{c.name}</Link>
                  ))}
                  <Link href={`/category/${m.slug}`} className="mt-1 block border-t border-zinc-100 px-3 pt-2 text-xs font-semibold text-brand-600">View all {m.name} →</Link>
                </div>
              )}
            </li>
          ))}
          <li className="group relative">
            <span className="flex cursor-default items-center gap-1 px-3 py-3 hover:text-brand-600">Shop by Occasion <ChevronDown className="size-3.5" /></span>
            <div className="invisible absolute left-0 top-full z-50 grid w-80 grid-cols-2 gap-1 rounded-xl border border-zinc-100 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
              {OCCASIONS.map(([n, t]) => <Link key={t} href={`/shop?tag=${t}`} className="rounded-lg px-3 py-2 hover:bg-zinc-50 hover:text-brand-600">{n}</Link>)}
            </div>
          </li>
          <li><Link href="/shop?custom=1" className="block px-3 py-3 text-violet-700 hover:text-brand-600">✨ Customise Now</Link></li>
          <li className="ml-auto"><Link href="/track" className="flex items-center gap-1 px-3 py-3 text-zinc-600 hover:text-brand-600"><Package className="size-4" />Track Order</Link></li>
        </ul>
      </div>

      {/* Mobile drawer */}
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-bold">Menu</span>
              <button onClick={() => setMobile(false)}><X /></button>
            </div>
            <button onClick={() => { setMobile(false); setLocOpen(true); }} className="mb-3 flex w-full items-center gap-2 rounded-lg bg-zinc-50 p-3 text-sm">
              <MapPin className="size-4 text-brand-600" /> {mounted && pincode ? `Deliver to ${pincode}` : "Select delivery location"}
            </button>
            {menu.map((m) => (
              <details key={m.slug} className="border-b border-zinc-100 py-2">
                <summary className="cursor-pointer py-1 font-medium">{m.name}</summary>
                <div className="flex flex-col pl-3">
                  <Link onClick={() => setMobile(false)} href={`/category/${m.slug}`} className="py-1.5 text-sm text-brand-600">All {m.name}</Link>
                  {m.children.map((c) => <Link key={c.slug} onClick={() => setMobile(false)} href={`/category/${c.slug}`} className="py-1.5 text-sm">{c.name}</Link>)}
                </div>
              </details>
            ))}
            <details className="border-b border-zinc-100 py-2">
              <summary className="cursor-pointer py-1 font-medium">Shop by Occasion</summary>
              <div className="flex flex-col pl-3">{OCCASIONS.map(([n, t]) => <Link key={t} onClick={() => setMobile(false)} href={`/shop?tag=${t}`} className="py-1.5 text-sm">{n}</Link>)}</div>
            </details>
            <div className="mt-3 flex flex-col gap-1 text-sm">
              {[["/shop?custom=1", "✨ Customise Now"], ["/track", "Track Order"], ["/wishlist", "Wishlist"], ["/compare", "Compare"], ["/account", "My Account"]].map(([h, l]) => (
                <Link key={h} href={h} onClick={() => setMobile(false)} className="rounded-lg px-2 py-2 hover:bg-zinc-50">{l}</Link>
              ))}
            </div>
          </div>
        </div>
      )}
      {locOpen && <LocationPicker onClose={() => setLocOpen(false)} />}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">{n}</span>;
}

function AccountMenu({ user }: { user: { name: string; role: string } | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  if (!user) return <Link href="/login" aria-label="Login" className="flex items-center gap-1 rounded-lg p-2 text-sm font-medium hover:bg-zinc-100"><User className="size-5" /><span className="hidden md:inline">Login</span></Link>;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 rounded-lg p-2 text-sm font-medium hover:bg-zinc-100">
        <User className="size-5" /><span className="hidden max-w-24 truncate md:inline">{user.name.split(" ")[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-52 rounded-xl border border-zinc-100 bg-white p-1.5 text-sm shadow-xl">
          {user.role === "ADMIN" && <MenuLink href="/admin" icon={<LayoutDashboard className="size-4" />}>Admin panel</MenuLink>}
          <MenuLink href="/account" icon={<User className="size-4" />}>My profile</MenuLink>
          <MenuLink href="/account/orders" icon={<Package className="size-4" />}>My orders</MenuLink>
          <MenuLink href="/account/addresses" icon={<MapPin className="size-4" />}>Addresses</MenuLink>
          <MenuLink href="/wishlist" icon={<Heart className="size-4" />}>Wishlist</MenuLink>
          <form action={logout}><button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-rose-600 hover:bg-rose-50"><LogOut className="size-4" />Logout</button></form>
        </div>
      )}
    </div>
  );
}
function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Link href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-zinc-50">{icon}{children}</Link>;
}

function SearchBox({ className = "relative hidden flex-1 sm:block sm:max-w-md" }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ name: string; slug: string; image: string; price: number }[]>([]);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(() => fetch(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => setRes(d.items)), 200);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <form
      className={className}
      onSubmit={(e) => { e.preventDefault(); setFocus(false); router.push(`/shop?q=${encodeURIComponent(q)}`); }}
    >
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
      <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
        placeholder="Search mugs, t-shirts, frames, gifts…" className="input rounded-full bg-zinc-100 pl-9" />
      {focus && res.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-zinc-100 bg-white shadow-xl">
          {res.map((r) => (
            <Link key={r.slug} href={`/product/${r.slug}`} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-zinc-50">
              <span className="relative block shrink-0 overflow-hidden size-10 rounded bg-zinc-100"><Img src={r.image} alt="" sizes="80px" /></span>
              <span className="line-clamp-1 flex-1">{r.name}</span>
              <span className="font-semibold">₹{r.price}</span>
            </Link>
          ))}
          <button className="w-full bg-zinc-50 px-3 py-2 text-left text-xs font-semibold text-brand-600">See all results for “{q}” →</button>
        </div>
      )}
    </form>
  );
}
