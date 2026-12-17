import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { inr, parseJSON } from "@/lib/utils";
import OrderTimeline from "@/components/OrderTimeline";

export const metadata = { title: "Order confirmed" };

export default async function OrderDone({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ payment?: string }> }) {
  const { number } = await params;
  const { payment } = await searchParams;
  const user = await requireUser(`/order/${number}`);
  const o = await db.order.findUnique({ where: { orderNumber: number }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o || o.userId !== user.id) notFound();
  const addr = parseJSON<Record<string, string>>(o.address, {});
  const pending = o.paymentMethod === "RAZORPAY" && o.paymentStatus !== "PAID";
  return (
    <div className="container-x max-w-3xl py-10">
      <div className="card p-8 text-center">
        {pending ? (payment === "failed" ? <XCircle className="mx-auto size-16 text-rose-500" /> : <Clock className="mx-auto size-16 text-amber-500" />) : <CheckCircle2 className="mx-auto size-16 text-emerald-500" />}
        <h1 className="mt-4 text-2xl font-bold">{pending ? (payment === "failed" ? "Payment failed" : "Payment pending") : "Thank you! Your order is placed 🎉"}</h1>
        <p className="mt-2 text-zinc-600">Order number <b className="font-mono">{o.orderNumber}</b></p>
        {pending && <p className="mt-2 text-sm text-zinc-500">Your order is saved. If money was deducted it will be confirmed automatically, otherwise you can cancel it from <Link className="underline" href={`/account/orders/${o.id}`}>your orders</Link>.</p>}
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/account/orders/${o.id}`} className="btn-dark">View order</Link>
          <Link href="/shop" className="btn-outline">Continue shopping</Link>
        </div>
      </div>
      <div className="card mt-6 grid gap-6 p-6 md:grid-cols-2">
        <div>
          <p className="mb-2 font-semibold">Delivering to</p>
          <p className="text-sm text-zinc-600">{addr.fullName}<br />{[addr.line1, addr.line2, addr.landmark].filter(Boolean).join(", ")}<br />{addr.city}, {addr.state} – {addr.pincode}<br />📞 {addr.phone}</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Payment</p>
          <p>{o.paymentMethod === "COD" ? "Cash on Delivery" : "Online (Razorpay)"} · <span className="font-semibold">{o.paymentStatus}</span></p>
          <p className="mt-1 text-lg font-bold">{inr(o.total)}</p>
          <p className="text-zinc-500">{o.items.length} item(s)</p>
        </div>
      </div>
      <div className="card mt-6 p-6"><OrderTimeline status={o.status} events={o.events} expectedBy={o.expectedBy} /></div>
    </div>
  );
}
