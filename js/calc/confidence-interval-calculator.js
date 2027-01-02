/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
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
function u9Int(id){ const v = uxV(id); return Number.isInteger(v) ? v : NaN; }
function wlxCalc(){
  if(!$('wlx')) return; const ids = ['wlxS', 'wlxSl', 'wlxPr', 'wlxR'], ft = $('wlxU').value === 'ft';
  const k = ft ? 30.48 : 100, ki = ft ? 2.54 : 1, L = uxV('wlxL') * k, W = uxV('wlxW') * k, rw = uxV('wlxRw') * ki, rl = uxV('wlxRl') * k;
  const rr = $('wlxP').value === '' ? 0 : uxV('wlxP') * ki;
  if(!(L > 0 && W > 0 && rw > 0 && rl > 0 && rr >= 0 && L < 1e6 && W < 1e6)) return uxDash(ids);
  let s = W + (ft ? 10.16 : 10); if(rr > 0) s = Math.ceil(s / rr - 1e-9) * rr;
  const n = Math.ceil(L / rw - 1e-9), pr = Math.floor(rl / s + 1e-9);
  setT('wlxS', uxN(n, 0)); setT('wlxSl', u2F(s / k, 2)); setT('wlxPr', uxN(pr, 0)); setT('wlxR', pr > 0 ? uxN(Math.ceil(n / pr), 0) : '—');
}
function cbxCalc(){
  if(!$('cbx')) return; const ids = ['cbxN', 'cbxH', 'cbxP'], T = uxV('cbxT'), F = $('cbxF').value === '' ? 0 : uxV('cbxF'), S = $('cbxS').value === '' ? 0 : uxV('cbxS'), K = uxV('cbxK');
  if(!(T >= 0 && F >= 0 && S >= 0 && F + S <= T && T < 1e5)) return uxDash(ids);
  setT('cbxN', uxN(T - F - S, 1)); setT('cbxH', uxN(T - F - S / 2, 1)); setT('cbxP', K > 0 ? u2P(T * 4 / K * 100, 0) : '—');
}
function cixCalc(){
  if(!$('cix')) return; const ids = ['cixS', 'cixI', 'cixZ'], z = {'90': 1.6448536269514722, '95': 1.959963984540054, '99': 2.5758293035489004}[$('cixC').value];
  const E = uxV('cixE') / 100, p = uxV('cixP') / 100, N = $('cixN').value === '' ? 0 : uxV('cixN');
  if(!(z && E > 0 && E < 1 && p > 0 && p < 1 && N >= 0)) return uxDash(ids);
  const n0 = z * z * p * (1 - p) / (E * E), n = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
  setT('cixS', uxN(Math.ceil(n - 1e-9), 0)); setT('cixI', uxN(Math.ceil(n0 - 1e-9), 0)); setT('cixZ', u2F(z, 3));
}
function shxCalc(){
  if(!$('shx')) return; const ids = ['shxWk', 'shxY', 'shxMo', 'shxE'], R = uxV('shxR'), H = uxV('shxH'), O = $('shxO').value === '' ? 0 : uxV('shxO'), M = uxV('shxM'), W = uxV('shxW');
  if(!(R >= 0 && H >= 0 && O >= 0 && M >= 1 && M <= 5 && W > 0 && W <= 53 && H + O <= 168 && H + O > 0)) return uxDash(ids);
  const wk = R * H + R * M * O;
  setT('shxWk', u2F(wk, 2)); setT('shxY', u2F(wk * W, 2)); setT('shxMo', u2F(wk * W / 12, 2)); setT('shxE', u2F(wk / (H + O), 2));
}
function bdxCalc(){
  if(!$('bdx')) return; const ids = ['bdxD', 'bdxE', 'bdxW', 'bdxH'], m = /^(\d{4})-(\d{2})/.exec($('bdxM').value || ''), hd = uxV('bdxHd');
  const we = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0]}[$('bdxWe').value];
  if(!m || !we || !(+m[2] >= 1 && +m[2] <= 12)) return uxDash(ids);
  const y = +m[1], mo = +m[2], d = new Date(Date.UTC(y, mo, 0)).getUTCDate(); let e = 0;
  for(let i = 1; i <= d; i++) if(we.includes(new Date(Date.UTC(y, mo - 1, i)).getUTCDay())) e++;
  setT('bdxD', uxN(d, 0)); setT('bdxE', uxN(e, 0)); setT('bdxW', uxN(d - e, 0)); setT('bdxH', hd >= 0 && hd <= 24 ? uxN((d - e) * hd, 2) : '—');
}
function u9Gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function ldxCalc(){
  if(!$('ldx')) return; const ids = ['ldxQ', 'ldxR', 'ldxMx', 'ldxD'], A = u9Int('ldxA'), B = u9Int('ldxB');
  if(!(A >= 0 && B >= 1 && A <= 1e12 && B <= 1e9)) return uxDash(ids);
  const q = Math.floor(A / B), r = A % B, g = u9Gcd(r, B), dec = u7Comma() ? ',' : '.';
  setT('ldxQ', uxN(q, 0)); setT('ldxR', uxN(r, 0));
  setT('ldxMx', '\u2066' + (r === 0 ? uxN(q, 0) : (q ? uxN(q, 0) + ' ' : '') + (r / g) + '/' + (B / g)) + '\u2069');
  let s = '', rem = r, seen = new Map(), rep = -1;
  while(rem && s.length < 60){ if(seen.has(rem)){ rep = seen.get(rem); break; } seen.set(rem, s.length); rem *= 10; s += Math.floor(rem / B); rem %= B; }
  const frac = rep >= 0 ? s.slice(0, rep) + '(' + s.slice(rep) + ')' : s + (rem ? '…' : '');
  const dv = uxN(q, 0) + (frac ? dec + frac : ''), de = $('ldxD'); de.dir = 'ltr'; de.style.whiteSpace = dv.length <= 18 ? 'nowrap' : 'normal'; de.style.wordBreak = 'break-all'; setT('ldxD', '\u2066' + dv + '\u2069');
}
function saxCalc(){
  if(!$('sax')) return; const ids = ['saxA2', 'saxV2', 'saxR1', 'saxR2'], A = uxV('saxA'), V = uxV('saxV'), k = uxV('saxK');
  if(!(A > 0 && V > 0 && k > 0 && k < 1e4)) return uxDash(ids);
  setT('saxA2', uxN(A * k * k, 4)); setT('saxV2', uxN(V * k * k * k, 4)); setT('saxR1', uxN(A / V, 4)); setT('saxR2', uxN(A / V / k, 4));
}
function wtxCalc(){
  if(!$('wtx')) return; const ids = ['wtxNow', 'wtxNeed', 'wtxT', 'wtxE'], V = uxV('wtxV'), F = uxV('wtxF'), P = $('wtxP').value === '' ? 0 : uxV('wtxP');
  if(!(V > 0 && F > 0 && P >= 0 && P <= 100 && V < 1e9)) return uxDash(ids);
  const now = V * P / 100, need = V - now;
  setT('wtxNow', uxN(now, 2)); setT('wtxNeed', uxN(need, 2)); setT('wtxT', u9HM(need / F)); setT('wtxE', u9HM(now / F));
}
function ctxCalc(){
  if(!$('ctx')) return; const ids = ['ctxY', 'ctxM', 'ctxS'], H = uxV('ctxH');
  if(!(H > 0 && H <= 136)) return uxDash(ids);
  const P = [[0, 0], [1, 1], [3, 4], [6, 10], [12, 15], [24, 24]]; let t = 24 + (H - 24) / 4 * 12;
  if(H <= 24) for(let i = 1; i < P.length; i++) if(H <= P[i][1]){ t = P[i - 1][0] + (H - P[i - 1][1]) / (P[i][1] - P[i - 1][1]) * (P[i][0] - P[i - 1][0]); break; }
  const r = Math.round(t), st = r < 12 ? 'k' : r < 84 ? 'y' : r <= 120 ? 'm' : 's', ds = ($('cagStage') && $('cagStage').dataset) || {};
  setT('ctxY', uxN(Math.floor(r / 12), 0)); setT('ctxM', uxN(r % 12, 0)); setT('ctxS', ds[st] || st);
}
function pvxCalc(){
  if(!$('pvx')) return; const ids = ['pvxP', 'pvxN', 'pvxI'], d = $('pvxU').value === 'ft' ? 12 : 100;
  const L = uxV('pvxL'), W = uxV('pvxW'), pl = uxV('pvxPl') / d, pw = uxV('pvxPw') / d;
  if(!(L > 0 && W > 0 && pl > 0 && pw > 0 && 2 * pw < Math.min(L, W) && L < 1e5 && W < 1e5)) return uxDash(ids);
  const P = 2 * (L + W);
  setT('pvxP', u2F(P, 2)); setT('pvxN', uxN(Math.ceil((P - 4 * pw) / pl - 1e-9), 0)); setT('pvxI', u2F((L - 2 * pw) * (W - 2 * pw), 2));
}
const U9_CALCS = {wlx: wlxCalc, cbx: cbxCalc, cix: cixCalc, shx: shxCalc, bdx: bdxCalc, ldx: ldxCalc, sax: saxCalc, wtx: wtxCalc, ctx: ctxCalc, pvx: pvxCalc};
function u9All(){ Object.values(U9_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(wlx|cbx|cix|shx|bdx|ldx|sax|wtx|ctx|pvx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U9_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u9All);
document.addEventListener('DOMContentLoaded', u9All);
