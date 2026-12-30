// GitHub Issue से आया मामला जाँचकर verified.json में जोड़ता, सुधारता या हटाता है।
import fs from 'node:fs';
export const ENUM = {
  kind: ['press', 'caste'], act: ['add', 'remove'], group: ['v_adani', 'v_other', ''], ttype: ['v_indep', 'v_big', 'v_pol', 'v_cit', 'v_plat', ''], path: ['v_court', 'v_notice', 'v_police', ''],
  exparte: ['yes', 'no', 'unknown', ''], result: ['ongoing', 'restrained', 'lifted', 'settled', 'convicted', 'relief', 'notice', 'dismissed', ''], upper: ['relief', 'norelief', ''],
  ctype: ['violence', 'slur', 'harass', 'untouch', 'quota', 'cert', ''], stage: ['nofir', 'fir', 'charge', 'trial', 'convicted', 'acquitted', 'closed', ''],
};
const MAX = { said: 700, outcome: 400, who: 120, to: 160, court: 140, judge: 160, people: 400, firm: 80, src: 60, state: 40, id: 12, url: 500, url2: 500, order: 500, date: 10 };
const KEYS = new Set([...Object.keys(ENUM), ...Object.keys(MAX), 'ev_order', 'ev_sides', 'ev_status']);
export function parse(body) {
  const o = {};
  for (const l of String(body || '').split(/\r?\n/)) { const m = l.match(/^\s*([a-z_0-9]+)\s*:\s*(.*)$/); if (m && KEYS.has(m[1]) && !(m[1] in o)) o[m[1]] = m[2].replace(/[\u0000-\u001f<>]/g, ' ').trim(); }
  return o;
}
const web = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch { return ''; } };
export function check(o, today) {
  const e = [];
  for (const k in ENUM) if (o[k] !== undefined && !ENUM[k].includes(o[k])) e.push(`"${k}" का मान सही नहीं है`);
  for (const k in MAX) if ((o[k] || '').length > MAX[k]) e.push(`"${k}" बहुत लंबा है (सीमा ${MAX[k]} अक्षर)`);
  if (o.id && !/^[ABV]\d{1,6}$/.test(o.id)) e.push('मामले का नंबर सही नहीं है');
  if (o.act === 'remove') { if (!o.id) e.push('हटाने के लिए मामले का नंबर चाहिए'); return e; }
  if (!o.kind) e.push('मामले का प्रकार नहीं है');
  const d = new Date((o.date || '') + 'T00:00:00Z');
  if (!/^\d{4}-\d\d-\d\d$/.test(o.date || '') || isNaN(d) || d.toISOString().slice(0, 10) !== o.date || o.date > today || o.date < '1950') e.push('तारीख सही नहीं है');
  for (const k of ['to', 'said', 'outcome']) if (!o[k]) e.push(`"${k}" ख़ाली है`);
  if (o.kind === 'press') for (const k of ['who', 'group', 'ttype', 'path']) if (!o[k]) e.push(`"${k}" ख़ाली है`);
  if (o.kind === 'caste') for (const k of ['ctype', 'stage', 'state']) if (!o[k]) e.push(`"${k}" ख़ाली है`);
  if (!web(o.url)) e.push('स्रोत का लिंक सही नहीं है');
  if (o.url2 && !web(o.url2)) e.push('दूसरे स्रोत का लिंक सही नहीं है');
  if (o.order && !web(o.order)) e.push('आदेश का लिंक सही नहीं है');
  if (o.ev_order !== 'yes' && !(web(o.url2) && web(o.url) && new URL(o.url2).hostname.replace(/^www\./, '') !== new URL(o.url).hostname.replace(/^www\./, ''))) e.push('मूल आदेश/नोटिस की प्रति, या दो अलग संस्थानों के स्रोत ज़रूरी हैं');
  return e;
}
export function apply(list, o, meta) {
  if (o.act === 'remove') return /^V/.test(o.id) ? list.filter((r) => r.id !== o.id) : [...list.filter((r) => r.id !== o.id), { id: o.id, removed: true, on: meta.on, by: meta.by, n: meta.n }];
  const r = { id: o.id || 'V' + meta.n };
  for (const k of KEYS) if (!['id', 'act'].includes(k) && o[k]) r[k] = o[k];
  r.url = web(o.url); if (o.url2) r.url2 = web(o.url2); if (o.order) r.order = web(o.order); r.src = o.src || new URL(r.url).hostname.replace(/^www\./, '');
  Object.assign(r, { on: meta.on, by: meta.by, n: meta.n });
  return [...list.filter((x) => x.id !== r.id), r];
}
if (process.argv[2] === 'run') {
  const [, , , file, note] = process.argv, ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')), i = ev.issue, owner = ev.repository.owner.login;
  const okd = (ev.action === 'opened' && i.user.login === owner) || (ev.action === 'labeled' && ev.label.name === 'approved' && ev.sender.login === owner);
  const today = new Date(Date.now() + 198e5).toISOString().slice(0, 10), o = parse(i.body), errs = check(o, today), say = (s, state) => { fs.writeFileSync(note, s); fs.appendFileSync(process.env.GITHUB_OUTPUT, `state=${state}\n`); };
  if (errs.length) say('यह अभी नहीं जुड़ा:\n\n' + errs.map((x) => '- ' + x).join('\n') + '\n\nडैशबोर्ड के फ़ॉर्म में सुधारकर दोबारा भेजें।', 'bad');
  else if (!okd) say('सुझाव मिल गया, शुक्रिया। जाँच के बाद ही यह डैशबोर्ड में जुड़ेगा।\n\n(मालिक के लिए: मंज़ूरी देने को दाईं ओर **Labels** में `approved` चुनें।)', 'wait');
  else {
    let list = []; try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* पहली बार */ }
    fs.writeFileSync(file, JSON.stringify(apply(list, o, { n: i.number, by: ev.sender.login, on: today }), null, 1));
    const id = o.id || 'V' + i.number;
    say(o.act === 'remove' ? `मामला ${id} हटा दिया गया।` : `मामला ${id} जुड़ गया। कुछ मिनट में यहाँ दिखेगा: https://${owner}.github.io/${ev.repository.name}/#/case/${id}`, 'done');
  }
}
