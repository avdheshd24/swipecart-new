import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseJSON } from "@/lib/utils";

const csv = (rows: (string | number | null | undefined)[][]) =>
  "\uFEFF" + rows.map((r) => r.map((v) => {
    const s = v == null ? "" : String(v);
    // Quote fields and neutralise spreadsheet formula injection.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  }).join(",")).join("\r\n");

export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return new NextResponse("Unauthorized", { status: 401 });
  const { kind } = await params;
  const url = new URL(req.url);
  let rows: (string | number | null)[][] = [];

  if (kind === "orders") {
    const status = url.searchParams.get("status");
    const orders = await db.order.findMany({ where: status ? { status } : {}, include: { user: { select: { name: true, email: true } }, items: true }, orderBy: { createdAt: "desc" } });
    rows = [["Order #", "Date", "Customer", "Email", "Phone", "City", "State", "Pincode", "Items", "Subtotal", "Discount", "Coupon", "Shipping", "COD fee", "Gift wrap", "Wallet", "Total", "Payment", "Payment status", "Status", "Courier", "AWB"]];
    for (const o of orders) {
      const a = parseJSON<Record<string, string>>(o.address, {});
      rows.push([o.orderNumber, o.createdAt.toISOString(), o.user.name, o.user.email, a.phone, a.city, a.state, a.pincode,
        o.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.quantity}`).join("; "),
        o.subtotal, o.discount, o.couponCode, o.shipping, o.codFee, o.giftWrap, o.walletUsed, o.total, o.paymentMethod, o.paymentStatus, o.status, o.courier, o.awb]);
    }
  } else if (kind === "customers") {
    const users = await db.user.findMany({ include: { orders: { select: { total: true, status: true } } }, orderBy: { createdAt: "desc" } });
    rows = [["Name", "Email", "Phone", "Role", "Joined", "Orders", "Lifetime value", "Wallet", "Referral code"]];
    for (const u of users) rows.push([u.name, u.email, u.phone, u.role, u.createdAt.toISOString(), u.orders.length, u.orders.filter((o) => !["CANCELLED", "RETURNED"].includes(o.status)).reduce((a, o) => a + o.total, 0), u.walletBalance, u.referralCode]);
  } else if (kind === "newsletter") {
    const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
    rows = [["Email", "Subscribed"], ...subs.map((x) => [x.email, x.createdAt.toISOString()])];
  } else if (kind === "enquiries") {
    const e = await db.enquiry.findMany({ include: { product: { select: { name: true } } }, orderBy: { createdAt: "desc" } });
    rows = [["Date", "Type", "Status", "Name", "Phone", "Email", "Product", "Qty", "Message", "Admin note"], ...e.map((x) => [x.createdAt.toISOString(), x.type, x.status, x.name, x.phone, x.email, x.product?.name ?? null, x.quantity, x.message, x.adminNote])];
  } else return new NextResponse("Not found", { status: 404 });

  return new NextResponse(csv(rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="swipecart-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
