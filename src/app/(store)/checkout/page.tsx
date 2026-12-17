import { getSettings } from "@/lib/settings";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const [addresses, coupons] = await Promise.all([
    db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
    db.coupon.findMany({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, select: { code: true, description: true, minOrder: true } }),
  ]);
  return (
    <CheckoutClient
      user={{ name: user.name, phone: user.phone ?? "" }}
      addresses={addresses}
      coupons={coupons}
      online={!!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) && (await getSettings()).onlinePaymentEnabled}
    />
  );
}
