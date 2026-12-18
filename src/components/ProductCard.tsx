"use client";
import Link from "next/link";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { ProductCard as PC } from "@/lib/types";
import Stars from "./Stars";
import Price from "./Price";
import WishlistButton from "./WishlistButton";
import CompareButton from "./CompareButton";
import Img from "./Img";
import { cn, pct } from "@/lib/utils";

const MAX_SWATCHES = 6;

/**
 * Listing card. Tapping a colour swatch swaps the photo to that colour, adds the colour to the title
 * and opens the product page with that colour already selected.
 */
export default function ProductCard({ p, priority }: { p: PC; priority?: boolean }) {
  const off = pct(p.price, p.mrp);
  const [color, setColor] = useState<string | null>(p.defaultColor ?? null);
  const current = p.colors.find((c) => c.name === color);
  const image = current?.image ?? p.image;
  const href = `/product/${p.slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`;
  const title = color ? `${p.name} – ${color}` : p.name;

  return (
    <article className="group card relative flex h-full flex-col overflow-hidden border-zinc-100 transition hover:-translate-y-0.5 hover:shadow-lg lg:border-zinc-200">
      <Link href={href} className="app-press flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-zinc-100">
          <Img key={image} src={image} alt={title} priority={priority} sizes="(min-width:1280px) 300px, (min-width:768px) 30vw, 50vw" className="animate-[fade-in_.25s_ease] transition duration-300 group-hover:scale-105" />
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
            {p.isNew && <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">New</span>}
            {p.customizable && <span className="inline-flex items-center gap-1 rounded bg-violet-700 px-2 py-0.5 text-[10px] font-bold text-white"><Sparkles className="size-3" aria-hidden />Customise</span>}
            {p.bestseller && <span className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-950">Bestseller</span>}
            {off >= 40 && <span className="rounded bg-brand-700 px-2 py-0.5 text-[10px] font-bold text-white">{off}% OFF</span>}
          </div>
          {p.inStock === false && <span className="absolute inset-x-0 bottom-0 bg-zinc-900/80 py-1 text-center text-xs font-semibold text-white">Out of stock</span>}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-2.5 pb-1 lg:gap-1.5 lg:p-3 lg:pb-1">
          {p.brand && <span className="hidden text-[11px] font-semibold uppercase tracking-wide text-zinc-500 lg:block">{p.brand}</span>}
          <h3 className="line-clamp-2 text-sm font-medium leading-snug">
            {color && <span className="font-semibold text-brand-700">{color} · </span>}{p.name}
          </h3>
          <Stars rating={p.rating} count={p.reviewCount} />
          <div className="mt-auto pt-1"><Price price={p.price} mrp={p.mrp} /></div>
        </div>
      </Link>

      {p.colors.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5 pt-1 lg:px-3 lg:pb-3" role="group" aria-label={`${p.colors.length} colours`}>
          {p.colors.slice(0, MAX_SWATCHES).map((c) => (
            <button key={c.name} type="button" title={c.name} aria-label={`Show ${c.name}`} aria-pressed={c.name === color}
              onClick={() => setColor(c.name)}
              className={cn("grid size-6 place-items-center rounded-full transition", c.name === color ? "ring-2 ring-brand-600 ring-offset-1" : "hover:ring-2 hover:ring-zinc-300")}>
              <span className="size-4 rounded-full border border-black/15" style={{ background: c.hex }} />
            </button>
          ))}
          {p.colors.length > MAX_SWATCHES && <Link href={href} className="text-[11px] font-semibold text-zinc-600">+{p.colors.length - MAX_SWATCHES}</Link>}
        </div>
      )}

      <div className="absolute right-2 top-2 flex flex-col gap-2 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <WishlistButton productId={p.id} />
        <span className="hidden sm:block"><CompareButton product={p} /></span>
      </div>
    </article>
  );
}
