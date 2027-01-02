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
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
const b16z = v => isFinite(v) ? v : 0;
const B18ULT = {72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9,
  90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7,
  110: 3.5, 111: 3.4, 112: 3.3, 113: 3.1, 114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3, 120: 2.0};
const b18Div = a => B18ULT[Math.min(120, a)];
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
function rmdCalc(){
  if(!$('rmd')) return;
  const ids = ['rmdDiv', 'rmdAmt', 'rmdPct', 'rmdMonthly', 'rmdLeft', 'rmdNext'], msg = $('rmdMsg');
  const B = fnV('rmdBal'), age = fnV('rmdAge'), g = b16z(fnV('rmdGrow'));
  if(!fnOk(B, 1, 1e12) || !fnOk(age, 1, 130) || Math.floor(age) !== age || !fnOk(g, -50, 50)) return b4Fail(ids, msg, 'v');
  if(age < 73) return b4Fail(ids, msg, 'y');
  b4Ok(msg);
  const d = b18Div(age), r = B / d, left = (B - r) * (1 + g / 100);
  setT('rmdDiv', fnM(d, 1)); setT('rmdAmt', fnM(r, 2)); setT('rmdPct', fnM(r / B * 100, 2) + ' %'); setT('rmdMonthly', fnM(r / 12, 2));
  setT('rmdLeft', fnM(left, 2)); setT('rmdNext', fnM(left / b18Div(age + 1), 2));
}
const B18HSA = {s: 4400, f: 8750};
function hsaCalc(){
  if(!$('hsa')) return;
  const ids = ['hsaLimit', 'hsaRoom', 'hsaMonthly', 'hsaSave', 'hsaNote'], msg = $('hsaMsg');
  const cov = $('hsaCov').value === 'f' ? 'f' : 's', c55 = $('hsaAge').value === 'y', mo = fnV('hsaMonths'), emp = b16z(fnV('hsaEmp')), rt = b16z(fnV('hsaRate'));
  if(!fnOk(mo, 1, 12) || Math.floor(mo) !== mo || !fnOk(emp, 0, 1e6) || !fnOk(rt, 0, 60)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const lim = (B18HSA[cov] + (c55 ? 1000 : 0)) * mo / 12, room = Math.max(0, lim - emp), n = $('hsaNote');
  setT('hsaLimit', fnM(lim, 2)); setT('hsaRoom', fnM(room, 2)); setT('hsaMonthly', fnM(room / mo, 2)); setT('hsaSave', fnM(room * rt / 100, 2));
  setT('hsaNote', emp > lim ? n.dataset.ov.replace('%n', fnM(emp - lim, 2)) : n.dataset.ok);
}
const B18MLG = {'2027': [76.5, 22.5, 14], '2026b': [76, 23.5, 14], '2026a': [72.5, 20.5, 14], '2025': [70, 21, 14], '2024': [67, 21, 14], '2023': [65.5, 22, 14]};
const b18C = x => fnM(x, x % 1 ? 1 : 0);
function mlgCalc(){
  if(!$('mlg')) return;
  const ids = ['mlgBizAmt', 'mlgMedAmt', 'mlgChAmt', 'mlgTotal', 'mlgMiles', 'mlgRates'], msg = $('mlgMsg');
  const R = B18MLG[$('mlgYear').value] || B18MLG['2027'], f = $('mlgUnit').value === 'km' ? 1 / 1.609344 : 1;
  const b = b16z(fnV('mlgBiz')), m = b16z(fnV('mlgMed')), c = b16z(fnV('mlgChar'));
  if(![b, m, c].every(x => fnOk(x, 0, 1e7)) || b + m + c <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const B = b * f * R[0] / 100, M = m * f * R[1] / 100, C = c * f * R[2] / 100;
  setT('mlgBizAmt', fnM(B, 2)); setT('mlgMedAmt', fnM(M, 2)); setT('mlgChAmt', fnM(C, 2)); setT('mlgTotal', fnM(B + M + C, 2));
  setT('mlgMiles', fnM((b + m + c) * f, 1) + ' mi'); setT('mlgRates', b18C(R[0]) + ' · ' + b18C(R[1]) + ' · ' + b18C(R[2]) + ' ¢/mi');
}
function a1cCalc(){
  if(!$('a1c')) return;
  const ids = ['a1cPct', 'a1cMg', 'a1cMmol', 'a1cCat'], msg = $('a1cMsg');
  const mode = $('a1cMode').value === 'g' ? 'g' : 'a', mm = $('a1cGu').value === 'mmol', lb = document.querySelector('label[for="a1cVal"]');
  b7Hide('a1cGu', mode === 'a');
  const lk = mode === 'a' ? 'a' : (mm ? 'gm' : 'gd'); if(lb && lb.dataset[lk]) lb.textContent = lb.dataset[lk];
  const v = fnV('a1cVal'); let A, mg;
  if(mode === 'a'){ if(!fnOk(v, 4, 20)) return b4Fail(ids, msg, 'v'); A = v; mg = Math.round((28.7 * A - 46.7) * 10) / 10; }
  else { mg = mm ? v * 18 : v; if(!fnOk(mg, 50, 600)) return b4Fail(ids, msg, 'v'); A = (mg + 46.7) / 28.7; }
  b4Ok(msg);
  const c = $('a1cCat'), Ar = Math.round(A * 10) / 10;
  setT('a1cPct', fnM(Ar, 1) + ' %'); setT('a1cMg', fnM(mg, 0) + ' mg/dL'); setT('a1cMmol', fnM(mg / 18, 1) + ' mmol/L');
  setT('a1cCat', Ar < 5.7 ? c.dataset.n : Ar < 6.5 ? c.dataset.p : c.dataset.d);
}
function whrCalc(){
  if(!$('whr')) return;
  const ids = ['whrRatio', 'whrRisk', 'whrWaistR', 'whrTarget'], msg = $('whrMsg');
  const m = $('whrSex').value !== 'f', inch = $('whrUnit').value === 'in', W = fnV('whrWaist'), H = fnV('whrHip');
  const lo = inch ? 10 : 25, hi = inch ? 100 : 250;
  if(!fnOk(W, lo, hi) || !fnOk(H, lo, hi)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rr = Math.round(W / H * 100) / 100, cut = m ? 0.90 : 0.85, wc = inch ? W * 2.54 : W, e = $('whrRisk'), w = $('whrWaistR'), [a, b] = m ? [94, 102] : [80, 88];
  setT('whrRatio', b4Fix(rr, 2));
  setT('whrRisk', (rr >= cut ? e.dataset.hi : e.dataset.lo).replace('%c', b4Fix(cut, 2)));
  setT('whrWaistR', wc > b ? w.dataset.s : wc > a ? w.dataset.i : w.dataset.n);
  setT('whrTarget', fnM(cut * H, 1) + (inch ? ' in' : ' cm'));
}
function whtCalc(){
  if(!$('wht')) return;
  const ids = ['whtRatio', 'whtBand', 'whtHalf', 'whtDiff'], msg = $('whtMsg');
  const inch = $('whtUnit').value === 'in', W = fnV('whtWaist'), Hh = fnV('whtH'), u = inch ? ' in' : ' cm';
  if(!fnOk(W, inch ? 12 : 30, inch ? 100 : 250) || !fnOk(Hh, inch ? 40 : 100, inch ? 100 : 250)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rr = Math.round(W / Hh * 100) / 100, e = $('whtBand'), half = Hh / 2, d = Math.round((W - half) * 10) / 10;
  setT('whtRatio', b4Fix(rr, 2));
  setT('whtBand', rr < 0.4 ? e.dataset.lo : rr < 0.5 ? e.dataset.h : rr < 0.6 ? e.dataset.i : e.dataset.hi);
  setT('whtHalf', fnM(half, 1) + u); setT('whtDiff', (d > 0 ? '+' : '') + fnM(d, 1) + u);
}
const b18Hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = n => String(n).padStart(2, '0'); return h ? h + ':' + p(m) + ':' + p(x) : m + ':' + p(x); };
function pacCalc(){
  if(!$('pac')) return;
  const ids = ['pacKm', 'pacMi', 'pacKmh', 'pacMph', 'pac5k', 'pac10k', 'pacHalf', 'pacFull'], msg = $('pacMsg');
  const d = fnV('pacDist'), mi = $('pacU').value === 'mi', h = b16z(fnV('pacH')), m = b16z(fnV('pacM')), s = b16z(fnV('pacS'));
  const T = h * 3600 + m * 60 + s, km = mi ? d * 1.609344 : d;
  if(!fnOk(d, 0.01, 1000) || !fnOk(h, 0, 999) || !fnOk(m, 0, 59.999) || !fnOk(s, 0, 59.999) || T <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const spk = T / km;
  setT('pacKm', b18Hms(spk) + ' /km'); setT('pacMi', b18Hms(spk * 1.609344) + ' /mi');
  setT('pacKmh', fnM(km / (T / 3600), 2) + ' km/h'); setT('pacMph', fnM(km / 1.609344 / (T / 3600), 2) + ' mph');
  [['pac5k', 5], ['pac10k', 10], ['pacHalf', 21.0975], ['pacFull', 42.195]].forEach(([i, k]) => setT(i, b18Hms(spk * k)));
}
const b18Fmt = (d, tz) => { try { return new Intl.DateTimeFormat(curLocale(), Object.assign({dateStyle: 'full', timeStyle: 'long'}, tz ? {timeZone: tz} : {})).format(d); } catch(e){ return tz ? d.toUTCString() : d.toString(); } };
function unxCalc(){
  if(!$('unx')) return;
  const A = ['unxUtc', 'unxLocal', 'unxIso', 'unxSec', 'unxMs'], Bk = ['unxBack', 'unxBackMs'], msg = $('unxMsg');
  const s = b18Txt('unxTs'), u = $('unxUnit').value; let err = '';
  if(/^-?\d+(\.\d+)?$/.test(s)){
    const n = Number(s), ms = u === 'ms' ? n : u === 's' ? n * 1000 : (Math.abs(n) >= 1e11 ? n : n * 1000), dt = new Date(ms);
    if(isNaN(dt.getTime())) { A.forEach(i => setT(i, '—')); err = 'v'; }
    else { setT('unxUtc', b18Fmt(dt, 'UTC')); setT('unxLocal', b18Fmt(dt)); setT('unxIso', dt.toISOString()); setT('unxSec', String(Math.floor(ms / 1000))); setT('unxMs', String(Math.round(ms))); }
  } else { A.forEach(i => setT(i, '—')); err = 'v'; }
  const dv = b18Txt('unxD'), mt = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(b18Txt('unxTime') || '00:00:00'), dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dv);
  if(dm && mt && +mt[1] < 24 && +mt[2] < 60 && +(mt[3] || 0) < 60){
    const t = Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +mt[1], +mt[2], +(mt[3] || 0));
    setT('unxBack', String(Math.floor(t / 1000))); setT('unxBackMs', String(t));
  } else { Bk.forEach(i => setT(i, '—')); err = err || 't'; }
  if(err) msg.textContent = msg.dataset[err] || ''; else b4Ok(msg);
  setT('unxNow', String(Math.floor(Date.now() / 1000)));
  if(!window.unxTick) window.unxTick = setInterval(() => { if($('unxNow')) setT('unxNow', String(Math.floor(Date.now() / 1000))); }, 1000);
}
const b18Hex = s => { let h = String(s || '').trim().replace(/^#/, ''); if(/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) : null; };
const b18Lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function ccrCalc(){
  if(!$('ccr')) return;
  const ids = ['ccrRatio', 'ccrAaN', 'ccrAaL', 'ccrAaaN', 'ccrAaaL', 'ccrUi'], msg = $('ccrMsg');
  const f = b18Hex(b18Txt('ccrFg')), b = b18Hex(b18Txt('ccrBg'));
  if(!f || !b) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const L1 = b18Lum(f), L2 = b18Lum(b), r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  setT('ccrRatio', fnM(Math.floor(r * 100 + 1e-9) / 100, 2) + ':1');
  [['ccrAaN', 4.5], ['ccrAaL', 3], ['ccrAaaN', 7], ['ccrAaaL', 4.5], ['ccrUi', 3]].forEach(([i, t]) => { const e = $(i); setT(i, r >= t ? e.dataset.p : e.dataset.f); });
  const pv = $('ccrPrev'); if(pv && pv.style){ pv.style.color = 'rgb(' + f.join(',') + ')'; pv.style.background = 'rgb(' + b.join(',') + ')'; }
}
[['rmd', rmdCalc], ['hsa', hsaCalc], ['mlg', mlgCalc], ['a1c', a1cCalc], ['whr', whrCalc], ['wht', whtCalc], ['pac', pacCalc], ['unx', unxCalc], ['ccr', ccrCalc]].forEach(([p, fn]) => {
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
