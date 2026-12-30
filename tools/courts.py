"""हाई कोर्ट के खुले डेटासेट में निगरानी सूची की कंपनियों वाले हाल के आदेश।
लोगों की निजता के लिए केस का शीर्षक नहीं रखा जाता: सिर्फ़ कंपनी, अदालत, जज, तारीख और CNR।"""
import datetime as dt, json, os, re, sys, duckdb
out = sys.argv[1] if len(sys.argv) > 1 else 'live'
watch = json.load(open(os.path.join(os.path.dirname(__file__), 'watch.json'), encoding='utf-8'))
now = dt.datetime.now(dt.timezone.utc)
since = (now - dt.timedelta(days=120)).date()
c = duckdb.connect()
c.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='ap-south-1';")
res = {'checked': now.isoformat(), 'since': str(since), 'items': [], 'errors': []}
rx = '|'.join('(' + w['party'] + ')' for w in watch['companies'])
for y in sorted({since.year, now.year}):
    src = f"read_parquet('s3://indian-high-court-judgments/metadata/parquet/year={y}/*/*/*.parquet', union_by_name=true, hive_partitioning=true)"
    try:
        cols = [r[0] for r in c.execute(f'DESCRIBE SELECT * FROM {src}').fetchall()]
        res['columns'] = cols
        wh = 'AND withheld IS NOT TRUE' if 'withheld' in cols else ''
        judge = 'judge' if 'judge' in cols else "''"
        court = 'court' if 'court' in cols else "''"
        ds = "coalesce(try_cast(decision_date AS DATE), try_strptime(cast(decision_date AS VARCHAR), '%d-%m-%Y')::DATE)"
        for t, d, j, k, n in c.execute(f"SELECT title, {ds} dd, {judge}, {court}, cnr FROM {src} WHERE regexp_matches(upper(title), ?) AND {ds} >= ? AND {ds} <= current_date {wh}", [rx, since]).fetchall():
            for w in watch['companies']:
                if re.search(w['party'], t.upper()):
                    res['items'].append({'c': w['id'], 'd': str(d), 'j': (j or '').strip()[:120], 'k': str(k or '').replace('_', '~'), 'n': n or ''})
    except Exception as e:
        res['errors'].append(f'{y}: {str(e)[:300]}')
seen, items = set(), []
for i in sorted(res['items'], key=lambda i: i['d'], reverse=True):
    key = (i['c'], i['n'], i['d'], i['k'], i['j'])
    if key not in seen:
        seen.add(key); items.append(i)
res['total'] = len(items); res['items'] = items[:600]
if items or not os.path.exists(out + '/courts.json'):
    json.dump(res, open(out + '/courts.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(res['total'], res['errors'], res.get('columns'))
