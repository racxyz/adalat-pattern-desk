const V = 'apd-c4ba49c56e', RT = 'apd-rt', CORE = ["./", "index.html", "app.js", "manifest.webmanifest", "data/desk.json", "data/angles/hi.json", "data/angles/en.json", "icons/192.png", "lang/as.json", "lang/bn.json", "lang/en.json", "lang/gu.json", "lang/hi.json", "lang/kn.json", "lang/ml.json", "lang/mr.json", "lang/ne.json", "lang/or.json", "lang/pa.json", "lang/ta.json", "lang/te.json", "lang/ur.json", "fonts/anek-devanagari.woff2", "fonts/anek-latin.woff2", "fonts/tiro-devanagari.woff2", "fonts/tiro-latin.woff2"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' }))))));
self.addEventListener('message', (e) => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.indexOf('apd-') === 0 && x !== V && x !== RT).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const put = (req, res) => { if (res.ok) { const c = res.clone(); caches.open(RT).then((k) => k.put(req, c)); } return res; };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'raw.githubusercontent.com') { const key = u.origin + u.pathname; e.respondWith(fetch(e.request).then((r) => put(key, r)).catch(() => caches.match(key).then((r) => r || Response.error()))); return; }
  if (u.origin !== location.origin || /\/version\.json$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('index.html', { cacheName: V }).then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((x) => put(e.request, x))));
});
/* सूचना का मिलान: पेज और service worker दोनों में यही चलता है */
const alText = (i) => [i.t, i.no, i.j, i.n, i.s].filter(Boolean).join(' ').toLowerCase();
const alHit = (p, i) => { const x = alText(i); for (const w of p.words || []) if (w && x.indexOf(w.toLowerCase()) > -1) return w; const hc = i.h && i.h !== 'SC'; for (const k of p.topics || []) if (k === 'co' ? (i.c || []).length : k === 'SC' ? i.h === 'SC' : k === 'hc' ? hc && (i.k || []).length : !hc && (i.k || []).indexOf(k) > -1) return k; return ''; };
const alScan = (p, feed, orders, since) => { const o = []; [[feed, 'news'], [orders, 'order']].forEach((z) => ((z[0] && z[0].items) || []).forEach((i) => { if (!(i.f > since)) return; const w = alHit(p, i); if (w) o.push({ z: z[1], i, w }); })); return o.sort((a, b) => (a.i.f + a.i.d < b.i.f + b.i.d ? 1 : -1)); };
const alNote = (l, hi) => { const n = l.length, t = (x) => (x.i.t || x.i.no || x.i.n || '').slice(0, 90); return [n === 1 ? (hi ? 'आपके काम की नई चीज़' : 'New for you') : hi ? n + ' नई चीज़ें आपके विषय पर' : n + ' new items on your subjects', l.slice(0, 3).map(t).join('\n')]; };

// इंस्टॉल किए हुए ऐप में ब्राउज़र समय-समय पर यहाँ जगाता है (जहाँ यह सुविधा है)
const PREF = new URL('__alert', location.href).href, RAWL = 'https://raw.githubusercontent.com/racxyz/adalat-pattern-desk/live/';
self.addEventListener('periodicsync', (e) => { if (e.tag === 'apd-alert') e.waitUntil(alertRun()); });
async function alertRun() {
  const c = await caches.open(RT), r = await c.match(PREF), p = r && (await r.json()); if (!p || !p.on) return;
  const g = (f) => fetch(RAWL + f + '?t=' + Math.floor(Date.now() / 3e5)).then((x) => (x.ok ? x.json() : null)).catch(() => null), d = await Promise.all([g('feed.json'), g('orders.json')]), l = alScan(p, d[0], d[1], p.sent || p.since); if (!l.length) return;
  p.sent = l.reduce((m, x) => (x.i.f > m ? x.i.f : m), ''); await c.put(PREF, new Response(JSON.stringify(p)));
  const n = alNote(l, p.hi); await self.registration.showNotification(n[0], { body: n[1], icon: 'icons/192.png', badge: 'icons/192.png', tag: 'apd', renotify: true, data: { u: './#/alerts' } });
}
self.addEventListener('notificationclick', (e) => { e.notification.close(); const u = new URL((e.notification.data && e.notification.data.u) || './', location.href).href; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const w = l.find((x) => x.url.indexOf(new URL('./', location.href).href) === 0); return w ? w.focus().then((x) => x && x.postMessage({ go: 'alerts' })) : self.clients.openWindow(u); })); });
