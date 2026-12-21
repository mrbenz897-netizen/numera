// Guard: AI Math Solver known answers (21 Dec 2026). Loads the SHIPPED solver files (solver/math.js, nerdamer.js, core.js)
// exactly as the Web Worker does and checks every case in aims_cases.txt. usage: node aims_check.js [siteDir] [--json out]
const vm = require('vm'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), ji = args.indexOf('--json'), out = ji >= 0 ? args[ji + 1] : null;
const site = (args.find((a, i) => !a.startsWith('--') && (ji < 0 || i !== ji + 1)) || '.');
const fails = []; let passed = 0;
const fail = (code, message) => fails.push({ severity: 'critical', code, message });
let A, math, ev;
try {
  const ctx = { console }; ctx.self = ctx; vm.createContext(ctx);
  for (const f of ['math.js', 'nerdamer.js', 'core.js']) vm.runInContext(fs.readFileSync(path.join(site, 'solver', f), 'utf8'), ctx, { filename: f });
  A = ctx.AIMS; math = ctx.math;
  ev = vm.runInContext('(function (e, x) { return math.evaluate(e, { x: x }); })', ctx);   // scope object made inside the sandbox
  for (const f of ['worker.js', 'ui.js', 'ui.css', 'ocr/tesseract.min.js', 'ocr/worker.min.js', 'ocr/eng.traineddata.gz', 'ocr/tesseract-core-lstm.wasm.js', 'ocr/tesseract-core-simd-lstm.wasm.js', 'ocr/tesseract-core-relaxedsimd-lstm.wasm.js'])
    if (!fs.existsSync(path.join(site, 'solver', f))) fail('aims_missing', 'solver/' + f + ' is missing');
} catch (e) { fail('aims_load', 'the solver files do not load: ' + String(e.message).slice(0, 200)); }
const num = s => { try { const v = math.evaluate(String(s).replace(/\s/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.')); return typeof v === 'number' ? v : (v && v.re !== undefined && Math.abs(v.im) < 1e-12 ? v.re : NaN); } catch (e) { return NaN; } };
const digits = s => String(s).replace(/[^\d]/g, '');
if (A) {
  const lines = fs.readFileSync(path.join(__dirname, 'aims_cases.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'));
  for (const ln of lines) {
    const [l, q, want] = ln.split('|'); let r, ok = false, got = '';
    const t0 = Date.now();
    try { r = A.solve(q, l); } catch (e) { r = { ok: false, code: 'THROW ' + e.message }; }
    if (want === 'E:none') { ok = r.ok && (r.noteK === 'noreal' || r.noteK === 'complexonly' || r.noteK === 'nosol'); got = r.ok ? r.noteK : r.code; }
    else if (want.startsWith('E:')) { ok = !r.ok && r.code === want.slice(2); got = r.ok ? 'answer' : r.code; }
    else if (!r.ok) got = 'error ' + r.code;
    else if (want.startsWith('f:')) {
      const c = ((r.answers[0] || {}).copy || '').replace(/\+\s*C$/, ''); got = c;
      const d = [0.7, 1.3, 2.2].map(x => { try { return ev(c, x) - ev(want.slice(2), x); } catch (e) { return NaN; } });
      ok = r.kind === 'integral' ? d.every(v => Math.abs(v - d[0]) < 1e-9) : d.every(v => Math.abs(v) < 1e-9);
    } else {
      const exp = want.split(';'); got = r.answers.map(a => a.copy).join(' ; ');
      if (exp.length === 1 && exp[0].replace('-', '').length > 15 && /^\d+$/.test(exp[0])) ok = r.answers.some(a => digits(a.copy) === exp[0]);   // big integers: every digit
      else {
        const e = exp.map(Number).sort((a, b) => a - b);
        const vals = r.answers.filter(a => a.copy != null && !/^(sci|exact)$/.test(a.k)).map(a => num(a.copy));
        const g = ['number', 'percent', 'units', 'integral', 'limit'].includes(r.kind) ? [vals[vals.length - 1]] : vals.slice().sort((a, b) => a - b);
        ok = g.length === e.length && e.every((x, i) => Math.abs(g[i] - x) <= 1e-9 * Math.max(1, Math.abs(x)));
      }
    }
    if (Date.now() - t0 > 8000) { ok = false; got += ' (too slow: ' + (Date.now() - t0) + ' ms)'; }
    if (ok) passed++; else fail('aims_wrong', `AI math solver (${l}): «${q}» should give ${want}, gave ${got}`.slice(0, 300));
  }
}
// smart fill: sentence → calculator + numbers; never fires on a maths problem; ui.js must contain the same fill.js
try {
  const fsrc = fs.readFileSync(path.join(site, 'solver', 'fill.js'), 'utf8'), ui = fs.readFileSync(path.join(site, 'solver', 'ui.js'), 'utf8');
  if (!ui.startsWith(fsrc)) fail('aims_fill', 'solver/ui.js does not contain the current solver/fill.js (run qa/aic/build_ui.py)'); else passed++;
  const fx = { console }; fx.self = fx; vm.createContext(fx); vm.runInContext(fsrc, fx, { filename: 'fill.js' });
  const F = fx.AIMSFILL;
  for (const ln of fs.readFileSync(path.join(__dirname, 'aims_fill_cases.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'))) {
    const [l, q, want] = ln.split('|'), r = F.parse(q, l);
    const got = r ? r.p + '#' + Object.keys(r.f).map(k => k + '=' + r.f[k]).join('&') : 'null';
    if (got === want) passed++; else fail('aims_fill', `smart fill (${l}): «${q}» should open ${want}, gave ${got}`.slice(0, 300));
  }
  for (const ln of fs.readFileSync(path.join(__dirname, 'aims_cases.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'))) {
    const [l, q] = ln.split('|'), r = F.parse(q, l);
    if (r) fail('aims_fill', `smart fill (${l}): maths problem «${q}» was sent to ${r.p} instead of being solved`); else passed++;
  }
} catch (e) { fail('aims_fill', 'smart fill does not load: ' + String(e.message).slice(0, 200)); }
const res = { passed, fails };
if (out) fs.writeFileSync(out, JSON.stringify(res));
console.log(`AIMS: ${passed} passed, ${fails.length} failed`); fails.slice(0, 20).forEach(f => console.log('FAIL', f.code, f.message));
process.exit(fails.length ? 1 : 0);
