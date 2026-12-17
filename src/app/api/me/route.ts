import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Who is logged in (used by the client so storefront pages can be cached). */
export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ user: null, wishlist: [] }, { headers: { "Cache-Control": "private, no-store" } });
  const [u, w] = await Promise.all([
    db.user.findUnique({ where: { id: s.uid }, select: { name: true, role: true, walletBalance: true } }),
    db.wishlistItem.findMany({ where: { userId: s.uid }, select: { productId: true } }),
  ]);
  return NextResponse.json({ user: u, wishlist: w.map((x) => x.productId) }, { headers: { "Cache-Control": "private, no-store" } });
}
