/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function itxSlab(ti, sl){ let t = 0, lo = 0; for(const [up, r] of sl){ if(ti > lo) t += (Math.min(ti, up) - lo) * r; lo = up; } return t; }
function itxSur(ti, tax, sl, old){
  const steps = [[5e6, 0.10], [1e7, 0.15], [2e7, 0.25]].concat(old ? [[5e7, 0.37]] : []);
  let rate = 0, th = 0, rPrev = 0;
  for(const [t, r] of steps){ if(ti > t){ rPrev = rate; rate = r; th = t; } }
  if(!rate) return 0;
  const s = tax * rate, base = itxSlab(th, sl), cap = base * (1 + rPrev) + (ti - th);
  return Math.max(0, Math.min(s, cap - tax));
}
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function ctcTax(ti, nw){
  const NEW = [[4e5, 0], [8e5, 0.05], [12e5, 0.10], [16e5, 0.15], [20e5, 0.20], [24e5, 0.25], [Infinity, 0.30]];
  const OLD = [[25e4, 0], [5e5, 0.05], [10e5, 0.20], [Infinity, 0.30]];
  const sl = nw ? NEW : OLD, s = itxSlab(ti, sl);
  let x = s;
  if(nw){ x = ti <= 12e5 ? Math.max(0, s - 60000) : Math.min(s, ti - 12e5); }
  else if(ti <= 5e5) x = Math.max(0, s - 12500);
  return (x + itxSur(ti, x, sl, !nw)) * 1.04;
}
function ctcCalc(){
  if(!$('ctcC')) return;
  const ids = ['ctcGS', 'ctcEP', 'ctcGr', 'ctcPF', 'ctcTN', 'ctcTO', 'ctcMN', 'ctcMO', 'ctcYN', 'ctcBest'], msg = $('ctcMsg');
  const C = b4In('ctcC'), V = b4In('ctcV'), bp = b4In('ctcB'), T = b4In('ctcT'), I = b4In('ctcI'), O = b4In('ctcO');
  const pm = $('ctcP').value, gi = $('ctcG').value === 'y';
  if(!(C > 0) || C > 1e10 || !(V >= 0) || !(V < C) || !(bp > 0) || bp > 100 || !(T >= 0) || T > 2500 || !(I >= 0) || !(O >= 0)) return b4Fail(ids, msg, 'x');
  const B = bp / 100 * (C - V), w = B / 12;
  const pf = pm === 'none' ? 0 : Math.round(0.12 * (pm === 'cap' ? Math.min(w, 25000) : w)) * 12;
  const gr = gi ? B * 15 / 312 : 0, G = C - pf - gr, Gf = G - V;
  if(!(Gf - pf - T > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const tn = g => ctcTax(Math.max(0, g - Math.min(75000, g)), true);
  const to = g => ctcTax(Math.max(0, g - Math.min(50000, g) - T - Math.min(150000, pf + I) - O), false);
  const TN = tn(G), TO = to(G), MN = (Gf - pf - T - tn(Gf)) / 12, MO = (Gf - pf - T - to(Gf)) / 12;
  const r = x => dpF(Math.round(x));
  setT('ctcGS', r(G)); setT('ctcEP', r(pf)); setT('ctcGr', r(gr)); setT('ctcPF', r(pf));
  setT('ctcTN', r(TN)); setT('ctcTO', r(TO)); setT('ctcMN', r(MN)); setT('ctcMO', r(MO)); setT('ctcYN', r(G - pf - T - TN));
  const b = $('ctcBest'), d = Math.abs(Math.round(MN) - Math.round(MO));
  setT('ctcBest', d < 1 ? (b.dataset.eq || '=') : ((MN > MO ? b.dataset.n : b.dataset.o) || '').replace('#X#', r(d)));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^ctc[A-Z]/.test(e.target.id || '')) ctcCalc(); }));
document.addEventListener('numera:languagechange', ctcCalc);
document.addEventListener('DOMContentLoaded', ctcCalc);
const ATL_T = [[42,125,248,84,250,496,126,376,744,168,501,991,210,626,1239],[46,137,271,92,274,543,138,411,814,183,545,1080,228,679,1346],[50,149,295,100,298,590,150,447,885,198,590,1169,248,739,1464],[54,161,319,108,322,637,162,483,956,215,641,1269,269,802,1588],[59,176,348,117,349,690,177,527,1045,234,697,1381,292,870,1723],[64,191,378,127,378,749,192,572,1133,254,757,1499,318,948,1877],[70,209,413,139,414,820,208,620,1228,277,826,1635,346,1031,2042],[76,226,449,151,450,891,226,674,1334,301,897,1776,376,1121,2219],[82,244,484,164,489,968,246,733,1452,327,975,1930,409,1219,2414],[90,268,531,178,530,1050,268,799,1582,356,1061,2101,446,1329,2632],[97,289,572,194,578,1145,292,870,1723,388,1156,2290,485,1445,2862],[106,316,626,212,632,1251,318,948,1877,423,1261,2496,529,1577,3122],[116,346,685,231,688,1363,347,1034,2048,462,1377,2727,577,1720,3405],[126,376,744,252,751,1487,379,1129,2237,504,1502,2974,630,1878,3718],[138,411,814,276,823,1629,414,1234,2443,551,1642,3252,689,2053,4066],[151,450,891,302,900,1782,453,1350,2673,602,1794,3553,752,2241,4438],[165,492,974,330,983,1948,495,1475,2921,659,1964,3889,824,2456,4863],[181,539,1068,362,1079,2136,543,1618,3205,722,2152,4261,902,2688,5323],[198,590,1169,396,1180,2337,594,1770,3506,792,2360,4674,990,2950,5843],[218,650,1287,436,1299,2573,654,1949,3860,870,2593,5134,1087,3239,6415],[240,715,1416,480,1430,2833,720,2146,4249,957,2852,5648,1196,3564,7058],[264,787,1558,528,1574,3116,792,2360,4674,1054,3141,6220,1318,3928,7778],[291,867,1717,582,1734,3435,873,2602,5152,1164,3469,6869,1454,4333,8581]];
function apxCalc(){
  if(!$('apx')) return; const ids = ['apxM', 'apxN', 'apxX'], A = uxV('apxA'), D = +$('apxD').value, L = +$('apxL').value;
  if(!(typeof ATL_T !== 'undefined' && A >= 18 && A <= 39 && Math.round(A) === A && A + D <= 40 && L >= 1000 && L <= 5000)) return uxDash(ids);
  const c = (L / 1000 - 1) * 3, now = ATL_T[A - 18][c], later = ATL_T[A + D - 18][c];
  setT('apxM', uxN(later, 0)); setT('apxN', uxN(now, 0)); setT('apxX', uxN(later * 12 * (60 - A - D) - now * 12 * (60 - A), 0));
}
function sgaCalc(){
  if(!$('sga')) return; const ids = ['sgaC', 'sgaP', 'sgaK']; let sc = 0, c = 0;
  for(let k = 1; k <= 4; k++){ const s = uxV('sgaS' + k), w = uxV('sgaW' + k); if(isNaN(s) && isNaN(w)) continue; if(!(s >= 0 && s <= 10 && w > 0 && w < 100)) return uxDash(ids); sc += s * w; c += w; }
  if(!(c > 0)) return uxDash(ids);
  const g = sc / c; setT('sgaC', u2F(g, 2)); setT('sgaP', u2F(g * 9.5, 2) + '\u00a0%'); setT('sgaK', uxN(c, 1));
}
function hkxCalc(){
  if(!$('hkx')) return; const ids = ['hkxN', 'hkxM', 'hkxR'], C = uxV('hkxC'), H = uxV('hkxH'), I = uxV('hkxI');
  if(!(C > 0 && C < 1e11 && H > -100 && H <= 500 && I > -50 && I <= 100)) return uxDash(ids);
  setT('hkxN', uxN(Math.round(C * (1 + H / 100)), 0)); setT('hkxM', uxN(Math.round(C * H / 1200), 0)); setT('hkxR', u2F(((1 + H / 100) / (1 + I / 100) - 1) * 100, 2) + '\u00a0%');
}
function epxCalc(){
  if(!$('epx')) return; const ids = ['epxP', 'epxW', 'epxN'], S = uxV('epxS'), Y = uxV('epxY'), a = $('epxH').value === 'a';
  if(!(S > 0 && S < 1e8 && Y >= 0 && Y <= 50)) return uxDash(ids);
  const w = a ? S : Math.min(S, 15000), y = Math.floor(Y) + (Y >= 20 ? 2 : 0), p = Y < 10 ? 0 : Math.max(1000, Math.round(w * y / 70));
  setT('epxP', uxN(p, 0)); setT('epxW', uxN(w, 0)); setT('epxN', uxN(y, 0));
}
function gyxCalc(){
  if(!$('gyx')) return; const ids = ['gyxN', 'gyxC', 'gyxD'], S = uxV('gyxS'), Y = uxV('gyxY'), M = uxV('gyxM');
  if(!(S > 0 && S < 1e8 && Y >= 0 && Y <= 60 && Math.round(Y) === Y && M >= 0 && M <= 11 && Math.round(M) === M)) return uxDash(ids);
  const cap = 2000000, cov = Math.min(cap, S * 15 / 26 * (Y + (M >= 6 ? 1 : 0))), non = Math.min(cap, S * 15 / 30 * Y);
  setT('gyxN', uxN(Math.round(non), 0)); setT('gyxC', uxN(Math.round(cov), 0)); setT('gyxD', uxN(Math.round(cov) - Math.round(non), 0));
}
function atxCalc(){
  if(!$('atx')) return; const ids = ['atxN', 'atxJ', 'atxS', 'atxD', 'atxM'], T = uxV('atxT'), D = uxV('atxD0');
  if(!(T >= 0 && T < 1e12 && D >= 0 && D < 1e12)) return uxDash(ids);
  const n = Math.max(0, T - D), due = n >= 10000 ? n : 0, cum = [0.15, 0.45, 0.75, 1].map(f => Math.round(due * f));
  setT('atxN', uxN(Math.round(n), 0)); ['atxJ', 'atxS', 'atxD', 'atxM'].forEach((id, k) => setT(id, uxN(cum[k] - (k ? cum[k - 1] : 0), 0)));
}
function kvxCalc(){
  if(!$('kvx')) return; const ids = ['kvxK', 'kvxF', 'kvxG'], A = uxV('kvxA'), R = uxV('kvxR');
  if(!(A >= 1000 && A < 1e11 && R >= 0 && R <= 30)) return uxDash(ids);
  const f = A * Math.pow(1 + R / 400, 115 / 3);
  setT('kvxK', uxN(2 * A, 0)); setT('kvxF', uxN(Math.round(f), 0)); setT('kvxG', uxN(Math.round(2 * A - f), 0));
}
function lkxCalc(){
  if(!$('lkx')) return; const ids = ['lkxM', 'lkxY', 'lkxD'], L = uxV('lkxL');
  if(!(L > 0 && L < 1e6)) return uxDash(ids);
  setT('lkxM', uxN(Math.round(L * 100000 / 12), 0)); setT('lkxY', uxN(Math.round(L * 100000), 0)); setT('lkxD', uxN(Math.round(L * 100000 / 365), 0));
}
function npxCalc(){
  if(!$('npx')) return; const ids = ['npxS', 'npxE', 'npxN'], C = uxV('npxC'), T = +$('npxT').value;
  if(!(C >= 0 && C < 1e10 && T >= 0)) return uxDash(ids);
  const e = Math.min(C, 50000), s = Math.round(e * T / 100 * 1.04);
  setT('npxS', uxN(s, 0)); setT('npxE', uxN(e, 0)); setT('npxN', uxN(Math.round(C - s), 0));
}
function mrdCalc(){
  if(!$('mrd')) return; const ids = ['mrdT', 'mrdM', 'mrdD'], A = uxV('mrdA'), R = uxV('mrdR') / 100, Q = uxV('mrdQ') / 100;
  if(!(A > 0 && A < 1e10 && R >= 0 && R <= 0.3 && Q >= 0 && Q <= 0.3)) return uxDash(ids);
  const m = Math.round(A * R / 12); let bal = 0, acc = 0;
  for(let k = 1; k <= 60; k++){ bal += 1; acc += bal * Q / 12; if(k % 3 === 0){ bal += acc; acc = 0; } }
  bal += acc; const d = Math.round(m * bal);
  setT('mrdT', uxN(A + d, 0)); setT('mrdM', uxN(m, 0)); setT('mrdD', uxN(d, 0));
}
function scqCalc(){
  if(!$('scq')) return; const ids = ['scqD', 'scqQ', 'scqX'], M = uxV('scqM'), R = uxV('scqR');
  if(!(M > 0 && M < 1e9 && R > 0 && R <= 30)) return uxDash(ids);
  const d = Math.ceil(M * 12 / (R / 100) / 1000 - 1e-9) * 1000;
  setT('scqD', uxN(d, 0)); setT('scqQ', uxN(Math.round(d * R / 400), 0)); setT('scqX', uxN(Math.round(3000000 * R / 1200), 0));
}
function swxCalc(){
  if(!$('swx')) return; const ids = ['swxC', 'swxP', 'swxT'], W = uxV('swxW'), Y = uxV('swxY'), R = uxV('swxR'), G = uxV('swxG');
  if(!(W > 0 && W < 1e10 && Y >= 1 && Y <= 50 && Math.round(Y) === Y && R >= 0 && R <= 30 && G >= 0 && G <= 20)) return uxDash(ids);
  const i = R / 1200; let pv = 0, tot = 0, w = W;
  for(let m = 1; m <= Y * 12; m++){ if(m > 1 && (m - 1) % 12 === 0) w *= 1 + G / 100; pv += w / Math.pow(1 + i, m); tot += w; }
  setT('swxC', uxN(Math.round(pv), 0)); setT('swxP', i > 0 ? uxN(Math.round(W / i), 0) : '—'); setT('swxT', uxN(Math.round(tot), 0));
}
const U19_CALCS = {apx: apxCalc, sga: sgaCalc, hkx: hkxCalc, epx: epxCalc, gyx: gyxCalc, atx: atxCalc, kvx: kvxCalc, lkx: lkxCalc, npx: npxCalc, mrd: mrdCalc, scq: scqCalc, swx: swxCalc};
function u19All(){ Object.values(U19_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(apx|sga|hkx|epx|gyx|atx|kvx|lkx|npx|mrd|scq|swx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U19_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u19All);
document.addEventListener('DOMContentLoaded', u19All);
