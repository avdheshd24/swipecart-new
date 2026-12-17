"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, hashPassword, verifyPassword, createSession } from "@/lib/auth";
import { refundWallet } from "@/lib/wallet";

type R = { ok: boolean; message: string } | null;

async function uid() {
  const s = await getSession();
  if (!s) throw new Error("Not logged in");
  return s;
}

export async function updateProfile(_: R, fd: FormData): Promise<R> {
  const s = await uid();
  const name = String(fd.get("name") || "").trim();
  const phone = String(fd.get("phone") || "").trim();
  if (name.length < 2) return { ok: false, message: "Enter your name" };
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return { ok: false, message: "Enter a valid mobile number" };
  await db.user.update({ where: { id: s.uid }, data: { name, phone: phone || null } });
  await createSession({ ...s, name });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated" };
}

export async function changePassword(_: R, fd: FormData): Promise<R> {
  const s = await uid();
  const u = await db.user.findUniqueOrThrow({ where: { id: s.uid } });
  if (!(await verifyPassword(String(fd.get("current")), u.password))) return { ok: false, message: "Current password is incorrect" };
  const next = String(fd.get("next") || "");
  if (next.length < 6) return { ok: false, message: "New password must be at least 6 characters" };
  await db.user.update({ where: { id: s.uid }, data: { password: await hashPassword(next) } });
  return { ok: true, message: "Password changed" };
}

const AddressSchema = z.object({
  id: z.string().optional(),
  label: z.string().default("Home"),
  fullName: z.string().trim().min(2, "Enter the receiver's name"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  line1: z.string().trim().min(3, "Enter house / flat / street"),
  line2: z.string().trim().optional(),
  landmark: z.string().trim().optional(),
  city: z.string().trim().min(2, "Enter city"),
  state: z.string().trim().min(2, "Enter state"),
  pincode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid pincode"),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  isDefault: z.coerce.boolean().optional(),
});

export async function saveAddress(input: Record<string, unknown>): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const s = await uid();
  const clean = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== "" && v != null));
  const r = AddressSchema.safeParse(clean);
  if (!r.success) return { ok: false, message: r.error.issues[0].message };
  const { id, ...data } = r.data;
  const count = await db.address.count({ where: { userId: s.uid } });
  const makeDefault = data.isDefault || count === 0;
  if (makeDefault) await db.address.updateMany({ where: { userId: s.uid }, data: { isDefault: false } });
  let saved;
  if (id) {
    const own = await db.address.findFirst({ where: { id, userId: s.uid } });
    if (!own) return { ok: false, message: "Address not found" };
    saved = await db.address.update({ where: { id }, data: { ...data, isDefault: makeDefault || own.isDefault } });
  } else {
    saved = await db.address.create({ data: { ...data, userId: s.uid, isDefault: makeDefault } });
  }
  revalidatePath("/account/addresses");
  return { ok: true, id: saved.id };
}

export async function deleteAddress(id: string) {
  const s = await uid();
  await db.address.deleteMany({ where: { id, userId: s.uid } });
  revalidatePath("/account/addresses");
}

export async function setDefaultAddress(id: string) {
  const s = await uid();
  await db.address.updateMany({ where: { userId: s.uid }, data: { isDefault: false } });
  await db.address.updateMany({ where: { id, userId: s.uid }, data: { isDefault: true } });
  revalidatePath("/account/addresses");
}

export async function cancelOrder(orderId: string, reason: string) {
  const s = await uid();
  const o = await db.order.findFirst({ where: { id: orderId, userId: s.uid }, include: { items: true } });
  if (!o || !["PLACED", "CONFIRMED", "PACKED"].includes(o.status)) return { ok: false, message: "This order can no longer be cancelled" };
  await db.$transaction([
    ...o.items.filter((i) => i.variantId).map((i) => db.variant.update({ where: { id: i.variantId! }, data: { stock: { increment: i.quantity } } })),
    db.order.update({ where: { id: o.id }, data: {
      status: "CANCELLED", paymentStatus: o.paymentStatus === "PAID" ? "REFUNDED" : o.paymentStatus,
      events: { create: { status: "CANCELLED", note: `Cancelled by customer${reason ? ": " + reason : ""}${o.paymentStatus === "PAID" ? " · refund initiated" : ""}` } },
    } }),
  ]);
  await refundWallet(o);
  revalidatePath(`/account/orders/${o.id}`);
  return { ok: true, message: o.walletUsed ? `Order cancelled · ₹${o.walletUsed} returned to your wallet` : "Order cancelled" };
}

export async function requestReturn(orderId: string, reason: string) {
  const s = await uid();
  const o = await db.order.findFirst({ where: { id: orderId, userId: s.uid }, include: { items: true, events: true } });
  if (!o || o.status !== "DELIVERED") return { ok: false, message: "Only delivered orders can be returned" };
  const deliveredAt = o.events.find((e) => e.status === "DELIVERED")?.createdAt ?? o.updatedAt;
  if (Date.now() - deliveredAt.getTime() > 7 * 864e5) return { ok: false, message: "The 7-day return window has closed" };
  if (o.items.every((i) => i.customization)) return { ok: false, message: "Personalised items can't be returned unless damaged — please contact support" };
  await db.order.update({ where: { id: o.id }, data: { status: "RETURN_REQUESTED", events: { create: { status: "RETURN_REQUESTED", note: `Return requested: ${reason || "No reason given"}` } } } });
  revalidatePath(`/account/orders/${o.id}`);
  return { ok: true, message: "Return requested. Pickup will be scheduled in 1–2 days." };
}
