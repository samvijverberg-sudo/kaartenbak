// Routebak offline cache. Verhoog VERSION bij elke nieuwe versie van de app.
const VERSION = "routebak-v105";
const FILES = ["./", "index.html", "leaflet.js", "leaflet.css", "manifest.webmanifest", "icon.svg", "hero.jpg", "uitleg-poster.jpg", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "images/layers.png", "images/layers-2x.png",
  "mtb/", "mtb/index.html", "mtb/hero.jpg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "routebak-share").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // Iets gedeeld naar de Routebak (Android): bewaar het even en open de app.
  if (e.request.method === "POST" && url.origin === location.origin && url.pathname.endsWith("/share-target")) {
    e.respondWith((async () => {
      const scope = self.registration.scope;
      try {
        const fd = await e.request.formData();
        const c = await caches.open("routebak-share");
        const files = [];
        let i = 0;
        for (const f of fd.getAll("files")) {
          if (!f || typeof f === "string" || !f.size) continue;
          const key = new URL("share-file-" + i++, scope).href;
          await c.put(key, new Response(f, { headers: { "x-name": encodeURIComponent(f.name || "route") } }));
          files.push(key);
        }
        const text = ["title", "text", "url"].map(k => fd.get(k)).filter(Boolean).join(" ");
        await c.put(new URL("share-meta", scope).href, new Response(JSON.stringify({ files, text })));
      } catch (err) {}
      return Response.redirect(new URL("./?share=1", scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Het filmpje (met bereikverzoeken) gewoon via het netwerk laten lopen.
  if (url.pathname.endsWith(".mp4")) return;
  // Eerst het netwerk, zonder tussengeheugen (zo komt een update meteen binnen), anders de opgeslagen kopie.
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r; }).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
