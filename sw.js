/* Operation: Powder & Steam — Versioned Precache & Cross-Origin Offline Service Worker (v6)
 * Base-path aware: works at site root or under a sub-path (e.g. GitHub Pages /powder-steam/).
 */
const CACHE_NAME = 'powder-steam-v6';
const EXT_CACHE_NAME = 'powder-steam-ext-v6';
const MAX_EXT_ENTRIES = 350;

const SCOPE = self.registration.scope;
const BASE_PATH = new URL(SCOPE).pathname.replace(/\/$/, '');
const toUrl = (path) => new URL(String(path).replace(/^\//, ''), SCOPE).href;

const PRECACHE_PATHS = [
  '/',
  '/schedule/',
  '/map/',
  '/drive/',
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

/** Explicit allow-list of free, keyless, CORS-open third-party origins to cache for offline Hokkaido use. */
const TILE_HOSTS = new Set(['tiles.openfreemap.org']);
const API_HOSTS = new Set([
  'api.open-meteo.com',
  'www.jma.go.jp',
  'open.er-api.com',
]);

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <title>Offline · Powder &amp; Steam</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif; background: #131314; color: #E8EAED; display: grid; place-items: center; min-height: 100dvh; padding: 24px; text-align: center; }
    .card { max-width: 340px; background: #1E1F20; border: 1px solid rgba(232,234,237,0.14); border-radius: 24px; padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 20px; }
    p { margin: 0 0 18px; font-size: 14px; color: #BDC1C6; line-height: 1.5; }
    a { display: inline-block; background: #1A73E8; color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 20px; border-radius: 9999px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>You're offline</h1>
    <p>Signal dropped in Hokkaido. Open a cached trip tab below — your itinerary, bookings, routes, and vault are stored on this device.</p>
    <a href="${SCOPE}">Back to Today</a>
  </div>
</body>
</html>`;

async function trimExtCache() {
  try {
    const cache = await caches.open(EXT_CACHE_NAME);
    const keys = await cache.keys();
    if (keys.length <= MAX_EXT_ENTRIES) return;
    const excess = keys.length - MAX_EXT_ENTRIES;
    await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)));
  } catch {
    // ignore trim errors
  }
}

async function precacheCore() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    PRECACHE_PATHS.map((path) =>
      cache.add(new Request(toUrl(path), { cache: 'reload' })).catch(() => undefined)
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheCore().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('powder-steam-') &&
                key !== CACHE_NAME &&
                key !== EXT_CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'WARM_OFFLINE') {
    event.waitUntil(
      Promise.allSettled([
        precacheCore(),
        caches.open(EXT_CACHE_NAME).then((cache) =>
          fetch('https://tiles.openfreemap.org/styles/liberty')
            .then((res) => (res.ok ? cache.put('https://tiles.openfreemap.org/styles/liberty', res) : undefined))
            .catch(() => undefined)
        ),
      ])
    );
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
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|css|js|json)$/i.test(path)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Cross-origin allow-list caching (tiles + weather/JMA/FX APIs)
  if (url.origin !== self.location.origin) {
    // 1) Vector map tiles, styles, glyphs & sprites: stale-while-revalidate
    if (TILE_HOSTS.has(url.hostname)) {
      event.respondWith(
        caches.open(EXT_CACHE_NAME).then(async (cache) => {
          const cached = await cache.match(request);
          const networkPromise = fetch(request)
            .then((response) => {
              if (response && response.ok) {
                cache.put(request, response.clone()).then(() => trimExtCache());
              }
              return response;
            })
            .catch(() => null);

          if (cached) {
            event.waitUntil(networkPromise);
            return cached;
          }
          const fresh = await networkPromise;
          return fresh || new Response('', { status: 504 });
        })
      );
      return;
    }

    // 2) Weather, JMA advisories & FX APIs: network-first with cache fallback
    if (API_HOSTS.has(url.hostname)) {
      event.respondWith(
        caches.open(EXT_CACHE_NAME).then(async (cache) => {
          try {
            const response = await fetch(request);
            if (response && response.ok) {
              cache.put(request, response.clone()).then(() => trimExtCache());
            }
            return response;
          } catch {
            const cached = await cache.match(request);
            return cached || new Response('', { status: 504 });
          }
        })
      );
      return;
    }

    // Non-allow-listed third-party origin: bypass SW
    return;
  }

  // Same-origin 1) Navigation requests: network-first with query-tolerant cache fallback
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
          const exact = await caches.match(request);
          if (exact) return exact;
          const stripped = await caches.match(request, { ignoreSearch: true });
          if (stripped) return stripped;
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

  // Same-origin 2) Static assets: cache-first with background populate on miss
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

  // Same-origin 3) Other GETs (RSC payloads, etc.): network-first with cache fallback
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
