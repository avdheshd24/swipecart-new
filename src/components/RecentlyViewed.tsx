"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";

/** `inset`: already inside a page container (product page), so no extra side padding. */
export default function RecentlyViewed({ exclude, inset = false }: { exclude?: string; inset?: boolean }) {
  const recent = useStore((s) => s.recent);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = recent.filter((r) => r.id !== exclude).slice(0, 4);
  if (!mounted || !items.length) return null;
  return (
    <section className={inset ? "mt-12" : "container-x py-10"}>
      <h2 className="mb-6 text-2xl font-bold">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}
