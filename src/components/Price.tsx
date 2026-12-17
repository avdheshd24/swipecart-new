import { inr, pct } from "@/lib/utils";
export default function Price({ price, mrp, big }: { price: number; mrp: number; big?: boolean }) {
  const off = pct(price, mrp);
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={big ? "text-3xl font-bold" : "font-semibold"}>{inr(price)}</span>
      {off > 0 && <>
        <span className={`text-zinc-500 line-through ${big ? "text-lg" : "text-xs"}`}>{inr(mrp)}</span>
        <span className={`font-semibold text-emerald-700 ${big ? "text-lg" : "text-xs"}`}>{off}% off</span>
      </>}
    </div>
  );
}
