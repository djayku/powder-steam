/* Operation: Powder & Steam — Versioned Precache Service Worker (Phase 3C)
 * Base-path aware: works at site root or under a sub-path (e.g. GitHub Pages).
 */
const CACHE_NAME = 'powder-steam-v4';

const SCOPE = self.registration.scope;
const BASE_PATH = new URL(SCOPE).pathname.replace(/\/$/, '');
const toUrl = (path) => new URL(String(path).replace(/^\//, ''), SCOPE).href;

const PRECACHE_PATHS = [
  '/',
  '/schedule/',
  '/map/',
  '/vault/',
  '/manifest.webmanifest',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/photos/furano.jpg',
  '/photos/biei.jpg',
  '/photos/sapporo.jpg',
  '/photos/odori.jpg',
  '/photos/dihua.jpg',
  '/photos/xpark.jpg',
  '/photos/qingpu.jpg',
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <title>Offline · Powder &amp; Steam</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif; background: #0B192C; color: #F8FAFC; display: grid; place-items: center; min-height: 100dvh; padding: 24px; text-align: center; }
    .card { max-width: 340px; background: #162A45; border: 1px solid rgba(248,250,252,0.14); border-radius: 20px; padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 20px; }
    p { margin: 0 0 18px; font-size: 14px; color: #CBD5E1; line-height: 1.5; }
    a { display: inline-block; background: #0284C7; color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 18px; border-radius: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>You're offline</h1>
    <p>Signal dropped in Hokkaido. Open a cached trip tab below — your itinerary, bookings, and quests are stored on this device.</p>
    <a href="${SCOPE}">Back to Today</a>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_PATHS.map((path) =>
            cache.add(new Request(toUrl(path), { cache: 'reload' })).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('powder-steam-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function relativePath(pathname) {
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname;
}

function isStaticAsset(pathname) {
  const path = relativePath(pathname);
  return (
    path.startsWith('/_next/static/') ||
    path.startsWith('/icons/') ||
    path === '/manifest.webmanifest' ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|css|js)$/i.test(path)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 1) Navigation requests: network-first with cache fallback + offline HTML fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const home = await caches.match(toUrl('/'));
          if (home) return home;
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        })
    );
    return;
  }

  // 2) Static assets: cache-first with background network populate on miss
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => new Response('', { status: 504 }));
      })
    );
    return;
  }

  // 3) Other same-origin GETs (RSC payloads, etc.): network-first with cache fallback
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || new Response('', { status: 504 })))
  );
});
