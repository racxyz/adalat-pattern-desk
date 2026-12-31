/* ---- ऐप का अपडेट: खुलते ही सूचना, क्या बदला, एक टैप में नया वर्ज़न ---- */
const APPV = '__VER__', upd = { on: 0, info: null, busy: 0, stale: 0, at: 0 };
const updInfo = () => fetch('version.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const updList = (i) => { const n = (i && i.notes && i.notes[hiText() ? 'hi' : 'en']) || []; return n.length ? `<ul class="ck">${n.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; };
function updShow() {
  const e = $('#upd'), z = store.get('updlater', 0); if (!e) return;
  e.hidden = !(upd.on && (upd.busy || Date.now() > z)); if (e.hidden) return;
  const p = t('update').split(/[.।۔] ?/), go = lang === 'hi' ? 'अभी अपडेट करें' : lang === 'en' ? 'Update now' : p[1];
  e.innerHTML = `<div><h2>${esc(p[0])}</h2>${upd.info && upd.info.version !== APPV ? updList(upd.info) : ''}<p class="sm mut">${L2('मेरी फ़ाइल सुरक्षित रहेगी। खुला आदेश पढ़ रहे हैं तो पहले वह काम पूरा करें।', 'My file is kept. If you are reading an order, finish that first.')}</p></div><div class="upb"><button class="btn p" data-act="updnow"${upd.busy ? ' disabled' : ''}>${esc(upd.busy ? L2('अपडेट हो रहा है…', 'Updating…') : go)}</button><button class="btn" data-act="updlater"${upd.busy ? ' disabled' : ''}>${L2('बाद में', 'Later')}</button></div>`;
}
async function updReady() { upd.on = 1; updShow(); upd.info = await updInfo(); updShow(); }
async function updCheck(ask) {
  const r = window.__sw; if (!r) { if (ask) toast(L2('यहाँ अपडेट की जाँच नहीं हो सकती', 'Updates cannot be checked here')); return; }
  if (!ask && Date.now() - upd.at < 36e5) return; upd.at = Date.now();
  try { await r.update(); } catch (e) { if (ask) toast(L2('जाँच नहीं हो सकी। इंटरनेट देखें।', 'Could not check. Look at your connection.')); return; }
  if (!ask) return;
  if (upd.on) { store.set('updlater', 0); updShow(); scrollTo(0, 0); } else toast(r.installing || r.waiting ? L2('नया वर्ज़न आ रहा है', 'New version on its way') : L2('आपके पास सबसे नया वर्ज़न है', 'You have the latest version'));
}
function updNow() {
  if (upd.busy) return; upd.busy = 1; updShow(); const w = window.__sw && window.__sw.waiting;
  if (w && !upd.stale) { w.postMessage('go'); setTimeout(() => location.reload(), 6000); } else location.reload();
}
Object.assign(ACT, { updnow: updNow, updlater: () => { store.set('updlater', Date.now() + 864e5); updShow(); }, updcheck: () => { shut(); updCheck(1); }, reload: updNow });
function updStart() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const sw = navigator.serviceWorker, old = !!sw.controller;
  const w = (s) => { if (s) s.addEventListener('statechange', () => { if (s.state === 'installed' && sw.controller) updReady(); }); };
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => { window.__sw = r; upd.at = Date.now(); if (r.waiting && sw.controller) updReady(); w(r.installing); r.addEventListener('updatefound', () => w(r.installing)); }).catch(() => {});
  // दूसरे टैब ने अपडेट किया हो तो यहाँ का काम न छेड़ो, सिर्फ़ सूचना रखो
  sw.addEventListener('controllerchange', () => { if (upd.busy) location.reload(); else if (upd.on) { upd.stale = 1; updShow(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updCheck(); }); setInterval(updCheck, 36e5);
  const was = store.get('appv', ''); store.set('appv', APPV);
  if (old && was !== APPV) updInfo().then((i) => { if (i && i.version === APPV && !dlg.open) open(dh() + `<div class="upn"><h2>${L2('ऐप अपडेट हो गया', 'The app is updated')}</h2>${updList(i)}</div>`, 'mid'); });
}
