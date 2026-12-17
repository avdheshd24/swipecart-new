import Link from "next/link";
import { Star, Check, EyeOff, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { moderateReview } from "@/app/actions/admin-store";
import { cn, fmtDate } from "@/lib/utils";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

export default async function ReviewsAdmin({ searchParams }: { searchParams: Promise<{ f?: string; r?: string }> }) {
  const { f = "all", r } = await searchParams;
  const where = { ...(f === "hidden" ? { isApproved: false } : f === "live" ? { isApproved: true } : {}), ...(r ? { rating: Number(r) } : {}) };
  const [reviews, counts] = await Promise.all([
    db.review.findMany({ where, include: { user: { select: { name: true, email: true } }, product: { select: { name: true, slug: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.review.groupBy({ by: ["isApproved"], _count: true }),
  ]);
  const c = (v: boolean) => counts.find((x) => x.isApproved === v)?._count ?? 0;
  const tabs = [["all", `All (${c(true) + c(false)})`], ["live", `Live (${c(true)})`], ["hidden", `Hidden (${c(false)})`]];
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Reviews</h1>
      <p className="mb-5 text-sm text-zinc-600">Hide spam or abusive reviews, reply publicly, or delete. Product ratings update automatically.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => <Link key={k} href={`?f=${k}`} className={cn("chip", f === k ? "bg-zinc-900 text-white" : "bg-white")}>{l}</Link>)}
        <span className="mx-1 border-l" />
        {[5, 4, 3, 2, 1].map((n) => <Link key={n} href={`?f=${f}${String(n) === r ? "" : `&r=${n}`}`} className={cn("chip", String(n) === r ? "bg-amber-500 text-white" : "bg-white")}>{n}★</Link>)}
      </div>
      <ul className="space-y-3">
        {reviews.map((v) => (
          <li key={v.id} className={cn("rounded-2xl border bg-white p-5", !v.isApproved && "border-dashed opacity-80")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1 text-amber-500">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn("size-4", i < v.rating ? "fill-current" : "text-zinc-300")} />)}{!v.isApproved && <span className="chip ml-2 bg-zinc-200 text-zinc-700">Hidden</span>}</p>
                {v.title && <p className="mt-1 font-semibold">{v.title}</p>}
                <p className="mt-1 text-sm text-zinc-700">{v.comment}</p>
                <p className="mt-2 text-xs text-zinc-500">{v.user.name} · {v.user.email} · {fmtDate(v.createdAt)} · on <Link href={`/product/${v.product.slug}`} target="_blank" className="underline">{v.product.name}</Link></p>
              </div>
              <div className="flex gap-1">
                <form action={moderateReview}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="action" value={v.isApproved ? "hide" : "approve"} />
                  <button className="btn-outline px-3 py-1.5 text-xs">{v.isApproved ? <><EyeOff className="size-3.5" />Hide</> : <><Check className="size-3.5" />Approve</>}</button></form>
                <form action={moderateReview}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="action" value="delete" />
                  <button className="btn-ghost px-2 py-1.5 text-xs text-red-600" aria-label="Delete review"><Trash2 className="size-3.5" /></button></form>
              </div>
            </div>
            <form action={moderateReview} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={v.id} /><input type="hidden" name="action" value="reply" />
              <input name="reply" defaultValue={v.adminReply ?? ""} placeholder="Public reply from Swipecart (optional)" className="input py-1.5 text-sm" />
              <button className="btn-dark px-3 py-1.5 text-xs">Save reply</button>
            </form>
          </li>
        ))}
        {!reviews.length && <li className="rounded-2xl border bg-white p-10 text-center text-zinc-500">No reviews here.</li>}
      </ul>
    </div>
  );
}
