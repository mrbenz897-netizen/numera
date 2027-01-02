/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function dsnSim(debts, extra, meth){
  const d = debts.map((x, i) => ({n: i + 1, b: x.b, r: x.r / 1200, m: x.m}));
  const ord = d.slice().sort(meth === 'snow' ? (a, b) => a.b - b.b || b.r - a.r : (a, b) => b.r - a.r || a.b - b.b);
  const budget = d.reduce((s, x) => s + x.m, 0) + extra, done = [];
  let mo = 0, int = 0, paid = 0;
  while(d.some(x => x.b > 0.005)){
    if(++mo > 600) return null;
    let left = budget;
    d.forEach(x => { if(x.b > 0.005){ const i = x.b * x.r; x.b += i; int += i; } });
    d.forEach(x => { if(x.b > 0.005){ const p = Math.min(x.m, x.b, left); x.b -= p; left -= p; } });
    for(const x of ord){ if(left <= 0) break; if(x.b > 0.005){ const p = Math.min(x.b, left); x.b -= p; left -= p; } }
    paid += budget - left;
    d.forEach(x => { if(x.b <= 0.005 && !done.includes(x.n)){ x.b = 0; done.push(x.n); } });
  }
  return {mo, int, paid, done};
}
function dsnCalc(){
  if(!$('dsnB1')) return;
  const ids = ['dsnMonths', 'dsnYears', 'dsnInt', 'dsnTot', 'dsnOrder', 'dsnAlt', 'dsnDiff'], msg = $('dsnMsg');
  const debts = [];
  for(let i = 1; i <= 3; i++){
    const b = b4In('dsnB' + i) || 0, r = b4In('dsnR' + i) || 0, m = b4In('dsnM' + i) || 0;
    if(b < 0 || r < 0 || m < 0 || r > 100) return b4Fail(ids, msg, 'x');
    if(b > 0){ if(!(m > 0)) return b4Fail(ids, msg, 'm'); debts.push({b, r, m}); }
  }
  const extra = b4In('dsnX') || 0, meth = $('dsnMeth').value;
  if(!debts.length || extra < 0) return b4Fail(ids, msg, 'x');
  const a = dsnSim(debts, extra, meth), o = dsnSim(debts, extra, meth === 'snow' ? 'aval' : 'snow');
  if(!a || !o) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const L = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), f2 = x => new Intl.NumberFormat(L, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100 + 1e-9) / 100);
  const ai = Math.round(a.int * 100) / 100, oi = Math.round(o.int * 100) / 100;
  setT('dsnMonths', String(a.mo)); setT('dsnYears', new Intl.NumberFormat(L, {maximumFractionDigits: 1}).format(a.mo / 12));
  setT('dsnInt', f2(ai)); setT('dsnTot', f2(a.paid)); setT('dsnOrder', a.done.join(' → '));
  setT('dsnAlt', f2(oi)); setT('dsnDiff', f2(oi - ai));
}
[['dsn', dsnCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
