// ताज़ा अदालती आदेश। सुप्रीम कोर्ट: sci.gov.in की खुली सूची (आधिकारिक PDF)। हाई कोर्ट: Indian Kanoon की सार्वजनिक RSS।
// eCourts की खोज कैप्चा माँगती है, इसलिए उसे यहाँ नहीं छुआ जाता।
import fs from 'node:fs';
const DAY = 864e5, UA = 'AdalatPatternDesk/3 (+https://github.com/racxyz/adalat-pattern-desk)';
const W = JSON.parse(fs.readFileSync(new URL('watch.json', import.meta.url)));
export const IK = { allahabad: 'ALL', amravati: 'AP', bombay: 'BOM', chattisgarh: 'CG', kolkata: 'CAL', kolkata_app: 'CAL', delhi: 'DEL', delhiorders: 'DEL', gauhati: 'GAU', gujarat: 'GUJ', himachal_pradesh: 'HP', jammu: 'JK', srinagar: 'JK', jharkhand: 'JH', karnataka: 'KAR', kerala: 'KER', madhyapradesh: 'MP', chennai: 'MAD', manipur: 'MAN', meghalaya: 'MEG', orissa: 'ORI', patna: 'PAT', patna_orders: 'PAT', punjab: 'PH', jaipur: 'RAJ', jodhpur: 'RAJ', sikkim: 'SIK', tripura: 'TRI', telangana: 'TS', uttaranchal: 'UK' };
const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const clean = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, e) => ent[e] ?? m).replace(/\s+/g, ' ').trim();
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const iso = (d, m, y) => { const k = MON[String(m).slice(0, 3).toLowerCase()]; return k ? `${y}-${String(k).padStart(2, '0')}-${String(d).padStart(2, '0')}` : ''; };
const tags = (t) => { const u = t.toUpperCase(), c = W.companies.filter((x) => new RegExp(x.party).test(u)).map((x) => x.id), k = []; if (/CASTE|SCHEDULED TRIBE|SCRUTINY COMMITTEE|\bSC\s*[/&]\s*ST\b|DALIT|AMBEDKAR|SAFAI KARAMCHARI|SAFAI KARMCHARI/.test(u)) k.push('caste'); if (/BACKWARD CLASS|RESERVATION/.test(u)) k.push('quota'); if (/PRESS\b|NEWS\b|MEDIA\b|JOURNALIST|TELEVISION|BROADCAST/.test(u)) k.push('press'); return { c, k }; };
const hideName = (t) => /\bMINOR\b|VICTIM|PROSECUTRIX|\bX{1,4}\b\s+(VS|V\.)|JUVENILE|CHILD IN CONFLICT/i.test(t);
export function parseSC(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']*view-pdf[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const u = clean(m[1]), x = clean(m[2]).replace(/^(Judgments|Orders)\s*:\s*/i, ''), q = u.match(/diary_no=(\d+)/), od = u.match(/order_date=(\d{4}-\d\d-\d\d)/), ty = u.match(/type=(\w)/);
    if (!q || !od || !/^https:\/\/www\.sci\.gov\.in\//.test(u)) continue;
    const s = x.match(/^(.*?)\s+-\s+(.*?)\s+-\s+Diary Number/i), up = x.match(/Uploaded On\s+(\d\d)-(\d\d)-(\d{4})\s+(\d\d:\d\d)/i);
    out.push({ h: 'SC', t: (s ? s[1] : x.split(' - ')[0]).slice(0, 170), no: s ? s[2].slice(0, 80) : '', d: od[1], up: up ? `${up[3]}-${up[2]}-${up[1]}T${up[4]}:00+05:30` : '', y: ty && ty[1] === 'j' ? 'j' : 'o', u, o: 1 });
  }
  return out;
}
export function parseIK(xml, h) {
  return [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)].map((m) => {
    const g = (t) => clean((m[1].match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>', 'i')) || [])[1]), t = g('title'), p = new Date(g('pubDate')), dd = t.match(/\s+on\s+(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})\s*$/);
    return { h, t: t.replace(/\s+on\s+\d{1,2}\s+[A-Za-z]+,?\s+\d{4}\s*$/, '').slice(0, 170), no: '', d: dd ? iso(dd[1], dd[2], dd[3]) : isNaN(p) ? '' : p.toISOString().slice(0, 10), up: isNaN(p) ? '' : p.toISOString(), y: 'o', u: g('link') };
  }).filter((i) => i.t && i.d && /^https?:\/\/(www\.)?indiankanoon\.org\//.test(i.u)).map((i) => ({ ...i, u: i.u.replace(/^http:/, 'https:') }));
}
export function fold(old, got, now) {
  const seen = new Set(), all = [], t = now.toISOString(), n = {};
  for (const i of [...old, ...got]) {
    const k = i.h === 'SC' ? i.u.replace(/&from=.*/, '') : i.u; if (seen.has(k) || hideName(i.t)) continue; seen.add(k);
    if (now - new Date(i.d) > (i.h === 'SC' ? 60 : 21) * DAY) continue; all.push({ ...i, ...tags(i.t), f: i.f || t });
  }
  all.sort((a, b) => ((b.up || b.d) > (a.up || a.d) ? 1 : -1));
  return all.filter((i) => { n[i.h] = (n[i.h] || 0) + 1; return i.c.length || i.k.length || n[i.h] <= (i.h === 'SC' ? 220 : 70); });
}
const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': UA } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
if (process.argv[2]) {
  const F = process.argv[2] + '/orders.json', now = new Date(); let old = {}; try { old = JSON.parse(fs.readFileSync(F, 'utf8')); } catch { /* पहली बार */ }
  const src = old.src || {}, got = [], ok = (h, n) => { src[h] = { at: now.toISOString(), n, ok: true }; }, bad = (h, e) => { src[h] = { ...(src[h] || {}), ok: false, err: String(e.message || e).slice(0, 80) }; };
  for (const u of ['https://www.sci.gov.in/latest-orders/', 'https://www.sci.gov.in/']) try { const x = parseSC(await get(u)); if (!x.length) throw new Error('सूची ख़ाली'); got.push(...x); ok('SC', x.length); } catch (e) { if (!got.length) bad('SC', e); }
  if (!old.ik || now - new Date(old.ik) > 50 * 6e4 || process.env.FORCE) {
    const per = {}; for (const [f, h] of Object.entries(IK)) { try { const x = parseIK(await get(`https://indiankanoon.org/feeds/latest/${f}/`), h); got.push(...x); per[h] = (per[h] || 0) + x.length; ok(h, per[h]); } catch (e) { if (per[h] === undefined) bad(h, e); } await new Promise((r) => setTimeout(r, 1500)); }
    old.ik = now.toISOString();
  }
  const items = fold(old.items || [], got, now), fresh = items.filter((i) => i.f === now.toISOString()).length;
  fs.writeFileSync(F, JSON.stringify({ checked: now.toISOString(), ik: old.ik, fresh, src, items })); console.log('आदेश', items.length, 'नए', fresh, Object.entries(src).filter(([, v]) => !v.ok).map(([k, v]) => k + ':' + v.err).join(' '));
}
