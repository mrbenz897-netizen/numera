/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
const hDay = 864e5;
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
const hAdd = (d, n) => new Date(d.getTime() + n * hDay);
const hIso = d => d.toISOString().slice(0, 10);
function hFillToday(id, offset){ const e = $(id); if(e && !e.value) e.value = hIso(hAdd(todayUTC(), offset || 0)); }
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
const b19Sig = x => { if(x === 0) return '0'; const a = Math.abs(x); if(a >= 1e15 || a < 1e-6){ const p = x.toExponential(4).split('e'), sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return '\u2066' + fnM(+p[0], 4) + ' × 10' + sup + '\u2069'; } return fnM(x, Math.max(0, Math.min(10, 5 - Math.floor(Math.log10(a))))); };
const b20Z = id => { const v = b19Num(id); return isNaN(v) ? 0 : v; };
function ccsCalc(){
  if(!$('ccs')) return;
  const ids = ['ccsLoan', 'ccsLender', 'ccsThird', 'ccsTotal', 'ccsPct', 'ccsNet', 'ccsCash'], msg = $('ccsMsg');
  const P = fnV('ccsPrice'), dp = fnV('ccsDown'), o = b20Z('ccsOrig'), pt = b20Z('ccsPts');
  const f = ['ccsAppr', 'ccsTitle', 'ccsTax', 'ccsOther', 'ccsPre', 'ccsCred'].map(b20Z);
  if(!fnOk(P, 1, 1e10) || !fnOk(dp, 0, 100) || !fnOk(o, 0, 10) || !fnOk(pt, 0, 10) || f.some(x => !fnOk(x, 0, 1e9))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const down = P * dp / 100, loan = P - down, lender = loan * (o + pt) / 100, third = f[0] + f[1] + f[2] + f[3];
  const total = lender + third + f[4], net = Math.max(0, total - f[5]);
  setT('ccsLoan', fnM(loan, 2)); setT('ccsLender', fnM(lender, 2)); setT('ccsThird', fnM(third, 2)); setT('ccsTotal', fnM(total, 2));
  setT('ccsPct', fnM(total / P * 100, 2) + ' %'); setT('ccsNet', fnM(net, 2)); setT('ccsCash', fnM(down + net, 2));
}
const B20BP = {2024: [1174, 7078], 2025: [1226, 7391], 2026: [1286, 7749], 2027: [1340, 8077]};
const b20Fra = b => b <= 1954 ? 792 : b >= 1960 ? 804 : 792 + 2 * (b - 1954);
function b20Pia(A, yr){ const [b1, b2] = B20BP[yr]; const x = 0.9 * Math.min(A, b1) + 0.32 * Math.max(0, Math.min(A, b2) - b1) + 0.15 * Math.max(0, A - b2); return Math.floor(x * 10 + 1e-7) / 10; }
function b20SsFactor(birth, claim){
  const d = claim - b20Fra(birth);
  if(d < 0){ const e = -d; return 1 - (Math.min(e, 36) * 5 / 900 + Math.max(0, e - 36) * 5 / 1200); }
  return 1 + d * 2 / 300;
}
function ssbCalc(){
  if(!$('ssb')) return;
  const ids = ['ssbPia', 'ssbFra', 'ssbBen', 'ssbPct', 'ssbYear', 'ssbSpouse'], msg = $('ssbMsg');
  const A = fnV('ssbAime'), yr = $('ssbBp').value, b = fnV('ssbBirth'), y = fnV('ssbAgeY'), m = b20Z('ssbAgeM');
  if(!fnOk(A, 0, 1e6) || !B20BP[yr] || !fnOk(b, 1943, 2010) || !Number.isInteger(b) || !fnOk(y, 62, 70) || !Number.isInteger(y) || !fnOk(m, 0, 11) || !Number.isInteger(m) || y * 12 + m > 840) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const pia = b20Pia(A, yr), fra = b20Fra(b), fac = b20SsFactor(b, y * 12 + m), ben = pia * fac;
  const m2 = x => b4Fix(x, 2);
  setT('ssbPia', m2(pia)); setT('ssbFra', ($('ssbFra').dataset.f || '%y / %m').replace('%y', Math.floor(fra / 12)).replace('%m', fra % 12));
  setT('ssbBen', m2(ben)); setT('ssbPct', fnM(fac * 100, 2) + ' %'); setT('ssbYear', m2(ben * 12)); setT('ssbSpouse', m2(pia / 2));
}
function crbCalc(){
  if(!$('crb')) return;
  const ids = ['crbG', 'crbKcal', 'crbRange', 'crbMeal', 'crbDv', 'crbRda'], msg = $('crbMsg');
  const c = fnV('crbCal'), p = fnV('crbPct'), n = fnV('crbMeals');
  if(!fnOk(c, 500, 10000) || !fnOk(p, 1, 100) || !fnOk(n, 1, 10) || !Number.isInteger(n)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const kc = c * p / 100, g = kc / 4;
  setT('crbG', fnM(g, 1)); setT('crbKcal', fnM(kc, 0)); setT('crbRange', fnM(c * 0.45 / 4, 0) + '–' + fnM(c * 0.65 / 4, 0));
  setT('crbMeal', fnM(g / n, 1)); setT('crbDv', fnM(g / 275 * 100, 1) + ' %');
  const rd = $('crbRda').dataset; setT('crbRda', g >= 130 ? rd.yes : rd.no);
}
function b20Conv(pfx, F, outs, lo){
  if(!$(pfx)) return;
  const ids = Object.keys(outs), msg = $(pfx + 'Msg');
  const v = fnV(pfx + 'Val'), f = $(pfx + 'From').value;
  if(!fnOk(v, lo, 1e18) || !F[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const base = v * F[f];
  ids.forEach(i => setT(i, b19Sig(base / F[outs[i][0]]) + ' ' + outs[i][1]));
  return base;
}
const B20PR = {Pa: 1, kPa: 1e3, MPa: 1e6, bar: 1e5, mbar: 100, psi: 6894.757293168361, atm: 101325, mmHg: 133.322387415, inHg: 3386.388640341, torr: 101325 / 760, kgfcm2: 98066.5};
function prsCalc(){
  b20Conv('prs', B20PR, {prsPa: ['Pa', 'Pa'], prsKpa: ['kPa', 'kPa'], prsMpa: ['MPa', 'MPa'], prsBar: ['bar', 'bar'], prsMbar: ['mbar', 'mbar'], prsPsi: ['psi', 'psi'],
    prsAtm: ['atm', 'atm'], prsMmhg: ['mmHg', 'mmHg'], prsInhg: ['inHg', 'inHg'], prsTorr: ['torr', 'Torr'], prsKgf: ['kgfcm2', 'kgf/cm²']}, 0);
}
const B20TQ = {Nm: 1, kNm: 1000, Ncm: 0.01, lbfft: 1.3558179483314004, lbfin: 0.1129848290276167, ozfin: 0.007061551814, kgfm: 9.80665, kgfcm: 0.0980665};
function trqCalc(){
  b20Conv('trq', B20TQ, {trqNm: ['Nm', 'N·m'], trqKnm: ['kNm', 'kN·m'], trqNcm: ['Ncm', 'N·cm'], trqLbfft: ['lbfft', 'lbf·ft'], trqLbfin: ['lbfin', 'lbf·in'],
    trqOzfin: ['ozfin', 'ozf·in'], trqKgfm: ['kgfm', 'kgf·m'], trqKgfcm: ['kgfcm', 'kgf·cm']}, 0);
}
const B20BW = {bps: 1, kbps: 1e3, Mbps: 1e6, Gbps: 1e9, Tbps: 1e12, Bps: 8, kBps: 8e3, MBps: 8e6, GBps: 8e9, KiBps: 8192, MiBps: 8388608, GiBps: 8589934592};
function bwcCalc(){
  const base = b20Conv('bwc', B20BW, {bwcBps: ['bps', 'bit/s'], bwcKbps: ['kbps', 'kbit/s'], bwcMbps: ['Mbps', 'Mbit/s'], bwcGbps: ['Gbps', 'Gbit/s'], bwcByte: ['Bps', 'B/s'],
    bwcKB: ['kBps', 'kB/s'], bwcMB: ['MBps', 'MB/s'], bwcGB: ['GBps', 'GB/s'], bwcKiB: ['KiBps', 'KiB/s'], bwcMiB: ['MiBps', 'MiB/s']}, 0);
  const vol = ['bwcHour', 'bwcDay', 'bwcMonth'];
  if(base === undefined){ vol.forEach(i => setT(i, '—')); return; }
  const Bps = base / 8;
  setT('bwcHour', b19Sig(Bps * 3600 / 1e9) + ' GB'); setT('bwcDay', b19Sig(Bps * 86400 / 1e9) + ' GB'); setT('bwcMonth', b19Sig(Bps * 2592000 / 1e12) + ' TB');
}
const b20T = x => Math.abs(x) < 1e-12 ? 0 : x;
function trgCalc(){
  if(!$('trg')) return;
  const ids = ['trgSin', 'trgCos', 'trgTan', 'trgCsc', 'trgSec', 'trgCot', 'trgRad', 'trgDeg'], inv = ['trgAsin', 'trgAcos', 'trgAtan'], msg = $('trgMsg');
  const a = fnV('trgAng'), u = $('trgUnit').value;
  if(!fnOk(a, -1e9, 1e9) || !B20AU[u]){ b4Fail(ids.concat(inv), msg, 'v'); return; }
  b4Ok(msg);
  let r = a * B20AU[u];
  if(u === 'deg' && Number.isInteger(a)){ const k = ((a % 360) + 360) % 360; r = k * Math.PI / 180; }
  const s = b20T(Math.sin(r)), c = b20T(Math.cos(r)), f6 = x => fnM(x === 0 ? 0 : x, 6), und = id => setT(id, $(id).dataset.u || '∞');
  setT('trgSin', f6(s)); setT('trgCos', f6(c));
  c === 0 ? und('trgTan') : setT('trgTan', f6(s / c)); s === 0 ? und('trgCsc') : setT('trgCsc', f6(1 / s));
  c === 0 ? und('trgSec') : setT('trgSec', f6(1 / c)); s === 0 ? und('trgCot') : setT('trgCot', f6(c / s));
  const rr = a * B20AU[u]; setT('trgRad', fnM(rr, 6) + ' rad'); setT('trgDeg', fnM(rr * 180 / Math.PI, 6) + '°');
  const x = b19Num('trgX'), sh = t => fnM(t * 180 / Math.PI, 4) + '° = ' + fnM(t, 6) + ' rad';
  if(!isFinite(x)){ inv.forEach(i => setT(i, '—')); return; }
  setT('trgAsin', Math.abs(x) <= 1 ? sh(Math.asin(x)) : '—'); setT('trgAcos', Math.abs(x) <= 1 ? sh(Math.acos(x)) : '—'); setT('trgAtan', sh(Math.atan(x)));
}
const b20Leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const b20Bday = (y, m, d) => new Date(Date.UTC(y, m, (m === 1 && d === 29 && !b20Leap(y)) ? 28 : d, 12));
function b20Wd(date){ const l = pageLangCode(); try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l, {timeZone: 'UTC', weekday: 'long'}).format(date); } catch(_) { return ''; } }
function bthCalc(){
  if(!$('bth')) return;
  const ids = ['bthAge', 'bthWd', 'bthNext', 'bthDays', 'bthTurn', 'bthLived'], msg = $('bthMsg');
  hFillToday('bthOn');
  const b = hDate('bthDob'), on = hDate('bthOn');
  if(!b || !on) return b4Fail(ids, msg, 'd');
  if(b > on || b.getUTCFullYear() < 1900 || on.getUTCFullYear() - b.getUTCFullYear() > 150) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const by = b.getUTCFullYear(), bm = b.getUTCMonth(), bd = b.getUTCDate(), oy = on.getUTCFullYear(), om = on.getUTCMonth(), od = on.getUTCDate();
  let y = oy - by, m = om - bm, d = od - bd;
  if(d < 0){ m--; d += new Date(Date.UTC(oy, om, 0)).getUTCDate(); }
  if(m < 0){ y--; m += 12; }
  setT('bthAge', ($('bthAge').dataset.f || '%y / %m / %d').replace('%y', y).replace('%m', m).replace('%d', d));
  setT('bthWd', b20Wd(b));
  let nx = b20Bday(oy, bm, bd); if(nx < on) nx = b20Bday(oy + 1, bm, bd);
  const left = Math.round((nx - on) / hDay), td = $('bthDays').dataset;
  setT('bthNext', fmtGreg(nx)); setT('bthDays', left === 0 ? (td.t || '0') : nwNum(left, 0)); setT('bthTurn', nwNum(nx.getUTCFullYear() - by, 0));
  setT('bthLived', nwNum(Math.round((on - b) / hDay), 0));
}
[['ccs', ccsCalc], ['ssb', ssbCalc], ['crb', crbCalc], ['prs', prsCalc], ['trq', trqCalc], ['trg', trgCalc], ['bth', bthCalc], ['bwc', bwcCalc]].forEach(([p, fn]) => {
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
