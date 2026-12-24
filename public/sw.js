/* FretFind offline cache — demos + shell assets */
const CACHE = "fretfind-v8-header-sharp-theme";
const PRECACHE = [
  "/",
  "/search/",
  "/chords/",
  "/saved/",
  "/tools/",
  "/editor/",
  "/health.txt",
];

function isIconOrManifest(pathname) {
  return (
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico" ||
    pathname === "/favicon.png" ||
    pathname === "/apple-touch-icon.png" ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/brand/fretfind-ff") ||
    pathname.startsWith("/brand/fretfind-icon")
  );
}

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
  if (
    url.pathname.startsWith("/api/auth") ||
    url.pathname.startsWith("/api/saved") ||
    url.pathname.startsWith("/api/practice")
  ) {
    return;
  }

  // Icons + manifest: always network-first, never keep stale home-screen assets in SW cache
  if (isIconOrManifest(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => res)
        .catch(() => caches.match(req)),
    );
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
