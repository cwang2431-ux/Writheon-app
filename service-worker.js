const CACHE_NAME = 'writheon-shell-1.5.0';
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './writheon-core-1.5.0.js',
  './writheon-logo.svg', './writheon-symbol.svg', './writheon-temporary-emblem.svg', './writheon-temporary-lockup.svg',
  './writheon-icon-192.png', './writheon-icon-512.png',
  './writheon-icon-maskable-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok && (request.destination === 'document' || request.destination === 'script' || request.destination === 'style' || request.destination === 'image' || url.pathname.endsWith('.webmanifest'))) {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
