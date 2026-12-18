import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import AccountNav from "@/components/AccountNav";
import AccountShell from "@/components/app/AccountShell";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("/account");
  const [me, orders, wishlist, pages] = await Promise.all([
    db.user.findUnique({ where: { id: u.id }, select: { walletBalance: true } }),
    db.order.count({ where: { userId: u.id } }),
    db.wishlistItem.count({ where: { userId: u.id } }),
    db.page.findMany({ where: { isPublished: true, showInFooter: true }, orderBy: { sortOrder: "asc" }, select: { slug: true, title: true } }),
  ]);
  return (
    <AccountShell user={{ name: u.name, email: u.email, isAdmin: u.role === "ADMIN", wallet: me?.walletBalance ?? 0, orders, wishlist }} pages={pages}>
      <div className="container-x py-4 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="card hidden h-fit p-4 lg:block print:hidden">
            <div className="mb-4 flex items-center gap-3 border-b pb-4">
              <span className="grid size-11 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">{u.name[0]}</span>
              <div className="min-w-0"><p className="text-xs text-zinc-500">Hello,</p><p className="truncate font-semibold">{u.name}</p></div>
            </div>
            <AccountNav isAdmin={u.role === "ADMIN"} />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </AccountShell>
  );
}
