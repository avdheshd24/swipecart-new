import Link from "next/link";
import { db } from "@/lib/db";
import { updateStock } from "@/app/actions/admin-store";
import { cn } from "@/lib/utils";

export const metadata = { title: "Inventory" };
export const dynamic = "force-dynamic";

export default async function Inventory({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { f = "low", q = "" } = await searchParams;
  const variants = await db.variant.findMany({
    where: {
      ...(f === "low" ? { stock: { lte: 5 } } : f === "out" ? { stock: 0 } : {}),
      ...(q ? { OR: [{ sku: { contains: q } }, { product: { name: { contains: q } } }] } : {}),
    },
    include: { product: { select: { id: true, name: true, isActive: true } } },
    orderBy: [{ stock: "asc" }, { product: { name: "asc" } }],
    take: 300,
  });
  const [low, out, total] = await Promise.all([db.variant.count({ where: { stock: { lte: 5 } } }), db.variant.count({ where: { stock: 0 } }), db.variant.count()]);
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Inventory</h1>
      <p className="mb-5 text-sm text-zinc-600">Update stock for every size/colour in one place. Stock is reduced automatically when orders are placed and restored on cancellation.</p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[["low", `Low stock ≤5 (${low})`], ["out", `Out of stock (${out})`], ["all", `All variants (${total})`]].map(([k, l]) => <Link key={k} href={`?f=${k}`} className={cn("chip", f === k ? "bg-zinc-900 text-white" : "bg-white")}>{l}</Link>)}
        <form className="ml-auto"><input type="hidden" name="f" value={f} /><input name="q" defaultValue={q} placeholder="Search SKU or product" className="input py-1.5 text-sm" /></form>
      </div>
      <form action={updateStock} className="overflow-hidden rounded-2xl border bg-white">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-600"><tr><th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Colour / size</th><th className="w-32 p-3">Stock</th></tr></thead>
          <tbody>{variants.map((v) => (
            <tr key={v.id} className="border-t">
              <td className="p-3"><Link href={`/admin/products/${v.product.id}`} className="font-medium hover:text-brand-700">{v.product.name}</Link>{!v.product.isActive && <span className="ml-2 text-xs text-zinc-500">(hidden)</span>}</td>
              <td className="p-3 font-mono text-xs">{v.sku}</td>
              <td className="p-3">{[v.color, v.size].filter(Boolean).join(" / ") || "—"}</td>
              <td className="p-3"><input name={`stock_${v.id}`} type="number" min={0} defaultValue={v.stock} aria-label={`Stock for ${v.sku}`} className={cn("input w-24 py-1.5", v.stock === 0 ? "border-red-400 bg-red-50" : v.stock <= 5 && "border-amber-400 bg-amber-50")} /></td>
            </tr>
          ))}
          {!variants.length && <tr><td colSpan={4} className="p-10 text-center text-zinc-500">Nothing here — stock levels look healthy 🎉</td></tr>}
          </tbody>
        </table></div>
        {variants.length > 0 && <div className="sticky bottom-0 border-t bg-white p-3 text-right"><button className="btn-primary">Save stock</button></div>}
      </form>
    </div>
  );
}
