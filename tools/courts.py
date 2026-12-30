"""हाई कोर्ट के खुले डेटासेट से (1) निगरानी वाली कंपनियों के आदेश और (2) जाति, आरक्षण व मानहानि के मामलों का विश्लेषण।
निजता: केस का शीर्षक और लोगों के नाम नहीं रखे जाते। सिर्फ़ अदालत, जज, तारीख, नतीजा और CNR।"""
import collections, datetime as dt, json, os, re, statistics as st, subprocess, sys, tempfile, time, zlib, urllib.parse, urllib.request, duckdb
CATS = {
    'scst': r'SC\s*[/&-]\s*ST|S\.C\.?\s*[/&]?\s*S\.T|ATROCIT|U/S\.?\s*14\s*-?\s*A\b|SCHEDULED CASTES? AND (THE )?SCHEDULED TRIBES? \(PREV',
    'cert': r'CASTE CERTIFICATE|CASTE SCRUTINY|CASTE VALIDITY|COMMUNITY CERTIFICATE|TRIBE CLAIM|CASTE CLAIM',
    'quota': r'CREAMY LAYER|(VERTICAL|HORIZONTAL|CASTE[- ]BASED) RESERVATION|RESERVATION (POLICY|QUOTA|ROSTER)|BACKWARD CLASS',
    'untouch': r'UNTOUCHAB|MANUAL SCAVENG|PROTECTION OF CIVIL RIGHTS',
    'defam': r'DEFAMAT',
}
def outcome(s):
    s = (s or '').upper()
    if re.search(r'PARTLY|PARTIAL', s): return 'partly'
    if re.search(r'ALLOW|GRANT|ACQUIT|QUASH|SET ASIDE', s): return 'allowed'
    if re.search(r'DISMISS|REJECT|REFUS', s): return 'dismissed'
    if re.search(r'WITHDRAW|NOT PRESS|INFRUCT|SETTLE|COMPROMIS', s): return 'withdrawn'
    return 'other'
def judges(s):
    out = []
    for x in re.split(r',|\band\b|&|;', s or '', flags=re.I):
        x = re.sub(r"HON'?\s*BLE|HONOURABLE|THE CHIEF JUSTICE|CHIEF JUSTICE|JUSTICE|\bMR\.?|\bMRS\.?|\bMS\.?|\bDR\.?|\bSHRI\b|\bSMT\.?|\bSRI\b|\bKUMARI\b(?=\s+JUSTICE)|\bTHE\b", ' ', x, flags=re.I)
        x = re.sub(r'\s+', ' ', x).strip(" .'")
        if len(x) > 3 and not re.search(r'\d|REGISTRAR|BENCH|ADALA|ALLOCAT|COURT|MEDIAT|COMMITTEE|OFFICER', x, re.I): out.append(x.title())
    return out[:5]
def pack(rows):
    """rows: (court, date, judge, cnr, disposal, reg)"""
    n = len(rows); o = collections.Counter(outcome(r[4]) for r in rows)
    w = [(r[1] - r[5]).days for r in rows if r[5] and r[1] >= r[5]]
    return {'n': n, 'o': dict(o), 'w': round(st.median(w)) if len(w) >= 5 else None, 'wn': len(w)}
SCB = 'https://indian-supreme-court-judgments.s3.amazonaws.com/'
HIDE = r"\bMINOR\b|VICTIM|PROSECUTRIX|\bX+\b\s+(VS|V\.|VERSUS)|JUVENILE|CHILD IN CONFLICT"
def topics(t):
    """फ़ैसले के पाठ में विषय कम से कम तीन बार आए, तभी निशान।"""
    n = lambda p: len(re.findall(p, t, re.I)); k = []
    if n(r'Prevention\s+of\s+Atrocities|SC\s*/\s*ST\s+Act|caste\s+certificate|untouchab|Caste\s+Scrutiny') >= 3: k.append('caste')
    if n(r'creamy\s+layer|(vertical|horizontal)\s+reservation|reserved\s+(category|categories|vacanc|post)|reservation\s+(for|in|policy|of)') >= 4: k.append('quota')
    if n(r'defamat') >= 4: k.append('defam')
    if n(r'journalist|freedom\s+of\s+(the\s+)?press') >= 4: k.append('press')
    return k
RULES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rules.json'), encoding='utf-8'))
RV = zlib.crc32(json.dumps(RULES, sort_keys=True).encode())
def angles(t):
    """फ़ैसले के पाठ पर वही नियम जो ऐप में चलते हैं; सबसे साफ़ पाँच।"""
    t = re.sub(r'\s+', ' ', t); long = len(t) > 15000; o = []
    for r in RULES:
        n = sum(1 for _ in re.finditer(r['re'], t, re.I))
        if n >= (max(2, r['n']) if long else r['n']): o.append((min(n, 9), r['id']))
    return [i for _, i in sorted(o, key=lambda x: -x[0])[:5]]
def supreme(c, watch, old, now):
    """सुप्रीम कोर्ट के फ़ैसले: खुले डेटासेट से, सीधे PDF के लिंक के साथ।"""
    since, rows, files = (now - dt.timedelta(days=150)).date(), [], []
    for y in range(since.year, now.year + 1):
        try:
            rows += c.execute(f"SELECT title, judge, decision_date, nc_display, disposal_nature, path, petitioner, respondent FROM read_parquet('s3://indian-supreme-court-judgments/metadata/parquet/year={y}/metadata.parquet')").fetchall()
            files += [f[0].split('indian-supreme-court-judgments/')[1] for f in c.execute(f"SELECT file FROM glob('s3://indian-supreme-court-judgments/data/pdf/year={y}/english/*')").fetchall()]
        except Exception as e: print('SC', y, str(e)[:200])
    idx = {}
    for f in files: idx.setdefault(re.sub(r'_EN$', '', re.sub(r'\.pdf$', '', f.rsplit('/', 1)[1], flags=re.I), flags=re.I), f)
    seen, items, left = {i['id']: i for i in old if i.get('h') == 'SC'}, [], 160
    for t, j, d, nc, dn, path, pe, re_ in rows:
        ds = str(d or '')[:10]; m = re.match(r'(\d\d)-(\d\d)-(\d{4})', ds)
        if m: ds = f'{m[3]}-{m[2]}-{m[1]}'
        key = str(path or '').rsplit('/', 1)[-1]
        if not re.match(r'\d{4}-\d\d-\d\d$', ds) or ds < str(since) or ds > str(now.date()) or key not in idx or any(i['id'] == key for i in items): continue
        t = re.sub(r'\s+', ' ', f'{pe} v. {re_}' if pe and re_ else t or '').strip()
        if re.search(HIDE, t, re.I): continue
        items.append({'h': 'SC', 'id': key, 't': t[:170], 'no': nc or '', 'd': ds, 'j': ', '.join(judges(j)), 'o': outcome(dn), 'u': SCB + urllib.parse.quote(idx[key]), 'c': [w['id'] for w in watch['companies'] if re.search(w['party'], t.upper())], 'k': None, 'f': now.isoformat()})
    items.sort(key=lambda i: i['d'], reverse=True); items = items[:200]
    for i in items:
        if i['id'] in seen: i['f'] = seen[i['id']]['f']; i['k'] = seen[i['id']].get('k'); i['r'], i['v'] = seen[i['id']].get('r'), seen[i['id']].get('v')
        if (i['k'] is None or i.get('v') != RV) and left > 0:
            left -= 1
            try:
                with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
                    f.write(urllib.request.urlopen(i['u'], timeout=30).read(30_000_000)); f.flush()
                    txt = subprocess.run(['pdftotext', '-q', f.name, '-'], capture_output=True, text=True, timeout=60).stdout; i['k'] = topics(txt); i['r'] = angles(txt); i['v'] = RV
                time.sleep(.2)
            except Exception as e: print('PDF', i['id'], str(e)[:80])
    print('SC', len(rows), len(files), len(items), sum(1 for i in items if i['k']))
    return items
def main(out):
    watch = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'watch.json'), encoding='utf-8'))
    now = dt.datetime.now(dt.timezone.utc); since = (now - dt.timedelta(days=365)).date(); recent = (now - dt.timedelta(days=120)).date()
    c = duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='ap-south-1'; SET preserve_insertion_order=false;")
    rx = '|'.join('(' + w['party'] + ')' for w in watch['companies']); err, cols, first = [], [], True
    for y in range(since.year, now.year + 1):
        src = f"read_parquet('s3://indian-high-court-judgments/metadata/parquet/year={y}/*/*/*.parquet', union_by_name=true, hive_partitioning=true)"
        try:
            cols = [r[0] for r in c.execute(f'DESCRIBE SELECT * FROM {src}').fetchall()]
            has = lambda k: f'cast({k} AS VARCHAR)' if k in cols else "''"
            day = lambda k: f"coalesce(try_cast({k} AS DATE), try_strptime(cast({k} AS VARCHAR), '%d-%m-%Y')::DATE)" if k in cols else 'NULL::DATE'
            text = 'upper(concat_ws(\' | \',' + ','.join(has(k) for k in ('case_type', 'judicial_section', 'title', 'description')) + '))'
            flags = ', '.join(f"regexp_matches(x, '{p}') AS {k}" for k, p in CATS.items())
            sel = f"""SELECT co, d, j, cnr, dn, rg, regexp_matches(ti, '{rx}') AS firm, ti, ct, cno, {flags} FROM (SELECT {has('court')} co, {day('decision_date')} d, {has('judge')} j, {has('cnr')} cnr, {has('disposal_nature')} dn, {day('date_of_registration')} rg, upper({has('title')}) ti, {has('case_type')} ct, {has('case_no')} cno, {text} x FROM {src} {'WHERE withheld IS NOT TRUE' if 'withheld' in cols else ''}) WHERE d >= DATE '{since}' AND d <= current_date"""
            c.execute(('CREATE TABLE t AS ' if first else 'INSERT INTO t ') + sel); first = False
        except Exception as e: err.append(f'{y}: {str(e)[:300]}')
    if first: raise SystemExit('डेटासेट नहीं खुला: ' + ' '.join(err))
    # मामले के ब्योरे वाली तालिका में धाराएँ मिल जाएँ तो पहचान बेहतर होती है
    det = {'n': 0}
    try:
        dp = "read_parquet('s3://indian-high-court-judgments/metadata/parquet_case_details/*/*/*.parquet', union_by_name=true)"
        dc = [x[0] for x in c.execute(f'DESCRIBE SELECT * FROM {dp}').fetchall()]; ac = [x for x in dc if re.search(r'act|section', x, re.I)]; det['columns'] = ac
        if ac and 'cnr' in dc:
            ax = "upper(concat_ws(' | '," + ','.join(f'cast("{x}" AS VARCHAR)' for x in ac) + '))'
            c.execute(f"CREATE TABLE a AS SELECT DISTINCT cnr, regexp_matches(x, 'ATROCIT|SCHEDULED CASTES? AND (THE )?SCHEDULED TRIBES?|SC\\s*[/&-]\\s*ST') s, regexp_matches(x, 'DEFAMAT|PENAL CODE[^|;]{{0,60}}\\b(499|500)\\b|NYAYA SANHITA[^|;]{{0,60}}\\b356\\b') f, regexp_matches(x, 'UNTOUCHAB|MANUAL SCAVENG|PROTECTION OF CIVIL RIGHTS') u FROM (SELECT cnr, {ax} x FROM {dp}) WHERE s OR f OR u")
            for col, k in (('s', 'scst'), ('f', 'defam'), ('u', 'untouch')): c.execute(f"UPDATE t SET {k} = true WHERE cnr IN (SELECT cnr FROM a WHERE {col})")
            det['n'] = c.execute('SELECT count(*) FROM a').fetchone()[0]
    except Exception as e: det['error'] = str(e)[:300]
    base = {'checked': now.isoformat(), 'errors': err}
    # कंपनियाँ
    firm, seen = [], set()
    for co, d, j, cnr, dn, rg, ti in c.execute(f"SELECT co, d, j, cnr, dn, rg, ti FROM t WHERE firm AND d >= DATE '{recent}' ORDER BY d DESC").fetchall():
        for w in watch['companies']:
            if re.search(w['party'], ti) and (w['id'], cnr, d) not in seen:
                seen.add((w['id'], cnr, d)); firm.append({'c': w['id'], 'd': str(d), 'j': ', '.join(judges(j)), 'k': (co or '').replace('_', '~'), 'n': cnr or '', 'o': outcome(dn)})
    json.dump({**base, 'since': str(recent), 'columns': cols, 'total': len(firm), 'items': firm[:600]}, open(out + '/courts.json', 'w', encoding='utf-8'), ensure_ascii=False)
    # विषय
    S = {**base, 'since': str(since), 'all': {}, 'cats': {}, 'odd': {}}
    for co, n, last in c.execute('SELECT co, count(*), max(d) FROM t GROUP BY 1').fetchall(): S['all'][(co or '').replace('_', '~')] = {'n': n, 'last': str(last)}
    for k in CATS:
        rows = c.execute(f'SELECT DISTINCT co, d, j, cnr, dn, rg FROM t WHERE {k} ORDER BY d DESC').fetchall()
        by, jd, mon = collections.defaultdict(list), collections.defaultdict(list), collections.Counter()
        for r in rows:
            by[r[0]].append(r); mon[str(r[1])[:7]] += 1
            for n in judges(r[2]): jd[(r[0], n)].append(r)
        S['cats'][k] = {**pack(rows), 'courts': {(co or '').replace('_', '~'): pack(v) for co, v in by.items()}, 'months': dict(sorted(mon.items())),
            'judges': [{'k': (co or '').replace('_', '~'), 'j': n, **pack(v)} for (co, n), v in jd.items() if len(v) >= 20],
            'items': [{'k': (r[0] or '').replace('_', '~'), 'd': str(r[1]), 'j': ', '.join(judges(r[2])), 'n': r[3] or '', 'o': outcome(r[4]), 'w': (r[1] - r[5]).days if r[5] and r[1] >= r[5] else None} for co in by for r in by[co][:25]],
            'long': [{'k': (r[0] or '').replace('_', '~'), 'd': str(r[1]), 'n': r[3] or '', 'w': (r[1] - r[5]).days} for r in sorted((r for r in rows if r[5] and dt.date(1950, 1, 1) < r[5] <= r[1]), key=lambda r: r[5] - r[1])[:12]]}
    S['odd']['wait'] = [{'k': co.replace('_', '~'), 'd': str(d), 'n': n or '', 'w': w} for co, d, n, w in c.execute("SELECT co, d, cnr, datediff('day', rg, d) w FROM t WHERE rg > DATE '1950-01-01' AND rg <= d QUALIFY row_number() OVER (PARTITION BY co ORDER BY datediff('day', rg, d) DESC) = 1 ORDER BY w DESC").fetchall()]
    S['odd']['busy'] = [{'k': co.replace('_', '~'), 'd': str(d), 'j': ', '.join(judges(j)), 'n': n} for co, d, j, n in c.execute("SELECT co, d, j, count(DISTINCT cnr) n FROM t WHERE length(j) > 3 AND NOT regexp_matches(upper(j), 'ADALA|ALLOCAT|COURT|MEDIAT|REGISTRAR') GROUP BY 1, 2, 3 QUALIFY row_number() OVER (PARTITION BY co ORDER BY count(DISTINCT cnr) DESC) = 1 ORDER BY n DESC").fetchall()]
    S['details'] = det
    json.dump(S, open(out + '/stats.json', 'w', encoding='utf-8'), ensure_ascii=False)
    # आदेशों की सूची: हर हाई कोर्ट के ताज़ा आदेश, और निगरानी वाले सारे
    try: old = json.load(open(out + '/orders.json', encoding='utf-8')).get('items', [])
    except Exception: old = []
    first_at = {i.get('n'): i['f'] for i in old if i.get('n') and i.get('f')}; items, got = [], set()
    q = "SELECT co, d, j, cnr, dn, ti, ct, cno, firm, scst OR cert OR untouch AS ca, quota, defam FROM t WHERE length(cnr) > 5"
    for co, d, j, cnr, dn, ti, ct, cno, fm, ca, qu, df in c.execute(q + " QUALIFY row_number() OVER (PARTITION BY co ORDER BY d DESC, cnr) <= 40").fetchall() + c.execute(q + f" AND d >= DATE '{recent}' AND (firm OR scst OR cert OR untouch OR quota OR defam) ORDER BY d DESC LIMIT 700").fetchall():
        if (cnr, d) in got: continue
        got.add((cnr, d)); m = re.match(r'\s*([A-Z0-9().&\- ]{1,30}/\d+/\d{4})', ti or '')
        items.append({'h': (co or '').replace('_', '~'), 'n': cnr, 'no': (m[1] if m else ' '.join(x for x in (ct, cno) if x)).strip()[:60], 'd': str(d), 'j': ', '.join(judges(j)), 'o': outcome(dn), 'c': [w['id'] for w in watch['companies'] if fm and re.search(w['party'], ti)], 'k': [k for k, v in (('caste', ca), ('quota', qu), ('defam', df)) if v], 'f': first_at.get(cnr, now.isoformat())})
    sc = supreme(c, watch, old, now)
    json.dump({'checked': now.isoformat(), 'items': sorted(sc + items, key=lambda i: i['d'], reverse=True)}, open(out + '/orders.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(len(items), det, len(firm), {k: v['n'] for k, v in S['cats'].items()}, sum(v['n'] for v in S['all'].values()), err)
if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else 'live')
