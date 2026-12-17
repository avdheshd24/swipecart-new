/* Swipecart service worker — offline support & asset caching. Bump VERSION to invalidate caches. */
const VERSION = "v1";
const STATIC = `sc-static-${VERSION}`;
const PAGES = `sc-pages-${VERSION}`;
const IMAGES = `sc-img-${VERSION}`;
const PRECACHE = ["/offline", "/icons/icon-192.png", "/icons/icon-512.png", "/manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

const trim = async (name, max) => {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/account") || url.pathname.startsWith("/checkout")) return;
  if (url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/mockup") && !url.pathname.startsWith("/api/uploads")) return;

  // Hashed build assets & icons: cache-first (they never change)
  if (url.pathname.startsWith("/_next/static") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/images/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); return res; })));
    return;
  }
  // Images: stale-while-revalidate
  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/api/mockup") || url.pathname.startsWith("/api/uploads")) {
    e.respondWith(caches.open(IMAGES).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok) { c.put(req, res.clone()); trim(IMAGES, 200); } return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Pages: network-first, fall back to the cached copy, then the offline page
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => { c.put(req, copy); trim(PAGES, 40); }); }
      return res;
    }).catch(async () => (await caches.match(req)) || caches.match("/offline")));
  }
});
