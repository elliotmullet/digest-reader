/* Digest Reader app helper.
   Always tries the network first, so updates show up the next time the app
   opens. Pages it has fetched are kept only as an offline fallback.
   Data from the script is never stored here. */
const CACHE = 'digest-reader-shell';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(hit => hit || caches.match('./'))
        .then(hit => hit || Response.error()))
  );
});
