// Ghost Shift service worker — cache-first app shell (offline-first).
const CACHE = 'ghost-shift-v1';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './data/seed.json',
  './icon-192.png',
  './icon-512.png',
];

// Leaflet CDN URLs — cached at runtime, not at install time (cross-origin).
const LEAFLET_URLS = [
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) =>
        // Cache each shell asset individually so one failure does not abort all.
        Promise.all(
          SHELL.map((url) =>
            cache.add(url).catch((err) =>
              console.warn(`sw: failed to cache shell asset ${url}`, err),
            ),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = event.request.url;
  const isLeaflet = LEAFLET_URLS.some((u) => url.startsWith(u));

  if (isLeaflet) {
    // Stale-while-revalidate for Leaflet CDN assets.
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const fetchPromise = fetch(event.request)
          .then((res) => {
            if (res.ok) cache.put(event.request, res.clone());
            return res;
          })
          .catch(() => null);
        return cached || (await fetchPromise) || new Response('', { status: 503 });
      }),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          // Cache same-origin GETs for later offline use.
          if (res.ok && new URL(event.request.url).origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'));
    }),
  );
});
