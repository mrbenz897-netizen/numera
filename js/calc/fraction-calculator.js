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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && e.target.id === 'frxIn') frxCalc(); }));
[['enc', encCalc], ['fec', fecCalc], ['wch', wchCalc], ['lse', lseCalc], ['rna', rnaCalc], ['frc', frcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
