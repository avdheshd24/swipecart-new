"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/app/actions/misc";
import { useStore } from "@/lib/store";

export default function ReviewForm({ productId }: { productId: string }) {
  const loggedIn = !!useStore((s) => s.me);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [state, action, pending] = useActionState(submitReview, null as null | { ok: boolean; message: string });
  if (!loggedIn) return <Link href="/login" className="btn-outline w-full">Log in to write a review</Link>;
  if (!open) return <button onClick={() => setOpen(true)} className="btn-outline w-full">Write a review</button>;
  if (state?.ok) return <p className="text-sm text-emerald-700">{state.message}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((s) => (
        <button type="button" aria-label={`${s} star${s > 1 ? "s" : ""}`} key={s} onClick={() => setRating(s)}><Star className={`size-6 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-zinc-300"}`} /></button>
      ))}</div>
      <input name="title" aria-label="Review title" placeholder="Title (optional)" className="input" />
      <textarea name="comment" aria-label="Your review" required rows={3} placeholder="How was the product and print quality?" className="input" />
      {state && !state.ok && <p className="text-xs text-rose-600">{state.message}</p>}
      <button className="btn-dark w-full" disabled={pending}>Submit review</button>
    </form>
  );
}
