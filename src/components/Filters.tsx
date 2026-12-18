"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SlidersHorizontal, X, ChevronDown, Loader2, ArrowUpDown, Check as CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Cat = { name: string; slug: string; count: number; children: { name: string; slug: string; count: number }[] };
export type FacetProps = {
  colors: { name: string; hex: string }[]; sizes: string[]; brands: string[]; tags: string[];
  categories: Cat[]; subcategories: { name: string; slug: string; count: number }[]; priceMin: number; priceMax: number; hasCustom: boolean;
};

const SORTS = [["popular", "Popularity"], ["new", "Newest first"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["rating", "Customer rating"], ["discount", "Biggest discount"]] as const;
const LIST_KEYS = ["cats", "colors", "sizes", "brands", "tags"];
const ALL_KEYS = [...LIST_KEYS, "min", "max", "rating", "custom", "instock", "disc", "new"];

export default function Filters({ facets, total, mode, lockedCategory }: { facets: FacetProps; total: number; mode: "sidebar" | "bar"; lockedCategory?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [pending, start] = useTransition();
  const sort = sp.get("sort") ?? "popular";
  // The bottom Sort|Filter bar adds height above the tab bar: push toasts/compare tray up by that much.
  useEffect(() => {
    if (mode !== "bar") return;
    document.documentElement.style.setProperty("--extra-bar", "48px");
    return () => { document.documentElement.style.removeProperty("--extra-bar"); };
  }, [mode]);
  const list = (k: string) => sp.get(k)?.split(",").filter(Boolean) ?? [];

  const push = (n: URLSearchParams) => { n.delete("page"); start(() => router.push(`${path}${n.size ? `?${n}` : ""}`, { scroll: false })); };
  const update = (k: string, v: string | null) => { const n = new URLSearchParams(sp.toString()); if (v) n.set(k, v); else n.delete(k); push(n); };
  const toggle = (k: string, v: string) => { const cur = list(k); update(k, (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") || null); };
  const clearAll = () => { const n = new URLSearchParams(); if (sp.get("q")) n.set("q", sp.get("q")!); if (sp.get("sort")) n.set("sort", sp.get("sort")!); push(n); };

  // Applied filter chips
  const chips: { label: string; remove: () => void }[] = [];
  for (const k of LIST_KEYS) for (const v of list(k)) chips.push({ label: k === "cats" ? facets.categories.flatMap((c) => [c, ...c.children]).find((c) => c.slug === v)?.name ?? v : v, remove: () => toggle(k, v) });
  if (sp.get("min") || sp.get("max")) chips.push({ label: `₹${sp.get("min") ?? 0} – ${sp.get("max") ? "₹" + sp.get("max") : "any"}`, remove: () => { const n = new URLSearchParams(sp.toString()); n.delete("min"); n.delete("max"); push(n); } });
  if (sp.get("disc")) chips.push({ label: `${sp.get("disc")}%+ off`, remove: () => update("disc", null) });
  if (sp.get("rating")) chips.push({ label: `${sp.get("rating")}★ & up`, remove: () => update("rating", null) });
  if (sp.get("new")) chips.push({ label: "New arrivals", remove: () => update("new", null) });
  if (sp.get("custom")) chips.push({ label: "Customisable", remove: () => update("custom", null) });
  if (sp.get("instock")) chips.push({ label: "In stock", remove: () => update("instock", null) });

  const body = (
    <div className="space-y-1 text-sm">
      <Section title="Quick filters" open>
        <div className="flex flex-col gap-1.5">
          <Check label="✨ New arrivals" on={sp.get("new") === "1"} set={(v) => update("new", v ? "1" : null)} />
          {(facets.hasCustom || sp.get("custom") === "1") && <Check label="🎨 Customisable" on={sp.get("custom") === "1"} set={(v) => update("custom", v ? "1" : null)} />}
          <Check label="In stock only" on={sp.get("instock") === "1"} set={(v) => update("instock", v ? "1" : null)} />
        </div>
      </Section>
      {lockedCategory && facets.subcategories.length > 1 && (
        <Section title="Type" open>
          <div className="flex flex-col gap-1">
            {facets.subcategories.map((c) => <Check key={c.slug} label={c.name} count={c.count} on={list("cats").includes(c.slug)} set={() => toggle("cats", c.slug)} />)}
          </div>
        </Section>
      )}
      {!lockedCategory && facets.categories.length > 0 && (
        <Section title="Category" open>
          <div className="flex flex-col gap-1">
            {facets.categories.map((c) => (
              <div key={c.slug}>
                <Check label={c.name} count={c.count} on={list("cats").includes(c.slug)} set={() => toggle("cats", c.slug)} />
                {c.children.length > 0 && (
                  <div className="ml-5 mt-1 flex flex-col gap-1">
                    {c.children.map((s) => <Check key={s.slug} label={s.name} count={s.count} on={list("cats").includes(s.slug)} set={() => toggle("cats", s.slug)} small />)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section title="Price" open>
        <PriceRange key={`${sp.get("min")}-${sp.get("max")}`} min={sp.get("min")} max={sp.get("max")} ceiling={facets.priceMax}
          apply={(a, b) => { const n = new URLSearchParams(sp.toString()); if (a) n.set("min", a); else n.delete("min"); if (b) n.set("max", b); else n.delete("max"); push(n); }} />
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {/* only price bands that contain products here */}
          {([[0, 499], [500, 999], [1000, 1999], [2000, null]] as [number, number | null][]).filter(([a, b]) => a <= facets.priceMax && (b == null || b >= facets.priceMin)).map(([a, b]) => {
            const on = sp.get("min") === String(a) && (sp.get("max") ?? "") === (b == null ? "" : String(b));
            return (
              <button key={a} onClick={() => { const n = new URLSearchParams(sp.toString()); if (on) { n.delete("min"); n.delete("max"); } else { n.set("min", String(a)); if (b != null) n.set("max", String(b)); else n.delete("max"); } push(n); }}
                className={cn("rounded-lg border px-2 py-1.5 text-xs", on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-zinc-200 bg-white")}>
                {b == null ? `₹${a}+` : `₹${a}–₹${b}`}
              </button>
            );
          })}
        </div>
      </Section>
      <Section title="Discount">
        {[10, 25, 40, 50].map((d) => <Radio key={d} name="disc" label={`${d}% or more`} on={sp.get("disc") === String(d)} set={() => update("disc", String(d))} />)}
      </Section>
      {facets.colors.length > 1 && (
      <Section title="Colour" open>
        <div className="flex flex-wrap gap-2">
          {facets.colors.map((c) => (
            <button key={c.name} title={c.name} aria-label={`Colour ${c.name}`} aria-pressed={list("colors").includes(c.name)} onClick={() => toggle("colors", c.name)}
              className={cn("size-7 rounded-full border-2 ring-offset-2", list("colors").includes(c.name) ? "border-white ring-2 ring-brand-600" : "border-zinc-200")} style={{ background: c.hex }} />
          ))}
        </div>
      </Section>
      )}
      {facets.sizes.length > 1 && (
      <Section title="Size" open>
        <div className="flex flex-wrap gap-1.5">
          {facets.sizes.map((s) => (
            <button key={s} aria-pressed={list("sizes").includes(s)} onClick={() => toggle("sizes", s)} className={cn("rounded-lg border px-2.5 py-1 text-xs", list("sizes").includes(s) ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white")}>{s}</button>
          ))}
        </div>
      </Section>
      )}
      {facets.tags.length > 1 && (
        <Section title="Occasion / theme">
          <div className="flex flex-wrap gap-1.5">
            {facets.tags.map((t) => <button key={t} aria-pressed={list("tags").includes(t)} onClick={() => toggle("tags", t)} className={cn("rounded-full border px-2.5 py-1 text-xs capitalize", list("tags").includes(t) ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white")}>{t.replace(/-/g, " ")}</button>)}
          </div>
        </Section>
      )}
      {facets.brands.length > 1 && (
        <Section title="Brand">{facets.brands.map((b) => <Check key={b} label={b} on={list("brands").includes(b)} set={() => toggle("brands", b)} />)}</Section>
      )}
      <Section title="Customer rating">
        {[4, 3].map((r) => <Radio key={r} name="rating" label={`${r}★ & above`} on={sp.get("rating") === String(r)} set={() => update("rating", String(r))} />)}
      </Section>
    </div>
  );

  if (mode === "sidebar") return <aside aria-label="Filters" className="hidden lg:block">{body}</aside>;
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex shrink-0 items-center gap-1.5 text-sm text-zinc-600">{pending && <Loader2 className="size-4 animate-spin" />}{total} products</p>
        {/* Desktop sort; phones use the bottom bar */}
        <label className="sr-only" htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => update("sort", e.target.value)} className="input hidden w-auto py-2 lg:block">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Phones: app-style Sort | Filter bar fixed at the bottom, above the tab bar */}
      <div className="fixed inset-x-0 bottom-[var(--bottom-offset)] z-30 grid grid-cols-2 divide-x border-t bg-white shadow-[0_-4px_16px_rgba(0,0,0,.06)] lg:hidden">
        <button onClick={() => setSortOpen(true)} className="app-press flex h-12 items-center justify-center gap-2 text-sm font-semibold">
          <ArrowUpDown className="size-4 text-brand-600" />
          <span className="leading-tight text-left">Sort<span className="block max-w-[9rem] truncate text-[10px] font-medium text-zinc-500">{SORTS.find(([v]) => v === sort)?.[1]}</span></span>
        </button>
        <button onClick={() => setOpen(true)} className="app-press flex h-12 items-center justify-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="size-4 text-brand-600" />Filter
          {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] text-white">{chips.length}</span>}
        </button>
      </div>
      {sortOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-label="Sort by">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSortOpen(false)} />
          <div className="sheet-up absolute inset-x-0 bottom-0 rounded-t-3xl bg-white pb-[calc(env(safe-area-inset-bottom)+8px)]">
            <span className="mx-auto mt-2 block h-1.5 w-10 rounded-full bg-zinc-300" aria-hidden />
            <p className="border-b px-5 pb-3 pt-2 text-xs font-bold uppercase tracking-wide text-zinc-500">Sort by</p>
            <ul>
              {SORTS.map(([v, l]) => (
                <li key={v}><button onClick={() => { update("sort", v); setSortOpen(false); }} className={cn("app-press flex w-full items-center justify-between px-5 py-3.5 text-left text-sm", v === sort && "font-semibold text-brand-700")}>
                  {l}{v === sort && <CheckIcon className="size-4" />}
                </button></li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {chips.length > 0 && (
        <div className="no-scrollbar -mx-4 mb-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <button onClick={clearAll} className="shrink-0 text-xs font-semibold text-brand-700 sm:order-last">Clear all</button>
          {chips.map((c) => <button key={c.label} onClick={c.remove} className="chip shrink-0 gap-1 capitalize">{c.label}<X className="size-3" /></button>)}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-label="Filters">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="sheet-up absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)]">
            <span className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-zinc-300" aria-hidden />
            <div className="flex items-center justify-between border-b px-4 pb-3 pt-2"><b>Filters</b><button aria-label="Close filters" onClick={() => setOpen(false)}><X /></button></div>
            <div className="flex-1 overflow-y-auto p-4">{body}</div>
            <div className="grid grid-cols-2 gap-2 border-t p-3">
              <button onClick={clearAll} className="app-press btn-outline h-12">Clear all</button>
              <button onClick={() => setOpen(false)} className="app-press btn-primary h-12">Show {total} products</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
export { ALL_KEYS };

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-zinc-200 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-wide text-zinc-600">
        {title}<ChevronDown className="size-4 transition group-open:rotate-180" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
function Check({ label, on, set, count, small }: { label: string; on: boolean; set: (v: boolean) => void; count?: number; small?: boolean }) {
  return (
    <label className={cn("flex min-h-7 cursor-pointer items-center gap-2", small && "text-xs text-zinc-600")}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="size-5 shrink-0 accent-brand-600" />
      <span className="flex-1">{label}</span>
      {count != null && <span className="text-xs text-zinc-500">{count}</span>}
    </label>
  );
}
function Radio({ name, label, on, set }: { name: string; label: string; on: boolean; set: () => void }) {
  return <label className="flex min-h-7 cursor-pointer items-center gap-2"><input type="radio" name={name} checked={on} onChange={set} className="size-5 shrink-0 accent-brand-600" />{label}</label>;
}
function PriceRange({ min, max, ceiling, apply }: { min: string | null; max: string | null; ceiling: number; apply: (a: string, b: string) => void }) {
  const [a, setA] = useState(min ?? "");
  const [b, setB] = useState(max ?? "");
  return (
    <form onSubmit={(e) => { e.preventDefault(); apply(a, b); }} className="flex items-center gap-1.5">
      <input aria-label="Minimum price" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} placeholder="₹ Min" className="input px-2 py-1.5" />
      <span className="text-zinc-400">–</span>
      <input aria-label="Maximum price" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ""))} placeholder={`₹ ${ceiling || "Max"}`} className="input px-2 py-1.5" />
      <button className="btn-dark px-2.5 py-1.5">Go</button>
    </form>
  );
}
