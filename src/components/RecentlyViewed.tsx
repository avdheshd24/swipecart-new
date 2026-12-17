"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";

export default function RecentlyViewed({ exclude }: { exclude?: string }) {
  const recent = useStore((s) => s.recent);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = recent.filter((r) => r.id !== exclude).slice(0, 4);
  if (!mounted || !items.length) return null;
  return (
    <section className="container-x py-10">
      <h2 className="mb-6 text-2xl font-bold">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}
