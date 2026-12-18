import type { Metadata } from "next";
import { db } from "@/lib/db";
import SearchScreen from "./SearchScreen";
import { productImage } from "@/lib/mockup";

export const metadata: Metadata = { title: "Search", robots: { index: false } };
export const revalidate = 300;

export default async function SearchPage() {
  const [cats, trending] = await Promise.all([
    db.category.findMany({ where: { image: { not: null } }, orderBy: { sortOrder: "asc" }, take: 8, select: { name: true, slug: true, image: true } }),
    db.product.findMany({ where: { isActive: true }, orderBy: { soldCount: "desc" }, take: 6, select: { name: true, slug: true, images: true, mockup: true, price: true, variants: { select: { colorHex: true, image: true } } } }),
  ]);
  return <SearchScreen cats={cats} trending={trending.map((p) => ({ name: p.name, slug: p.slug, price: p.price, image: productImage(p) }))} />;
}
