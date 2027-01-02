/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
