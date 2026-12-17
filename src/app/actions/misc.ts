"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function subscribe(_: unknown, fd: FormData) {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return { ok: false, message: "Enter a valid email" };
  await db.newsletterSubscriber.upsert({ where: { email }, create: { email }, update: {} });
  return { ok: true, message: "Subscribed! Watch your inbox for offers." };
}

export async function submitReview(_: unknown, fd: FormData) {
  const s = await getSession();
  if (!s) return { ok: false, message: "Please log in to write a review" };
  const productId = String(fd.get("productId"));
  const rating = Math.max(1, Math.min(5, Number(fd.get("rating"))));
  const comment = String(fd.get("comment") || "").trim();
  const title = String(fd.get("title") || "").trim() || null;
  if (comment.length < 5) return { ok: false, message: "Please write at least a few words" };
  await db.review.upsert({
    where: { productId_userId: { productId, userId: s.uid } },
    create: { productId, userId: s.uid, rating, comment, title },
    update: { rating, comment, title },
  });
  const agg = await db.review.aggregate({ where: { productId, isApproved: true }, _avg: { rating: true }, _count: true });
  const p = await db.product.update({ where: { id: productId }, data: { rating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count } });
  revalidatePath(`/product/${p.slug}`);
  return { ok: true, message: "Thanks! Your review is live." };
}
