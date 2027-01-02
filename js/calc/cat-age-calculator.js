/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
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
