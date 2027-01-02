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
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function bexCalc(){
  if(!$('bex')) return; const ids = ['bexB', 'bexT', 'bexD'], imp = $('bexU').value === 'i', h = uxV('bexH'), w = uxV('bexW'), t = uxV('bexT2');
  if(!(h > 0 && h < 400 && w > 0 && w < 2000 && t >= 10 && t <= 60)) return uxDash(ids);
  const b = imp ? 703 * w / (h * h) : w / Math.pow(h / 100, 2), tw = imp ? t * h * h / 703 : t * Math.pow(h / 100, 2);
  setT('bexB', u2F(b, 1)); setT('bexT', u2F(tw, 1)); setT('bexD', u14S(tw - w, 1));
}
function whxCalc(){
  if(!$('whx')) return; const ids = ['whxM', 'whxL', 'whxH'], h = uxV('whxHt');
  if(!(h > 0 && h < 400)) return uxDash(ids);
  setT('whxM', u2F(h * 0.5, 1)); setT('whxL', u2F(h * 0.4, 1)); setT('whxH', u2F(h * 0.6, 1));
}
function otxCalc(){
  if(!$('otx')) return; const ids = ['otxN', 'otxP', 'otxE'], r = uxV('otxR'), m = +$('otxM').value, h = uxV('otxH'), g = uxV('otxG');
  if(!(r > 0 && m > 0 && h >= 0 && h < 200 && g > 0)) return uxDash(ids);
  const extra = Math.max(0, g - r * h), n = extra / (r * m), tot = h + n;
  setT('otxN', u2F(n, 1)); setT('otxP', u2F(extra, 2)); setT('otxE', tot > 0 ? u2F(Math.max(g, r * h) / tot, 2) : '—');
}
function rtmCalc(){
  if(!$('rtm')) return; const ids = ['rtmP', 'rtmG', 'rtmN'], rent = uxV('rtmR'), ex = u13Opt('rtmE'), y = uxV('rtmY');
  if(!(rent > 0 && ex >= 0 && y > 0 && y < 100)) return uxDash(ids);
  const net = rent * 12 - ex; if(!(net > 0)) return uxDash(ids);
  const p = net / (y / 100);
  setT('rtmP', uxN(Math.round(p), 0)); setT('rtmG', u13Pct(rent * 12 / p * 100, 2)); setT('rtmN', u2F(net, 2));
}
function u14InvN(p){
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], lo = 0.02425;
  let q, r;
  if(p < lo){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if(p > 1 - lo){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function czxCalc(){
  if(!$('czx')) return; const ids = ['czxT', 'czxO', 'czxA'], c = uxV('czxC');
  if(!(c > 0 && c < 100)) return uxDash(ids);
  const a = 1 - c / 100;
  setT('czxT', u2F(u14InvN(1 - a / 2), 4)); setT('czxO', u2F(u14InvN(1 - a), 4)); setT('czxA', uxN(+a.toPrecision(6), 6));
}
function fexCalc(){
  if(!$('fex')) return; const ids = ['fexS', 'fexI', 'fexF', 'fexL'], B = uxV('fexB'), r = uxV('fexR'), f = u13Opt('fexP'), m = uxV('fexM'), P = uxV('fexPay');
  if(!(B > 0 && B < 1e9 && r >= 0 && r < 100 && f >= 0 && f < 50 && Number.isInteger(m) && m > 0 && m <= 60 && P > 0)) return uxDash(ids);
  const i = r / 1200; let b = B, I = 0;
  for(let k = 0; k < m && b > 0.005; k++){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; }
  const fee = B * f / 100;
  setT('fexS', u14S(I - fee, 2).replace(/^\+/, '')); setT('fexI', u2F(I, 2)); setT('fexF', u2F(fee, 2)); setT('fexL', u2F(Math.max(0, B + fee - P * m), 2));
}
function teyCalc(){
  if(!$('tey')) return; const ids = ['teyF', 'teyC'], y = uxV('teyY'), t = +$('teyT').value, s = u13Opt('teyS');
  if(!(y > 0 && y < 100 && t >= 0 && s >= 0 && t + s < 100)) return uxDash(ids);
  setT('teyF', u13Pct(y / (1 - t / 100), 2)); setT('teyC', u13Pct(y / (1 - (t + s) / 100), 2));
}
function upxCalc(){
  if(!$('upx')) return; const ids = ['upxH', 'upxP', 'upxQ', 'upxF']; let t = ($('upxU').value || '').trim();
  if(!t) return uxDash(ids);
  if(!/^[a-z][a-z0-9+.-]*:/i.test(t)) t = 'https://' + t;
  let u; try { u = new URL(t); } catch(_) { return uxDash(ids); }
  if(!u.hostname) return uxDash(ids);
  let n = 0; u.searchParams.forEach(() => n++);
  setT('upxH', u.hostname); setT('upxP', decodeURIComponent(u.pathname) || '/'); setT('upxQ', uxN(n, 0)); setT('upxF', u.hash ? u.hash.slice(1) : '—');
}
function lixCalc(){
  if(!$('lix')) return; const ids = ['lixP', 'lixA'], m1 = uxV('lixM1'), b1 = uxV('lixB1'), m2 = uxV('lixM2'), b2 = uxV('lixB2');
  if(![m1, b1, m2, b2].every(isFinite)) return uxDash(ids);
  if(Math.abs(m1 - m2) < 1e-12){ setT('lixP', '∥'); setT('lixA', uxN(0, 0) + '°'); return; }
  const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1, den = 1 + m1 * m2;
  const ang = Math.abs(den) < 1e-12 ? 90 : Math.atan(Math.abs((m1 - m2) / den)) * 180 / Math.PI;
  const sep = ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()) ? '; ' : ', ';
  setT('lixP', '\u2066(' + uxN(+x.toFixed(6), 4) + sep + uxN(+y.toFixed(6), 4) + ')\u2069'); setT('lixA', uxN(+ang.toFixed(6), 2) + '°');
}
function dhxCalc(){
  if(!$('dhx')) return; const ids = ['dhxP', 'dhxD', 'dhxC'], S = uxV('dhxS'), d = uxV('dhxDp'), c = u13Opt('dhxCp');
  if(!(S > 0 && S < 1e12 && d > 0 && d <= 100 && c >= 0 && c < 50)) return uxDash(ids);
  const p = S / ((d + c) / 100);
  setT('dhxP', uxN(Math.round(p), 0)); setT('dhxD', u2F(p * d / 100, 2)); setT('dhxC', u2F(p * c / 100, 2));
}
const U14_CALCS = {bex: bexCalc, whx: whxCalc, otx: otxCalc, rtm: rtmCalc, czx: czxCalc, fex: fexCalc, tey: teyCalc, upx: upxCalc, lix: lixCalc, dhx: dhxCalc};
function u14All(){ Object.values(U14_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(bex|whx|otx|rtm|czx|fex|tey|upx|lix|dhx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U14_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u14All);
document.addEventListener('DOMContentLoaded', u14All);
