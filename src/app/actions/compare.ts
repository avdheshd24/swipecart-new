"use server";
import { db } from "@/lib/db";
import { productImage } from "@/lib/mockup";
import { parseJSON } from "@/lib/utils";
import type { CustomizationConfig } from "@/lib/types";

export type CompareRow = Awaited<ReturnType<typeof getCompareData>>[number];

export async function getCompareData(ids: string[]) {
  const ps = await db.product.findMany({ where: { id: { in: ids.slice(0, 4) }, isActive: true }, include: { variants: true, category: true } });
  return ids.map((id) => ps.find((p) => p.id === id)).filter((p) => !!p).map((p) => {
    const colors = new Map<string, string>();
    p.variants.forEach((v) => v.color && v.colorHex && colors.set(v.color, v.colorHex));
    const cfg = parseJSON<CustomizationConfig>(p.customization, {});
    return {
      id: p.id, slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, rating: p.rating, reviewCount: p.reviewCount,
      brand: p.brand, category: p.category.name, image: productImage(p), customizable: p.customizable,
      customOptions: [cfg.text?.enabled && "Text", cfg.photo?.enabled && "Photo"].filter(Boolean).join(" + "),
      colors: [...colors].map(([name, hex]) => ({ name, hex })),
      sizes: [...new Set(p.variants.map((v) => v.size).filter(Boolean))] as string[],
      inStock: p.variants.some((v) => v.stock > 0),
      specs: parseJSON<Record<string, string>>(p.specs, {}), highlights: parseJSON<string[]>(p.highlights, []),
    };
  });
}
