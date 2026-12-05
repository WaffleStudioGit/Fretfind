/* Fretfind offline cache — demos + shell assets */
const CACHE = "fretfind-v2-ff";
const PRECACHE = [
  "/",
  "/search/",
  "/chords/",
  "/saved/",
  "/tools/",
  "/editor/",
  "/manifest.webmanifest",
  "/health.txt",
  "/brand/fretfind-ff.svg",
  "/icons/icon-ff-192.png",
  "/icons/icon-ff-512.png",
  "/icons/apple-touch-icon-ff.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE).catch(() => undefined)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache auth/API mutating surfaces beyond GET songsterr/demo
  if (url.pathname.startsWith("/api/auth") || url.pathname.startsWith("/api/saved") || url.pathname.startsWith("/api/practice")) {
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok && (url.pathname.startsWith("/_next/") || url.pathname.endsWith("/") || PRECACHE.includes(url.pathname))) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
