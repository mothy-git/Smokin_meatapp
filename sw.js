const CACHE = "tims-smoke-pit-v2.0";
const FILES = ["./", "index.html", "styles.css", "cuts.js", "app.js", "manifest.json", "icon.svg", "apple-touch-icon.png", "icon-512.png"];
/* Other apps share this web address, so only ever clear our own old caches. */
const mine = k => k.startsWith("tims-smoke-pit") || k.startsWith("bulls-smoke-lab");

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:"reload"})))));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => mine(k) && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  /* First run after the old Smoke Lab: refresh the open page so the new app shows straight away. */
  if (old.some(k => k.startsWith("bulls-smoke-lab")))
    for (const c of await self.clients.matchAll({type:"window"})) c.navigate(c.url).catch(() => {});
})()));
/* Newest version when there's signal, saved copy when there isn't (or it's slow). */
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, {ignoreSearch:true});
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    fresh.catch(() => {});
    return Promise.race([fresh.then(r => r.ok ? r : saved), new Promise(ok => setTimeout(ok, 2500, saved))]).catch(() => saved);
  })());
});
