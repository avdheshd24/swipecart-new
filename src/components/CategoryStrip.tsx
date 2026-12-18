"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Img from "./Img";

type C = { id: string; name: string; slug: string; image: string | null };

/** Full-width, swipeable row of category circles (arrows on desktop, finger/trackpad swipe everywhere). */
export default function CategoryStrip({ items }: { items: C[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const sync = () => {
    const el = ref.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { sync(); window.addEventListener("resize", sync); return () => window.removeEventListener("resize", sync); }, []);
  const by = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-label="Categories" className="relative mt-3 border-y border-zinc-100 bg-white lg:mt-0">
      <ul ref={ref} onScroll={sync} className="no-scrollbar flex snap-x snap-proximity scroll-px-4 gap-3 overflow-x-auto px-4 py-4 sm:gap-5 lg:gap-7 lg:px-8 lg:py-5">
        {items.map((c) => (
          <li key={c.id} className="shrink-0 snap-start">
            <Link href={`/category/${c.slug}`} className="app-press group flex w-[72px] flex-col items-center gap-1.5 text-center sm:w-24 lg:w-28">
              <span className="relative size-16 overflow-hidden rounded-full bg-brand-50 ring-2 ring-brand-100 transition group-hover:ring-brand-600 sm:size-20 lg:size-24"><Img src={c.image} alt="" sizes="96px" /></span>
              <span className="text-xs font-semibold leading-tight text-zinc-800 sm:text-sm">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!edge.start && <button aria-label="Scroll categories left" onClick={() => by(-1)} className="absolute left-2 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-md ring-1 ring-zinc-200 hover:bg-zinc-50 lg:grid"><ChevronLeft className="size-5" /></button>}
      {!edge.end && <button aria-label="Scroll categories right" onClick={() => by(1)} className="absolute right-2 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-md ring-1 ring-zinc-200 hover:bg-zinc-50 lg:grid"><ChevronRight className="size-5" /></button>}
    </section>
  );
}
