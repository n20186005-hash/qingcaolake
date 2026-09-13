/* 青草湖旅遊指南 Service Worker
 * 策略：
 *  - 頁面（navigate）：network-first，離線時回退快取或 offline.html
 *  - 靜態資源：stale-while-revalidate
 *  - /api/*：不攔截（即時天氣資料需保持最新）
 */
const VERSION = 'v1';
const STATIC_CACHE = `qcl-static-${VERSION}`;
const PAGE_CACHE = `qcl-pages-${VERSION}`;

const PRECACHE_URLS = [
  '/',
  '/offline.html',
  '/guide/',
  '/transport/',
  '/map/',
  '/parking/',
  '/opening-hours/',
  '/water-activities/',
  '/routes/half-day/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const pageCache = await caches.open(PAGE_CACHE);
      await Promise.allSettled(
        PRECACHE_URLS.map((url) => pageCache.add(new Request(url, { cache: 'reload' }))),
      );
      await caches.open(STATIC_CACHE);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== PAGE_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

const isApiRequest = (url) => url.pathname.startsWith('/api/');

const isStaticAsset = (url) =>
  /\.(?:css|js|mjs|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|json|webmanifest|xml|txt)$/i.test(
    url.pathname,
  );

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    const offline = await cache.match('/offline.html');
    if (offline) return offline;
    return new Response('目前為離線狀態，請恢復網路連線後再試。', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isApiRequest(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
  }
});
