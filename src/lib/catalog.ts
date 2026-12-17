import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { productImage } from "./mockup";
import { NEW_PRODUCT_DAYS } from "./config";
import type { ProductCard } from "./types";

type WithVariants = Prisma.ProductGetPayload<{ include: { variants: true; category: true } }>;

const newSince = () => new Date(Date.now() - NEW_PRODUCT_DAYS * 864e5);
export const isNewProduct = (p: { isNew: boolean; createdAt: Date }) => p.isNew || p.createdAt > newSince();

export function toCard(p: WithVariants): ProductCard {
  const seen = new Map<string, string>();
  for (const v of p.variants) if (v.color && v.colorHex && !seen.has(v.color)) seen.set(v.color, v.colorHex);
  return {
    id: p.id, slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, brand: p.brand,
    image: productImage(p), rating: p.rating, reviewCount: p.reviewCount, customizable: p.customizable,
    colors: [...seen].map(([name, hex]) => ({ name, hex })), category: p.category?.name,
    isNew: isNewProduct(p), inStock: p.variants.some((v) => v.stock > 0), bestseller: p.soldCount >= 700,
  };
}

export type ShopFilters = {
  q?: string; category?: string; categories?: string[]; tags?: string[]; brands?: string[];
  min?: number; max?: number; discount?: number; isNew?: boolean;
  colors?: string[]; sizes?: string[]; rating?: number; custom?: boolean; inStock?: boolean;
  sort?: "popular" | "new" | "price-asc" | "price-desc" | "rating" | "discount"; page?: number;
};

export const PAGE_SIZE = 12;

async function categoryIds(slugs: string[]) {
  const cats = await db.category.findMany({ where: { slug: { in: slugs } }, include: { children: { select: { id: true } } } });
  return cats.flatMap((c) => [c.id, ...c.children.map((x) => x.id)]);
}

export async function searchProducts(f: ShopFilters) {
  const and: Prisma.ProductWhereInput[] = [{ isActive: true }];
  if (f.q) {
    for (const w of f.q.trim().split(/\s+/).filter(Boolean).slice(0, 6))
      and.push({ OR: [{ name: { contains: w } }, { tags: { contains: w.toLowerCase() } }, { description: { contains: w } }, { brand: { contains: w } }, { category: { name: { contains: w } } }] });
  }
  if (f.category) and.push({ categoryId: { in: await categoryIds([f.category]) } });
  if (f.categories?.length) and.push({ categoryId: { in: await categoryIds(f.categories) } });
  if (f.tags?.length) and.push({ OR: f.tags.map((t) => ({ tags: { contains: t } })) });
  if (f.brands?.length) and.push({ brand: { in: f.brands } });
  if (f.min != null || f.max != null) and.push({ price: { gte: f.min ?? 0, lte: f.max ?? 10_000_000 } });
  if (f.rating) and.push({ rating: { gte: f.rating } });
  if (f.custom) and.push({ customizable: true });
  if (f.isNew) and.push({ OR: [{ isNew: true }, { createdAt: { gt: newSince() } }] });
  const vf: Prisma.VariantWhereInput = {};
  if (f.colors?.length) vf.color = { in: f.colors };
  if (f.sizes?.length) vf.size = { in: f.sizes };
  if (f.inStock) vf.stock = { gt: 0 };
  if (Object.keys(vf).length) and.push({ variants: { some: vf } });
  const where: Prisma.ProductWhereInput = { AND: and };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    f.sort === "new" ? [{ createdAt: "desc" }]
    : f.sort === "price-asc" ? [{ price: "asc" }]
    : f.sort === "price-desc" ? [{ price: "desc" }]
    : f.sort === "rating" ? [{ rating: "desc" }, { reviewCount: "desc" }]
    : [{ soldCount: "desc" }];

  const page = Math.max(1, f.page ?? 1);
  const include = { variants: true, category: true } as const;
  const disc = (p: { price: number; mrp: number }) => (p.mrp > 0 ? (p.mrp - p.price) / p.mrp : 0);

  // Discount filter/sort compares two columns, so it runs in memory; everything else is paginated in SQL.
  if (f.discount || f.sort === "discount") {
    let rows = await db.product.findMany({ where, orderBy, include });
    if (f.discount) rows = rows.filter((p) => disc(p) * 100 >= f.discount!);
    if (f.sort === "discount") rows.sort((a, b) => disc(b) - disc(a));
    return { total: rows.length, page, pages: Math.max(1, Math.ceil(rows.length / PAGE_SIZE)), items: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toCard) };
  }
  const [total, rows] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({ where, orderBy, include, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  return { total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), items: rows.map(toCard) };
}

export type Facets = Awaited<ReturnType<typeof facets>>;

/** Everything the filter sidebar can offer. */
export async function facets() {
  const [variants, products, cats] = await Promise.all([
    db.variant.findMany({ where: { product: { isActive: true } }, select: { color: true, colorHex: true, size: true } }),
    db.product.findMany({ where: { isActive: true }, select: { brand: true, tags: true, price: true, categoryId: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, parentId: true } }),
  ]);
  const colors = new Map<string, string>();
  const sizes = new Set<string>();
  for (const v of variants) {
    if (v.color && v.colorHex) colors.set(v.color, v.colorHex);
    if (v.size) sizes.add(v.size);
  }
  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))] as string[];
  const tagCount = new Map<string, number>();
  products.forEach((p) => p.tags.split(",").map((t) => t.trim()).filter(Boolean).forEach((t) => tagCount.set(t, (tagCount.get(t) ?? 0) + 1)));
  const count = (id: string) => {
    const ids = [id, ...cats.filter((c) => c.parentId === id).map((c) => c.id)];
    return products.filter((p) => ids.includes(p.categoryId)).length;
  };
  const order = ["XS", "S", "M", "L", "XL", "XXL"];
  return {
    colors: [...colors].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name)),
    sizes: [...sizes].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b)),
    brands: brands.sort(),
    tags: [...tagCount].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 16),
    categories: cats.filter((c) => !c.parentId).map((c) => ({
      name: c.name, slug: c.slug, count: count(c.id),
      children: cats.filter((x) => x.parentId === c.id).map((x) => ({ name: x.name, slug: x.slug, count: count(x.id) })),
    })),
    priceMax: Math.max(0, ...products.map((p) => p.price)),
  };
}
