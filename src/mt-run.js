/* चलाने वाला हिस्सा: एक समय में एक भाषा, अलग धागे में */
const mt = { st: '', key: '', src: '', tl: '', via: '', fb: 0, pct: 0, run: 0, off: 0, map: {}, w: null, wl: '', seq: 0, wait: {}, br: null, die: 0 };
const mtStop = () => { clearTimeout(mt.die); if (mt.w) mt.w.terminate(); Object.keys(mt.wait).forEach((k) => mt.wait[k][1](new Error('stop'))); mt.wait = {}; mt.w = null; mt.wl = ''; };
const mtCall = (m) => new Promise((a, b) => { m.id = ++mt.seq; mt.wait[m.id] = [a, b]; mt.w.postMessage(m); });
async function mtOpen(l) {
  clearTimeout(mt.die); if (mt.w && mt.wl === l) return mt.rdy; mtStop(); if (!('DecompressionStream' in window)) throw new Error('old');
  mt.w = new Worker(vend('mt/worker.js')); mt.wl = l; const w = mt.w;
  w.onmessage = (e) => { const d = e.data; if (d.pct != null) { mt.pct = d.pct; mtBar(); return; } const q = mt.wait[d.id]; if (!q) return; delete mt.wait[d.id]; d.err ? q[1](new Error(d.err)) : q[0](d.out); };
  w.onerror = () => { if (mt.w === w) mtStop(); };
  mt.rdy = mtCall({ load: l, files: ['model.z', 'lex.z', 'vocab.z'], total: MT_F[l] }).catch((e) => { if (mt.w === w) mtStop(); throw e; }); return mt.rdy;
}
const mtGet = (s, l) => mt.map[(l || mt.tl) + '|' + s];
/* जो अनूदित नहीं हैं, उन्हें छोटे-छोटे हिस्सों में बदलना */
async function mtDo(list, live) {
  const todo = [...new Set(list)].filter((s) => s && mtGet(s) === undefined), tl = mt.tl;
  for (let i = 0; i < todo.length; i += 4) {
    if (!live()) return; const c = todo.slice(i, i + 4); let out;
    if (mt.via === 'browser') { out = []; for (const s of c) out.push(await mt.br.translate(mt.src === 'en' ? mtPre(s) : s)); }
    else { const g = c.map((s) => mtSplit(mtPre(s))), r = await mtCall({ texts: g.reduce((a, b) => a.concat(b), []) }); let k = 0; out = g.map((p) => { const o = p.map((x) => { const y = mtPost(x, r[k++], tl); return mtOk(x, y, tl) ? y : null; }); return o.indexOf(null) > -1 ? null : o.join(' '); }); }
    c.forEach((s, j) => { mt.map[tl + '|' + s] = mt.via === 'browser' ? (mt.src !== 'en' || mtOk(mtPre(s), out[j], tl) ? out[j] : null) : out[j]; });
  }
}
/* किस रास्ते से अनुवाद होगा */
const mtLim = (p, n) => Promise.race([p, new Promise((a, b) => setTimeout(() => b(new Error('slow')), n))]);
async function mtRoute(src, l) {
  if (!src || src === l) return { via: '' }; if (src === 'en' && MT_IN.indexOf(l) > -1) return { via: 'own', tl: l };
  if ('Translator' in self && !mt.nb) try { const a = await mtLim(self.Translator.availability({ sourceLanguage: src, targetLanguage: l }), 3000); if (a !== 'unavailable') return { via: 'browser', tl: l, tap: a !== 'available' }; } catch (e) { /* ब्राउज़र में नहीं है */ }
  return src === 'en' && MT_FB.indexOf(l) > -1 ? { via: 'own', tl: 'hi', fb: 1 } : { via: 'none' };
}
const mtMB = (l) => Math.round(MT_F[l] / 1e6);
const mtBar = () => { const e = $('#mtp'); if (e) e.style.width = mt.pct + '%'; };
const mtSeen = () => store.get('mtok', []);
