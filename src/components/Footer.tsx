import Link from "next/link";
import Logo from "./Logo";
import { ShieldCheck, Truck, RotateCcw, Headphones, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import Newsletter from "./Newsletter";
import type { PublicSettings } from "./SettingsProvider";

type MenuItem = { name: string; slug: string; children: { name: string; slug: string }[] };

export default function Footer({ menu, pages, settings: s }: { menu: MenuItem[]; pages: { slug: string; title: string }[]; settings: PublicSettings }) {
  const social = [["Instagram", s.instagram], ["Facebook", s.facebook], ["YouTube", s.youtube]].filter(([, u]) => u);
  return (
    <footer className="mt-16 hidden bg-zinc-900 text-zinc-300 lg:block print:hidden">
      <div className="border-b border-zinc-800">
        <ul className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[[Truck, "Free shipping", `On orders above ₹${s.freeShipAbove}`], [ShieldCheck, "Secure payments", s.codEnabled ? "UPI, cards, COD" : "UPI, cards, netbanking"], [RotateCcw, "Easy returns", `${s.returnDays}-day return on non-custom items`], [Headphones, "Support", s.supportHours]].map(([I, t, d]) => {
            const Icon = I as typeof Truck;
            return <li key={t as string} className="flex items-center gap-3"><Icon className="size-8 text-brand-500" aria-hidden /><div><p className="text-sm font-semibold text-white">{t as string}</p><p className="text-xs">{d as string}</p></div></li>;
          })}
        </ul>
      </div>
      <div className="container-x grid gap-8 py-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo variant="white" className="h-11 w-auto" />
          <p className="mt-2 max-w-sm text-sm">Personalised gifts and custom apparel, printed with love in India. Add your name, photo or message — preview it live before you buy.</p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-white"><Phone className="size-4" aria-hidden />{s.phone}</a></li>}
            {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:text-white"><MessageCircle className="size-4" aria-hidden />WhatsApp us</a></li>}
            {s.email && <li><a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="size-4" aria-hidden />{s.email}</a></li>}
            {s.address && <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />{s.address}</li>}
          </ul>
          <Newsletter />
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Shop</p>
          <ul className="space-y-2 text-sm">{menu.map((m) => <li key={m.slug}><Link className="hover:text-white" href={`/category/${m.slug}`}>{m.name}</Link></li>)}</ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Help</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/track">Track order</Link></li>
            <li><Link className="hover:text-white" href="/enquiry">Enquiry / bulk orders</Link></li>
            {s.referralEnabled && <li><Link className="hover:text-white" href="/account/referral">Refer &amp; earn</Link></li>}
            <li><Link className="hover:text-white" href="/account/orders">Returns & cancellations</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Company</p>
          <ul className="space-y-2 text-sm">{pages.map((p) => <li key={p.slug}><Link className="hover:text-white" href={`/pages/${p.slug}`}>{p.title}</Link></li>)}</ul>
          {social.length > 0 && <ul className="mt-4 flex flex-wrap gap-3 text-sm">{social.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener" className="underline-offset-2 hover:text-white hover:underline">{n}</a></li>)}</ul>}
        </div>
      </div>
      <div className="border-t border-zinc-800 py-4 text-center text-xs">© {new Date().getFullYear()} Swipecart.in · All rights reserved</div>
    </footer>
  );
}
