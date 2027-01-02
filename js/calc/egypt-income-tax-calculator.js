/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
function szxCalc(){
  if(!$('szx')) return; const ids = ['szxE', 'szxI', 'szxM'], L = uxV('szxL'), A = uxV('szxA');
  if(!(L >= 8 && L <= 40 && A >= 0 && A <= 3)) return uxDash(ids);
  const ins = L + A; setT('szxI', u2F(ins, 1)); setT('szxE', uxN(Math.round(ins * 1.5 * 2) / 2, 1)); setT('szxM', uxN(Math.round(L * 10), 0));
}
function egxCalc(){
  if(!$('egx')) return; const ids = ['egxR', 'egxN', 'egxV'], S = uxV('egxS'), R = uxV('egxP') / 100, I = uxV('egxI') / 100;
  if(!(S > 0 && S < 1e10 && R > -1 && R < 10 && I > -1 && I < 10)) return uxDash(ids);
  setT('egxN', u2F(S * (1 + R), 2)); setT('egxR', u2F(((1 + R) / (1 + I) - 1) * 100, 2) + '\u00a0%'); setT('egxV', u2F(S * (1 + R) / (1 + I), 2));
}
function efxCalc(){
  if(!$('efx')) return; const ids = ['efxP', 'efxT', 'efxL', 'efxK'], D = uxV('efxD'), C = uxV('efxC'), P = uxV('efxR'), N = uxV('efxN');
  if(!(D > 0 && D < 1e6 && C > 0 && C < 100 && P > 0 && P < 1e4 && N >= 1 && N <= 50)) return uxDash(ids);
  const l = D * C / 100, t = l * P;
  setT('efxL', u2F(l, 1)); setT('efxT', u2F(t, 2)); setT('efxP', u2F(t / Math.round(N), 2)); setT('efxK', u2F(t / D, 2));
}
function joxCalc(){
  if(!$('jox')) return; const ids = ['joxE', 'joxR', 'joxN', 'joxC'], W = uxV('joxW');
  if(!(W > 0 && W < 1e8)) return uxDash(ids);
  const b = Math.min(W, 3733), e = b * 0.075, r = b * 0.1425;
  setT('joxE', u2F(e, 2)); setT('joxR', u2F(r, 2)); setT('joxN', u2F(W - e, 2)); setT('joxC', u2F(W + r, 2));
}
function moxCalc(){
  if(!$('mox')) return; const ids = ['moxT', 'moxC', 'moxA', 'moxN', 'moxE'], G = uxV('moxG');
  if(!(G > 0 && G < 1e8)) return uxDash(ids);
  const b = Math.min(G, 6000), c = b * 0.0448, a = G * 0.0226, e = b * 0.0898 + G * (0.064 + 0.0411 + 0.016);
  setT('moxC', u2F(c, 2)); setT('moxA', u2F(a, 2)); setT('moxT', u2F(c + a, 2)); setT('moxN', u2F(G - c - a, 2)); setT('moxE', u2F(e, 2));
}
function sexCalc(){
  if(!$('sex')) return; const ids = ['sexC', 'sexK', 'sexN'], W = uxV('sexW'), H = uxV('sexH'), D = uxV('sexD'), P = uxV('sexP'), Q = uxV('sexQ');
  if(!(W > 0 && W < 1e6 && H > 0 && H <= 24 && D > 0 && D <= 366 && P >= 0 && P < 10 && Q >= 0 && Q < 10)) return uxDash(ids);
  const k = W / 1000 * H * D; setT('sexK', u2F(k, 1)); setT('sexC', u2F(k * P, 2)); setT('sexN', u2F(k * Q, 2));
}
function nsgCalc(){
  if(!$('nsg')) return; const ids = ['nsgG', 'nsgD', 'nsgY'], N = uxV('nsgN'), D = uxV('nsgP') / 100;
  if(!(N > 0 && N < 1e10 && D >= 0 && D < 0.9)) return uxDash(ids);
  const g = N / (1 - D); setT('nsgG', u2F(g, 2)); setT('nsgD', u2F(g - N, 2)); setT('nsgY', u2F(g * 12, 2));
}
function ihxCalc(){
  if(!$('ihx')) return; const ids = ['ihxS', 'ihxP', 'ihxR'], E = uxV('ihxE'), A = uxV('ihxA'), B = uxV('ihxB');
  if(!(E > 0 && E < 1e13 && A > 0 && B > 0 && A <= B && B <= 1000)) return uxDash(ids);
  const s = E * A / B; setT('ihxS', u2F(s, 2)); setT('ihxP', u2F(A / B * 100, 2) + '\u00a0%'); setT('ihxR', u2F(E - s, 2));
}
function pprCalc(){
  if(!$('ppr')) return; const ids = ['pprT', 'pprA', 'pprB'], C = uxV('pprC'), R = uxV('pprR') / 100, L = uxV('pprL') / 100, H = uxV('pprH') / 100;
  if(!(C > 0 && C < 1e13 && R >= 0 && R <= 0.5 && L >= 0 && L <= 0.5 && H >= 0 && H <= 1)) return uxDash(ids);
  const t = C * Math.min(R, L); setT('pprT', u2F(t, 2)); setT('pprA', u2F(t * H, 2)); setT('pprB', u2F(t * (1 - H), 2));
}
function sdxCalc(){
  if(!$('sdx')) return; const ids = ['sdxP', 'sdxT', 'sdxF'], I = uxV('sdxI'), M = uxV('sdxM'), R = uxV('sdxR') / 100;
  if(!(I > 0 && I < 1e9 && M >= 1 && M <= 600 && R >= 0 && R < 1)) return uxDash(ids);
  const t = I * Math.round(M), p = t / (1 + R * Math.round(M) / 12);
  setT('sdxP', u2F(p, 2)); setT('sdxT', u2F(t, 2)); setT('sdxF', u2F(t - p, 2));
}
const U21_CALCS = {szx: szxCalc, egx: egxCalc, efx: efxCalc, jox: joxCalc, mox: moxCalc, sex: sexCalc, nsg: nsgCalc, ihx: ihxCalc, ppr: pprCalc, sdx: sdxCalc};
function u21All(){ Object.values(U21_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(szx|egx|efx|jox|mox|sex|nsg|ihx|ppr|sdx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U21_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u21All);
document.addEventListener('DOMContentLoaded', u21All);
