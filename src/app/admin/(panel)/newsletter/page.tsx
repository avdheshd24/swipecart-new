import { Download, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteSubscriber } from "@/app/actions/admin-store";
import { fmtDate } from "@/lib/utils";

export const metadata = { title: "Newsletter" };
export const dynamic = "force-dynamic";

export default async function Newsletter() {
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  const week = subs.filter((s) => s.createdAt > new Date(Date.now() - 7 * 864e5)).length;
  return (
    <div className="max-w-4xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Newsletter subscribers</h1><p className="text-sm text-zinc-600">{subs.length} total · {week} this week. Export to Mailchimp, Brevo, etc.</p></div>
        <a href="/admin/export/newsletter" className="btn-dark"><Download className="size-4" />Export CSV</a>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-600"><tr><th className="p-3">Email</th><th className="p-3">Subscribed</th><th className="p-3" /></tr></thead>
          <tbody>{subs.map((s) => (
            <tr key={s.id} className="border-t"><td className="p-3">{s.email}</td><td className="p-3 text-zinc-600">{fmtDate(s.createdAt)}</td>
              <td className="p-3 text-right"><form action={deleteSubscriber.bind(null, s.id)}><button className="btn-ghost px-2 py-1 text-red-600" aria-label={`Remove ${s.email}`}><Trash2 className="size-4" /></button></form></td></tr>
          ))}
          {!subs.length && <tr><td colSpan={3} className="p-10 text-center text-zinc-500">No subscribers yet.</td></tr>}</tbody>
        </table></div>
      </div>
    </div>
  );
}
