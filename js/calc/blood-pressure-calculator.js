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
function dsxCalc(){
  if(!$('dsx')) return; const ids = ['dsxF', 'dsxE', 'dsxS'], P = uxV('dsxP'), ds = ['dsxA', 'dsxB', 'dsxC'].map(i => $(i).value === '' ? 0 : uxV(i));
  if(!(P > 0 && P < 1e12 && ds.every(d => d >= 0 && d <= 100))) return uxDash(ids);
  const f = ds.reduce((a, d) => a * (1 - d / 100), P);
  setT('dsxF', u2F(f, 2)); setT('dsxE', u2P((1 - f / P) * 100, 2)); setT('dsxS', u2F(P - f, 2));
}
function gsxCalc(){
  if(!$('gsx')) return; const ids = ['gsxM', 'gsxC', 'gsxI'], G = uxV('gsxG'), S = $('gsxS').value === '' ? 0 : uxV('gsxS'), R = uxV('gsxR'), Y = uxV('gsxY');
  if(!(G > 0 && G < 1e13 && S >= 0 && R >= 0 && R < 100 && Y > 0 && Y <= 100)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, g = Math.pow(1 + r, n), fv = S * g;
  if(fv >= G){ setT('gsxM', u2F(0, 2)); setT('gsxC', u2F(S, 2)); setT('gsxI', u2F(G - S, 2)); return; }
  const pm = r ? (G - fv) * r / (g - 1) : (G - fv) / n;
  setT('gsxM', u2F(pm, 2)); setT('gsxC', u2F(pm * n + S, 2)); setT('gsxI', u2F(G - pm * n - S, 2));
}
function laxCalc(){
  if(!$('lax')) return; const ids = ['laxL', 'laxT', 'laxI'], P = uxV('laxP'), R = uxV('laxR'), Y = uxV('laxY');
  if(!(P > 0 && P < 1e10 && R >= 0 && R < 100 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, L = r ? P * (1 - Math.pow(1 + r, -n)) / r : P * n;
  setT('laxL', u2F(L, 2)); setT('laxT', u2F(P * n, 2)); setT('laxI', u2F(P * n - L, 2));
}
function mfxCalc(){
  if(!$('mfx')) return; const ids = ['mfxA', 'mfxF'], v = uxV('mfxV'), apr = $('mfxM').value === 'apr';
  if(!(v > 0 && (apr ? v < 100 : v < 0.05))) return uxDash(ids);
  const a = apr ? v : v * 2400;
  setT('mfxA', u2P(a, 2)); setT('mfxF', u2F(a / 2400, 5));
}
function mpxCalc(){
  if(!$('mpx')) return; const ids = ['mpxM', 'mpxP'], S = uxV('mpxS'), D = uxV('mpxD');
  if(!(S > 0 && D > 0 && S > D && S < 400 && D < 300)) return uxDash(ids);
  setT('mpxM', uxN(Math.round(D + (S - D) / 3), 0)); setT('mpxP', uxN(S - D, 0));
}
function hwxCalc(){
  if(!$('hwx')) return; const ids = ['hwxR', 'hwxM', 'hwxW'], S = uxV('hwxS'), H = uxV('hwxH'), W = uxV('hwxWk');
  if(!(S > 0 && S < 1e12 && H > 0 && H <= 168 && W > 0 && W <= 53)) return uxDash(ids);
  setT('hwxR', u2F(S / (H * W), 2)); setT('hwxM', u2F(S / 12, 2)); setT('hwxW', u2F(S / W, 2));
}
function gmxCalc(){
  if(!$('gmx')) return; const ids = ['gmxG', 'gmxI'], v = uxV('gmxV'), mg = $('gmxU').value === 'mmol' ? v * 18.016 : v;
  if(!(mg >= 40 && mg <= 600)) return uxDash(ids);
  const g = 3.31 + 0.02392 * mg;
  setT('gmxG', u2F(g, 1) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%')); setT('gmxI', uxN(Math.round((g - 2.15) * 10.929), 0));
}
function kbxCalc(){
  if(!$('kbx')) return; const ids = ['kbxK', 'kbxH', 'kbxF'], met = +$('kbxA').value, w = uxV('kbxW'), kg = $('kbxU').value === 'lb' ? w * 0.45359237 : w, m = uxV('kbxM');
  if(!(met > 0 && kg >= 20 && kg <= 400 && m > 0 && m <= 1440)) return uxDash(ids);
  const k = met * 3.5 * kg / 200 * m;
  setT('kbxK', uxN(Math.round(k), 0)); setT('kbxH', uxN(Math.round(k / m * 60), 0)); setT('kbxF', uxN(Math.round(k / 7.7), 0));
}
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function snxCalc(){
  if(!$('snx')) return; const ids = ['snxS', 'snxE', 'snxC'], t = ($('snxN').value || '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return uxDash(ids);
  const x = parseFloat(t); if(!isFinite(x)) return uxDash(ids);
  if(x === 0){ ['snxS', 'snxE', 'snxC'].forEach(i => setT(i, '0')); return; }
  const [ms, es] = x.toExponential().split('e'), e = +es, m = parseFloat(ms), e3 = Math.floor(e / 3) * 3, me = parseFloat((x / Math.pow(10, e3)).toPrecision(15));
  const L = '\u2066', R = '\u2069';
  setT('snxS', L + uxN(m, 15) + ' × 10' + u12Sup(e) + R); setT('snxE', L + uxN(me, 15) + ' × 10' + u12Sup(e3) + R); setT('snxC', L + ms.replace('-', '−') + 'E' + e + R);
}
function zsxCalc(){
  if(!$('zsx')) return; const ids = ['zsxZ', 'zsxB', 'zsxA'], x = uxV('zsxX'), mu = uxV('zsxM'), sd = uxV('zsxS');
  if(!(isFinite(x) && isFinite(mu) && sd > 0)) return uxDash(ids);
  const z = (x - mu) / sd, p = b6Phi(z);
  setT('zsxZ', u2F(z, 2)); setT('zsxB', u2P(p * 100, 2)); setT('zsxA', u2P((1 - p) * 100, 2));
}
const U12_CALCS = {dsx: dsxCalc, gsx: gsxCalc, lax: laxCalc, mfx: mfxCalc, mpx: mpxCalc, hwx: hwxCalc, gmx: gmxCalc, kbx: kbxCalc, snx: snxCalc, zsx: zsxCalc};
function u12All(){ Object.values(U12_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dsx|gsx|lax|mfx|mpx|hwx|gmx|kbx|snx|zsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U12_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u12All);
document.addEventListener('DOMContentLoaded', u12All);
