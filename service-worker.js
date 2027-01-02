const CACHE_NAME = 'writheon-shell-1.6.67';
const CACHE_PREFIX = 'writheon-shell-';

const APP_SHELL = [
  './',
  './index.html',
  './writheon-premium-layout-1.0.0.css',
  './manifest.webmanifest',
  './assets/writheon-logo-master.png',
  './icons/writheon-icon-192.png',
  './icons/writheon-icon-512.png',
  './icons/writheon-icon-maskable-512.png',
  './writheon-core-1.5.0.js',
  './writheon-export-1.6.0.js',
  './writheon-manuscript-normalizer-1.0.0.js',
  './writheon-print-pdf-1.0.0.js',
  './writheon-print-pdf-2.0.0.js',
  './vendor/pdf-lib-1.17.1.min.js',
  './vendor/pdf-lib-fontkit-1.1.1.umd.min.js',
  './assets/fonts/NotoSerif-Regular.ttf',
  './assets/fonts/NotoSerif-Bold.ttf',
  './assets/fonts/NotoSerif-Italic.ttf',
  './assets/fonts/NotoSerif-BoldItalic.ttf',
  './assets/fonts/OFL.txt',
  './assets/fonts/BUILD-MANIFEST.json',
  './writheon-backup-1.0.0.js',
  './writheon-navigation-1.0.0.js',
  './writheon-storage-1.0.0.js',
  './writheon-notifications-1.0.0.js',
  './writheon-progress-1.0.0.js',
  './writheon-recovery-1.0.0.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith(CACHE_PREFIX) &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === 'navigate';

  const isCacheable =
    isNavigation ||
    request.destination === 'document' ||
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'image' ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.endsWith('.ttf');

  if (!isCacheable) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response && response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        if (isNavigation) {
          const fallback = await cache.match('./index.html');

          if (fallback) return fallback;
        }

        return new Response(
          'This resource is unavailable while Writheon is offline.',
          {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8'
            }
          }
        );
      }
    })
  );
});

function notificationTarget(value) {
  const scope = new URL(self.registration.scope);
  let requested;
  try { requested = new URL(typeof value === 'string' ? value : './', scope); }
  catch { return scope.href; }
  // A PWA may be hosted below the origin root (for example GitHub Pages).
  // Keep notification navigation inside the registered app scope.
  if (requested.origin !== scope.origin || !requested.pathname.startsWith(scope.pathname)) return scope.href;
  return requested.href;
}

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch (error) { payload = { body: event.data ? event.data.text() : '' }; }
  const title = String(payload.title || 'Writheon update').slice(0, 120);
  const options = { body:String(payload.body || 'A Writheon task has an update.').slice(0,500), tag:String(payload.tag || payload.id || 'writheon-update').slice(0,120), renotify:false, data:{url:notificationTarget(payload.url)} };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = notificationTarget(event.notification.data?.url);
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients => {
    for (const client of clients) {
      if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
        await client.focus();
        if ('navigate' in client && client.url !== target) await client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  }));
});
