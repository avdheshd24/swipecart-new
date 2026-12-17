import { SITE } from "./config";

/** Absolute URL helper for canonical links, OG tags and JSON-LD. */
export const abs = (path = "/") => (path.startsWith("http") ? path : `${SITE.url}${path.startsWith("/") ? "" : "/"}${path}`);

type Contact = { email?: string; phone?: string; address?: string; instagram?: string; facebook?: string; youtube?: string };
export const organizationLd = (c: Contact = SITE) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  logo: abs("/icons/icon-512.png"),
  email: c.email || SITE.email,
  ...(c.address ? { address: c.address } : {}),
  sameAs: [c.instagram, c.facebook, c.youtube].filter(Boolean),
  ...(c.phone ? { contactPoint: { "@type": "ContactPoint", telephone: c.phone, contactType: "customer service", areaServed: "IN", availableLanguage: ["en", "hi"] } } : {}),
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  name: SITE.name,
  url: SITE.url,
  publisher: { "@id": `${SITE.url}/#organization` },
  potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
});

export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", href: "/" }, ...items].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.href) })),
});

export const itemListLd = (items: { slug: string; name: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/product/${p.slug}`), name: p.name })),
});

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
