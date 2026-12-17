"use client";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useStore } from "@/lib/store";
import { toggleWishlist } from "@/app/actions/wishlist";
import { toast } from "./Toast";
import { cn } from "@/lib/utils";

export default function WishlistButton({ productId, className, withLabel }: { productId: string; className?: string; withLabel?: boolean }) {
  const { wishlist, setWishlist } = useStore();
  const router = useRouter();
  const [pending, start] = useTransition();
  const active = wishlist.includes(productId);
  return (
    <button
      type="button" aria-label="Wishlist" disabled={pending}
      onClick={(e) => {
        e.preventDefault(); e.stopPropagation();
        start(async () => {
          const r = await toggleWishlist(productId);
          if (r.login) { toast("Please log in to use your wishlist", "err"); router.push(`/login?next=${location.pathname}`); return; }
          setWishlist(r.ids!);
          toast(r.added ? "Added to wishlist" : "Removed from wishlist");
        });
      }}
      className={cn(withLabel ? "btn-outline" : "grid size-9 place-items-center rounded-full bg-white/90 shadow hover:scale-105", className)}
    >
      <Heart className={cn("size-4", active && "fill-brand-600 text-brand-600")} />
      {withLabel && (active ? "Wishlisted" : "Wishlist")}
    </button>
  );
}
