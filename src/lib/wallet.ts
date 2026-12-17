import "server-only";
import crypto from "node:crypto";
import { db } from "./db";
import { getSettings } from "./settings";

/** Gives back wallet money used on a cancelled / returned order (idempotent). */
export async function refundWallet(order: { id: string; userId: string; orderNumber: string; walletUsed: number }) {
  if (order.walletUsed <= 0) return;
  const done = await db.walletTransaction.findFirst({ where: { orderId: order.id, type: "REFUND" } });
  if (done) return;
  await db.$transaction([
    db.user.update({ where: { id: order.userId }, data: { walletBalance: { increment: order.walletUsed } } }),
    db.walletTransaction.create({ data: { userId: order.userId, amount: order.walletUsed, type: "REFUND", orderId: order.id, note: `Refund for order ${order.orderNumber}` } }),
  ]);
}

/** When a referred customer's first order is delivered, reward the person who referred them (once). */
export async function rewardReferrer(order: { id: string; userId: string }) {
  const u = await db.user.findUnique({ where: { id: order.userId }, select: { name: true, referredById: true } });
  const st = await getSettings();
  const bonus = st.referralEnabled ? st.referrerBonus : 0;
  if (!u?.referredById || bonus <= 0) return;
  const already = await db.walletTransaction.findFirst({ where: { userId: u.referredById, type: "REFERRAL_BONUS", note: { contains: `[${order.userId}]` } } });
  if (already) return;
  await db.$transaction([
    db.user.update({ where: { id: u.referredById }, data: { walletBalance: { increment: bonus } } }),
    db.walletTransaction.create({ data: { userId: u.referredById, amount: bonus, type: "REFERRAL_BONUS", orderId: order.id, note: `${u.name} received their first order [${order.userId}]` } }),
  ]);
}

export async function makeReferralCode(name: string) {
  const base = name.replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase() || "SC";
  for (let i = 0; i < 6; i++) {
    const code = base + crypto.randomInt(100, 9999);
    if (!(await db.user.findUnique({ where: { referralCode: code } }))) return code;
  }
  return base + crypto.randomUUID().slice(0, 6).toUpperCase();
}

export async function ensureReferralCode(userId: string, name: string) {
  const u = await db.user.findUnique({ where: { id: userId }, select: { referralCode: true } });
  if (u?.referralCode) return u.referralCode;
  const code = await makeReferralCode(name);
  await db.user.update({ where: { id: userId }, data: { referralCode: code } });
  return code;
}
