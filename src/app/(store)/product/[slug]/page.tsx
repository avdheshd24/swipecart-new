import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { toCard, isNewProduct } from "@/lib/catalog";
import { parseJSON, fmtDate } from "@/lib/utils";
import type { CustomizationConfig } from "@/lib/types";
import { productGallery, productImage } from "@/lib/mockup";
import { SITE } from "@/lib/config";
import { abs, breadcrumbLd, JsonLd } from "@/lib/seo";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import Stars from "@/components/Stars";
import ReviewForm from "@/components/ReviewForm";
import RecentlyViewed from "@/components/RecentlyViewed";

type Params = { params: Promise<{ slug: string }> };

// Pages are pre-rendered and refreshed every 5 minutes (and instantly when an admin saves the product).
export const revalidate = 300;
export async function generateStaticParams() {
  return (await db.product.findMany({ where: { isActive: true }, select: { slug: true } })).map((p) => ({ slug: p.slug }));
}

const getProduct = (slug: string) => db.product.findUnique({
  where: { slug },
  include: {
    variants: { orderBy: { id: "asc" } }, category: { include: { parent: true } },
    reviews: { where: { isApproved: true }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 30 },
    addOns: { where: { isActive: true } },
  },
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p || !p.isActive) return { title: "Product not found", robots: { index: false } };
  const desc = p.metaDescription || `${p.description.slice(0, 140)}… Price ₹${p.price}. ${p.customizable ? "Personalise with name/photo. " : ""}Free shipping above ₹499.`;
  const img = abs(productImage(p));
  return {
    title: p.metaTitle || `${p.name} — ₹${p.price}${p.customizable ? " | Personalised" : ""}`,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", url: `/product/${p.slug}`, title: p.name, description: desc, images: [{ url: img, alt: p.name }] },
    twitter: { card: "summary_large_image", title: p.name, description: desc, images: [img] },
    other: { "product:price:amount": String(p.price), "product:price:currency": "INR" },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p || !p.isActive) notFound();
  const [related, globalAddOns] = await Promise.all([
    db.product.findMany({ where: { isActive: true, id: { not: p.id }, OR: [{ categoryId: p.categoryId }, { category: { parentId: p.category.parentId ?? p.categoryId } }] }, include: { variants: true, category: true }, take: 4, orderBy: { soldCount: "desc" } }),
    db.addOn.findMany({ where: { isActive: true, applyToAll: true } }),
  ]);
  const addOns = [...new Map([...p.addOns, ...globalAddOns].sort((a, b) => a.sortOrder - b.sortOrder).map((a) => [a.id, a])).values()];
  const highlights = parseJSON<string[]>(p.highlights, []);
  const specs = parseJSON<Record<string, string>>(p.specs, {});
  const images = parseJSON<string[]>(p.images, []);
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: p.reviews.filter((r) => r.rating === s).length }));
  const crumbs = [
    ...(p.category.parent ? [{ name: p.category.parent.name, href: `/category/${p.category.parent.slug}` }] : []),
    { name: p.category.name, href: `/category/${p.category.slug}` },
    { name: p.name, href: `/product/${p.slug}` },
  ];
  const prices = p.variants.map((v) => p.price + v.priceDelta);
  const inStock = p.variants.some((v) => v.stock > 0);
  const validUntil = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  const productLd = {
    "@context": "https://schema.org", "@type": "Product", "@id": abs(`/product/${p.slug}#product`),
    name: p.name, description: p.description, sku: p.variants[0]?.sku, mpn: p.variants[0]?.sku,
    image: productGallery(p).map((i) => abs(i)), brand: { "@type": "Brand", name: p.brand || SITE.name },
    category: p.category.name, url: abs(`/product/${p.slug}`),
    ...(p.variants.some((v) => v.color) ? { color: [...new Set(p.variants.map((v) => v.color).filter(Boolean))].join(", ") } : {}),
    ...(p.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount, bestRating: 5, worstRating: 1 } } : {}),
    review: p.reviews.slice(0, 5).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.user.name }, datePublished: r.createdAt.toISOString().slice(0, 10), reviewBody: r.comment, name: r.title ?? undefined, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 } })),
    offers: {
      "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...prices, p.price), highPrice: Math.max(...prices, p.price), offerCount: p.variants.length,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition",
      priceValidUntil: validUntil, url: abs(`/product/${p.slug}`), seller: { "@id": `${SITE.url}/#organization` },
      shippingDetails: { "@type": "OfferShippingDetails", shippingRate: { "@type": "MonetaryAmount", value: p.price >= 499 ? 0 : 49, currency: "INR" }, shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" }, transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 7, unitCode: "DAY" } } },
      hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "IN", returnPolicyCategory: p.customizable ? "https://schema.org/MerchantReturnNotPermitted" : "https://schema.org/MerchantReturnFiniteReturnWindow", ...(p.customizable ? {} : { merchantReturnDays: 7, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/FreeReturn" }) },
    },
  };

  return (
    <div className="container-x pb-6 lg:py-6">
      <JsonLd data={[productLd, breadcrumbLd(crumbs)]} />
      <Breadcrumbs items={crumbs.slice(0, -1)} />
      <ProductDetail p={{
        id: p.id, slug: p.slug, name: p.name, brand: p.brand, price: p.price, mrp: p.mrp, rating: p.rating, reviewCount: p.reviewCount,
        mockup: p.mockup, images, customizable: p.customizable, soldCount: p.soldCount, isNew: isNewProduct(p),
        customization: parseJSON<CustomizationConfig>(p.customization, {}),
        variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, color: v.color, colorHex: v.colorHex, image: v.image, size: v.size, stock: v.stock, priceDelta: v.priceDelta })),
        card: toCard({ ...p, category: p.category }),
        addOns: addOns.map((a) => ({ id: a.id, name: a.name, price: a.price, description: a.description, image: a.image })),
      }} />

      <section className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold">Product details</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">{p.description}</p>
          {highlights.length > 0 && <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-zinc-700">{highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
        </div>
        {Object.keys(specs).length > 0 && (
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold">Specifications</h2>
            <dl className="divide-y text-sm">
              {Object.entries(specs).map(([k, v]) => <div key={k} className="grid grid-cols-2 gap-2 py-2"><dt className="text-zinc-600">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
          </div>
        )}
      </section>

      <section id="reviews" className="card mt-8 p-6">
        <h2 className="mb-4 text-lg font-bold">Ratings & reviews</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3"><span className="text-4xl font-bold">{p.rating ? p.rating.toFixed(1) : "–"}</span><Stars rating={p.rating} /></div>
            <p className="text-sm text-zinc-600">{p.reviewCount} reviews</p>
            <div className="mt-4 space-y-1.5">
              {dist.map((d) => (
                <div key={d.s} className="flex items-center gap-2 text-xs">
                  <span className="w-6">{d.s}★</span>
                  <div className="h-2 flex-1 rounded bg-zinc-100"><div className="h-full rounded bg-emerald-500" style={{ width: `${p.reviewCount ? (d.n / p.reviewCount) * 100 : 0}%` }} /></div>
                  <span className="w-6 text-right text-zinc-600">{d.n}</span>
                </div>
              ))}
            </div>
            <div className="mt-6"><ReviewForm productId={p.id} /></div>
          </div>
          <div className="space-y-5 md:col-span-2">
            {p.reviews.length === 0 && <p className="text-sm text-zinc-600">No reviews yet. Be the first to review this product.</p>}
            {p.reviews.map((r) => (
              <article key={r.id} className="border-b pb-4 last:border-0">
                <div className="flex items-center gap-2"><Stars rating={r.rating} /><h3 className="font-semibold">{r.title}</h3></div>
                <p className="mt-1 text-sm text-zinc-700">{r.comment}</p>
                {r.adminReply && <p className="mt-2 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700"><b className="text-zinc-900">Reply from Swipecart:</b> {r.adminReply}</p>}
                <p className="mt-1 text-xs text-zinc-500">{r.user.name} · Verified buyer · {fmtDate(r.createdAt)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">You may also like</h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <li key={r.id}><ProductCard p={toCard(r)} /></li>)}</ul>
        </section>
      )}
      <RecentlyViewed exclude={p.id} inset />
    </div>
  );
}
