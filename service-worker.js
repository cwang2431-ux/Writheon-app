const CACHE_NAME = 'writheon-shell-1.6.6';
const CACHE_PREFIX = 'writheon-shell-';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './writheon-core-1.5.0.js',
  './writheon-export-1.6.0.js',
  './writheon-manuscript-normalizer-1.0.0.js',
  './writheon-print-pdf-1.0.0.js',
  './writheon-backup-1.0.0.js',
  './writheon-storage-1.0.0.js',
  './writheon-logo.svg',
  './writheon-symbol.svg',
  './writheon-app-icon.svg',
  './writheon-icon-192.png',
  './writheon-icon-512.png',
  './writheon-icon-maskable-512.png'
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
    url.pathname.endsWith('.webmanifest');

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
