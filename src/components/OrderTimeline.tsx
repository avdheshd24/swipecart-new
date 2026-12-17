import { Check, X, RotateCcw } from "lucide-react";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/types";
import { fmtDate, cn } from "@/lib/utils";

type Ev = { id: string; status: string; note: string | null; location: string | null; createdAt: Date };

export default function OrderTimeline({ status, events, expectedBy, courier, awb, trackingUrl }: { status: string; events: Ev[]; expectedBy?: Date | null; courier?: string | null; awb?: string | null; trackingUrl?: string | null }) {
  const special = ["CANCELLED", "RETURN_REQUESTED", "RETURNED"].includes(status);
  const idx = ORDER_STATUSES.indexOf(status as (typeof ORDER_STATUSES)[number]);
  const reached = (s: string) => events.find((e) => e.status === s);
  return (
    <div>
      {!special && (
        <div className="mb-6">
          <div className="relative flex justify-between">
            <div className="absolute left-0 right-0 top-3.5 h-1 rounded bg-zinc-200" />
            <div className="absolute left-0 top-3.5 h-1 rounded bg-emerald-500 transition-all" style={{ width: `${(Math.max(0, idx) / (ORDER_STATUSES.length - 1)) * 100}%` }} />
            {ORDER_STATUSES.map((s, i) => (
              <div key={s} className="relative z-10 flex w-14 flex-col items-center text-center sm:w-20">
                <span className={cn("grid size-8 place-items-center rounded-full border-2 bg-white", i <= idx ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-300 text-zinc-300")}>
                  <Check className="size-4" />
                </span>
                <span className={cn("mt-1 text-[10px] leading-tight sm:text-xs", i <= idx ? "font-semibold" : "text-zinc-400")}>{STATUS_LABEL[s]}</span>
                {reached(s) && <span className="hidden text-[10px] text-zinc-400 sm:block">{fmtDate(reached(s)!.createdAt)}</span>}
              </div>
            ))}
          </div>
          {status !== "DELIVERED" && expectedBy && <p className="mt-5 text-sm">Expected delivery: <b>{fmtDate(expectedBy)}</b></p>}
          {courier && <p className="text-sm text-zinc-600">Courier: <b>{courier}</b>{awb && <> · AWB <span className="font-mono">{awb}</span></>}</p>}
          {trackingUrl && <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-2 text-sm">Track on {courier ?? "courier"} website ↗</a>}
        </div>
      )}
      {special && (
        <div className={cn("mb-4 flex items-center gap-2 rounded-lg p-3 text-sm font-semibold", status === "CANCELLED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800")}>
          {status === "CANCELLED" ? <X className="size-4" /> : <RotateCcw className="size-4" />}{STATUS_LABEL[status]}
        </div>
      )}
      <ol className="relative ml-2 border-l-2 border-zinc-200">
        {[...events].reverse().map((e, i) => (
          <li key={e.id} className="mb-4 ml-5">
            <span className={cn("absolute -left-[7px] mt-1 size-3 rounded-full", i === 0 ? "bg-emerald-500 ring-4 ring-emerald-100" : "bg-zinc-300")} />
            <p className="text-sm font-semibold">{STATUS_LABEL[e.status] ?? e.status}</p>
            {e.note && <p className="text-sm text-zinc-600">{e.note}</p>}
            <p className="text-xs text-zinc-400">{fmtDate(e.createdAt, true)}{e.location ? ` · ${e.location}` : ""}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
