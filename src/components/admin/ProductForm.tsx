"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Wand2, Loader2, Save } from "lucide-react";
import { saveProduct } from "@/app/actions/admin";
import { MOCKUPS, mockupURL } from "@/lib/mockup";
import type { CustomizationConfig } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { toast } from "@/components/Toast";
import ImageUploader from "./ImageUploader";
import Img from "@/components/Img";

type V = { id?: string; sku: string; color: string; colorHex: string; image?: string; size: string; stock: number; priceDelta: number };
type P = {
  id?: string; name: string; slug: string; description: string; brand: string; price: number; mrp: number; categoryId: string;
  mockup: string; images: string[]; tags: string; highlights: string[]; specs: Record<string, string>;
  isFeatured: boolean; isNew: boolean; isActive: boolean; customizable: boolean; customization: CustomizationConfig; variants: V[];
  metaTitle: string; metaDescription: string; addOnIds: string[];
};

const EMPTY: P = {
  name: "", slug: "", description: "", brand: "Swipecart", price: 0, mrp: 0, categoryId: "", mockup: "tshirt", images: [], tags: "",
  highlights: [], specs: {}, isFeatured: false, isNew: true, isActive: true, customizable: true, metaTitle: "", metaDescription: "", addOnIds: [],
  customization: { text: { enabled: true, label: "Name / text", maxLength: 20, fonts: ["Poppins", "Pacifico", "Playfair Display", "Bebas Neue", "Dancing Script"], colors: ["#18181b", "#ffffff", "#dc2626", "#d4a017"] }, photo: { enabled: true, label: "Upload your photo" }, extraPrice: 0, giftWrap: true, giftMessage: true },
  variants: [],
};

export default function ProductForm({ initial, categories, addOns }: { initial?: P; categories: { id: string; name: string }[]; addOns: { id: string; name: string; price: number; applyToAll: boolean }[] }) {
  const router = useRouter();
  const [p, setP] = useState<P>(initial ?? EMPTY);
  const [saving, setSaving] = useState(false);
  const [gen, setGen] = useState({ colors: "White:#ffffff, Black:#18181b", sizes: "S, M, L, XL", stock: 20 });
  const set = <K extends keyof P>(k: K, v: P[K]) => setP((s) => ({ ...s, [k]: v }));
  const cust = p.customization;
  const setCust = (c: Partial<CustomizationConfig>) => set("customization", { ...cust, ...c });
  const specRows = Object.entries(p.specs);

  function generate() {
    const colors = gen.colors.split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [n, h] = s.split(":"); return { n: n.trim(), h: (h ?? "#cccccc").trim() }; });
    const sizes = gen.sizes.split(",").map((s) => s.trim()).filter(Boolean);
    const base = (p.slug || slugify(p.name) || "sku").toUpperCase().slice(0, 10);
    const rows: V[] = [];
    for (const c of colors.length ? colors : [{ n: "", h: "" }])
      for (const s of sizes.length ? sizes : [""])
        rows.push({ sku: [base, c.n.replace(/\s/g, "").slice(0, 4).toUpperCase(), s].filter(Boolean).join("-"), color: c.n, colorHex: c.h, size: s, stock: gen.stock, priceDelta: 0 });
    set("variants", rows);
  }

  async function submit() {
    setSaving(true);
    const r = await saveProduct({
      ...p, mockup: p.mockup || null,
      variants: p.variants.map((v) => ({ ...v, color: v.color || null, colorHex: v.color ? v.colorHex : null, size: v.size || null })),
    });
    setSaving(false);
    if (!r.ok) { toast(r.message, "err"); return; }
    toast("Product saved");
    router.push(`/admin/products/${r.id}`); router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.id ? "Edit product" : "New product"}</h1>
        <button onClick={submit} disabled={saving} className="btn-primary">{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save product</button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Box title="Basic information">
            <div className="grid gap-3 sm:grid-cols-2">
              <L label="Product name" wide><input value={p.name} onChange={(e) => set("name", e.target.value)} className="input" /></L>
              <L label="URL slug (auto if empty)"><input value={p.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(p.name)} className="input" /></L>
              <L label="Brand"><input value={p.brand} onChange={(e) => set("brand", e.target.value)} className="input" /></L>
              <L label="Description" wide><textarea rows={4} value={p.description} onChange={(e) => set("description", e.target.value)} className="input" /></L>
              <L label="Highlights (one per line)" wide><textarea rows={3} value={p.highlights.join("\n")} onChange={(e) => set("highlights", e.target.value.split("\n"))} className="input" /></L>
              <L label="Tags / occasions (comma separated: birthday, anniversary…)" wide><input value={p.tags} onChange={(e) => set("tags", e.target.value)} className="input" /></L>
            </div>
          </Box>

          <Box title="Pricing">
            <div className="grid gap-3 sm:grid-cols-3">
              <L label="Selling price (₹)"><input type="number" value={p.price || ""} onChange={(e) => set("price", Number(e.target.value))} className="input" /></L>
              <L label="MRP (₹)"><input type="number" value={p.mrp || ""} onChange={(e) => set("mrp", Number(e.target.value))} className="input" /></L>
              <div className="self-end pb-2 text-sm text-emerald-700">{p.mrp > p.price && p.price > 0 ? `${Math.round(((p.mrp - p.price) / p.mrp) * 100)}% discount` : ""}</div>
            </div>
          </Box>

          <Box title={`Variants — colour × size (${p.variants.length})`}>
            <div className="mb-4 grid gap-2 rounded-xl bg-zinc-50 p-3 sm:grid-cols-[2fr_1.3fr_80px_auto]">
              <L label="Colours (Name:#hex, …)"><input value={gen.colors} onChange={(e) => setGen({ ...gen, colors: e.target.value })} className="input" /></L>
              <L label="Sizes (comma separated)"><input value={gen.sizes} onChange={(e) => setGen({ ...gen, sizes: e.target.value })} className="input" /></L>
              <L label="Stock each"><input type="number" value={gen.stock} onChange={(e) => setGen({ ...gen, stock: Number(e.target.value) })} className="input" /></L>
              <button onClick={() => (!p.variants.length || confirm("Replace current variants?")) && generate()} className="btn-dark self-end"><Wand2 className="size-4" />Generate</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-zinc-500"><tr><th className="pb-2">SKU</th><th>Colour</th><th>Hex</th><th>Photo URL</th><th>Size</th><th>Stock</th><th>+ Price</th><th /></tr></thead>
                <tbody>
                  {p.variants.map((v, i) => {
                    const upd = (k: keyof V, val: string | number) => set("variants", p.variants.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
                    return (
                      <tr key={v.id ?? i}>
                        <td className="pr-1"><input value={v.sku} onChange={(e) => upd("sku", e.target.value)} className="input py-1.5 font-mono text-xs" /></td>
                        <td className="pr-1"><input value={v.color} onChange={(e) => upd("color", e.target.value)} className="input py-1.5" /></td>
                        <td className="pr-1"><input type="color" value={v.colorHex || "#ffffff"} onChange={(e) => upd("colorHex", e.target.value)} className="h-9 w-12 rounded border" /></td>
                        <td className="pr-1"><input value={v.image ?? ""} onChange={(e) => upd("image", e.target.value)} placeholder="optional — copy from Photos" title="Photo shown when this colour is selected" className="input w-40 py-1.5 text-xs" /></td>
                        <td className="pr-1"><input value={v.size} onChange={(e) => upd("size", e.target.value)} className="input w-24 py-1.5" /></td>
                        <td className="pr-1"><input type="number" value={v.stock} onChange={(e) => upd("stock", Number(e.target.value))} className={`input w-20 py-1.5 ${v.stock === 0 ? "border-rose-300" : ""}`} /></td>
                        <td className="pr-1"><input type="number" value={v.priceDelta} onChange={(e) => upd("priceDelta", Number(e.target.value))} className="input w-20 py-1.5" /></td>
                        <td><button onClick={() => set("variants", p.variants.filter((_, j) => j !== i))} className="p-1.5 text-rose-600"><Trash2 className="size-4" /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button onClick={() => set("variants", [...p.variants, { sku: "", color: "", colorHex: "#ffffff", size: "", stock: 10, priceDelta: 0 }])} className="btn-ghost mt-2 text-sm"><Plus className="size-4" />Add variant row</button>
          </Box>

          <Box title="Specifications">
            {specRows.map(([k, v], i) => (
              <div key={i} className="mb-2 grid grid-cols-[1fr_2fr_auto] gap-2">
                <input value={k} onChange={(e) => { const r = [...specRows]; r[i] = [e.target.value, v]; set("specs", Object.fromEntries(r)); }} className="input" placeholder="e.g. Fabric" />
                <input value={v} onChange={(e) => { const r = [...specRows]; r[i] = [k, e.target.value]; set("specs", Object.fromEntries(r)); }} className="input" placeholder="e.g. 100% Cotton" />
                <button onClick={() => set("specs", Object.fromEntries(specRows.filter((_, j) => j !== i)))} className="p-2 text-rose-600"><Trash2 className="size-4" /></button>
              </div>
            ))}
            <button onClick={() => set("specs", { ...p.specs, [`Spec ${specRows.length + 1}`]: "" })} className="btn-ghost text-sm"><Plus className="size-4" />Add specification</button>
          </Box>
        </div>

        <div className="space-y-6">
          <Box title="Organisation">
            <L label="Category">
              <select value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="input">
                <option value="">Select…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </L>
            <div className="mt-3 space-y-2 text-sm">
              <Check label="Active (visible in store)" v={p.isActive} on={(v) => set("isActive", v)} />
              <Check label="Featured on home page" v={p.isFeatured} on={(v) => set("isFeatured", v)} />
              <Check label="Show “New” badge (auto for 30 days after adding)" v={p.isNew} on={(v) => set("isNew", v)} />
            </div>
          </Box>

          <Box title="Images">
            <L label="Generated mockup (recolours per variant)">
              <select value={p.mockup} onChange={(e) => set("mockup", e.target.value)} className="input">
                <option value="">None — use photos below</option>
                {MOCKUPS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </L>
            {p.mockup && (
              <span className="relative block shrink-0 overflow-hidden mt-2 aspect-square w-32 rounded-lg border"><Img src={mockupURL(p.mockup, p.variants[0]?.colorHex)} alt="" sizes="(min-width:768px) 25vw, 50vw" /></span>
            )}
            <div className="mt-3"><ImageUploader value={p.images.filter(Boolean)} onChange={(v) => set("images", v)} label="Product photos (first = main when no mockup)" /></div>
          </Box>

          <Box title="Add-ons">
            {addOns.length === 0 ? <p className="text-sm text-zinc-500">No add-ons yet — create them under Admin → Add-ons.</p> : (
              <div className="space-y-2 text-sm">
                {addOns.map((a) => (
                  <label key={a.id} className="flex items-center gap-2">
                    <input type="checkbox" disabled={a.applyToAll} checked={a.applyToAll || p.addOnIds.includes(a.id)} onChange={(e) => set("addOnIds", e.target.checked ? [...p.addOnIds, a.id] : p.addOnIds.filter((x) => x !== a.id))} className="size-4 accent-brand-600" />
                    <span className="flex-1">{a.name} <span className="text-zinc-500">₹{a.price}</span></span>
                    {a.applyToAll && <span className="text-[10px] text-zinc-500">all products</span>}
                  </label>
                ))}
              </div>
            )}
          </Box>

          <Box title="SEO (Google)">
            <L label={`Meta title (${p.metaTitle.length}/70) — blank = automatic`}><input value={p.metaTitle} maxLength={70} onChange={(e) => set("metaTitle", e.target.value)} placeholder={p.name} className="input" /></L>
            <div className="mt-2"><L label={`Meta description (${p.metaDescription.length}/170)`}><textarea rows={3} maxLength={170} value={p.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} placeholder={p.description.slice(0, 150)} className="input" /></L></div>
            <div className="mt-3 rounded-lg border bg-white p-3 text-xs">
              <p className="truncate text-[#1a0dab]">{p.metaTitle || `${p.name} — ₹${p.price}`} | Swipecart</p>
              <p className="text-emerald-800">swipecart.in/product/{p.slug || slugify(p.name)}</p>
              <p className="line-clamp-2 text-zinc-600">{p.metaDescription || p.description.slice(0, 160)}</p>
            </div>
          </Box>

          <Box title="Personalisation">
            <Check label="Customers can personalise this" v={p.customizable} on={(v) => set("customizable", v)} />
            {p.customizable && (
              <div className="mt-3 space-y-3 text-sm">
                <Check label="Custom text" v={!!cust.text?.enabled} on={(v) => setCust({ text: { ...cust.text, enabled: v } })} />
                {cust.text?.enabled && (
                  <div className="grid grid-cols-2 gap-2 pl-6">
                    <L label="Field label"><input value={cust.text.label ?? ""} onChange={(e) => setCust({ text: { ...cust.text!, label: e.target.value } })} className="input py-1.5" /></L>
                    <L label="Max characters"><input type="number" value={cust.text.maxLength ?? 20} onChange={(e) => setCust({ text: { ...cust.text!, maxLength: Number(e.target.value) } })} className="input py-1.5" /></L>
                    <L label="Fonts (comma separated)" wide><input value={cust.text.fonts?.join(", ") ?? ""} onChange={(e) => setCust({ text: { ...cust.text!, fonts: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } })} className="input py-1.5" /></L>
                    <L label="Text colours (hex, comma separated)" wide><input value={cust.text.colors?.join(", ") ?? ""} onChange={(e) => setCust({ text: { ...cust.text!, colors: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } })} className="input py-1.5" /></L>
                  </div>
                )}
                <Check label="Photo upload" v={!!cust.photo?.enabled} on={(v) => setCust({ photo: { ...cust.photo, enabled: v } })} />
                <L label="Personalisation charge (₹, per unit)"><input type="number" value={cust.extraPrice ?? 0} onChange={(e) => setCust({ extraPrice: Number(e.target.value) })} className="input" /></L>
              </div>
            )}
          </Box>
        </div>
      </div>
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-5"><h2 className="mb-4 font-semibold">{title}</h2>{children}</section>;
}
function L({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return <label className={`block ${wide ? "sm:col-span-2" : ""}`}><span className="label">{label}</span>{children}</label>;
}
function Check({ label, v, on }: { label: string; v: boolean; on: (v: boolean) => void }) {
  return <label className="flex items-center gap-2"><input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} className="size-4 accent-brand-600" />{label}</label>;
}
