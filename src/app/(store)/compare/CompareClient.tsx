"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, GitCompare } from "lucide-react";
import { useStore } from "@/lib/store";
import { getCompareData, type CompareRow } from "@/app/actions/compare";
import Stars from "@/components/Stars";
import { inr, pct } from "@/lib/utils";
import Img from "@/components/Img";

export default function CompareClient() {
  const { compare, removeCompare, clearCompare } = useStore();
  const [rows, setRows] = useState<CompareRow[] | null>(null);
  const ids = compare.map((c) => c.id).join(",");
  useEffect(() => { getCompareData(ids ? ids.split(",") : []).then(setRows); }, [ids]);

  if (rows && rows.length === 0) return (
    <div className="container-x flex flex-col items-center gap-3 py-24 text-center">
      <GitCompare className="size-12 text-zinc-300" />
      <h1 className="text-2xl font-bold">Nothing to compare yet</h1>
      <p className="text-zinc-500">Add up to 4 products using the compare button on any product.</p>
      <Link href="/shop" className="btn-primary">Browse products</Link>
    </div>
  );
  if (!rows) return <div className="container-x py-10"><div className="card h-64 animate-pulse" /></div>;

  const specKeys = [...new Set(rows.flatMap((r) => Object.keys(r.specs)))];
  const best = Math.min(...rows.map((r) => r.price));
  const line = (label: string, render: (r: CompareRow) => React.ReactNode) => (
    <tr className="border-t">
      <th className="sticky left-0 w-40 bg-zinc-50 p-3 text-left text-xs font-semibold uppercase text-zinc-500">{label}</th>
      {rows.map((r) => <td key={r.id} className="min-w-48 p-3 align-top text-sm">{render(r)}</td>)}
    </tr>
  );
  return (
    <div className="container-x py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Compare products ({rows.length})</h1>
        <button onClick={clearCompare} className="btn-ghost text-sm">Clear all</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <tbody>
            <tr>
              <th className="sticky left-0 bg-zinc-50" />
              {rows.map((r) => (
                <td key={r.id} className="relative p-3 align-top">
                  <button onClick={() => removeCompare(r.id)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-zinc-100 hover:bg-zinc-200"><X className="size-4" /></button>
                  <span className="relative block shrink-0 overflow-hidden aspect-square w-full max-w-48 rounded-lg bg-zinc-100"><Img src={r.image} alt="" sizes="(min-width:768px) 25vw, 50vw" /></span>
                  <Link href={`/product/${r.slug}`} className="mt-2 block font-medium hover:text-brand-600">{r.name}</Link>
                  <Link href={`/product/${r.slug}`} className="btn-dark mt-2 w-full">View & buy</Link>
                </td>
              ))}
            </tr>
            {line("Price", (r) => <span className={r.price === best ? "font-bold text-emerald-700" : "font-semibold"}>{inr(r.price)}{r.price === best && rows.length > 1 && " · Lowest"}</span>)}
            {line("MRP / Discount", (r) => <>{inr(r.mrp)} <span className="text-emerald-600">({pct(r.price, r.mrp)}% off)</span></>)}
            {line("Rating", (r) => r.rating ? <Stars rating={r.rating} count={r.reviewCount} /> : "—")}
            {line("Category", (r) => r.category)}
            {line("Brand", (r) => r.brand ?? "—")}
            {line("Colours", (r) => <div className="flex flex-wrap gap-1">{r.colors.map((c) => <span key={c.name} title={c.name} className="size-5 rounded-full border" style={{ background: c.hex }} />)}</div>)}
            {line("Sizes", (r) => r.sizes.join(", ") || "—")}
            {line("Personalisation", (r) => r.customizable ? <span className="text-violet-700">✓ {r.customOptions}</span> : "—")}
            {line("Availability", (r) => r.inStock ? <span className="text-emerald-700">In stock</span> : <span className="text-rose-600">Out of stock</span>)}
            {specKeys.map((k) => line(k, (r) => r.specs[k] ?? "—"))}
            {line("Highlights", (r) => <ul className="list-inside list-disc space-y-0.5 text-xs">{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
