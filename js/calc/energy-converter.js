/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
document.addEventListener('click', e => {
  const sw = e.target && e.target.closest && e.target.closest('[data-b5swap]'); if(!sw) return;
  const k = sw.dataset.b5swap, mode = $(k + 'Mode'), inp = $(k + 'In'), out = $(k + 'Out');
  if(!mode || !inp || !out || out.textContent === '—') return;
  inp.value = out.textContent; mode.value = mode.value === 'enc' ? 'dec' : 'enc';
  inp.dispatchEvent(new Event('input', {bubbles: true}));
});
const U4_UNITS = {kwh: {ru: 'кВт·ч'}, gb: {fr: 'Go', ru: 'ГБ'}, mb: {fr: 'Mo', ru: 'МБ'}};
function u4U(k){ const m = U4_UNITS[k] || {}; return m[pageLangCode()] || {kwh: 'kWh', gb: 'GB', mb: 'MB'}[k]; }
function u4Big(x){ const a = Math.abs(x); if(a !== 0 && (a >= 1e15 || a < 1e-6)){ const p = x.toExponential(6).replace(/\.?0+e/, 'e').split('e'), d = (p[0].split('.')[1] || '').length, sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); return '\u2066' + uxN(+p[0], d) + ' × 10' + sup + '\u2069'; } return uxN(x, 6); }
function u4Sep(){ return uxN(1.5, 1).indexOf(',') >= 0 ? (pageLangCode() === 'fr' ? '\u202f; ' : '; ') : ', '; }
function enbCalc(){
  if(!$('enb')) return; const ids = ['enbM', 'enbK', 'enbDay', 'enbY'], W = uxV('enbW'), H = uxV('enbH'), P = uxV('enbP');
  if(!(W > 0 && H > 0 && H <= 24 && P >= 0)) return uxDash(ids);
  const k = W * H / 1000, c = k * P;
  setT('enbK', uxN(k, 3) + ' ' + u4U('kwh')); setT('enbDay', u2F(c, 2)); setT('enbM', u2F(c * 30, 2)); setT('enbY', u2F(c * 365, 2));
}
function pydCalc(){
  if(!$('pyd')) return; const ids = ['pydD', 'pydM', 'pydDel', 'pydAng'], v = ['pydX1', 'pydY1', 'pydX2', 'pydY2'].map(uxV);
  if(v.some(x => !isFinite(x))) return uxDash(ids);
  const dx = v[2] - v[0], dy = v[3] - v[1], s = u4Sep();
  setT('pydD', uxN(Math.hypot(dx, dy), 6)); setT('pydM', '(' + uxN((v[0] + v[2]) / 2, 6) + s + uxN((v[1] + v[3]) / 2, 6) + ')');
  setT('pydDel', 'Δx = ' + uxN(dx, 6) + ' · Δy = ' + uxN(dy, 6)); setT('pydAng', (dx || dy) ? uxN(Math.atan2(dy, dx) * 180 / Math.PI, 2) + '°' : '—');
}
function ciaCalc(){
  if(!$('cia')) return; const ids = ['ciaL', 'ciaS', 'ciaC', 'ciaSeg'], r = uxV('ciaR'), A = uxV('ciaA');
  if(!(r > 0 && A > 0 && A <= 360)) return uxDash(ids);
  const t = A * Math.PI / 180, S = 0.5 * r * r * t;
  setT('ciaL', uxN(r * t, 4)); setT('ciaS', uxN(S, 4)); setT('ciaC', uxN(2 * r * Math.sin(t / 2), 4)); setT('ciaSeg', uxN(S - 0.5 * r * r * Math.sin(t), 4));
}
function wgsCalc(){
  if(!$('wgs')) return; const ids = ['wgsMo', 'wgsWk', 'wgsTwo', 'wgsPct'], T = uxV('wgsT'), S = isFinite(uxV('wgsS')) ? uxV('wgsS') : 0, M = uxV('wgsM');
  if(!(T > 0 && S >= 0 && M >= 1)) return uxDash(ids);
  const mo = Math.max(0, T - S) / M;
  setT('wgsMo', u2F(mo, 2)); setT('wgsWk', u2F(mo * 12 / 52, 2)); setT('wgsTwo', u2F(mo / 2, 2)); setT('wgsPct', u2P(Math.min(100, S / T * 100), 1));
}
function ipdCalc(){
  if(!$('ipd')) return; const ids = ['ipdC', 'ipdM', 'ipdU', 'ipdN'], H = uxV('ipdH'), P = uxV('ipdP');
  if(!(H >= 1 && H <= 2147483646 && Number.isInteger(H))) return uxDash(ids);
  const bits = Math.ceil(Math.log2(H + 2) - 1e-12), p = 32 - bits, m = [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, p - i * 8)); return 256 - Math.pow(2, 8 - b); });
  setT('ipdC', '/' + p); setT('ipdM', m.join('.')); setT('ipdU', uxN(Math.pow(2, bits) - 2, 0));
  setT('ipdN', (Number.isInteger(P) && P >= 0 && P <= 30) ? uxN(p >= P ? Math.pow(2, p - P) : 0, 0) : '—');
}
function dcpCalc(){
  if(!$('dcp')) return; const ids = ['dcpP', 'dcpO', 'dcpE', 'dcpZ'], N = uxV('dcpN'), S = uxV('dcpS'), K = uxV('dcpK');
  if(!(Number.isInteger(N) && N >= 1 && N <= 1000 && Number.isInteger(S) && S >= 2 && S <= 1000 && Number.isInteger(K) && K >= 0 && K <= N)) return uxDash(ids);
  const p = 1 / S, lr = Math.log(p / (1 - p)); let lp = N * Math.log(1 - p), P = 0;
  for(let i = 0; i <= N; i++){ if(i >= K) P += Math.exp(lp); lp += Math.log((N - i) / (i + 1)) + lr; }
  P = Math.min(1, P); const Z = Math.pow(1 - p, N), d = x => x > 0 && x < 0.01 ? 6 : 2;
  setT('dcpP', u2P(P * 100, d(P * 100))); setT('dcpO', P > 0 ? uxN(1 / P, 2) : '—'); setT('dcpE', uxN(N / S, 2)); setT('dcpZ', u2P(Z * 100, d(Z * 100)));
}
function exhCalc(){
  if(!$('exh')) return; const ids = ['exhX', 'exhLo', 'exhHi', 'exhL'], b = uxV('exhB'), y = uxV('exhY');
  if(!(b > 0 && b !== 1 && y > 0)) return uxDash(ids);
  let x = Math.log(y) / Math.log(b); if(Math.abs(x - Math.round(x)) < 1e-9) x = Math.round(x);
  const lo = Math.floor(x), hi = Number.isInteger(x) ? x + 1 : Math.ceil(x), bs = uxN(b, 6), pw = n => bs + '^' + uxN(n, 0).replace('−', '-').replace('-', '−') + ' = ' + u4Big(Math.pow(b, n));
  setT('exhX', uxN(x, 6)); setT('exhLo', pw(lo)); setT('exhHi', pw(hi)); setT('exhL', uxN(Math.log10(y), 6));
}
function fdpCalc(){
  if(!$('fdp')) return; const ids = ['fdpM', 'fdpK', 'fdpF', 'fdpS'], A = uxV('fdpA'), P = uxV('fdpP'), u = {fed: 4200, kir: 175, m2: 1}[$('fdpU').value];
  if(!(A > 0 && P > 0 && u)) return uxDash(ids);
  const pm = P / (A * u);
  setT('fdpM', u2F(pm, 2)); setT('fdpK', u2F(pm * 175, 2)); setT('fdpF', u2F(pm * 4200, 2)); setT('fdpS', u2F(pm * 175 / 24, 2));
}
function rpsCalc(){
  if(!$('rps')) return; const ids = ['rpsR', 'rpsT', 'rpsF', 'rpsX'], A = uxV('rpsA'), V = uxV('rpsV'), Wv = uxV('rpsW'), W = isFinite(Wv) ? Wv : 0, u = $('rpsU').value;
  if(!(A > 0 && V >= 0 && W >= 0 && W <= 100) || (u === 'deg' && V >= 90)) return uxDash(ids);
  const f = u === 'deg' ? 1 / Math.cos(V * Math.PI / 180) : Math.sqrt(1 + Math.pow(V / (u === 'x12' ? 12 : 100), 2)), R = A * f;
  setT('rpsR', u2F(R, 2)); setT('rpsT', u2F(R * (1 + W / 100), 2)); setT('rpsF', uxN(f, 4)); setT('rpsX', u2P((f - 1) * 100, 2));
}
function bwdCalc(){
  if(!$('bwd')) return; const ids = ['bwdMo', 'bwdHr', 'bwdDay', 'bwdMin'], S = uxV('bwdS'), H = uxV('bwdH'), D = uxV('bwdD');
  if(!(S > 0 && H > 0 && H <= 24 && D >= 1)) return uxDash(ids);
  const hr = S * 3600 / 8 / 1000, G = ' ' + u4U('gb');
  setT('bwdHr', uxN(hr, 2) + G); setT('bwdDay', uxN(hr * H, 2) + G); setT('bwdMo', uxN(hr * H * D, 2) + G); setT('bwdMin', uxN(S * 60 / 8, 2) + ' ' + u4U('mb'));
}
const U4_CALCS = {enb: enbCalc, pyd: pydCalc, cia: ciaCalc, wgs: wgsCalc, ipd: ipdCalc, dcp: dcpCalc, exh: exhCalc, fdp: fdpCalc, rps: rpsCalc, bwd: bwdCalc};
function u4All(){ Object.values(U4_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(enb|pyd|cia|wgs|ipd|dcp|exh|fdp|rps|bwd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U4_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u4All);
document.addEventListener('DOMContentLoaded', u4All);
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
