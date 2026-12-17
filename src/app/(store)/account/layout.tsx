import { requireUser } from "@/lib/auth";
import AccountNav from "@/components/AccountNav";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("/account");
  return (
    <div className="container-x py-8">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="card h-fit p-4 print:hidden">
          <div className="mb-4 flex items-center gap-3 border-b pb-4">
            <span className="grid size-11 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">{u.name[0]}</span>
            <div className="min-w-0"><p className="text-xs text-zinc-500">Hello,</p><p className="truncate font-semibold">{u.name}</p></div>
          </div>
          <AccountNav isAdmin={u.role === "ADMIN"} />
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
