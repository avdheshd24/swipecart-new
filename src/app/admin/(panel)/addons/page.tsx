import { db } from "@/lib/db";
import { inr } from "@/lib/utils";
import { saveAddOn, deleteAddOn } from "@/app/actions/admin";
import ImageField from "@/components/admin/ImageField";
import ConfirmButton from "@/components/admin/ConfirmButton";
import Img from "@/components/Img";

export default async function AddOns({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const list = await db.addOn.findMany({ include: { _count: { select: { products: true } } }, orderBy: { sortOrder: "asc" } });
  const a = list.find((x) => x.id === edit);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-2xl font-bold">Add-ons</h1>
        <p className="mb-4 text-sm text-zinc-600">Extras customers can add to a product (gift box, card, chocolates, express printing…). Mark &ldquo;All products&rdquo; or attach to specific products from the product editor.</p>
        <div className="card divide-y">
          {list.map((x) => (
            <div key={x.id} className="flex items-center gap-3 p-3 text-sm">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><Img src={x.image} alt="" sizes="96px" /></span>
              <div className="flex-1"><p className="font-medium">{x.name} {!x.isActive && <span className="text-xs text-zinc-400">(hidden)</span>}</p><p className="text-xs text-zinc-500">{x.description}</p></div>
              <span className="text-xs text-zinc-600">{x.applyToAll ? "All products" : `${x._count.products} products`}</span>
              <b>{inr(x.price)}</b>
              <a href={`?edit=${x.id}`} className="text-xs font-semibold">Edit</a>
              <ConfirmButton action={deleteAddOn} id={x.id} />
            </div>
          ))}
          {list.length === 0 && <p className="p-6 text-center text-sm text-zinc-500">No add-ons yet.</p>}
        </div>
      </div>
      <form action={saveAddOn} key={a?.id ?? "new"} className="card h-fit space-y-3 p-5">
        <h2 className="font-semibold">{a ? "Edit add-on" : "New add-on"}</h2>
        {a && <input type="hidden" name="id" value={a.id} />}
        <label className="block"><span className="label">Name</span><input name="name" required defaultValue={a?.name} className="input" /></label>
        <label className="block"><span className="label">Short description</span><input name="description" defaultValue={a?.description ?? ""} className="input" /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="label">Price (₹)</span><input name="price" type="number" min={0} required defaultValue={a?.price} className="input" /></label>
          <label className="block"><span className="label">Sort order</span><input name="sortOrder" type="number" defaultValue={a?.sortOrder ?? list.length} className="input" /></label>
        </div>
        <ImageField name="image" initial={a?.image} label="Image (optional)" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="applyToAll" defaultChecked={a?.applyToAll} className="accent-brand-600" />Show on all products</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={a?.isActive ?? true} className="accent-brand-600" />Active</label>
        <div className="flex gap-2"><button className="btn-primary">Save</button>{a && <a href="/admin/addons" className="btn-ghost">New</a>}</div>
      </form>
    </div>
  );
}
