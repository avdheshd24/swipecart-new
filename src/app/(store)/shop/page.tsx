import type { Metadata } from "next";
import ShopView, { parseFilters, type SP } from "@/components/ShopView";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JsonLd, breadcrumbLd } from "@/lib/seo";

const title = (sp: SP) => {
  const f = parseFilters(sp);
  return f.q ? `Results for “${f.q}”` : f.tags?.length === 1 ? `${f.tags[0][0].toUpperCase()}${f.tags[0].slice(1)} gifts` : f.isNew ? "New arrivals" : f.custom ? "Customisable products" : "Shop all products";
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.keys(sp).some((k) => !["page"].includes(k));
  return {
    title: title(sp),
    description: "Browse personalised gifts, custom t-shirts, hoodies, mugs, frames & more. Filter by category, price, colour, size, occasion and discount.",
    alternates: { canonical: "/shop" },
    // Filtered & search variants are useful for shoppers but thin for Google — keep them out of the index.
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return (
    <div className="container-x py-6">
      <JsonLd data={breadcrumbLd([{ name: "Shop", href: "/shop" }])} />
      <Breadcrumbs items={[{ name: "Shop", href: "/shop" }]} />
      <h1 className="mb-5 text-2xl font-bold">{title(sp)}</h1>
      <ShopView filters={parseFilters(sp)} sp={sp} basePath="/shop" />
    </div>
  );
}
