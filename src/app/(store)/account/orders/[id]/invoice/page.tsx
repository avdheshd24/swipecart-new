import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr, parseJSON } from "@/lib/utils";
import PrintButton from "@/components/PrintButton";

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser();
  const o = await db.order.findFirst({ where: { id, ...(u.role === "ADMIN" ? {} : { userId: u.id }) }, include: { items: true } });
  if (!o) notFound();
  const a = parseJSON<Record<string, string>>(o.address, {});
  const taxable = Math.round(o.total / 1.12);
  return (
    <div className="card mx-auto max-w-3xl p-8 text-sm print:border-0 print:shadow-none">
      <div className="flex items-start justify-between">
        <div><p className="text-2xl font-bold">swipe<span className="text-brand-600">cart</span></p><p className="text-zinc-500">Swipecart.in · GSTIN: 07XXXXX0000X1Z5</p></div>
        <div className="text-right"><p className="text-lg font-bold">TAX INVOICE</p><p>Invoice #: INV-{o.orderNumber.slice(2)}</p><p>Date: {fmtDate(o.createdAt)}</p></div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-6">
        <div><p className="font-semibold">Bill / Ship to</p><p className="text-zinc-600">{a.fullName}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</p></div>
        <div className="text-right"><p className="font-semibold">Order</p><p className="font-mono">{o.orderNumber}</p><p>{o.paymentMethod} · {o.paymentStatus}</p></div>
      </div>
      <table className="mt-6 w-full">
        <thead><tr className="border-y bg-zinc-50 text-left"><th className="p-2">Item</th><th className="p-2">Qty</th><th className="p-2 text-right">Rate</th><th className="p-2 text-right">Amount</th></tr></thead>
        <tbody>{o.items.map((i) => <tr key={i.id} className="border-b"><td className="p-2">{i.name}<br /><span className="text-xs text-zinc-500">{[i.color, i.size].filter(Boolean).join(" / ")}</span></td><td className="p-2">{i.quantity}</td><td className="p-2 text-right">{inr(i.unitPrice)}</td><td className="p-2 text-right">{inr(i.unitPrice * i.quantity)}</td></tr>)}</tbody>
      </table>
      <div className="ml-auto mt-4 w-64 space-y-1">
        {[["Subtotal", o.subtotal], ["Discount", -o.discount], ["Shipping", o.shipping], ["COD fee", o.codFee], ["Gift wrap", o.giftWrap]].filter(([, v]) => v).map(([k, v]) => <div key={k as string} className="flex justify-between"><span>{k}</span><span>{inr(v as number)}</span></div>)}
        <div className="flex justify-between text-zinc-500"><span>Taxable value</span><span>{inr(taxable)}</span></div>
        <div className="flex justify-between text-zinc-500"><span>GST (12% incl.)</span><span>{inr(o.total - taxable)}</span></div>
        <div className="flex justify-between border-t pt-1 text-base font-bold"><span>Grand total</span><span>{inr(o.total)}</span></div>
      </div>
      <p className="mt-8 text-center text-xs text-zinc-400">This is a computer-generated invoice. Update GSTIN and tax rates in the invoice template before going live.</p>
      <div className="mt-6 text-center print:hidden"><PrintButton /></div>
    </div>
  );
}
