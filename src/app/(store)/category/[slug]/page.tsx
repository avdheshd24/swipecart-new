import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import ShopView, { parseFilters, type SP } from "@/components/ShopView";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JsonLd, breadcrumbLd, itemListLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

const getCat = (slug: string) => db.category.findUnique({
  where: { slug },
  include: { children: { orderBy: { sortOrder: "asc" } }, parent: { include: { children: { orderBy: { sortOrder: "asc" } } } } },
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const c = await getCat((await params).slug);
  if (!c) return { title: "Category not found" };
  const name = c.parent ? `${c.parent.name} ${c.name}` : c.name;
  const filtered = Object.keys(await searchParams).length > 0;
  return {
    title: c.metaTitle || `${name} — Buy Personalised ${c.name} Online`,
    description: c.metaDescription || c.description || `Shop ${name} online at Swipecart. Personalise with names & photos, live preview, fast delivery across India.`,
    alternates: { canonical: `/category/${c.slug}` },
    openGraph: { url: `/category/${c.slug}`, ...(c.image ? { images: [c.image] } : {}) },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getCat(slug);
  if (!cat) notFound();
  const siblings = cat.children.length ? cat.children : cat.parent?.children ?? [];
  const crumbs = [...(cat.parent ? [{ name: cat.parent.name, href: `/category/${cat.parent.slug}` }] : []), { name: cat.name, href: `/category/${cat.slug}` }];
  const top = await db.product.findMany({ where: { isActive: true, OR: [{ categoryId: cat.id }, { category: { parentId: cat.id } }] }, select: { slug: true, name: true }, take: 20, orderBy: { soldCount: "desc" } });
  return (
    <div className="container-x py-6">
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(top)]} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-2xl font-bold">{cat.parent ? `${cat.parent.name} · ${cat.name}` : cat.name}</h1>
      {cat.description && <p className="mt-1 text-sm text-zinc-600">{cat.description}</p>}
      {siblings.length > 0 && (
        <nav aria-label="Sub-categories" className="mb-5 mt-4 flex flex-wrap gap-2">
          {cat.parent && <Link href={`/category/${cat.parent.slug}`} className="chip">All {cat.parent.name}</Link>}
          {siblings.map((s) => <Link key={s.id} href={`/category/${s.slug}`} aria-current={s.id === cat.id ? "page" : undefined} className={`chip ${s.id === cat.id ? "border-zinc-900 bg-zinc-900 text-white" : ""}`}>{s.name}</Link>)}
        </nav>
      )}
      <ShopView filters={{ ...parseFilters(sp), category: slug }} sp={sp} basePath={`/category/${slug}`} lockedCategory={!cat.children.length} />
    </div>
  );
}
