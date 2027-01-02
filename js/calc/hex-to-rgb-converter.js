/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
const b16z = v => isFinite(v) ? v : 0;
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b18Hex = s => { let h = String(s || '').trim().replace(/^#/, ''); if(/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) : null; };
const b18Lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
function cgrCalc(){
  if(!$('cgr')) return;
  const ids = ['cgrRate', 'cgrTotal', 'cgrMult', 'cgrNext'], msg = $('cgrMsg');
  const a = fnV('cgrStart'), b = fnV('cgrEnd'), n = fnV('cgrYears');
  if(!fnOk(a, 1e-9, 1e15) || !fnOk(b, 1e-9, 1e15) || !fnOk(n, 0.01, 200)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const r = Math.pow(b / a, 1 / n) - 1;
  setT('cgrRate', fnM(r * 100, 2) + ' %'); setT('cgrTotal', fnM((b / a - 1) * 100, 2) + ' %'); setT('cgrMult', fnM(b / a, 2) + '×'); setT('cgrNext', fnM(b * (1 + r), 2));
}
function apyCalc(){
  if(!$('apy')) return;
  const ids = ['apyApy', 'apyInt', 'apyBal', 'apyPer'], msg = $('apyMsg');
  const r = fnV('apyRate') / 100, c = $('apyComp').value, P = fnV('apyDep'), d = fnV('apyDays');
  if(!fnOk(r, 0, 1) || !fnOk(P, 0.01, 1e12) || !fnOk(d, 1, 36500) || Math.floor(d) !== d) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const t = d / 365, g = c === 'c' ? Math.exp(r * t) : Math.pow(1 + r / +c, +c * t), I = Math.round(P * (g - 1) * 100) / 100;
  const apy = Math.pow(1 + I / P, 365 / d) - 1;   // Regulation DD, Appendix A general formula; interest rounded to cents first
  setT('apyApy', b4Fix(apy * 100, 2) + ' %'); setT('apyInt', fnM(I, 2)); setT('apyBal', fnM(P + I, 2));
  setT('apyPer', c === 'c' ? '—' : fnM(r / +c * 100, 4) + ' %');
}
function stkCalc(){
  if(!$('stk')) return;
  const ids = ['stkShares', 'stkCost', 'stkAvg', 'stkValue', 'stkPl', 'stkPlPct'], msg = $('stkMsg');
  let sh = 0, cost = 0, bad = false;
  [1, 2, 3, 4].forEach(i => {
    const s = b19Num('stkS' + i), p = b19Num('stkP' + i);
    if(isNaN(s) && isNaN(p)) return;
    if(!fnOk(s, 1e-9, 1e12) || !fnOk(p, 0, 1e9)) { bad = true; return; }
    sh += s; cost += s * p;
  });
  const fee = b16z(fnV('stkFee'));
  if(bad || sh <= 0 || !fnOk(fee, 0, 1e9)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  cost += fee;
  const avg = cost / sh, now = b19Num('stkNow');
  setT('stkShares', fnM(sh, 4)); setT('stkCost', fnM(cost, 2)); setT('stkAvg', fnM(avg, 4));
  if(fnOk(now, 0, 1e9)) { const v = sh * now; setT('stkValue', fnM(v, 2)); setT('stkPl', (v - cost > 0 ? '+' : '') + fnM(v - cost, 2)); setT('stkPlPct', (v - cost > 0 ? '+' : '') + fnM((v - cost) / cost * 100, 2) + ' %'); }
  else ['stkValue', 'stkPl', 'stkPlPct'].forEach(i => setT(i, '—'));
}
function stpCalc(){
  if(!$('stp')) return;
  const ids = ['stpKm', 'stpMi', 'stpPerKm', 'stpPerMi'], msg = $('stpMsg');
  const n = fnV('stpSteps'), s = fnV('stpStride'), u = $('stpSu').value;
  const m = u === 'in' ? s * 0.0254 : s / 100;
  if(!fnOk(n, 1, 1e8) || !fnOk(m, 0.2, 2.5)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const km = n * m / 1000;
  setT('stpKm', fnM(km, 2) + ' km'); setT('stpMi', fnM(km / 1.609344, 2) + ' mi');
  setT('stpPerKm', fnM(Math.round(1000 / m), 0)); setT('stpPerMi', fnM(Math.round(1609.344 / m), 0));
}
const b19Hsl = (r, g, b) => {   // CSS Color 4 sample algorithm
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
  if(d !== 0){ s = (l === 0 || l === 1) ? 0 : (mx - l) / Math.min(l, 1 - l);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
};
const b19Rgb = (h, s, l) => {   // CSS Color 4 hslToRgb
  s /= 100; l /= 100; h = ((h % 360) + 360) % 360;
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
};
const b19Parse = str => {
  const s = String(str || '').trim().toLowerCase();
  const h = b18Hex(s); if(h && /^#?[0-9a-f]{3}([0-9a-f]{3})?$/.test(s)) return h;
  let m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
  if(m){ const c = [+m[1], +m[2], +m[3]]; return c.every(v => v <= 255) ? c : null; }
  m = /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%\s*\)$/.exec(s);
  if(m && +m[2] <= 100 && +m[3] <= 100) return b19Rgb(+m[1], +m[2], +m[3]);
  return null;
};
function hxcCalc(){
  if(!$('hxc')) return;
  const ids = ['hxcHexO', 'hxcRgb', 'hxcHsl', 'hxcLum'], msg = $('hxcMsg');
  const c = b19Parse(b18Txt('hxcIn'));
  if(!c) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const hex = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(), [h, s, l] = b19Hsl(...c);
  setT('hxcHexO', hex); setT('hxcRgb', 'rgb(' + c.join(', ') + ')'); setT('hxcHsl', 'hsl(' + Math.round(h) % 360 + ', ' + Math.round(s) + '%, ' + Math.round(l) + '%)');
  setT('hxcLum', fnM(b18Lum(c), 4));
  const sw = $('hxcSwatch'); if(sw && sw.style) sw.style.background = hex;
}
const B19DS = {B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, PB: 1e15, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776, PiB: 1125899906842624, bit: 0.125};
const b19Sig = x => { if(x === 0) return '0'; const a = Math.abs(x); if(a >= 1e15 || a < 1e-6){ const p = x.toExponential(4).split('e'), sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return '\u2066' + fnM(+p[0], 4) + ' × 10' + sup + '\u2069'; } return fnM(x, Math.max(0, Math.min(10, 5 - Math.floor(Math.log10(a))))); };
function dscCalc(){
  if(!$('dsc')) return;
  const outs = {dscBit: 'bit', dscB: 'B', dscKB: 'kB', dscMB: 'MB', dscGB: 'GB', dscTB: 'TB', dscKiB: 'KiB', dscMiB: 'MiB', dscGiB: 'GiB', dscTiB: 'TiB'}, ids = Object.keys(outs), msg = $('dscMsg');
  const v = fnV('dscVal'), f = $('dscFrom').value;
  if(!fnOk(v, 0, 1e21) || !B19DS[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const bytes = v * B19DS[f];
  ids.forEach(i => setT(i, b19Sig(bytes / B19DS[outs[i]]) + ' ' + outs[i]));
}
const b19Gcd = (a, b) => { while(b) [a, b] = [b, a % b]; return a; };
function asrCalc(){
  if(!$('asr')) return;
  const ids = ['asrRatio', 'asrDec', 'asrNewH', 'asrNewW'], msg = $('asrMsg');
  const w = fnV('asrW'), h = fnV('asrH');
  if(!fnOk(w, 1, 1e6) || !fnOk(h, 1, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  if(Number.isInteger(w) && Number.isInteger(h)) { const g = b19Gcd(w, h); setT('asrRatio', (w / g) + ':' + (h / g)); } else setT('asrRatio', '—');
  setT('asrDec', fnM(w / h, 3) + ':1');
  const nw = b19Num('asrNW'), nh = b19Num('asrNH');
  setT('asrNewH', fnOk(nw, 1e-6, 1e7) ? fnM(nw * h / w, 2) : '—');
  setT('asrNewW', fnOk(nh, 1e-6, 1e7) ? fnM(nh * w / h, 2) : '—');
}
function ppiCalc(){
  if(!$('ppi')) return;
  const ids = ['ppiPpi', 'ppiDiagPx', 'ppiDot', 'ppiSize', 'ppiCm'], msg = $('ppiMsg');
  const w = fnV('ppiW'), h = fnV('ppiH'), d = fnV('ppiD');
  if(!fnOk(w, 1, 1e5) || !fnOk(h, 1, 1e5) || !fnOk(d, 0.1, 1000)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const dp = Math.hypot(w, h), ppi = dp / d;
  setT('ppiPpi', fnM(ppi, 2)); setT('ppiDiagPx', fnM(dp, 2)); setT('ppiDot', fnM(25.4 / ppi, 4) + ' mm');
  setT('ppiSize', fnM(w / ppi, 2) + ' × ' + fnM(h / ppi, 2) + ' in'); setT('ppiCm', fnM(d * 2.54, 2) + ' cm');
}
function bftCalc(){
  if(!$('bft')) return;
  const ids = ['bftEach', 'bftTotal', 'bftCost', 'bftM3'], msg = $('bftMsg');
  const t = fnV('bftT'), w = fnV('bftW'), l = fnV('bftL'), q = fnV('bftQty'), soft = $('bftRule').value === 'y';
  if(!fnOk(t, 0.01, 100) || !fnOk(w, 0.01, 200) || !fnOk(l, 0.01, 200) || !fnOk(q, 1, 1e6) || Math.floor(q) !== q) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const each = (soft ? Math.max(1, t) : t) * w * l / 12, tot = each * q, pr = b19Num('bftPrice');
  setT('bftEach', fnM(each, 3)); setT('bftTotal', fnM(tot, 3)); setT('bftM3', fnM(tot * 144 * 1.6387064e-5, 4) + ' m³');
  setT('bftCost', fnOk(pr, 0, 1e6) ? fnM(tot * pr, 2) : '—');
}
[['cgr', cgrCalc], ['apy', apyCalc], ['stk', stkCalc], ['stp', stpCalc], ['hxc', hxcCalc], ['dsc', dscCalc], ['asr', asrCalc], ['ppi', ppiCalc], ['bft', bftCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
