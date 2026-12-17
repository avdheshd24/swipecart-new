import Link from "next/link";
import { Phone, Mail, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/utils";
import { updateEnquiry } from "@/app/actions/admin";

const STATUSES = ["NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const;
const C: Record<string, string> = { NEW: "bg-sky-100 text-sky-800", CONTACTED: "bg-amber-100 text-amber-800", CONVERTED: "bg-emerald-100 text-emerald-800", CLOSED: "bg-zinc-200 text-zinc-700" };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; type?: string; q?: string }> }) {
  const { status, type, q } = await searchParams;
  const [list, counts] = await Promise.all([
    db.enquiry.findMany({ where: { ...(status ? { status } : {}), ...(type ? { type } : {}), ...(q ? { OR: [{ phone: { contains: q } }, { name: { contains: q } }, { email: { contains: q } }] } : {}) }, include: { product: { select: { name: true, slug: true } } }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const n = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Enquiries</h1><a href="/admin/export/enquiries" className="btn-outline">Export CSV</a></div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/enquiries" className={`chip ${!status && !type ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>All</Link>
        {STATUSES.map((s) => <Link key={s} href={`?status=${s}`} className={`chip ${status === s ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>{s} ({n(s)})</Link>)}
        <Link href="?type=BULK" className={`chip ${type === "BULK" ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>Bulk only</Link>
      </div>
      <div className="space-y-3">
        {list.length === 0 && <p className="card p-8 text-center text-sm text-zinc-500">No enquiries.</p>}
        {list.map((e) => (
          <div key={e.id} className="card grid gap-4 p-4 text-sm lg:grid-cols-[1fr_320px]">
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <b>{e.name}</b>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${C[e.status]}`}>{e.status}</span>
                <span className="chip py-0 text-[10px]">{e.type}</span>
                <span className="text-xs text-zinc-500">{fmtDate(e.createdAt, true)}</span>
              </div>
              {e.product && <p className="text-xs">Product: <Link href={`/product/${e.product.slug}`} target="_blank" className="font-semibold text-brand-700">{e.product.name}</Link></p>}
              {e.quantity && <p className="text-xs">Quantity: <b>{e.quantity}</b></p>}
              <p className="mt-2 whitespace-pre-line text-zinc-800">{e.message}</p>
              {e.details && <p className="mt-1 rounded bg-zinc-50 p-2 text-xs text-zinc-600">{e.details}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`tel:${e.phone}`} className="btn-outline px-3 py-1.5 text-xs"><Phone className="size-3.5" />{e.phone}</a>
                <a href={`https://wa.me/91${e.phone}?text=${encodeURIComponent(`Hi ${e.name}, this is Swipecart regarding your enquiry`)}`} target="_blank" className="btn px-3 py-1.5 text-xs bg-emerald-600 text-white"><MessageCircle className="size-3.5" />WhatsApp</a>
                {e.email && <a href={`mailto:${e.email}`} className="btn-outline px-3 py-1.5 text-xs"><Mail className="size-3.5" />{e.email}</a>}
              </div>
            </div>
            <form action={updateEnquiry} key={`${e.id}-${e.status}`} className="space-y-2 rounded-lg bg-zinc-50 p-3">
              <input type="hidden" name="id" value={e.id} />
              <label className="block"><span className="label">Status</span><select name="status" defaultValue={e.status} className="input py-1.5">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="block"><span className="label">Internal note</span><textarea name="adminNote" rows={2} defaultValue={e.adminNote ?? ""} className="input py-1.5" /></label>
              <button className="btn-dark w-full py-1.5">Update</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
