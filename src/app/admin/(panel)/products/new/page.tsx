import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";

const getAddOns = () => db.addOn.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, price: true, applyToAll: true } });
export default async function NewProduct() {
  const cats = await db.category.findMany({ include: { parent: true }, orderBy: { sortOrder: "asc" } });
  return <ProductForm addOns={await getAddOns()} categories={cats.map((c) => ({ id: c.id, name: c.parent ? `${c.parent.name} › ${c.name}` : c.name }))} />;
}
