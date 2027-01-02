/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function dsParse(raw, commaDec){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/٫/g, commaDec ? ',' : '.').replace(/[−–]/g, '-').trim();
  if(!s) return [];
  let tok = commaDec ? s.split(/[\s;،]+/) : s.split(/[\s,;،]+/);
  if(commaDec) tok = tok.flatMap(t => (t.match(/,/g) || []).length > 1 ? t.split(',') : [t]);
  const out = [];
  for(let t of tok){ if(!t) continue; if(commaDec) t = t.replace(',', '.'); if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null; const v = Number(t); if(!isFinite(v)) return null; out.push(v); }
  return out;
}
function dsMedian(a, lo, hi){ const n = hi - lo; if(n <= 0) return NaN; const m = lo + (n >> 1); return n % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
function dsInterp(a, h){ const n = a.length; if(h <= 0) return a[0]; if(h >= n - 1) return a[n - 1]; const f = Math.floor(h); return a[f] + (h - f) * (a[f + 1] - a[f]); }
function dsQuart(a, m){ // a sorted; returns [Q1, Q3]
  const n = a.length; if(n === 1) return [a[0], a[0]];
  if(m === 'i') return [dsInterp(a, 0.25 * (n - 1)), dsInterp(a, 0.75 * (n - 1))];
  if(m === 'e') return [dsInterp(a, 0.25 * (n + 1) - 1), dsInterp(a, 0.75 * (n + 1) - 1)];
  const h = n >> 1; return [dsMedian(a, 0, h), dsMedian(a, n - h, n)];   // Tukey / TI-84: halves exclude the median when n is odd
}
function dsStats(x, qm){
  const n = x.length, a = [...x].sort((p, q) => p - q);
  let sum = 0; for(const v of x) sum += v; const mean = sum / n;
  let m2 = 0, m3 = 0, m4 = 0; for(const v of x){ const d = v - mean, d2 = d * d; m2 += d2; m3 += d2 * d; m4 += d2 * d2; }
  const freq = new Map(); for(const v of a) freq.set(v, (freq.get(v) || 0) + 1);
  let top = 0; freq.forEach(c => { if(c > top) top = c; });
  const modes = top > 1 ? [...freq].filter(([, c]) => c === top).map(([v]) => v) : [];
  const [q1, q3] = dsQuart(a, qm), iqr = q3 - q1, lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
  const pos = a[0] > 0; let lg = 0, inv = 0; if(pos) for(const v of a){ lg += Math.log(v); inv += 1 / v; }
  const varS = n > 1 ? m2 / (n - 1) : NaN, sdS = Math.sqrt(varS), varP = m2 / n, mp2 = m2 / n;
  return {n, sum, mean, med: dsMedian(a, 0, n), modes, top, min: a[0], max: a[n - 1], range: a[n - 1] - a[0], q1, q3, iqr, lf, uf,
    out: a.filter(v => v < lf || v > uf), varS, sdS, varP, sdP: Math.sqrt(varP), se: sdS / Math.sqrt(n), cv: mean !== 0 && n > 1 ? sdS / Math.abs(mean) * 100 : NaN,
    gm: pos ? Math.exp(lg / n) : NaN, hm: pos ? n / inv : NaN,
    skew: n > 2 && mp2 > 0 ? Math.sqrt(n * (n - 1)) / (n - 2) * (m3 / n) / Math.pow(mp2, 1.5) : NaN,   // adjusted Fisher–Pearson G1 (NIST)
    kurt: n > 1 && mp2 > 0 ? (m4 / n) / (mp2 * mp2) - 3 : NaN,                                        // excess kurtosis m4/m2² − 3 (NIST)
    ss: m2, sorted: a};
}
function dstCalc(){
  const box = $('dst'); if(!box) return;
  const lang = pageLangCode(), commaDec = ['de', 'fr', 'es', 'pt', 'ru'].includes(lang);
  const ids = ['dstN', 'dstSum', 'dstMean', 'dstMed', 'dstMode', 'dstMin', 'dstMax', 'dstRange', 'dstQ1', 'dstQ3', 'dstIqr', 'dstFence', 'dstOut', 'dstVarS', 'dstSdS', 'dstVarP', 'dstSdP', 'dstSe', 'dstCv', 'dstGm', 'dstHm', 'dstSkew', 'dstKurt', 'dstSs', 'dstSorted'];
  const msg = $('dstMsg'), fail = k => b4Fail(ids, msg, k);
  const dec = Number(String($('dstDec').value).trim()); if(!Number.isInteger(dec) || dec < 0 || dec > 10) return fail('d');
  const x = dsParse($('dstData').value, commaDec); if(x === null) return fail('x'); if(!x.length) return fail('e'); if(x.length > 100000) return fail('m');
  const r = dsStats(x, $('dstQm').value); b4Ok(msg);
  const f = v => isFinite(v) ? nwNum(Math.abs(v) < 1e-12 * Math.max(1, Math.abs(r.mean)) ? 0 : v, dec).replace(/[\u200e\u200f]/g, '').replace(/^-/, '−') : '—';
  const sep = commaDec ? '; ' : (lang === 'ar' ? '، ' : (lang === 'zh' ? '、' : ', '));
  const list = arr => arr.map(f).join(sep);
  const da = (id, k) => { const e = $(id); return (e && e.dataset[k]) || '—'; };
  setT('dstN', String(r.n)); setT('dstSum', f(r.sum)); setT('dstMean', f(r.mean)); setT('dstMed', f(r.med));
  setT('dstMode', r.modes.length ? (r.modes.length > 20 ? da('dstMode', 'many') : list(r.modes) + ' (×' + r.top + ')') : da('dstMode', 'none'));
  setT('dstMin', f(r.min)); setT('dstMax', f(r.max)); setT('dstRange', f(r.range)); setT('dstQ1', f(r.q1)); setT('dstQ3', f(r.q3)); setT('dstIqr', f(r.iqr));
  setT('dstFence', f(r.lf) + ' … ' + f(r.uf));
  setT('dstOut', r.out.length ? (r.out.length > 200 ? r.out.length + ' ×' : list(r.out)) : da('dstOut', 'none'));
  setT('dstVarS', f(r.varS)); setT('dstSdS', f(r.sdS)); setT('dstVarP', f(r.varP)); setT('dstSdP', f(r.sdP)); setT('dstSe', f(r.se));
  setT('dstCv', isFinite(r.cv) ? f(r.cv) + ' %' : '—');
  setT('dstGm', isFinite(r.gm) ? f(r.gm) : da('dstGm', 'pos')); setT('dstHm', isFinite(r.hm) ? f(r.hm) : da('dstHm', 'pos'));
  setT('dstSkew', f(r.skew)); setT('dstKurt', f(r.kurt)); setT('dstSs', f(r.ss));
  setT('dstSorted', r.n > 1000 ? da('dstSorted', 'many') : list(r.sorted));
}
document.addEventListener('input', e => { if(e.target && /^dst[A-Z]/.test(e.target.id || '')) dstCalc(); });
document.addEventListener('change', e => { if(e.target && /^dst[A-Z]/.test(e.target.id || '')) dstCalc(); });
document.addEventListener('numera:languagechange', dstCalc);
document.addEventListener('DOMContentLoaded', dstCalc);
function dsxCalc(){
  if(!$('dsx')) return; const ids = ['dsxF', 'dsxE', 'dsxS'], P = uxV('dsxP'), ds = ['dsxA', 'dsxB', 'dsxC'].map(i => $(i).value === '' ? 0 : uxV(i));
  if(!(P > 0 && P < 1e12 && ds.every(d => d >= 0 && d <= 100))) return uxDash(ids);
  const f = ds.reduce((a, d) => a * (1 - d / 100), P);
  setT('dsxF', u2F(f, 2)); setT('dsxE', u2P((1 - f / P) * 100, 2)); setT('dsxS', u2F(P - f, 2));
}
function gsxCalc(){
  if(!$('gsx')) return; const ids = ['gsxM', 'gsxC', 'gsxI'], G = uxV('gsxG'), S = $('gsxS').value === '' ? 0 : uxV('gsxS'), R = uxV('gsxR'), Y = uxV('gsxY');
  if(!(G > 0 && G < 1e13 && S >= 0 && R >= 0 && R < 100 && Y > 0 && Y <= 100)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, g = Math.pow(1 + r, n), fv = S * g;
  if(fv >= G){ setT('gsxM', u2F(0, 2)); setT('gsxC', u2F(S, 2)); setT('gsxI', u2F(G - S, 2)); return; }
  const pm = r ? (G - fv) * r / (g - 1) : (G - fv) / n;
  setT('gsxM', u2F(pm, 2)); setT('gsxC', u2F(pm * n + S, 2)); setT('gsxI', u2F(G - pm * n - S, 2));
}
function laxCalc(){
  if(!$('lax')) return; const ids = ['laxL', 'laxT', 'laxI'], P = uxV('laxP'), R = uxV('laxR'), Y = uxV('laxY');
  if(!(P > 0 && P < 1e10 && R >= 0 && R < 100 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, L = r ? P * (1 - Math.pow(1 + r, -n)) / r : P * n;
  setT('laxL', u2F(L, 2)); setT('laxT', u2F(P * n, 2)); setT('laxI', u2F(P * n - L, 2));
}
function mfxCalc(){
  if(!$('mfx')) return; const ids = ['mfxA', 'mfxF'], v = uxV('mfxV'), apr = $('mfxM').value === 'apr';
  if(!(v > 0 && (apr ? v < 100 : v < 0.05))) return uxDash(ids);
  const a = apr ? v : v * 2400;
  setT('mfxA', u2P(a, 2)); setT('mfxF', u2F(a / 2400, 5));
}
function mpxCalc(){
  if(!$('mpx')) return; const ids = ['mpxM', 'mpxP'], S = uxV('mpxS'), D = uxV('mpxD');
  if(!(S > 0 && D > 0 && S > D && S < 400 && D < 300)) return uxDash(ids);
  setT('mpxM', uxN(Math.round(D + (S - D) / 3), 0)); setT('mpxP', uxN(S - D, 0));
}
function hwxCalc(){
  if(!$('hwx')) return; const ids = ['hwxR', 'hwxM', 'hwxW'], S = uxV('hwxS'), H = uxV('hwxH'), W = uxV('hwxWk');
  if(!(S > 0 && S < 1e12 && H > 0 && H <= 168 && W > 0 && W <= 53)) return uxDash(ids);
  setT('hwxR', u2F(S / (H * W), 2)); setT('hwxM', u2F(S / 12, 2)); setT('hwxW', u2F(S / W, 2));
}
function gmxCalc(){
  if(!$('gmx')) return; const ids = ['gmxG', 'gmxI'], v = uxV('gmxV'), mg = $('gmxU').value === 'mmol' ? v * 18.016 : v;
  if(!(mg >= 40 && mg <= 600)) return uxDash(ids);
  const g = 3.31 + 0.02392 * mg;
  setT('gmxG', u2F(g, 1) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%')); setT('gmxI', uxN(Math.round((g - 2.15) * 10.929), 0));
}
function kbxCalc(){
  if(!$('kbx')) return; const ids = ['kbxK', 'kbxH', 'kbxF'], met = +$('kbxA').value, w = uxV('kbxW'), kg = $('kbxU').value === 'lb' ? w * 0.45359237 : w, m = uxV('kbxM');
  if(!(met > 0 && kg >= 20 && kg <= 400 && m > 0 && m <= 1440)) return uxDash(ids);
  const k = met * 3.5 * kg / 200 * m;
  setT('kbxK', uxN(Math.round(k), 0)); setT('kbxH', uxN(Math.round(k / m * 60), 0)); setT('kbxF', uxN(Math.round(k / 7.7), 0));
}
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function snxCalc(){
  if(!$('snx')) return; const ids = ['snxS', 'snxE', 'snxC'], t = ($('snxN').value || '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return uxDash(ids);
  const x = parseFloat(t); if(!isFinite(x)) return uxDash(ids);
  if(x === 0){ ['snxS', 'snxE', 'snxC'].forEach(i => setT(i, '0')); return; }
  const [ms, es] = x.toExponential().split('e'), e = +es, m = parseFloat(ms), e3 = Math.floor(e / 3) * 3, me = parseFloat((x / Math.pow(10, e3)).toPrecision(15));
  const L = '\u2066', R = '\u2069';
  setT('snxS', L + uxN(m, 15) + ' × 10' + u12Sup(e) + R); setT('snxE', L + uxN(me, 15) + ' × 10' + u12Sup(e3) + R); setT('snxC', L + ms.replace('-', '−') + 'E' + e + R);
}
function zsxCalc(){
  if(!$('zsx')) return; const ids = ['zsxZ', 'zsxB', 'zsxA'], x = uxV('zsxX'), mu = uxV('zsxM'), sd = uxV('zsxS');
  if(!(isFinite(x) && isFinite(mu) && sd > 0)) return uxDash(ids);
  const z = (x - mu) / sd, p = b6Phi(z);
  setT('zsxZ', u2F(z, 2)); setT('zsxB', u2P(p * 100, 2)); setT('zsxA', u2P((1 - p) * 100, 2));
}
const U12_CALCS = {dsx: dsxCalc, gsx: gsxCalc, lax: laxCalc, mfx: mfxCalc, mpx: mpxCalc, hwx: hwxCalc, gmx: gmxCalc, kbx: kbxCalc, snx: snxCalc, zsx: zsxCalc};
function u12All(){ Object.values(U12_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dsx|gsx|lax|mfx|mpx|hwx|gmx|kbx|snx|zsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U12_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u12All);
document.addEventListener('DOMContentLoaded', u12All);
