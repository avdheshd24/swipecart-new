"use client";
import { GitCompare } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ProductCard } from "@/lib/types";
import { toast } from "./Toast";
import { cn } from "@/lib/utils";

export default function CompareButton({ product, withLabel, className }: { product: ProductCard; withLabel?: boolean; className?: string }) {
  const { compare, toggleCompare } = useStore();
  const active = compare.some((c) => c.id === product.id);
  return (
    <button
      type="button" aria-label="Compare"
      onClick={(e) => {
        e.preventDefault(); e.stopPropagation();
        const r = toggleCompare(product);
        if (r.full) toast("You can compare up to 4 products", "err");
        else toast(r.added ? "Added to compare" : "Removed from compare");
      }}
      className={cn(withLabel ? "btn-outline" : "grid size-9 place-items-center rounded-full bg-white/90 shadow hover:scale-105", active && "text-brand-600", className)}
    >
      <GitCompare className="size-4" />
      {withLabel && (active ? "In compare" : "Compare")}
    </button>
  );
}
