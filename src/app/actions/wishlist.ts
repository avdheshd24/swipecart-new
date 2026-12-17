"use server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function toggleWishlist(productId: string): Promise<{ login?: boolean; added?: boolean; ids?: string[] }> {
  const s = await getSession();
  if (!s) return { login: true };
  const ex = await db.wishlistItem.findUnique({ where: { userId_productId: { userId: s.uid, productId } } });
  if (ex) await db.wishlistItem.delete({ where: { id: ex.id } });
  else await db.wishlistItem.create({ data: { userId: s.uid, productId } });
  const ids = (await db.wishlistItem.findMany({ where: { userId: s.uid }, select: { productId: true } })).map((w) => w.productId);
  return { added: !ex, ids };
}
