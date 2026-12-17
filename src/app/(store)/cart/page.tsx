import type { Metadata } from "next";
import { db } from "@/lib/db";
import CartClient from "./CartClient";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage() {
  const coupons = await db.coupon.findMany({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, select: { code: true, description: true, minOrder: true } });
  return <CartClient coupons={coupons} />;
}
