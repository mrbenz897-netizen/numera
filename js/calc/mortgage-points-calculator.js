/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
const hDay = 864e5;
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
const hAdd = (d, n) => new Date(d.getTime() + n * hDay);
const hIso = d => d.toISOString().slice(0, 10);
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
const b20Z = id => { const v = b19Num(id); return isNaN(v) ? 0 : v; };
const b22M = x => !isFinite(x) ? '—' : b4Fix(x, 2).replace(/[\u200e\u200f]/g, '').replace(/^[-\u2212]/, '−');
const B22WE = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0], none: []};
function b22Hol(s){
  const out = new Set(), parts = String(s || '').split(/[\s,;،]+/).filter(Boolean);
  for(const p of parts){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p)) return null;
    const d = new Date(p + 'T12:00:00Z');
    if(isNaN(d) || hIso(d) !== p) return null;
    out.add(p);
  }
  return out;
}
function bdcCalc(){
  if(!$('bdc')) return;
  const ids = ['bdcBiz', 'bdcCal', 'bdcWkd', 'bdcHolN', 'bdcWeeks', 'bdcPlus'], msg = $('bdcMsg');
  const a = hDate('bdcStart'), b = hDate('bdcEnd'), we = B22WE[$('bdcWe').value], inc = $('bdcInc').value === 'y';
  if(!a || !b || !we) return b4Fail(ids, msg, 'd');
  const span = Math.round((b - a) / hDay);
  if(span < 0 || span > 36525) return b4Fail(ids, msg, 'r');
  const hol = b22Hol($('bdcHol').value);
  if(!hol) return b4Fail(ids, msg, 'h');
  b4Ok(msg);
  const cal = inc ? span + 1 : span; let wkd = 0, hn = 0;
  for(let i = 0; i < cal; i++){
    const d = hAdd(a, i);
    if(we.includes(d.getUTCDay())) wkd++; else if(hol.has(hIso(d))) hn++;
  }
  const biz = cal - wkd - hn;
  setT('bdcBiz', nwNum(biz, 0)); setT('bdcCal', nwNum(cal, 0)); setT('bdcWkd', nwNum(wkd, 0)); setT('bdcHolN', nwNum(hn, 0)); setT('bdcWeeks', fnM(biz / 5, 1));
  const n = fnV('bdcAdd');
  if(!(Number.isInteger(n) && n >= 0 && n <= 20000)){ setT('bdcPlus', '—'); return; }
  let d = a, k = 0;
  while(k < n){ d = hAdd(d, 1); if(!we.includes(d.getUTCDay()) && !hol.has(hIso(d))) k++; }
  setT('bdcPlus', fmtGreg(d) + ' · ' + hIso(d));
}
const B22CAT = [[1, 1], [3, 4], [6, 10], [12, 15], [24, 24]];
function b22CatH(t){
  if(t >= 24) return 24 + 4 * (t / 12 - 2);
  for(let i = 1; i < B22CAT.length; i++){
    const [x0, y0] = B22CAT[i - 1], [x1, y1] = B22CAT[i];
    if(t <= x1) return y0 + (y1 - y0) * (t - x0) / (x1 - x0);
  }
  return NaN;
}
function cagCalc(){
  if(!$('cag')) return;
  const ids = ['cagHuman', 'cagStage', 'cagVet', 'cagNext'], msg = $('cagMsg');
  const y = fnV('cagY'), mRaw = $('cagM') && String($('cagM').value).trim(), m = mRaw === '' ? 0 : fnV('cagM');
  if(!fnOk(y, 0, 30) || !fnOk(m, 0, 11)) return b4Fail(ids, msg, 'v');
  const t = y * 12 + m;
  if(!fnOk(t, 1, 360)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const st = t < 12 ? 'k' : t < 84 ? 'y' : t <= 120 ? 'm' : 's', ds = $('cagStage').dataset, dv = $('cagVet').dataset;
  setT('cagHuman', fnM(b22CatH(t), 1)); setT('cagStage', ds[st] || st); setT('cagVet', st === 's' ? (dv.b || '') : (dv.a || ''));
  setT('cagNext', fnM(b22CatH((Math.floor(t / 12) + 1) * 12), 1));
}
const b22Pay = (L, r, n) => { const i = r / 1200; return i === 0 ? L / n : L * i / (1 - Math.pow(1 + i, -n)); };
function mptCalc(){
  if(!$('mpt')) return;
  const ids = ['mptCost', 'mptPay0', 'mptPay1', 'mptSave', 'mptBe', 'mptNet', 'mptLife'], msg = $('mptMsg');
  const L = fnV('mptLoan'), yr = fnV('mptTerm'), r0 = fnV('mptRate'), pt = fnV('mptPts'), r1 = fnV('mptNew'), kp = fnV('mptKeep');
  if(!fnOk(L, 1, 1e10) || !fnOk(yr, 1, 50) || !Number.isInteger(yr) || !fnOk(r0, 0, 30) || !fnOk(pt, 0, 10) || !fnOk(r1, 0, 30) || !fnOk(kp, 0, 50)) return b4Fail(ids, msg, 'v');
  if(r1 >= r0) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const n = yr * 12, cost = L * pt / 100, p0 = b22Pay(L, r0, n), p1 = b22Pay(L, r1, n), sv = p0 - p1, be = cost / sv, km = Math.min(kp * 12, n);
  setT('mptCost', b22M(cost)); setT('mptPay0', b22M(p0)); setT('mptPay1', b22M(p1)); setT('mptSave', b22M(sv));
  setT('mptBe', ($('mptBe').dataset.f || '%m (%y)').replace('%m', fnM(be, 1)).replace('%y', fnM(be / 12, 1)));
  setT('mptNet', b22M(sv * km - cost)); setT('mptLife', b22M(sv * n - cost));
}
function evcCalc(){
  if(!$('evc')) return;
  const ids = ['evcKwh', 'evcCost', 'evcYear', 'evcPer', 'evcGas', 'evcSave'], msg = $('evcMsg');
  const sys = $('evcSys').value, c = fnV('evcCons'), d = fnV('evcDist'), p = fnV('evcPrice'), ls = b20Z('evcLoss'), ge = fnV('evcGasEff'), gp = fnV('evcGasPrice');
  if((sys !== 'km' && sys !== 'mi') || !fnOk(c, 1e-6, 500) || !fnOk(d, 1e-6, 1e7) || !fnOk(p, 0, 1e4) || !fnOk(ls, 0, 50) || !fnOk(ge, 1e-6, 1000) || !fnOk(gp, 0, 1e4)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const f = 1 + ls / 100, kwh = d * c / 100 * f, cost = kwh * p, gas = sys === 'km' ? d * ge / 100 * gp : d / ge * gp;
  setT('evcKwh', fnM(kwh, 1) + ' kWh'); setT('evcCost', b22M(cost)); setT('evcYear', b22M(cost * 12)); setT('evcPer', b22M(c * f * p));
  setT('evcGas', b22M(gas)); setT('evcSave', b22M(gas - cost));
}
const B22BP = ['n', 'e', 'one', 'two', 'sev'];
function bpcCalc(){
  if(!$('bpc')) return;
  const ids = ['bpcCat', 'bpcBy', 'bpcAdv', 'bpcPP', 'bpcMap'], msg = $('bpcMsg');
  const s = fnV('bpcSys'), d = fnV('bpcDia');
  if(!fnOk(s, 50, 300) || !fnOk(d, 30, 200)) return b4Fail(ids, msg, 'v');
  if(s <= d) return b4Fail(ids, msg, 'o');
  b4Ok(msg);
  const ls = s > 180 ? 4 : s >= 140 ? 3 : s >= 130 ? 2 : s >= 120 ? 1 : 0, ld = d > 120 ? 4 : d >= 90 ? 3 : d >= 80 ? 2 : 0, lv = Math.max(ls, ld), k = B22BP[lv];
  const by = ls > ld ? 's' : ld > ls ? 'd' : 'b';
  setT('bpcCat', $('bpcCat').dataset[k] || k); setT('bpcBy', $('bpcBy').dataset[by] || by); setT('bpcAdv', $('bpcAdv').dataset[k] || '');
  setT('bpcPP', fnM(s - d, 0) + ' mm Hg');
  setT('bpcMap', fnM(d + (s - d) / 3, 0) + ' mm Hg');
}
function rptCalc(){
  if(!$('rpt')) return;
  const ids = ['rptPitch', 'rptAng', 'rptPct', 'rptMul', 'rptRaf', 'rptSurf'], msg = $('rptMsg');
  const ri = fnV('rptRise'), ru = fnV('rptRun'), ln = fnV('rptLen'), ar = b20Z('rptArea');
  if(!fnOk(ri, 1e-9, 1e7) || !fnOk(ru, 1e-9, 1e7) || !fnOk(ln, 1e-9, 1e7) || !fnOk(ar, 0, 1e10)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const k = ri / ru, mul = Math.hypot(ri, ru) / ru;
  setT('rptPitch', fnM(k * 12, 2) + '/12'); setT('rptAng', fnM(Math.atan(k) * 180 / Math.PI, 2) + '°'); setT('rptPct', fnM(k * 100, 1) + ' %');
  setT('rptMul', fnM(mul, 3)); setT('rptRaf', fnM(ln * mul, 2)); setT('rptSurf', ar > 0 ? fnM(ar * mul, 1) : '—');
}
[['bdc', bdcCalc], ['cag', cagCalc], ['mpt', mptCalc], ['evc', evcCalc], ['bpc', bpcCalc], ['rpt', rptCalc]].forEach(([p, fn]) => {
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
