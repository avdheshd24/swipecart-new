import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr, parseJSON } from "@/lib/utils";
import type { AddOnPick, CustomizationValue } from "@/lib/types";
import OrderTimeline from "@/components/OrderTimeline";
import StatusBadge from "@/components/StatusBadge";
import CustomSummary from "@/components/CustomSummary";
import OrderActions from "@/components/OrderActions";
import Img from "@/components/Img";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser("/account/orders");
  const o = await db.order.findFirst({ where: { id, userId: u.id }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  const slugs = await db.product.findMany({ where: { id: { in: o.items.map((i) => i.productId) } }, select: { id: true, slug: true } });
  const addr = parseJSON<Record<string, string>>(o.address, {});
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/account/orders" className="text-sm text-zinc-500">← All orders</Link>
          <h1 className="text-xl font-bold">Order <span className="font-mono">{o.orderNumber}</span></h1>
          <p className="text-sm text-zinc-500">Placed on {fmtDate(o.createdAt, true)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={o.status} />
          <Link href={`/account/orders/${o.id}/invoice`} className="btn-outline"><FileText className="size-4" />Invoice</Link>
        </div>
      </div>

      <div className="card p-6"><OrderTimeline status={o.status} events={o.events} expectedBy={o.expectedBy} courier={o.courier} awb={o.awb} trackingUrl={o.trackingUrl} /></div>

      <div className="card divide-y">
        {o.items.map((i) => (
          <div key={i.id} className="flex gap-4 p-4">
            <span className="relative block shrink-0 overflow-hidden size-20 rounded-lg bg-zinc-100"><Img src={i.image} alt="" sizes="160px" /></span>
            <div className="flex-1 text-sm">
              <Link href={`/product/${slugs.find((s) => s.id === i.productId)?.slug ?? ""}`} className="font-medium hover:text-brand-600">{i.name}</Link>
              <p className="text-zinc-500">{[i.color, i.size, `Qty ${i.quantity}`].filter(Boolean).join(" · ")}</p>
              <CustomSummary c={parseJSON<CustomizationValue | null>(i.customization, null)} addOns={parseJSON<AddOnPick[] | null>(i.addOns, null)} />
            </div>
            <span className="font-semibold">{inr(i.unitPrice * i.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-5 text-sm">
          <p className="mb-2 font-semibold">Shipping address</p>
          <p className="text-zinc-600">{addr.fullName}<br />{[addr.line1, addr.line2, addr.landmark].filter(Boolean).join(", ")}<br />{addr.city}, {addr.state} – {addr.pincode}<br />📞 {addr.phone}</p>
          {o.giftMessage && <p className="mt-3 rounded-lg bg-brand-50 p-2 text-brand-800">🎁 “{o.giftMessage}”</p>}
        </div>
        <div className="card space-y-1 p-5 text-sm">
          <p className="mb-2 font-semibold">Payment summary</p>
          <Row k="Subtotal" v={inr(o.subtotal)} />
          {o.discount > 0 && <Row k={`Coupon (${o.couponCode})`} v={`− ${inr(o.discount)}`} />}
          <Row k="Shipping" v={o.shipping ? inr(o.shipping) : "FREE"} />
          {o.codFee > 0 && <Row k="COD fee" v={inr(o.codFee)} />}
          {o.giftWrap > 0 && <Row k="Gift wrap" v={inr(o.giftWrap)} />}
          {o.walletUsed > 0 && <Row k="Paid from wallet" v={`− ${inr(o.walletUsed)}`} />}
          <div className="border-t pt-1"><Row k={<b>Total</b>} v={<b>{inr(o.total)}</b>} /></div>
          <p className="pt-2 text-zinc-500">{o.paymentMethod === "COD" ? "Cash on Delivery" : "Paid online"} · <StatusBadge status={o.paymentStatus} /></p>
        </div>
      </div>
      <OrderActions orderId={o.id} status={o.status} />
    </div>
  );
}
function Row({ k, v }: { k: React.ReactNode; v: React.ReactNode }) { return <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>; }
