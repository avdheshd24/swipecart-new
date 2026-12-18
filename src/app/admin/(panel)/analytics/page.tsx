import Link from "next/link";
import { Radio, Eye, Users, TrendingUp, TrendingDown } from "lucide-react";
import { trafficReport, LIVE_WINDOW_MIN } from "@/lib/analytics";
import AutoRefresh from "@/components/admin/AutoRefresh";

export const dynamic = "force-dynamic";

export default async function Analytics({ searchParams }: { searchParams: Promise<{ days?: string; date?: string }> }) {
  const sp = await searchParams;
  const days = [7, 14, 30, 90].includes(Number(sp.days)) ? Number(sp.days) : 30;
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  const r = await trafficReport({ days, date });
  const max = Math.max(1, ...r.series.map((s) => s.views));
  const hMax = Math.max(1, ...r.hours.map((h) => h.views));
  const delta = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);
  const q = (o: Record<string, string | number | undefined>) => "?" + new URLSearchParams(Object.entries({ days, date, ...o }).filter(([, v]) => v != null && v !== "") as [string, string][]);

  return (
    <div className="space-y-6">
      <AutoRefresh seconds={30} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Traffic analytics</h1>
        <div className="flex gap-1">{[7, 14, 30, 90].map((d) => <Link key={d} href={q({ days: d, date: undefined })} className={`chip ${d === days ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>{d} days</Link>)}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card relative overflow-hidden p-5">
          <p className="flex items-center gap-2 text-sm text-zinc-600"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" /></span>Live right now</p>
          <p className="mt-1 text-3xl font-bold">{r.live}</p>
          <p className="text-xs text-zinc-500">active in last {LIVE_WINDOW_MIN} min</p>
        </div>
        <Stat icon={Users} label="Visitors today" value={r.today.visitors} d={delta(r.today.visitors, r.yesterday.visitors)} sub={`Yesterday: ${r.yesterday.visitors}`} />
        <Stat icon={Eye} label="Page views today" value={r.today.views} d={delta(r.today.views, r.yesterday.views)} sub={`Yesterday: ${r.yesterday.views}`} />
        <Stat icon={Radio} label={`Last ${days} days`} value={r.range.visitors} sub={`${r.range.views.toLocaleString("en-IN")} views · all-time ${r.allTime.visitors.toLocaleString("en-IN")} visitors`} />
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">Daily traffic</p>
          <p className="flex items-center gap-3 text-xs"><span className="flex items-center gap-1"><span className="size-2.5 rounded bg-brand-500" />Page views</span><span className="flex items-center gap-1"><span className="size-2.5 rounded bg-violet-700" />Visitors</span><span className="text-zinc-500">Click a day to see its top pages</span></p>
        </div>
        <div className="flex h-48 items-end gap-[3px]">
          {r.series.map((s) => (
            <Link key={s.date} href={q({ date: s.date === date ? undefined : s.date })} title={`${s.date}: ${s.visitors} visitors, ${s.views} views`}
              className={`group relative flex h-full flex-1 items-end gap-px rounded-t ${s.date === date ? "bg-zinc-100" : ""}`}>
              <div className="w-1/2 rounded-t bg-brand-500/85 group-hover:bg-brand-600" style={{ height: `${(s.views / max) * 100}%` }} />
              <div className="w-1/2 rounded-t bg-violet-700/85 group-hover:bg-violet-800" style={{ height: `${(s.visitors / max) * 100}%` }} />
            </Link>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-zinc-500"><span>{r.series[0]?.date}</span><span>{r.series.at(-1)?.date}</span></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Top pages {date ? `on ${date}` : `· last ${days} days`}</p>
            {date && <Link href={q({ date: undefined })} className="text-xs font-semibold text-brand-700">Show whole range</Link>}
          </div>
          <div className="overflow-x-auto"><table className="w-full table-fixed text-sm">
            <thead className="text-left text-xs text-zinc-500"><tr><th className="pb-2">Page</th><th className="w-20 pb-2 text-right">Visitors</th><th className="w-16 pb-2 text-right">Views</th></tr></thead>
            <tbody>{r.topPages.map((p) => (
              <tr key={p.key} className="border-t"><td className="max-w-0 truncate py-1.5 pr-2"><a href={p.key} target="_blank" title={p.key} className="hover:text-brand-700">{p.key}</a></td><td className="text-right">{p.visitors}</td><td className="text-right font-semibold">{p.count}</td></tr>
            ))}</tbody>
          </table></div>
          {r.topPages.length === 0 && <p className="py-6 text-center text-sm text-zinc-500">No traffic recorded for this period.</p>}
        </div>
        <div className="space-y-6">
          <div className="card p-5">
            <p className="mb-3 font-semibold">Being viewed right now</p>
            {r.livePages.length === 0 ? <p className="text-sm text-zinc-500">Nobody online at the moment.</p> :
              <ul className="space-y-1 text-sm">{r.livePages.map((p) => <li key={p.key} className="flex justify-between"><span className="truncate">{p.key}</span><b>{p.count}</b></li>)}</ul>}
          </div>
          <Breakdown title="Traffic sources" rows={r.referrers} />
          <Breakdown title="Devices" rows={r.devices} />
          <Breakdown title="Browsers" rows={r.browsers} />
        </div>
      </div>

      <div className="card p-5">
        <p className="mb-3 font-semibold">Busiest hours (last {days} days)</p>
        <div className="flex h-24 items-end gap-1">
          {r.hours.map((h) => <div key={h.hour} title={`${h.hour}:00 — ${h.views} views`} className="flex-1 rounded-t bg-emerald-500/80" style={{ height: `${Math.max(2, (h.views / hMax) * 100)}%` }} />)}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-zinc-500"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
      </div>
      <p className="text-xs text-zinc-500">First-party analytics — no cookies are shared with third parties. Bots and admin pages are excluded. Updates every 30 seconds.</p>
    </div>
  );
}

function Stat({ icon: Icon, label, value, d, sub }: { icon: typeof Eye; label: string; value: number; d?: number; sub: string }) {
  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-sm text-zinc-600"><Icon className="size-4" />{label}</p>
      <p className="mt-1 flex items-baseline gap-2 text-3xl font-bold">{value.toLocaleString("en-IN")}
        {d != null && d !== 0 && <span className={`flex items-center text-xs font-semibold ${d > 0 ? "text-emerald-700" : "text-rose-600"}`}>{d > 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}{Math.abs(d)}%</span>}
      </p>
      <p className="text-xs text-zinc-500">{sub}</p>
    </div>
  );
}
function Breakdown({ title, rows }: { title: string; rows: { key: string; count: number }[] }) {
  const total = rows.reduce((a, r) => a + r.count, 0) || 1;
  return (
    <div className="card p-5">
      <p className="mb-3 font-semibold">{title}</p>
      <ul className="space-y-2 text-sm">{rows.map((r) => (
        <li key={r.key}>
          <div className="flex justify-between"><span className={r.key.includes(".") ? "" : "capitalize"}>{r.key}</span><span className="text-zinc-600">{r.count} · {Math.round((r.count / total) * 100)}%</span></div>
          <div className="mt-0.5 h-1.5 rounded bg-zinc-100"><div className="h-full rounded bg-brand-500" style={{ width: `${(r.count / total) * 100}%` }} /></div>
        </li>
      ))}</ul>
      {rows.length === 0 && <p className="text-sm text-zinc-500">No data yet.</p>}
    </div>
  );
}
