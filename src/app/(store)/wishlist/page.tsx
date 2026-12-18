import Link from "next/link";
import { Heart } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toCard } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "My wishlist" };

export default async function Wishlist() {
  const user = await requireUser("/wishlist");
  const items = await db.wishlistItem.findMany({ where: { userId: user.id }, include: { product: { include: { variants: true, category: true } } }, orderBy: { createdAt: "desc" } });
  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-2xl font-bold">My wishlist ({items.length})</h1>
      {items.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-16 text-center">
          <Heart className="size-12 text-zinc-300" />
          <p className="font-semibold">Your wishlist is empty</p>
          <p className="text-sm text-zinc-500">Tap the heart on any product to save it for later.</p>
          <Link href="/shop" className="btn-primary">Explore products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((w, i) => <ProductCard key={w.id} p={toCard(w.product)} priority={i < 2} />)}</div>
      )}
    </div>
  );
}
