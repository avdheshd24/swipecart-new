"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

type T = { id: number; msg: string; type: "ok" | "err" };
let push: ((t: Omit<T, "id">) => void) | null = null;
export const toast = (msg: string, type: "ok" | "err" = "ok") => push?.({ msg, type });

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    push = (t) => {
      const id = Date.now() + Math.random();
      setItems((s) => [...s, { ...t, id }]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3000);
    };
    return () => { push = null; };
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-[calc(var(--bottom-offset)+var(--extra-bar,0px)+16px)] left-1/2 lg:bottom-24 z-[100] flex -translate-x-1/2 flex-col gap-2">
      {items.map((t) => (
        <div key={t.id} className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-3 text-sm text-white shadow-xl">
          {t.type === "ok" ? <CheckCircle2 className="size-4 text-emerald-400" /> : <AlertCircle className="size-4 text-rose-400" />}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
