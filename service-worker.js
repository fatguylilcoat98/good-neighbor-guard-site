/* The Good Neighbor Guard — service worker.
   App-shell caching so the site loads offline and is installable. */
const CACHE = 'gng-v6';
const SHELL = [
  './',
  './index.html',
  './claspion.html',
  './projects.html',
  './veracore.html',
  './partners.html',
  './about.html',
  './contact.html',
  './assets/site.css?v=6',
  './assets/home.css?v=6',
  './assets/home.js',
  './assets/config.js',
  './assets/site.js',
  './manifest.webmanifest',
  './gnglogo.jpg',
  './handshake.jpg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin requests; let fonts/YouTube/etc. go to the network.
  if (url.origin !== self.location.origin) return;

  // Audio downloads/streams use Range requests and are large: never cache or intercept them.
  if (/\.mp3$/i.test(url.pathname)) return;

  // Navigations: network-first, fall back to cached page, then offline shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Static assets: cache-first, then network (and cache the result).
  event.respondWith(
    caches.match(req).then((cached) =>
      cached ||
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => cached)
    )
  );
});
