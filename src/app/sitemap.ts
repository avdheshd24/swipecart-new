import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { productImage } from "@/lib/mockup";
import { abs } from "@/lib/seo";

export const revalidate = 3600;

const PAGES = ["about", "contact", "faq", "shipping", "privacy", "terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = abs("/").replace(/\/$/, "");
  const [products, cats] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true, images: true, mockup: true, variants: { select: { colorHex: true }, take: 1 } } }),
    db.category.findMany({ select: { slug: true } }),
  ]);
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...cats.map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => {
      let img: string | undefined;
      try { img = abs(productImage(p)); } catch {}
      return { url: `${base}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7, ...(img ? { images: [img] } : {}) };
    }),
    { url: `${base}/enquiry`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/track`, changeFrequency: "monthly", priority: 0.4 },
    ...PAGES.map((s) => ({ url: `${base}/pages/${s}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
