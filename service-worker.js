
const CACHE_NAME = 'indibil-ia-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Cache Strategy for Google Maps Tiles (Satellite)
  if (url.hostname.includes('google.com') && url.pathname.includes('/vt')) {
    event.respondWith(
      caches.open('google-maps-tiles').then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response) return response; // Return cached tile
          
          return fetch(event.request).then((networkResponse) => {
            cache.put(event.request, networkResponse.clone()); // Cache new tile
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // Default Strategy
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).catch(() => {
        return caches.match('/index.html'); 
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME && cache !== 'google-maps-tiles') {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});
