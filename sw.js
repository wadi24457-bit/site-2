/* Offline cache for this site: it opens with no connection. */
const V = 'site-2-v1';
const CORE = [
  './api-public.json',
  './app.css',
  './app.js',
  './favicon.svg',
  './fonts.css',
  './fraunces-latin-italic-300-800.woff2',
  './fraunces-latin-normal-300-800.woff2',
  './ibmplexsans-latin-normal-300.woff2',
  './ibmplexsans-latin-normal-400.woff2',
  './ibmplexsans-latin-normal-500.woff2',
  './ibmplexsans-latin-normal-600.woff2',
  './ibmplexsansarabic-arabic-normal-300.woff2',
  './ibmplexsansarabic-arabic-normal-400.woff2',
  './ibmplexsansarabic-arabic-normal-500.woff2',
  './ibmplexsansarabic-arabic-normal-600.woff2',
  './ibmplexsansarabic-arabic-normal-700.woff2',
  './ibmplexsansarabic-latin-normal-300.woff2',
  './ibmplexsansarabic-latin-normal-400.woff2',
  './ibmplexsansarabic-latin-normal-500.woff2',
  './ibmplexsansarabic-latin-normal-600.woff2',
  './ibmplexsansarabic-latin-normal-700.woff2',
  './index.html',
  './md.js',
  './theme-init.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function put(req, res) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)).catch(() => {}); }
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r && r.ok) put(req, r.clone()); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(h => {
    const net = fetch(req).then(r => { if (r && r.ok) put(req, r.clone()); return r; }).catch(() => h);
    return h || net;
  }));
});
