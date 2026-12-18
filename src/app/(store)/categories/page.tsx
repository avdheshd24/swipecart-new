import type { Metadata } from "next";
import { db } from "@/lib/db";
import { productImage } from "@/lib/mockup";
import CategoryBrowser from "./CategoryBrowser";

export const metadata: Metadata = { title: "All categories", description: "Browse every Swipecart category — personalised wallets, sling bags, keychains, bottles, combos and more.", alternates: { canonical: "/categories" } };
export const revalidate = 300;

export default async function CategoriesPage() {
  const roots = await db.category.findMany({
    where: { parentId: null }, orderBy: { sortOrder: "asc" },
    include: {
      children: { orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } },
      products: { where: { isActive: true }, take: 1, orderBy: { soldCount: "desc" }, select: { images: true, mockup: true } },
    },
  });
  // A picture for every tile: the category image, or its best-selling product.
  const sub = await Promise.all(roots.flatMap((r) => r.children).filter((c) => !c.image).map(async (c) => {
    const p = await db.product.findFirst({ where: { categoryId: c.id, isActive: true }, orderBy: { soldCount: "desc" }, select: { images: true, mockup: true, variants: { select: { colorHex: true, image: true } } } });
    return [c.id, p ? productImage(p) : null] as const;
  }));
  const fallback = new Map(sub);
  const data = roots.map((r) => ({
    name: r.name, slug: r.slug, description: r.description, image: r.image ?? (r.products[0] ? productImage(r.products[0]) : null),
    children: r.children.map((c) => ({ name: c.name, slug: c.slug, count: c._count.products, image: c.image ?? fallback.get(c.id) ?? null })),
  }));
  return (
    <div className="lg:container-x lg:py-8">
      <h1 className="sr-only lg:not-sr-only lg:mb-6 lg:text-3xl lg:font-bold">All categories</h1>
      <CategoryBrowser roots={data} />
    </div>
  );
}
