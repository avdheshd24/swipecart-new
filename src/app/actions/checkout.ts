"use server";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { priceLines, evaluateCoupon, computeTotals, walletUsable, type InLine } from "@/lib/pricing";
import { estimateDelivery } from "@/lib/delivery";
import { orderNumber } from "@/lib/utils";
import { getSettings, isCodBlocked } from "@/lib/settings";

export type Quote = Awaited<ReturnType<typeof quote>>;

/** Server-side re-pricing for cart & checkout pages. */
export async function quote(input: { lines: InLine[]; coupon?: string | null; cod?: boolean; giftWrap?: boolean; useWallet?: boolean }) {
  const s = await getSession();
  const st = await getSettings();
  const { lines, subtotal, errors } = await priceLines(input.lines);
  const coupon = input.coupon ? await evaluateCoupon(input.coupon, subtotal, s?.uid) : null;
  const ok = coupon && coupon.ok ? coupon : null;
  const totals = computeTotals({ subtotal, discount: ok?.discount ?? 0, freeShipping: !!ok?.freeShipping, cod: !!input.cod, giftWrap: !!input.giftWrap }, st);
  const balance = s ? (await db.user.findUnique({ where: { id: s.uid }, select: { walletBalance: true } }))?.walletBalance ?? 0 : 0;
  const walletMax = walletUsable(balance, totals.total, st);
  const walletUsed = input.useWallet ? walletMax : 0;
  return {
    lines: lines.map((l) => ({ productId: l.product.id, variantId: l.variant?.id ?? null, unitPrice: l.unitPrice, stock: l.variant?.stock ?? 0 })),
    subtotal, discount: ok?.discount ?? 0, coupon, ...totals, total: totals.total - walletUsed,
    walletBalance: balance, walletMax, walletUsed, errors,
    settings: { freeShipAbove: st.freeShipAbove, codEnabled: st.codEnabled, codFee: st.codFee, codMaxOrder: st.codMaxOrder, giftWrapFee: st.giftWrapFee, onlinePaymentEnabled: st.onlinePaymentEnabled },
  };
}

const rzpEnabled = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export async function placeOrder(input: {
  lines: InLine[]; coupon?: string | null; addressId: string; paymentMethod: "COD" | "RAZORPAY";
  giftWrap?: boolean; giftMessage?: string; useWallet?: boolean;
}): Promise<{ error: string } | { orderNumber: string; razorpay?: { orderId: string; amount: number; key: string; name: string; email: string; phone: string } }> {
  const s = await getSession();
  if (!s) return { error: "Please log in to place your order" };
  if (!input.lines.length) return { error: "Your cart is empty" };
  const user = await db.user.findUnique({ where: { id: s.uid } });
  const address = await db.address.findFirst({ where: { id: input.addressId, userId: s.uid } });
  if (!user || !address) return { error: "Please select a delivery address" };
  const delivery = estimateDelivery(address.pincode);
  if (!delivery.serviceable) return { error: delivery.message };
  const st = await getSettings();
  if (input.paymentMethod === "COD" && (!delivery.cod || !st.codEnabled || isCodBlocked(st, address.pincode))) return { error: "Cash on Delivery is not available for this pincode" };
  if (input.paymentMethod === "RAZORPAY" && !st.onlinePaymentEnabled) return { error: "Online payment is currently unavailable" };
  if (input.paymentMethod === "RAZORPAY" && !rzpEnabled()) return { error: "Online payment is not configured" };

  const { lines, subtotal, errors } = await priceLines(input.lines);
  if (errors.length) return { error: errors[0] };
  let discount = 0, freeShipping = false, couponCode: string | null = null;
  if (input.coupon) {
    const c = await evaluateCoupon(input.coupon, subtotal, s.uid);
    if (!c.ok) return { error: c.message };
    discount = c.discount; freeShipping = c.freeShipping; couponCode = c.code;
  }
  const t = computeTotals({ subtotal, discount, freeShipping, cod: input.paymentMethod === "COD", giftWrap: !!input.giftWrap }, st);
  if (input.paymentMethod === "COD" && st.codMaxOrder > 0 && t.total > st.codMaxOrder) return { error: `Cash on Delivery is available on orders up to ₹${st.codMaxOrder}` };
  const walletUsed = input.useWallet ? walletUsable(user.walletBalance, t.total, st) : 0;
  const payable = t.total - walletUsed;
  const num = orderNumber();
  const expected = new Date(); expected.setDate(expected.getDate() + delivery.days);

  try {
    const order = await db.$transaction(async (tx) => {
      for (const l of lines) {
        if (!l.variant) continue;
        const r = await tx.variant.updateMany({ where: { id: l.variant.id, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } });
        if (r.count === 0) throw new Error(`${l.product.name} just went out of stock`);
        await tx.product.update({ where: { id: l.product.id }, data: { soldCount: { increment: l.quantity } } });
      }
      if (couponCode) await tx.coupon.update({ where: { code: couponCode }, data: { usedCount: { increment: 1 } } });
      if (walletUsed > 0) {
        const r = await tx.user.updateMany({ where: { id: s.uid, walletBalance: { gte: walletUsed } }, data: { walletBalance: { decrement: walletUsed } } });
        if (r.count === 0) throw new Error("Wallet balance changed — please try again");
        await tx.walletTransaction.create({ data: { userId: s.uid, amount: -walletUsed, type: "ORDER_PAYMENT", note: `Used on order ${num}` } });
      }
      return tx.order.create({ data: {
        orderNumber: num, userId: s.uid, paymentMethod: input.paymentMethod,
        subtotal, discount, shipping: t.shipping, codFee: t.codFee, giftWrap: t.giftWrap, walletUsed, total: payable, couponCode,
        giftMessage: input.giftMessage?.slice(0, 300) || null, expectedBy: expected,
        address: JSON.stringify({ fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2, landmark: address.landmark, city: address.city, state: address.state, pincode: address.pincode }),
        items: { create: lines.map((l) => ({
          productId: l.product.id, variantId: l.variant?.id, name: l.product.name, image: l.image,
          color: l.variant?.color, size: l.variant?.size, quantity: l.quantity, unitPrice: l.unitPrice,
          customization: l.customization ? JSON.stringify(l.customization) : null,
          addOns: l.addOns.length ? JSON.stringify(l.addOns) : null,
        })) },
        events: { create: { status: "PLACED", note: input.paymentMethod === "COD" ? "Order placed · Cash on Delivery" : "Order placed · awaiting payment" } },
      } });
    });

    // Refresh cached product pages so stock counts stay accurate.
    for (const l of lines) revalidatePath(`/product/${l.product.slug}`);

    if (input.paymentMethod === "RAZORPAY" && order.total > 0) {
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
      const r = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST", headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: order.total * 100, currency: "INR", receipt: order.orderNumber }),
      });
      if (!r.ok) return { error: "Could not start payment. Please try again." };
      const rz = await r.json();
      await db.order.update({ where: { id: order.id }, data: { razorpayOrder: rz.id } });
      return { orderNumber: order.orderNumber, razorpay: { orderId: rz.id, amount: order.total * 100, key: process.env.RAZORPAY_KEY_ID!, name: user.name, email: user.email, phone: user.phone ?? "" } };
    }
    if (order.total === 0) await db.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID", status: "CONFIRMED", events: { create: { status: "CONFIRMED", note: "Paid in full with wallet" } } } });
    return { orderNumber: order.orderNumber };
  } catch (e) {
    return { error: (e as Error).message || "Could not place order" };
  }
}

export async function verifyPayment(p: { orderNumber: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  const s = await getSession();
  const order = await db.order.findUnique({ where: { orderNumber: p.orderNumber } });
  if (!s || !order || order.userId !== s.uid || order.razorpayOrder !== p.razorpay_order_id) return { ok: false };
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${p.razorpay_order_id}|${p.razorpay_payment_id}`).digest("hex");
  const sigOk = expected.length === p.razorpay_signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(p.razorpay_signature));
  if (!sigOk) {
    await db.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
    return { ok: false };
  }
  await db.order.update({ where: { id: order.id }, data: {
    paymentStatus: "PAID", paymentRef: p.razorpay_payment_id, status: "CONFIRMED",
    events: { create: { status: "CONFIRMED", note: "Payment received · order confirmed" } },
  } });
  return { ok: true };
}

export async function paymentConfig() {
  const st = await getSettings();
  return { online: rzpEnabled() && st.onlinePaymentEnabled, cod: st.codEnabled };
}
