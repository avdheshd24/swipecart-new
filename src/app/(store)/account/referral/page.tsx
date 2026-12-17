import { Gift, Users, Wallet, ShoppingBag } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ensureReferralCode } from "@/lib/wallet";
import { SITE } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { fmtDate, inr } from "@/lib/utils";
import ShareReferral from "@/components/ShareReferral";

export const metadata = { title: "Refer & Earn" };

const TX_LABEL: Record<string, string> = { SIGNUP_BONUS: "Welcome bonus", REFERRAL_BONUS: "Referral reward", ORDER_PAYMENT: "Used on order", REFUND: "Refund", ADMIN: "Adjustment" };

export default async function Referral() {
  const u = await requireUser("/account/referral");
  const code = await ensureReferralCode(u.id, u.name);
  const [me, friends, tx] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: u.id }, select: { walletBalance: true } }),
    db.user.findMany({ where: { referredById: u.id }, select: { id: true, name: true, createdAt: true, orders: { where: { status: "DELIVERED" }, select: { id: true }, take: 1 } }, orderBy: { createdAt: "desc" } }),
    db.walletTransaction.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const earned = tx.filter((t) => t.type === "REFERRAL_BONUS").reduce((a, t) => a + t.amount, 0);
  const REFERRAL_S = await getSettings();
  const link = `${SITE.url}/register?ref=${code}`;
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-violet-700 p-6 text-white md:p-8">
        <Gift className="size-10" aria-hidden />
        <h1 className="mt-3 text-2xl font-bold md:text-3xl">Refer friends, earn {inr(REFERRAL_S.referrerBonus)} each</h1>
        <p className="mt-2 max-w-xl text-white/90">Your friend gets <b>{inr(REFERRAL_S.refereeBonus)}</b> in their wallet when they sign up with your code. You get <b>{inr(REFERRAL_S.referrerBonus)}</b> when their first order is delivered.</p>
        <ShareReferral code={code} link={link} bonus={REFERRAL_S.refereeBonus} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[[Wallet, "Wallet balance", inr(me.walletBalance)], [Users, "Friends joined", friends.length], [ShoppingBag, "Referral earnings", inr(earned)]].map(([I, k, v]) => {
          const Icon = I as typeof Gift;
          return <div key={k as string} className="card flex items-center gap-4 p-5"><Icon className="size-8 text-brand-600" aria-hidden /><div><p className="text-sm text-zinc-600">{k as string}</p><p className="text-2xl font-bold">{v as string}</p></div></div>;
        })}
      </div>
      <p className="text-xs text-zinc-600">Wallet money can pay up to {REFERRAL_S.maxWalletPercent}% of any order at checkout.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Your referrals</h2>
          {friends.length === 0 ? <p className="text-sm text-zinc-600">No one has joined with your code yet. Share it on WhatsApp!</p> : (
            <ul className="divide-y text-sm">{friends.map((f) => (
              <li key={f.id} className="flex justify-between py-2"><span>{f.name}<span className="block text-xs text-zinc-500">Joined {fmtDate(f.createdAt)}</span></span>
                <span className={f.orders.length ? "font-semibold text-emerald-700" : "text-zinc-500"}>{f.orders.length ? `Earned ${inr(REFERRAL_S.referrerBonus)}` : "Awaiting first order"}</span></li>
            ))}</ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Wallet history</h2>
          {tx.length === 0 ? <p className="text-sm text-zinc-600">No transactions yet.</p> : (
            <ul className="divide-y text-sm">{tx.map((t) => (
              <li key={t.id} className="flex justify-between gap-3 py-2"><span>{TX_LABEL[t.type] ?? t.type}<span className="block text-xs text-zinc-500">{t.note?.replace(/\s*\[[^\]]+\]$/, "")} · {fmtDate(t.createdAt)}</span></span>
                <span className={`font-semibold ${t.amount > 0 ? "text-emerald-700" : "text-rose-600"}`}>{t.amount > 0 ? "+" : "−"}{inr(Math.abs(t.amount))}</span></li>
            ))}</ul>
          )}
        </section>
      </div>
    </div>
  );
}
