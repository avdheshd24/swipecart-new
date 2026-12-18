"use client";
import { useSettings } from "./SettingsProvider";
import Logo from "./Logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Search, ShoppingBag, Heart, User, MapPin, GitCompare, Package, LogOut, LayoutDashboard, ChevronDown, Truck, ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isTabRoot, knownTitle } from "./app/appRoutes";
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
  const [locOpen, setLocOpen] = useState(false);
  useEffect(() => setMounted(true), []);
  // Session is read on the client so every storefront page can be served from cache.
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((d) => { setMe(d.user); setWishlist(d.wishlist ?? []); }).catch(() => setMe(null));
  }, [pathname, setMe, setWishlist]);

  const count = mounted ? cartCount(cart) : 0;

  return (
    <header className="sticky top-0 z-40 print:hidden">
      <MobileAppBar path={pathname} count={count} wish={mounted ? wishlist.length : 0} compare={mounted ? compare.length : 0} pincode={mounted ? pincode : ""} onLocation={() => setLocOpen(true)} />

      <div className="hidden bg-white shadow-sm lg:block">
        <div className="bg-zinc-900 py-1.5 text-center text-xs text-white">
          <Link href={settings.announcementLink || "/shop"} className="hover:underline"><Truck className="mr-1 inline size-3.5" aria-hidden /> {settings.announcement}</Link>
        </div>
        <div className="container-x flex h-16 items-center gap-3">
          <Link href="/" aria-label="Swipecart home" className="shrink-0"><Logo className="h-10 w-auto" priority /></Link>

          <button onClick={() => setLocOpen(true)} className="ml-2 flex items-center gap-1.5 rounded-lg px-2 py-1 text-left hover:bg-zinc-100">
            <MapPin className="size-4 text-brand-600" />
            <span className="leading-tight">
              <span className="block text-[10px] text-zinc-500">Deliver to</span>
              <span className="block text-xs font-semibold">{mounted && pincode ? pincode : "Select location"}</span>
            </span>
          </button>

          <SearchBox />

          <nav className="ml-auto flex items-center gap-1">
            <Link href="/compare" className="relative rounded-lg p-2 hover:bg-zinc-100" title="Compare">
              <GitCompare className="size-5" />
              {mounted && compare.length > 0 && <Badge n={compare.length} />}
            </Link>
            <Link href="/wishlist" className="relative rounded-lg p-2 hover:bg-zinc-100" title="Wishlist">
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

        {/* Mega menu */}
        <div className="border-t border-zinc-100">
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
                {OCCASIONS.map(([n, t]) => <Link key={t} href={`/shop?tags=${t}`} className="rounded-lg px-3 py-2 hover:bg-zinc-50 hover:text-brand-600">{n}</Link>)}
              </div>
            </li>
            <li><Link href="/shop?custom=1" className="block px-3 py-3 text-violet-700 hover:text-brand-600">✨ Customise Now</Link></li>
            <li className="ml-auto"><Link href="/track" className="flex items-center gap-1 px-3 py-3 text-zinc-600 hover:text-brand-600"><Package className="size-4" />Track Order</Link></li>
          </ul>
        </div>
      </div>
      {locOpen && <LocationPicker onClose={() => setLocOpen(false)} />}
    </header>
  );
}

/** Title of the current screen for the app bar: a known name, else the page's <title> without the site suffix. */
function useScreenTitle(path: string) {
  const [t, setT] = useState("");
  useEffect(() => {
    const read = () => setT(document.title.split(" | ")[0].split(" — ")[0]);
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => obs.disconnect();
  }, [path]);
  return knownTitle(path) ?? t;
}

/** Phone/tablet app bar: brand bar with search on tab screens, back button + title on inner screens. */
function MobileAppBar({ path, count, wish, compare, pincode, onLocation }: { path: string; count: number; wish: number; compare: number; pincode: string; onLocation: () => void }) {
  const router = useRouter();
  const title = useScreenTitle(path);
  if (path === "/search") return null; // the search screen draws its own bar
  const icon = "app-press relative grid size-10 place-items-center rounded-full active:bg-white/15";
  const back = () => { if (window.history.length > 1) router.back(); else router.push("/"); };

  if (isTabRoot(path)) {
    const home = path === "/";
    return (
      <div className="bg-brand-600 pt-[env(safe-area-inset-top)] text-white shadow-md lg:hidden">
        <div className="flex h-14 items-center gap-1 pl-4 pr-2">
          {home ? <Link href="/" aria-label="Swipecart home"><Logo variant="white" className="h-8 w-auto" priority /></Link>
            : <p className="text-lg font-bold">{title}</p>}
          <div className="ml-auto flex items-center">
            {!home && <Link href="/search" aria-label="Search" className={icon}><Search className="size-5" /></Link>}
            {compare > 0 && <Link href="/compare" aria-label="Compare" className={icon}><GitCompare className="size-5" /><Badge n={compare} light /></Link>}
            <Link href="/wishlist" aria-label="Wishlist" className={icon}><Heart className="size-5" />{wish > 0 && <Badge n={wish} light />}</Link>
            <Link href="/track" aria-label="Track order" className={icon}><Package className="size-5" /></Link>
          </div>
        </div>
        {home && (
          <>
            <div className="px-3 pb-2.5">
              <Link href="/search" className="flex h-11 items-center gap-2 rounded-xl bg-white px-3 text-sm text-zinc-500 shadow-sm">
                <Search className="size-4 text-brand-600" />Search wallets, bags, bottles…
              </Link>
            </div>
            <button onClick={onLocation} className="flex w-full items-center gap-1.5 bg-brand-700 px-4 py-2 text-left text-xs">
              <MapPin className="size-3.5 shrink-0" />Deliver to <b className="truncate">{pincode || "select your pincode"}</b><ChevronDown className="ml-auto size-3.5" />
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="bg-brand-600 pt-[env(safe-area-inset-top)] text-white shadow-md lg:hidden">
      <div className="flex h-14 items-center gap-1 px-1.5">
        <button onClick={back} aria-label="Back" className={icon}><ArrowLeft className="size-5" /></button>
        <p className="min-w-0 flex-1 truncate px-1 text-base font-semibold">{title}</p>
        <Link href="/search" aria-label="Search" className={icon}><Search className="size-5" /></Link>
        <Link href="/wishlist" aria-label="Wishlist" className={icon}><Heart className="size-5" />{wish > 0 && <Badge n={wish} light />}</Link>
        <Link href="/cart" aria-label="Cart" className={icon}><ShoppingBag className="size-5" />{count > 0 && <Badge n={count} light />}</Link>
      </div>
    </div>
  );
}

function Badge({ n, light }: { n: number; light?: boolean }) {
  return <span className={cn("absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold", light ? "right-0.5 top-0.5 bg-accent-500 text-zinc-900" : "bg-brand-600 text-white")}>{n}</span>;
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

function SearchBox({ className = "relative flex-1 max-w-md" }: { className?: string }) {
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
