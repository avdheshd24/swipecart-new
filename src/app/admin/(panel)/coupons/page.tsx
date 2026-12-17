import { db } from "@/lib/db";
import { fmtDate } from "@/lib/utils";
import CouponForm from "@/components/admin/CouponForm";
import DeleteCoupon from "@/components/admin/DeleteCoupon";

export default async function Coupons({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const list = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const editing = list.find((c) => c.id === edit);
  const now = new Date();
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-4 text-2xl font-bold">Coupons</h1>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500"><tr><th className="p-3">Code</th><th>Offer</th><th>Min order</th><th>Used</th><th>Expires</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((c) => {
                const expired = c.expiresAt && c.expiresAt < now;
                return (
                  <tr key={c.id} className="border-t">
                    <td className="p-3 font-mono font-bold">{c.code}<p className="font-sans text-xs font-normal text-zinc-500">{c.description}</p></td>
                    <td>{c.type === "PERCENT" ? `${c.value}%${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ""}` : c.type === "FLAT" ? `₹${c.value} off` : "Free shipping"}{c.firstOrder && <span className="block text-xs text-violet-700">First order only</span>}</td>
                    <td>₹{c.minOrder}</td>
                    <td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                    <td>{c.expiresAt ? fmtDate(c.expiresAt) : "Never"}</td>
                    <td>{!c.isActive ? <span className="text-zinc-400">Disabled</span> : expired ? <span className="text-rose-600">Expired</span> : <span className="text-emerald-700">Active</span>}</td>
                    <td className="pr-3 text-right text-xs"><a href={`?edit=${c.id}`} className="mr-3 font-semibold">Edit</a><DeleteCoupon id={c.id} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <CouponForm key={editing?.id ?? "new"} c={editing ? { ...editing, startsAt: editing.startsAt?.toISOString().slice(0, 10) ?? "", expiresAt: editing.expiresAt?.toISOString().slice(0, 10) ?? "" } : null} />
    </div>
  );
}
