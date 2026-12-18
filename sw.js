/* RTC DROP service worker
   Caches the app shell so the page opens instantly and survives going offline.
   Transfers still need a live connection: bytes go device-to-device. */

const VERSION = 'rtcdrop-v1.3.0';
const SHELL = [
  './',
  'index.html',
  'style.css',
  'javascript.js',
  'vendor/peerjs.min.js',
  'manifest.webmanifest',
  'assets/logo.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      await Promise.all(
        SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {}))
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
      await self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Only our own origin is cached; CDN/third-party requests go straight to the network.
  if (url.origin !== self.location.origin) return;

  // Navigations: network first, cached shell as the fallback.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('index.html')) || Response.error())
    );
    return;
  }

  // Static files: cache first, refreshed in the background.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || Response.error());
      return cached || network;
    })
  );
});
