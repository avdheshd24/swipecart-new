"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Search, X, Clock, TrendingUp } from "lucide-react";
import Img from "@/components/Img";

type Hit = { name: string; slug: string; image: string; price: number };
const KEY = "sc_recent_searches";
const POPULAR = ["Wallet with name", "Sling bag", "Couple keychain", "Temperature bottle", "Photo frame", "Corporate kit", "Rakhi", "Doctor gifts"];

/** Full-screen, app-style search: recent searches, popular terms, live results. */
export default function SearchScreen({ cats, trending }: { cats: { name: string; slug: string; image: string | null }[]; trending: Hit[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => { input.current?.focus(); try { setRecent(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const t = setTimeout(() => fetch(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => setHits(d.items)).catch(() => {}), 180);
    return () => clearTimeout(t);
  }, [q]);

  const go = (term: string) => {
    const t = term.trim(); if (!t) return;
    const next = [t, ...recent.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 8);
    localStorage.setItem(KEY, JSON.stringify(next));
    router.push(`/shop?q=${encodeURIComponent(t)}`);
  };
  const clearRecent = () => { localStorage.removeItem(KEY); setRecent([]); };

  return (
    <div className="min-h-[70vh] bg-white">
      <form onSubmit={(e) => { e.preventDefault(); go(q); }} role="search"
        className="sticky top-0 z-40 flex items-center gap-1 bg-brand-600 px-1.5 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] lg:static lg:mx-auto lg:mt-6 lg:max-w-2xl lg:rounded-2xl lg:p-2">
        <button type="button" aria-label="Back" onClick={() => (history.length > 1 ? router.back() : router.push("/"))} className="app-press grid size-10 place-items-center rounded-full text-white lg:hidden"><ArrowLeft className="size-5" /></button>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" aria-label="Search products"
            placeholder="Search wallets, bags, bottles…" className="h-11 w-full rounded-xl bg-white pl-9 pr-9 text-base outline-none" />
          {q && <button type="button" aria-label="Clear" onClick={() => { setQ(""); input.current?.focus(); }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400"><X className="size-4" /></button>}
        </div>
      </form>

      <div className="mx-auto max-w-2xl px-4 py-4">
        {q.trim().length >= 2 ? (
          <ul className="divide-y">
            {hits.map((h) => (
              <li key={h.slug}>
                <Link href={`/product/${h.slug}`} onClick={() => localStorage.setItem(KEY, JSON.stringify([q.trim(), ...recent.filter((x) => x !== q.trim())].slice(0, 8)))} className="app-press flex items-center gap-3 py-2.5">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><Img src={h.image} alt="" sizes="96px" /></span>
                  <span className="line-clamp-2 flex-1 text-sm">{h.name}</span>
                  <span className="text-sm font-semibold">₹{h.price}</span>
                </Link>
              </li>
            ))}
            <li><button onClick={() => go(q)} className="flex w-full items-center gap-3 py-3 text-sm font-semibold text-brand-700"><Search className="size-4" />See all results for “{q}”</button></li>
          </ul>
        ) : (
          <div className="space-y-6">
            {recent.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-bold">Recent searches</h2><button onClick={clearRecent} className="text-xs font-semibold text-brand-700">Clear</button></div>
                <ul className="flex flex-wrap gap-2">{recent.map((r) => <li key={r}><button onClick={() => go(r)} className="chip app-press gap-1.5 py-1.5 text-sm"><Clock className="size-3.5 text-zinc-500" />{r}</button></li>)}</ul>
              </section>
            )}
            <section>
              <h2 className="mb-2 text-sm font-bold">Popular searches</h2>
              <ul className="flex flex-wrap gap-2">{POPULAR.map((r) => <li key={r}><button onClick={() => go(r)} className="chip app-press gap-1.5 py-1.5 text-sm"><TrendingUp className="size-3.5 text-brand-600" />{r}</button></li>)}</ul>
            </section>
            <section>
              <h2 className="mb-3 text-sm font-bold">Browse categories</h2>
              <ul className="grid grid-cols-4 gap-3">
                {cats.map((c) => (
                  <li key={c.slug}><Link href={`/category/${c.slug}`} className="app-press flex flex-col items-center gap-1.5 text-center text-[11px] font-semibold leading-tight">
                    <span className="relative size-16 overflow-hidden rounded-2xl bg-brand-50"><Img src={c.image} alt="" sizes="64px" /></span>{c.name}
                  </Link></li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-2 text-sm font-bold">Trending now</h2>
              <ul className="divide-y">
                {trending.map((h) => (
                  <li key={h.slug}><Link href={`/product/${h.slug}`} className="app-press flex items-center gap-3 py-2.5">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><Img src={h.image} alt="" sizes="96px" /></span>
                    <span className="line-clamp-2 flex-1 text-sm">{h.name}</span><span className="text-sm font-semibold">₹{h.price}</span>
                  </Link></li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
