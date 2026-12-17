import { db } from "@/lib/db";
import { saveCategory } from "@/app/actions/admin";
import DeleteCategory from "@/components/admin/DeleteCategory";
import ImageField from "@/components/admin/ImageField";

export default async function Categories({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const all = await db.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { sortOrder: "asc" } });
  const roots = all.filter((c) => !c.parentId);
  const editing = all.find((c) => c.id === edit);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <h1 className="mb-4 text-2xl font-bold">Categories & menu</h1>
        <div className="card divide-y">
          {roots.map((r) => (
            <div key={r.id} className="p-4">
              <Row c={r} bold />
              <div className="ml-6 mt-2 space-y-1 border-l pl-4">{all.filter((c) => c.parentId === r.id).map((c) => <Row key={c.id} c={c} />)}</div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">Top-level categories appear in the header mega-menu; sub-categories appear in their dropdown. Lower sort order shows first.</p>
      </div>
      <form action={saveCategory} key={editing?.id ?? "new"} className="card h-fit space-y-3 p-5">
        <h2 className="font-semibold">{editing ? "Edit category" : "Add category"}</h2>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <label className="block"><span className="label">Name</span><input name="name" required defaultValue={editing?.name} className="input" /></label>
        <label className="block"><span className="label">Slug (auto if empty)</span><input name="slug" defaultValue={editing?.slug} className="input" /></label>
        <label className="block"><span className="label">Parent</span>
          <select name="parentId" defaultValue={editing?.parentId ?? ""} className="input"><option value="">— Top level (menu) —</option>{roots.filter((r) => r.id !== editing?.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        </label>
        <label className="block"><span className="label">Description</span><input name="description" defaultValue={editing?.description ?? ""} className="input" /></label>
        <ImageField name="image" initial={editing?.image} label="Category image" />
        <label className="block"><span className="label">SEO title</span><input name="metaTitle" maxLength={70} defaultValue={editing?.metaTitle ?? ""} className="input" /></label>
        <label className="block"><span className="label">SEO description</span><textarea name="metaDescription" maxLength={170} rows={2} defaultValue={editing?.metaDescription ?? ""} className="input" /></label>
        <label className="block"><span className="label">Sort order</span><input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? all.length} className="input" /></label>
        <div className="flex gap-2"><button className="btn-primary">Save</button>{editing && <a href="/admin/categories" className="btn-ghost">Cancel</a>}</div>
      </form>
    </div>
  );
}

function Row({ c, bold }: { c: { id: string; name: string; slug: string; _count: { products: number } }; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={bold ? "font-semibold" : ""}>{c.name} <span className="text-xs text-zinc-400">/{c.slug} · {c._count.products} products</span></span>
      <span className="flex gap-3 text-xs"><a href={`?edit=${c.id}`} className="font-semibold text-zinc-600">Edit</a><DeleteCategory id={c.id} /></span>
    </div>
  );
}
