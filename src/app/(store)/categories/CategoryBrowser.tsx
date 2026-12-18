"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import Img from "@/components/Img";
import { cn } from "@/lib/utils";

type Root = { name: string; slug: string; description: string | null; image: string | null; children: { name: string; slug: string; count: number; image: string | null }[] };

/** App-style category screen: a rail of main categories on the left, sub-categories on the right. */
export default function CategoryBrowser({ roots }: { roots: Root[] }) {
  const [sel, setSel] = useState(0);
  const r = roots[sel];
  return (
    <>
      {/* Phone / tablet */}
      <div className="grid grid-cols-[92px_1fr] bg-white lg:hidden" style={{ minHeight: "calc(100dvh - 56px - var(--bottom-offset, 0px))" }}>
        <ul className="no-scrollbar sticky top-14 h-[calc(100dvh-56px-var(--bottom-offset,0px))] overflow-y-auto bg-zinc-100" role="tablist" aria-label="Main categories">
          {roots.map((c, i) => (
            <li key={c.slug} role="presentation">
              <button role="tab" aria-selected={i === sel} onClick={() => setSel(i)}
                className={cn("app-press relative flex w-full flex-col items-center gap-1.5 px-1.5 py-3 text-center text-xs font-semibold leading-tight", i === sel ? "bg-white text-brand-700" : "text-zinc-600")}>
                {i === sel && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-brand-600" aria-hidden />}
                <span className="relative size-12 overflow-hidden rounded-full bg-white"><Img src={c.image} alt="" sizes="48px" quality={70} /></span>
                {c.name}
              </button>
            </li>
          ))}
        </ul>
        {r && (
          <div className="p-3" role="tabpanel">
            <Link href={`/category/${r.slug}`} className="app-press relative block aspect-[2/1] overflow-hidden rounded-2xl bg-zinc-100">
              <Img src={r.image} alt="" sizes="80vw" priority quality={60} />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
                <b className="text-lg leading-tight">{r.name}</b>
                <span className="flex items-center text-xs text-white/90">Shop all <ChevronRight className="size-3.5" /></span>
              </span>
            </Link>
            {r.children.length > 0 ? (
              <ul className="mt-4 grid grid-cols-3 gap-x-2 gap-y-4">
                {r.children.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="app-press flex flex-col items-center gap-1.5 text-center text-xs font-medium leading-tight">
                      <span className="relative aspect-square w-full overflow-hidden rounded-2xl bg-brand-50"><Img src={c.image} alt="" sizes="30vw" quality={70} /></span>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">{r.description}</p>
            )}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden space-y-8 lg:block">
        {roots.map((c) => (
          <section key={c.slug} className="card p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">{c.name}</h2><Link href={`/category/${c.slug}`} className="text-sm font-semibold text-brand-700">Shop all →</Link></div>
            <ul className="grid grid-cols-6 gap-4">
              {(c.children.length ? c.children : [{ name: c.name, slug: c.slug, count: 0, image: c.image }]).map((s) => (
                <li key={s.slug}><Link href={`/category/${s.slug}`} className="group flex flex-col items-center gap-2 text-center text-sm font-medium">
                  <span className="relative aspect-square w-full overflow-hidden rounded-2xl bg-brand-50"><Img src={s.image} alt="" sizes="200px" className="transition group-hover:scale-105" /></span>{s.name}
                </Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
