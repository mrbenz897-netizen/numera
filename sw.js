/* Calcrely service worker: lets the accounting calculator open offline after one visit.
   Network-first; only the accounting page, scripts, styles, fonts and icons are cached. */
const CACHE = 'calcrely-ac-v1';
const OK = /(accounting-calculator\.html|\.js|\.css|\.woff2|\/assets\/icons\/.+\.png|\.webmanifest)$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !OK.test(u.pathname) || u.pathname.endsWith('/sw.js')) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(u.pathname, c)); }
    return res;
  }).catch(() => caches.match(u.pathname)));
});
