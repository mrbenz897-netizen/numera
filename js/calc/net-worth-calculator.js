/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
const NWX_KEY = 'calcrely-networth-snapshot';
function nwNetNow(){
  const v = ['nwtCash', 'nwtInv', 'nwtRet', 'nwtHome', 'nwtCar', 'nwtOther', 'nwtMort', 'nwtCarLoan', 'nwtStud', 'nwtCc', 'nwtDebt'].map(i => b16z(fnV(i)));
  if(v.some(x => !fnOk(x, 0, 1e13))) return NaN;
  return v.slice(0, 6).reduce((a, x) => a + x, 0) - v.slice(6).reduce((a, x) => a + x, 0);
}
function nwxGet(){ try { const o = JSON.parse(localStorage.getItem(NWX_KEY) || 'null'); return o && isFinite(o.v) && o.d ? o : null; } catch(e){ return null; } }
function nwxDate(iso){ try { return new Date(iso + 'T12:00:00').toLocaleDateString(pageLangCode() === 'zh' ? 'zh-CN' : pageLangCode(), Object.assign({month: 'short', day: 'numeric'}, iso.slice(0, 4) !== String(new Date().getFullYear()) ? {year: 'numeric'} : {})); } catch(e){ return iso; } }
function nwxCalc(){
  if(!$('nwt')) return;
  const net = nwNetNow();
  if($('nwx')){
    const snap = nwxGet();
    if(!snap){ setT('nwxLast', '—'); setT('nwxChg', '—'); setT('nwxPct', '—'); }
    else {
      if($('nwxLast')) $('nwxLast').dir = pageLangCode() === 'ar' ? 'rtl' : 'ltr';
      setT('nwxLast', '\u2066' + fnM(snap.v) + '\u2069 · ' + nwxDate(snap.d));
      if(!isFinite(net)){ setT('nwxChg', '—'); setT('nwxPct', '—'); }
      else {
        const d = net - snap.v, sg = d > 0 ? '+' : d < 0 ? '−' : '';
        setT('nwxChg', '\u2066' + sg + fnM(Math.abs(d)) + '\u2069'); setT('nwxPct', snap.v !== 0 ? '\u2066' + sg + fnP(Math.abs(d / snap.v * 100), 1) + '\u2069' : '—');
      }
    }
  }
  if($('nwaAge')){
    const a = fnV('nwaAge'), out = ['nwaGrp', 'nwaMed', 'nwaMean', 'nwaDiff', 'nwaX'];
    if(!(a >= 18 && a <= 120) || !isFinite(net)){ out.forEach(i => setT(i, '—')); return; }
    /* [upper age bound (exclusive), median, mean, label] — Federal Reserve SCF 2022, Table 2, 2022 dollars */
    const G = [[35, 39000, 183500, 'Under 35'], [45, 135600, 549600, '35–44'], [55, 247200, 975800, '45–54'], [65, 364500, 1566900, '55–64'], [75, 409900, 1794600, '65–74'], [Infinity, 335600, 1624100, '75 or older']];
    const g = G.find(x => a < x[0]), d = net - g[1];
    setT('nwaGrp', g[3]); setT('nwaMed', fnM(g[1])); setT('nwaMean', fnM(g[2]));
    setT('nwaDiff', tr(d >= 0 ? 'nwaAbove' : 'nwaBelow').replace('{v}', fnM(Math.abs(d))));
    setT('nwaX', num(Math.round(net / g[1] * 100) / 100, 2) + '×');
  }
}
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#nwxSave, #nwxClear'); if(!b) return;
  const msg = $('nwxMsg');
  if(b.id === 'nwxSave'){
    const net = nwNetNow(); if(!isFinite(net)) return;
    try { localStorage.setItem(NWX_KEY, JSON.stringify({d: new Date().toISOString().slice(0, 10), v: net})); if(msg) msg.textContent = msg.dataset.ok || ''; } catch(err){}
  } else { try { localStorage.removeItem(NWX_KEY); } catch(err){} if(msg) msg.textContent = ''; }
  nwxCalc();
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^nw[ta][A-Z]/.test(e.target.id || '')) nwxCalc(); }));
document.addEventListener('numera:languagechange', nwxCalc);
document.addEventListener('DOMContentLoaded', nwxCalc);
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
