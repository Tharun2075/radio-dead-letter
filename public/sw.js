// sw.js: offline cache. Real pages and assets are cached on install, plus one copy of the 404 page.
// Navigations go to the network first and pass through unchanged (a 404 stays a 404).
const CACHE = "rdl-v5";
const PRECACHE = [
  "/", "/schedule/", "/archive/", "/archive/last-night/", "/operators/", "/about/", "/search/",
  "/style.css", "/receiver.css", "/sitemap.json", "/favicon.svg",
  "/js/app.js", "/js/site.js", "/js/chrome.js", "/js/guess.js", "/js/search.js", "/js/i18n.js",
  "/js/receiver.js", "/js/sound.js", "/js/guestbook.js", "/js/strip.js",
  "/fonts/oswald-500-latin.woff2", "/fonts/courier-prime-400-latin.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(PRECACHE);
    const r = await fetch("/__rdl-offline-probe", { cache: "no-store" });
    await c.put("/__rdl-404", r);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(async () => (await caches.match(req, { ignoreSearch: true })) || caches.match("/__rdl-404")));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
