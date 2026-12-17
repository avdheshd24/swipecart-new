"use client";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import { savePage, deletePage } from "@/app/actions/admin-store";
import { parseSections } from "@/lib/default-pages";
import FormStatus from "./FormStatus";

type P = { slug: string; title: string; content: string; metaDescription: string | null; isPublished: boolean; showInFooter: boolean; sortOrder: number } | null;

export default function PageForm({ page }: { page: P }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(async (s: Parameters<typeof savePage>[0], fd: FormData) => {
    const r = await savePage(s, fd);
    if (r?.ok) router.push(`/admin/pages/${encodeURIComponent(String(fd.get("slug") || ""))}`);
    return r;
  }, null);
  const [content, setContent] = useState(page?.content ?? "## Section heading\nWrite your text here.");
  const [title, setTitle] = useState(page?.title ?? "");
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="originalSlug" value={page?.slug ?? ""} />
      <div className="space-y-4 rounded-2xl border bg-white p-6">
        <label className="block"><span className="label">Title</span><input name="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="input" /></label>
        <label className="block"><span className="label">Content</span>
          <textarea name="content" required rows={18} value={content} onChange={(e) => setContent(e.target.value)} className="input font-mono text-[13px] leading-relaxed" />
          <span className="mt-1 block text-xs text-zinc-500">Start each section with <code className="rounded bg-zinc-100 px-1">## Heading</code> on its own line. On the FAQ page each heading becomes a question in Google&apos;s FAQ results.</span>
        </label>
        <div>
          <p className="label">Preview</p>
          <div className="space-y-3 rounded-xl bg-zinc-50 p-4">
            <p className="text-xl font-bold">{title || "Untitled"}</p>
            {parseSections(content).map(([h, t], i) => <div key={i} className="rounded-lg bg-white p-4"><p className="font-semibold">{h}</p><p className="whitespace-pre-line text-sm text-zinc-700">{t}</p></div>)}
          </div>
        </div>
      </div>
      <aside className="space-y-4">
        <div className="space-y-4 rounded-2xl border bg-white p-6">
          <label className="block"><span className="label">URL</span><span className="flex items-center rounded-lg border border-zinc-300 text-sm"><span className="pl-3 text-zinc-500">/pages/</span><input name="slug" defaultValue={page?.slug ?? ""} placeholder="auto from title" className="w-full rounded-lg px-1 py-2 outline-none" /></span></label>
          <label className="block"><span className="label">SEO description</span><textarea name="metaDescription" rows={3} maxLength={160} defaultValue={page?.metaDescription ?? ""} className="input" /></label>
          <label className="block"><span className="label">Order in footer</span><input name="sortOrder" type="number" defaultValue={page?.sortOrder ?? 0} className="input" /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPublished" defaultChecked={page?.isPublished ?? true} className="size-4 accent-brand-600" />Published</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showInFooter" defaultChecked={page?.showInFooter ?? true} className="size-4 accent-brand-600" />Show link in footer</label>
          <button className="btn-primary w-full" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save page</button>
          <FormStatus state={state} />
        </div>
        {page && (
          <button type="button" onClick={async () => { if (confirm(`Delete "${page.title}"?`)) { await deletePage(page.slug); router.push("/admin/pages"); } }} className="btn-ghost w-full text-red-600"><Trash2 className="size-4" />Delete page</button>
        )}
      </aside>
    </form>
  );
}
