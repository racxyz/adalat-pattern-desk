import assert from 'node:assert/strict'; import { parseSC, parseIK, fold } from './orders.mjs';
const a = parseSC(`<li><a target="_blank" href="https://www.sci.gov.in/view-pdf/?diary_no=823812026&#038;type=o&#038;order_date=2026-12-30&#038;from=latest_judgements_order">ADANI POWER LTD VS. STATE OF X - SLP(C) No. 1/2026 - Diary Number 82381 / 2026 - 30-Dec-2026 (Uploaded On 30-12-2026 18:04:41)</a></li><a href="https://evil.in/view-pdf/?diary_no=1&order_date=2026-12-30">x</a>`);
assert.equal(a.length, 1); assert.equal(a[0].t, 'ADANI POWER LTD VS. STATE OF X'); assert.equal(a[0].no, 'SLP(C) No. 1/2026'); assert.equal(a[0].d, '2026-12-30'); assert.equal(a[0].up, '2026-12-30T18:04:00+05:30');
const b = parseIK('<item><title>Ram vs State Of U.P. on 5 December, 2026</title><link>http://indiankanoon.org/doc/1/</link><pubDate>Sat, 05 Dec 2026 10:00:00 +0000</pubDate></item><item><title>X vs State on 5 December, 2026</title><link>https://indiankanoon.org/doc/2/</link></item>', 'ALL');
assert.equal(b[0].t, 'Ram vs State Of U.P.'); assert.equal(b[0].d, '2026-12-05'); assert.equal(b[0].u, 'https://indiankanoon.org/doc/1/');
const f = fold([], [...a, ...a, ...b], new Date('2026-12-10T00:00:00Z')); assert.equal(f.length, 2); assert.deepEqual(f.find((i) => i.h === 'SC').c, ['adani']); assert.equal(fold(b, [], new Date('2027-02-10')).length, 0);
console.log('आदेश जाँच पास');
