"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useStore } from "@/lib/store";
import Img from "@/components/Img";

export default function CompareBar() {
  const { compare, removeCompare, clearCompare } = useStore();
  const path = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || compare.length === 0 || path === "/compare" || path.startsWith("/admin") || path === "/checkout") return null;
  return (
    <div className="fixed inset-x-0 bottom-[calc(var(--bottom-offset)+var(--extra-bar,0px))] z-30 lg:bottom-0 border-t bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,.08)] backdrop-blur">
      <div className="container-x flex items-center gap-3 py-2.5">
        <span className="hidden text-sm font-semibold sm:block">Compare ({compare.length}/4)</span>
        <div className="flex flex-1 gap-2 overflow-x-auto">
          {compare.map((p) => (
            <div key={p.id} className="relative shrink-0">
              <span title={p.name} className="relative block shrink-0 overflow-hidden size-12 rounded-lg border bg-zinc-100"><Img src={p.image} alt={p.name} sizes="96px" /></span>
              <button onClick={() => removeCompare(p.id)} className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-zinc-900 text-white"><X className="size-3" /></button>
            </div>
          ))}
        </div>
        <button onClick={clearCompare} className="btn-ghost text-xs">Clear</button>
        <Link href="/compare" className="btn-dark" aria-disabled={compare.length < 2}>Compare now</Link>
      </div>
    </div>
  );
}
