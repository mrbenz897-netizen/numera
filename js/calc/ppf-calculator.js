/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^sleep/.test(id)) sleepCalc(); else if(/^rom/.test(id)) romanCalc(); else if(/^nb/.test(id)) nbCalc();
  else if(/^pf/.test(id)) pfCalc(); else if(/^dur/.test(id)) durCalc(); else if(/^tw/.test(id)) twCalc(); else if(/^tm/.test(id)) tmCalc(); else if(/^wk/.test(id)) wkCalc(); else if(/^pw/.test(id) && id !== 'pwOut') pwGo();
}));
function sipFV(P, i, months, step){
  let fv = 0, inv = 0;
  for(let m = 0; m < months; m++){
    const a = P * Math.pow(1 + step, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, months - m);
  }
  return [fv, inv];
}
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function ssvSim(P, freq, r, depYears, totYears, roundYr){
  let bal = 0, dep = 0;
  for(let y = 1; y <= totYears; y++){
    let acc = 0;
    for(let m = 1; m <= 12; m++){
      if(y <= depYears && (freq === 'm' || m === 1)){ bal += P; dep += P; }
      acc += bal * r / 12;
    }
    bal += roundYr ? Math.round(acc) : acc;
  }
  return [bal, dep];
}
function ppfCalc(){
  if(!$('ppfA')) return;
  const ids = ['ppfM', 'ppfD', 'ppfI'], msg = $('ppfMsg');
  const P = b4In('ppfA'), F = $('ppfF').value, r = b4In('ppfR') / 100, N = b4In('ppfN');
  const yr = F === 'm' ? P * 12 : P;
  if(!(P > 0) || !(r >= 0) || r > 0.5 || !(N >= 15) || N > 50 || (N - 15) % 5 !== 0) return b4Fail(ids, msg, 'x');
  if(yr < 500 || yr > 150000) return b4Fail(ids, msg, 'lim');
  b4Ok(msg);
  const [M, D] = ssvSim(P, F, r, N, N, false);
  setT('ppfM', dpF(Math.round(M))); setT('ppfD', dpF(D)); setT('ppfI', dpF(Math.round(M - D)));
}
function ssyCalc(){
  if(!$('ssyA')) return;
  const ids = ['ssyM', 'ssyD', 'ssyI', 'ssyAge'], msg = $('ssyMsg');
  const P = b4In('ssyA'), F = $('ssyF').value, r = b4In('ssyR') / 100, G = b4In('ssyG');
  const yr = F === 'm' ? P * 12 : P;
  if(!(P > 0) || !(r >= 0) || r > 0.5 || !(G >= 0) || G > 9 || G !== Math.floor(G)) return b4Fail(ids, msg, 'x');
  if(yr < 250 || yr > 150000) return b4Fail(ids, msg, 'lim');
  b4Ok(msg);
  const [M, D] = ssvSim(P, F, r, 15, 21, true);
  setT('ssyM', dpF(Math.round(M))); setT('ssyD', dpF(D)); setT('ssyI', dpF(Math.round(M - D))); setT('ssyAge', dpF(G + 21));
}
[['ppf', ppfCalc], ['ssy', ssyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function emxCalc(){
  if(!$('emx')) return; const ids = ['emxP', 'emxI', 'emxT'], E = uxV('emxE'), R = uxV('emxR'), Y = uxV('emxY');
  if(!(E > 0 && E < 1e9 && R >= 0 && R <= 50 && Y >= 1 && Y <= 40)) return uxDash(ids);
  const n = Math.round(Y * 12), i = R / 1200, P = i ? E * (1 - Math.pow(1 + i, -n)) / i : E * n;
  setT('emxP', uxN(Math.round(P), 0)); setT('emxI', uxN(Math.round(E * n - P), 0)); setT('emxT', uxN(Math.round(E * n), 0));
}
function sglCalc(){
  if(!$('sgl')) return; const ids = ['sglP', 'sglI', 'sglG'], G = uxV('sglG0'), Y = uxV('sglY'), R = uxV('sglR');
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 50 && Math.round(Y) === Y && R >= 0 && R <= 50)) return uxDash(ids);
  const n = Y * 12, i = R / 1200, f1 = typeof sipFV === 'function' ? sipFV(1, i, n, 0)[0] : (i ? (Math.pow(1 + i, n) - 1) / i * (1 + i) : n), P = G / f1;
  setT('sglP', uxN(Math.ceil(P), 0)); setT('sglI', uxN(Math.round(Math.ceil(P) * n), 0)); setT('sglG', uxN(Math.round(G - Math.ceil(P) * n), 0));
}
function fdxCalc(){
  if(!$('fdx')) return; const ids = ['fdxA', 'fdxB', 'fdxC'], R = uxV('fdxR'), T = uxV('fdxT'), N = uxV('fdxN');
  if(!(R >= 0 && R <= 30 && T >= 0 && T < 100 && N >= 0 && N <= 50)) return uxDash(ids);
  const p = R * (1 - T / 100), real = ((1 + p / 100) / (1 + N / 100) - 1) * 100;
  setT('fdxA', u2F(p, 2) + '\u00a0%'); setT('fdxB', u2F(real, 2) + '\u00a0%'); setT('fdxC', uxN(Math.round(100000 * p / 100), 0));
}
function rdxCalc(){
  if(!$('rdx')) return; const ids = ['rdxP', 'rdxD', 'rdxI'], G = uxV('rdxG'), Y = uxV('rdxY'), R = uxV('rdxR') / 100;
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 10 && Math.round(Y) === Y && R >= 0 && R <= 0.3)) return uxDash(ids);
  const N = Y * 12; let bal = 0, acc = 0;
  for(let k = 1; k <= N; k++){ bal += 1; acc += bal * R / 12; if(k % 3 === 0){ bal += acc; acc = 0; } }
  bal += acc; const P = Math.ceil(G / bal);
  setT('rdxP', uxN(P, 0)); setT('rdxD', uxN(P * N, 0)); setT('rdxI', uxN(Math.round(P * bal - P * N), 0));
}
function gtcCalc(){
  if(!$('gtc')) return; const ids = ['gtcN', 'gtcO', 'gtcC'], S = uxV('gtcS'), U = uxV('gtcU'), R = uxV('gtcR');
  if(!(S >= 0 && U >= 0 && S + U > 0 && S < 1e13 && U < 1e13 && R >= 0 && R <= 100)) return uxDash(ids);
  const o = S * R / 100, c = U * R / 100;
  setT('gtcN', uxN(Math.round(o - c), 0)); setT('gtcO', uxN(Math.round(o), 0)); setT('gtcC', uxN(Math.round(c), 0));
}
function pfeCalc(){
  if(!$('pfe')) return; const ids = ['pfeV', 'pfeI', 'pfeD'], B = uxV('pfeB'), D = uxV('pfeD0'), R = uxV('pfeR') / 100, Y = +$('pfeY').value;
  if(!(B >= 0 && D >= 0 && D <= 150000 && B + D > 0 && R >= 0 && R <= 0.3 && Y > 0)) return uxDash(ids);
  const g = Math.pow(1 + R, Y), V = B * g + (R ? D * (g - 1) / R * (1 + R) : D * Y);
  setT('pfeV', uxN(Math.round(V), 0)); setT('pfeI', uxN(Math.round(V - B - D * Y), 0)); setT('pfeD', uxN(D * Y, 0));
}
function ssqCalc(){
  if(!$('ssq')) return; const ids = ['ssqL', 'ssqW', 'ssqM'], b = $('ssqB').value, o = $('ssqO').value;
  if(!b || !o) return uxDash(ids);
  const B = b.split('-').map(Number), O = o.split('-').map(Number), ad = (p, y) => Date.UTC(p[0] + y, p[1] - 1, p[2]);
  if(!(ad(O, 0) >= ad(B, 0) && ad(O, 0) < ad(B, 10))) return uxDash(ids);
  setT('ssqL', u15Fmt(ad(O, 15), false)); setT('ssqW', u15Fmt(ad(B, 18), false)); setT('ssqM', u15Fmt(ad(O, 21), false));
}
function hrxCalc(){
  if(!$('hrx')) return; const ids = ['hrxR', 'hrxE', 'hrxY'], S = uxV('hrxS'), H = uxV('hrxH'), m = $('hrxM').value === 'm';
  if(!(S > 0 && S < 1e9 && H > 0 && H < 1e9)) return uxDash(ids);
  const ex = Math.min(H, S * (m ? 0.5 : 0.4));
  setT('hrxR', uxN(Math.round(ex + 0.1 * S), 0)); setT('hrxE', uxN(Math.round(ex), 0)); setT('hrxY', uxN(Math.round(ex * 12), 0));
}
function nsxCalc(){
  if(!$('nsx')) return; const ids = ['nsxD', 'nsxA', 'nsxF'], A = uxV('nsxA0'), R = uxV('nsxR') / 100;
  if(!(A >= 100 && A < 1e11 && R > 0 && R <= 0.3)) return uxDash(ids);
  setT('nsxD', uxN(Math.round(A * (Math.pow(1 + R, 4) - 1)), 0)); setT('nsxA', uxN(Math.round(A * R), 0)); setT('nsxF', uxN(Math.round(A * Math.pow(1 + R, 4) * R), 0));
}
function pmxCalc(){
  if(!$('pmx')) return; const ids = ['pmxP', 'pmxK', 'pmxG'], C = uxV('pmxC'), M = uxV('pmxM');
  if(!(C > 0 && C < 1e12 && M >= 0 && M < 100)) return uxDash(ids);
  const P = C / (1 - M / 100);
  setT('pmxP', u2F(P, 2)); setT('pmxK', u2F(M / (1 - M / 100), 2) + '\u00a0%'); setT('pmxG', u2F(P - C, 2));
}
function skxCalc(){
  if(!$('skx')) return; const ids = ['skxP', 'skxL'], L = uxV('skxL0'), W = uxV('skxW'), D = uxV('skxD'), P = uxV('skxPc'), X = uxV('skxX');
  if(!(L > 0 && W > 0 && L < 1e4 && W < 1e4 && D >= 0 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const len = 2 * (L + W) - D; if(!(len > 0)) return uxDash(ids);
  setT('skxL', u2F(len, 2)); setT('skxP', uxN(Math.ceil(len * 100 / P * (1 + X / 100) - 1e-9), 0));
}
function shlCalc(){
  if(!$('shl')) return; const ids = ['shlA', 'shlH', 'shlP'], p = [1, 2, 3, 4].map(k => [uxV('shlE' + k), uxV('shlN' + k)]);
  if(p.some(q => !isFinite(q[0]) || !isFinite(q[1]))) return uxDash(ids);
  let a = 0, per = 0;
  for(let k = 0; k < 4; k++){ const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % 4]; a += x1 * y2 - x2 * y1; per += Math.hypot(x2 - x1, y2 - y1); }
  a = Math.abs(a) / 2; if(!(a > 0)) return uxDash(ids);
  setT('shlA', u2F(a, 2)); setT('shlH', u2F(a / 10000, 4)); setT('shlP', u2F(per, 2));
}
const U18_CALCS = {emx: emxCalc, sgl: sglCalc, fdx: fdxCalc, rdx: rdxCalc, gtc: gtcCalc, pfe: pfeCalc, ssq: ssqCalc, hrx: hrxCalc, nsx: nsxCalc, pmx: pmxCalc, skx: skxCalc, shl: shlCalc};
function u18All(){ Object.values(U18_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(emx|sgl|fdx|rdx|gtc|pfe|ssq|hrx|nsx|pmx|skx|shl)[A-Z0-9]/.exec(e.target.id || ''); if(m) U18_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u18All);
document.addEventListener('DOMContentLoaded', u18All);
