"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, LayoutGrid, Sparkles, ShoppingBag, User } from "lucide-react";
import { useStore, cartCount } from "@/lib/store";
import { cn } from "@/lib/utils";
import { hidesTabBar } from "./appRoutes";

const tap = () => { try { navigator.vibrate?.(8); } catch {} };

/** Native-style bottom navigation, shown on phones and tablets (below the lg breakpoint). */
export default function MobileTabBar() {
  const path = usePathname();
  const { cart, me } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const hidden = hidesTabBar(path);

  // Tell the CSS how much room fixed bottom bars need (toasts, compare bar, page padding).
  useEffect(() => {
    const el = document.documentElement;
    if (hidden) { if (el.dataset.bottombar === "tabs") delete el.dataset.bottombar; }
    else el.dataset.bottombar = "tabs";
  }, [hidden]);

  if (hidden) return null;
  const count = mounted ? cartCount(cart) : 0;
  const tabs = [
    { href: "/", label: "Home", Icon: Home, on: path === "/" },
    { href: "/categories", label: "Categories", Icon: LayoutGrid, on: path === "/categories" || path.startsWith("/category/") || path === "/shop" },
    { href: "/shop?custom=1", label: "Customise", Icon: Sparkles, on: false, center: true },
    { href: "/cart", label: "Cart", Icon: ShoppingBag, on: path === "/cart", badge: count },
    { href: mounted && me ? "/account" : "/login?next=/account", label: me && mounted ? "Account" : "Login", Icon: User, on: path.startsWith("/account") || path === "/wishlist" || path === "/login" || path === "/register" },
  ];
  return (
    <nav aria-label="App navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_16px_rgba(0,0,0,.06)] backdrop-blur lg:hidden print:hidden">
      <ul className="mx-auto flex h-[60px] max-w-lg items-stretch">
        {tabs.map(({ href, label, Icon, on, center, badge }) => (
          <li key={label} className="flex-1">
            <Link href={href} onClick={tap} aria-current={on ? "page" : undefined}
              className={cn("app-press relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold", on ? "text-brand-600" : "text-zinc-600")}>
              {center ? (
                <span className="-mt-5 grid size-12 place-items-center rounded-full bg-brand-gradient text-white shadow-lg shadow-brand-600/30 ring-4 ring-white"><Icon className="size-5" aria-hidden /></span>
              ) : (
                <span className="relative">
                  <Icon className={cn("size-[22px]", on && "fill-brand-100")} strokeWidth={on ? 2.4 : 2} aria-hidden />
                  {!!badge && <span className="absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-bold leading-[18px] text-zinc-900">{badge}</span>}
                </span>
              )}
              <span>{label}</span>
              {on && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-600" aria-hidden />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
