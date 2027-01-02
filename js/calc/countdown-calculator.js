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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ppv|dtg|stq|prd|lgx|hxk|bfl|ccf|cdb|trs)[A-Z]/.exec(e.target.id || ''); if(m) U3_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const fnPmt = (P, r, n, due) => r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)) / (due ? 1 + r : 1);
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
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
const B17CG = {2026: {s: [49450, 545500], j: [98900, 613700], m: [49450, 306850], h: [66200, 579600]}, 2027: {s: [51050, 563200], j: [102100, 633600], m: [51050, 316800], h: [68350, 598400]}};
const B17NIIT = {s: 200000, j: 250000, m: 125000, h: 200000};
const b17pv = (pay, r, n) => r === 0 ? pay * n : pay * (1 - Math.pow(1 + r, -n)) / r;
function plnCalc(){
  if(!$('pln')) return;
  const ids = ['plnPay', 'plnInt', 'plnFeeAmt', 'plnRecv', 'plnTotal', 'plnCost', 'plnApr'], msg = $('plnMsg');
  if($('plnSched')) $('plnSched').innerHTML = '';
  const amt = fnV('plnAmt'), rate = fnV('plnRate'), n = fnV('plnTerm'), fee = b16z(fnV('plnFee')), add = $('plnFeeMode').value === 'add';
  if(!fnOk(amt, 100, 1e9) || !fnOk(rate, 0, 100) || !(Number.isInteger(n) && n >= 1 && n <= 600) || !fnOk(fee, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const fa = amt * fee / 100, P = add ? amt + fa : amt, recv = add ? amt : amt - fa, pay = fnPmt(P, rate / 1200, n), tot = pay * n;
  let lo = 0, hi = 1;
  for(let i = 0; i < 200; i++){ const mid = (lo + hi) / 2; if(b17pv(pay, mid, n) > recv) lo = mid; else hi = mid; }
  const apr = fee === 0 ? rate : (lo + hi) / 2 * 1200;
  setT('plnPay', fnM(pay)); setT('plnInt', fnM(tot - P)); setT('plnFeeAmt', fnM(fa)); setT('plnRecv', fnM(recv));
  setT('plnTotal', fnM(tot)); setT('plnCost', fnM(tot - recv)); setT('plnApr', fnP(apr, 2));

  const tb = $('plnSched'); if(!tb) return;   /* yearly schedule (17 Dec 2026), whole currency units */
  const r = rate / 1200, w = v => num(Math.round(v), 0); let bal = P, yp = 0, yi = 0, rows = '';
  for(let k = 1; k <= n; k++){
    const i = bal * r, p = pay - i; bal -= p; yp += p; yi += i;
    if(k % 12 === 0 || k === n){ rows += '<tr><td style="padding:3px 4px">' + Math.ceil(k / 12) + '</td><td>' + w(yp) + '</td><td>' + w(yi) + '</td><td>' + w(Math.abs(bal) < 0.005 ? 0 : bal) + '</td></tr>'; yp = 0; yi = 0; }
  }
  tb.innerHTML = rows;
}
function hlcCalc(){
  if(!$('hlc')) return;
  const ids = ['hlcEq', 'hlcLine', 'hlcIo', 'hlcRep', 'hlcJump', 'hlcIntDraw', 'hlcIntRep', 'hlcTotal'], msg = $('hlcMsg');
  const home = fnV('hlcHome'), mort = b16z(fnV('hlcMort')), cltv = fnV('hlcCltv'), draw = fnV('hlcDraw'), rate = fnV('hlcRate'), dy = fnV('hlcDrawYrs'), ry = fnV('hlcRepYrs');
  if(!fnOk(home, 1000, 1e10) || !fnOk(mort, 0, 1e10) || !fnOk(cltv, 1, 100) || !fnOk(draw, 0, 1e10) || !fnOk(rate, 0, 40) || !fnOk(dy, 0, 30) || !fnOk(ry, 1, 40)) return b4Fail(ids, msg, 'v');
  const line = Math.max(0, home * cltv / 100 - mort);
  if(draw > line + 0.005) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const r = rate / 1200, io = draw * r, n = Math.round(ry * 12), rep = draw > 0 ? fnPmt(draw, r, n) : 0, iD = io * 12 * dy, iR = rep * n - draw;
  setT('hlcEq', fnM(home - mort)); setT('hlcLine', fnM(line)); setT('hlcIo', fnM(io)); setT('hlcRep', fnM(rep)); setT('hlcJump', fnM(rep - io));
  setT('hlcIntDraw', fnM(iD)); setT('hlcIntRep', fnM(iR)); setT('hlcTotal', fnM(iD + iR));
}
function cgtCalc(){
  if(!$('cgt')) return;
  const ids = ['cgtGain', 'cgtSplit', 'cgtTax', 'cgtNiit', 'cgtTotal', 'cgtEff', 'cgtNet'], msg = $('cgtMsg');
  const yr = $('cgtYear').value, st = $('cgtStatus').value, lt = $('cgtTerm').value === 'long';
  const inc = fnV('cgtInc'), buy = fnV('cgtBuy'), sell = fnV('cgtSell'), cost = b16z(fnV('cgtCost')), mg = fnV('cgtMagi');
  if(!fnOk(inc, 0, 1e10) || !fnOk(buy, 0, 1e12) || !fnOk(sell, 0, 1e12) || !fnOk(cost, 0, 1e12) || (isFinite(mg) && !fnOk(mg, 0, 1e12))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const g = sell - buy - cost, se = $('cgtSplit');
  setT('cgtGain', fnM(g));
  if(g <= 0){
    const lim = st === 'm' ? 1500 : 3000, ded = Math.min(lim, -g), cf = Math.max(0, -g - lim);
    setT('cgtSplit', se.dataset.loss.replace('%s', fnM(ded)).replace('%c', fnM(cf)));
    ['cgtTax', 'cgtNiit', 'cgtTotal'].forEach(i => setT(i, fnM(0))); setT('cgtEff', '—'); setT('cgtNet', fnM(sell - cost)); return;
  }
  let tax, split;
  if(lt){
    const [t0, t15] = B17CG[yr][st], top = inc + g;
    const z0 = Math.max(0, Math.min(top, t0) - Math.min(inc, t0)), z15 = Math.max(0, Math.min(top, t15) - Math.max(inc, t0)), z20 = Math.max(0, g - z0 - z15);
    tax = 0.15 * z15 + 0.20 * z20;
    split = se.dataset.lt.replace('%a', fnM(z0)).replace('%b', fnM(z15)).replace('%c', fnM(z20));
  } else {
    const [a] = b16Tax(inc, yr, st), [b, mr] = b16Tax(inc + g, yr, st);
    tax = b - a; split = se.dataset.st.replace('%n', fnM(mr * 100, 0));
  }
  const magi = (isFinite(mg) ? mg : inc + B16US.std[yr][st]) + g, niit = 0.038 * Math.max(0, Math.min(g, magi - B17NIIT[st]));
  setT('cgtSplit', split); setT('cgtTax', fnM(tax)); setT('cgtNiit', fnM(niit)); setT('cgtTotal', fnM(tax + niit));
  setT('cgtEff', fnP((tax + niit) / g * 100, 2)); setT('cgtNet', fnM(sell - cost - tax - niit));
}
function fncCalc(){
  if(!$('fnc')) return;
  const ids = ['fncNet', 'fncSec', 'fncPosts', 'fncRails', 'fncPickets', 'fncCost'], msg = $('fncMsg');
  const ft = $('fncUnit').value === 'ft', L = fnV('fncLen'), sp = fnV('fncSpace'), gates = b16z(fnV('fncGates')), gw = b16z(fnV('fncGateW'));
  const rails = b16z(fnV('fncRailN')), pw = fnV('fncPicketW'), gap = b16z(fnV('fncGap')), pr = b16z(fnV('fncPrice'));
  if(!fnOk(L, 0.1, 1e6) || !fnOk(sp, 0.3, 100) || !(Number.isInteger(gates) && gates >= 0 && gates <= 50) || !fnOk(gw, 0, 100) || !fnOk(rails, 0, 10) || !fnOk(pw, 0.1, 100) || !fnOk(gap, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  const net = L - gates * gw;
  if(!(net > 0)) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const sec = Math.ceil(net / sp - 1e-9), posts = sec + 1 + gates, pk = Math.ceil(net * (ft ? 12 : 100) / (pw + gap) - 1e-9), u = ft ? ' ft' : ' m', ce = $('fncCost');
  setT('fncNet', fnM(net) + u); setT('fncSec', fnM(sec, 0)); setT('fncPosts', fnM(posts, 0)); setT('fncRails', fnM(sec * rails, 0)); setT('fncPickets', fnM(pk, 0));
  setT('fncCost', pr > 0 ? fnM(pr * L) : ce.dataset.none);
}
function dckCalc(){
  if(!$('dck')) return;
  const ids = ['dckArea', 'dckRows', 'dckBoards', 'dckLin', 'dckJoists', 'dckScrews', 'dckCost'], msg = $('dckMsg');
  const imp = $('dckSys').value === 'imp', k = imp ? 12 : 1000, L = fnV('dckL'), W = fnV('dckW'), bw = fnV('dckBoardW'), gap = b16z(fnV('dckGap'));
  const bl = fnV('dckBoardLen'), js = fnV('dckJoist'), ws = b16z(fnV('dckWaste')), pr = b16z(fnV('dckPrice'));
  if(!fnOk(L, 0.3, 1000) || !fnOk(W, 0.3, 1000) || !fnOk(bw, 0.5, 1000) || !fnOk(gap, 0, 100) || !fnOk(bl, 0.3, 100) || !fnOk(js, 1, 2000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rows = Math.ceil(W * k / (bw + gap) - 1e-9), per = Math.ceil(L / bl - 1e-9), boards = Math.ceil(rows * per * (1 + ws / 100) - 1e-9);
  const joists = Math.floor(L * k / js + 1e-9) + 1, A = L * W, ce = $('dckCost');
  setT('dckArea', imp ? fnM(A) + ' ft² · ' + fnM(A * 0.09290304) + ' m²' : fnM(A) + ' m² · ' + fnM(A / 0.09290304) + ' ft²');
  setT('dckRows', fnM(rows, 0)); setT('dckBoards', fnM(boards, 0)); setT('dckLin', fnM(rows * L) + (imp ? ' ft' : ' m'));
  setT('dckJoists', fnM(joists, 0)); setT('dckScrews', fnM(rows * joists * 2, 0)); setT('dckCost', pr > 0 ? fnM(boards * pr) : ce.dataset.none);
}
function cydCalc(){
  if(!$('cyd')) return;
  const ids = ['cydYd', 'cydFt', 'cydM', 'cydWasteA', 'cydCost'], msg = $('cydMsg');
  const circ = $('cydShape').value === 'circ'; b7Hide('cydL', circ); b7Hide('cydW', circ); b7Hide('cydDia', !circ);
  const f = {ft: 0.3048, m: 1, yd: 0.9144, in: 0.0254}[$('cydUnit').value], fd = {in: 0.0254, ft: 0.3048, cm: 0.01, m: 1}[$('cydDu').value];
  const L = fnV('cydL'), W = fnV('cydW'), Dm = fnV('cydDia'), D = fnV('cydD'), q = isFinite(fnV('cydQty')) ? fnV('cydQty') : 1, ws = b16z(fnV('cydWaste')), pr = b16z(fnV('cydPrice')), pu = $('cydPu').value;
  const okDim = circ ? fnOk(Dm, 0.001, 1e5) : fnOk(L, 0.001, 1e5) && fnOk(W, 0.001, 1e5);
  if(!okDim || !fnOk(D, 0.001, 1e5) || !fnOk(q, 1, 10000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = circ ? Math.PI * Math.pow(Dm * f / 2, 2) : L * f * W * f, m3 = area * D * fd * q, yd3 = m3 / 0.764554857984, wf = 1 + ws / 100, ce = $('cydCost');
  setT('cydYd', fnM(yd3) + ' yd³'); setT('cydFt', fnM(m3 / 0.028316846592) + ' ft³'); setT('cydM', fnM(m3) + ' m³');
  setT('cydWasteA', fnM(yd3 * wf) + ' yd³ · ' + fnM(m3 * wf) + ' m³'); setT('cydCost', pr > 0 ? fnM((pu === 'm3' ? m3 : yd3) * wf * pr) : ce.dataset.none);
}
const B17ML = {us: {tsp: 4.92892159375, tbsp: 14.78676478125, floz: 29.5735295625, cup: 236.5882365, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000},
               met: {tsp: 5, tbsp: 15, floz: 29.5735295625, cup: 250, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000}};
function ckcCalc(){
  if(!$('ckc')) return;
  const ids = ['ckcMl', 'ckcTsp', 'ckcTbsp', 'ckcFloz', 'ckcCup', 'ckcFrac', 'ckcPint', 'ckcQt', 'ckcL'], msg = $('ckcMsg');
  const M = B17ML[$('ckcSys').value], v = fnV('ckcVal'), from = $('ckcFrom').value, sf = isFinite(fnV('ckcSf')) ? fnV('ckcSf') : 1, sto = isFinite(fnV('ckcSt')) ? fnV('ckcSt') : sf;
  if(!fnOk(v, 0, 1e7)) return b4Fail(ids, msg, 'v');
  if(!fnOk(sf, 0.01, 10000) || !fnOk(sto, 0.01, 10000)) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const ml = v * M[from] * sto / sf, g = x => fnM(ml / M[x], 3).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
  setT('ckcMl', fnM(ml, 1) + ' mL'); setT('ckcTsp', g('tsp')); setT('ckcTbsp', g('tbsp')); setT('ckcFloz', g('floz')); setT('ckcCup', g('cup'));
  setT('ckcFrac', '≈ ' + ckcFrac(ml / M.cup)); setT('ckcPint', g('pint')); setT('ckcQt', g('quart')); setT('ckcL', g('l'));
}
function dgaCalc(){
  if(!$('dga')) return;
  const ids = ['dgaEpi', 'dgaAvma', 'dga7', 'dgaStage', 'dgaSenior'], msg = $('dgaMsg');
  const y = b16z(fnV('dgaYears')), mo = b16z(fnV('dgaMonths')), sz = $('dgaSize').value, age = y + mo / 12;
  if(!fnOk(y, 0, 30) || !fnOk(mo, 0, 11.99) || !fnOk(age, 0.15, 30)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const epi = 16 * Math.log(age) + 31, avma = age <= 1 ? 15 * age : age <= 2 ? 15 + 9 * (age - 1) : 24 + 5 * (age - 2), sen = {s: 7, l: 6, g: 5}[sz];
  const se = $('dgaStage'), so = $('dgaSenior');
  setT('dgaEpi', fnM(epi, 0)); setT('dgaAvma', fnM(avma, 0)); setT('dga7', fnM(age * 7, 0));
  setT('dgaStage', age < 0.5 ? se.dataset.p : age < 2 ? se.dataset.y : age < sen ? se.dataset.a : se.dataset.s);
  setT('dgaSenior', (age >= sen ? so.dataset.now : so.dataset.at).replace('%n', fnM(sen, 0)));
}
function cdnCalc(){
  if(!$('cdn')) return;
  const ids = ['cdnDays', 'cdnWeeks', 'cdnMonths', 'cdnWork', 'cdnDate', 'cdnLive'], msg = $('cdnMsg');
  const de = $('cdnTarget'); if(de && !de.value){ const t = todayUTC(); de.value = (t.getUTCFullYear() + 1) + '-01-01'; }
  const d = hDate('cdnTarget');
  if(!d) return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const t0 = todayUTC(), days = Math.round((d - t0) / 864e5), a = Math.abs(days), De = $('cdnDays');
  setT('cdnDays', days === 0 ? De.dataset.today : (days > 0 ? De.dataset.fut : De.dataset.ago).replace('%n', fnM(a, 0)));
  setT('cdnWeeks', $('cdnWeeks').dataset.wd.replace('%w', fnM(Math.floor(a / 7), 0)).replace('%d', fnM(a % 7, 0)));
  const [s, e] = days >= 0 ? [t0, d] : [d, t0];
  let m = (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + e.getUTCMonth() - s.getUTCMonth();
  const addM = k => { const x = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + k, 1, 12)); const dim = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0, 12)).getUTCDate(); x.setUTCDate(Math.min(s.getUTCDate(), dim)); return x; };
  if(addM(m) > e) m--;
  setT('cdnMonths', $('cdnMonths').dataset.md.replace('%m', fnM(m, 0)).replace('%d', fnM(Math.round((e - addM(m)) / 864e5), 0)));
  let wk = 0; for(let i = 1; i <= Math.min(a, 40000); i++){ const x = new Date(s.getTime() + i * 864e5).getUTCDay(); if(x !== 0 && x !== 6) wk++; }
  setT('cdnWork', fnM(wk, 0)); setT('cdnDate', fmtGreg(d));
  const now = new Date(), tgt = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), ms = tgt - now;
  if(ms > 0){ const S = Math.floor(ms / 1000), p = x => String(x).padStart(2, '0');
    setT('cdnLive', fnM(Math.floor(S / 86400), 0) + ' · ' + p(Math.floor(S % 86400 / 3600)) + ':' + p(Math.floor(S % 3600 / 60)) + ':' + p(S % 60)); }
  else setT('cdnLive', '—');
  if(!window.cdnTick) window.cdnTick = setInterval(() => { if($('cdn')) cdnCalc(); }, 1000);
}
function b17Phi(z){ const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
const b17FtIn = cm => { const ti = cm / 2.54; let f = Math.floor(ti / 12), i = Math.round((ti - f * 12) * 10) / 10; if(i >= 12){ f++; i -= 12; } return f + '′ ' + fnM(i, 1) + '″'; };
function hgtCalc(){
  if(!$('hgt')) return;
  const ids = ['hgtBoy', 'hgtBoyR', 'hgtBoyP', 'hgtGirl', 'hgtGirlR', 'hgtGirlP'], msg = $('hgtMsg');
  const fi = $('hgtUnit').value === 'ftin'; ['hgtMcm', 'hgtFcm'].forEach(i => b7Hide(i, fi)); ['hgtMft', 'hgtMin', 'hgtFft', 'hgtFin'].forEach(i => b7Hide(i, !fi));
  const rd = p => fi ? (b16z(fnV('hgt' + p + 'ft')) * 12 + b16z(fnV('hgt' + p + 'in'))) * 2.54 : fnV('hgt' + p + 'cm');
  const M = rd('M'), F = rd('F');
  if(!fnOk(M, 100, 230) || !fnOk(F, 100, 250)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const out = (pfx, th, L, Mu, S) => { const z = (Math.pow(th / Mu, L) - 1) / (L * S);
    setT(pfx, fnM(th, 1) + ' cm (' + b17FtIn(th) + ')');
    setT(pfx + 'R', fnM(th - 8.5, 1) + '–' + fnM(th + 8.5, 1) + ' cm (' + b17FtIn(th - 8.5) + ' – ' + b17FtIn(th + 8.5) + ')');
    setT(pfx + 'P', fnM(b17Phi(z) * 100, 0) + ' % · z ' + fnM(z, 2)); };
  out('hgtBoy', (M + 13 + F) / 2, 1.16863827, 176.8414914, 0.04036818);
  out('hgtGirl', (F - 13 + M) / 2, 1.107132561, 163.3354491, 0.039637105);
}
const B17WED = [['wedVenue', 50], ['wedPhoto', 13], ['wedAttire', 9], ['wedDecor', 11], ['wedMusic', 9], ['wedOther', 8]];
function wedCalc(){
  if(!$('wed')) return;
  const ids = ['wedPerGuest', 'wedBuffer', 'wedSpend'].concat(B17WED.map(x => x[0])), msg = $('wedMsg');
  const B = fnV('wedBudget'), G = fnV('wedGuests'), bf = fnV('wedBuf');
  if(!fnOk(B, 1, 1e9) || !fnOk(G, 1, 100000) || !fnOk(bf, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const buf = B * bf / 100, sp = B - buf;
  setT('wedPerGuest', fnM(B / G, 2)); setT('wedBuffer', fnM(buf, 2)); setT('wedSpend', fnM(sp, 2));
  B17WED.forEach(([id, pc]) => setT(id, fnM(sp * pc / 100, 2) + ' (' + pc + ' %)'));
}
[['pln', plnCalc], ['hlc', hlcCalc], ['cgt', cgtCalc], ['fnc', fncCalc], ['dck', dckCalc], ['cyd', cydCalc], ['ckc', ckcCalc], ['dga', dgaCalc], ['cdn', cdnCalc], ['hgt', hgtCalc], ['wed', wedCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
