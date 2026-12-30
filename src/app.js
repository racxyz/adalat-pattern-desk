/* अदालत पैटर्न डेस्क. परिकल्पना और निर्माण: राजन चौधरी */
const REPO = 'racxyz/adalat-pattern-desk', LIVE = 'https://raw.githubusercontent.com/' + REPO + '/live/';
const LANGS = { hi: 'हिन्दी', en: 'English', bn: 'বাংলা', mr: 'मराठी', te: 'తెలుగు', ta: 'தமிழ்', gu: 'ગુજરાતી', ur: 'اردو', kn: 'ಕನ್ನಡ', or: 'ଓଡ଼ିଆ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', as: 'অসমীয়া', ne: 'नेपाली' };
const MACHINE = { mai: 'मैथिली', gom: 'कोंकणी', sa: 'संस्कृतम्', sd: 'سنڌي', doi: 'डोगरी', brx: 'बड़ो', 'mni-Mtei': 'ꯃꯩꯇꯩꯂꯣꯟ', sat: 'ᱥᱟᱱᱛᱟᱲᱤ', ks: 'کٲشُر' };
const ICON = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', cases: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>', explore: '<circle cx="6" cy="7" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M8.3 6.8l7.3-.6M7 9.2l4 6.6M17 8.2l-4 7.6"/>', justice: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>', file: '<path d="M3 6h6l2 2h10v11H3zM12 8v11"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', sun: '<path d="M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const svg = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>';
const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="4" width="34" height="40" rx="4" fill="#17402f"/><path d="M27 4h6v40h-6z" fill="#b3222b"/><path d="M25 18l10-1 1 6-10 2z" fill="#e0525b"/><path d="M29 24l-7 14 4-1 5-12M31 24l6 13-4-1-4-12z" fill="#8f1a21"/><path d="M12 13h10M12 19h8" stroke="#a9c2b1" stroke-width="2.4" stroke-linecap="round"/></svg>';
const KNOT = '<svg class="knot" viewBox="0 0 96 120" aria-hidden="true"><path d="M44 30c-14 16-18 42-28 74l9-3 6 8c6-30 12-52 22-72z" fill="#96191f"/><path d="M52 30c12 18 14 40 26 66l-9-1-4 9C54 82 48 58 43 36z" fill="#b3222b"/><path d="M30 18l34-4 5 20-34 7z" fill="#c62c36"/><path d="M31 25l36-5M33 33l35-6" stroke="#8a151b" stroke-width="1.4" opacity=".55"/></svg>';

/* ---- छोटे औज़ार ---- */
const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safe = (u) => (/^https?:\/\//.test(u || '') ? esc(u) : '#');
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('apd-' + k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('apd-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
let S = {}, HI = {}, EN = {}, lang = 'hi', D = null, feed = store.get('feed', null), courts = null, view = 'home', feedState = 'loading', checking = false;
const F = { g: '', p: '', y: '', s: '', q: '' }, U = { topic: '', more: 12, tab: 'cards', mr: 'g', mc: 'p', node: '', metric: 'r', area: '', rows: 20 };
const lastSeen = store.get('seen', ''), saved = store.get('saved', {}); let notices = store.get('notices', []);
const t = (k, v) => { let s = S[k] || EN[k] || HI[k] || k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
const val = (k) => (k ? t(k) : '');
const hiText = () => lang === 'hi' || lang === 'mr' || lang === 'ne';
const C = (r) => (hiText() ? r.hi : r.en);
const people = (r) => (hiText() ? r.pp : r.ppe);
const L2 = (hi, en) => (hiText() ? hi : en);
const loc = () => (lang === 'ur' ? 'ur-IN' : lang === 'ne' ? 'ne-IN' : lang + '-IN') + '-u-nu-latn';
const fmtC = {};
const df = (o) => { const k = lang + JSON.stringify(o); if (!fmtC[k]) { try { fmtC[k] = new Intl.DateTimeFormat(loc(), o); } catch (e) { fmtC[k] = new Intl.DateTimeFormat('en-IN', o); } } return fmtC[k]; };
const when = (iso, full) => { const p = iso.split('-'), d = new Date(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1)); return df(full && p[2] ? { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' } : { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d); };
const stamp = (iso) => df({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const num = (n) => Number(n).toLocaleString('en-IN');
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const byId = (id) => D.cases.find((r) => r.id === id);
const ctitle = (r) => esc(C(r).who) + ' <span class="mut">' + L2('बनाम', 'v.') + '</span> ' + esc(C(r).to);

/* ---- पैटर्न ---- */
const WHY = {
  place: ['अदाणी समूह का मुख्यालय अहमदाबाद में है, और दिल्ली में मीडिया संस्थान ज़्यादा हैं। इसलिए वहाँ केस होना सामान्य भी हो सकता है।', 'The Adani Group is based in Ahmedabad and Delhi has more media houses, so filing there may be ordinary.', 'प्रतिवादी कहाँ रहते हैं, और हर पेशी पर कितना ख़र्च और समय लगा?', 'Where do the defendants live, and what did each hearing cost them in money and time?'],
  repeat: ['वे इन कंपनियों पर लगातार लिखते रहे हैं, इसलिए नाम ज़्यादा आना स्वाभाविक हो सकता है।', 'They have written about these companies for years, so appearing often may be natural.', 'हर मामले में मूल ख़बर ग़लत साबित हुई, या सिर्फ़ मुक़दमा चलता रहा?', 'Was the original report proved wrong in each case, or did the case simply run on?'],
  exparte: ['डीपफ़ेक जैसे मामलों में अदालत तुरंत रोक को ज़रूरी मान सकती है।', 'In matters such as deepfakes a court may see an urgent need.', 'क्या आदेश में सुप्रीम कोर्ट की 2024 की ब्लूमबर्ग कसौटी पर कारण लिखे गए?', 'Does the order give reasons that meet the Supreme Court\'s 2024 Bloomberg test?'],
  off: ['पुराने नोटिस शायद कभी सार्वजनिक नहीं हुए, इसलिए बढ़ोतरी असल से बड़ी दिख सकती है।', 'Older notices may never have become public, so the rise may look larger than it is.', 'नोटिस किस धारा में गया, और क्या कोई FIR या अदालती आदेश था?', 'Under which section was the notice sent, and was there an FIR or a court order?'],
  upper: ['हारने वाले कई लोग अपील ही नहीं करते, इसलिए यह अनुपात सब पर लागू नहीं होता।', 'Many who lose never appeal, so this share does not apply to everyone.', 'रोक लगने और हटने के बीच ख़बर कितने दिन बंद रही?', 'How many days was the report blocked before the restraint was lifted?'],
  settle: ['समझौते की शर्तें सार्वजनिक नहीं हैं। ख़बर में सुधार भी एक वजह हो सकती है।', 'The terms are not public. A correction to the report could also be the reason.', 'समझौते के बाद मूल ख़बर बदली, हटी या वैसी ही रही?', 'After the settlement, was the report changed, removed or left as it was?'],
  firm: ['कंपनियाँ आम तौर पर एक ही लॉ फ़र्म रखती हैं और नोटिस की भाषा मानक होती है।', 'Companies usually keep one law firm, and notices use standard wording.', 'क्या और लोगों को भी यही नोटिस मिला और उन्होंने चुपचाप पोस्ट हटा दी?', 'Did others get the same notice and quietly delete their posts?'],
};
function patterns(rows) {
  const out = [], add = (id, hit, base, x) => { if (hit.length > 1) out.push({ id, n: hit.length, of: base.length, x, ids: hit.map((r) => r.id) }); };
  const court = rows.filter((r) => r.p === 'v_court'), cnt = {}, pp = {};
  court.forEach((r) => { if (r.s) cnt[r.s] = (cnt[r.s] || 0) + 1; });
  const st = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  if (st) add('place', court.filter((r) => r.s === st), court, val(st));
  rows.forEach((r) => r.pp.forEach((n, i) => { (pp[n] = pp[n] || { en: r.ppe[i], l: [] }).l.push(r); }));
  const top = Object.keys(pp).sort((a, b) => pp[b].l.length - pp[a].l.length)[0];
  if (top) add('repeat', pp[top].l, rows, L2(top, pp[top].en));
  const known = court.filter((r) => r.x === 'yes' || r.x === 'no');
  add('exparte', known.filter((r) => r.x === 'yes'), known);
  const off = rows.filter((r) => r.p !== 'v_court'); add('off', off.filter((r) => r.iso >= '2025-09'), off);
  const up = rows.filter((r) => r.u); add('upper', up.filter((r) => r.u === 'राहत मिली'), up);
  const big = court.filter((r) => r.y === 'v_big'); add('settle', big.filter((r) => r.r === 'समझौता'), big);
  add('firm', rows.filter((r) => r.firm), rows.filter((r) => r.p === 'v_notice'));
  return out;
}
const ptitle = (p) => t('p_' + p.id, { x: p.x });
const filtered = () => { const q = F.q.toLowerCase(); return D.cases.filter((r) => (!F.g || r.g === F.g) && (!F.p || r.p === F.p) && (!F.y || r.y === F.y) && (!F.s || r.s === F.s) && (!q || r._q.indexOf(q) > -1)).sort((a, b) => (a.iso < b.iso ? 1 : -1)); };

/* ---- टुकड़े ---- */
const TOP = [['', 'all'], ['defam', 't_defam'], ['press', 't_press'], ['caste', 't_caste'], ['quota', 't_quota'], ['SC', 't_sc'], ['HC', 't_hc']];
const freshN = () => (feed && lastSeen ? feed.items.filter((i) => i.f > lastSeen).length : 0);
const news = (i) => `<a class="row nw" href="${safe(i.u)}" target="_blank" rel="noopener"><h3 dir="auto">${esc(i.t)}</h3>${lastSeen && i.f > lastSeen ? `<span class="new sm">${esc(t('newn', { n: '' }).trim())}</span>` : '<span></span>'}<span class="meta"><span dir="auto">${esc(i.s)}</span><span>${esc(stamp(i.d))}</span>${i.k.map((k) => `<span>${esc(t('t_' + k))}</span>`).join('')}</span></a>`;
const caseRow = (r) => `<button class="row cs" data-act="case" data-id="${r.id}"><span class="mut sm">${esc(when(r.iso))}</span><span><h3>${ctitle(r)}</h3><span class="mut sm">${esc(C(r).court)}</span></span><span class="w">${esc(C(r).out)}</span></button>`;
const chips = (list, cur, act) => `<div class="chips" role="group">${list.map(([v, k]) => `<button class="chip" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${esc(t(k))}</button>`).join('')}</div>`;
const select = (id, label, opts, cur) => `<label>${esc(label)}<select class="sel" data-set="${id}">${opts.map(([v, n]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const uniq = (k) => [...new Set(D.cases.map((r) => r[k]))].filter(Boolean);
const idea = (p) => `<button class="idea" data-act="idea" data-id="${p.id}"><span class="f"><bdi dir="ltr">${p.n} <small>/ ${p.of}</small></bdi></span><h3>${esc(ptitle(p))}</h3><span class="meter" aria-hidden="true"><i style="width:${Math.round((p.n / p.of) * 100)}%"></i></span></button>`;

/* ---- पन्ने ---- */
const V = {
  home() {
    const ps = patterns(D.cases), a = ps[0], b = ps[1], fr = freshN();
    let items = feed ? feed.items : [];
    if (U.topic) items = items.filter((i) => i.k.indexOf(U.topic) > -1 || i.l === U.topic);
    return `<section class="cover">${KNOT}<div class="in"><h1>${esc(ptitle(a))}</h1><div class="big"><div><b><bdi dir="ltr">${a.n} / ${a.of}</bdi></b><span>${esc(t('v_court'))}</span></div><div><b>${D.cases.length}</b><span>${esc(t('cases'))}</span></div><div><b>${b.n}</b><span>${esc(b.x)}</span></div></div><p class="note sm">${esc(t('sample'))}</p><div class="acts" style="margin-top:20px"><button class="btn" data-act="idea" data-id="${a.id}">${esc(t('proof'))}</button><button class="btn" data-act="go" data-v="explore">${esc(t('explore'))}</button></div></div></section>
<section class="sec"><div class="head"><h2>${esc(t('ideas'))}</h2></div><div class="ideas">${ps.slice(1).map(idea).join('')}</div></section>
<section class="sec" id="news"><div class="head"><h2>${esc(t('news'))}</h2><span class="mut sm" aria-live="polite">${feed ? esc(t('checked', { t: stamp(feed.checked) })) : ''}${fr ? ' <span class="new">' + esc(t('newn', { n: fr })) + '</span>' : ''} <button class="btn" data-act="refresh"${checking ? ' disabled' : ''}>${esc(t(checking ? 'loading' : 'refresh'))}</button></span><p class="mut sm mea">${esc(t('unver'))}</p></div>${chips(TOP, U.topic, 'topic')}<div class="list">${items.length ? items.slice(0, U.more).map(news).join('') : `<p class="empty">${esc(t(!feed ? (feedState === 'loading' ? 'loading' : 'failed') : U.topic ? 'none' : 'nonew'))}</p>`}</div>${items.length > U.more ? `<p style="margin-top:12px"><button class="btn" data-act="more">${esc(t('more'))}</button></p>` : ''}</section>
${courtWatch()}${about()}`;
  },
  cases() {
    const rows = filtered(), any = F.g || F.p || F.y || F.s || F.q;
    return `<h1>${esc(t('cases'))}</h1><p class="mut sm mea" style="margin:6px 0 18px">${esc(t('sample'))}</p>
<input class="find-in" id="q" type="search" value="${esc(F.q)}" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" autocomplete="off"><div style="height:12px"></div>
<div class="fl">${select('F.g', t('who'), [['', t('all')]].concat(uniq('g').map((k) => [k, val(k)])), F.g)}${select('F.p', t('route'), [['', t('all')]].concat(uniq('p').map((k) => [k, val(k)])), F.p)}${select('F.y', t('whom'), [['', t('all')]].concat(uniq('y').map((k) => [k, val(k)])), F.y)}${select('F.s', t('state'), [['', t('all')]].concat(uniq('s').map((k) => [k, val(k)])), F.s)}</div>
<div id="rows">${caseList(rows)}</div><div class="acts" style="margin-top:16px">${any ? `<button class="btn" data-act="clear">${esc(t('clear'))}</button>` : ''}<button class="btn" data-act="csv">${esc(t('export'))}</button></div>`;
  },
  explore() {
    const tabs = [['cards', 'explore'], ['matrix', 'matrix'], ['web', 'web'], ['time', 'time']];
    return `<h1>${esc(t('explore'))}</h1><div class="sub" role="tablist">${tabs.map(([v, k]) => `<button role="tab" data-act="tab" data-v="${v}" aria-selected="${v === U.tab}">${esc(t(k))}</button>`).join('')}</div>${X[U.tab]()}`;
  },
  justice() {
    const y = D.years, a = y[0], b = y[y.length - 1], pc = (m, n) => Math.round((n / m - 1) * 100) + '%';
    const bar = (f, cls) => { const m = Math.max(...y.map((r) => r[f])); return `<div class="bars yr ${cls}">${y.map((r) => `<div class="${f === 'p' && r.a ? 'e' : ''}"><span>${r.y}</span><u><i style="width:${(r[f] / m) * 100}%"></i></u><em>${f === 'p' && r.a ? '≈ ' : ''}${num(r[f])}</em></div>`).join('')}</div>`; };
    const st = D.states.slice().sort((p, q) => q[U.metric] - p[U.metric]).slice(0, 12), mx = st[0][U.metric];
    const sc = D.sc.filter((r) => !U.area || r.a === U.area).sort((p, q) => (p.iso < q.iso ? 1 : -1));
    return `<h1>${esc(t('justice'))}</h1><p class="mea" style="margin-top:10px">${esc(t('jlead', { a: pc(a.p, b.p), b: pc(a.c, b.c), c: Math.round(b.p / b.c), d: Math.round(a.p / a.c) }))}</p>
<div class="two" style="margin-top:30px"><div><h3 style="margin-bottom:12px">${esc(t('pend'))}</h3>${bar('p', 'r')}</div><div><h3 style="margin-bottom:12px">${esc(t('conv'))}</h3>${bar('c', '')}</div></div>
<p class="mut sm" style="margin-top:14px">${L2('SC/ST एक्ट, अनुसूचित जातियों के मामले।', 'SC/ST Act, cases of Scheduled Castes.')} ≈ ${esc(t('est'))}. <a href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2291974&reg=48&lang=2" target="_blank" rel="noopener">PIB / NCRB</a></p>
<section class="sec"><div class="head"><h2>${esc(t('states_h'))}</h2></div><div class="fl"><select class="sel" data-set="U.metric" aria-label="${esc(t('states_h'))}"><option value="r"${U.metric === 'r' ? ' selected' : ''}>${esc(t('rate'))}</option><option value="n"${U.metric === 'n' ? ' selected' : ''}>${esc(t('count'))}</option></select></div><div class="bars">${st.map((r) => `<div><span>${esc(L2(r.hi, r.en))}</span><u><i style="width:${(r[U.metric] / mx) * 100}%"></i></u><em>${num(r[U.metric])}</em></div>`).join('')}</div><p class="mut sm" style="margin-top:12px">2023. <a href="https://www.ncdhr.org.in/wp-content/uploads/2026/02/Five-Years-of-Caste-Based-Atrocity-Feb-9-2026-for-web.pdf" target="_blank" rel="noopener">NCRB / NCDHR</a></p></section>
<section class="sec"><div class="head"><h2>${esc(t('sc_h'))}</h2></div>${chips([['', 'all'], ['t_caste', 't_caste'], ['t_quota', 't_quota'], ['t_defam', 't_defam']], U.area, 'area')}<div class="list">${sc.map((r) => { const c = L2(r.hi, r.en); return `<button class="row cs" data-act="sc" data-id="${r.id}"><span class="mut sm">${esc(when(r.iso))}</span><span><h3>${esc(c.c)}</h3><span class="mut sm">${esc(c.e)}</span></span><span class="w">${esc(c.h)}</span></button>`; }).join('')}</div></section>`;
  },
  file() {
    const ids = Object.keys(saved).filter(byId);
    return `<h1>${esc(t('file'))}</h1><p class="mut sm" style="margin:6px 0 18px">${esc(t('private'))}</p>${ids.length ? `<div class="list">${ids.map((i) => caseRow(byId(i))).join('')}</div><div class="acts" style="margin-top:14px"><button class="btn p" data-act="pack">${esc(t('copy'))}</button><button class="btn" data-act="csv" data-v="saved">${esc(t('export'))}</button><button class="btn" data-act="print">${esc(t('print'))}</button></div>` : `<p class="card empty">${esc(t('empty_file'))}</p>`}
<section class="sec"><div class="head"><h2>${esc(t('notice_h'))}</h2></div><form class="card form" id="nf"><label class="fld">${esc(t('got'))}<input name="who" required></label><label class="fld">${esc(t('sent'))}<input name="from"></label><label class="fld">${esc(t('date'))}<input name="day" type="date"></label><label class="fld w">${esc(t('wrote'))}<textarea name="said" rows="3"></textarea></label><div class="w"><button class="btn p">${esc(t('add'))}</button></div></form>
${notices.length ? `<div class="list" style="margin-top:14px">${notices.map((n, i) => `<div class="row"><h3>${esc(n.who)}</h3><span class="meta"><span>${esc(n.from)}</span><span>${n.day ? esc(when(n.day, 1)) : ''}</span></span><p>${esc(n.said)}</p><span><button class="btn" data-act="ndel" data-i="${i}">${esc(t('delete'))}</button></span></div>`).join('')}</div>` : ''}</section>
<section class="sec"><button class="btn" data-act="rti">${esc(t('rti'))}</button></section>`;
  },
};
const caseList = (rows) => (rows.length ? `<div class="list">${rows.map(caseRow).join('')}</div>` : `<p class="card empty">${esc(t('none'))}</p>`);
const CN = { adani: ['अदाणी', 'Adani'], ambani: ['रिलायंस', 'Reliance'], vedanta: ['वेदांता', 'Vedanta'], patanjali: ['पतंजलि', 'Patanjali'], indiabulls: ['इंडियाबुल्स', 'Indiabulls'], zee: ['ज़ी', 'Zee'] };
const HCN = { '27~1': 'Bombay', '9~13': 'Allahabad', '3~22': 'Punjab & Haryana', '33~10': 'Madras', '10~8': 'Patna', '8~9': 'Rajasthan', '36~29': 'Telangana', '32~4': 'Kerala', '29~3': 'Karnataka', '21~11': 'Orissa', '23~23': 'Madhya Pradesh', '22~18': 'Chhattisgarh', '20~7': 'Jharkhand', '19~16': 'Calcutta', '24~17': 'Gujarat', '7~26': 'Delhi', '28~2': 'Andhra Pradesh', '18~6': 'Gauhati', '2~5': 'Himachal Pradesh', '5~15': 'Uttarakhand', '1~12': 'Jammu & Kashmir', '16~20': 'Tripura', '14~25': 'Manipur', '17~21': 'Meghalaya', '11~24': 'Sikkim' };
function courtWatch() {
  if (!courts || !courts.items.length) return '';
  const g = {}; courts.items.forEach((i) => { (g[i.c] = g[i.c] || []).push(i); });
  const ks = Object.keys(g).sort((a, b) => g[b].length - g[a].length), m = g[ks[0]].length;
  return `<section class="sec"><div class="head"><h2>${esc(t('watch'))}</h2><span class="mut sm">${esc(t('checked', { t: stamp(courts.checked) }))}</span><p class="mut sm mea">${esc(t('watch_d'))}</p></div><div class="bars hc">${ks.map((k) => `<div><span>${esc(CN[k] ? L2(CN[k][0], CN[k][1]) : k)}</span><u><i style="width:${(g[k].length / m) * 100}%"></i></u><button class="btn" data-act="hc" data-v="${k}">${g[k].length} ${esc(t('orders'))}</button></div>`).join('')}</div></section>`;
}
const about = () => `<section class="sec"><div class="card mea"><h3>${esc(t('about'))}</h3><p class="sm mut" style="margin-top:6px">${esc(t('sample'))} ${esc(t('unver'))}</p><p class="sm" style="margin-top:12px">${byline()}</p><p style="margin-top:12px"><a class="btn" href="https://github.com/${REPO}/issues/new?title=${encodeURIComponent(t('report'))}" target="_blank" rel="noopener">${esc(t('report'))}</a></p></div></section>`;
const byline = () => esc(t('byline', { n: '\u0001' })).replace('\u0001', `<a href="https://github.com/racxyz" rel="author noopener" target="_blank">${L2('राजन चौधरी', 'Rajan Chaudhary')}</a>`);

/* ---- पैटर्न के औज़ार ---- */
const DIM = { g: 'who', p: 'route', y: 'whom', s: 'state', x: 'exparte', yr: 'year' };
const dv = (r, k) => (k === 'yr' ? r.iso.slice(0, 4) : r[k]);
const X = {
  cards: () => `<div class="fl">${select('F.g', t('who'), [['', t('all')]].concat(uniq('g').map((k) => [k, val(k)])), F.g)}</div><div class="ideas" style="grid-auto-flow:row;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));overflow:visible;margin-inline:0;padding-inline:0">${patterns(D.cases.filter((r) => !F.g || r.g === F.g)).map(idea).join('') || `<p class="empty">${esc(t('none'))}</p>`}</div>`,
  matrix() {
    const opt = Object.keys(DIM).map((k) => [k, t(DIM[k])]), keys = (k) => [...new Set(D.cases.map((r) => dv(r, k)))].filter(Boolean).sort(k === 'yr' ? undefined : (a, b) => D.cases.filter((r) => dv(r, k) === b).length - D.cases.filter((r) => dv(r, k) === a).length);
    const R = keys(U.mr), K = keys(U.mc), n = (a, b) => D.cases.filter((r) => dv(r, U.mr) === a && dv(r, U.mc) === b).length, nm = (k, v) => (k === 'yr' ? v : val(v));
    let mx = 1; R.forEach((a) => K.forEach((b) => { mx = Math.max(mx, n(a, b)); }));
    return `<p class="mut mea" style="margin-bottom:14px">${esc(t('matrix_d'))}</p><div class="fl">${select('U.mr', t('rows'), opt, U.mr)}${select('U.mc', t('cols'), opt, U.mc)}</div><div class="mx"><table><thead><tr><td></td>${K.map((k) => `<th scope="col">${esc(nm(U.mc, k))}</th>`).join('')}</tr></thead><tbody>${R.map((a) => `<tr><th scope="row">${esc(nm(U.mr, a))}</th>${K.map((b) => { const c = n(a, b), o = c / mx; return c ? `<td><button data-act="cell" data-a="${esc(a)}" data-b="${esc(b)}" style="background:rgba(${dark() ? '88,162,127' : '23,64,47'},${(0.14 + o * 0.86).toFixed(2)});color:${o > 0.45 ? (dark() ? '#0d1511' : '#fff') : 'inherit'}">${c}</button></td>` : '<td><i></i></td>'; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  },
  web() {
    const g = graph(), nb = new Set([U.node]); g.e.forEach((e) => { if (e.a === U.node) nb.add(e.b); if (e.b === U.node) nb.add(e.a); });
    const at = (k) => g.n.find((n) => n.k === k), sel = U.node && at(U.node);
    return `<p class="mut mea">${esc(t('web_d'))}</p><div class="key"><span><i style="background:${dark() ? '#58a27f' : 'var(--green)'}"></i>${esc(t('who'))}</span><span><i style="background:var(--pen)"></i>${esc(t('whom'))}</span><span><i style="background:#b98a2c"></i>${esc(t('state'))}</span></div><div class="web"><svg viewBox="0 0 ${g.w} ${g.h}" role="group" aria-label="${esc(t('web'))}">${g.e.map((e) => { const a = at(e.a), b = at(e.b), on = U.node && (e.a === U.node || e.b === U.node); return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${on ? 'on' : U.node ? 'dim' : ''}"/>`; }).join('')}${g.n.map((n) => `<g data-act="node" data-v="${esc(n.k)}" tabindex="0" role="button" aria-label="${esc(n.t)}" class="${U.node && !nb.has(n.k) ? 'dim' : ''}"><circle r="22" cx="${n.x}" cy="${n.y}" style="fill:transparent;stroke:none"/><circle class="k${n.c}" cx="${n.x}" cy="${n.y}" r="${n.r}"/>${n.d > 1 || (U.node && nb.has(n.k)) || n.c !== 1 ? `<text x="${n.x}" y="${n.y - n.r - 5}">${esc(n.t)}</text>` : ''}</g>`).join('')}</svg></div>${sel ? `<div class="head" style="margin-top:22px"><h2>${esc(sel.t)}</h2><button class="btn" data-act="node" data-v="">${esc(t('clear'))}</button></div>${caseList(D.cases.filter((r) => sel.i.has(r.id)))}` : ''}`;
  },
  time() {
    const y = {}; D.cases.slice().sort((a, b) => (a.iso < b.iso ? 1 : -1)).forEach((r) => { const k = r.iso.slice(0, 4); (y[k] = y[k] || []).push(r); });
    return `<div class="tl">${Object.keys(y).sort().reverse().map((k) => `<div class="y"><b>${k}</b>${y[k].map((r) => `<button data-act="case" data-id="${r.id}"><h3>${ctitle(r)}</h3><span class="mut sm">${esc(C(r).out)}</span></button>`).join('')}</div>`).join('')}</div>`;
  },
};
const gc = {};
function graph() {
  const nar = innerWidth < 700, key = lang + nar; if (gc[key]) return gc[key];
  const w = nar ? 400 : 1000, h = nar ? 640 : 620, N = {}, E = {};
  const node = (k, tx, c, id) => { const n = N[k] || (N[k] = { k, t: (tx.replace(/ ?\(.*/, '').length > 24 ? tx.slice(0, 22) + '…' : tx.replace(/ ?\(.*/, '')), c, d: 0, i: new Set() }); n.i.add(id); n.d = n.i.size; };
  const edge = (a, b) => { E[a + '|' + b] = { a, b }; };
  D.cases.forEach((r) => { const s = r.g === 'v_adani' && r.p !== 'v_police' ? 'G:adani' : r.id === 'A16' ? 'G:adani' : 'G:' + r.en.who.replace(/ \(.*/, ''); node(s, s === 'G:adani' ? t('v_adani') : C(r).who, 0, r.id); if (r.s) { node('S:' + r.s, val(r.s), 2, r.id); edge(s, 'S:' + r.s); } r.pp.forEach((p, i) => { node('P:' + p, L2(p, r.ppe[i]), 1, r.id); edge(s, 'P:' + p); }); });
  const n = Object.keys(N).map((k) => N[k]), e = Object.keys(E).map((k) => E[k]), ix = {};
  n.forEach((o, i) => { const a = i * 2.39996, q = Math.sqrt((i + 1) / n.length); ix[o.k] = o; o.x = w / 2 + Math.cos(a) * q * w * 0.44; o.y = h / 2 + Math.sin(a) * q * h * 0.44; o.r = (nar ? 5 : 7) + Math.min(10, o.d * 1.3); });
  const k = Math.sqrt((w * h) / n.length) * 0.62;
  for (let s = 0; s < 260; s++) {
    const T = (1 - s / 260) * (nar ? 14 : 24) + 0.4;
    n.forEach((o) => { o.vx = (w / 2 - o.x) * 0.03; o.vy = (h / 2 - o.y) * 0.03; });
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const a = n[i], b = n[j], dx = a.x - b.x, dy = (a.y - b.y) * 1.25, d2 = Math.max(16, dx * dx + dy * dy), f = (k * k) / d2; a.vx += dx * f * 0.1; a.vy += dy * f * 0.1; b.vx -= dx * f * 0.1; b.vy -= dy * f * 0.1; }
    e.forEach((l) => { const a = ix[l.a], b = ix[l.b], dx = b.x - a.x, dy = b.y - a.y, f = Math.sqrt(dx * dx + dy * dy) / k * 0.075; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; });
    n.forEach((o) => { const v = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1, m = Math.min(v, T) / v; o.x = Math.max(44, Math.min(w - 44, o.x + o.vx * m)); o.y = Math.max(34, Math.min(h - 18, o.y + o.vy * m)); });
  }
  n.forEach((o) => { o.x = Math.round(o.x); o.y = Math.round(o.y); });
  return (gc[key] = { n, e, w, h });
}

/* ---- खिड़कियाँ ---- */
const dlg = $('#dlg');
let dlgPushed = false, dlgFrom = null;
function open(html, cls, hash) {
  if (!dlg.open) dlgFrom = document.activeElement;
  dlg.className = cls || 'sheet'; dlg.innerHTML = html; dlg.scrollTop = 0;
  if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); document.documentElement.style.overflow = 'hidden'; history.pushState({ d: 1 }, '', hash || location.href); dlgPushed = true; } else if (hash) history.replaceState({ d: 1 }, '', hash);
}
function shut(fromPop) {
  if (!dlg.open) return; if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
  document.documentElement.style.overflow = ''; if (dlgFrom && dlgFrom.focus) dlgFrom.focus({ preventScroll: true });
  if (dlgPushed && !fromPop) { dlgPushed = false; history.back(); } else dlgPushed = false;
}
dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) shut(); });
const dh = (l) => `<div class="dh"><div class="acts">${l || ''}</div><button class="ic" data-act="shut" aria-label="${esc(t('close'))}">${svg('x')}</button></div>`;
const tr = (txt) => (hiText() || lang === 'en' ? '' : `<p style="margin-top:22px"><a class="btn" target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=${lang}&op=translate&text=${encodeURIComponent(txt)}">${esc(t('trans'))}</a></p>`);
const dl = (a) => `<dl>${a.filter((x) => x[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const src = (r) => `<a href="${safe(r.url)}" target="_blank" rel="noopener">${esc(r.src)}</a>`;
function openCase(id) {
  const r = byId(id); if (!r) return; const c = C(r), k = saved[id];
  const st = r.st.length ? r.st : [{ d: r.iso, hi: c.said, en: c.said }];
  const same = D.cases.filter((o) => o.id !== id && o.pp.some((p) => r.pp.indexOf(p) > -1));
  let gap = ''; if (r.id === 'A08') gap = days('2025-09-06', '2025-09-18') + ' / ' + days('2025-09-06', '2025-09-25'); if (r.id === 'B01') gap = '' + days('2024-03-01', '2024-03-22');
  open(dh(`<button class="btn${k ? ' p' : ''}" data-act="save" data-id="${id}">${esc(t(k ? 'saved' : 'save'))}</button><button class="btn" data-act="share" data-id="${id}">${esc(t('share'))}</button>`) + `<article class="legal"><h2 id="dt">${ctitle(r)}</h2><p>${esc(c.out)}</p>
<div class="blk">${st.map((s) => `<div class="step"><span class="m">${esc(when(s.d, 1))}</span>${esc(L2(s.hi, s.en))}</div>`).join('')}</div>
${dl([[t('said'), r.st.length ? esc(c.said) : ''], [t('where'), esc(c.court)], [t('judge'), esc(c.judge)], [t('whom'), esc(people(r).join(', '))], [t('route'), esc(val(r.p) + ' · ' + c.rt)], [t('exparte'), esc(val(r.x))], [L2('रोक से राहत तक, दिन', 'Days from restraint to relief'), gap], [t('level'), esc(c.ev)], [t('source'), src(r)]])}
${k ? `<div class="blk"><label class="fld">${esc(t('note'))}<textarea rows="3" data-note="${id}">${esc(k.note || '')}</textarea></label></div>` : ''}
${tr([c.who + ' v. ' + c.to, c.said, c.out].join('\n\n'))}
${same.length ? `<div class="blk"><h3>${esc(t('web'))}</h3><div class="list" style="margin-top:8px">${same.map((o) => `<button class="row" data-act="case" data-id="${o.id}"><h3>${ctitle(o)}</h3><span class="mut sm">${esc(when(o.iso))}</span></button>`).join('')}</div></div>` : ''}
<div class="blk"><a class="btn" target="_blank" rel="noopener" href="https://github.com/${REPO}/issues/new?title=${encodeURIComponent(t('report') + ': ' + id)}">${esc(t('report'))}</a></div></article>`, 'sheet', '#/case/' + id);
}
function openSC(id) {
  const r = D.sc.find((x) => x.id === id); if (!r) return; const c = L2(r.hi, r.en);
  open(dh() + `<article class="legal"><h2>${esc(c.c)}</h2><div class="blk"><div class="step"><span class="m">${esc(when(r.iso, 1))}</span>${esc(c.h)}</div></div>${dl([[t('effect'), esc(c.e)], [t('bench'), esc(c.b)], [t('ask'), esc(c.q)], [t('source'), src(r)]])}${tr(c.c + '\n\n' + c.h + '\n\n' + c.q)}</article>`);
}
const ideaText = (p) => { const w = WHY[p.id]; return [ptitle(p) + ' (' + p.n + '/' + p.of + ')', '', t('ask') + ': ' + L2(w[2], w[3]), t('why_else') + ': ' + L2(w[0], w[1]), '', t('proof') + ':'].concat(p.ids.map((i) => { const r = byId(i), c = C(r); return '- ' + when(r.iso) + ': ' + c.who + ' / ' + c.to + '. ' + c.out + ' (' + r.src + ' ' + r.url + ')'; }), ['', t('before') + ':', '- ' + t('ck1'), '- ' + t('ck2'), '- ' + t('ck3'), '', t('sample')]).join('\n'); };
let curIdea = null;
function openIdea(id) {
  const p = patterns(view === 'explore' ? D.cases.filter((r) => !F.g || r.g === F.g) : D.cases).find((x) => x.id === id); if (!p) return; curIdea = p; const w = WHY[id];
  open(dh(`<button class="btn p" data-act="cpidea">${esc(t('copy'))}</button><button class="btn" data-act="shidea">${esc(t('share'))}</button>`) + `<article class="legal"><h2>${esc(ptitle(p))}</h2><div class="step"><span class="m" style="font:400 28px/1 var(--d);color:var(--tape)">${p.n}/${p.of}</span>${esc(L2(w[2], w[3]))}</div>${p.of < 5 ? `<p class="new sm">${esc(t('few'))}</p>` : ''}${dl([[t('why_else'), esc(L2(w[0], w[1]))]])}
<div class="blk"><h3>${esc(t('proof'))}</h3><div class="list" style="margin-top:8px">${p.ids.map((i) => { const r = byId(i); return `<button class="row" data-act="case" data-id="${i}"><h3>${ctitle(r)}</h3><span class="mut sm">${esc(when(r.iso))} · ${esc(C(r).out)}</span></button>`; }).join('')}</div></div>
<div class="blk"><h3>${esc(t('before'))}</h3><ul class="ck"><li>${esc(t('ck1'))}</li><li>${esc(t('ck2'))}</li><li>${esc(t('ck3'))}</li></ul></div>${tr(L2(w[2], w[3]) + '\n\n' + L2(w[0], w[1]))}</article>`);
}
function openHC(k) {
  const it = courts.items.filter((i) => i.c === k);
  open(dh() + `<div style="padding:20px"><h2>${esc(L2(CN[k][0], CN[k][1]))}</h2><p class="mut sm" style="margin:6px 0 16px">${esc(t('watch_d'))}</p><div class="list">${it.map((i) => `<div class="row"><h3>${esc((HCN[i.k] || i.k) + ' High Court')}</h3><span class="meta"><span>${esc(when(i.d, 1))}</span><span>${esc(i.j)}</span></span><span class="sm">CNR ${esc(i.n)}</span></div>`).join('')}</div><p style="margin-top:14px"><a class="btn" href="https://hcservices.ecourts.gov.in/" target="_blank" rel="noopener">eCourts</a></p></div>`);
}
function openLang() {
  const base = 'https://racxyz-github-io.translate.goog/adalat-pattern-desk/?_x_tr_sl=hi&_x_tr_hl=hi&_x_tr_tl=';
  open(dh() + `<div class="lg" translate="no">${Object.keys(LANGS).map((k) => `<button lang="${k}" data-act="lang" data-v="${k}" aria-pressed="${k === lang}">${LANGS[k]}</button>`).join('')}</div><p class="mut sm" style="padding:4px 16px 0">${esc(t('morelang'))}</p><div class="lg" translate="no">${Object.keys(MACHINE).map((k) => `<a href="${k === 'ks' ? 'https://www.translatetheweb.com/?from=hi&to=ks&a=' + encodeURIComponent('https://racxyz.github.io/adalat-pattern-desk/') : base + k}" target="_blank" rel="noopener">${esc(MACHINE[k])}</a>`).join('')}</div>`, 'mid');
}
function openSearch() {
  open(dh(`<b style="font-weight:600">${esc(t('search'))}</b>`) + `<div style="padding:14px 16px 20px"><input class="find-in" id="gq" type="search" autocomplete="off" aria-label="${esc(t('search'))}"><div id="gr" style="margin-top:14px"></div></div>`, 'mid'); $('#gq').focus();
}
function globalSearch(q) {
  q = q.trim().toLowerCase(); const box = $('#gr'); if (!box) return; if (q.length < 2) { box.innerHTML = ''; return; }
  const a = D.cases.filter((r) => r._q.indexOf(q) > -1).slice(0, 8), b = D.sc.filter((r) => r._q.indexOf(q) > -1).slice(0, 5), c = (feed ? feed.items : []).filter((i) => (i.t + ' ' + i.s).toLowerCase().indexOf(q) > -1).slice(0, 8);
  const sec = (h, l) => (l.length ? `<h3 style="margin:14px 0 6px">${esc(h)}</h3><div class="list">${l.join('')}</div>` : '');
  box.innerHTML = sec(t('cases'), a.map((r) => `<button class="row" data-act="case" data-id="${r.id}"><h3>${ctitle(r)}</h3><span class="mut sm">${esc(when(r.iso))} · ${esc(C(r).court)}</span></button>`)) + sec(t('t_sc'), b.map((r) => `<button class="row" data-act="sc" data-id="${r.id}"><h3>${esc(L2(r.hi, r.en).c)}</h3><span class="mut sm">${esc(L2(r.hi, r.en).h)}</span></button>`)) + sec(t('news'), c.map(news)) || `<p class="empty">${esc(t('none'))}</p>`;
}
function openRTI() {
  const hi = `सेवा में,\nजन सूचना अधिकारी,\n[विभाग या कार्यालय का नाम]\n\nविषय: सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के तहत आवेदन\n\nकृपया 1 जनवरी 2025 से अब तक की यह सूचना दें:\n1. IT एक्ट की धारा 79(3)(b) के तहत सोशल मीडिया मंचों को भेजे गए नोटिसों की महीनेवार संख्या।\n2. इनमें से कितने नोटिस किसी कंपनी या उसके प्रतिनिधि की शिकायत पर भेजे गए।\n3. कितने नोटिसों में FIR संख्या या अदालत का आदेश दर्ज था।\n4. इन नोटिसों की प्रतियाँ, जहाँ ज़रूरी हो निजी जानकारी हटाकर।\n\nअगर सूचना किसी और कार्यालय में है, तो धारा 6(3) के तहत आवेदन वहाँ भेज दें।\n\nनाम:\nपता:\nतारीख:`;
  const en = `To\nThe Public Information Officer,\n[Name of department or office]\n\nSubject: Application under section 6(1) of the Right to Information Act, 2005\n\nPlease provide the following for the period from 1 January 2025 to date:\n1. Month-wise number of notices sent to social media platforms under section 79(3)(b) of the IT Act.\n2. How many of these were sent on a complaint by a company or its representative.\n3. How many carried an FIR number or a court order.\n4. Copies of these notices, with private details removed where needed.\n\nIf the information is held by another office, please transfer this application under section 6(3).\n\nName:\nAddress:\nDate:`;
  open(dh(`<button class="btn p" data-act="cprti">${esc(t('copy'))}</button>`) + `<div style="padding:18px"><h2 style="margin-bottom:12px">${esc(t('rti'))}</h2><textarea class="find-in" id="rti" rows="19">${esc(L2(hi, en))}</textarea></div>`);
}

/* ---- काम ---- */
let tt; function toast(m, btn) { const e = $('#toast'); e.innerHTML = '<span>' + esc(m) + '</span>' + (btn ? `<button data-act="reload">${esc(btn)}</button>` : ''); e.hidden = false; clearTimeout(tt); if (!btn) tt = setTimeout(() => { e.hidden = true; }, 2600); }
async function copy(txt) { try { await navigator.clipboard.writeText(txt); } catch (e) { const a = document.createElement('textarea'); a.value = txt; (dlg.open ? dlg : document.body).append(a); a.select(); try { document.execCommand('copy'); } catch (x) { /* */ } a.remove(); } toast(t('copied')); }
async function share(title, text, url) { if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(text + (url ? '\n' + url : '')); }
function csv(rows) { const q = (s) => '"' + String(s == null ? '' : s).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"', head = ['date', 'who', 'whom', 'court', 'judge', 'said', 'outcome', 'source', 'url']; const b = new Blob(['\ufeff' + [head].concat(rows.map((r) => { const c = C(r); return [r.iso, c.who, c.to, c.court, c.judge, c.said, c.out, r.src, r.url]; })).map((l) => l.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'adalat-desk.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const dark = () => document.documentElement.dataset.theme === 'dark';
function shell() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  const n = freshN(), nav = ['home', 'cases', 'explore', 'justice', 'file'];
  $('#rail').innerHTML = `<a class="brand" href="#/home">${LOGO}<span translate="no">${L2('अदालत पैटर्न डेस्क', 'Adalat Pattern Desk')}</span></a>${nav.map((k) => `<button class="nav" data-act="go" data-v="${k}"${k === view ? ' aria-current="page"' : ''}>${svg(k)}<span>${esc(t(k))}</span>${k === 'home' && n ? `<b>${n > 99 ? '99+' : n}</b>` : ''}</button>`).join('')}<p class="by">${byline()}</p>`;
  $('#top').innerHTML = `<a class="mb" href="#/home" aria-label="${L2('अदालत पैटर्न डेस्क', 'Adalat Pattern Desk')}">${LOGO}</a><button class="find" data-act="search">${svg('search')}<span>${esc(t('search'))}</span></button>${deferred ? `<button class="ic" data-act="install">${esc(t('install'))}</button>` : ''}<button class="ic langb" data-act="langs" aria-label="${esc(t('lang'))}" translate="no">${LANGS[lang]}</button><button class="ic" data-act="theme" aria-label="${L2('हल्का या गहरा रंग', 'Light or dark')}">${svg('sun')}</button>`;
  $('#off').hidden = navigator.onLine !== false; $('#off').textContent = t('offline');
}
function paint(keep) { if (!D) return; const y = scrollY; shell(); $('#view').innerHTML = V[view](); if (keep) scrollTo(0, y); }
function go(v, push) { if (!V[v]) v = 'home'; const ch = v !== view; view = v; if (push && ch) history.pushState({}, '', '#/' + v); paint(); if (ch) scrollTo(0, 0); }
const ACT = {
  go: (e) => go(e.dataset.v, 1), case: (e) => openCase(e.dataset.id), sc: (e) => openSC(e.dataset.id), idea: (e) => openIdea(e.dataset.id), hc: (e) => openHC(e.dataset.v), shut: () => shut(), search: openSearch, langs: openLang, rti: openRTI,
  topic: (e) => { U.topic = e.dataset.v; U.more = 12; paint(1); }, area: (e) => { U.area = e.dataset.v; paint(1); }, more: () => { U.more += 20; paint(1); }, tab: (e) => { U.tab = e.dataset.v; paint(1); }, node: (e) => { U.node = U.node === e.dataset.v ? '' : e.dataset.v; paint(1); },
  cell: (e) => { const rows = D.cases.filter((r) => dv(r, U.mr) === e.dataset.a && dv(r, U.mc) === e.dataset.b), nm = (k, v) => (k === 'yr' ? v : val(v)); open(dh() + `<div style="padding:18px"><h2 style="margin-bottom:14px">${esc(nm(U.mr, e.dataset.a))} · ${esc(nm(U.mc, e.dataset.b))}</h2>${`<div class="list">${rows.map((r) => `<button class="row" data-act="case" data-id="${r.id}"><h3>${ctitle(r)}</h3><span class="mut sm">${esc(when(r.iso))} · ${esc(C(r).out)}</span></button>`).join('')}</div>`}</div>`); },
  clear: () => { F.g = F.p = F.y = F.s = F.q = ''; paint(1); }, refresh: () => sync(1), csv: (e) => csv(e.dataset.v ? Object.keys(saved).map(byId).filter(Boolean) : filtered()), print: () => print(),
  save: (e) => { const i = e.dataset.id; if (saved[i]) delete saved[i]; else saved[i] = { at: Date.now(), note: '' }; store.set('saved', saved); openCase(i); if (view === 'file') paint(1); },
  share: (e) => { const r = byId(e.dataset.id), c = C(r); share(c.who + ' / ' + c.to, c.who + ' / ' + c.to + '\n' + c.out, location.origin + location.pathname + '#/case/' + r.id); },
  cpidea: () => copy(ideaText(curIdea)), shidea: () => share(ptitle(curIdea), ideaText(curIdea)), cprti: () => copy($('#rti').value),
  pack: () => copy(Object.keys(saved).map(byId).filter(Boolean).map((r) => { const c = C(r); return when(r.iso, 1) + ': ' + c.who + ' / ' + c.to + '\n' + c.said + '\n' + c.out + (saved[r.id].note ? '\n' + t('note') + ': ' + saved[r.id].note : '') + '\n' + r.url; }).join('\n\n')),
  ndel: (e) => { notices.splice(+e.dataset.i, 1); store.set('notices', notices); paint(1); }, lang: async (e) => { await setLang(e.dataset.v); shut(); },
  theme: () => { const d = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = d; store.set('theme', d); $('meta[name=theme-color]').content = d === 'dark' ? '#0d1511' : '#edf1e6'; paint(1); },
  install: async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; shell(); }, reload: () => { const w = window.__sw && window.__sw.waiting; if (w) w.postMessage('go'); else location.reload(); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) { e.preventDefault(); ACT[b.dataset.act](b); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg.open && e.target.id === 'gq') { e.preventDefault(); shut(); return; } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-act]')) { e.preventDefault(); ACT.node(e.target); } if (e.key === '/' && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); openSearch(); } });
document.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.set; if (!k) return; (k[0] === 'F' ? F : U)[k.slice(2)] = e.target.value; paint(1); const n = $('[data-set="' + k + '"]'); if (n) n.focus({ preventScroll: true }); });
let it; document.addEventListener('input', (e) => { const g = e.target; if (g.id === 'q') { F.q = g.value.trim(); clearTimeout(it); it = setTimeout(() => { $('#rows').innerHTML = caseList(filtered()); }, 70); } else if (g.id === 'gq') { clearTimeout(it); it = setTimeout(() => globalSearch(g.value), 70); } else if (g.dataset.note) { saved[g.dataset.note].note = g.value; store.set('saved', saved); } });
document.addEventListener('submit', (e) => { if (e.target.id !== 'nf') return; e.preventDefault(); const o = {}; new FormData(e.target).forEach((v, k) => { o[k] = String(v).slice(0, 3000); }); notices.unshift(o); toast(t(store.set('notices', notices) ? 'saved' : 'failed')); paint(1); });
addEventListener('popstate', () => { if (dlg.open) { shut(1); return; } route(); });
function route() { const h = location.hash.replace(/^#\/?/, '').split('/'); if (h[0] === 'case' && h[1]) { const id = h[1]; view = 'cases'; history.replaceState({}, '', '#/cases'); paint(); openCase(id); } else go(h[0] || 'home'); }

/* ---- भाषा और ताज़ा जानकारी ---- */
const jget = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(r.status); return r.json(); };
async function setLang(l) { if (!LANGS[l]) l = 'en'; try { S = l === 'hi' ? HI : l === 'en' ? EN : await jget('lang/' + l + '.json'); lang = l; store.set('lang', l); paint(1); } catch (e) { toast(t('failed')); } }
let last = 0;
async function sync(loud) {
  if (checking || (!loud && Date.now() - last < 6e5)) return; checking = true; if (loud) paint(1);
  const before = feed ? feed.items.length && feed.items.map((i) => i.u).join() : ''; const bust = '?t=' + Math.floor(Date.now() / 3e5);
  try {
    const [f, c] = await Promise.all([jget(LIVE + 'feed.json' + bust), jget(LIVE + 'courts.json' + bust).catch(() => null)]);
    feed = f; if (c) courts = c; feedState = 'ok'; last = Date.now(); store.set('feed', { checked: f.checked, items: f.items.slice(0, 80) }); store.set('seen', f.checked);
    if (loud) toast(f.items.map((i) => i.u).join() === before ? t('nonew') : t('news'));
  } catch (e) { feedState = 'bad'; if (loud) toast(t(navigator.onLine === false ? 'offline' : 'failed')); }
  checking = false; if (view === 'home' || loud) { if (!dlg.open || loud) paint(1); } else shell();
}
addEventListener('online', () => { shell(); sync(1); }); addEventListener('offline', shell);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); setInterval(() => { if (!document.hidden) sync(); }, 9e5);
let rw = innerWidth; addEventListener('resize', () => { if ((innerWidth < 700) !== (rw < 700) && view === 'explore') paint(1); rw = innerWidth; });
let deferred = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (D) shell(); }); addEventListener('appinstalled', () => { deferred = null; shell(); });

(async () => {
  try {
    const [d, h, e] = await Promise.all([jget('data/desk.json'), jget('lang/hi.json'), jget('lang/en.json')]); D = d; HI = h; EN = e;
    D.cases.forEach((r) => { r._q = [r.iso, r.pp.join(' '), r.ppe.join(' '), Object.keys(r.hi).map((k) => r.hi[k] + ' ' + r.en[k]).join(' ')].join(' ').toLowerCase(); }); D.sc.forEach((r) => { r._q = Object.keys(r.hi).map((k) => r.hi[k] + ' ' + r.en[k]).join(' ').toLowerCase(); });
    const want = store.get('lang', '') || 'hi'; S = want === 'en' ? EN : HI; lang = want === 'en' ? 'en' : 'hi'; if (want !== 'hi' && want !== 'en') { try { S = await jget('lang/' + want + '.json'); lang = want; } catch (x) { /* */ } }
    route(); sync();
  } catch (x) { $('#view').innerHTML = '<p class="card empty">नहीं खुला। इंटरनेट देखकर पेज दोबारा खोलें। / Could not load. Check your connection and reload.</p>'; }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').then((r) => { window.__sw = r; const w = (s) => { if (s) s.addEventListener('statechange', () => { if (s.state === 'installed' && navigator.serviceWorker.controller) toast(t('update').split(/[.।۔] ?/)[0], t('update').split(/[.।۔] ?/)[1] || 'OK'); }); }; w(r.installing); r.addEventListener('updatefound', () => w(r.installing)); let once; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!once && window.__had) { once = 1; location.reload(); } }); }).catch(() => {});
  window.__had = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
})();
