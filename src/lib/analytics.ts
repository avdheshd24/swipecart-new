import "server-only";
import { db } from "./db";

const day = (d: Date) => d.toISOString().slice(0, 10);
export const LIVE_WINDOW_MIN = 5;

/** Traffic numbers for the admin analytics page. */
export async function trafficReport(opts: { days: number; date?: string }) {
  const now = new Date();
  const since = new Date(now.getTime() - opts.days * 864e5);
  const liveSince = new Date(now.getTime() - LIVE_WINDOW_MIN * 60e3);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today.getTime() - 864e5);

  const [live, liveViews, views, todayViews, ydayViews, devices, browsers, refs] = await Promise.all([
    db.visitor.count({ where: { lastSeen: { gte: liveSince } } }),
    db.pageView.findMany({ where: { createdAt: { gte: liveSince } }, orderBy: { createdAt: "desc" }, select: { visitorId: true, path: true, createdAt: true } }),
    db.pageView.findMany({ where: { createdAt: { gte: since } }, select: { visitorId: true, path: true, createdAt: true } }),
    db.pageView.findMany({ where: { createdAt: { gte: today } }, select: { visitorId: true } }),
    db.pageView.findMany({ where: { createdAt: { gte: yesterday, lt: today } }, select: { visitorId: true } }),
    db.visitor.groupBy({ by: ["device"], where: { lastSeen: { gte: since } }, _count: true }),
    db.visitor.groupBy({ by: ["browser"], where: { lastSeen: { gte: since } }, _count: true }),
    db.visitor.groupBy({ by: ["referrer"], where: { firstSeen: { gte: since }, referrer: { not: null } }, _count: true }),
  ]);

  // Pages being viewed right now (latest page per live visitor)
  const current = new Map<string, string>();
  for (const v of liveViews) if (!current.has(v.visitorId)) current.set(v.visitorId, v.path);
  const livePages = countBy([...current.values()]);

  // Daily series
  const series: { date: string; visitors: number; views: number }[] = [];
  for (let i = opts.days - 1; i >= 0; i--) series.push({ date: day(new Date(now.getTime() - i * 864e5)), visitors: 0, views: 0 });
  const vSets = new Map<string, Set<string>>();
  for (const v of views) {
    const d = day(v.createdAt);
    const row = series.find((s) => s.date === d);
    if (!row) continue;
    row.views++;
    if (!vSets.has(d)) vSets.set(d, new Set());
    vSets.get(d)!.add(v.visitorId);
  }
  series.forEach((s) => (s.visitors = vSets.get(s.date)?.size ?? 0));

  // Top pages — for a chosen day or the whole range
  const scoped = opts.date ? views.filter((v) => day(v.createdAt) === opts.date) : views;
  const pageVisitors = new Map<string, Set<string>>();
  scoped.forEach((v) => { if (!pageVisitors.has(v.path)) pageVisitors.set(v.path, new Set()); pageVisitors.get(v.path)!.add(v.visitorId); });
  const topPages = countBy(scoped.map((v) => v.path)).slice(0, 25).map((p) => ({ ...p, visitors: pageVisitors.get(p.key)?.size ?? 0 }));

  // Busiest hour of day
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, views: 0 }));
  views.forEach((v) => hours[v.createdAt.getHours()].views++);

  const host = (r: string | null) => { try { return r ? new URL(r).hostname.replace(/^www\./, "") : "Direct"; } catch { return r ?? "Direct"; } };
  const refMap = new Map<string, number>();
  refs.forEach((r) => refMap.set(host(r.referrer), (refMap.get(host(r.referrer)) ?? 0) + r._count));

  return {
    live, livePages,
    today: { views: todayViews.length, visitors: new Set(todayViews.map((v) => v.visitorId)).size },
    yesterday: { views: ydayViews.length, visitors: new Set(ydayViews.map((v) => v.visitorId)).size },
    range: { views: views.length, visitors: new Set(views.map((v) => v.visitorId)).size },
    allTime: { visitors: await db.visitor.count(), views: await db.pageView.count() },
    series, topPages, hours,
    devices: devices.map((d) => ({ key: d.device ?? "unknown", count: d._count })).sort((a, b) => b.count - a.count),
    browsers: browsers.map((d) => ({ key: d.browser ?? "unknown", count: d._count })).sort((a, b) => b.count - a.count),
    referrers: [...refMap].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count).slice(0, 10),
  };
}

function countBy(list: string[]) {
  const m = new Map<string, number>();
  list.forEach((k) => m.set(k, (m.get(k) ?? 0) + 1));
  return [...m].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}
