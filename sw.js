const CACHE = "fasttravel-v1.2.0";

const PRECACHE = [
  "/fasttravel/",
  "/fasttravel/index.html",
  "/fasttravel/manifest.json",
  "/fasttravel/icons/icon-192.png",
  "/fasttravel/icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = e.request.url;
  if (
    url.includes("anthropic.com") ||
    url.includes("googleapis.com") ||
    url.includes("steamcommunity.com") ||
    url.includes("allorigins.win") ||
    url.includes("nightride.fm") ||
    url.includes("fonts.googleapis.com")
  ) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (!res || res.status !== 200 || res.type === "opaque") return res;
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      }).catch(() => caches.match("/fasttravel/index.html"));
    })
  );
});

self.addEventListener("message", e => {
  if (e.data?.type === "SKIP_WAITING") self.skipWaiting();
});
