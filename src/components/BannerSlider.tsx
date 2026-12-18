"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Img from "./Img";
import { cn } from "@/lib/utils";

type B = { id: string; title: string; subtitle: string | null; image: string; link: string; ctaText: string; textOverlay?: boolean };

/** Banners whose image already contains the artwork/text (textOverlay=false) are shown edge-to-edge at 4:1 and the whole slide is a link. */
export default function BannerSlider({ banners }: { banners: B[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const n = banners.length;
  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 5500);
    return () => clearInterval(t);
  }, [n, paused]);
  if (!n) return null;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const plain = banners.every((b) => b.textOverlay === false);
  return (
    <section aria-roledescription="carousel" aria-label="Offers" className={cn("relative overflow-hidden", plain ? "bg-brand-50" : "bg-zinc-900")}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch.current != null) { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); } touch.current = null; }}>
      <div className={cn("relative", plain ? "aspect-[4/1]" : "aspect-[4/3] sm:aspect-[16/7] lg:aspect-[16/5.5]")}>
        {banners.map((b, k) => b.textOverlay === false ? (
          <Link key={b.id} href={b.link} aria-hidden={k !== i} tabIndex={k === i ? 0 : -1} aria-label={b.title}
            className={cn("absolute inset-0 transition-opacity duration-700", k === i ? "opacity-100" : "pointer-events-none opacity-0")}>
            <Img src={b.image} alt={b.title} priority={k === 0} fetchPriority={k === 0 ? "high" : "low"} loading={k === 0 ? "eager" : "lazy"} sizes="100vw" className={plain ? "object-cover" : "object-contain"} />
          </Link>
        ) : (
          <div key={b.id} aria-hidden={k !== i} className={cn("absolute inset-0 transition-opacity duration-700", k === i ? "opacity-100" : "pointer-events-none opacity-0")}>
            <Img src={b.image} alt="" priority={k === 0} fetchPriority={k === 0 ? "high" : "low"} loading={k === 0 ? "eager" : "lazy"} sizes="100vw" className="object-[70%_center]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
            <div className="container-x absolute inset-0 flex flex-col justify-center text-white">
              {k === 0 ? <h1 className="max-w-lg text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{b.title}</h1> : <h2 className="max-w-lg text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{b.title}</h2>}
              {b.subtitle && <p className="mt-3 max-w-md text-sm text-white/90 sm:text-lg">{b.subtitle}</p>}
              <Link href={b.link} tabIndex={k === i ? 0 : -1} className="btn mt-5 w-fit bg-white px-6 py-3 text-zinc-900 hover:bg-zinc-100">{b.ctaText}</Link>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button aria-label="Previous slide" onClick={() => go(-1)} className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white sm:block"><ChevronLeft className="size-5" /></button>
          <button aria-label="Next slide" onClick={() => go(1)} className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white sm:block"><ChevronRight className="size-5" /></button>
          <div className={cn("absolute inset-x-0 flex justify-center gap-1", plain ? "bottom-0" : "bottom-3")}>
            {banners.map((b, k) => (
              <button key={b.id} aria-label={`Go to slide ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} className="grid size-6 place-items-center">
                <span className={cn("block h-2 rounded-full transition-all", k === i ? (plain ? "w-6 bg-brand-600" : "w-6 bg-white") : plain ? "w-2 bg-zinc-400" : "w-2 bg-white/60")} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
