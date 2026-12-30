// स्थानीय रनटाइम: CSV पढ़ता है और हर हिस्से को दोबारा बनाता है।
(() => {
  const files = ['cases', 'sc', 'years', 'states'], raw = {}, calcs = {}, draws = {};
  let params = {}, ready = false, state = 'loading';
  const KEY = 'adalat-desk-leads';
  const leads = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const run = (n) => document.querySelectorAll('[data-draw="' + n + '"]').forEach((e) => { if (draws[n] && !e.closest('[hidden]')) draws[n](e); });
  const all = () => { if (ready) Object.keys(draws).forEach(run); };
  window.DESK = { all, addLead(row) { const l = leads(); l.push(row); localStorage.setItem(KEY, JSON.stringify(l)); all(); } };
  window.dash = {
    colors: ['var(--s0)', 'var(--s1)', 'var(--s2)'],
    params: () => params,
    setParams(o) { params = { ...params, ...o }; all(); },
    resetParams() { params = {}; all(); },
    setLink(id) { history.replaceState(null, '', '#' + id); },
    calc(id, o) { calcs[id] = o; },
    data(id) {
      if (id === 'myleads') return { status: 'ok', data: leads() };
      if (calcs[id]) {
        const inputs = calcs[id].inputs.map((i) => dash.data(i)), bad = inputs.find((i) => i.status !== 'ok');
        return bad ? { status: bad.status, data: null } : { status: 'ok', data: calcs[id].fn(...inputs.map((i) => i.data)) };
      }
      return raw[id] ? { status: 'ok', data: raw[id] } : { status: state, data: [] };
    },
    draw(n, fn) { if (fn) draws[n] = fn; if (ready) run(n); },
  };
  addEventListener('DOMContentLoaded', async () => {
    try { for (const f of files) raw[f] = await d3.csv('data/' + f + '.csv'); }
    catch { state = 'error'; document.getElementById('load-error').hidden = false; }
    ready = true; all();
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', all));
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; all(); } });
  });
})();
