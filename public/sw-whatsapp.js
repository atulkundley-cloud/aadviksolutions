// Minimal pass-through Service Worker for Aadvik Solutions WhatsApp PWA installability.
// Never caches private customer chats, API calls, or auth tokens.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always use network for live chat security and freshness
  event.respondWith(fetch(event.request));
});
