import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate, inr } from "@/lib/utils";
import { ALL_STATUSES, STATUS_LABEL } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const where = { ...(status ? { status } : {}), ...(q ? { OR: [{ orderNumber: { contains: q.toUpperCase() } }, { user: { name: { contains: q } } }, { user: { email: { contains: q } } }, { user: { phone: { contains: q } } }, { address: { contains: q } }, { awb: { contains: q } }] } : {}) };
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, include: { user: { select: { name: true, email: true } }, items: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const cnt = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="mr-auto text-2xl font-bold">Orders & tracking</h1>
        <a href={`/admin/export/orders${status ? `?status=${status}` : ""}`} className="btn-outline shrink-0">Export CSV</a>
        <form className="flex w-full gap-2 sm:w-auto">{status && <input type="hidden" name="status" value={status} />}<input name="q" defaultValue={q} placeholder="Order #, name, phone, email, AWB" className="input sm:w-72" /></form>
      </div>
      <div className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0 [&>*]:shrink-0">
        <Link href="/admin/orders" className={`chip ${!status ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>All</Link>
        {ALL_STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className={`chip ${status === s ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>{STATUS_LABEL[s]} ({cnt(s)})</Link>)}
      </div>
      {/* Phone: tappable order cards */}
      <ul className="space-y-2 md:hidden">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.id}`} className="card block p-3 active:bg-zinc-50">
              <div className="flex items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{o.orderNumber}</span><StatusBadge status={o.status} /></div>
              <div className="mt-1.5 flex items-end justify-between gap-2 text-sm">
                <span className="min-w-0"><span className="block truncate">{o.user.name}</span><span className="text-xs text-zinc-500">{fmtDate(o.createdAt, true)} · {o.items.reduce((a, b) => a + b.quantity, 0)} item(s){o.items.some((i) => i.customization) && " · ✨"}</span></span>
                <span className="shrink-0 text-right"><b className="block">{inr(o.total)}</b><span className="text-[11px] text-zinc-500">{o.paymentMethod} · {o.paymentStatus.toLowerCase()}</span></span>
              </div>
            </Link>
          </li>
        ))}
        {orders.length === 0 && <li className="card p-8 text-center text-sm text-zinc-500">No orders found.</li>}
      </ul>
      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500"><tr><th className="p-3">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t hover:bg-zinc-50">
                <td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold hover:text-brand-600">{o.orderNumber}</Link><p className="text-xs text-zinc-500">{fmtDate(o.createdAt, true)}</p></td>
                <td>{o.user.name}<p className="text-xs text-zinc-500">{o.user.email}</p></td>
                <td>{o.items.reduce((a, b) => a + b.quantity, 0)}{o.items.some((i) => i.customization) && <span className="ml-1 text-violet-600" title="Has personalised items">✨</span>}</td>
                <td className="font-semibold">{inr(o.total)}</td>
                <td><span className="text-xs">{o.paymentMethod}</span> <StatusBadge status={o.paymentStatus} /></td>
                <td><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-8 text-center text-sm text-zinc-500">No orders found.</p>}
      </div>
    </div>
  );
}
