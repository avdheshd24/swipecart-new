import { getSettings } from "@/lib/settings";
import Link from "next/link";
import { Gift, Shirt, Sparkles, Smartphone, Briefcase, Upload, Type, Eye, Truck, ShieldCheck, RotateCcw, Headphones } from "lucide-react";
import { db } from "@/lib/db";
import { toCard } from "@/lib/catalog";
import { NEW_PRODUCT_DAYS } from "@/lib/config";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import BannerSlider from "@/components/BannerSlider";
import Img from "@/components/Img";

// Rebuilt in the background at most every 5 minutes (and immediately when admins edit content).
export const revalidate = 300;

const ICONS: Record<string, typeof Gift> = { Gift, Shirt, Sparkles, Smartphone, Briefcase };
const include = { variants: true, category: true } as const;

export default async function Home() {
  const newSince = new Date(Date.now() - NEW_PRODUCT_DAYS * 864e5);
  const [settings, banners, cats, newArrivals, featured, bestsellers, coupons] = await Promise.all([
    getSettings(),
    db.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ where: { isActive: true, OR: [{ isNew: true }, { createdAt: { gt: newSince } }] }, include, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { isActive: true, isFeatured: true }, include, take: 8, orderBy: { soldCount: "desc" } }),
    db.product.findMany({ where: { isActive: true }, include, take: 4, orderBy: { soldCount: "desc" } }),
    db.coupon.findMany({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, take: 4 }),
  ]);

  return (
    <div>
      {banners.length ? <BannerSlider banners={banners} /> : <h1 className="container-x py-10 text-3xl font-bold">Personalised gifts & custom apparel</h1>}

      <section className="border-b bg-white">
        <ul className="container-x grid grid-cols-2 gap-4 py-5 text-sm md:grid-cols-4">
          {[[Truck, "Free shipping", `Above ₹${settings.freeShipAbove}`], [Eye, "Live preview", "See it before you buy"], [ShieldCheck, "Secure payments", "UPI, cards & COD"], [RotateCcw, "Easy returns", "On non-custom items"]].map(([I, t, s]) => {
            const Icon = I as typeof Gift;
            return <li key={t as string} className="flex items-center gap-3"><Icon className="size-6 shrink-0 text-brand-600" aria-hidden /><span><b className="block">{t as string}</b><span className="text-xs text-zinc-600">{s as string}</span></span></li>;
          })}
        </ul>
      </section>

      <section className="container-x py-10" aria-labelledby="cats">
        <h2 id="cats" className="mb-6 text-2xl font-bold">Shop by category</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {cats.map((c) => {
            const Icon = ICONS[c.icon ?? ""] ?? Gift;
            return (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="card group flex h-full flex-col items-center gap-3 p-5 text-center transition hover:border-brand-500 hover:shadow-md">
                  {c.image ? (
                    <span className="relative size-16 overflow-hidden rounded-full bg-zinc-100"><Img src={c.image} alt="" sizes="128px" /></span>
                  ) : (
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white"><Icon className="size-7" aria-hidden /></span>
                  )}
                  <span className="font-medium">{c.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Rail title="✨ New arrivals" href="/shop?new=1&sort=new" items={newArrivals.map(toCard)} />

      <section className="bg-white py-12">
        <div className="container-x">
          <h2 className="text-center text-2xl font-bold">How personalisation works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[[Type, "1. Add your text", "Type a name or message, choose a font & colour."], [Upload, "2. Upload a photo", "Add your favourite picture — any size works."], [Eye, "3. Preview & order", "See it live on the product, then checkout. We print in 24–48h."]].map(([I, t, d]) => {
              const Icon = I as typeof Type;
              return <li key={t as string} className="rounded-2xl bg-zinc-50 p-6"><Icon className="size-8 text-violet-700" aria-hidden /><h3 className="mt-3 font-semibold">{t as string}</h3><p className="mt-1 text-sm text-zinc-600">{d as string}</p></li>;
            })}
          </ol>
          <div className="mt-8 text-center"><Link href="/shop?custom=1" className="btn-primary px-6 py-3">Start customising</Link></div>
        </div>
      </section>

      <Rail title="Trending personalised picks" href="/shop?custom=1" items={featured.map(toCard)} />

      {coupons.length > 0 && (
        <section className="container-x py-6" aria-label="Offers">
          <ul className="grid gap-4 md:grid-cols-4">
            {coupons.map((c) => (
              <li key={c.id} className="rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 p-4">
                <p className="font-mono text-lg font-bold text-brand-700">{c.code}</p>
                <p className="text-sm text-zinc-700">{c.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Rail title="Bestsellers" href="/shop?sort=popular" items={bestsellers.map(toCard)} />

      <section className="container-x py-10" aria-labelledby="occ">
        <h2 id="occ" className="mb-6 text-2xl font-bold">Shop by occasion</h2>
        <ul className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {[["Birthday", "birthday", "🎂"], ["Anniversary", "anniversary", "💍"], ["Valentine's", "valentine", "❤️"], ["Wedding", "wedding", "💐"], ["Friendship", "friendship", "🤝"], ["Corporate", "corporate", "🏢"]].map(([n, t, e]) => (
            <li key={t}><Link href={`/shop?tags=${t}`} className="card flex flex-col items-center gap-2 p-4 hover:border-brand-500"><span className="text-3xl" aria-hidden>{e}</span><span className="text-sm font-medium">{n}</span></Link></li>
          ))}
        </ul>
      </section>

      <section className="container-x pb-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-zinc-900 p-6 text-white sm:flex-row sm:items-center md:p-8">
          <div><h2 className="text-xl font-bold md:text-2xl">Need 25+ pieces with your logo?</h2><p className="text-zinc-300">Corporate & bulk orders get special pricing. Reply within 24 hours.</p></div>
          <Link href="/enquiry?type=BULK" className="btn bg-white px-6 py-3 text-zinc-900 hover:bg-zinc-100"><Headphones className="size-4" />Get a quote</Link>
        </div>
      </section>

      <RecentlyViewed />
    </div>
  );
}

function Rail({ title, href, items }: { title: string; href: string; items: ReturnType<typeof toCard>[] }) {
  if (!items.length) return null;
  return (
    <section className="container-x py-10">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-brand-700">View all <span className="sr-only">{title}</span> →</Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">{items.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}</ul>
    </section>
  );
}
