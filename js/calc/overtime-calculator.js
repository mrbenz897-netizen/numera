/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function overtimePay(){
  if(!$('otHourly')) return;
  const r = get('otHourly') * get('otRegHours');
  const ot = get('otHourly') * get('otMultiplier') * get('otOtHours');
  setT('otRegPay', money(r));
  setT('otPay', money(ot));
  setT('otGross', money(r + ot));
}
const VAT_CUR_REGION = {SAR:'SA',EGP:'EG',AED:'AE',OMR:'OM',BHD:'BH',JOD:'JO',MAD:'MA',TND:'TN',DZD:'DZ',TRY:'TR',GBP:'GB',CHF:'CH',
  MXN:'MX',ARS:'AR',COP:'CO',CLP:'CL',PEN:'PE',CAD:'CA',KZT:'KZ',UAH:'UA',JPY:'JP',KRW:'KR',AUD:'AU',NZD:'NZ'};
const VAT_REGION_ALIAS = {ar:{SA:'السعودية', AE:'الإمارات'}};
function vatPresetByCurrency(){
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(!preset || !rateEl || preset.dataset.user) return;
  if(/[#&\/](vtPreset|vtRate)=/.test(location.hash)) { preset.dataset.user = '1'; return; }
  const cur = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  const cc = VAT_CUR_REGION[cur], lang = pageLangCode();
  let idx = 0;
  if(cc){
    const names = [];
    try { names.push(new Intl.DisplayNames([lang], {type:'region'}).of(cc)); } catch (_) {}
    if(VAT_REGION_ALIAS[lang] && VAT_REGION_ALIAS[lang][cc]) names.push(VAT_REGION_ALIAS[lang][cc]);
    const opts = [...preset.options];
    const i = opts.findIndex(o => o.value !== 'custom' && names.some(n => n && o.textContent.normalize('NFC').indexOf(n.normalize('NFC')) !== -1));
    if(i >= 0) idx = i;
  }
  if(preset.selectedIndex !== idx){
    preset.selectedIndex = idx; rateEl.value = preset.value; preset.dataset.last = preset.value;
  }
}
document.addEventListener('change', e => {
  const t = e.target;
  if(!t || !t.id) return;
  if((t.id === 'vtPreset' || t.id === 'vtRate') && $('vtPreset')) $('vtPreset').dataset.user = '1';
  if(t.id === 'curSel' && $('vtPreset') && !$('vtPreset').dataset.user){ vatPresetByCurrency(); vatCalc(); }
});
function vatCalc(){
  if(!$('vtAmount')) return;
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(preset && !preset.dataset.auto){ preset.dataset.auto = '1'; vatPresetByCurrency(); }
  if(preset && preset.value !== preset.dataset.last){
    if(preset.value !== 'custom') rateEl.value = preset.value;
    preset.dataset.last = preset.value;
  } else if(preset && preset.value !== 'custom' && parseFloat(preset.value) !== parseFloat(rateEl.value)){
    preset.value = 'custom'; preset.dataset.last = 'custom';
  }
  const amt = get('vtAmount'), rate = get('vtRate');
  vtInvCalc();
  if(!(amt >= 0) || !(rate >= 0) || rate > 100){ ['vtNet','vtTax','vtGross'].forEach(id => setT(id, '—')); return; }
  let net, tax, gross;
  if($('vtMode').value === 'remove'){ gross = amt; net = amt / (1 + rate / 100); tax = gross - net; }
  else { net = amt; tax = amt * rate / 100; gross = net + tax; }
  setT('vtNet', money(net)); setT('vtTax', money(tax)); setT('vtGross', money(gross));
}
function vtInvCalc(){
  const box = $('vtInv'); if(!box) return;
  const rate = get('vtRate'), inc = $('vtInvMode') && $('vtInvMode').value === 'in';
  let sum = 0, n = 0, bad = false;
  box.querySelectorAll('.vt-line').forEach(r => {
    const q = parseFloat(r.querySelector('.vtQ').value), p = parseFloat(r.querySelector('.vtP').value);
    if(isNaN(q) && isNaN(p)) return;
    if(!(q >= 0) || !(p >= 0)){ bad = true; return; }
    sum += q * p; n++;
  });
  if(bad || !(rate >= 0) || rate > 100){ ['vtInvNet','vtInvTax','vtInvGross'].forEach(id => setT(id, '—')); return; }
  const net = inc ? sum / (1 + rate / 100) : sum, gross = inc ? sum : sum * (1 + rate / 100);
  setT('vtInvNet', money(net)); setT('vtInvTax', money(gross - net)); setT('vtInvGross', money(gross));
}
document.addEventListener('change', e => {
  const t = e.target; if(!t || !t.id || !$('zkNisab')) return;
  if(t.id === 'zkNisab' && e.isTrusted) $('zkNisab').dataset.user = '1';
  if(t.id === 'curSel'){ zakatNisabPreset(); zakatCalc(); }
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
