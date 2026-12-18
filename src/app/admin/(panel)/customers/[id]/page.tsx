import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { adjustWallet } from "@/app/actions/admin";
import { updateCustomer } from "@/app/actions/admin-store";
import { inr, fmtDate, cn } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await db.user.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" }, include: { items: { select: { quantity: true } } } },
      addresses: true, walletTx: { orderBy: { createdAt: "desc" }, take: 30 },
      referredBy: { select: { id: true, name: true } }, referrals: { select: { id: true, name: true, createdAt: true } },
      enquiries: { orderBy: { createdAt: "desc" }, take: 10 }, wishlist: { include: { product: { select: { name: true, slug: true } } } },
      reviews: { include: { product: { select: { name: true } } }, take: 10 },
    },
  });
  if (!u) notFound();
  const valid = u.orders.filter((o) => !["CANCELLED", "RETURNED"].includes(o.status));
  const ltv = valid.reduce((a, o) => a + o.total, 0);
  const wa = u.phone ? `https://wa.me/91${u.phone.replace(/\D/g, "").slice(-10)}` : null;
  return (
    <div className="max-w-6xl">
      <Link href="/admin/customers" className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900"><ArrowLeft className="size-4" />All customers</Link>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-zinc-900 text-xl font-bold text-white">{u.name.charAt(0)}</span>
        <div className="mr-auto"><h1 className="text-2xl font-bold">{u.name}</h1><p className="text-sm text-zinc-600">Customer since {fmtDate(u.createdAt)} · {u.role}</p></div>
        <a href={`mailto:${u.email}`} className="btn-outline"><Mail className="size-4" />Email</a>
        {u.phone && <a href={`tel:${u.phone}`} className="btn-outline"><Phone className="size-4" />Call</a>}
        {wa && <a href={wa} target="_blank" className="btn-outline"><MessageCircle className="size-4" />WhatsApp</a>}
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[["Orders", String(u.orders.length)], ["Lifetime value", inr(ltv)], ["Avg order", inr(valid.length ? Math.round(ltv / valid.length) : 0)], ["Wallet", inr(u.walletBalance)]].map(([l, v]) => <div key={l} className="rounded-2xl border bg-white p-5"><p className="text-sm text-zinc-600">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border bg-white">
            <h2 className="border-b p-4 font-semibold">Orders</h2>
            <div className="overflow-x-auto"><table className="w-full text-sm"><tbody>{u.orders.map((o) => (
              <tr key={o.id} className="border-t first:border-0"><td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-medium hover:text-brand-700">{o.orderNumber}</Link></td><td className="p-3 text-zinc-600">{fmtDate(o.createdAt)}</td><td className="p-3">{o.items.reduce((a, i) => a + i.quantity, 0)} items</td><td className="p-3"><span className="chip bg-zinc-100">{STATUS_LABEL[o.status] ?? o.status}</span></td><td className="p-3 text-right font-semibold">{inr(o.total)}</td></tr>
            ))}{!u.orders.length && <tr><td className="p-6 text-center text-zinc-500">No orders yet.</td></tr>}</tbody></table></div>
          </section>
          <section className="overflow-hidden rounded-2xl border bg-white">
            <h2 className="border-b p-4 font-semibold">Wallet history</h2>
            <ul className="divide-y text-sm">{u.walletTx.map((t) => <li key={t.id} className="flex justify-between p-3"><span>{t.note ?? t.type}<span className="block text-xs text-zinc-500">{fmtDate(t.createdAt)}</span></span><b className={t.amount > 0 ? "text-emerald-700" : "text-red-600"}>{t.amount > 0 ? "+" : ""}{inr(t.amount)}</b></li>)}{!u.walletTx.length && <li className="p-4 text-zinc-500">No wallet activity.</li>}</ul>
          </section>
          {u.enquiries.length > 0 && <section className="rounded-2xl border bg-white p-4"><h2 className="mb-2 font-semibold">Enquiries</h2><ul className="space-y-2 text-sm">{u.enquiries.map((e) => <li key={e.id}><span className="chip mr-2 bg-zinc-100">{e.status}</span>{e.message.slice(0, 120)}</li>)}</ul></section>}
        </div>
        <aside className="space-y-6">
          <form action={updateCustomer} className="space-y-3 rounded-2xl border bg-white p-5">
            <h2 className="font-semibold">Profile</h2>
            <input type="hidden" name="id" value={u.id} />
            <label className="block"><span className="label">Name</span><input name="name" defaultValue={u.name} className="input" /></label>
            <label className="block"><span className="label">Phone</span><input name="phone" defaultValue={u.phone ?? ""} className="input" /></label>
            <p className="text-sm text-zinc-600">{u.email}</p>
            <button className="btn-dark w-full">Save profile</button>
          </form>
          <form action={adjustWallet} className="space-y-3 rounded-2xl border bg-white p-5">
            <h2 className="font-semibold">Adjust wallet</h2>
            <input type="hidden" name="userId" value={u.id} />
            <input name="amount" type="number" required placeholder="+100 to credit, -50 to debit" className="input" />
            <input name="note" placeholder="Reason (shown to customer)" className="input" />
            <button className="btn-primary w-full">Apply</button>
          </form>
          <section className="rounded-2xl border bg-white p-5 text-sm">
            <h2 className="mb-2 font-semibold">Referral</h2>
            <p>Code <b className="font-mono">{u.referralCode}</b></p>
            {u.referredBy && <p className="mt-1">Referred by <Link className="underline" href={`/admin/customers/${u.referredBy.id}`}>{u.referredBy.name}</Link></p>}
            <p className="mt-1">{u.referrals.length} friends joined</p>
            <ul className="mt-2 space-y-1">{u.referrals.map((r) => <li key={r.id}><Link className="hover:underline" href={`/admin/customers/${r.id}`}>{r.name}</Link> <span className="text-xs text-zinc-500">{fmtDate(r.createdAt)}</span></li>)}</ul>
          </section>
          <section className="rounded-2xl border bg-white p-5 text-sm">
            <h2 className="mb-2 font-semibold">Addresses</h2>
            <ul className="space-y-3">{u.addresses.map((a) => <li key={a.id} className={cn("rounded-lg bg-zinc-50 p-3", a.isDefault && "ring-1 ring-zinc-300")}><b>{a.fullName}</b> · {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}</li>)}{!u.addresses.length && <li className="text-zinc-500">None saved.</li>}</ul>
          </section>
          {u.wishlist.length > 0 && <section className="rounded-2xl border bg-white p-5 text-sm"><h2 className="mb-2 font-semibold">Wishlist ({u.wishlist.length})</h2><ul className="space-y-1">{u.wishlist.map((w) => <li key={w.id}>{w.product.name}</li>)}</ul></section>}
        </aside>
      </div>
    </div>
  );
}
