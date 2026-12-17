import type { Metadata } from "next";
import { Package, Search } from "lucide-react";
import { db } from "@/lib/db";
import { inr, fmtDate } from "@/lib/utils";
import OrderTimeline from "@/components/OrderTimeline";

export const metadata: Metadata = { title: "Track your order" };

export default async function Track({ searchParams }: { searchParams: Promise<{ order?: string; phone?: string }> }) {
  const sp = await searchParams;
  const num = sp.order?.trim().toUpperCase();
  const phone = sp.phone?.replace(/\D/g, "");
  let result: Awaited<ReturnType<typeof find>> = null;
  let error = "";
  async function find() {
    return db.order.findUnique({ where: { orderNumber: num! }, include: { items: true, events: { orderBy: { createdAt: "asc" } }, user: { select: { phone: true } } } });
  }
  if (num && phone) {
    result = await find();
    // Only reveal tracking if the phone matches the shipping or account phone.
    const ok = result && (result.address.includes(`"phone":"${phone}"`) || result.user.phone === phone);
    if (!ok) { result = null; error = "We couldn't find an order with these details. Check the order number and phone number."; }
  }
  return (
    <div className="container-x max-w-3xl py-10">
      <div className="text-center">
        <Package className="mx-auto size-12 text-brand-600" />
        <h1 className="mt-3 text-3xl font-bold">Track your order</h1>
        <p className="mt-1 text-zinc-500">Enter your order number (e.g. SC2612140002) and the phone number used for the order.</p>
      </div>
      <form className="card mt-6 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto]">
        <input name="order" defaultValue={sp.order} required placeholder="Order number" className="input font-mono uppercase" />
        <input name="phone" defaultValue={sp.phone} required placeholder="Phone number" inputMode="numeric" className="input" />
        <button className="btn-primary"><Search className="size-4" />Track</button>
      </form>
      {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {result && (
        <div className="card mt-6 p-6">
          <div className="mb-6 flex flex-wrap justify-between gap-2 text-sm">
            <div><p className="text-zinc-500">Order</p><p className="font-mono font-bold">{result.orderNumber}</p></div>
            <div><p className="text-zinc-500">Placed on</p><p className="font-semibold">{fmtDate(result.createdAt)}</p></div>
            <div><p className="text-zinc-500">Items</p><p className="font-semibold">{result.items.reduce((a, b) => a + b.quantity, 0)}</p></div>
            <div><p className="text-zinc-500">Total</p><p className="font-semibold">{inr(result.total)}</p></div>
          </div>
          <OrderTimeline status={result.status} events={result.events} expectedBy={result.expectedBy} courier={result.courier} awb={result.awb} trackingUrl={result.trackingUrl} />
        </div>
      )}
    </div>
  );
}
