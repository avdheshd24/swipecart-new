import Link from "next/link";
import { Plus, ExternalLink, Pencil } from "lucide-react";
import { db } from "@/lib/db";
import { DEFAULT_PAGES } from "@/lib/default-pages";

export const metadata = { title: "Pages & policies" };
export const dynamic = "force-dynamic";

export default async function PagesAdmin() {
  // First visit: copy the built-in default pages into the database so they become editable.
  if ((await db.page.count()) === 0) await db.page.createMany({ data: DEFAULT_PAGES });
  const pages = await db.page.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Pages & policies</h1><p className="text-sm text-zinc-600">About, contact, FAQ, shipping, returns, privacy, terms — or any new page.</p></div>
        <Link href="/admin/pages/new" className="btn-primary"><Plus className="size-4" />New page</Link>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-600"><tr><th className="p-3">Title</th><th className="p-3">URL</th><th className="p-3">Status</th><th className="p-3">Footer</th><th className="p-3">Updated</th><th className="p-3" /></tr></thead>
          <tbody>{pages.map((p) => (
            <tr key={p.slug} className="border-t">
              <td className="p-3 font-medium"><Link href={`/admin/pages/${p.slug}`} className="hover:text-brand-700">{p.title}</Link></td>
              <td className="p-3 text-zinc-600">/pages/{p.slug}</td>
              <td className="p-3">{p.isPublished ? <span className="chip bg-emerald-50 text-emerald-800">Published</span> : <span className="chip bg-zinc-100 text-zinc-700">Draft</span>}</td>
              <td className="p-3">{p.showInFooter ? "Yes" : "—"}</td>
              <td className="p-3 text-zinc-600">{p.updatedAt.toLocaleDateString("en-IN")}</td>
              <td className="p-3"><div className="flex justify-end gap-1">
                <Link href={`/admin/pages/${p.slug}`} className="btn-ghost px-2 py-1" aria-label={`Edit ${p.title}`}><Pencil className="size-4" /></Link>
                <a href={`/pages/${p.slug}`} target="_blank" className="btn-ghost px-2 py-1" aria-label={`View ${p.title}`}><ExternalLink className="size-4" /></a>
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  );
}
