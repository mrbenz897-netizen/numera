/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function sipFV(P, i, months, step){
  let fv = 0, inv = 0;
  for(let m = 0; m < months; m++){
    const a = P * Math.pow(1 + step, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, months - m);
  }
  return [fv, inv];
}
function emiCalc(){
  if(!$('emiP')) return;
  const ids = ['emiE', 'emiI', 'emiT', 'emiIP', 'emiSv', 'emiN', 'emiE2'], msg = $('emiMsg'), body = $('emiSchB');
  const P = b4In('emiP'), R = b4In('emiR'), Y = b4In('emiY'), Mo = b4In('emiMo'), X = b4In('emiX'), S = b4In('emiS');
  const F = $('emiF').value, O = $('emiO').value, n = Math.round(Y * 12 + Mo);
  if(!(P > 0) || !(R >= 0 && R <= 50) || !(Y >= 0 && Y <= 40 && Mo >= 0 && Mo <= 11) || !(n >= 1) || !(X >= 0) || !(S >= 1 && S <= 480 && Number.isInteger(S))){
    if(body) body.innerHTML = '';
    return b4Fail(ids, msg, 'x');
  }
  b4Ok(msg);
  const r = R / 1200, emiOf = (b, k) => r === 0 ? b / k : b * r * Math.pow(1 + r, k) / (Math.pow(1 + r, k) - 1);
  const E = emiOf(P, n), I0 = E * n - P;
  let bal = P, e = E, I = 0, m = 0, e1 = null, yP = 0, yI = 0, yX = 0;
  const rows = [];
  while(bal > 1e-6 && m < n){
    m++;
    const i = bal * r; let p = e - i; if(p > bal) p = bal;
    bal -= p; I += i; yP += p; yI += i;
    if(X > 0 && bal > 1e-6 && ((F === 'o' && m === S) || (F === 'm' && m >= S) || (F === 'y' && m >= S && (m - S) % 12 === 0))){
      const pp = Math.min(X, bal); bal -= pp; yX += pp;
      if(O === 'e' && bal > 1e-6 && n - m > 0){ e = emiOf(bal, n - m); if(e1 === null) e1 = e; }
    }
    if(m % 12 === 0 || bal <= 1e-6 || m === n){ rows.push([Math.ceil(m / 12), yP, yI, yX, Math.max(bal, 0)]); yP = yI = yX = 0; }
  }
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const f0 = x => new Intl.NumberFormat(loc, {maximumFractionDigits: 0}).format(Math.round(x));
  const out = $('emiN'), pr = new Intl.PluralRules(lc === 'ar' ? 'ar' : lc);
  const word = (spec, k) => { const m = {}; (spec || '').split('|').forEach(x => { const j = x.indexOf(':'); if(j > 0) m[x.slice(0, j)] = x.slice(j + 1); else m.other = x; }); return m[pr.select(k)] || m.other || ''; };
  const dur = k => { const a = Math.floor(k / 12), b = k % 12; return (a ? a + ' ' + word(out.dataset.y, a) : '') + (a && b ? ' ' : '') + (b ? b + ' ' + word(out.dataset.m, b) : '') || '0 ' + word(out.dataset.m, 0); };
  setT('emiE', f0(E)); setT('emiI', f0(I0)); setT('emiT', f0(P + I0));
  setT('emiIP', f0(I)); setT('emiSv', f0(Math.max(I0 - I, 0))); setT('emiN', dur(m));
  setT('emiE2', f0(e1 === null ? E : e1));
  if(body) body.innerHTML = rows.map(w => '<tr><td>' + hEsc(w[0]) + '</td>' + w.slice(1).map(v => '<td dir="ltr">' + f0(v) + '</td>').join('') + '</tr>').join('');
}
[['emi', emiCalc]].forEach(([p, fn]) => {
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
