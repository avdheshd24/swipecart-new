import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/utils";
import RoleToggle from "@/components/admin/RoleToggle";
import { adjustWallet } from "@/app/actions/admin";

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const me = await getSession();
  const users = await db.user.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] } : {},
    include: { orders: { select: { total: true, status: true } }, referredBy: { select: { name: true } }, _count: { select: { referrals: true } } }, orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Customers ({users.length})</h1><div className="flex gap-2"><form><input name="q" defaultValue={q} placeholder="Search name, email, phone" className="input" /></form><a href="/admin/export/customers" className="btn-outline whitespace-nowrap">Export CSV</a></div></div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500"><tr><th className="p-3">Name</th><th>Contact</th><th>Orders</th><th>Lifetime value</th><th>Wallet</th><th>Referrals</th><th>Joined</th><th>Role</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3 font-medium"><a href={`/admin/customers/${u.id}`} className="hover:text-brand-700 hover:underline">{u.name}</a></td>
                <td>{u.email}<p className="text-xs text-zinc-500">{u.phone}</p></td>
                <td>{u.orders.length}</td>
                <td>{inr(u.orders.filter((o) => !["CANCELLED", "RETURNED"].includes(o.status)).reduce((a, o) => a + o.total, 0))}</td>
                <td>
                  <details className="relative"><summary className="cursor-pointer font-semibold">{inr(u.walletBalance)}</summary>
                    <form action={adjustWallet} className="absolute z-10 mt-1 w-56 space-y-2 rounded-lg border bg-white p-3 shadow-lg">
                      <input type="hidden" name="userId" value={u.id} />
                      <input name="amount" type="number" required placeholder="+100 or -50" className="input py-1.5" />
                      <input name="note" placeholder="Reason" className="input py-1.5" />
                      <button className="btn-dark w-full py-1.5">Adjust wallet</button>
                    </form>
                  </details>
                </td>
                <td className="text-xs"><span className="font-mono">{u.referralCode}</span><br />{u._count.referrals} referred{u.referredBy && <><br />by {u.referredBy.name}</>}</td>
                <td>{fmtDate(u.createdAt)}</td>
                <td>{u.id === me?.uid ? <span className="text-xs font-semibold">{u.role} (you)</span> : <RoleToggle id={u.id} role={u.role} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
