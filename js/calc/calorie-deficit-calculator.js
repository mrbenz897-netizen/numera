/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function u3Hex(s){ const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim()); if(!m) return null; let h = m[1]; if(h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function u3ToHex(c){ return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function u3Lum(c){ const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function u3Ratio(a, b){ const x = u3Lum(a), y = u3Lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function u3Hsl(c){ const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if(mx !== mn){ const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function u3Rgb(h, s, l){ if(!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
function u3Ar(n, one, two, few, many){ return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
function ppvCalc(){
  if(!$('ppv')) return; const ids = ['ppvR', 'ppvN', 'ppvPPD', 'ppvV'], P = uxV('ppvP'), D = uxV('ppvD');
  if(!(P > 0 && D > 0)) return uxDash(ids);
  const K = 1 / Math.tan(Math.PI / 10800), dIn = $('ppvU').value === 'cm' ? D / 2.54 : D, R = K / P, N = K / dIn;
  setT('ppvR', uxN(R * 2.54, 1) + ' cm · ' + uxN(R, 1) + ' in'); setT('ppvN', uxN(N, 0) + ' PPI'); setT('ppvPPD', uxN(P * dIn * Math.tan(Math.PI / 180), 1)); setT('ppvV', tr(P >= N ? 'ppvYes' : 'ppvNo'));
}
function dtgCalc(){
  if(!$('dtg')) return; const ids = ['dtgU', 'dtgF', 'dtgf', 'dtgR', 'dtgd', 'dtgt'], d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(($('dtgD').value || '').trim()), t = /^(\d{1,2}):(\d{2})/.exec(($('dtgT').value || '').trim());
  let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){} setT('dtgZ', z || '—');
  if(!d) return uxDash(ids); const ms = new Date(+d[1], +d[2] - 1, +d[3], t ? +t[1] : 0, t ? +t[2] : 0, 0).getTime(); if(!isFinite(ms)) return uxDash(ids);
  const s = Math.floor(ms / 1000); setT('dtgU', String(s)); [['dtgF', 'F'], ['dtgf', 'f'], ['dtgR', 'R'], ['dtgd', 'd'], ['dtgt', 't']].forEach(([i, k]) => setT(i, '<t:' + s + ':' + k + '>'));
}
function stqCalc(){
  if(!$('stq')) return; const ids = ['stqN', 'stqPct', 'stqWk'], D = uxV('stqD'), L = uxV('stqL'), G = uxV('stqG');
  if(!(D > 0 && L > 0)) return uxDash(ids);
  const km = $('stqU').value === 'mi' ? D * 1.609344 : D, Lm = $('stqLU').value === 'in' ? L * 0.0254 : L / 100, N = km * 1000 / Lm;
  setT('stqN', uxN(Math.round(N), 0));
  if(G > 0){ const wk = G * 7 * Lm / 1000; setT('stqPct', u2P(N / G * 100, 0)); setT('stqWk', uxN(wk, 1) + ' km · ' + uxN(wk / 1.609344, 1) + ' mi'); } else { setT('stqPct', '—'); setT('stqWk', '—'); }
}
function prdCalc(){
  if(!$('prd')) return; const ids = ['prdA', 'prdG', 'prdAtm', 'prdPsi'], H = uxV('prdH');
  if(!(H >= 0) || !isFinite(H)) return uxDash(ids);
  const hm = $('prdU').value === 'ft' ? H * 0.3048 : H, g = ($('prdW').value === 'fresh' ? 1000 : 1025) * 9.80665 * hm, a = g + 101325;
  setT('prdA', u2F(a / 1e5, 3) + ' bar'); setT('prdG', u2F(g / 1e5, 3) + ' bar · ' + uxN(g / 1000, 1) + ' kPa'); setT('prdAtm', uxN(a / 101325, 3) + ' atm'); setT('prdPsi', uxN(a / 6894.757293168, 2) + ' psi');
}
function lgxCalc(){
  if(!$('lgx')) return; const ids = ['lgxX', 'lgxN', 'lgxP'], B = uxV('lgxB'), Y = uxV('lgxY'); u2Msg('lgx');
  if(isNaN(B) || isNaN(Y)) return uxDash(ids);
  if(!(B > 0 && B !== 1 && Y > 0)){ uxDash(ids); return u2Msg('lgx', tr('lgxErr')); }
  const x = Math.log(Y) / Math.log(B); setT('lgxX', uxN(x, 6));
  if(B > 1){ let n = Math.ceil(x - 1e-9); if(Math.pow(B, n) < Y * (1 - 1e-12)) n++; setT('lgxN', String(n).replace('-', '−')); setT('lgxP', uxN(Math.pow(B, n), 6)); } else { setT('lgxN', '—'); setT('lgxP', '—'); }
}
function hxkCalc(){
  if(!$('hxk')) return; const ids = ['hxkCmyk', 'hxkComp', 'hxkInv', 'hxkGray'], c = u3Hex($('hxkC').value);
  if(!c) return uxDash(ids);
  const mx = Math.max(...c), mn = Math.min(...c), K = 1 - mx / 255, p = v => Math.round(v * 100) + '%';
  const [C, M, Y] = c.map(v => K >= 1 ? 0 : (1 - v / 255 - K) / (1 - K));
  setT('hxkCmyk', 'C ' + p(C) + ' · M ' + p(M) + ' · Y ' + p(Y) + ' · K ' + p(K)); setT('hxkComp', u3ToHex(c.map(v => mx + mn - v))); setT('hxkInv', u3ToHex(c.map(v => 255 - v)));
  const g = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; setT('hxkGray', u3ToHex([g, g, g]));
}
function bflCalc(){
  if(!$('bfl')) return; const ids = ['bflBF', 'bflM3', 'bflFt3', 'bflPBF', 'bflPM3'], V = uxV('bflV'), P = uxV('bflP'), BFm3 = 0.002359737216;
  if(!(V > 0)) return uxDash(ids);
  const f = {m3: 1 / BFm3, bf: 1, ft3: 12}[$('bflU').value], bf = V * f;
  setT('bflBF', uxN(bf, 2)); setT('bflM3', uxN(bf * BFm3, 4)); setT('bflFt3', uxN(bf / 12, 3));
  if(P > 0){ setT('bflPBF', u2F(P / f, 2)); setT('bflPM3', u2F(P / f / BFm3, 2)); } else { setT('bflPBF', '—'); setT('bflPM3', '—'); }
}
function ccfCalc(){
  if(!$('ccf')) return; const ids = ['ccfS', 'ccfSR', 'ccfNow'], t = u3Hex($('ccfT').value), b = u3Hex($('ccfB').value), T = +$('ccfL').value; u2Msg('ccf');
  if(!t || !b) return uxDash(ids);
  const r0 = u3Ratio(t, b), R = x => uxN(Math.floor(x * 100 + 1e-9) / 100, 2) + ':1'; setT('ccfNow', R(r0));
  if(r0 >= T){ setT('ccfS', u3ToHex(t)); setT('ccfSR', R(r0)); return; }
  const [h, s, l] = u3Hsl(t), dark = u3Lum(b) > 0.18, dirs = dark ? [-1, 1] : [1, -1];
  for(const dir of dirs){ for(let k = 1; k <= 1000; k++){ const L = l + dir * k / 1000; if(L < 0 || L > 1) break; const c = u3Rgb(h, s, L).map(Math.round), r = u3Ratio(c, b);
    if(r >= T){ setT('ccfS', u3ToHex(c)); setT('ccfSR', R(r)); return; } } }
  setT('ccfS', '—'); setT('ccfSR', '—'); u2Msg('ccf', tr('ccfErr'));
}
function cdbCalc(){
  if(!$('cdb')) return; const ids = ['cdbN', 'cdbDate', 'cdbWk', 'cdbAge'], m = +$('cdbM').value, d = uxV('cdbD'), Y = uxV('cdbY');
  if(!(d >= 1 && d <= 31 && d % 1 === 0)) return uxDash(ids);
  const now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); let T = null, y;
  for(y = now.getFullYear(); y <= now.getFullYear() + 8; y++){ const u = Date.UTC(y, m - 1, d); if(new Date(u).getUTCDate() === d && u >= t0){ T = u; break; } }
  if(T === null) return uxDash(ids);
  const n = Math.round((T - t0) / 86400000), w = Math.floor(n / 7), r = n % 7, ar = pageLangCode() === 'ar';
  setT('cdbN', n === 0 ? tr('cdbToday') : uxN(n, 0));
  setT('cdbDate', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(T)));
  if(ar){ const a = w ? u3Ar(w, 'أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعًا') : '', b2 = r || !w ? (r === 0 ? '0 يوم' : u3Ar(r, 'يوم', 'يومان', 'أيام', 'يومًا')) : ''; setT('cdbWk', a && b2 ? a + ' و' + b2 : a || b2); }
  else setT('cdbWk', (w ? w + ' ' + tr('cdbW') + ' ' : '') + (r || !w ? r + ' ' + tr('cdbDd') : '').trim());
  setT('cdbAge', Y > 0 && Y <= y ? String(y - Y) : '—');
}
function trsCalc(){
  if(!$('trs')) return; const ids = ['trsS', 'trsAB', 'trsArea', 'trsP'], a = uxV('trsA'), b = uxV('trsB'), C = uxV('trsC');
  if(!(a > 0 && b > 0 && C > 0 && C < 180)) return uxDash(ids);
  const cr = C * Math.PI / 180, c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(cr)), A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180 / Math.PI;
  setT('trsS', uxN(c, 4)); setT('trsAB', uxN(A, 2) + '° · ' + uxN(180 - A - C, 2) + '°'); setT('trsArea', uxN(0.5 * a * b * Math.sin(cr), 4)); setT('trsP', uxN(a + b + c, 4));
}
const U3_CALCS = {ppv: ppvCalc, dtg: dtgCalc, stq: stqCalc, prd: prdCalc, lgx: lgxCalc, hxk: hxkCalc, bfl: bflCalc, ccf: ccfCalc, cdb: cdbCalc, trs: trsCalc};
function u3All(){ Object.values(U3_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const b16z = v => isFinite(v) ? v : 0;
const B16US = {
  std: {2026: {s: 16100, j: 32200, m: 16100, h: 24150}, 2027: {s: 16600, j: 33200, m: 16600, h: 24925}},
  br: {2026: {s: [12400, 50400, 105700, 201775, 256225, 640600], j: [24800, 100800, 211400, 403550, 512450, 768700],
              m: [12400, 50400, 105700, 201775, 256225, 384350], h: [17700, 67450, 105700, 201750, 256200, 640600]},
       2027: {s: [12800, 52025, 109125, 208325, 264550, 661375], j: [25600, 104050, 218250, 416650, 529100, 793650],
              m: [12800, 52025, 109125, 208325, 264550, 396825], h: [18250, 69650, 109100, 208300, 264550, 661350]}},
  rates: [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37],
  roth: {2026: {s: [153000, 168000], j: [242000, 252000], m: [0, 10000]}, 2027: {s: [158000, 173000], j: [250000, 260000], m: [0, 10000]}}
};
function b16Tax(ti, yr, st){
  const b = B16US.br[yr][st], R = B16US.rates; let tax = 0, prev = 0, mr = R[0];
  for(let i = 0; i < R.length; i++){ const top = i < b.length ? b[i] : Infinity; if(ti > prev){ tax += (Math.min(ti, top) - prev) * R[i]; mr = R[i]; } prev = top; }
  return [Math.round(tax * 100) / 100, mr];
}
function fitCalc(){
  if(!$('fit')) return;
  const ids = ['fitAgi', 'fitDed', 'fitTi', 'fitTax', 'fitNet', 'fitMarg', 'fitEff', 'fitMonthly', 'fitBal'], msg = $('fitMsg');
  const yr = +$('fitYear').value, st = $('fitStatus').value, g = fnV('fitGross'), pre = b16z(fnV('fitPre')), item = b16z(fnV('fitItem')), cr = b16z(fnV('fitCredits')), wh = b16z(fnV('fitWith'));
  if(!fnOk(g, 0, 1e10) || !fnOk(pre, 0, g) || !fnOk(item, 0, 1e10) || !fnOk(cr, 0, 1e9) || !fnOk(wh, 0, 1e10)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const agi = g - pre, std = B16US.std[yr][st], ded = Math.max(std, item), ti = Math.max(0, agi - ded), [tax, mr] = b16Tax(ti, yr, st), net = Math.max(0, tax - cr), bal = wh - net;
  const de = $('fitDed'), be = $('fitBal');
  setT('fitAgi', fnM(agi)); setT('fitDed', fnM(ded) + ' (' + (item > std ? de.dataset.item : de.dataset.std) + ')'); setT('fitTi', fnM(ti));
  setT('fitTax', fnM(tax)); setT('fitNet', fnM(net)); setT('fitMarg', fnP(mr * 100, 0)); setT('fitEff', fnP(g > 0 ? net / g * 100 : 0)); setT('fitMonthly', fnM(net / 12));
  setT('fitBal', bal >= 0 ? be.dataset.refund.replace('%s', fnM(bal)) : be.dataset.owe.replace('%s', fnM(-bal)));
}
function fokCalc(){
  if(!$('fok')) return;
  const ids = ['fokFinal', 'fokEmp', 'fokEr', 'fokGrowth', 'fokY1', 'fokLimit', 'fokMiss', 'fokCap'], msg = $('fokMsg');
  const sal = fnV('fokSalary'), pct = fnV('fokPct'), mt = fnV('fokMatch'), up = fnV('fokMatchUp'), rs = b16z(fnV('fokRaise')), bal0 = b16z(fnV('fokBal')), ret = fnV('fokRet'), age = fnV('fokAge'), ra = fnV('fokRetAge');
  if(!fnOk(sal, 1, 1e9) || !fnOk(pct, 0, 100) || !fnOk(mt, 0, 200) || !fnOk(up, 0, 100) || !fnOk(bal0, 0, 1e10)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 16, 80) || !fnOk(ra, age + 1, 85) || Math.round(age) !== age || Math.round(ra) !== ra) return b4Fail(ids, msg, 'a');
  if(!fnOk(ret, -10, 20) || !fnOk(rs, -10, 20)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const lim = a => 25500 + (a >= 60 && a <= 63 ? 11750 : a >= 50 ? 8500 : 0);
  let bal = bal0, te = 0, tm = 0, capped = false, y1 = null;
  for(let k = 0; k < ra - age; k++){
    const s = sal * Math.pow(1 + rs / 100, k), a = age + k, want = s * pct / 100, e = Math.min(want, lim(a)); if(want > e + 1e-9) capped = true;
    const m = s * Math.min(e / s, up / 100) * mt / 100; if(k === 0) y1 = [e, m];
    bal = bal * (1 + ret / 100) + e + m; te += e; tm += m;
  }
  const miss = pct < up ? sal * (up - pct) / 100 * mt / 100 : 0, me = $('fokMiss'), ce = $('fokCap');
  setT('fokFinal', fnM(bal)); setT('fokEmp', fnM(te)); setT('fokEr', fnM(tm)); setT('fokGrowth', fnM(bal - bal0 - te - tm));
  setT('fokY1', fnM(y1[0]) + ' + ' + fnM(y1[1]) + ' = ' + fnM(y1[0] + y1[1])); setT('fokLimit', fnM(lim(age)));
  setT('fokMiss', miss > 0 ? me.dataset.m.replace('%s', fnM(miss)) : me.dataset.none); setT('fokCap', capped ? ce.dataset.yes : ce.dataset.no);
}
function rthMax(yr, st, magi, comp, age){
  const base = 7500 + (age >= 50 ? 1100 : 0), l1 = Math.min(base, comp), r = B16US.roth[yr][st === 'ms' ? 's' : st];
  const l6 = r[1] - magi; if(l6 <= 0) return [0, 'none'];
  const l7 = r[1] - r[0]; if(l6 >= l7) return [l1, 'full'];
  const l9 = Math.max(200, Math.ceil(l1 * l6 / l7 / 10 - 1e-9) * 10); return [Math.min(l1, l9), 'part'];
}
function rthCalc(){
  if(!$('rth')) return;
  const ids = ['rthMax', 'rthPhase', 'rthExcess', 'rthFinal', 'rthContrib', 'rthGrowth'], msg = $('rthMsg');
  const yr = +$('rthYear').value, st = $('rthStatus').value, magi = fnV('rthMagi'), comp = fnV('rthComp'), age = fnV('rthAge'), want = fnV('rthWant'), bal0 = b16z(fnV('rthBal')), ret = fnV('rthRet'), ra = fnV('rthRetAge');
  if(!fnOk(magi, 0, 1e10) || !fnOk(comp, 0, 1e10) || !fnOk(want, 0, 1e6) || !fnOk(bal0, 0, 1e10)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 16, 90) || !fnOk(ra, age, 100) || Math.round(age) !== age || Math.round(ra) !== ra) return b4Fail(ids, msg, 'a');
  if(!fnOk(ret, -10, 20)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const [mx, ph] = rthMax(yr, st, magi, comp, age), c = Math.min(want, mx), ex = Math.max(0, want - mx), pe = $('rthPhase'), xe = $('rthExcess');
  let bal = bal0; for(let k = 0; k < ra - age; k++) bal = bal * (1 + ret / 100) + c;
  setT('rthMax', fnM(mx)); setT('rthPhase', pe.dataset[ph]);
  setT('rthExcess', ex > 0 ? xe.dataset.x.replace('%s', fnM(ex)).replace('%t', fnM(ex * 0.06)) : xe.dataset.none);
  setT('rthFinal', fnM(bal)); setT('rthContrib', fnM(c * (ra - age))); setT('rthGrowth', fnM(bal - bal0 - c * (ra - age)));
}
function cdcCalc(){
  if(!$('cdc')) return;
  const ids = ['cdcValue', 'cdcInt', 'cdcApy', 'cdcApr', 'cdcAfter', 'cdcMonthly'], msg = $('cdcMsg');
  const P = fnV('cdcDep'), rate = fnV('cdcRate'), type = $('cdcType').value, n = +$('cdcComp').value, t = fnV('cdcTerm'), tx = b16z(fnV('cdcTax'));
  if(!fnOk(P, 0.01, 1e12)) return b4Fail(ids, msg, 'v');
  if(!fnOk(rate, 0, 50) || !fnOk(tx, 0, 60)) return b4Fail(ids, msg, 'r');
  if(!fnOk(t, 1, 600)) return b4Fail(ids, msg, 't');
  b4Ok(msg);
  let apy, apr; if(type === 'apy'){ apy = rate / 100; apr = n * (Math.pow(1 + apy, 1 / n) - 1); } else { apr = rate / 100; apy = Math.pow(1 + apr / n, n) - 1; }
  const v = P * Math.pow(1 + apy, t / 12), i = v - P;
  setT('cdcValue', fnM(v)); setT('cdcInt', fnM(i)); setT('cdcApy', fnP(apy * 100, 3)); setT('cdcApr', fnP(apr * 100, 3)); setT('cdcAfter', fnM(i * (1 - tx / 100))); setT('cdcMonthly', fnM(i / t));
}
function nwtCalc(){
  if(!$('nwt')) return;
  const ids = ['nwtAssets', 'nwtLiab', 'nwtNet', 'nwtEquity', 'nwtLiquid', 'nwtRatio'], msg = $('nwtMsg');
  const A = ['nwtCash', 'nwtInv', 'nwtRet', 'nwtHome', 'nwtCar', 'nwtOther'].map(i => b16z(fnV(i))), Lb = ['nwtMort', 'nwtCarLoan', 'nwtStud', 'nwtCc', 'nwtDebt'].map(i => b16z(fnV(i)));
  if(A.concat(Lb).some(x => !fnOk(x, 0, 1e13))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ta = A.reduce((s, x) => s + x, 0), tl = Lb.reduce((s, x) => s + x, 0);
  setT('nwtAssets', fnM(ta)); setT('nwtLiab', fnM(tl)); setT('nwtNet', fnM(ta - tl)); setT('nwtEquity', fnM(A[3] - Lb[0]));
  setT('nwtLiquid', fnM(A[0] + A[1] - Lb[3] - Lb[4])); setT('nwtRatio', ta > 0 ? fnP(tl / ta * 100, 1) : '—');
}
function efcCalc(){
  if(!$('efc')) return;
  const ids = ['efcMonthly', 'efcTarget', 'efcRange', 'efcGap', 'efcCover', 'efcTime'], msg = $('efcMsg');
  const E = ['efcHousing', 'efcUtil', 'efcFood', 'efcTrans', 'efcIns', 'efcDebt', 'efcOther'].map(i => b16z(fnV(i))), mo = fnV('efcMonths'), have = b16z(fnV('efcHave')), save = b16z(fnV('efcSave'));
  if(E.some(x => !fnOk(x, 0, 1e9)) || !fnOk(have, 0, 1e12) || !fnOk(save, 0, 1e9) || E.every(x => x === 0)) return b4Fail(ids, msg, 'v');
  if(!fnOk(mo, 1, 24)) return b4Fail(ids, msg, 'm');
  b4Ok(msg);
  const m = E.reduce((s, x) => s + x, 0), tg = m * mo, gap = Math.max(0, tg - have), te = $('efcTime'), re = $('efcRange');
  setT('efcMonthly', fnM(m)); setT('efcTarget', fnM(tg)); setT('efcRange', re.dataset.r.replace('%a', fnM(m * 3)).replace('%b', fnM(m * 6)));
  setT('efcGap', fnM(gap)); setT('efcCover', nwNum(have / m, 1)); setT('efcTime', gap <= 0 ? te.dataset.ready : save > 0 ? te.dataset.m.replace('%n', Math.ceil(gap / save - 1e-9)) : te.dataset.never);
}
function bgtCalc(){
  if(!$('bgt')) return;
  const ids = ['bgtN', 'bgtW', 'bgtS', 'bgtYear', 'bgtDN', 'bgtDW', 'bgtDS', 'bgtLeft'], msg = $('bgtMsg');
  const inc = fnV('bgtIncome'), pn = fnV('bgtNeedsPct'), pw = fnV('bgtWantsPct'), ps = fnV('bgtSavePct'), an = fnV('bgtNeeds'), aw = fnV('bgtWants'), as = fnV('bgtSave');
  if(!fnOk(inc, 1, 1e10)) return b4Fail(ids, msg, 'v');
  if(![pn, pw, ps].every(x => fnOk(x, 0, 100)) || Math.abs(pn + pw + ps - 100) > 0.01) return b4Fail(ids, msg, 'p');
  if([an, aw, as].some(x => isFinite(x) && x < 0)) return b4Fail(ids, msg, 'a');
  b4Ok(msg);
  const N = inc * pn / 100, W = inc * pw / 100, S = inc * ps / 100;
  setT('bgtN', fnM(N)); setT('bgtW', fnM(W)); setT('bgtS', fnM(S)); setT('bgtYear', fnM(S * 12));
  const dd = (id, act, bud, good) => { const e = $(id); if(!isFinite(act)) return setT(id, e.dataset.none); const d = act - bud;
    setT(id, Math.abs(d) < 0.005 ? e.dataset.eq : (d > 0 ? (good ? e.dataset.ahead : e.dataset.over) : (good ? e.dataset.short : e.dataset.under)).replace('%s', fnM(Math.abs(d)))); };
  dd('bgtDN', an, N, false); dd('bgtDW', aw, W, false); dd('bgtDS', as, S, true);
  const sum = b16z(an) + b16z(aw) + b16z(as), le = $('bgtLeft');
  setT('bgtLeft', [an, aw, as].every(x => !isFinite(x)) ? le.dataset.none : fnM(inc - sum));
}
function cruCalc(){
  if(!$('cru')) return;
  const ids = ['cruBal', 'cruLim', 'cruUtil', 'cruMax', 'cruAvail', 'cruPay'], msg = $('cruMsg');
  const B = [1, 2, 3, 4].map(i => b16z(fnV('cruB' + i))), L = [1, 2, 3, 4].map(i => b16z(fnV('cruL' + i))), tg = fnV('cruTarget');
  if(B.concat(L).some(x => !fnOk(x, 0, 1e10))) return b4Fail(ids, msg, 'v');
  const tb = B.reduce((s, x) => s + x, 0), tl = L.reduce((s, x) => s + x, 0);
  if(!(tl > 0) || B.some((b, i) => b > 0 && !(L[i] > 0))) return b4Fail(ids, msg, 'l');
  if(!fnOk(tg, 0, 100)) return b4Fail(ids, msg, 't');
  b4Ok(msg);
  let hi = -1, hc = 0; L.forEach((l, i) => { if(l > 0 && B[i] / l > hi){ hi = B[i] / l; hc = i + 1; } });
  const pay = Math.max(0, tb - tl * tg / 100), me = $('cruMax'), pe = $('cruPay');
  setT('cruBal', fnM(tb)); setT('cruLim', fnM(tl)); setT('cruUtil', fnP(tb / tl * 100, 1)); setT('cruMax', me.dataset.card.replace('%n', hc) + ': ' + fnP(hi * 100, 1));
  setT('cruAvail', fnM(tl - tb)); setT('cruPay', pay > 0.005 ? fnM(pay) : pe.dataset.none);
}
function cdfCalc(){
  if(!$('cdf')) return;
  const ids = ['cdfBmr', 'cdfTdee', 'cdfIntake', 'cdfWeek', 'cdfWeeks', 'cdfDate', 'cdfWarn'], msg = $('cdfMsg');
  const m = $('cdfSex').value === 'm', lb = $('cdfWu').value === 'lb', age = fnV('cdfAge'), act = +$('cdfAct').value, def = fnV('cdfDef');
  let w = fnV('cdfW'), h = fnV('cdfH'), goal = fnV('cdfGoal'); const k = lb ? 0.45359237 : 1;
  w *= k; goal *= k; if($('cdfHu').value === 'in') h *= 2.54;
  if(!fnOk(w, 30, 350) || !fnOk(h, 120, 230) || !fnOk(age, 18, 100)) return b4Fail(ids, msg, 'v');
  if(!fnOk(def, 50, 2000)) return b4Fail(ids, msg, 'd');
  if(!fnOk(goal, 25, w - 0.1)) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const bmr = 10 * w + 6.25 * h - 5 * age + (m ? 5 : -161), tdee = bmr * act, intake = tdee - def, wk = def * 7 / 7700, weeks = (w - goal) / wk;
  const d = new Date(todayUTC().getTime() + Math.ceil(weeks * 7) * 864e5), we = $('cdfWarn'), ue = $('cdfWeek');
  setT('cdfBmr', fnM(bmr, 0) + ' kcal'); setT('cdfTdee', fnM(tdee, 0) + ' kcal'); setT('cdfIntake', fnM(intake, 0) + ' kcal');
  setT('cdfWeek', fnM(lb ? wk / k : wk, 2) + (lb ? ' lb' : ' kg')); setT('cdfWeeks', nwNum(weeks, 1));
  setT('cdfDate', fmtGreg(d)); setT('cdfWarn', intake < bmr ? we.dataset.low : we.dataset.ok);
}
function sqfCalc(){
  if(!$('sqf')) return;
  const ids = ['sqfFt', 'sqfM', 'sqfYd', 'sqfWasteA', 'sqfCost'], msg = $('sqfMsg');
  const f = {ft: 0.3048, m: 1, in: 0.0254, yd: 0.9144, cm: 0.01}[$('sqfUnit').value], D = [1, 2, 3].map(i => [b16z(fnV('sqfL' + i)), b16z(fnV('sqfW' + i))]);
  const ws = b16z(fnV('sqfWaste')), pr = b16z(fnV('sqfPrice')), pu = $('sqfPu').value;
  if(D.some(r => !fnOk(r[0], 0, 1e7) || !fnOk(r[1], 0, 1e7)) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e9)) return b4Fail(ids, msg, 'v');
  const m2 = D.reduce((s, r) => s + r[0] * r[1], 0) * f * f;
  if(!(m2 > 0)) return b4Fail(ids, msg, 'z');
  b4Ok(msg);
  const ft2 = m2 / 0.09290304, wf = 1 + ws / 100, ce = $('sqfCost');
  setT('sqfFt', fnM(ft2) + ' ft²'); setT('sqfM', fnM(m2) + ' m²'); setT('sqfYd', fnM(m2 / 0.83612736) + ' yd²');
  setT('sqfWasteA', fnM(ft2 * wf) + ' ft² · ' + fnM(m2 * wf) + ' m²');
  setT('sqfCost', pr > 0 ? fnM((pu === 'm2' ? m2 : ft2) * wf * pr) : ce.dataset.none);
}
[['fit', fitCalc], ['fok', fokCalc], ['rth', rthCalc], ['cdc', cdcCalc], ['nwt', nwtCalc], ['efc', efcCalc], ['bgt', bgtCalc], ['cru', cruCalc], ['cdf', cdfCalc], ['sqf', sqfCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15Rg(lo, hi, d, unit){ return '\u2066' + u2F(lo, d) + '–' + u2F(hi, d) + '\u2069 ' + unit; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
const U15_PW = {u: [1, 1.3, 28, 40], n: [0.8, 1, 25, 35], o: [0.5, 0.7, 15, 25], b: [0.4, 0.6, 11, 20]};
function pnxCalc(){
  if(!$('pnx')) return; const ids = ['pnxR', 'pnxS', 'pnxT'], c = U15_PW[$('pnxC').value], w = uxV('pnxW'), kg = $('pnxU').value === 'kg';
  if(!(c && w >= 1 && w <= 42)) return uxDash(ids);
  const f = kg ? 0.45359237 : 1, u = u15Tr('pnx', kg ? 'kg' : 'lb'), ww = Math.min(w, 40);
  const lo = ww <= 13 ? 1.1 * ww / 13 : 1.1 + c[0] * (ww - 13), hi = ww <= 13 ? 4.4 * ww / 13 : 4.4 + c[1] * (ww - 13);
  setT('pnxR', u15Rg(c[0] * f, c[1] * f, 2, u) + ' ' + u15Tr('pnx', 'wk')); setT('pnxS', u15Rg(lo * f, hi * f, 1, u)); setT('pnxT', u15Rg(c[2] * f, c[3] * f, 1, u));
}
function vbxCalc(){
  if(!$('vbx')) return; const ids = ['vbxA', 'vbxN', 'vbxO', 'vbxV'], a = u15D('vbxD1'), b = u15D('vbxD2'), c = u15D('vbxD3');
  if(!(a < b && b < c)) return uxDash(ids);
  const c1 = (b - a) / 864e5, c2 = (c - b) / 864e5; if(!(c1 >= 15 && c1 <= 60 && c2 >= 15 && c2 <= 60)) return uxDash(ids);
  const avg = (c1 + c2) / 2, nx = c + Math.round(avg) * 864e5;
  setT('vbxA', uxN(avg, 1)); setT('vbxN', u15Fmt(nx, true)); setT('vbxO', u15Fmt(nx - 14 * 864e5, true)); setT('vbxV', uxN(Math.abs(c2 - c1), 0));
}
function qdxCalc(){
  if(!$('qdx')) return; const ids = ['qdxD', 'qdxR', 'qdxC'], kg = $('qdxU').value === 'kg', L = uxV('qdxL'), W = uxV('qdxW');
  if(!(L > 0 && L < 500 && W >= 1 && W <= 520)) return uxDash(ids);
  const d = L * (kg ? 7700 : 3500) / (W * 7), r = L / W, rk = kg ? r : r * 0.45359237;
  setT('qdxD', uxN(Math.round(d), 0)); setT('qdxR', u2F(r, 2) + ' ' + u15Tr('qdx', kg ? 'kg' : 'lb'));
  setT('qdxC', u15Tr('qdx', rk <= 0.5 ? 'ok' : rk <= 1 ? 'hi' : 'fast'));
}
function bteCalc(){
  if(!$('bte')) return; const ids = ['bteN', 'bteW', 'bteY'], e = $('bteD'); if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), t = isNaN(u15D('bteT')) ? u15Today() : u15D('bteT'), ty = new Date(t).getUTCFullYear();
  const on = y => { const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; return Date.UTC(y, p[1] - 1, p[1] === 2 && p[2] === 29 && !leap ? 28 : p[2]); };
  let y = ty, d = on(y); if(d < t) { y++; d = on(y); }
  if(!(y - p[0] >= 0)) return uxDash(ids);
  setT('bteN', uxN(Math.round((d - t) / 864e5), 0)); setT('bteW', u15Fmt(d, true)); setT('bteY', uxN(y - p[0], 0));
}
function u15Pay(P, r, n){ const i = r / 1200; return i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n; }
function mpbCalc(){
  if(!$('mpb')) return; const ids = ['mpbS', 'mpbA', 'mpbB', 'mpbC'], L = uxV('mpbL'), T = uxV('mpbT'), R = uxV('mpbR'), P = uxV('mpbP'), R2 = uxV('mpbR2');
  if(!(L > 0 && T > 0 && T <= 50 && R >= 0 && R < 40 && P > 0 && P < 20 && R2 >= 0 && R2 < 40)) return uxDash(ids);
  const cash = L * P / 100, n = Math.round(T * 12), a = u15Pay(L, R2, n), b = u15Pay(L - cash, R, n), df = Math.abs(a - b);
  setT('mpbA', u2F(a, 2)); setT('mpbB', u2F(b, 2)); setT('mpbC', u2F(cash, 2));
  setT('mpbS', df < 0.005 ? u15Tr('mpb', 'eq') : u15Tr('mpb', a < b ? 'pts' : 'pay').replace('{x}', u2F(df, 2)));
}
function psxCalc(){
  if(!$('psx')) return; const ids = ['psxF', 'psxM', 'psxL', 'psxT'], B = uxV('psxB'), r = uxV('psxR') / 100, g = u13Opt('psxG') / 100, n = uxV('psxN');
  if(!(B > 0 && r > -0.5 && r < 1 && g > -0.5 && g < 1 && n >= 1 && n <= 100 && Math.round(n) === n)) return uxDash(ids);
  const q = (1 + g) / (1 + r), p1 = Math.abs(r - g) < 1e-12 ? B * (1 + r) / n : B * (r - g) / (1 - Math.pow(q, n));
  let tot = 0; for(let k = 0; k < n; k++) tot += p1 * Math.pow(1 + g, k);
  setT('psxF', u2F(p1, 2)); setT('psxM', u2F(p1 / 12, 2)); setT('psxL', u2F(p1 * Math.pow(1 + g, n - 1), 2)); setT('psxT', u2F(tot, 2));
}
const U15_CALCS = {pnx: pnxCalc, vbx: vbxCalc, qdx: qdxCalc, bte: bteCalc, mpb: mpbCalc, psx: psxCalc};
function u15All(){ Object.values(U15_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pnx|vbx|qdx|bte|mpb|psx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U15_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u15All);
document.addEventListener('DOMContentLoaded', u15All);
