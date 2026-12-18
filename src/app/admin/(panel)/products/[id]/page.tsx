import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { parseJSON } from "@/lib/utils";
import ProductForm from "@/components/admin/ProductForm";

const getAddOns = () => db.addOn.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, price: true, applyToAll: true } });

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, cats] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: true, addOns: { select: { id: true } } } }),
    db.category.findMany({ include: { parent: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (!p) notFound();
  return (
    <ProductForm
      addOns={await getAddOns()}
      categories={cats.map((c) => ({ id: c.id, name: c.parent ? `${c.parent.name} › ${c.name}` : c.name }))}
      initial={{
        id: p.id, name: p.name, slug: p.slug, description: p.description, brand: p.brand ?? "", price: p.price, mrp: p.mrp,
        categoryId: p.categoryId, mockup: p.mockup ?? "", images: parseJSON(p.images, []), tags: p.tags,
        highlights: parseJSON(p.highlights, []), specs: parseJSON(p.specs, {}), isFeatured: p.isFeatured, isNew: p.isNew, isActive: p.isActive,
        metaTitle: p.metaTitle ?? "", metaDescription: p.metaDescription ?? "", addOnIds: p.addOns.map((a) => a.id),
        customizable: p.customizable, customization: parseJSON(p.customization, {}),
        variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, color: v.color ?? "", colorHex: v.colorHex ?? "#ffffff", image: v.image ?? "", size: v.size ?? "", stock: v.stock, priceDelta: v.priceDelta })),
      }}
    />
  );
}
