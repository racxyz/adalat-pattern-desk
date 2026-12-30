/* अनुवाद इंजन का छोटा आवरण। इंजन: bergamot-translator (MPL-2.0)। सब कुछ इसी डिवाइस पर। */
var Module = {}, model = null, service = null;
const FB = { int8_prepare_a: 'int8PrepareAFallback', int8_prepare_b: 'int8PrepareBFallback', int8_prepare_b_from_transposed: 'int8PrepareBFromTransposedFallback', int8_prepare_b_from_quantized_transposed: 'int8PrepareBFromQuantizedTransposedFallback', int8_prepare_bias: 'int8PrepareBiasFallback', int8_multiply_and_add_bias: 'int8MultiplyAndAddBiasFallback', int8_select_columns_of_b: 'int8SelectColumnsOfBFallback' };
async function get(u, tick) {
  const r = await fetch(u); if (!r.ok) throw new Error('net');
  let s = r.body.pipeThrough(new TransformStream({ transform(c, k) { tick(c.byteLength); k.enqueue(c); } }));
  return new Response(s.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const mem = (b, a) => { const x = new Int8Array(b), m = new Module.AlignedMemory(x.byteLength, a); m.getByteArrayView().set(x); return m; };
async function load(lang, files, total) {
  let got = 0, last = 0; const tick = (n) => { got += n; if (got - last > 2e5 || got === total) { last = got; postMessage({ pct: Math.min(100, (got / total) * 100) }); } };
  const [wasm, mod, lex, ...voc] = await Promise.all(['engine.z', ...files.map((f) => lang + '/' + f)].map((f) => get(f, tick)));
  await new Promise((ok, no) => {
    Module.instantiateWasm = (info, done) => { const g = {}; Object.keys(FB).forEach((k) => { g[k] = (...a) => Module.asm[FB[k]](...a); }); WebAssembly.instantiate(wasm, Object.assign({}, info, { wasm_gemm: g })).then((r) => done(r.instance)).catch(no); return {}; };
    Module.onRuntimeInitialized = ok; Module.onAbort = () => no(new Error('mem')); importScripts('engine.js');
  });
  service = new Module.BlockingService({ cacheSize: 0 });
  const v = new Module.AlignedMemoryList(); voc.forEach((b) => v.push_back(mem(b, 64)));
  const cfg = 'beam-size: 1\nnormalize: 1.0\nword-penalty: 0\ncpu-threads: 0\ngemm-precision: int8shiftAlphaAll\nskip-cost: true\nalignment: soft\nquiet: true\nquiet-translation: true\nmax-length-break: 128\nmini-batch-words: 1024\nworkspace: 128\nmax-length-factor: 2.0\n';
  model = new Module.TranslationModel(cfg, mem(mod, 256), mem(lex, 64), v, null);
}
function tr(texts) {
  const i = new Module.VectorString(), o = new Module.VectorResponseOptions(); texts.forEach((t) => { i.push_back(t); o.push_back({ alignment: false, html: false, qualityScores: false }); });
  const r = service.translate(model, i, o), out = texts.map((_, k) => r.get(k).getTranslatedText()); i.delete(); o.delete(); r.delete(); return out;
}
onmessage = async ({ data: d }) => { try { postMessage({ id: d.id, out: d.load ? await load(d.load, d.files, d.total) : tr(d.texts) }); } catch (e) { postMessage({ id: d.id, err: String((e && e.message) || e) }); } };
