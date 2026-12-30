// ताज़ी ख़बरें जुटाता है। सिर्फ़ शीर्षक, लिंक और तारीख रखता है, पूरा लेख नहीं।
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('watch.json', import.meta.url)));
const OUT = process.argv[2] || 'live';
fs.mkdirSync(OUT, { recursive: true });
const now = new Date(), DAY = 864e5, KEEP = 60 * DAY, CAP = 400;
const old = (() => { try { return JSON.parse(fs.readFileSync(OUT + '/feed.json', 'utf8')); } catch { return { items: [] }; } })();
const re = (s) => new RegExp(s, 'iu');
const T = {
  defam: re('defam|gag order|मानहानि|takedown|take down|SLAPP\\b|legal notice|कानूनी नोटिस|क़ानूनी नोटिस'),
  press: re('(journalist|reporter|editor|press freedom|news portal|youtuber|पत्रकार|संपादक).*(arrest|fir\\b|booked|summon|bail|court|police|notice|attack|jail|गिरफ़?्तार|एफ़?आईआर|कोर्ट|पुलिस|ज़?मानत|हमला|नोटिस)|(arrest|fir\\b|booked|summon|bail|court|police|notice|attack|jail|गिरफ़?्तार|एफ़?आईआर|कोर्ट|पुलिस|ज़?मानत|हमला|नोटिस).*(journalist|reporter|press freedom|news portal|youtuber|पत्रकार|संपादक)'),
  caste: re('\\bdalit|caste|sc/st|sc-st|scheduled caste|atrocities act|untouchab|manual scaveng|दलित|जातिगत|जातिसूचक|जातीय|छुआछूत|अनुसूचित जाति|एससी[-/ ]?एसटी|बहुजन'),
  quota: re('\\breservation (in|for|quota|policy|benefit)|\\bquota\\b|creamy layer|sub-classification|caste certificate|आरक्षण|जाति प्रमाण|क्रीमी लेयर'),
};
const SC = re('supreme court|सुप्रीम कोर्ट|सर्वोच्च न्यायालय'), HC = re('high court|हाई ?कोर्ट|उच्च न्यायालय');
const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const clean = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, e) => ent[e] ?? m).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(25000), redirect: 'follow', headers: { 'user-agent': 'AdalatPatternDesk/2 (+https://github.com/racxyz/adalat-pattern-desk)', accept: 'application/rss+xml, application/xml, application/json, */*' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
const tag = (b, t) => { const m = b.match(new RegExp('<' + t + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + t + '>', 'i')); return m ? clean(m[1]) : ''; };
function parse(xml, src) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => ({ title: tag(b, 'title'), url: tag(b, 'link') || clean((b.match(/<link[^>]*href="([^"]+)"/i) || [])[1]), date: tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'), x: (tag(b, 'description') || tag(b, 'summary')).slice(0, 400), src }));
}
const status = [], found = [];
await Promise.all(W.rss.map(async ([src, url]) => {
  try { const x = parse(await get(url), src); found.push(...x); status.push({ src, url, ok: x.length > 0, n: x.length }); }
  catch (e) { status.push({ src, url, ok: false, err: String(e.message).slice(0, 80) }); }
}));
for (const q of W.gdelt) {
  const url = 'https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&format=json&maxrecords=100&timespan=3d&sort=datedesc&query=' + encodeURIComponent(q);
  try {
    let body; for (let n = 0; ; n++) { try { body = await get(url); break; } catch (e) { if (n > 0 || !/429/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 20000)); } }
    const a = (JSON.parse(body).articles) || [];
    found.push(...a.map((x) => ({ title: clean(x.title).replace(/ ([,.:;?!)])/g, '$1'), url: x.url, src: x.domain, date: x.seendate.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/, '$1-$2-$3T$4:$5:$6Z') })));
    status.push({ src: 'GDELT', q, ok: true, n: a.length });
  } catch (e) { status.push({ src: 'GDELT', q, ok: false, err: String(e.message).slice(0, 80) }); }
  await new Promise((r) => setTimeout(r, 6500));
}
const items = [];
for (const x of found) {
  if (!x.title || !/^https?:\/\//.test(x.url)) continue;
  const d = new Date(x.date); if (isNaN(d) || d > +now + DAY || now - d > KEEP) continue;
  const topics = Object.keys(T).filter((k) => T[k].test(x.title) || ((k === 'defam' || k === 'caste') && T[k].test(x.x || '')));
  if (!topics.length) continue;
  items.push({ t: x.title.slice(0, 240), u: x.url, s: x.src, d: d.toISOString(), k: topics, c: W.companies.filter((c) => re(c.news).test(x.title)).map((c) => c.id), l: SC.test(x.title) ? 'SC' : HC.test(x.title) ? 'HC' : '', f: now.toISOString() });
}
const key = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().slice(0, 90);
const seen = new Set(), all = [];
for (const i of [...old.items, ...items]) { const a = key(i.t), b = i.u.split(/[?#]/)[0]; if (seen.has(a) || seen.has(b)) continue; seen.add(a); seen.add(b); if (now - new Date(i.d) < KEEP) all.push(i); }
all.sort((a, b) => (a.d < b.d ? 1 : -1));
const out = all.slice(0, CAP), fresh = out.filter((i) => i.f === now.toISOString()).length;
fs.writeFileSync(OUT + '/feed.json', JSON.stringify({ checked: now.toISOString(), changed: fresh || !old.changed ? now.toISOString() : old.changed, fresh, status, items: out }));
console.log('कुल', out.length, 'नई', fresh); console.table(status.map(({ src, ok, n, err }) => ({ src, ok, n, err })));
