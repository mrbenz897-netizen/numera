/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
const U4_UNITS = {kwh: {ru: 'кВт·ч'}, gb: {fr: 'Go', ru: 'ГБ'}, mb: {fr: 'Mo', ru: 'МБ'}};
function u4U(k){ const m = U4_UNITS[k] || {}; return m[pageLangCode()] || {kwh: 'kWh', gb: 'GB', mb: 'MB'}[k]; }
function u4Big(x){ const a = Math.abs(x); if(a !== 0 && (a >= 1e15 || a < 1e-6)){ const p = x.toExponential(6).replace(/\.?0+e/, 'e').split('e'), d = (p[0].split('.')[1] || '').length, sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); return '\u2066' + uxN(+p[0], d) + ' × 10' + sup + '\u2069'; } return uxN(x, 6); }
function u4Sep(){ return uxN(1.5, 1).indexOf(',') >= 0 ? (pageLangCode() === 'fr' ? '\u202f; ' : '; ') : ', '; }
function enbCalc(){
  if(!$('enb')) return; const ids = ['enbM', 'enbK', 'enbDay', 'enbY'], W = uxV('enbW'), H = uxV('enbH'), P = uxV('enbP');
  if(!(W > 0 && H > 0 && H <= 24 && P >= 0)) return uxDash(ids);
  const k = W * H / 1000, c = k * P;
  setT('enbK', uxN(k, 3) + ' ' + u4U('kwh')); setT('enbDay', u2F(c, 2)); setT('enbM', u2F(c * 30, 2)); setT('enbY', u2F(c * 365, 2));
}
function pydCalc(){
  if(!$('pyd')) return; const ids = ['pydD', 'pydM', 'pydDel', 'pydAng'], v = ['pydX1', 'pydY1', 'pydX2', 'pydY2'].map(uxV);
  if(v.some(x => !isFinite(x))) return uxDash(ids);
  const dx = v[2] - v[0], dy = v[3] - v[1], s = u4Sep();
  setT('pydD', uxN(Math.hypot(dx, dy), 6)); setT('pydM', '(' + uxN((v[0] + v[2]) / 2, 6) + s + uxN((v[1] + v[3]) / 2, 6) + ')');
  setT('pydDel', 'Δx = ' + uxN(dx, 6) + ' · Δy = ' + uxN(dy, 6)); setT('pydAng', (dx || dy) ? uxN(Math.atan2(dy, dx) * 180 / Math.PI, 2) + '°' : '—');
}
function ciaCalc(){
  if(!$('cia')) return; const ids = ['ciaL', 'ciaS', 'ciaC', 'ciaSeg'], r = uxV('ciaR'), A = uxV('ciaA');
  if(!(r > 0 && A > 0 && A <= 360)) return uxDash(ids);
  const t = A * Math.PI / 180, S = 0.5 * r * r * t;
  setT('ciaL', uxN(r * t, 4)); setT('ciaS', uxN(S, 4)); setT('ciaC', uxN(2 * r * Math.sin(t / 2), 4)); setT('ciaSeg', uxN(S - 0.5 * r * r * Math.sin(t), 4));
}
function wgsCalc(){
  if(!$('wgs')) return; const ids = ['wgsMo', 'wgsWk', 'wgsTwo', 'wgsPct'], T = uxV('wgsT'), S = isFinite(uxV('wgsS')) ? uxV('wgsS') : 0, M = uxV('wgsM');
  if(!(T > 0 && S >= 0 && M >= 1)) return uxDash(ids);
  const mo = Math.max(0, T - S) / M;
  setT('wgsMo', u2F(mo, 2)); setT('wgsWk', u2F(mo * 12 / 52, 2)); setT('wgsTwo', u2F(mo / 2, 2)); setT('wgsPct', u2P(Math.min(100, S / T * 100), 1));
}
function ipdCalc(){
  if(!$('ipd')) return; const ids = ['ipdC', 'ipdM', 'ipdU', 'ipdN'], H = uxV('ipdH'), P = uxV('ipdP');
  if(!(H >= 1 && H <= 2147483646 && Number.isInteger(H))) return uxDash(ids);
  const bits = Math.ceil(Math.log2(H + 2) - 1e-12), p = 32 - bits, m = [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, p - i * 8)); return 256 - Math.pow(2, 8 - b); });
  setT('ipdC', '/' + p); setT('ipdM', m.join('.')); setT('ipdU', uxN(Math.pow(2, bits) - 2, 0));
  setT('ipdN', (Number.isInteger(P) && P >= 0 && P <= 30) ? uxN(p >= P ? Math.pow(2, p - P) : 0, 0) : '—');
}
function dcpCalc(){
  if(!$('dcp')) return; const ids = ['dcpP', 'dcpO', 'dcpE', 'dcpZ'], N = uxV('dcpN'), S = uxV('dcpS'), K = uxV('dcpK');
  if(!(Number.isInteger(N) && N >= 1 && N <= 1000 && Number.isInteger(S) && S >= 2 && S <= 1000 && Number.isInteger(K) && K >= 0 && K <= N)) return uxDash(ids);
  const p = 1 / S, lr = Math.log(p / (1 - p)); let lp = N * Math.log(1 - p), P = 0;
  for(let i = 0; i <= N; i++){ if(i >= K) P += Math.exp(lp); lp += Math.log((N - i) / (i + 1)) + lr; }
  P = Math.min(1, P); const Z = Math.pow(1 - p, N), d = x => x > 0 && x < 0.01 ? 6 : 2;
  setT('dcpP', u2P(P * 100, d(P * 100))); setT('dcpO', P > 0 ? uxN(1 / P, 2) : '—'); setT('dcpE', uxN(N / S, 2)); setT('dcpZ', u2P(Z * 100, d(Z * 100)));
}
function exhCalc(){
  if(!$('exh')) return; const ids = ['exhX', 'exhLo', 'exhHi', 'exhL'], b = uxV('exhB'), y = uxV('exhY');
  if(!(b > 0 && b !== 1 && y > 0)) return uxDash(ids);
  let x = Math.log(y) / Math.log(b); if(Math.abs(x - Math.round(x)) < 1e-9) x = Math.round(x);
  const lo = Math.floor(x), hi = Number.isInteger(x) ? x + 1 : Math.ceil(x), bs = uxN(b, 6), pw = n => bs + '^' + uxN(n, 0).replace('−', '-').replace('-', '−') + ' = ' + u4Big(Math.pow(b, n));
  setT('exhX', uxN(x, 6)); setT('exhLo', pw(lo)); setT('exhHi', pw(hi)); setT('exhL', uxN(Math.log10(y), 6));
}
function fdpCalc(){
  if(!$('fdp')) return; const ids = ['fdpM', 'fdpK', 'fdpF', 'fdpS'], A = uxV('fdpA'), P = uxV('fdpP'), u = {fed: 4200, kir: 175, m2: 1}[$('fdpU').value];
  if(!(A > 0 && P > 0 && u)) return uxDash(ids);
  const pm = P / (A * u);
  setT('fdpM', u2F(pm, 2)); setT('fdpK', u2F(pm * 175, 2)); setT('fdpF', u2F(pm * 4200, 2)); setT('fdpS', u2F(pm * 175 / 24, 2));
}
function rpsCalc(){
  if(!$('rps')) return; const ids = ['rpsR', 'rpsT', 'rpsF', 'rpsX'], A = uxV('rpsA'), V = uxV('rpsV'), Wv = uxV('rpsW'), W = isFinite(Wv) ? Wv : 0, u = $('rpsU').value;
  if(!(A > 0 && V >= 0 && W >= 0 && W <= 100) || (u === 'deg' && V >= 90)) return uxDash(ids);
  const f = u === 'deg' ? 1 / Math.cos(V * Math.PI / 180) : Math.sqrt(1 + Math.pow(V / (u === 'x12' ? 12 : 100), 2)), R = A * f;
  setT('rpsR', u2F(R, 2)); setT('rpsT', u2F(R * (1 + W / 100), 2)); setT('rpsF', uxN(f, 4)); setT('rpsX', u2P((f - 1) * 100, 2));
}
function bwdCalc(){
  if(!$('bwd')) return; const ids = ['bwdMo', 'bwdHr', 'bwdDay', 'bwdMin'], S = uxV('bwdS'), H = uxV('bwdH'), D = uxV('bwdD');
  if(!(S > 0 && H > 0 && H <= 24 && D >= 1)) return uxDash(ids);
  const hr = S * 3600 / 8 / 1000, G = ' ' + u4U('gb');
  setT('bwdHr', uxN(hr, 2) + G); setT('bwdDay', uxN(hr * H, 2) + G); setT('bwdMo', uxN(hr * H * D, 2) + G); setT('bwdMin', uxN(S * 60 / 8, 2) + ' ' + u4U('mb'));
}
const U4_CALCS = {enb: enbCalc, pyd: pydCalc, cia: ciaCalc, wgs: wgsCalc, ipd: ipdCalc, dcp: dcpCalc, exh: exhCalc, fdp: fdpCalc, rps: rpsCalc, bwd: bwdCalc};
function u4All(){ Object.values(U4_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(enb|pyd|cia|wgs|ipd|dcp|exh|fdp|rps|bwd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U4_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u4All);
document.addEventListener('DOMContentLoaded', u4All);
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
