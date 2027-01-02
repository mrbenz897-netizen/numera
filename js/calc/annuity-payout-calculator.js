/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const fnPmt = (P, r, n, due) => r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)) / (due ? 1 + r : 1);
function rylCalc(){
  if(!$('ryl')) return;
  const ids = ['rylGross', 'rylNet', 'rylCap', 'rylNoi', 'rylPmt', 'rylCf', 'rylCoc', 'rylDscr', 'rylGrm'], msg = $('rylMsg');
  const price = fnV('rylPrice'), cost = fnV('rylCost'), rent = fnV('rylRent'), other = fnV('rylOther'), vac = fnV('rylVac'), exp = fnV('rylExp'), mg = fnV('rylMgmt'), dn = fnV('rylDown'), rate = fnV('rylRate'), yrs = fnV('rylYears');
  if(!(price > 0) || !fnOk(cost, 0, 1e13) || !fnOk(rent, 0, 1e12) || !fnOk(other, 0, 1e12) || !fnOk(exp, 0, 1e13)) return b4Fail(ids, msg, 'v');
  if(!fnOk(vac, 0, 100) || !fnOk(mg, 0, 100) || !fnOk(dn, 0, 100)) return b4Fail(ids, msg, 'p');
  if(!fnOk(rate, 0, 50) || !fnOk(yrs, 1, 50)) return b4Fail(ids, msg, 'l');
  b4Ok(msg);
  const gross = (rent + other) * 12, eff = gross * (1 - vac / 100), opex = exp + eff * mg / 100, noi = eff - opex;
  const loan = price * (1 - dn / 100), n = Math.round(yrs * 12), pmt = loan > 0 ? fnPmt(loan, rate / 1200, n) : 0, debt = pmt * 12, cf = noi - debt, cash = price * dn / 100 + cost;
  setT('rylGross', fnP(gross / price * 100)); setT('rylNet', fnP(noi / (price + cost) * 100)); setT('rylCap', fnP(noi / price * 100));
  setT('rylNoi', fnM(noi)); setT('rylPmt', fnM(pmt)); setT('rylCf', fnM(cf / 12) + ' / ' + fnM(cf));
  setT('rylCoc', cash > 0 ? fnP(cf / cash * 100) : '—'); setT('rylDscr', debt > 0 ? fnM(noi / debt, 2) : '—'); setT('rylGrm', gross > 0 ? fnM(price / gross, 2) : '—');
}
function bdPrice(F, cr, f, n, i){ const C = F * cr / f; if(i === 0) return C * n + F; const v = Math.pow(1 + i, -n); return C * (1 - v) / i + F * v; }
function bdDur(F, cr, f, n, i){ const C = F * cr / f; let pv = 0, t = 0; for(let k = 1; k <= n; k++){ const c = (k === n ? C + F : C) / Math.pow(1 + i, k); pv += c; t += c * k / f; } return t / pv; }
function bdyCalc(){
  if(!$('bdy')) return;
  const ids = ['bdyYtm', 'bdyEff', 'bdyPrice', 'bdyCur', 'bdyCpn', 'bdyTot', 'bdyMac', 'bdyMod', 'bdyType'], msg = $('bdyMsg');
  const mode = $('bdyMode').value; b7Hide('bdyPx', mode !== 'ytm'); b7Hide('bdyYld', mode !== 'price');
  const F = fnV('bdyFace'), cr = fnV('bdyCoupon') / 100, yrs = fnV('bdyYears'), f = +$('bdyFreq').value;
  if(!(F > 0) || !fnOk(cr, 0, 1) || !fnOk(yrs, 0.01, 100)) return b4Fail(ids, msg, 'v');
  const n = Math.max(1, Math.round(yrs * f)); let price, i;
  if(mode === 'ytm'){
    price = fnV('bdyPx'); if(!(price > 0)) return b4Fail(ids, msg, 'v');
    let lo = -0.99, hi = 10; if(bdPrice(F, cr, f, n, hi) > price || bdPrice(F, cr, f, n, lo) < price) return b4Fail(ids, msg, 'r');
    for(let k = 0; k < 300; k++){ const mid = (lo + hi) / 2; if(bdPrice(F, cr, f, n, mid) > price) lo = mid; else hi = mid; } i = (lo + hi) / 2;
  } else { const y = fnV('bdyYld'); if(!fnOk(y, -50, 100)) return b4Fail(ids, msg, 'v'); i = y / 100 / f; price = bdPrice(F, cr, f, n, i); }
  b4Ok(msg);
  const C = F * cr / f, mac = bdDur(F, cr, f, n, i), ty = $('bdyType');
  setT('bdyYtm', fnP(i * f * 100, 3)); setT('bdyEff', fnP((Math.pow(1 + i, f) - 1) * 100, 3)); setT('bdyPrice', fnM(price));
  setT('bdyCur', fnP(F * cr / price * 100, 3)); setT('bdyCpn', fnM(C)); setT('bdyTot', fnM(C * n + F - price));
  setT('bdyMac', fnM(mac, 3)); setT('bdyMod', fnM(mac / (1 + i), 3));
  setT('bdyType', Math.abs(price - F) < 0.005 ? ty.dataset.par : price < F ? ty.dataset.disc : ty.dataset.prem);
}
function anpCalc(){
  if(!$('anp')) return;
  const ids = ['anpPay', 'anpN', 'anpTotal', 'anpInt'], msg = $('anpMsg'), sch = $('anpSched');
  const mode = $('anpMode').value; b7Hide('anpYears', mode !== 'pay'); b7Hide('anpAmt', mode !== 'dur');
  const fail = k => { if(sch) sch.innerHTML = ''; b4Fail(ids, msg, k); };
  const P = fnV('anpPrin'), R = fnV('anpRate'), f = +$('anpFreq').value, due = $('anpTime').value === 'b';
  if(!(P > 0) || !fnOk(R, 0, 50)) return fail('v');
  const r = R / 100 / f; let n, pmt;
  if(mode === 'pay'){ const y = fnV('anpYears'); if(!fnOk(y, 1 / f, 100)) return fail('y'); n = Math.round(y * f); pmt = fnPmt(P, r, n, due); }
  else {
    pmt = fnV('anpAmt'); if(!(pmt > 0)) return fail('v');
    const need = due ? P * r / (1 + r) : P * r;   // payment that only covers interest
    if(r > 0 && pmt <= need + 1e-9) return fail('f');
    const x = due ? P * r / (pmt * (1 + r)) : P * r / pmt;
    n = r === 0 ? Math.ceil(P / pmt - 1e-9) : Math.ceil(-Math.log(1 - x) / Math.log(1 + r) - 1e-9);
  }
  b4Ok(msg);
  // simulate to get exact totals (last payment may be smaller in "how long" mode)
  let bal = P, tot = 0, tint = 0, rows = [], yP = 0, yI = 0;
  for(let k = 1; k <= n; k++){
    if(due){ const p = Math.min(pmt, bal); bal -= p; tot += p; yP += p; const it = bal * r; bal += it; tint += it; yI += it; }
    else { const it = bal * r; bal += it; tint += it; yI += it; const p = Math.min(pmt, bal); bal -= p; tot += p; yP += p; }
    if(k % f === 0 || k === n){ rows.push([Math.ceil(k / f), yP, yI, Math.max(bal, 0)]); yP = 0; yI = 0; }
    if(bal <= 1e-9) break;
  }
  setT('anpPay', fnM(pmt)); const yrsTxt = (n / f).toFixed(n % f ? 2 : 0);
  setT('anpN', n + ' (' + nwNum(+yrsTxt, 2) + ' ' + ($('anpN').dataset.y || 'y') + ')'); setT('anpTotal', fnM(tot)); setT('anpInt', fnM(tint));
  if(sch){ const h = sch.dataset; sch.innerHTML = '<table class="eng-table"><thead><tr><th>' + hEsc(h.h1) + '</th><th>' + hEsc(h.h2) + '</th><th>' + hEsc(h.h3) + '</th><th>' + hEsc(h.h4) + '</th></tr></thead><tbody>'
    + rows.slice(0, 100).map(x => '<tr><td>' + x[0] + '</td><td dir="ltr">' + fnM(x[1]) + '</td><td dir="ltr">' + fnM(x[2]) + '</td><td dir="ltr">' + fnM(x[3]) + '</td></tr>').join('') + '</tbody></table>'; }
}
function dpmCalc(){
  if(!$('dpm')) return;
  const ids = ['dpmDown', 'dpmLoan', 'dpmLtv', 'dpmClose', 'dpmCash', 'dpmPi', 'dpmPmi', 'dpmMonthly', 'dpmTime'], msg = $('dpmMsg');
  const price = fnV('dpmPrice'), pct = fnV('dpmPct'), cl = fnV('dpmClosePct'), rate = fnV('dpmRate'), yrs = fnV('dpmYears'), pmi = fnV('dpmPmiRate'), have = fnV('dpmHave'), save = fnV('dpmSave');
  if(!(price > 0) || !fnOk(have, 0, 1e13) || !fnOk(save, 0, 1e12)) return b4Fail(ids, msg, 'v');
  if(!fnOk(pct, 0, 100) || !fnOk(cl, 0, 20) || !fnOk(pmi, 0, 5)) return b4Fail(ids, msg, 'p');
  if(!fnOk(rate, 0, 50) || !fnOk(yrs, 1, 50)) return b4Fail(ids, msg, 'l');
  b4Ok(msg);
  const down = price * pct / 100, loan = price - down, close = price * cl / 100, cash = down + close;
  const pi = loan > 0 ? fnPmt(loan, rate / 1200, Math.round(yrs * 12)) : 0, ltv = loan / price * 100, pm = ltv > 80 ? loan * pmi / 100 / 12 : 0;
  setT('dpmDown', fnM(down)); setT('dpmLoan', fnM(loan)); setT('dpmLtv', fnP(ltv)); setT('dpmClose', fnM(close)); setT('dpmCash', fnM(cash));
  setT('dpmPi', fnM(pi)); const pe = $('dpmPmi'); setT('dpmPmi', pm > 0 ? fnM(pm) : (pe.dataset.none || '0')); setT('dpmMonthly', fnM(pi + pm));
  const gap = cash - have, te = $('dpmTime');
  setT('dpmTime', gap <= 0 ? te.dataset.ready : save > 0 ? te.dataset.m.replace('%n', Math.ceil(gap / save)) : te.dataset.never);
}
[['ryl', rylCalc], ['bdy', bdyCalc], ['anp', anpCalc], ['dpm', dpmCalc]].forEach(([p, fn]) => {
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
