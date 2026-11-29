// sw.js: offline cache, owned by P5. Stub: installs and claims, caches nothing yet.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
