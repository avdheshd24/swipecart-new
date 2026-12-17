import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { JsonLd, breadcrumbLd } from "@/lib/seo";
import { DEFAULT_PAGES, parseSections } from "@/lib/default-pages";

export const revalidate = 3600;

async function load(slug: string) {
  const p = await db.page.findUnique({ where: { slug } });
  if (p) return p.isPublished ? p : null;
  const d = DEFAULT_PAGES.find((x) => x.slug === slug);
  return d ? { ...d, metaDescription: null, updatedAt: null } : null;
}

export async function generateStaticParams() {
  const rows = await db.page.findMany({ where: { isPublished: true }, select: { slug: true } });
  return (rows.length ? rows : DEFAULT_PAGES).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const p = await load(slug);
  if (!p) return {};
  const first = parseSections(p.content)[0]?.[1] ?? "";
  return { title: p.title, description: (p.metaDescription || first).slice(0, 155), alternates: { canonical: `/pages/${slug}` } };
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await load(slug);
  if (!p) notFound();
  const sections = parseSections(p.content);
  return (
    <div className="container-x max-w-3xl py-12">
      <JsonLd data={breadcrumbLd([{ name: p.title, href: `/pages/${slug}` }])} />
      {slug === "faq" && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: sections.filter(([q]) => q).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />}
      <h1 className="mb-8 text-3xl font-bold">{p.title}</h1>
      <div className="space-y-6">{sections.map(([h, t], i) => (
        <section key={i} className="card p-6">
          {h && <h2 className="mb-2 font-semibold">{h}</h2>}
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">{t}</p>
        </section>
      ))}</div>
      {p.updatedAt && <p className="mt-6 text-xs text-zinc-500">Last updated {p.updatedAt.toLocaleDateString("en-IN", { dateStyle: "long" })}</p>}
    </div>
  );
}
