import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { inr, fmtDate, cn } from "@/lib/utils";

export const metadata = { title: "Referrals & wallet" };
export const dynamic = "force-dynamic";

const TYPE: Record<string, string> = { SIGNUP_BONUS: "Signup bonus", REFERRAL_BONUS: "Referral reward", ORDER_PAYMENT: "Used on order", REFUND: "Refund", ADMIN: "Admin adjustment" };

export default async function WalletAdmin({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const [st, txs, totals, outstanding, topReferrers, referred] = await Promise.all([
    getSettings(),
    db.walletTransaction.findMany({ where: type ? { type } : {}, include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 150 }),
    db.walletTransaction.groupBy({ by: ["type"], _sum: { amount: true }, _count: true }),
    db.user.aggregate({ _sum: { walletBalance: true } }),
    db.user.findMany({ where: { referrals: { some: {} } }, select: { id: true, name: true, referralCode: true, _count: { select: { referrals: true } } }, orderBy: { referrals: { _count: "desc" } }, take: 10 }),
    db.user.count({ where: { referredById: { not: null } } }),
  ]);
  const sum = (t: string) => totals.find((x) => x.type === t)?._sum.amount ?? 0;
  return (
    <div className="max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Referrals & wallet</h1><p className="text-sm text-zinc-600">Programme is <b>{st.referralEnabled ? "ON" : "OFF"}</b> · new user gets {inr(st.refereeBonus)} · referrer earns {inr(st.referrerBonus)} · wallet covers up to {st.maxWalletPercent}% of an order.</p></div>
        <Link href="/admin/settings" className="btn-outline">Change rules</Link>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Referred signups", String(referred)], ["Bonuses given", inr(sum("SIGNUP_BONUS") + sum("REFERRAL_BONUS"))], ["Wallet used on orders", inr(-sum("ORDER_PAYMENT"))], ["Outstanding balance (liability)", inr(outstanding._sum.walletBalance ?? 0)]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border bg-white p-5"><p className="text-sm text-zinc-600">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="overflow-hidden rounded-2xl border bg-white">
          <div className="flex flex-wrap gap-2 border-b p-3">
            <Link href="?" className={cn("chip", !type ? "bg-zinc-900 text-white" : "bg-white")}>All</Link>
            {Object.entries(TYPE).map(([k, l]) => <Link key={k} href={`?type=${k}`} className={cn("chip", type === k ? "bg-zinc-900 text-white" : "bg-white")}>{l}</Link>)}
          </div>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-600"><tr><th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Type</th><th className="p-3">Note</th><th className="p-3 text-right">Amount</th></tr></thead>
            <tbody>{txs.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="p-3 whitespace-nowrap text-zinc-600">{fmtDate(t.createdAt)}</td>
                <td className="p-3"><Link href={`/admin/customers/${t.user.id}`} className="font-medium hover:text-brand-700">{t.user.name}</Link></td>
                <td className="p-3">{TYPE[t.type] ?? t.type}</td>
                <td className="p-3 text-zinc-600">{t.note}</td>
                <td className={cn("p-3 text-right font-semibold", t.amount > 0 ? "text-emerald-700" : "text-red-600")}>{t.amount > 0 ? "+" : ""}{inr(t.amount)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
        <div className="h-fit rounded-2xl border bg-white p-5">
          <p className="mb-3 font-semibold">Top referrers</p>
          <ol className="space-y-2 text-sm">{topReferrers.map((u, i) => (
            <li key={u.id} className="flex items-center gap-2"><span className="w-5 text-zinc-500">{i + 1}.</span><Link href={`/admin/customers/${u.id}`} className="flex-1 hover:text-brand-700">{u.name} <span className="font-mono text-xs text-zinc-500">{u.referralCode}</span></Link><b>{u._count.referrals}</b></li>
          ))}{!topReferrers.length && <li className="text-zinc-500">No referrals yet.</li>}</ol>
        </div>
      </div>
    </div>
  );
}
