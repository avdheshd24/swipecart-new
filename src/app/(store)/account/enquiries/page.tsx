import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/utils";

export const metadata = { title: "My enquiries" };
const C: Record<string, string> = { NEW: "bg-sky-100 text-sky-800", CONTACTED: "bg-amber-100 text-amber-800", CONVERTED: "bg-emerald-100 text-emerald-800", CLOSED: "bg-zinc-200 text-zinc-700" };

export default async function MyEnquiries() {
  const u = await requireUser("/account/enquiries");
  const list = await db.enquiry.findMany({ where: { userId: u.id }, include: { product: { select: { name: true, slug: true } } }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-xl font-bold">My enquiries</h1><Link href="/enquiry" className="btn-primary">New enquiry</Link></div>
      {list.length === 0 && <p className="card p-8 text-center text-sm text-zinc-600">You haven&apos;t sent any enquiries yet.</p>}
      <div className="space-y-3">
        {list.map((e) => (
          <div key={e.id} className="card p-4 text-sm">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{e.product ? <Link href={`/product/${e.product.slug}`} className="hover:text-brand-700">{e.product.name}</Link> : e.type === "BULK" ? "Bulk order" : "General enquiry"}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${C[e.status]}`}>{e.status}</span>
            </div>
            <p className="text-zinc-700">{e.message}</p>
            <p className="mt-1 text-xs text-zinc-500">{fmtDate(e.createdAt, true)}{e.quantity ? ` · Qty ${e.quantity}` : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
