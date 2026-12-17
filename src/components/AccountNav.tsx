"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, MapPin, Heart, LayoutDashboard, LogOut, Gift, MessageSquare } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

export default function AccountNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const links = [["/account", "Profile & security", User], ["/account/orders", "My orders", Package], ["/account/addresses", "Saved addresses", MapPin], ["/wishlist", "Wishlist", Heart], ["/account/referral", "Refer & earn · Wallet", Gift], ["/account/enquiries", "My enquiries", MessageSquare]] as const;
  return (
    <nav className="flex flex-col gap-1 text-sm">
      {links.map(([h, l, I]) => (
        <Link key={h} href={h} className={cn("flex items-center gap-2 rounded-lg px-3 py-2", (h === "/account" ? path === h : path.startsWith(h)) ? "bg-brand-50 font-semibold text-brand-700" : "hover:bg-zinc-50")}>
          <I className="size-4" />{l}
        </Link>
      ))}
      {isAdmin && <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-zinc-50"><LayoutDashboard className="size-4" />Admin panel</Link>}
      <form action={logout}><button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-rose-600 hover:bg-rose-50"><LogOut className="size-4" />Logout</button></form>
    </nav>
  );
}
