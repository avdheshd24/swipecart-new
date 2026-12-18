import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import CompareBar from "@/components/CompareBar";
import Analytics from "@/components/Analytics";
import PwaRegister from "@/components/PwaRegister";
import MobileTabBar from "@/components/app/MobileTabBar";
import NavProgress from "@/components/app/NavProgress";
import SettingsProvider from "@/components/SettingsProvider";
import { db } from "@/lib/db";
import { getPublicSettings } from "@/lib/settings";
import { JsonLd, organizationLd, websiteLd } from "@/lib/seo";

/** Storefront chrome: header, footer, cart drawer, visitor analytics. The admin panel has its own layout. */
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [cats, pages, settings] = await Promise.all([
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, include: { children: { orderBy: { sortOrder: "asc" } } } }),
    db.page.findMany({ where: { isPublished: true, showInFooter: true }, orderBy: { sortOrder: "asc" }, select: { slug: true, title: true } }),
    getPublicSettings(),
  ]);
  const menu = cats.map((c) => ({ name: c.name, slug: c.slug, children: c.children.map((s) => ({ name: s.name, slug: s.slug })) }));
  return (
    <SettingsProvider value={settings}>
      <div className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[200] focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
        <JsonLd data={[organizationLd(settings), websiteLd()]} />
        <Header menu={menu} />
        <main id="main" className="app-main flex-1">{children}</main>
        <Footer menu={menu} pages={pages} settings={settings} />
        <MobileTabBar />
        <NavProgress />
        <CartDrawer />
        <CompareBar />
        <Analytics />
        <PwaRegister />
      </div>
    </SettingsProvider>
  );
}
