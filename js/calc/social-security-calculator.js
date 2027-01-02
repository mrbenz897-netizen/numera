/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
function hmyCalc(){
  if(!$('hmy')) return; const ids = ['hmyA', 'hmyP'], T = uxV('hmyT'), H = uxV('hmyH'), imp = $('hmyU').value === 'i';
  if(!(T > 0 && T < 1e6 && H > 0 && H < (imp ? 40 : 100))) return uxDash(ids);
  const per = imp ? 2000 * 9 / (110 * H) : 1 / (2.35 * H / 100);
  setT('hmyA', u2F(T * per, 1)); setT('hmyP', u2F(per, 1));
}
function sdqCalc(){
  if(!$('sdq')) return; const ids = ['sdqC', 'sdqT', 'sdqS'], D = uxV('sdqD'), B = uxV('sdqB'), H = uxV('sdqH');
  if(!(D >= 0 && B >= 0 && H >= 0 && D < 1e5 && B < 1e5 && H < 1e5)) return uxDash(ids);
  const c = Math.PI * D * D / 4, t = B * H / 2;
  if(!(c + t > 0)) return uxDash(ids);
  setT('sdqC', u2F(c, 2)); setT('sdqT', u2F(t, 2)); setT('sdqS', u2F(c + t, 2));
}
function sgxCalc(){
  if(!$('sgx')) return; const ids = ['sgxL', 'sgxP'], N = uxV('sgxN'), W = uxV('sgxW'), H = uxV('sgxH'), P = uxV('sgxPc'), X = uxV('sgxX');
  if(!(N >= 1 && N < 1e4 && W > 0 && H > 0 && W < 1e3 && H < 1e3 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const L = N * 2 * (W + H);
  setT('sgxL', uxN(L, 1)); setT('sgxP', uxN(Math.ceil(L * (1 + X / 100) / P - 1e-9), 0));
}
function cnxCalc(){
  if(!$('cnx')) return; const ids = ['cnxE', 'cnxL', 'cnxT'], d = u15D('cnxD');
  if(isNaN(d)) return uxDash(ids);
  setT('cnxE', u15Fmt(d + 266 * 864e5, false)); setT('cnxL', u15Fmt(d + 271 * 864e5, false)); setT('cnxT', u15Fmt(d + 14 * 864e5, true));
}
function pwxCalc(){
  if(!$('pwx')) return; const ids = ['pwxD', 'pwxE', 'pwxN'], L = u15D('pwxL'), W = uxV('pwxW');
  if(isNaN(L) || !(W >= 1 && W <= 42 && Math.floor(W) === W)) return uxDash(ids);
  const s = L + 7 * W * 864e5;
  setT('pwxD', u15Fmt(s, true)); setT('pwxE', u15Fmt(s + 6 * 864e5, true)); setT('pwxN', uxN(Math.round((s - u15Today()) / 864e5), 0));
}
function rdqCalc(){
  if(!$('rdq')) return; const ids = ['rdqW', 'rdqN', 'rdqM'], A = uxV('rdqA'), F = uxV('rdqF'), S = uxV('rdqS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && F + S < 100)) return uxDash(ids);
  const w = A * (F + S) / 100;
  setT('rdqW', u2F(w, 2)); setT('rdqN', u2F(A - w, 2)); setT('rdqM', u2F((A - w) / 12, 2));
}
function rtxCalc(){
  if(!$('rtx')) return; const ids = ['rtxR', 'rtxT', 'rtxD'], C = uxV('rtxC'), t1 = uxV('rtxN'), t2 = uxV('rtxL'), Y = uxV('rtxY'), R = uxV('rtxG');
  if(!(C > 0 && C < 1e9 && t1 >= 0 && t1 < 100 && t2 >= 0 && t2 < 100 && Y >= 0 && Y <= 80 && R > -50 && R < 50)) return uxDash(ids);
  const g = Math.pow(1 + R / 100, Y), ro = C * (1 - t1 / 100) * g, tr = C * g * (1 - t2 / 100);
  setT('rtxR', uxN(Math.round(ro), 0)); setT('rtxT', uxN(Math.round(tr), 0)); setT('rtxD', u14S(Math.round(ro - tr), 0));
}
function ssxCalc(){
  if(!$('ssx')) return; const ids = ['ssxB', 'ssxE', 'ssxL'], A1 = uxV('ssxA1'), B1 = uxV('ssxB1'), A2 = uxV('ssxA2'), B2 = uxV('ssxB2'), L = uxV('ssxX');
  if(!(A1 >= 62 && A2 <= 70 && A2 > A1 && B1 > 0 && B2 > B1 && B2 < 1e6 && L >= 62 && L <= 110)) return uxDash(ids);
  const m = (B2 * A2 - B1 * A1) / (B2 - B1), t = (b, x) => b * Math.max(0, L - x) * 12;
  setT('ssxB', u2F(m, 1)); setT('ssxE', uxN(Math.round(t(B1, A1)), 0)); setT('ssxL', uxN(Math.round(t(B2, A2)), 0));
}
function cgxCalc(){
  if(!$('cgx')) return; const ids = ['cgxD', 'cgxN', 'cgxS'], e = $('cgxP');
  if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), d = Date.UTC(p[0] + 1, p[1] - 1, p[2] + 1), n = Math.round((d - u15Today()) / 864e5);
  if(isNaN(d)) return uxDash(ids);
  setT('cgxD', u15Fmt(d, true)); setT('cgxN', uxN(Math.max(0, n), 0)); setT('cgxS', u15Tr('cgx', n <= 0 ? 'y' : 'n'));
}
function wfxCalc(){
  if(!$('wfx')) return; const ids = ['wfxN', 'wfxM', 'wfxS'], h = uxV('wfxH'), q = uxV('wfxQ'), w1 = uxV('wfxW1'), w2 = uxV('wfxW2'), w3 = uxV('wfxW3'), T = uxV('wfxT');
  if(!(h >= 0 && h <= 100 && q >= 0 && q <= 100 && w1 >= 0 && w2 >= 0 && w3 > 0 && Math.abs(w1 + w2 + w3 - 100) < 0.01 && T > 0 && T <= 100)) return uxDash(ids);
  const base = h * w1 / 100 + q * w2 / 100, need = (T - base) / (w3 / 100);
  setT('wfxN', u2F(need, 2)); setT('wfxM', u2F(base + w3, 2)); setT('wfxS', u15Tr('wfx', need > 100 ? 'no' : need <= 0 ? 'done' : 'ok'));
}
function fbxCalc(){
  if(!$('fbx')) return; const ids = ['fbxF', 'fbxI', 'fbxN'], B = uxV('fbxB'), S = uxV('fbxS');
  if(!(B > 0 && B < 1e10 && S >= 0 && S < 30)) return uxDash(ids);
  const f = Math.min(B, 1e6) * 0.22 + Math.max(0, B - 1e6) * 0.37, i = B * 0.0765;
  setT('fbxF', u2F(f, 2)); setT('fbxI', u2F(i, 2)); setT('fbxN', u2F(B - f - i - B * S / 100, 2));
}
const U17_CALCS = {hmy: hmyCalc, sdq: sdqCalc, sgx: sgxCalc, cnx: cnxCalc, pwx: pwxCalc, rdq: rdqCalc, rtx: rtxCalc, ssx: ssxCalc, cgx: cgxCalc, wfx: wfxCalc, fbx: fbxCalc};
function u17All(){ Object.values(U17_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(hmy|sdq|sgx|cnx|pwx|rdq|rtx|ssx|cgx|wfx|fbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U17_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u17All);
document.addEventListener('DOMContentLoaded', u17All);
