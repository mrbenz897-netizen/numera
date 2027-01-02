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
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function bexCalc(){
  if(!$('bex')) return; const ids = ['bexB', 'bexT', 'bexD'], imp = $('bexU').value === 'i', h = uxV('bexH'), w = uxV('bexW'), t = uxV('bexT2');
  if(!(h > 0 && h < 400 && w > 0 && w < 2000 && t >= 10 && t <= 60)) return uxDash(ids);
  const b = imp ? 703 * w / (h * h) : w / Math.pow(h / 100, 2), tw = imp ? t * h * h / 703 : t * Math.pow(h / 100, 2);
  setT('bexB', u2F(b, 1)); setT('bexT', u2F(tw, 1)); setT('bexD', u14S(tw - w, 1));
}
function whxCalc(){
  if(!$('whx')) return; const ids = ['whxM', 'whxL', 'whxH'], h = uxV('whxHt');
  if(!(h > 0 && h < 400)) return uxDash(ids);
  setT('whxM', u2F(h * 0.5, 1)); setT('whxL', u2F(h * 0.4, 1)); setT('whxH', u2F(h * 0.6, 1));
}
function otxCalc(){
  if(!$('otx')) return; const ids = ['otxN', 'otxP', 'otxE'], r = uxV('otxR'), m = +$('otxM').value, h = uxV('otxH'), g = uxV('otxG');
  if(!(r > 0 && m > 0 && h >= 0 && h < 200 && g > 0)) return uxDash(ids);
  const extra = Math.max(0, g - r * h), n = extra / (r * m), tot = h + n;
  setT('otxN', u2F(n, 1)); setT('otxP', u2F(extra, 2)); setT('otxE', tot > 0 ? u2F(Math.max(g, r * h) / tot, 2) : '—');
}
function rtmCalc(){
  if(!$('rtm')) return; const ids = ['rtmP', 'rtmG', 'rtmN'], rent = uxV('rtmR'), ex = u13Opt('rtmE'), y = uxV('rtmY');
  if(!(rent > 0 && ex >= 0 && y > 0 && y < 100)) return uxDash(ids);
  const net = rent * 12 - ex; if(!(net > 0)) return uxDash(ids);
  const p = net / (y / 100);
  setT('rtmP', uxN(Math.round(p), 0)); setT('rtmG', u13Pct(rent * 12 / p * 100, 2)); setT('rtmN', u2F(net, 2));
}
function u14InvN(p){
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], lo = 0.02425;
  let q, r;
  if(p < lo){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if(p > 1 - lo){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function czxCalc(){
  if(!$('czx')) return; const ids = ['czxT', 'czxO', 'czxA'], c = uxV('czxC');
  if(!(c > 0 && c < 100)) return uxDash(ids);
  const a = 1 - c / 100;
  setT('czxT', u2F(u14InvN(1 - a / 2), 4)); setT('czxO', u2F(u14InvN(1 - a), 4)); setT('czxA', uxN(+a.toPrecision(6), 6));
}
function fexCalc(){
  if(!$('fex')) return; const ids = ['fexS', 'fexI', 'fexF', 'fexL'], B = uxV('fexB'), r = uxV('fexR'), f = u13Opt('fexP'), m = uxV('fexM'), P = uxV('fexPay');
  if(!(B > 0 && B < 1e9 && r >= 0 && r < 100 && f >= 0 && f < 50 && Number.isInteger(m) && m > 0 && m <= 60 && P > 0)) return uxDash(ids);
  const i = r / 1200; let b = B, I = 0;
  for(let k = 0; k < m && b > 0.005; k++){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; }
  const fee = B * f / 100;
  setT('fexS', u14S(I - fee, 2).replace(/^\+/, '')); setT('fexI', u2F(I, 2)); setT('fexF', u2F(fee, 2)); setT('fexL', u2F(Math.max(0, B + fee - P * m), 2));
}
function teyCalc(){
  if(!$('tey')) return; const ids = ['teyF', 'teyC'], y = uxV('teyY'), t = +$('teyT').value, s = u13Opt('teyS');
  if(!(y > 0 && y < 100 && t >= 0 && s >= 0 && t + s < 100)) return uxDash(ids);
  setT('teyF', u13Pct(y / (1 - t / 100), 2)); setT('teyC', u13Pct(y / (1 - (t + s) / 100), 2));
}
function upxCalc(){
  if(!$('upx')) return; const ids = ['upxH', 'upxP', 'upxQ', 'upxF']; let t = ($('upxU').value || '').trim();
  if(!t) return uxDash(ids);
  if(!/^[a-z][a-z0-9+.-]*:/i.test(t)) t = 'https://' + t;
  let u; try { u = new URL(t); } catch(_) { return uxDash(ids); }
  if(!u.hostname) return uxDash(ids);
  let n = 0; u.searchParams.forEach(() => n++);
  setT('upxH', u.hostname); setT('upxP', decodeURIComponent(u.pathname) || '/'); setT('upxQ', uxN(n, 0)); setT('upxF', u.hash ? u.hash.slice(1) : '—');
}
function lixCalc(){
  if(!$('lix')) return; const ids = ['lixP', 'lixA'], m1 = uxV('lixM1'), b1 = uxV('lixB1'), m2 = uxV('lixM2'), b2 = uxV('lixB2');
  if(![m1, b1, m2, b2].every(isFinite)) return uxDash(ids);
  if(Math.abs(m1 - m2) < 1e-12){ setT('lixP', '∥'); setT('lixA', uxN(0, 0) + '°'); return; }
  const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1, den = 1 + m1 * m2;
  const ang = Math.abs(den) < 1e-12 ? 90 : Math.atan(Math.abs((m1 - m2) / den)) * 180 / Math.PI;
  const sep = ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()) ? '; ' : ', ';
  setT('lixP', '\u2066(' + uxN(+x.toFixed(6), 4) + sep + uxN(+y.toFixed(6), 4) + ')\u2069'); setT('lixA', uxN(+ang.toFixed(6), 2) + '°');
}
function dhxCalc(){
  if(!$('dhx')) return; const ids = ['dhxP', 'dhxD', 'dhxC'], S = uxV('dhxS'), d = uxV('dhxDp'), c = u13Opt('dhxCp');
  if(!(S > 0 && S < 1e12 && d > 0 && d <= 100 && c >= 0 && c < 50)) return uxDash(ids);
  const p = S / ((d + c) / 100);
  setT('dhxP', uxN(Math.round(p), 0)); setT('dhxD', u2F(p * d / 100, 2)); setT('dhxC', u2F(p * c / 100, 2));
}
const U14_CALCS = {bex: bexCalc, whx: whxCalc, otx: otxCalc, rtm: rtmCalc, czx: czxCalc, fex: fexCalc, tey: teyCalc, upx: upxCalc, lix: lixCalc, dhx: dhxCalc};
function u14All(){ Object.values(U14_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(bex|whx|otx|rtm|czx|fex|tey|upx|lix|dhx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U14_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u14All);
document.addEventListener('DOMContentLoaded', u14All);
