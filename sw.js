/* Calcrely service worker: lets the accounting calculator open offline after one visit.
   Network-first; only the accounting page, scripts, styles, fonts and icons are cached.
   2 Jan 2027: cache key = path + query (so /calculators.js?v=2 never answers for ?v=1), old caches are
   deleted on activate, and the cache keeps at most MAX entries (oldest removed first). */
const CACHE = 'calcrely-ac-v3';   /* v3 (2 Jan 2027): calculators split into /js/calc-core.js + /js/calc/<page>.js */
const MAX = 60;
const OK = /(accounting-calculator\.html|\.js|\.css|\.woff2|\/assets\/icons\/.+\.png|\.webmanifest)$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.indexOf('calcrely-') === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
function trim(c) {
  return c.keys().then(keys => keys.length > MAX ? Promise.all(keys.slice(0, keys.length - MAX).map(k => c.delete(k))) : null);
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !OK.test(u.pathname) || u.pathname.endsWith('/sw.js')) return;
  const key = u.pathname + u.search;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy).then(() => trim(c))));
    }
    return res;
  }).catch(() => caches.match(key).then(hit => hit || caches.match(u.pathname))));
});
