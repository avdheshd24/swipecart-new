import { db } from "@/lib/db";
import { saveTestimonial, deleteTestimonial } from "@/app/actions/admin";
import ImageField from "@/components/admin/ImageField";
import ConfirmButton from "@/components/admin/ConfirmButton";
import Img from "@/components/Img";

export const metadata = { title: "Testimonials" };

export default async function Testimonials({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const list = await db.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  const t = list.find((x) => x.id === edit);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div>
        <h1 className="text-2xl font-bold">Testimonials</h1>
        <p className="mb-4 text-sm text-zinc-600">Shown in the “What our customers say” section on the home page.</p>
        <div className="space-y-3">
          {list.map((x) => (
            <div key={x.id} className="card flex gap-3 p-4 text-sm">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-zinc-100"><Img src={x.image} alt="" sizes="48px" /></span>
              <div className="flex-1">
                <p className="font-semibold">{x.name}{x.city && <span className="font-normal text-zinc-500"> · {x.city}</span>} <span className="text-amber-500">{"★".repeat(x.rating)}</span> {!x.isActive && <span className="text-xs text-zinc-400">(hidden)</span>}</p>
                <p className="mt-1 text-zinc-600">{x.text}</p>
              </div>
              <a href={`?edit=${x.id}`} className="text-xs font-semibold">Edit</a>
              <ConfirmButton action={deleteTestimonial} id={x.id} />
            </div>
          ))}
          {!list.length && <p className="card p-6 text-center text-zinc-500">No testimonials yet.</p>}
        </div>
      </div>
      <form action={saveTestimonial} key={t?.id ?? "new"} className="card h-fit space-y-3 p-5">
        <h2 className="font-semibold">{t ? "Edit testimonial" : "New testimonial"}</h2>
        {t && <input type="hidden" name="id" value={t.id} />}
        <ImageField name="image" initial={t?.image ?? undefined} label="Photo" />
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="label">Name *</span><input name="name" required defaultValue={t?.name} className="input" /></label>
          <label className="block"><span className="label">City</span><input name="city" defaultValue={t?.city ?? ""} className="input" /></label>
          <label className="block"><span className="label">Rating</span><select name="rating" defaultValue={t?.rating ?? 5} className="input">{[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}</select></label>
          <label className="block"><span className="label">Order</span><input name="sortOrder" type="number" defaultValue={t?.sortOrder ?? list.length + 1} className="input" /></label>
        </div>
        <label className="block"><span className="label">Text *</span><textarea name="text" required rows={4} defaultValue={t?.text} className="input" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={t?.isActive ?? true} className="accent-brand-600" />Show on website</label>
        <div className="flex gap-2"><button className="btn-primary">Save</button>{t && <a href="/admin/testimonials" className="btn-ghost">New</a>}</div>
      </form>
    </div>
  );
}
