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
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
