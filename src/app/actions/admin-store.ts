"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { DEFAULT_SETTINGS, type SettingKey } from "@/lib/settings";
import { slugify } from "@/lib/utils";

async function admin() {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") throw new Error("Unauthorized");
  return s;
}

export type FormState = { ok?: boolean; message?: string } | null;

/* ---------------- Settings ---------------- */
export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await admin();
  const ops = [];
  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    const d = DEFAULT_SETTINGS[key];
    let value: string;
    if (typeof d === "boolean") {
      if (!fd.has(`__present_${key}`)) continue;
      value = fd.get(key) === "on" ? "true" : "false";
    } else {
      if (!fd.has(key)) continue;
      value = String(fd.get(key) ?? "").trim();
      if (typeof d === "number") {
        const n = Number(value);
        if (value === "" || isNaN(n) || n < 0) return { ok: false, message: `"${key}" must be a positive number` };
        value = String(Math.round(n));
      }
    }
    ops.push(db.setting.upsert({ where: { key }, create: { key, value }, update: { value } }));
  }
  await db.$transaction(ops);
  revalidateTag("settings");
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved — live on the store now." };
}

/* ---------------- CMS pages ---------------- */
export async function savePage(_: FormState, fd: FormData): Promise<FormState> {
  await admin();
  const original = String(fd.get("originalSlug") || "");
  const slug = slugify(String(fd.get("slug") || fd.get("title") || ""));
  const title = String(fd.get("title") || "").trim();
  const content = String(fd.get("content") || "").trim();
  if (!slug || !title || !content) return { ok: false, message: "Title, URL and content are required" };
  const data = {
    slug, title, content,
    metaDescription: String(fd.get("metaDescription") || "").trim() || null,
    isPublished: fd.get("isPublished") === "on",
    showInFooter: fd.get("showInFooter") === "on",
    sortOrder: Number(fd.get("sortOrder") || 0),
  };
  if (original && original !== slug && (await db.page.findUnique({ where: { slug } }))) return { ok: false, message: "Another page already uses this URL" };
  if (original) await db.page.update({ where: { slug: original }, data });
  else {
    if (await db.page.findUnique({ where: { slug } })) return { ok: false, message: "A page with this URL already exists" };
    await db.page.create({ data });
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Page saved" };
}

export async function deletePage(slug: string) {
  await admin();
  await db.page.delete({ where: { slug } });
  revalidatePath("/", "layout");
}

/* ---------------- Reviews ---------------- */
async function refreshRating(productId: string) {
  const agg = await db.review.aggregate({ where: { productId, isApproved: true }, _avg: { rating: true }, _count: true });
  const p = await db.product.update({ where: { id: productId }, data: { rating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count } });
  revalidatePath(`/product/${p.slug}`);
}

export async function moderateReview(fd: FormData) {
  await admin();
  const id = String(fd.get("id"));
  const action = String(fd.get("action"));
  const r = await db.review.findUniqueOrThrow({ where: { id } });
  if (action === "delete") await db.review.delete({ where: { id } });
  else if (action === "approve" || action === "hide") await db.review.update({ where: { id }, data: { isApproved: action === "approve" } });
  else if (action === "reply") await db.review.update({ where: { id }, data: { adminReply: String(fd.get("reply") || "").trim() || null } });
  await refreshRating(r.productId);
  revalidatePath("/admin/reviews");
}

/* ---------------- Inventory ---------------- */
export async function updateStock(fd: FormData) {
  await admin();
  const ops = [];
  const slugs = new Set<string>();
  for (const [k, v] of fd.entries()) {
    if (!k.startsWith("stock_")) continue;
    const n = Math.max(0, Math.floor(Number(v)));
    if (isNaN(n)) continue;
    ops.push(db.variant.update({ where: { id: k.slice(6) }, data: { stock: n }, select: { product: { select: { slug: true } } } }));
  }
  const res = await db.$transaction(ops);
  res.forEach((r) => slugs.add(r.product.slug));
  slugs.forEach((s) => revalidatePath(`/product/${s}`));
  revalidatePath("/admin/inventory");
}

/* ---------------- Newsletter ---------------- */
export async function deleteSubscriber(id: string) {
  await admin();
  await db.newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/newsletter");
}

/* ---------------- Customers ---------------- */
export async function updateCustomer(fd: FormData) {
  await admin();
  const id = String(fd.get("id"));
  await db.user.update({ where: { id }, data: {
    name: String(fd.get("name") || "").trim() || undefined,
    phone: String(fd.get("phone") || "").trim() || null,
  } });
  revalidatePath(`/admin/customers/${id}`);
}
