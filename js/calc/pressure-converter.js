/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function u3Hex(s){ const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim()); if(!m) return null; let h = m[1]; if(h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function u3ToHex(c){ return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function u3Lum(c){ const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function u3Ratio(a, b){ const x = u3Lum(a), y = u3Lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function u3Hsl(c){ const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if(mx !== mn){ const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function u3Rgb(h, s, l){ if(!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
function u3Ar(n, one, two, few, many){ return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
function ppvCalc(){
  if(!$('ppv')) return; const ids = ['ppvR', 'ppvN', 'ppvPPD', 'ppvV'], P = uxV('ppvP'), D = uxV('ppvD');
  if(!(P > 0 && D > 0)) return uxDash(ids);
  const K = 1 / Math.tan(Math.PI / 10800), dIn = $('ppvU').value === 'cm' ? D / 2.54 : D, R = K / P, N = K / dIn;
  setT('ppvR', uxN(R * 2.54, 1) + ' cm · ' + uxN(R, 1) + ' in'); setT('ppvN', uxN(N, 0) + ' PPI'); setT('ppvPPD', uxN(P * dIn * Math.tan(Math.PI / 180), 1)); setT('ppvV', tr(P >= N ? 'ppvYes' : 'ppvNo'));
}
function dtgCalc(){
  if(!$('dtg')) return; const ids = ['dtgU', 'dtgF', 'dtgf', 'dtgR', 'dtgd', 'dtgt'], d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(($('dtgD').value || '').trim()), t = /^(\d{1,2}):(\d{2})/.exec(($('dtgT').value || '').trim());
  let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){} setT('dtgZ', z || '—');
  if(!d) return uxDash(ids); const ms = new Date(+d[1], +d[2] - 1, +d[3], t ? +t[1] : 0, t ? +t[2] : 0, 0).getTime(); if(!isFinite(ms)) return uxDash(ids);
  const s = Math.floor(ms / 1000); setT('dtgU', String(s)); [['dtgF', 'F'], ['dtgf', 'f'], ['dtgR', 'R'], ['dtgd', 'd'], ['dtgt', 't']].forEach(([i, k]) => setT(i, '<t:' + s + ':' + k + '>'));
}
function stqCalc(){
  if(!$('stq')) return; const ids = ['stqN', 'stqPct', 'stqWk'], D = uxV('stqD'), L = uxV('stqL'), G = uxV('stqG');
  if(!(D > 0 && L > 0)) return uxDash(ids);
  const km = $('stqU').value === 'mi' ? D * 1.609344 : D, Lm = $('stqLU').value === 'in' ? L * 0.0254 : L / 100, N = km * 1000 / Lm;
  setT('stqN', uxN(Math.round(N), 0));
  if(G > 0){ const wk = G * 7 * Lm / 1000; setT('stqPct', u2P(N / G * 100, 0)); setT('stqWk', uxN(wk, 1) + ' km · ' + uxN(wk / 1.609344, 1) + ' mi'); } else { setT('stqPct', '—'); setT('stqWk', '—'); }
}
function prdCalc(){
  if(!$('prd')) return; const ids = ['prdA', 'prdG', 'prdAtm', 'prdPsi'], H = uxV('prdH');
  if(!(H >= 0) || !isFinite(H)) return uxDash(ids);
  const hm = $('prdU').value === 'ft' ? H * 0.3048 : H, g = ($('prdW').value === 'fresh' ? 1000 : 1025) * 9.80665 * hm, a = g + 101325;
  setT('prdA', u2F(a / 1e5, 3) + ' bar'); setT('prdG', u2F(g / 1e5, 3) + ' bar · ' + uxN(g / 1000, 1) + ' kPa'); setT('prdAtm', uxN(a / 101325, 3) + ' atm'); setT('prdPsi', uxN(a / 6894.757293168, 2) + ' psi');
}
function lgxCalc(){
  if(!$('lgx')) return; const ids = ['lgxX', 'lgxN', 'lgxP'], B = uxV('lgxB'), Y = uxV('lgxY'); u2Msg('lgx');
  if(isNaN(B) || isNaN(Y)) return uxDash(ids);
  if(!(B > 0 && B !== 1 && Y > 0)){ uxDash(ids); return u2Msg('lgx', tr('lgxErr')); }
  const x = Math.log(Y) / Math.log(B); setT('lgxX', uxN(x, 6));
  if(B > 1){ let n = Math.ceil(x - 1e-9); if(Math.pow(B, n) < Y * (1 - 1e-12)) n++; setT('lgxN', String(n).replace('-', '−')); setT('lgxP', uxN(Math.pow(B, n), 6)); } else { setT('lgxN', '—'); setT('lgxP', '—'); }
}
function hxkCalc(){
  if(!$('hxk')) return; const ids = ['hxkCmyk', 'hxkComp', 'hxkInv', 'hxkGray'], c = u3Hex($('hxkC').value);
  if(!c) return uxDash(ids);
  const mx = Math.max(...c), mn = Math.min(...c), K = 1 - mx / 255, p = v => Math.round(v * 100) + '%';
  const [C, M, Y] = c.map(v => K >= 1 ? 0 : (1 - v / 255 - K) / (1 - K));
  setT('hxkCmyk', 'C ' + p(C) + ' · M ' + p(M) + ' · Y ' + p(Y) + ' · K ' + p(K)); setT('hxkComp', u3ToHex(c.map(v => mx + mn - v))); setT('hxkInv', u3ToHex(c.map(v => 255 - v)));
  const g = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; setT('hxkGray', u3ToHex([g, g, g]));
}
function bflCalc(){
  if(!$('bfl')) return; const ids = ['bflBF', 'bflM3', 'bflFt3', 'bflPBF', 'bflPM3'], V = uxV('bflV'), P = uxV('bflP'), BFm3 = 0.002359737216;
  if(!(V > 0)) return uxDash(ids);
  const f = {m3: 1 / BFm3, bf: 1, ft3: 12}[$('bflU').value], bf = V * f;
  setT('bflBF', uxN(bf, 2)); setT('bflM3', uxN(bf * BFm3, 4)); setT('bflFt3', uxN(bf / 12, 3));
  if(P > 0){ setT('bflPBF', u2F(P / f, 2)); setT('bflPM3', u2F(P / f / BFm3, 2)); } else { setT('bflPBF', '—'); setT('bflPM3', '—'); }
}
function ccfCalc(){
  if(!$('ccf')) return; const ids = ['ccfS', 'ccfSR', 'ccfNow'], t = u3Hex($('ccfT').value), b = u3Hex($('ccfB').value), T = +$('ccfL').value; u2Msg('ccf');
  if(!t || !b) return uxDash(ids);
  const r0 = u3Ratio(t, b), R = x => uxN(Math.floor(x * 100 + 1e-9) / 100, 2) + ':1'; setT('ccfNow', R(r0));
  if(r0 >= T){ setT('ccfS', u3ToHex(t)); setT('ccfSR', R(r0)); return; }
  const [h, s, l] = u3Hsl(t), dark = u3Lum(b) > 0.18, dirs = dark ? [-1, 1] : [1, -1];
  for(const dir of dirs){ for(let k = 1; k <= 1000; k++){ const L = l + dir * k / 1000; if(L < 0 || L > 1) break; const c = u3Rgb(h, s, L).map(Math.round), r = u3Ratio(c, b);
    if(r >= T){ setT('ccfS', u3ToHex(c)); setT('ccfSR', R(r)); return; } } }
  setT('ccfS', '—'); setT('ccfSR', '—'); u2Msg('ccf', tr('ccfErr'));
}
function cdbCalc(){
  if(!$('cdb')) return; const ids = ['cdbN', 'cdbDate', 'cdbWk', 'cdbAge'], m = +$('cdbM').value, d = uxV('cdbD'), Y = uxV('cdbY');
  if(!(d >= 1 && d <= 31 && d % 1 === 0)) return uxDash(ids);
  const now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); let T = null, y;
  for(y = now.getFullYear(); y <= now.getFullYear() + 8; y++){ const u = Date.UTC(y, m - 1, d); if(new Date(u).getUTCDate() === d && u >= t0){ T = u; break; } }
  if(T === null) return uxDash(ids);
  const n = Math.round((T - t0) / 86400000), w = Math.floor(n / 7), r = n % 7, ar = pageLangCode() === 'ar';
  setT('cdbN', n === 0 ? tr('cdbToday') : uxN(n, 0));
  setT('cdbDate', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(T)));
  if(ar){ const a = w ? u3Ar(w, 'أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعًا') : '', b2 = r || !w ? (r === 0 ? '0 يوم' : u3Ar(r, 'يوم', 'يومان', 'أيام', 'يومًا')) : ''; setT('cdbWk', a && b2 ? a + ' و' + b2 : a || b2); }
  else setT('cdbWk', (w ? w + ' ' + tr('cdbW') + ' ' : '') + (r || !w ? r + ' ' + tr('cdbDd') : '').trim());
  setT('cdbAge', Y > 0 && Y <= y ? String(y - Y) : '—');
}
function trsCalc(){
  if(!$('trs')) return; const ids = ['trsS', 'trsAB', 'trsArea', 'trsP'], a = uxV('trsA'), b = uxV('trsB'), C = uxV('trsC');
  if(!(a > 0 && b > 0 && C > 0 && C < 180)) return uxDash(ids);
  const cr = C * Math.PI / 180, c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(cr)), A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180 / Math.PI;
  setT('trsS', uxN(c, 4)); setT('trsAB', uxN(A, 2) + '° · ' + uxN(180 - A - C, 2) + '°'); setT('trsArea', uxN(0.5 * a * b * Math.sin(cr), 4)); setT('trsP', uxN(a + b + c, 4));
}
const U3_CALCS = {ppv: ppvCalc, dtg: dtgCalc, stq: stqCalc, prd: prdCalc, lgx: lgxCalc, hxk: hxkCalc, bfl: bflCalc, ccf: ccfCalc, cdb: cdbCalc, trs: trsCalc};
function u3All(){ Object.values(U3_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ppv|dtg|stq|prd|lgx|hxk|bfl|ccf|cdb|trs)[A-Z]/.exec(e.target.id || ''); if(m) U3_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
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
