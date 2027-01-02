/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
const b19Sig = x => { if(x === 0) return '0'; const a = Math.abs(x); if(a >= 1e15 || a < 1e-6){ const p = x.toExponential(4).split('e'), sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return '\u2066' + fnM(+p[0], 4) + ' × 10' + sup + '\u2069'; } return fnM(x, Math.max(0, Math.min(10, 5 - Math.floor(Math.log10(a))))); };
const b20Z = id => { const v = b19Num(id); return isNaN(v) ? 0 : v; };
function b20Conv(pfx, F, outs, lo){
  if(!$(pfx)) return;
  const ids = Object.keys(outs), msg = $(pfx + 'Msg');
  const v = fnV(pfx + 'Val'), f = $(pfx + 'From').value;
  if(!fnOk(v, lo, 1e18) || !F[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const base = v * F[f];
  ids.forEach(i => setT(i, b19Sig(base / F[outs[i][0]]) + ' ' + outs[i][1]));
  return base;
}
const B21EN = {J: 1, kJ: 1e3, MJ: 1e6, Wh: 3600, kWh: 3.6e6, cal: 4.184, kcal: 4184, Btu: 1055.05585262, ftlbf: 1.3558179483314004, eV: 1.602176634e-19, therm: 1.054804e8};
function encCalc(){
  b20Conv('enc', B21EN, {encJ: ['J', 'J'], encKj: ['kJ', 'kJ'], encMj: ['MJ', 'MJ'], encWh: ['Wh', 'Wh'], encKwh: ['kWh', 'kWh'], encCal: ['cal', 'cal'], encKcal: ['kcal', 'kcal'],
    encBtu: ['Btu', 'Btu'], encFtlbf: ['ftlbf', 'ft·lbf'], encEv: ['eV', 'eV'], encTherm: ['therm', 'thm']}, 0);
}
const B21KUS = 1.609344 / 3.785411784, B21KUK = 1.609344 / 4.54609;
function fecCalc(){
  if(!$('fec')) return;
  const ids = ['fecMpgUs', 'fecMpgUk', 'fecL100', 'fecKml', 'fecGal'], msg = $('fecMsg');
  const v = fnV('fecVal'), f = $('fecFrom').value;
  const kml = f === 'mpgus' ? v * B21KUS : f === 'mpguk' ? v * B21KUK : f === 'l100' ? 100 / v : f === 'kml' ? v : NaN;
  if(!fnOk(v, 1e-9, 1e6) || !isFinite(kml) || kml <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const us = kml / B21KUS;
  setT('fecMpgUs', fnM(us, 2) + ' mpg'); setT('fecMpgUk', fnM(kml / B21KUK, 2) + ' mpg'); setT('fecL100', fnM(100 / kml, 2) + ' L/100 km');
  setT('fecKml', fnM(kml, 2) + ' km/L'); setT('fecGal', fnM(100 / us, 2) + ' gal/100 mi');
}
const B21WV = {kmh: 1 / 1.609344, mph: 1, ms: 1 / 0.44704, kn: 1.852 / 1.609344};
function wchCalc(){
  if(!$('wch')) return;
  const ids = ['wchWc', 'wchWc2', 'wchDiff', 'wchWind'], msg = $('wchMsg');
  const tu = $('wchTu').value, vu = $('wchVu').value, t = fnV('wchT'), v = fnV('wchV');
  if(!fnOk(t, -100, 200) || !fnOk(v, 0, 1000) || !B21WV[vu] || (tu !== 'c' && tu !== 'f')) return b4Fail(ids, msg, 'v');
  const T = tu === 'c' ? t * 9 / 5 + 32 : t, V = v * B21WV[vu];
  if(T > 50 + 1e-9 || V <= 3) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const p = Math.pow(V, 0.16), W = 35.74 + 0.6215 * T - 35.75 * p + 0.4275 * T * p, Wc = (W - 32) * 5 / 9;
  const main = tu === 'c' ? Wc : W, other = tu === 'c' ? W : Wc, u1 = tu === 'c' ? ' °C' : ' °F', u2 = tu === 'c' ? ' °F' : ' °C';
  setT('wchWc', fnM(main, 1) + u1); setT('wchWc2', fnM(other, 1) + u2); setT('wchDiff', fnM(t - main, 1) + u1);
  setT('wchWind', fnM(V, 1) + ' mph / ' + fnM(V * 1.609344, 1) + ' km/h');
}
function lseCalc(){
  if(!$('lse')) return;
  const ids = ['lseAdj', 'lseResV', 'lseDep', 'lseRent', 'lseBase', 'lsePay', 'lseTotal', 'lseApr'], msg = $('lseMsg');
  const pr = fnV('lsePrice'), fe = b20Z('lseFees'), dn = b20Z('lseDown'), ms = fnV('lseMsrp'), rs = fnV('lseRes'), n = fnV('lseTerm'), mf = b20Z('lseMf'), tx = b20Z('lseTax');
  if(!fnOk(pr, 1, 1e9) || !fnOk(fe, 0, 1e9) || !fnOk(dn, 0, 1e9) || !fnOk(ms, 1, 1e9) || !fnOk(rs, 0, 100) || !fnOk(n, 1, 120) || !Number.isInteger(n) || !(mf >= 0 && mf < 0.1) || !fnOk(tx, 0, 100)) return b4Fail(ids, msg, 'v');
  const adj = pr + fe - dn, res = ms * rs / 100;
  if(adj <= 0 || res >= adj) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const dep = (adj - res) / n, rent = (adj + res) * mf, base = dep + rent, pay = base * (1 + tx / 100);
  setT('lseAdj', fnM(adj, 2)); setT('lseResV', fnM(res, 2)); setT('lseDep', fnM(dep, 2)); setT('lseRent', fnM(rent, 2)); setT('lseBase', fnM(base, 2));
  setT('lsePay', fnM(pay, 2)); setT('lseTotal', fnM(pay * n + dn, 2)); setT('lseApr', '≈ ' + fnM(mf * 2400, 2) + ' %');
}
function rnaCalc(){
  if(!$('rna')) return;
  const ids = ['rnaMonthly', 'rnaMax', 'rnaRent', 'rnaYear', 'rnaSevere', 'rnaLeft'], msg = $('rnaMsg');
  const inc = fnV('rnaInc'), per = $('rnaPer').value, pct = fnV('rnaPct'), ut = b20Z('rnaUtil'), dt = b20Z('rnaDebt');
  if(!fnOk(inc, 1, 1e10) || (per !== 'y' && per !== 'm') || !fnOk(pct, 1, 100) || !fnOk(ut, 0, 1e9) || !fnOk(dt, 0, 1e9)) return b4Fail(ids, msg, 'v');
  const m = per === 'y' ? inc / 12 : inc, mx = m * pct / 100, rent = mx - ut;
  if(rent <= 0) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  setT('rnaMonthly', fnM(m, 2)); setT('rnaMax', fnM(mx, 2)); setT('rnaRent', fnM(rent, 2)); setT('rnaYear', fnM(rent * 12, 2));
  setT('rnaSevere', fnM(m * 0.5, 2)); setT('rnaLeft', fnM(m - mx - dt, 2));
}
function b21Fr(s){
  s = String(s || '').trim().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, ' ');
  let m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if(m){ const w = +m[2], a = +m[3], b = +m[4]; if(b === 0) return 'z'; return b21Norm((m[1] ? -1 : 1) * (w * b + a), b); }
  m = s.match(/^(-?\d+)\/(-?\d+)$/);
  if(m){ const a = +m[1], b = +m[2]; if(b === 0) return 'z'; return b21Norm(a, b); }
  m = s.match(/^-?\d+$/);
  if(m) return b21Norm(+s, 1);
  return null;
}
function b21Norm(n, d){ if(d < 0){ n = -n; d = -d; } if(!(Math.abs(n) < 1e12 && d < 1e12)) return null; const g = b21Gcd(n, d); return [n / g, d / g]; }
function frcCalc(){
  if(!$('frc')) return;
  const ids = ['frcRes', 'frcMix', 'frcDec', 'frcStep'], msg = $('frcMsg');
  const A = b21Fr($('frcA').value), B = b21Fr($('frcB').value), op = $('frcOp').value;
  if(A === 'z' || B === 'z') return b4Fail(ids, msg, 'z');
  if(!A || !B || ['add', 'sub', 'mul', 'div'].indexOf(op) < 0) return b4Fail(ids, msg, 'v');
  if(op === 'div' && B[0] === 0) return b4Fail(ids, msg, 'z');
  const [a, b] = A, [c, d] = B, sym = {add: '+', sub: '−', mul: '×', div: '÷'}[op];
  let n, q, step = b21S(A) + ' ' + sym + ' ' + b21S(B) + ' = ';
  if(op === 'add' || op === 'sub'){
    const L = b / b21Gcd(b, d) * d, x = a * (L / b), y = c * (L / d);
    n = op === 'add' ? x + y : x - y; q = L;
    step += (x + '/' + L + ' ' + sym + ' ' + y + '/' + L).replace(/(^|\s)-/g, '$1−') + ' = ' + (n + '/' + L).replace(/^-/, '−');
  } else if(op === 'mul'){ n = a * c; q = b * d; step += (n + '/' + q).replace(/^-/, '−'); }
  else { n = a * d; q = b * c; if(q < 0){ n = -n; q = -q; } step += b21S(A) + ' × ' + b21S([d * Math.sign(c), Math.abs(c)]) + ' = ' + (n + '/' + q).replace(/^-/, '−'); }
  const R = b21Norm(n, q);
  if(!R) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  if(R[0] !== n || R[1] !== q) step += ' = ' + b21S(R);
  setT('frcRes', b21S(R)); setT('frcMix', b21Mix(R)); setT('frcDec', fnM(R[0] / R[1], 6)); setT('frcStep', step);
}
[['enc', encCalc], ['fec', fecCalc], ['wch', wchCalc], ['lse', lseCalc], ['rna', rnaCalc], ['frc', frcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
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
