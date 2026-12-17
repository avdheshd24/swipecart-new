import Link from "next/link";
import { Package } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";
import Img from "@/components/Img";

export const metadata = { title: "My orders" };

export default async function Orders() {
  const u = await requireUser("/account/orders");
  const orders = await db.order.findMany({ where: { userId: u.id }, include: { items: true }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">My orders</h1>
      {orders.length === 0 && (
        <div className="card flex flex-col items-center gap-3 p-12 text-center"><Package className="size-10 text-zinc-300" /><p>No orders yet.</p><Link href="/shop" className="btn-primary">Start shopping</Link></div>
      )}
      <div className="space-y-4">
        {orders.map((o) => (
          <Link key={o.id} href={`/account/orders/${o.id}`} className="card block p-4 transition hover:shadow-md">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-mono font-semibold">{o.orderNumber}</span>
              <span className="text-zinc-500">{fmtDate(o.createdAt)}</span>
              <StatusBadge status={o.status} />
              <span className="font-semibold">{inr(o.total)}</span>
            </div>
            <div className="flex gap-2">
              {o.items.map((i) => (
                <span key={i.id} title={i.name} className="relative block shrink-0 overflow-hidden size-14 rounded-lg bg-zinc-100"><Img src={i.image} alt={i.name} sizes="112px" /></span>
              ))}
              <p className="ml-2 self-center text-sm text-zinc-600">{o.items[0]?.name}{o.items.length > 1 && ` + ${o.items.length - 1} more`}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
