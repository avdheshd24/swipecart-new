import { getSettings } from "@/lib/settings";
import Link from "next/link";
import { Gift, Sparkles, Briefcase, Truck, ShieldCheck, Headphones } from "lucide-react";
import { db } from "@/lib/db";
import { toCard } from "@/lib/catalog";
import { NEW_PRODUCT_DAYS } from "@/lib/config";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import BannerSlider from "@/components/BannerSlider";
import Img from "@/components/Img";

// Rebuilt in the background at most every 5 minutes (and immediately when admins edit content).
export const revalidate = 300;

const include = { variants: true, category: true } as const;

export default async function Home() {
  const newSince = new Date(Date.now() - NEW_PRODUCT_DAYS * 864e5);
  const railCats = ["wallets", "women", "bottles-mugs"];
  const [settings, banners, roots, subs, newArrivals, featured, bestsellers, coupons, testimonials, catRails, pages] = await Promise.all([
    getSettings(),
    db.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" } }),
    db.category.findMany({ where: { parentId: { not: null }, image: { not: null } }, orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ where: { isActive: true, OR: [{ isNew: true }, { createdAt: { gt: newSince } }] }, include, take: 8, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { isActive: true, isFeatured: true }, include, take: 8, orderBy: { soldCount: "desc" } }),
    db.product.findMany({ where: { isActive: true }, include, take: 8, orderBy: { soldCount: "desc" } }),
    db.coupon.findMany({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, take: 4 }),
    db.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    Promise.all(railCats.map(async (slug) => {
      const cat = await db.category.findUnique({ where: { slug }, include: { children: { select: { id: true } } } });
      if (!cat) return null;
      const items = await db.product.findMany({ where: { isActive: true, categoryId: { in: [cat.id, ...cat.children.map((c) => c.id)] } }, include, take: 4, orderBy: { soldCount: "desc" } });
      return { cat, items };
    })),
    db.page.findMany({ where: { isPublished: true, showInFooter: true }, orderBy: { sortOrder: "asc" }, select: { slug: true, title: true } }),
  ]);
  const circles = [...subs, ...roots.filter((r) => r.image && !subs.some((s) => s.parentId === r.id))];
  const plainBanners = banners.length > 0 && banners.every((b) => !b.textOverlay);

  return (
    <div>
      {plainBanners && <h1 className="sr-only">Swipecart — personalised wallets, bags & gifts with your name</h1>}
      {banners.length ? <div className="px-3 pt-3 lg:p-0"><div className="overflow-hidden rounded-2xl shadow-sm lg:rounded-none lg:shadow-none"><BannerSlider banners={banners} /></div></div> : <h1 className="container-x py-10 text-3xl font-bold">Personalised gifts with your name</h1>}

      {/* Category circles, scrollable like an app */}
      <section aria-label="Categories" className="mx-3 mt-3 rounded-2xl bg-white lg:mx-0 lg:mt-0 lg:rounded-none lg:border-b">
        <ul className="container-x no-scrollbar flex gap-3 overflow-x-auto py-4 sm:gap-6 lg:py-5">
          {circles.map((c) => (
            <li key={c.id} className="shrink-0">
              <Link href={`/category/${c.slug}`} className="app-press group flex w-[72px] flex-col items-center gap-1.5 text-center sm:w-24">
                <span className="relative size-16 overflow-hidden rounded-full bg-brand-50 ring-2 ring-brand-100 transition group-hover:ring-brand-600 sm:size-22"><Img src={c.image} alt="" sizes="96px" /></span>
                <span className="text-[11px] font-semibold leading-tight text-zinc-800 sm:text-sm">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="lg:bg-brand-50/60">
        <ul className="container-x no-scrollbar flex gap-3 overflow-x-auto py-3 text-sm lg:grid lg:grid-cols-4 lg:gap-4 lg:py-5">
          {[[Truck, "Free shipping", `On orders above ₹${settings.freeShipAbove}`], [Sparkles, "Personalised for you", "Name, charm & photo"], [ShieldCheck, "Secure payments", "UPI, cards & COD"], [Headphones, "WhatsApp support", settings.supportHours]].map(([I, t, s]) => {
            const Icon = I as typeof Gift;
            return <li key={t as string} className="flex shrink-0 items-center gap-2.5 rounded-xl bg-white px-3 py-2 lg:bg-transparent lg:p-0"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand-600 shadow-sm"><Icon className="size-5" aria-hidden /></span><span><b className="block">{t as string}</b><span className="text-xs text-zinc-600">{s as string}</span></span></li>;
          })}
        </ul>
      </section>

      <Rail title="New arrivals" sub="Fresh designs, just launched" href="/shop?new=1&sort=new" items={newArrivals.map(toCard)} />

      <section className="container-x py-5 lg:py-8" aria-labelledby="cats">
        <h2 id="cats" className="mb-4 text-xl font-bold md:text-3xl lg:mb-6 lg:text-center">Shop by <span className="text-brand-600">category</span></h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {roots.map((c) => (
            <li key={c.id}>
              <Link href={`/category/${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100">
                <Img src={c.image} alt="" sizes="(min-width:1024px) 33vw, 50vw" className="transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 text-white sm:p-4">
                  <b className="block text-base sm:text-lg">{c.name}</b>
                  <span className="hidden text-xs text-white/90 sm:block">{c.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Rail title="Bestsellers" sub="Most loved by our customers" href="/shop?sort=popular" items={bestsellers.map(toCard)} tinted />

      <section className="container-x py-5 lg:py-10">
        <div className="grid items-center gap-6 overflow-hidden rounded-3xl bg-brand-gradient p-6 text-white md:grid-cols-2 md:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent-500">Make it yours</p>
            <h2 className="mt-2 text-2xl font-bold md:text-4xl">Your name on a gold plate + a charm you love</h2>
            <ol className="mt-5 space-y-2 text-white/90">
              <li><b className="text-white">1.</b> Pick a product &amp; colour</li>
              <li><b className="text-white">2.</b> Type the name — see it live on the plate</li>
              <li><b className="text-white">3.</b> Choose 1 of 64 charms &amp; checkout</li>
            </ol>
            <Link href="/category/wallets" className="btn-accent mt-6 px-6 py-3">Personalise a wallet</Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white"><Img src="/images/demo/brand/charms.webp" alt="Chart of 64 charm designs" fit="contain" sizes="(min-width:768px) 45vw, 90vw" /></div>
        </div>
      </section>

      <Rail title="Trending gifts" sub="Hand-picked for every occasion" href="/shop?sort=popular" items={featured.map(toCard)} />

      {coupons.length > 0 && (
        <section className="container-x py-6" aria-label="Offers">
          <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {coupons.map((c) => (
              <li key={c.id} className="rounded-xl border-2 border-dashed border-accent-500 bg-amber-50 p-4">
                <p className="font-mono text-lg font-bold text-zinc-900">{c.code}</p>
                <p className="text-sm text-zinc-700">{c.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {catRails.map((r) => r && <Rail key={r.cat.id} title={r.cat.name} sub={r.cat.description ?? undefined} href={`/category/${r.cat.slug}`} items={r.items.map(toCard)} />)}

      <section className="container-x py-5 lg:py-10" aria-labelledby="occ">
        <h2 id="occ" className="mb-4 text-xl font-bold md:text-3xl lg:mb-6 lg:text-center">Gifts for every <span className="text-brand-600">occasion</span></h2>
        <ul className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {[["Birthday", "birthday", "🎂"], ["Anniversary", "anniversary", "💍"], ["Valentine's", "valentine", "❤️"], ["Rakhi", "rakhi", "🪢"], ["Doctor's Day", "doctor", "🩺"], ["Corporate", "corporate", "🏢"]].map(([n, t, e]) => (
            <li key={t}><Link href={`/shop?tags=${t}`} className="card flex flex-col items-center gap-2 p-4 transition hover:border-brand-500 hover:shadow-md"><span className="text-3xl" aria-hidden>{e}</span><span className="text-sm font-semibold">{n}</span></Link></li>
          ))}
        </ul>
      </section>

      {testimonials.length > 0 && (
        <section className="bg-brand-50/60 py-12" aria-labelledby="tst">
          <div className="container-x">
            <h2 id="tst" className="text-center text-2xl font-bold md:text-3xl">What our <span className="text-brand-600">customers</span> say</h2>
            <ul className="no-scrollbar mt-8 flex snap-x gap-4 overflow-x-auto pb-2">
              {testimonials.map((t) => (
                <li key={t.id} className="card w-[85%] shrink-0 snap-start p-5 sm:w-[46%] lg:w-[31.5%]">
                  <div className="flex items-center gap-3">
                    <span className="relative size-12 overflow-hidden rounded-full bg-zinc-100"><Img src={t.image} alt="" sizes="48px" /></span>
                    <span><b className="block">{t.name}</b>{t.city && <span className="text-xs text-zinc-600">{t.city}</span>}</span>
                    <span className="ml-auto text-sm text-accent-500" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}<span className="text-zinc-300">{"★".repeat(5 - t.rating)}</span></span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-700">“{t.text}”</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="container-x py-5 lg:py-10">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-zinc-900 p-6 text-white sm:flex-row sm:items-center md:p-8">
          <div><h2 className="text-xl font-bold md:text-2xl">Corporate & bulk gifting</h2><p className="text-zinc-300">Welcome kits, bottles, wallets with your logo — special pricing on 25+ pieces.</p></div>
          <Link href="/enquiry?type=BULK" className="btn-accent px-6 py-3"><Briefcase className="size-4" />Get a quote</Link>
        </div>
      </section>

      <RecentlyViewed />

      {/* Phones have no website footer — the essentials live here and in the Account tab */}
      <section className="mx-3 mb-4 rounded-2xl bg-white p-4 text-sm lg:hidden" aria-label="Help">
        <p className="font-bold">Need help?</p>
        <p className="mt-0.5 text-xs text-zinc-600">{settings.supportHours}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {settings.whatsapp && <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener" className="app-press btn bg-emerald-700 text-white">WhatsApp</a>}
          {settings.phone && <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="app-press btn-outline">Call us</a>}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-600">
          {pages.map((p) => <li key={p.slug}><Link href={`/pages/${p.slug}`}>{p.title}</Link></li>)}
          <li><Link href="/track">Track order</Link></li>
          <li><Link href="/enquiry?type=BULK">Bulk orders</Link></li>
        </ul>
        <p className="mt-4 text-center text-xs text-zinc-500">© {new Date().getFullYear()} Swipecart.in</p>
      </section>
    </div>
  );
}

function Rail({ title, sub, href, items, tinted }: { title: string; sub?: string; href: string; items: ReturnType<typeof toCard>[]; tinted?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={tinted ? "bg-white lg:bg-brand-50/60" : "lg:bg-transparent"}>
      <div className="container-x py-5 lg:py-10">
        <div className="mb-3 flex items-end justify-between gap-4 lg:mb-6">
          <div><h2 className="text-xl font-bold md:text-3xl">{title}</h2>{sub && <p className="mt-0.5 text-xs text-zinc-600 lg:mt-1 lg:text-sm">{sub}</p>}</div>
          <Link href={href} className="app-press shrink-0 rounded-full border border-brand-600 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white lg:px-4 lg:py-1.5 lg:text-sm">View all <span className="sr-only">{title}</span></Link>
        </div>
        {/* Phones: swipeable rail; desktop: grid */}
        <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0">
          {items.map((p) => <li key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-auto"><ProductCard p={p} /></li>)}
        </ul>
      </div>
    </section>
  );
}
