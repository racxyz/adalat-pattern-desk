const test = require('node:test');
const assert = require('node:assert/strict');
const {enRead} = require('../src/engine.js');
const {mtOk} = require('../src/mt.js');
const rules = require('../tools/rules.json');
const desk = require('../data/desk.json');
const english = require('../lang/en.json');

for (const code of 'hi en bn mr te ta gu ur kn or ml pa as ne'.split(' ')) {
  test(code + ' has matching UI keys and a question for every order rule', () => {
    const labels = require('../lang/' + code + '.json');
    const angles = require('../data/angles/' + code + '.json');
    assert.deepEqual(Object.keys(labels).sort(), Object.keys(english).sort());
    for (const key of ['home','cases','search','justice','file']) assert.ok(labels[key].trim(), key);
    for (const rule of rules) {
      const [title, question] = angles.a[rule.id];
      assert.ok(title.trim() && question.trim(), rule.id);
    }
  });
}

test('the deployed rules match the source and have unique IDs', () => {
  assert.deepEqual(desk.rules, rules);
  assert.equal(new Set(rules.map(r => r.id)).size, rules.length);
});
test('English and Hindi evidence keeps the source page', () => {
  for (const excerpt of ['An ex parte injunction was issued.', 'एकपक्षीय आदेश जारी किया गया।']) {
    const {hits} = enRead(['First page', excerpt], rules);
    assert.equal(hits.find(h => h.id === 'exparte').ev[0].p, 2);
  }
});
test('a short blank scan needs OCR and produces no leads', () => {
  const result = enRead([' '], rules);
  assert.ok(result.scan);
  assert.equal(result.hits.length, 0);
});
test('Hindi translation checks preserve numbers and negation', () => {
  assert.ok(mtOk('Pay 50 rupees', '50 रुपये दें', 'hi'));
  assert.ok(!mtOk('Pay 50 rupees', '500 रुपये दें', 'hi'));
  assert.ok(!mtOk('Do not publish', 'प्रकाशित करें', 'hi'));
});
test('the built app and the update notes name the same version', () => {
  const fs = require('node:fs'), info = require('../version.json');
  assert.ok(fs.readFileSync('app.js', 'utf8').includes('"' + info.version + '"'), 'run python3 src/build.py');
  for (const code of ['hi', 'en']) assert.ok(info.notes[code].length, code);
  assert.ok(!/__(VER|V|CORE)__/.test(fs.readFileSync('app.js', 'utf8') + fs.readFileSync('sw.js', 'utf8')));
});
