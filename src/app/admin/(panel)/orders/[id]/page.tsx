import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { fmtDate, inr, parseJSON } from "@/lib/utils";
import { ALL_STATUSES, STATUS_LABEL, type CustomizationValue } from "@/lib/types";
import { updateOrder } from "@/app/actions/admin";
import { COURIERS } from "@/lib/config";
import OrderTimeline from "@/components/OrderTimeline";
import StatusBadge from "@/components/StatusBadge";
import Img from "@/components/Img";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { user: true, items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  const a = parseJSON<Record<string, string>>(o.address, {});
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link href="/admin/orders" className="text-sm text-zinc-500">← Orders</Link><h1 className="text-2xl font-bold">Order <span className="font-mono">{o.orderNumber}</span></h1><p className="text-sm text-zinc-500">{fmtDate(o.createdAt, true)}</p></div>
        <div className="flex items-center gap-2"><StatusBadge status={o.status} /><Link href={`/account/orders/${o.id}/invoice`} className="btn-outline">Invoice</Link></div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card divide-y">
            {o.items.map((i) => {
              const c = parseJSON<CustomizationValue | null>(i.customization, null);
              return (
                <div key={i.id} className="flex gap-4 p-4 text-sm">
                  <span className="relative block shrink-0 overflow-hidden size-20 rounded-lg bg-zinc-100"><Img src={i.image} alt="" sizes="160px" /></span>
                  <div className="flex-1">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-zinc-500">{[i.color, i.size].filter(Boolean).join(" · ")} · Qty {i.quantity} × {inr(i.unitPrice)}</p>
                    {i.addOns && <p className="mt-1 rounded bg-amber-50 px-2 py-1 text-xs text-amber-900">🎁 Add-ons to pack: {parseJSON<{ name: string; price: number }[]>(i.addOns, []).map((a) => `${a.name} (₹${a.price})`).join(", ")}</p>}
                    {c && (
                      <div className="mt-2 rounded-lg border border-violet-200 bg-violet-50 p-3">
                        <p className="mb-1 text-xs font-bold uppercase text-violet-700">Personalisation — print this</p>
                        {c.text && <p>Text: <b style={{ fontFamily: `'${c.font}'`, color: c.textColor }} className="text-lg">{c.text}</b></p>}
                        {c.font && <p className="text-xs">Font: {c.font} · Colour: <span className="inline-block size-3 rounded-full align-middle" style={{ background: c.textColor }} /> {c.textColor}</p>}
                        {c.charm && <p className="mt-1 text-sm">Charm: <b className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">#{c.charm}</b></p>}
                        {c.photo && <a href={c.photo} target="_blank" className="mt-2 inline-block"><span className="relative block shrink-0 overflow-hidden size-28 rounded border bg-white"><Img src={c.photo} alt="Customer upload" sizes="224px" fit="contain" /></span><span className="block text-xs text-violet-700 underline">Download original</span></a>}
                      </div>
                    )}
                  </div>
                  <span className="font-semibold">{inr(i.unitPrice * i.quantity)}</span>
                </div>
              );
            })}
          </div>
          <div className="card p-5"><h2 className="mb-4 font-semibold">Tracking history</h2><OrderTimeline status={o.status} events={o.events} expectedBy={o.expectedBy} courier={o.courier} awb={o.awb} trackingUrl={o.trackingUrl} /></div>
        </div>
        <div className="space-y-6">
          <form action={updateOrder} key={`${o.status}-${o.events.length}`} className="card space-y-3 p-5">
            <h2 className="font-semibold">Update status / tracking</h2>
            <input type="hidden" name="id" value={o.id} />
            <label className="block"><span className="label">New status</span><select name="status" defaultValue={o.status} className="input">{ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></label>
            <label className="block"><span className="label">Note for customer</span><input name="note" placeholder="e.g. Shipped via Delhivery" className="input" /></label>
            <label className="block"><span className="label">Current location</span><input name="location" placeholder="e.g. Gurugram Hub" className="input" /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="label">Courier</span><input name="courier" list="couriers" defaultValue={o.courier ?? ""} className="input" /><datalist id="couriers">{Object.keys(COURIERS).map((c) => <option key={c} value={c} />)}</datalist></label>
              <label className="block"><span className="label">AWB / tracking #</span><input name="awb" defaultValue={o.awb ?? ""} className="input" /></label>
            </div>
            <label className="block"><span className="label">Tracking link (auto for known couriers)</span><input name="trackingUrl" defaultValue={o.trackingUrl ?? ""} placeholder="https://…" className="input" /></label>
            <button className="btn-primary w-full">Add tracking update</button>
            <p className="text-xs text-zinc-500">Cancelling or marking returned restocks items automatically. Delivered COD orders are marked paid.</p>
          </form>
          <div className="card p-5 text-sm">
            <h2 className="mb-2 font-semibold">Customer</h2>
            <p>{o.user.name}<br /><span className="text-zinc-500">{o.user.email} · {o.user.phone}</span></p>
            <h2 className="mb-2 mt-4 font-semibold">Ship to</h2>
            <p className="text-zinc-600">{a.fullName}<br />{[a.line1, a.line2, a.landmark].filter(Boolean).join(", ")}<br />{a.city}, {a.state} – {a.pincode}<br />📞 {a.phone}</p>
            {o.giftMessage && <p className="mt-3 rounded-lg bg-brand-50 p-2">🎁 Gift note: “{o.giftMessage}”</p>}
            {o.giftWrap > 0 && <p className="mt-2 font-semibold text-brand-700">Gift wrap requested</p>}
          </div>
          <div className="card space-y-1 p-5 text-sm">
            <h2 className="mb-2 font-semibold">Payment</h2>
            <p>{o.paymentMethod} · <StatusBadge status={o.paymentStatus} /></p>
            {o.paymentRef && <p className="font-mono text-xs">{o.paymentRef}</p>}
            <div className="flex justify-between pt-2"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
            {o.discount > 0 && <div className="flex justify-between"><span>Discount ({o.couponCode})</span><span>−{inr(o.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping + fees</span><span>{inr(o.shipping + o.codFee + o.giftWrap)}</span></div>
            {o.walletUsed > 0 && <div className="flex justify-between"><span>Wallet used</span><span>−{inr(o.walletUsed)}</span></div>}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total</span><span>{inr(o.total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
