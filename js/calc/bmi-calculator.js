/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function spUnitFields(selId){
  const sel = $(selId); if(!sel) return 'metric';
  document.querySelectorAll('[data-unit^="' + selId + ':"]').forEach(el => { el.hidden = el.dataset.unit.split(':')[1].split('|').indexOf(sel.value) < 0; });
  return sel.value;
}
function spBody(p){
  const u = spUnitFields(p + 'Unit');
  if(u === 'imperial') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Lb') * 0.45359237 };
  if(u === 'ftkg') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Kg') };
  return { u, cm: get(p + 'Cm'), kg: get(p + 'Kg') };
}
function bmiPageCalc(){
  if(!$('bpBmi')) return;
  const b = spBody('bp');
  const ids = ['bpBmi','bpCat','bpRange','bpPrime','bpDiff'];
  const mk = $('bpMark');
  if(!(b.cm > 50 && b.cm < 260 && b.kg > 2 && b.kg < 500)){ ids.forEach(id => setT(id, '—')); if(mk) mk.style.left = '0%'; return; }
  const m = b.cm / 100, bmi = b.kg / (m * m);
  const cat = bmi < 18.5 ? 'bpUnder' : bmi < 25 ? 'bpNormal' : bmi < 30 ? 'bpOver' : bmi < 35 ? 'bpOb1' : bmi < 40 ? 'bpOb2' : 'bpOb3';
  const lo = 18.5 * m * m, hi = 24.9 * m * m;
  const w = kg => b.u === 'imperial' ? num(kg / 0.45359237, 1) + ' lb' : num(kg, 1) + ' kg';
  setT('bpBmi', num(bmi, 1)); setT('bpCat', tr(cat)); setT('bpPrime', num(bmi / 25, 2));
  setT('bpRange', w(lo) + ' – ' + w(hi));
  ['bpRange','bpDiff'].forEach(id => { const el = $(id); if(el) el.dir = 'auto'; });
  setT('bpDiff', b.kg < lo ? '+' + w(lo - b.kg) : b.kg > hi ? '−' + w(b.kg - hi) : tr('bpInRange'));
  const c = $('bpCat'); if(c) c.style.color = cat === 'bpNormal' ? 'var(--ok)' : cat === 'bpUnder' || cat === 'bpOver' ? '#d97706' : 'var(--bad)';
  if(mk){ const pos = Math.max(0, Math.min(100, (bmi - 15) / 25 * 100)); mk.style.left = pos + '%'; }
}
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
