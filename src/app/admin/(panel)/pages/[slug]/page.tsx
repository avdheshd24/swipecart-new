import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import PageForm from "@/components/admin/PageForm";

export const dynamic = "force-dynamic";

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = slug === "new" ? null : await db.page.findUnique({ where: { slug } });
  if (slug !== "new" && !page) notFound();
  return (
    <div className="max-w-5xl">
      <Link href="/admin/pages" className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900"><ArrowLeft className="size-4" />All pages</Link>
      <h1 className="mb-6 text-2xl font-bold">{page ? `Edit: ${page.title}` : "New page"}</h1>
      <PageForm page={page} />
    </div>
  );
}
