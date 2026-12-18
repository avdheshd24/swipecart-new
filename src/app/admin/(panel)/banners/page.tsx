import { db } from "@/lib/db";
import { saveBanner, deleteBanner } from "@/app/actions/admin";
import ImageField from "@/components/admin/ImageField";
import ConfirmButton from "@/components/admin/ConfirmButton";
import Img from "@/components/Img";

export default async function Banners({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const list = await db.banner.findMany({ orderBy: { sortOrder: "asc" } });
  const b = list.find((x) => x.id === edit);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div>
        <h1 className="text-2xl font-bold">Home page banners</h1>
        <p className="mb-4 text-sm text-zinc-600">Upload any size — images are cropped to fit the slider on desktop and mobile. Recommended size 1600 × 400 (4:1). If your banner artwork already contains the text, untick “Show title over image”.</p>
        <div className="space-y-3">
          {list.map((x, i) => (
            <div key={x.id} className="card overflow-hidden">
              <div className="relative aspect-[4/1] bg-zinc-100"><Img src={x.image} alt={x.title} sizes="700px" priority={i === 0} /></div>
              <div className="flex items-center gap-3 p-3 text-sm">
                <div className="flex-1"><p className="font-semibold">{x.title} {!x.isActive && <span className="text-xs text-zinc-400">(hidden)</span>}</p><p className="text-xs text-zinc-500">{x.subtitle} → {x.link}</p></div>
                <a href={`?edit=${x.id}`} className="text-xs font-semibold">Edit</a>
                <ConfirmButton action={deleteBanner} id={x.id} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <form action={saveBanner} key={b?.id ?? "new"} className="card h-fit space-y-3 p-5">
        <h2 className="font-semibold">{b ? "Edit banner" : "New banner"}</h2>
        {b && <input type="hidden" name="id" value={b.id} />}
        <ImageField name="image" initial={b?.image} label="Banner image *" />
        <label className="block"><span className="label">Title *</span><input name="title" required defaultValue={b?.title} className="input" /></label>
        <label className="block"><span className="label">Subtitle</span><input name="subtitle" defaultValue={b?.subtitle ?? ""} className="input" /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="label">Button text</span><input name="ctaText" defaultValue={b?.ctaText ?? "Shop now"} className="input" /></label>
          <label className="block"><span className="label">Link</span><input name="link" defaultValue={b?.link ?? "/shop"} className="input" /></label>
          <label className="block"><span className="label">Order</span><input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? list.length + 1} className="input" /></label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="textOverlay" defaultChecked={b?.textOverlay ?? true} className="accent-brand-600" />Show title &amp; button over image</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} className="accent-brand-600" />Active</label>
        <div className="flex gap-2"><button className="btn-primary">Save banner</button>{b && <a href="/admin/banners" className="btn-ghost">New</a>}</div>
      </form>
    </div>
  );
}
