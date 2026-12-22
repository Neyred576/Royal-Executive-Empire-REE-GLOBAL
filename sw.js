const CACHE_NAME = 'reel-cache-v16';
const urlsToCache = [
  '/',
  '/index.html',
  '/about.html',
  '/blog.html',
  '/leadership.html',
  '/contact.html',
  '/css/style.css?v=43',
  '/css/responsive.css?v=43',
  '/js/main.js',
  '/manifest.json',
  '/Images/BG/logo%20bg.png',
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700&family=Outfit:wght@300;400;500;600;700;800&display=swap'
];

// Install event — skipWaiting forces immediate activation on all clients
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // We use catch to not fail the whole install if one file is missing
        return Promise.all(
          urlsToCache.map(url => {
            return cache.add(url).catch(error => {
              console.error('Failed to cache:', url, error);
            });
          })
        );
      })
  );
});

// Fetch event
self.addEventListener('fetch', event => {
  // We don't cache API calls or Firestore requests
  if (event.request.url.includes('firestore') || event.request.url.includes('firebase')) {
    return;
  }
  
  if (event.request.method !== 'GET') {
    return;
  }
  
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Network success, cache the response
        if(response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // Network failed (offline), try the cache
        return caches.match(event.request);
      })
  );
});

// Activate event — claims all open tabs immediately so the new SW takes over
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    Promise.all([
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheWhitelist.indexOf(cacheName) === -1) {
              return caches.delete(cacheName);
            }
          })
        );
      }),
      self.clients.claim()   // Take control of all open tabs immediately
    ])
  );
});
