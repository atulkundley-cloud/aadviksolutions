// Minimal scoped service worker for Spice Star Family Dhaba standalone PWA
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always prefer network so live POS/KOT/Billing data is never stale
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
