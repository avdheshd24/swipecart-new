import Link from "next/link";
import { Suspense } from "react";
import { searchProducts, facets, type ShopFilters } from "@/lib/catalog";
import ProductCard from "./ProductCard";
import Filters from "./Filters";

export type SP = Record<string, string | string[] | undefined>;

export function parseFilters(sp: SP): ShopFilters {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const n = (k: string) => (g(k) != null && g(k) !== "" && !isNaN(Number(g(k))) ? Number(g(k)) : undefined);
  const l = (k: string) => g(k)?.split(",").filter(Boolean);
  const sorts = ["popular", "new", "price-asc", "price-desc", "rating", "discount"];
  return {
    q: g("q")?.slice(0, 80), tags: l("tags") ?? (g("tag") ? [g("tag")!] : undefined), categories: l("cats"), brands: l("brands"),
    min: n("min"), max: n("max"), rating: n("rating"), discount: n("disc"),
    colors: l("colors"), sizes: l("sizes"), custom: g("custom") === "1", inStock: g("instock") === "1", isNew: g("new") === "1",
    sort: sorts.includes(g("sort") ?? "") ? (g("sort") as ShopFilters["sort"]) : undefined, page: n("page"),
  };
}

export default async function ShopView({ filters, basePath, sp, lockedCategory }: {
  filters: ShopFilters; basePath: string; sp: SP; lockedCategory?: boolean;
}) {
  const [res, f] = await Promise.all([searchProducts(filters), facets(filters)]);
  const pageHref = (p: number) => {
    const q = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]);
    if (p > 1) q.set("page", String(p)); else q.delete("page");
    return `${basePath}${q.size ? `?${q}` : ""}`;
  };
  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <Suspense><Filters mode="sidebar" facets={f} total={res.total} lockedCategory={lockedCategory} /></Suspense>
      <div>
        <Suspense><Filters mode="bar" facets={f} total={res.total} lockedCategory={lockedCategory} /></Suspense>
        {res.items.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-lg font-semibold">No products match these filters</p>
            <p className="mt-1 text-sm text-zinc-600">Try removing a filter or searching for something else.</p>
            <Link href={basePath} className="btn-primary mt-4">Clear filters</Link>
          </div>
        ) : (
          <section aria-label="Products"><h2 className="sr-only">Products</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {res.items.map((p, i) => <li key={p.id}><ProductCard p={p} priority={i < 3} /></li>)}
          </ul></section>
        )}
        {res.pages > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex justify-center gap-2">
            {Array.from({ length: res.pages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={pageHref(p)} aria-current={p === res.page ? "page" : undefined} className={`grid size-10 place-items-center rounded-lg border text-sm ${p === res.page ? "border-zinc-900 bg-zinc-900 text-white" : "bg-white"}`}>{p}</Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
