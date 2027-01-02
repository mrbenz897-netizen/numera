/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const fnSep = () => fnM(1.5, 1).indexOf(',') >= 0 ? '; ' : ', ';
const EGT_PE = 20000;
function egtCalc(){
  if(!$('egt')) return;
  const ids = ['egtTaxable', 'egtTaxY', 'egtTaxM', 'egtEff', 'egtMarg', 'egtNet'], msg = $('egtMsg'), box = $('egtBands');
  const per = $('egtPer').value === 'm' ? 12 : 1, g = fnV('egtGross'), si = fnV('egtSi') || 0, ot = fnV('egtOther') || 0;
  if(!(g > 0) || g > 1e12 || !fnOk(si, 0, 1e12) || !fnOk(ot, 0, 1e12) || si + ot > g){ if(box) box.innerHTML = ''; return b4Fail(ids, msg, 'v'); }
  b4Ok(msg);
  const G = g * per, SI = si * per, OT = ot * per, N = Math.floor(Math.max(0, G - SI - OT - EGT_PE) / 10) * 10;
  const B = egtBands(N), tax = B.reduce((s, b) => s + b.tax, 0);
  setT('egtTaxable', fnM(N, 0)); setT('egtTaxY', fnM(tax)); setT('egtTaxM', fnM(tax / 12)); setT('egtEff', fnP(tax / G * 100));
  setT('egtMarg', fnP(N > 0 ? B[B.length - 1].r : 0, 1)); setT('egtNet', fnM((G - SI - tax) / per));
  if(box){
    const d = box.dataset, row = b => '<tr><td dir="ltr">' + fnM(b.lo, 0) + (b.hi === Infinity ? '+' : ' – ' + fnM(b.hi, 0)) + '</td><td dir="ltr">' + fnP(b.r, 1) + '</td><td dir="ltr">' + fnM(b.amt, 0) + '</td><td dir="ltr">' + fnM(b.tax) + '</td></tr>';
    box.innerHTML = N > 0 ? '<div style="overflow-x:auto"><table class="eng-table"><thead><tr><th>' + hEsc(d.h1) + '</th><th>' + hEsc(d.h2) + '</th><th>' + hEsc(d.h3) + '</th><th>' + hEsc(d.h4) + '</th></tr></thead><tbody>' + B.map(row).join('') + '</tbody></table></div>' : '';
  }
}
const FDN_M2 = {fed: 4200, kir: 175, sahm: 4200 / 576, m2: 1, ha: 10000, acre: 4046.8564224, ft2: 0.09290304};
function fdnCalc(){
  if(!$('fdn')) return;
  const ids = ['fdnFks', 'fdnFed', 'fdnM2', 'fdnHa', 'fdnAc', 'fdnFt2'], msg = $('fdnMsg'), u = $('fdnU').value, fks = u === 'fks';
  ['fdnF', 'fdnK', 'fdnS'].forEach(i => b7Hide(i, !fks)); b7Hide('fdnV', fks);
  let m2;
  if(fks){ const F = fnV('fdnF') || 0, K = fnV('fdnK') || 0, S = fnV('fdnS') || 0; if(!fnOk(F, 0, 1e9) || !fnOk(K, 0, 1e9) || !fnOk(S, 0, 1e9)) return b4Fail(ids, msg, 'v'); m2 = F * 4200 + K * 175 + S * FDN_M2.sahm; }
  else { const V = fnV('fdnV'); if(!fnOk(V, 0, 1e12)) return b4Fail(ids, msg, 'v'); m2 = V * FDN_M2[u]; }
  if(!(m2 > 0)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ts = Math.round(m2 / FDN_M2.sahm * 100) / 100, F = Math.floor(ts / 576 + 1e-9), r = ts - F * 576, K = Math.floor(r / 24 + 1e-9), S = Math.max(0, r - K * 24), d = $('fdnFks').dataset;
  setT('fdnFks', nwNum(F, 0) + ' ' + d.f + ' · ' + nwNum(K, 0) + ' ' + d.k + ' · ' + fnM(S, 2) + ' ' + d.s);
  setT('fdnFed', fnM(m2 / 4200, 4)); setT('fdnM2', fnM(m2, 2) + ' m²'); setT('fdnHa', fnM(m2 / 10000, 4) + ' ha');
  setT('fdnAc', fnM(m2 / FDN_M2.acre, 4)); setT('fdnFt2', fnM(m2 / FDN_M2.ft2, 0) + ' ft²');
}
function sqrCalc(){
  if(!$('sqr')) return;
  const ids = ['sqrRoot', 'sqrSimp', 'sqrNear', 'sqrCube'], msg = $('sqrMsg'), x = fnV('sqrX');
  if(!isFinite(x) || Math.abs(x) > 1e15) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ax = Math.abs(x), r = Math.sqrt(ax), i = x < 0 ? 'i' : '';
  setT('sqrRoot', (x === 0 ? '0' : fnM(r, 10)) + i);
  if(Number.isInteger(ax) && ax >= 1 && ax <= 1e12){
    const [a, b] = sqrSimp(ax), k = Math.floor(Math.sqrt(ax) + 1e-9);
    setT('sqrSimp', '√' + nwNum(ax, 0) + ' = ' + (b === 1 ? nwNum(a, 0) : (a > 1 ? nwNum(a, 0) : '') + '√' + nwNum(b, 0)) + i);
    setT('sqrNear', k * k === ax ? nwNum(ax, 0) + ' = ' + nwNum(k, 0) + '²' : nwNum(k, 0) + '² = ' + nwNum(k * k, 0) + ' < ' + nwNum(ax, 0) + ' < ' + nwNum(k + 1, 0) + '² = ' + nwNum((k + 1) * (k + 1), 0));
  } else { setT('sqrSimp', '—'); setT('sqrNear', '—'); }
  setT('sqrCube', fnM(Math.cbrt(x), 10));
}
function pytCalc(){
  if(!$('pyt')) return;
  const ids = ['pytRes', 'pytArea', 'pytPer', 'pytAngA', 'pytAngB', 'pytH'], msg = $('pytMsg'), s = $('pytSolve').value;
  b7Hide('pytA', s === 'a'); b7Hide('pytB', s === 'b'); b7Hide('pytC', s === 'c');
  let a = fnV('pytA'), b = fnV('pytB'), c = fnV('pytC');
  if(s === 'c'){ if(!(a > 0) || !(b > 0)) return b4Fail(ids, msg, 'v'); c = Math.hypot(a, b); }
  else if(s === 'a'){ if(!(b > 0) || !(c > 0)) return b4Fail(ids, msg, 'v'); if(c <= b) return b4Fail(ids, msg, 'h'); a = Math.sqrt(c * c - b * b); }
  else { if(!(a > 0) || !(c > 0)) return b4Fail(ids, msg, 'v'); if(c <= a) return b4Fail(ids, msg, 'h'); b = Math.sqrt(c * c - a * a); }
  b4Ok(msg);
  const al = Math.atan2(a, b) * 180 / Math.PI;
  setT('pytRes', s + ' = ' + fnM({a, b, c}[s], 4)); setT('pytArea', fnM(a * b / 2, 4)); setT('pytPer', fnM(a + b + c, 4));
  setT('pytAngA', 'α = ' + fnM(al, 2) + '°'); setT('pytAngB', 'β = ' + fnM(90 - al, 2) + '°'); setT('pytH', fnM(a * b / c, 4));
}
const sloDec = x => { const s = String(x); return s.indexOf('e') >= 0 ? 99 : (s.split('.')[1] || '').length; };
const sloGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
function sloCalc(){
  if(!$('slo')) return;
  const ids = ['sloM', 'sloFrac', 'sloAng', 'sloGrade', 'sloDist', 'sloEq', 'sloMid'], msg = $('sloMsg');
  const x1 = fnV('sloX1'), y1 = fnV('sloY1'), x2 = fnV('sloX2'), y2 = fnV('sloY2');
  if(![x1, y1, x2, y2].every(isFinite)) return b4Fail(ids, msg, 'v');
  if(x1 === x2 && y1 === y2) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const dx = x2 - x1, dy = y2 - y1, sep = fnSep();
  setT('sloDist', fnM(Math.hypot(dx, dy), 4)); setT('sloMid', '(' + fnM((x1 + x2) / 2, 4) + sep + fnM((y1 + y2) / 2, 4) + ')');
  $('sloM').dir = dx === 0 ? 'auto' : 'ltr';
  if(dx === 0){ setT('sloM', $('sloM').dataset.u || '—'); setT('sloFrac', '—'); setT('sloAng', '90°'); setT('sloGrade', '—'); setT('sloEq', 'x = ' + fnM(x1, 4)); return; }
  const m = dy / dx, b = y1 - m * x1, k = Math.max(sloDec(x1), sloDec(x2), sloDec(y1), sloDec(y2));
  setT('sloM', fnM(m, 6)); setT('sloAng', fnM(Math.atan(m) * 180 / Math.PI, 2) + '°'); setT('sloGrade', fnP(m * 100, 2));
  if(k <= 6){ const p = Math.pow(10, k), N = Math.round(dy * p), D = Math.round(dx * p), g = sloGcd(N, D) || 1, sg = (N < 0) !== (D < 0) && N !== 0 ? '−' : '';
    setT('sloFrac', Math.abs(D / g) === 1 ? sg + nwNum(Math.abs(N / g), 0) : sg + nwNum(Math.abs(N / g), 0) + '/' + nwNum(Math.abs(D / g), 0)); }
  else setT('sloFrac', '—');
  const mt = m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : fnM(m, 4)) + 'x', bt = Math.abs(b) < 1e-12 ? '' : (mt ? (b < 0 ? ' − ' : ' + ') + fnM(Math.abs(b), 4) : fnM(b, 4));
  setT('sloEq', 'y = ' + (mt + bt || '0'));
}
const EXN_SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻'};
const exnSci = (mant, ex) => fnM(mant, 9) + ' × 10' + String(ex).split('').map(ch => EXN_SUP[ch] || ch).join('');
function exnCalc(){
  if(!$('exn')) return;
  const ids = ['exnRes', 'exnSci', 'exnExact', 'exnLog'], msg = $('exnMsg'), b = fnV('exnB'), e = fnV('exnE');
  if(!isFinite(b) || !isFinite(e) || Math.abs(e) > 1e6) return b4Fail(ids, msg, 'v');
  if(b === 0 && e < 0) return b4Fail(ids, msg, 'z');
  if(b < 0 && !Number.isInteger(e)) return b4Fail(ids, msg, 'n');
  b4Ok(msg);
  const neg = b < 0 && Math.abs(e % 2) === 1, L = b === 0 ? NaN : e * Math.log10(Math.abs(b)), r = Math.pow(b, e);
  let ex = Math.floor(L), mant = Math.pow(10, L - ex) * (neg ? -1 : 1);
  if(Math.abs(mant) >= 9.9999999995){ mant /= 10; ex += 1; }
  const big = !isFinite(r) || (r === 0 && b !== 0) || L > 15 || L < -6;
  setT('exnRes', b === 0 ? (e === 0 ? '1' : '0') : big || Math.abs(r) < 1e-6 ? exnSci(mant, ex) : fnM(r, 10));
  setT('exnSci', b === 0 ? (e === 0 ? '1' : '0') : exnSci(mant, ex));
  setT('exnLog', isFinite(L) ? fnM(L, 6) : '—');
  let exact = '—';
  if(Number.isInteger(b) && Number.isInteger(e) && Math.abs(b) <= 1e15 && b !== 0 && (Math.abs(L) <= 3000)){
    const p = BigInt(b) ** BigInt(Math.abs(e)), s = (p < 0n ? '−' : '') + (p < 0n ? -p : p).toString();
    exact = e >= 0 ? s : (p < 0n ? '−1/' + (-p).toString() : '1/' + s);
  }
  setT('exnExact', exact);
}
function cinCalc(){
  if(!$('cin')) return;
  const ids = ['cinInt', 'cinMoe', 'cinSe', 'cinCrit', 'cinLo', 'cinHi'], msg = $('cinMsg'), mode = $('cinMode').value;
  const mean = fnV('cinMean'), sd = fnV('cinSd'), n = fnV('cinN'), lvl = Number($('cinLvl').value);
  if(!isFinite(mean) || !(sd > 0) || !Number.isInteger(n) || n < (mode === 't' ? 2 : 1) || n > 1e9 || !fnOk(lvl, 50, 99.99)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const se = sd / Math.sqrt(n), p = 1 - (1 - lvl / 100) / 2;
  const crit = mode === 'z' ? b6Inv(z => b6Phi(z), p, 0, 40) : b6Inv(t => b6Tcdf(t, n - 1), p, 0, 1e4), moe = crit * se;
  setT('cinInt', fnM(mean - moe, 4) + ' … ' + fnM(mean + moe, 4)); setT('cinMoe', '± ' + fnM(moe, 4)); setT('cinSe', fnM(se, 4));
  setT('cinCrit', (mode === 'z' ? 'z* = ' : 't* = ') + fnM(crit, 4) + (mode === 't' ? ' (df = ' + nwNum(n - 1, 0) + ')' : ''));
  setT('cinLo', fnM(mean - moe, 4)); setT('cinHi', fnM(mean + moe, 4));
}
[['egt', egtCalc], ['fdn', fdnCalc], ['sqr', sqrCalc], ['pyt', pytCalc], ['slo', sloCalc], ['exn', exnCalc], ['cin', cinCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
