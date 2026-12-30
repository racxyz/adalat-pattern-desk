/* आदेश के पाठ से एंगल निकालना। शब्दों का मिलान है, इसमें कोई AI नहीं। node में भी जाँचा जाता है। */
const enNorm = (s) => s.normalize('NFC').replace(/[\u200b\ufeff\u00ad]/g, '').replace(/[‐‑‒–]/g, '-').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
function enSnip(x, a, b) {
  const E = /[a-z0-9)"'”]\.\s+(?=[A-Z0-9"“(])|।\s*/g, w = Math.max(0, a - 220); let i = w, m; const L = x.slice(w, a); while ((m = E.exec(L))) i = w + m.index + m[0].length; if (i === w && w) i = x.indexOf(' ', w) + 1; if (i > a) i = a;
  const e = Math.min(x.length, b + 240), R = x.slice(b, e); E.lastIndex = 0; m = E.exec(R); const j = m ? b + m.index + m[0].trimEnd().length : e < x.length ? Math.max(b, x.lastIndexOf(' ', e)) : e;
  return { s: x.slice(i, j), a: a - i, n: b - a };
}
function enFacts(pg) {
  const all = pg.join(' '), top = pg.slice(0, 2).join(' ').slice(0, 5000), f = { secs: [], judges: [] }, m = (r, s) => { const z = (s || all).match(r); return z ? z[1].replace(/\s+/g, ' ').trim() : ''; };
  f.cnr = m(/\b([A-Z]{4}[A-Z0-9]{2}\d{10})\b/); f.cite = m(/\b(20\d\d\s?INSC\s?\d+)\b/);
  f.no = m(/\b((?:CRIMINAL|CIVIL|WRIT|SPECIAL LEAVE|SUO|BAIL|CRL|CRLA|CRLP|SLP|W\.?\s?P|FAO|RFA|CRR|MCRC|BA|ABA|CRM|CWP|CS)[A-Za-z .()'-]{0,60}?(?:No\(?s?\)?\.?|NO\(?S?\)?\.?|संख्या)?\s*\d{1,6}(?:\s*-\s*\d+)?\s*(?:\/|OF|of)\s*(?:19|20)\d\d)/, top).slice(0, 90);
  const T = top.slice(0, 1800); f.court = /SUPREME COURT OF INDIA|भारत का (सर्वोच्च|उच्चतम) न्यायालय/i.test(T) ? 'SC' : /HIGH COURT|उच्च न्यायालय|हाई ?कोर्ट/i.test(T) ? 'HC' : /SESSIONS|DISTRICT|MAGISTRATE|CIVIL JUDGE|SPECIAL (COURT|JUDGE)|सत्र न्याया|मजिस्ट्रेट|जिला|सिविल जज|विशेष न्याया/i.test(T) ? 'DC' : '';
  const js = {}; for (const z of all.matchAll(/HON['’]?\s?BLE\s+(?:THE\s+)?(?:CHIEF\s+|DR\.?\s+|MR\.?\s+|MS\.?\s+|MRS\.?\s+|SMT\.?\s+)*JUSTICE\s+((?:[A-Z][A-Za-z.]*\s?){1,5})/gi)) { const n = z[1].replace(/\b(FOR|AND|DATE|ORDER|JUDGMENT|CORAM|THE|HON|IN|UPON|J)\b.*$/i, '').trim(); if (n.length > 4 && n.length < 45) js[n.toUpperCase()] = n; } if (!Object.keys(js).length) for (const z of all.slice(-2500).matchAll(/[\[(]\s?((?:[A-Z][A-Za-z.]*\s?){2,5})\s?[\])]/g)) if (/[A-Z]{3}/.test(z[1]) && !/COURT|INDIA|REPORT|MASTER|REGISTRAR|DELHI/i.test(z[1])) js[z[1].toUpperCase()] = z[1].trim(); f.judges = Object.keys(js).slice(0, 5).map((k) => js[k]);
  const sc = {}; for (const z of all.matchAll(/(?:sections?|u\/s\.?|धारा(?:ओं)?)\s+((?:\d+[A-Z]?(?:-[A-Z])?(?:\s?\([0-9a-zA-Z]+\))*(?:\s*(?:,|\/|and|&|r\/w|व|और|read with)\s*)?){1,8})/gi)) for (const k of z[1].match(/\d+[A-Z]?(?:-[A-Z])?(?:\s?\([0-9a-zA-Z]+\))*/g) || []) { const y = k.replace(/\s/g, ''); sc[y] = (sc[y] || 0) + 1; } f.secs = Object.keys(sc).sort((a, b) => sc[b] - sc[a]).slice(0, 10);
  f.dates = [...new Set((top + ' ' + all.slice(-1500)).match(/\b\d{1,2}[-./]\d{1,2}[-./](?:19|20)\d\d\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December),?\s+(?:19|20)\d\d\b/gi) || [])].slice(0, 4);
  f.warn = /pocso|\brape[ds]?\b|prosecutrix|sexual (assault|offence|harass)|minor (girl|boy|child|victim|daughter|son)|बलात्कार|दुष्कर्म|नाबालिग|नाबालिक|यौन|पॉक्सो/i.test(all); return f;
}
function enRead(raw, rules) {
  const pg = raw.map(enNorm), len = pg.join('').length, long = len > 15000, hits = [];
  rules.forEach((r) => { const re = new RegExp(r.re, 'gi'), ev = []; let n = 0; pg.forEach((x, p) => { let last = -999; for (const m of x.matchAll(re)) { n++; if (ev.length < 3 && m.index - last > 350) { last = m.index; ev.push(Object.assign({ p: p + 1 }, enSnip(x, m.index, m.index + m[0].length))); } } }); if (n >= (long ? Math.max(2, r.n) : r.n)) hits.push({ id: r.id, n, ev, law: r.law }); });
  const W = { exparte: 3, takedown: 3, poa: 3, public: 3, victim: 3, torture: 4, evict: 2, bailcond: 2, arrest: 2, custody: 2, remark: 2, cert: 3, quota: 2, defam: 2, press: 2, police: 2 }; hits.forEach((h) => { h.w = (W[h.id] || 1) * (1 + Math.min(h.n, 9) / 3); }); hits.sort((a, b) => b.w - a.w);
  const lat = (pg.join(' ').match(/[A-Za-z]{2,}/g) || []).length, com = (pg.join(' ').match(/\b(the|of|and|in|to|is|that|court|for|by)\b/gi) || []).length, ind = (pg.join('').match(/[\u0600-\u06ff\u0900-\u0d7f]/g) || []).length;
  const iw = pg.join(' ').match(/(?:^|\s)[\u0900-\u0d7f]+/g) || [], brk = iw.length > 15 && iw.filter((w) => /^\s*\p{M}/u.test(w)).length / iw.length > 0.012;
  return { hits: hits.slice(0, 8), facts: enFacts(pg), len, pages: pg, scan: len < pg.length * 60, odd: lat > 60 && com / lat < 0.05 && ind < lat, broken: brk };
}
if (typeof module !== 'undefined') module.exports = { enRead };
