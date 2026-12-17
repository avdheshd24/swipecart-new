import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { productImage } from "@/lib/mockup";
import { inr } from "@/lib/utils";
import ProductRowActions from "@/components/admin/ProductRowActions";
import Img from "@/components/Img";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const list = await db.product.findMany({ where: q ? { name: { contains: q } } : {}, include: { variants: true, category: true }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products ({list.length})</h1>
        <div className="flex gap-2">
          <form><input name="q" defaultValue={q} placeholder="Search products" className="input" /></form>
          <Link href="/admin/products/new" className="btn-primary"><Plus className="size-4" />Add product</Link>
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500"><tr><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Variants</th><th>Stock</th><th>Status</th><th /></tr></thead>
          <tbody>
            {list.map((p) => {
              const stock = p.variants.reduce((a, v) => a + v.stock, 0);
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className="relative block shrink-0 overflow-hidden size-10 rounded bg-zinc-100"><Img src={productImage(p)} alt="" sizes="80px" /></span>
                      <div><Link href={`/admin/products/${p.id}`} className="font-medium hover:text-brand-600">{p.name}</Link>
                        <p className="text-xs text-zinc-400">{p.customizable && "✨ Customisable · "}{p.isFeatured && "★ Featured"}</p></div>
                    </div>
                  </td>
                  <td>{p.category.name}</td>
                  <td>{inr(p.price)} <span className="text-xs text-zinc-400 line-through">{inr(p.mrp)}</span></td>
                  <td>{p.variants.length}</td>
                  <td className={stock === 0 ? "font-semibold text-rose-600" : stock < 20 ? "text-orange-600" : ""}>{stock}</td>
                  <td>{p.isActive ? <span className="text-emerald-700">Active</span> : <span className="text-zinc-400">Hidden</span>}</td>
                  <td className="pr-3"><ProductRowActions id={p.id} active={p.isActive} slug={p.slug} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
