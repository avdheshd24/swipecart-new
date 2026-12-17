"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

const Schema = z.object({
  type: z.enum(["PRODUCT", "BULK", "GENERAL"]).default("GENERAL"),
  productId: z.string().optional(),
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]).optional(),
  quantity: z.coerce.number().int().min(1).max(100000).optional(),
  message: z.string().trim().min(5, "Tell us a little more").max(2000),
  details: z.string().max(2000).optional(),
});

export async function submitEnquiry(_: unknown, fd: FormData): Promise<{ ok: boolean; message: string } | null> {
  if (fd.get("website")) return { ok: true, message: "Thanks!" }; // honeypot for spam bots
  const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => v !== ""));
  const r = Schema.safeParse(raw);
  if (!r.success) return { ok: false, message: r.error.issues[0].message };
  const recent = await db.enquiry.count({ where: { phone: r.data.phone, createdAt: { gt: new Date(Date.now() - 3600e3) } } });
  if (recent >= 5) return { ok: false, message: "You've sent several enquiries recently — we'll be in touch soon!" };
  const s = await getSession();
  if (r.data.productId && !(await db.product.findUnique({ where: { id: r.data.productId }, select: { id: true } }))) r.data.productId = undefined;
  await db.enquiry.create({ data: { ...r.data, email: r.data.email || null, userId: s?.uid } });
  return { ok: true, message: "Thank you! Our team will contact you within 24 hours." };
}
