/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u5Sup(n){ return String(n).replace('−', '-').split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join(''); }
function u5SciLog(lg, sig){ const k = Math.floor(lg + 1e-12); let c = Math.pow(10, lg - k), e = k; c = Number(c.toPrecision(sig)); if(c >= 10){ c /= 10; e++; } return uxN(c, sig - 1) + ' × 10' + u5Sup(e); }
function dnbCalc(){
  if(!$('dnb')) return; const ids = ['dnbV', 'dnbI', 'dnbFix', 'dnbX'], L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const toks = String($('dnbL').value || '').toUpperCase().split(/[\s,;]+/).map(t => t.replace(/[.\-]/g, '')).filter(Boolean);
  if(!toks.length) return uxDash(ids);
  let v = 0, w = 0, x = 0; const fix = [];
  toks.forEach(t => { const m = /^([XYZ])?(\d+)([A-Z])?$/.exec(t);
    if(!m || (m[1] ? m[2].length !== 7 : m[2].length > 8)){ x++; return; }
    const body = m[1] ? m[1] + m[2] : m[2].padStart(8, '0'), k = L[Number((m[1] ? String('XYZ'.indexOf(m[1])) : '') + m[2]) % 23];
    if(m[3] === k) v++; else { w++; fix.push(t + ' → ' + body + k); } });
  setT('dnbV', uxN(v, 0)); setT('dnbI', uxN(w, 0)); setT('dnbX', uxN(x, 0)); setT('dnbFix', fix.length ? fix.slice(0, 3).join(' · ') + (fix.length > 3 ? ' …' : '') : '—');
}
function hsgCalc(){
  if(!$('hsg')) return; const ids = ['hsgB', 'hsgS', 'hsgTot', 'hsgG'], C = uxV('hsgC'), T = uxV('hsgT'), R = uxV('hsgR'), Y = uxV('hsgY');
  if(!(C > 0 && T >= 0 && T <= 100 && R > -100 && R <= 100 && Number.isInteger(Y) && Y >= 1 && Y <= 100)) return uxDash(ids);
  const r = R / 100, B = Math.abs(r) < 1e-12 ? C * Y : C * (Math.pow(1 + r, Y) - 1) / r;
  setT('hsgB', u2F(B, 2)); setT('hsgS', u2F(C * T / 100, 2)); setT('hsgTot', u2F(C * T / 100 * Y, 2)); setT('hsgG', u2F(B - C * Y, 2));
}
function mlvCalc(){
  if(!$('mlv')) return; const ids = ['mlvM', 'mlvC', 'mlvFu', 'mlvK'], F = uxV('mlvF'), E = uxV('mlvE'), Ov = uxV('mlvO'), O = isFinite(Ov) ? Ov : 0, R = uxV('mlvR');
  if(!(F > 0 && E > 0 && O >= 0 && R >= 0)) return uxDash(ids);
  const fu = F / E, c = fu + O, m = R - c;
  setT('mlvFu', u2F(fu, 3)); setT('mlvC', u2F(c, 3)); setT('mlvM', u2F(m, 3)); setT('mlvK', u2F(m * 1000, 2));
}
function pwcCalc(){
  if(!$('pwc')) return; const ids = ['pwcT', 'pwcB', 'pwcN', 'pwcW'], Ln = uxV('pwcL'), S = Number($('pwcS').value), G = Number($('pwcG').value);
  if(!(Number.isInteger(Ln) && Ln >= 1 && Ln <= 256 && S > 1 && G > 0)) return uxDash(ids);
  const lgN = Ln * Math.log10(S), U = (tr('pwcU') || 'seconds|minutes|hours|days|years').split('|'), YS = 31557600;
  const fmt = lg => { const f = v => uxN(v, v < 10 ? 2 : v < 100 ? 1 : 0);
    if(lg < Math.log10(60)) return f(Math.pow(10, lg)) + ' ' + U[0];
    if(lg < Math.log10(3600)) return f(Math.pow(10, lg) / 60) + ' ' + U[1];
    if(lg < Math.log10(86400)) return f(Math.pow(10, lg) / 3600) + ' ' + U[2];
    if(lg < Math.log10(YS)) return f(Math.pow(10, lg) / 86400) + ' ' + U[3];
    const ly = lg - Math.log10(YS); return (ly < 9 ? f(Math.pow(10, ly)) : u5SciLog(ly, 3)) + ' ' + U[4]; };
  const lgAvg = lgN - Math.log10(2) - Math.log10(G);
  setT('pwcB', uxN(Ln * Math.log2(S), 1)); setT('pwcN', lgN < 6 ? uxN(Math.round(Math.pow(10, lgN)), 0) : u5SciLog(lgN, 3)); setT('pwcT', fmt(lgAvg)); setT('pwcW', fmt(lgAvg + Math.log10(2)));
}
function xpaCalc(){
  if(!$('xpa')) return; const ids = ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'], a = uxV('xpaA'), e = uxV('xpaE'), b = uxV('xpaB'), f = uxV('xpaF'), op = $('xpaO').value;
  if(![a, b].every(isFinite) || !Number.isInteger(e) || !Number.isInteger(f) || Math.abs(e) > 300 || Math.abs(f) > 300 || (op === 'div' && b === 0)) return uxDash(ids);
  let c, x;
  if(op === 'mul'){ c = a * b; x = e + f; } else if(op === 'div'){ c = a / b; x = e - f; }
  else { x = Math.max(e, f); c = a * Math.pow(10, e - x) + (op === 'sub' ? -1 : 1) * b * Math.pow(10, f - x); }
  if(c === 0 || !isFinite(c)){ if(c === 0){ ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'].forEach(i => setT(i, '0')); return; } return uxDash(ids); }
  const k = Math.floor(Math.log10(Math.abs(c))); c = Number((c / Math.pow(10, k)).toPrecision(10)); x += k; if(Math.abs(c) >= 10){ c = Number((c / 10).toPrecision(10)); x++; }
  const x3 = Math.floor(x / 3) * 3, ce = Number((c * Math.pow(10, x - x3)).toPrecision(10));
  setT('xpaR', uxN(c, 9) + ' × 10' + u5Sup(x)); setT('xpaEn', String(c) + 'E' + x); setT('xpaEng', uxN(ce, 9) + ' × 10' + u5Sup(x3));
  setT('xpaD', x >= -12 && x <= 21 ? new Intl.NumberFormat(nwLoc(), {maximumSignificantDigits: 10, maximumFractionDigits: 20, numberingSystem: 'latn'}).format(Number(c + 'e' + x)).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−') : '—');
}
function sqbCalc(){
  if(!$('sqb')) return; const ids = ['sqbN', 'sqbT', 'sqbCov', 'sqbL'], A = uxV('sqbA'), C = uxV('sqbC'), Wv = uxV('sqbW'), W = isFinite(Wv) ? Wv : 0, P = uxV('sqbP');
  if(!(A > 0 && C > 0 && W >= 0 && W <= 100)) return uxDash(ids);
  const need = A * (1 + W / 100), n = Math.ceil(need / C - 1e-9);
  setT('sqbN', uxN(n, 0)); setT('sqbT', P >= 0 ? u2F(n * P, 2) : '—'); setT('sqbCov', uxN(n * C, 2)); setT('sqbL', uxN(n * C - need, 2));
}
function mlrCalc(){
  if(!$('mlr')) return; const ids = ['mlrV', 'mlrF', 'mlrL', 'mlrA'], box = $('mlr');
  if(box && box.dataset && !box.dataset.u5){ box.dataset.u5 = '1'; if(pageLangCode() !== 'en' && $('mlrU').value === 'imp' && uxV('mlrD') === 6 && uxV('mlrH') === 3){ $('mlrU').value = 'met'; $('mlrD').value = '2'; $('mlrH').value = '8'; } }
  const met = $('mlrU').value === 'met', D = uxV('mlrD'), Iv = uxV('mlrI'), I = isFinite(Iv) ? Iv : 0, H = uxV('mlrH');
  if(!(D > 0 && I >= 0 && I < D && H > 0)) return uxDash(ids);
  const area = Math.PI / 4 * (D * D - I * I), vol = area * H / (met ? 100 : 12), ft3 = met ? vol / 0.028316846592 : vol, l = met ? vol * 1000 : vol * 28.316846592;
  setT('mlrV', met ? uxN(vol, 3) + ' m³' : uxN(vol / 27, 2) + ' yd³'); setT('mlrF', uxN(ft3, 2) + ' ft³'); setT('mlrL', uxN(l, 1) + ' ' + u5L()); setT('mlrA', uxN(area, 2) + (met ? ' m²' : ' ft²'));
}
function crpCalc(){
  if(!$('crp')) return; const ids = ['crpM', 'crpU', 'crpN', 'crpI'], B = uxV('crpB'), L = uxV('crpL'), T = uxV('crpT'), P = uxV('crpP'), Av = uxV('crpA'), A = isFinite(Av) ? Av : 0;
  if(!(B >= 0 && L > 0 && T >= 0 && T <= 100 && P > 0 && A >= 0 && A <= 100)) return uxDash(ids);
  const tgt = T / 100 * L; setT('crpU', u2P(B / L * 100, 1)); setT('crpN', u2F(Math.max(0, B - tgt), 2));
  if(B <= tgt){ setT('crpM', '0'); setT('crpI', u2F(0, 2)); return; }
  let bal = B, m = 0, sum = 0;
  while(bal > tgt + 1e-9 && m < 1200){ const i = bal * A / 1200; if(P <= i){ m = -1; break; } bal = bal + i - P; sum += i; m++; }
  if(m < 0 || m >= 1200){ setT('crpM', '—'); setT('crpI', '—'); return; }
  setT('crpM', uxN(m, 0)); setT('crpI', u2F(sum, 2));
}
function mtdCalc(){
  if(!$('mtd')) return; const ids = ['mtdD', 'mtdH', 'mtdM', 'mtdP'], pm = id => { const t = /^(\d{1,2}):(\d{2})/.exec(($(id).value || '').trim()); return t && +t[1] < 24 && +t[2] < 60 ? +t[1] * 60 + +t[2] : NaN; };
  const s = pm('mtdS'), e = pm('mtdE'), Bv = uxV('mtdB'), B = isFinite(Bv) ? Bv : 0, R = uxV('mtdR');
  if(!(isFinite(s) && isFinite(e) && B >= 0)) return uxDash(ids);
  let d = e - s; if(d < 0) d += 1440; const w = d - B;
  if(!(d > 0 && w > 0)) return uxDash(ids);
  setT('mtdD', Math.floor(w / 60) + ':' + String(Math.round(w % 60)).padStart(2, '0')); setT('mtdH', u2F(w / 60, 2)); setT('mtdM', uxN(w, 0)); setT('mtdP', R > 0 ? u2F(w / 60 * R, 2) : '—');
}
function dnmCalc(){
  if(!$('dnm')) return; const ids = ['dnmD', 'dnmM', 'dnmV', 'dnmW'], d1 = uxV('dnmD1'), v1 = uxV('dnmV1'), d2 = uxV('dnmD2'), v2 = uxV('dnmV2');
  if(!(d1 > 0 && d2 > 0 && v1 >= 0 && v2 >= 0 && v1 + v2 > 0)) return uxDash(ids);
  const m = d1 * v1 + d2 * v2, V = v1 + v2;
  setT('dnmD', uxN(m / V, 4)); setT('dnmM', uxN(m, 2)); setT('dnmV', uxN(V, 2)); setT('dnmW', u2P(d1 * v1 / m * 100, 2));
}
const U5_CALCS = {dnb: dnbCalc, hsg: hsgCalc, mlv: mlvCalc, pwc: pwcCalc, xpa: xpaCalc, sqb: sqbCalc, mlr: mlrCalc, crp: crpCalc, mtd: mtdCalc, dnm: dnmCalc};
function u5All(){ Object.values(U5_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dnb|hsg|mlv|pwc|xpa|sqb|mlr|crp|mtd|dnm)[A-Z0-9]/.exec(e.target.id || ''); if(m) U5_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u5All);
document.addEventListener('DOMContentLoaded', u5All);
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
