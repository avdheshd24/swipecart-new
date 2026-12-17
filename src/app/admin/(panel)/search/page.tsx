import Link from "next/link";
import { db } from "@/lib/db";
import { inr, fmtDate } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/types";

export const metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function AdminSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  if (!q) return <p className="text-zinc-600">Type in the search box above.</p>;
  const [orders, users, products, enquiries] = await Promise.all([
    db.order.findMany({ where: { OR: [{ orderNumber: { contains: q.toUpperCase() } }, { awb: { contains: q } }, { address: { contains: q } }, { user: { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] } }] }, include: { user: { select: { name: true } } }, take: 20, orderBy: { createdAt: "desc" } }),
    db.user.findMany({ where: { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }, { referralCode: { contains: q.toUpperCase() } }] }, take: 20 }),
    db.product.findMany({ where: { OR: [{ name: { contains: q } }, { slug: { contains: q } }, { variants: { some: { sku: { contains: q } } } }] }, take: 20 }),
    db.enquiry.findMany({ where: { OR: [{ name: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } }, { message: { contains: q } }] }, take: 20, orderBy: { createdAt: "desc" } }),
  ]);
  const Section = ({ title, n, children }: { title: string; n: number; children: React.ReactNode }) => n ? <section className="overflow-hidden rounded-2xl border bg-white"><h2 className="border-b bg-zinc-50 px-4 py-2 text-sm font-semibold">{title} ({n})</h2><ul className="divide-y text-sm">{children}</ul></section> : null;
  const none = !orders.length && !users.length && !products.length && !enquiries.length;
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-bold">Results for “{q}”</h1>
      {none && <p className="rounded-2xl border bg-white p-10 text-center text-zinc-500">Nothing found.</p>}
      <Section title="Orders" n={orders.length}>{orders.map((o) => <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex justify-between gap-3 p-3 hover:bg-zinc-50"><span><b className="font-mono">{o.orderNumber}</b> · {o.user.name} · {fmtDate(o.createdAt)}</span><span>{STATUS_LABEL[o.status] ?? o.status} · <b>{inr(o.total)}</b></span></Link></li>)}</Section>
      <Section title="Customers" n={users.length}>{users.map((u) => <li key={u.id}><Link href={`/admin/customers/${u.id}`} className="flex justify-between p-3 hover:bg-zinc-50"><span><b>{u.name}</b> · {u.email}</span><span className="text-zinc-600">{u.phone}</span></Link></li>)}</Section>
      <Section title="Products" n={products.length}>{products.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between p-3 hover:bg-zinc-50"><span><b>{p.name}</b>{!p.isActive && " (hidden)"}</span><span>{inr(p.price)}</span></Link></li>)}</Section>
      <Section title="Enquiries" n={enquiries.length}>{enquiries.map((e) => <li key={e.id}><Link href={`/admin/enquiries?q=${encodeURIComponent(e.phone)}`} className="block p-3 hover:bg-zinc-50"><b>{e.name}</b> · {e.phone} · {e.status}<span className="block truncate text-zinc-600">{e.message}</span></Link></li>)}</Section>
    </div>
  );
}
