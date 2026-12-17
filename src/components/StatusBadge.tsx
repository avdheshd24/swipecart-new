import { STATUS_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";
const C: Record<string, string> = {
  PLACED: "bg-sky-100 text-sky-800", CONFIRMED: "bg-indigo-100 text-indigo-800", PACKED: "bg-violet-100 text-violet-800",
  SHIPPED: "bg-amber-100 text-amber-800", OUT_FOR_DELIVERY: "bg-orange-100 text-orange-800", DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800", RETURN_REQUESTED: "bg-yellow-100 text-yellow-800", RETURNED: "bg-zinc-200 text-zinc-800",
  PAID: "bg-emerald-100 text-emerald-800", PENDING: "bg-zinc-100 text-zinc-700", FAILED: "bg-rose-100 text-rose-800", REFUNDED: "bg-zinc-200 text-zinc-800",
};
export default function StatusBadge({ status }: { status: string }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", C[status] ?? "bg-zinc-100")}>{STATUS_LABEL[status] ?? status}</span>;
}
