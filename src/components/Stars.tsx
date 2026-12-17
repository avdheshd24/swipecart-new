import { Star } from "lucide-react";
export default function Stars({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "md" }) {
  if (!rating) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-flex items-center gap-0.5 rounded bg-emerald-700 px-1.5 font-semibold text-white ${size === "md" ? "py-0.5 text-sm" : "text-[11px]"}`}>
        {rating.toFixed(1)} <Star className="size-3 fill-white" />
      </span>
      {count != null && <span className="text-xs text-zinc-600">({count.toLocaleString("en-IN")})</span>}
    </span>
  );
}
