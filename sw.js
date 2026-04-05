self.addEventListener('install', (e) => {
  self.skipWaiting(); // Instantly activate new service worker
});

self.addEventListener('activate', (e) => {
  // Delete all caches immediately
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => caches.delete(key)));
    }).then(() => {
      return self.clients.claim(); // Take control of all pages
    })
  );
});

self.addEventListener('fetch', (e) => {
  // Always fetch from network to bypass cache
  e.respondWith(fetch(e.request).catch(() => new Response("Network error")));
});
