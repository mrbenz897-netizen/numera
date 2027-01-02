/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
function dmxCalc(){
  if(!$('dmx')) return; const ids = ['dmxT', 'dmxC', 'dmxR'], A = uxV('dmxA'), m = $('dmxU').value === 'm';
  if(!(A > 0 && A < 1e7)) return uxDash(ids);
  const t = A * (m ? 1.21393 : 0.37), c = A * (m ? 0.67378 : 0.138);
  setT('dmxT', uxN(Math.round(t), 0)); setT('dmxC', uxN(Math.round(c), 0)); setT('dmxR', uxN(Math.ceil(t / (m ? 76.2 : 250) - 1e-9), 0));
}
function ibxCalc(){
  if(!$('ibx')) return; const ids = ['ibxN', 'ibxE'], A = uxV('ibxA'), C = uxV('ibxC'), X = uxV('ibxX');
  if(!(A > 0 && A < 1e7 && C > 0 && C < 1e5 && X >= 0 && X <= 50)) return uxDash(ids);
  const e = A / C * (1 + X / 100); setT('ibxE', u2F(e, 2)); setT('ibxN', uxN(Math.ceil(e - 1e-9), 0));
}
function cfxCalc(){
  if(!$('cfx')) return; const ids = ['cfxR', 'cfxL', 'cfxA', 'cfxG'], H = uxV('cfxH'), N = uxV('cfxN');
  if(!(H > 0 && H < 1e4 && N > 0 && N <= 100)) return uxDash(ids);
  setT('cfxR', u2F(H * N, 2)); setT('cfxL', u2F(H * Math.sqrt(1 + N * N), 2)); setT('cfxA', u2F(Math.atan(1 / N) * 180 / Math.PI, 2) + '°'); setT('cfxG', u2F(100 / N, 2) + '\u00a0%');
}
function abxCalc(){
  if(!$('abx')) return; const ids = ['abxG', 'abxL', 'abxM'], W = uxV('abxW'), F = uxV('abxF'), T = uxV('abxT');
  if(!(W > 0 && W < 2000 && F > 0 && F < 80 && T > 0 && T < 80)) return uxDash(ids);
  const lean = W * (1 - F / 100), g = lean / (1 - T / 100);
  setT('abxG', u2F(g, 1)); setT('abxL', u2F(W - g, 1)); setT('abxM', u2F(lean, 1));
}
function wtqCalc(){
  if(!$('wtq')) return; const ids = ['wtqR', 'wtqM', 'wtqD'], W = uxV('wtqW'), H = uxV('wtqH');
  if(!(W > 0 && H > 0 && W < 1000 && H < 1000)) return uxDash(ids);
  setT('wtqR', u2F(W / H, 2)); setT('wtqM', u2F(H / 2, 1)); setT('wtqD', u2F(W - H / 2, 1));
}
function fxmCalc(){
  if(!$('fxm')) return; const ids = ['fxmC', 'fxmP', 'fxmF', 'fxmR'], A = uxV('fxmA'), M = uxV('fxmM'), O = uxV('fxmO');
  if(!(A > 0 && A < 1e12 && M > 0 && M < 1e7 && O > 0 && O < 1e7)) return uxDash(ids);
  setT('fxmF', u2F(A * M, 2)); setT('fxmR', u2F(A * O, 2)); setT('fxmC', u2F(A * (M - O), 2)); setT('fxmP', u2F((M - O) / M * 100, 2) + '\u00a0%');
  const mg = $('fxmMsg'); if(mg) mg.textContent = O > M ? (mg.dataset.warn || '') : '';
}
function fgxCalc(){
  if(!$('fgx')) return; const ids = ['fgxN', 'fgxK', 'fgxZ'], C = uxV('fgxC'), W = uxV('fgxW') / 100, T = uxV('fgxT');
  if(!(C >= 0 && C <= 150 && W > 0 && W <= 1 && T >= 0 && T <= 150)) return uxDash(ids);
  setT('fgxN', u2F((T - C * (1 - W)) / W, 1) + '\u00a0%'); setT('fgxK', u2F(C * (1 - W) + 100 * W, 1) + '\u00a0%'); setT('fgxZ', u2F(C * (1 - W), 1) + '\u00a0%');
}
function vcxCalc(){
  if(!$('vcx')) return; const ids = ['vcxD', 'vcxC', 'vcxG'], a = [1, 2, 3].map(k => uxV('vcxA' + k)), b = [1, 2, 3].map(k => uxV('vcxB' + k));
  if(a.concat(b).some(v => !isFinite(v) || Math.abs(v) > 1e9)) return uxDash(ids);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], na = Math.hypot(...a), nb = Math.hypot(...b);
  setT('vcxD', uxN(d, 6)); setT('vcxC', '(' + c.map(v => uxN(v, 6)).join('; ') + ')');
  setT('vcxG', na && nb ? u2F(Math.acos(Math.max(-1, Math.min(1, d / (na * nb)))) * 180 / Math.PI, 2) + '°' : '—');
}
function sfxSup(n){ return String(n).replace(/-/g, '⁻').replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); }
function sfxCalc(){
  if(!$('sfx')) return; const ids = ['sfxR', 'sfxE', 'sfxO'], X = uxV('sfxX'), S = uxV('sfxS');
  if(!(isFinite(X) && X !== 0 && Math.abs(X) < 1e100 && Math.abs(X) > 1e-100 && S >= 1 && S <= 15 && Math.round(S) === S)) return uxDash(ids);
  const r = Number(X.toPrecision(S)), e = Math.floor(Math.log10(Math.abs(r)) + 1e-12), m = r / Math.pow(10, e);
  setT('sfxR', uxN(r, 15)); setT('sfxE', u2F(m, S - 1) + ' × 10' + sfxSup(e)); setT('sfxO', uxN(e, 0));
}
function kfxCalc(){
  if(!$('kfx')) return; const ids = ['kfxT', 'kfxM', 'kfxD'], P = uxV('kfxP'), N = uxV('kfxN');
  if(!(P > 0 && P < 1e7 && N >= 1 && N <= 1000 && Math.round(N) === N)) return uxDash(ids);
  setT('kfxT', u2F(10 * P * N, 2)); setT('kfxM', uxN(10 * N, 0)); setT('kfxD', uxN(3 * N, 0));
}
function hjxCalc(){
  if(!$('hjx')) return; const ids = ['hjxH', 'hjxD', 'hjxX'], Y = uxV('hjxY');
  if(!(Y > 0 && Y <= 1000)) return uxDash(ids);
  setT('hjxH', u2F(Y * 365.2425 / 354.36707, 2)); setT('hjxD', uxN(Math.round(Y * 365.2425), 0)); setT('hjxX', uxN(Math.round(Y * (365.2425 - 354.36707)), 0));
}
function rfxHM(min){ const h = Math.floor(min / 60), m = Math.round(min - h * 60); return h + ':' + String(m).padStart(2, '0'); }
function rfxCalc(){
  if(!$('rfx')) return; const ids = ['rfxH', 'rfxT', 'rfxE'], f = $('rfxF').value, g = $('rfxM').value, N = +$('rfxN').value;
  if(!/^\d\d:\d\d/.test(f) || !/^\d\d:\d\d/.test(g)) return uxDash(ids);
  const mi = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), d = mi(g) - mi(f);
  if(!(d > 0)) return uxDash(ids);
  setT('rfxH', rfxHM(d)); setT('rfxT', u2F(d * N / 60, 1)); setT('rfxE', rfxHM(1440 - d));
}
const U20_CALCS = {dmx: dmxCalc, ibx: ibxCalc, cfx: cfxCalc, abx: abxCalc, wtq: wtqCalc, fxm: fxmCalc, fgx: fgxCalc, vcx: vcxCalc, sfx: sfxCalc, kfx: kfxCalc, hjx: hjxCalc, rfx: rfxCalc};
function u20All(){ Object.values(U20_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dmx|ibx|cfx|abx|wtq|fxm|fgx|vcx|sfx|kfx|hjx|rfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U20_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u20All);
document.addEventListener('DOMContentLoaded', u20All);
