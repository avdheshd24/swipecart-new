import Link from "next/link";
import { db } from "@/lib/db";
import { inr, fmtDate } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 864e5);
  const [live, todayVisitors, newEnq] = await Promise.all([
    db.visitor.count({ where: { lastSeen: { gte: new Date(Date.now() - 5 * 60e3) } } }),
    db.visitor.count({ where: { lastSeen: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
    db.enquiry.count({ where: { status: "NEW" } }),
  ]);
  const [rev, rev30, orders, pending, customers, lowStock, recent, top, byDay] = await Promise.all([
    db.order.aggregate({ where: { status: { notIn: ["CANCELLED", "RETURNED"] } }, _sum: { total: true } }),
    db.order.aggregate({ where: { createdAt: { gte: since }, status: { notIn: ["CANCELLED", "RETURNED"] } }, _sum: { total: true }, _count: true }),
    db.order.count(),
    db.order.count({ where: { status: { in: ["PLACED", "CONFIRMED", "PACKED"] } } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.variant.findMany({ where: { stock: { lte: 5 } }, include: { product: { select: { name: true, id: true } } }, orderBy: { stock: "asc" }, take: 8 }),
    db.order.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.product.findMany({ orderBy: { soldCount: "desc" }, take: 5, select: { id: true, name: true, soldCount: true, price: true } }),
    db.order.findMany({ where: { createdAt: { gte: new Date(Date.now() - 14 * 864e5) } }, select: { createdAt: true, total: true } }),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5); return d.toISOString().slice(0, 10); });
  const series = days.map((d) => byDay.filter((o) => o.createdAt.toISOString().slice(0, 10) === d).reduce((a, o) => a + o.total, 0));
  const max = Math.max(1, ...series);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        <Link href="/admin/analytics" className="card flex items-center gap-3 p-4 hover:border-emerald-500"><span className="relative flex size-3"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-3 rounded-full bg-emerald-500" /></span><span><b className="text-xl">{live}</b> <span className="text-sm text-zinc-600">live visitors</span></span></Link>
        <Link href="/admin/analytics" className="card p-4 hover:border-zinc-400"><b className="text-xl">{todayVisitors}</b> <span className="text-sm text-zinc-600">visitors today</span></Link>
        <Link href="/admin/enquiries?status=NEW" className="card p-4 hover:border-zinc-400"><b className="text-xl">{newEnq}</b> <span className="text-sm text-zinc-600">new enquiries</span></Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["Total revenue", inr(rev._sum.total ?? 0)], ["Revenue (30 days)", inr(rev30._sum.total ?? 0)], ["Orders to process", pending], ["Customers", customers]].map(([k, v]) => (
          <div key={k as string} className="card p-5"><p className="text-sm text-zinc-500">{k}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="card p-5">
        <p className="mb-4 font-semibold">Sales — last 14 days <span className="text-sm font-normal text-zinc-500">({orders} orders all-time)</span></p>
        <div className="flex items-end gap-1.5">
          {series.map((v, i) => (
            <div key={days[i]} className="group relative flex flex-1 flex-col items-center">
              <div className="flex h-40 w-full items-end">
                <div title={`${days[i]}: ${inr(v)}`} className="w-full rounded-t bg-brand-500/80 transition group-hover:bg-brand-600" style={{ height: `${v ? Math.max(4, (v / max) * 100) : 1}%` }} />
              </div>
              {v > 0 && <span className="pointer-events-none absolute -top-5 hidden whitespace-nowrap text-[10px] font-semibold text-zinc-700 md:block">{inr(v)}</span>}
              <span className="mt-1 text-[10px] text-zinc-500">{days[i].slice(8)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex justify-between"><p className="font-semibold">Recent orders</p><Link href="/admin/orders" className="text-sm text-brand-600">All →</Link></div>
          <div className="overflow-x-auto"><table className="w-full text-sm"><tbody>
            {recent.map((o) => (
              <tr key={o.id} className="border-t"><td className="py-2"><Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold hover:text-brand-600">{o.orderNumber}</Link><p className="text-xs text-zinc-500">{o.user.name} · {fmtDate(o.createdAt)}</p></td><td><StatusBadge status={o.status} /></td><td className="text-right font-semibold">{inr(o.total)}</td></tr>
            ))}
          </tbody></table></div>
        </div>
        <div className="space-y-6">
          <div className="card p-5">
            <p className="mb-3 font-semibold">Low stock alerts</p>
            {lowStock.length === 0 ? <p className="text-sm text-zinc-500">All good!</p> : (
              <ul className="space-y-1.5 text-sm">{lowStock.map((v) => (
                <li key={v.id} className="flex justify-between"><Link href={`/admin/products/${v.product.id}`} className="truncate hover:text-brand-600">{v.product.name} {(v.color || v.size) && <span className="text-zinc-400">({[v.color, v.size].filter(Boolean).join("/")})</span>}</Link><span className={v.stock === 0 ? "font-semibold text-rose-600" : "text-orange-600"}>{v.stock}</span></li>
              ))}</ul>
            )}
          </div>
          <div className="card p-5">
            <p className="mb-3 font-semibold">Top sellers</p>
            <ul className="space-y-1.5 text-sm">{top.map((p) => <li key={p.id} className="flex justify-between"><span className="truncate">{p.name}</span><span className="text-zinc-500">{p.soldCount} sold</span></li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
