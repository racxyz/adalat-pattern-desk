"""हाई कोर्ट के खुले डेटासेट से (1) निगरानी वाली कंपनियों के आदेश और (2) जाति, आरक्षण व मानहानि के मामलों का विश्लेषण।
निजता: केस का शीर्षक और लोगों के नाम नहीं रखे जाते। सिर्फ़ अदालत, जज, तारीख, नतीजा और CNR।"""
import collections, datetime as dt, json, os, re, statistics as st, sys, duckdb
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
        if len(x) > 3 and not re.search(r'\d|REGISTRAR|BENCH', x, re.I): out.append(x.title())
    return out[:5]
def pack(rows):
    """rows: (court, date, judge, cnr, disposal, reg)"""
    n = len(rows); o = collections.Counter(outcome(r[4]) for r in rows)
    w = [(r[1] - r[5]).days for r in rows if r[5] and r[1] >= r[5]]
    return {'n': n, 'o': dict(o), 'w': round(st.median(w)) if len(w) >= 5 else None, 'wn': len(w)}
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
            sel = f"""SELECT co, d, j, cnr, dn, rg, regexp_matches(ti, '{rx}') AS firm, ti, {flags} FROM (SELECT {has('court')} co, {day('decision_date')} d, {has('judge')} j, {has('cnr')} cnr, {has('disposal_nature')} dn, {day('date_of_registration')} rg, upper({has('title')}) ti, {text} x FROM {src} {'WHERE withheld IS NOT TRUE' if 'withheld' in cols else ''}) WHERE d >= DATE '{since}' AND d <= current_date"""
            c.execute(('CREATE TABLE t AS ' if first else 'INSERT INTO t ') + sel); first = False
        except Exception as e: err.append(f'{y}: {str(e)[:300]}')
    if first: raise SystemExit('डेटासेट नहीं खुला: ' + ' '.join(err))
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
    S['odd']['busy'] = [{'k': co.replace('_', '~'), 'd': str(d), 'j': ', '.join(judges(j)), 'n': n} for co, d, j, n in c.execute("SELECT co, d, j, count(DISTINCT cnr) n FROM t WHERE length(j) > 3 GROUP BY 1, 2, 3 QUALIFY row_number() OVER (PARTITION BY co ORDER BY count(DISTINCT cnr) DESC) = 1 ORDER BY n DESC").fetchall()]
    json.dump(S, open(out + '/stats.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(len(firm), {k: v['n'] for k, v in S['cats'].items()}, sum(v['n'] for v in S['all'].values()), err)
if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else 'live')
