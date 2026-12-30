const V = 'apd-6d0f515e19', RT = 'apd-rt', CORE = ["./", "index.html", "app.js", "manifest.webmanifest", "data/desk.json", "icons/192.png", "lang/as.json", "lang/bn.json", "lang/en.json", "lang/gu.json", "lang/hi.json", "lang/kn.json", "lang/ml.json", "lang/mr.json", "lang/ne.json", "lang/or.json", "lang/pa.json", "lang/ta.json", "lang/te.json", "lang/ur.json", "fonts/anek-devanagari.woff2", "fonts/anek-latin.woff2", "fonts/tiro-devanagari.woff2", "fonts/tiro-latin.woff2"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE))));
self.addEventListener('message', (e) => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.indexOf('apd-') === 0 && x !== V && x !== RT).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const put = (req, res) => { if (res.ok) { const c = res.clone(); caches.open(RT).then((k) => k.put(req, c)); } return res; };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'raw.githubusercontent.com') { const key = u.origin + u.pathname; e.respondWith(fetch(e.request).then((r) => put(key, r)).catch(() => caches.match(key).then((r) => r || Response.error()))); return; }
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('index.html', { cacheName: V }).then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((x) => put(e.request, x))));
});
