"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { ALL_STATUSES } from "@/lib/types";
import { courierTrackingUrl } from "@/lib/config";
import { refundWallet, rewardReferrer } from "@/lib/wallet";

async function admin() {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") throw new Error("Unauthorized");
  return s;
}

const VariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(1, "Every variant needs a SKU"),
  color: z.string().trim().optional().nullable(),
  colorHex: z.string().trim().optional().nullable(),
  image: z.string().trim().optional().nullable(),
  size: z.string().trim().optional().nullable(),
  stock: z.coerce.number().int().min(0),
  priceDelta: z.coerce.number().int().default(0),
});

const ProductSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3, "Name is too short"),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(10, "Add a description"),
  brand: z.string().trim().optional().nullable(),
  price: z.coerce.number().int().positive("Price must be positive"),
  mrp: z.coerce.number().int().positive(),
  categoryId: z.string().min(1, "Choose a category"),
  mockup: z.string().optional().nullable(),
  images: z.array(z.string()).default([]),
  tags: z.string().default(""),
  highlights: z.array(z.string()).default([]),
  specs: z.record(z.string(), z.string()).default({}),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isActive: z.boolean().default(true),
  metaTitle: z.string().trim().max(70, "Meta title: max 70 characters").optional().nullable(),
  metaDescription: z.string().trim().max(170, "Meta description: max 170 characters").optional().nullable(),
  addOnIds: z.array(z.string()).default([]),
  customizable: z.boolean().default(false),
  customization: z.any().default({}),
  variants: z.array(VariantSchema).min(1, "Add at least one variant"),
});

export async function saveProduct(input: unknown): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  await admin();
  const r = ProductSchema.safeParse(input);
  if (!r.success) return { ok: false, message: r.error.issues[0].message };
  const d = r.data;
  if (d.mrp < d.price) return { ok: false, message: "MRP must be ≥ selling price" };
  const slug = slugify(d.slug || d.name);
  const clash = await db.product.findFirst({ where: { slug, NOT: d.id ? { id: d.id } : undefined } });
  if (clash) return { ok: false, message: "Another product already uses this URL slug" };
  const data = {
    name: d.name, slug, description: d.description, brand: d.brand || null, price: d.price, mrp: d.mrp,
    categoryId: d.categoryId, mockup: d.mockup || null, images: JSON.stringify(d.images.filter(Boolean)),
    tags: d.tags.toLowerCase(), highlights: JSON.stringify(d.highlights.filter(Boolean)), specs: JSON.stringify(d.specs),
    isFeatured: d.isFeatured, isNew: d.isNew, isActive: d.isActive, customizable: d.customizable,
    metaTitle: d.metaTitle || null, metaDescription: d.metaDescription || null,
    addOns: { set: d.addOnIds.map((id) => ({ id })) },
    customization: JSON.stringify(d.customizable ? d.customization : {}),
  };
  try {
    const id = await db.$transaction(async (tx) => {
      const { addOns, ...base } = data;
      const p = d.id
        ? await tx.product.update({ where: { id: d.id }, data })
        : await tx.product.create({ data: { ...base, addOns: { connect: addOns.set } } });
      const keep = d.variants.filter((v) => v.id).map((v) => v.id!);
      await tx.variant.deleteMany({ where: { productId: p.id, id: { notIn: keep } } });
      for (const v of d.variants) {
        const vd = { sku: v.sku, color: v.color || null, colorHex: v.colorHex || null, image: v.image || null, size: v.size || null, stock: v.stock, priceDelta: v.priceDelta };
        if (v.id) await tx.variant.update({ where: { id: v.id }, data: vd });
        else await tx.variant.create({ data: { ...vd, productId: p.id } });
      }
      return p.id;
    });
    revalidatePath("/", "layout");
    return { ok: true, id };
  } catch (e) {
    const msg = String((e as Error).message);
    return { ok: false, message: msg.includes("sku") ? "A SKU is already used by another product" : "Could not save product" };
  }
}

export async function toggleProduct(id: string) {
  await admin();
  const p = await db.product.findUniqueOrThrow({ where: { id } });
  await db.product.update({ where: { id }, data: { isActive: !p.isActive } });
  revalidatePath("/admin/products");
}

export async function deleteProduct(id: string) {
  await admin();
  const used = await db.orderItem.count({ where: { productId: id } });
  if (used) await db.product.update({ where: { id }, data: { isActive: false } }); // keep for order history
  else await db.product.delete({ where: { id } });
  revalidatePath("/admin/products");
}

export async function saveCategory(fd: FormData) {
  await admin();
  const id = String(fd.get("id") || "");
  const name = String(fd.get("name") || "").trim();
  if (!name) return;
  const data = {
    name, slug: slugify(String(fd.get("slug") || "") || name),
    description: String(fd.get("description") || "") || null,
    parentId: String(fd.get("parentId") || "") || null,
    sortOrder: Number(fd.get("sortOrder") || 0),
    image: String(fd.get("image") || "") || null,
    metaTitle: String(fd.get("metaTitle") || "") || null,
    metaDescription: String(fd.get("metaDescription") || "") || null,
  };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteCategory(id: string) {
  await admin();
  const n = await db.product.count({ where: { categoryId: id } });
  if (n) return { ok: false, message: `Move its ${n} products to another category first` };
  await db.category.updateMany({ where: { parentId: id }, data: { parentId: null } });
  await db.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Deleted" };
}

export async function saveCoupon(_: unknown, fd: FormData) {
  await admin();
  const id = String(fd.get("id") || "");
  const num = (k: string) => (fd.get(k) ? Number(fd.get(k)) : null);
  const date = (k: string) => (fd.get(k) ? new Date(String(fd.get(k))) : null);
  const code = String(fd.get("code") || "").trim().toUpperCase().replace(/\s/g, "");
  if (!code) return { ok: false, message: "Enter a code" };
  const data = {
    code, description: String(fd.get("description") || "") || null, type: String(fd.get("type") || "PERCENT"),
    value: num("value") ?? 0, minOrder: num("minOrder") ?? 0, maxDiscount: num("maxDiscount"), usageLimit: num("usageLimit"),
    perUser: num("perUser") ?? 1, firstOrder: fd.get("firstOrder") === "on", isActive: fd.get("isActive") === "on",
    startsAt: date("startsAt"), expiresAt: date("expiresAt"),
  };
  if (data.type === "PERCENT" && (data.value <= 0 || data.value > 90)) return { ok: false, message: "Percent must be between 1 and 90" };
  try {
    if (id) await db.coupon.update({ where: { id }, data });
    else await db.coupon.create({ data });
  } catch { return { ok: false, message: "That code already exists" }; }
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Coupon saved" };
}

export async function deleteCoupon(id: string) {
  await admin();
  await db.coupon.delete({ where: { id } });
  revalidatePath("/admin/coupons");
}

export async function updateOrder(fd: FormData) {
  await admin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!(ALL_STATUSES as readonly string[]).includes(status)) return;
  const o = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
  const note = String(fd.get("note") || "") || null;
  const location = String(fd.get("location") || "") || null;
  const courier = String(fd.get("courier") || "") || o.courier;
  const awb = String(fd.get("awb") || "") || o.awb;
  const paymentStatus =
    status === "DELIVERED" && o.paymentMethod === "COD" ? "PAID"
    : (status === "RETURNED" || status === "CANCELLED") && o.paymentStatus === "PAID" ? "REFUNDED"
    : o.paymentStatus;
  const restock = (status === "CANCELLED" || status === "RETURNED") && !["CANCELLED", "RETURNED"].includes(o.status);
  await db.$transaction([
    ...(restock ? o.items.filter((i) => i.variantId).map((i) => db.variant.update({ where: { id: i.variantId! }, data: { stock: { increment: i.quantity } } })) : []),
    db.order.update({ where: { id }, data: { status, courier, awb, trackingUrl: String(fd.get("trackingUrl") || "") || courierTrackingUrl(courier, awb) || o.trackingUrl, paymentStatus, events: { create: { status, note, location } } } }),
  ]);
  if (restock) await refundWallet(o);
  if (status === "DELIVERED") await rewardReferrer(o);
  revalidatePath(`/admin/orders/${id}`);
}

export async function setUserRole(id: string, role: "ADMIN" | "CUSTOMER") {
  const s = await admin();
  if (s.uid === id) return;
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/customers");
}

// ---------- Add-ons ----------
export async function saveAddOn(fd: FormData) {
  await admin();
  const id = String(fd.get("id") || "");
  const name = String(fd.get("name") || "").trim();
  const price = Math.max(0, Math.round(Number(fd.get("price") || 0)));
  if (!name) return;
  const data = {
    name, price, description: String(fd.get("description") || "") || null, image: String(fd.get("image") || "") || null,
    applyToAll: fd.get("applyToAll") === "on", isActive: fd.get("isActive") === "on", sortOrder: Number(fd.get("sortOrder") || 0),
  };
  if (id) await db.addOn.update({ where: { id }, data }); else await db.addOn.create({ data });
  revalidatePath("/", "layout");
}
export async function deleteAddOn(id: string) {
  await admin();
  await db.addOn.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ---------- Banners ----------
export async function saveBanner(fd: FormData) {
  await admin();
  const id = String(fd.get("id") || "");
  const image = String(fd.get("image") || "");
  const title = String(fd.get("title") || "").trim();
  if (!image || !title) return;
  const data = {
    title, image, subtitle: String(fd.get("subtitle") || "") || null, link: String(fd.get("link") || "/shop"),
    ctaText: String(fd.get("ctaText") || "Shop now"), sortOrder: Number(fd.get("sortOrder") || 0), isActive: fd.get("isActive") === "on",
    textOverlay: fd.get("textOverlay") === "on",
  };
  if (id) await db.banner.update({ where: { id }, data }); else await db.banner.create({ data });
  revalidatePath("/");
}
export async function deleteBanner(id: string) {
  await admin();
  await db.banner.delete({ where: { id } });
  revalidatePath("/");
}

// ---------- Testimonials ----------
export async function saveTestimonial(fd: FormData) {
  await admin();
  const id = String(fd.get("id") || "");
  const name = String(fd.get("name") || "").trim();
  const text = String(fd.get("text") || "").trim();
  if (!name || !text) return;
  const data = {
    name, text, city: String(fd.get("city") || "").trim() || null, image: String(fd.get("image") || "") || null,
    rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))), sortOrder: Number(fd.get("sortOrder") || 0), isActive: fd.get("isActive") === "on",
  };
  if (id) await db.testimonial.update({ where: { id }, data }); else await db.testimonial.create({ data });
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}
export async function deleteTestimonial(id: string) {
  await admin();
  await db.testimonial.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}

// ---------- Enquiries ----------
export async function updateEnquiry(fd: FormData) {
  await admin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!["NEW", "CONTACTED", "CONVERTED", "CLOSED"].includes(status)) return;
  await db.enquiry.update({ where: { id }, data: { status, adminNote: String(fd.get("adminNote") || "") || null } });
  revalidatePath("/admin/enquiries");
}

// ---------- Wallet ----------
export async function adjustWallet(fd: FormData) {
  await admin();
  const userId = String(fd.get("userId"));
  const amount = Math.round(Number(fd.get("amount") || 0));
  const note = String(fd.get("note") || "Adjusted by admin");
  if (!amount) return;
  const u = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (u.walletBalance + amount < 0) return;
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { walletBalance: { increment: amount } } }),
    db.walletTransaction.create({ data: { userId, amount, type: "ADMIN", note } }),
  ]);
  revalidatePath("/admin/customers");
}
