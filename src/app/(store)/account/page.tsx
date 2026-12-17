import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/utils";
import ProfileForms from "@/components/ProfileForms";

export const metadata = { title: "My account" };

export default async function Account() {
  const u = await requireUser();
  const [orders, spent, wish] = await Promise.all([
    db.order.count({ where: { userId: u.id } }),
    db.order.aggregate({ where: { userId: u.id, status: { notIn: ["CANCELLED", "RETURNED"] } }, _sum: { total: true } }),
    db.wishlistItem.count({ where: { userId: u.id } }),
  ]);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Orders", orders], ["Total spent", inr(spent._sum.total ?? 0)], ["Wishlist", wish]].map(([k, v]) => (
          <div key={k} className="card p-5"><p className="text-sm text-zinc-500">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <ProfileForms user={{ name: u.name, email: u.email, phone: u.phone ?? "" }} />
      <p className="text-xs text-zinc-400">Member since {fmtDate(u.createdAt)}</p>
    </div>
  );
}
