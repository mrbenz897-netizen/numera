/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function uxFr(n, den){ const w = Math.floor(n / den), r = n % den; if(!r) return String(w); const g = uxGcd(r, den), f = (r / g) + '/' + (den / g); return w ? w + ' ' + f : f; }
function uxPace(sec){ const r = Math.round(sec), m = Math.floor(r / 60), s = r % 60; return m + ':' + String(s).padStart(2, '0'); }
function uxaCalc(){
  if(!$('uxa')) return; const cm = uxV('uxaCm'), den = +$('uxaPr').value, ids = ['uxaFr', 'uxaFtIn', 'uxaDec', 'uxaErr'];
  if(!(cm >= 0) || !isFinite(cm)) return uxDash(ids);
  const inch = cm / 2.54, n = Math.round(inch * den), ft = Math.floor(n / (12 * den)), e = (n / den - inch) * 25.4;
  setT('uxaFr', uxFr(n, den) + '″'); setT('uxaFtIn', ft + '′ ' + uxFr(n - ft * 12 * den, den) + '″'); setT('uxaDec', uxN(inch, 4) + ' in');
  setT('uxaErr', (e > 0.0005 ? '+' : e < -0.0005 ? '−' : '') + uxN(Math.abs(e), 2) + ' mm');
}
function uxbCalc(){
  if(!$('uxb')) return; const f = uxV('uxbFt'), ids = ['uxbFtIn', 'uxbIn', 'uxbM', 'uxbCm'];
  if(!(f >= 0) || !isFinite(f)) return uxDash(ids);
  const n = Math.round(f * 12 * 16), ft = Math.floor(n / 192);
  setT('uxbFtIn', ft + '′ ' + uxFr(n - ft * 192, 16) + '″'); setT('uxbIn', uxN(f * 12, 3) + ' in'); setT('uxbM', uxN(f * 0.3048, 4) + ' m'); setT('uxbCm', uxN(f * 30.48, 2) + ' cm');
}
function uxcCalc(){
  if(!$('uxc')) return; const m = uxV('uxcMin'), s0 = uxV('uxcSec'), s = isNaN(s0) ? 0 : s0, ids = ['uxcPace', 'uxcKmh', 'uxcMph', 'uxcMar'];
  const t = (isNaN(m) ? 0 : m) * 60 + s;
  if((isNaN(m) && isNaN(s0)) || m < 0 || s < 0 || !(t > 0) || !isFinite(t)) return uxDash(ids);
  const km = $('uxcDir').value === 'km', spk = km ? t : t / 1.609344, kmh = 3600 / spk;
  setT('uxcPace', km ? uxPace(t * 1.609344) + ' /mi' : uxPace(spk) + ' /km');
  setT('uxcKmh', uxN(kmh, 2) + ' km/h'); setT('uxcMph', uxN(kmh / 1.609344, 2) + ' mph'); setT('uxcMar', uxHMS(spk * 42.195));
}
function uxdCalc(){
  if(!$('uxd')) return; const st = uxV('uxdSt'), lb = uxV('uxdLb'), k = uxV('uxdKgIn');
  if((isNaN(st) && isNaN(lb)) || st < 0 || lb < 0) uxDash(['uxdKg', 'uxdTot']);
  else { const tot = (isNaN(st) ? 0 : st) * 14 + (isNaN(lb) ? 0 : lb); setT('uxdKg', uxN(tot * 0.45359237, 2) + ' kg'); setT('uxdTot', uxN(tot, 2) + ' lb'); }
  if(!(k >= 0) || !isFinite(k)) setT('uxdStLb', '—');
  else { const r = Math.round(k / 0.45359237 * 10) / 10, s = Math.floor(r / 14), rem = Math.round((r - s * 14) * 10) / 10; setT('uxdStLb', s + ' st ' + uxN(rem, 1) + ' lb'); }
}
function uxeCalc(){
  if(!$('uxe')) return; const f = uxV('uxeFt'), i = uxV('uxeIn'), ids = ['uxeCm', 'uxeM', 'uxeTot'];
  if((isNaN(f) && isNaN(i)) || f < 0 || i < 0) return uxDash(ids);
  const tot = (isNaN(f) ? 0 : f) * 12 + (isNaN(i) ? 0 : i);
  setT('uxeCm', uxN(tot * 2.54, 2) + ' cm'); setT('uxeM', uxN(tot * 0.0254, 4) + ' m'); setT('uxeTot', uxN(tot, 2) + ' in');
}
function uxfCalc(){
  if(!$('uxf')) return; const g = uxV('uxfG'), t = uxV('uxfT');
  if(!(g >= 0) || !isFinite(g)) uxDash(['uxfTroy', 'uxfDwt', 'uxfOz']);
  else { setT('uxfTroy', uxN(g / 31.1034768, 4) + ' oz t'); setT('uxfDwt', uxN(g / 1.55517384, 3) + ' dwt'); setT('uxfOz', uxN(g / 28.349523125, 4) + ' oz'); }
  setT('uxfTG', (t >= 0 && isFinite(t)) ? uxN(t * 31.1034768, 4) + ' g' : '—');
}
function uxgCalc(){
  if(!$('uxg')) return; const p = uxV('uxgP'), d = $('uxgDir').value, ids = ['uxgMain', 'uxgL', 'uxgUS', 'uxgUK'];
  if(!(p >= 0) || !isFinite(p)) return uxDash(ids);
  const L = d === 'usg' ? p / 3.785411784 : d === 'ukg' ? p / 4.54609 : p, us = L * 3.785411784, uk = L * 4.54609;
  setT('uxgMain', d === 'l' ? uxN(us, 3) + ' / US gal' : uxN(L, 3) + ' / L');
  setT('uxgL', uxN(L, 3)); setT('uxgUS', uxN(us, 3)); setT('uxgUK', uxN(uk, 3));
}
function uxhCalc(){
  if(!$('uxh')) return; const L = uxV('uxhL'), W = uxV('uxhW'), m = $('uxhU').value === 'm', ids = ['uxhArea', 'uxhYd2', 'uxhPer'];
  if(!(L > 0 && W > 0) || !isFinite(L * W)) return uxDash(ids);
  const a = L * W, m2 = m ? a : a * 0.09290304, ft2 = m2 / 0.09290304, p = 2 * (L + W);
  setT('uxhArea', m ? uxN(m2, 2) + ' m² = ' + uxN(ft2, 2) + ' ft²' : uxN(ft2, 2) + ' ft² = ' + uxN(m2, 2) + ' m²');
  setT('uxhYd2', uxN(ft2 / 9, 2) + ' yd²'); setT('uxhPer', m ? uxN(p, 2) + ' m = ' + uxN(p / 0.3048, 2) + ' ft' : uxN(p, 2) + ' ft = ' + uxN(p * 0.3048, 2) + ' m');
}
function uxiCalc(){
  if(!$('uxi')) return; const d = uxV('uxiD'), c = $('uxiDir').value === 'c', ids = ['uxiOut', 'uxiK', 'uxiAbs'];
  if(!isFinite(d)) return uxDash(ids);
  if(c){ setT('uxiOut', uxN(d * 1.8, 2) + ' °F'); setT('uxiK', uxN(d, 2) + ' K'); setT('uxiAbs', uxN(d * 1.8 + 32, 2) + ' °F'); }
  else { setT('uxiOut', uxN(d / 1.8, 2) + ' °C'); setT('uxiK', uxN(d / 1.8, 2) + ' K'); setT('uxiAbs', uxN((d - 32) / 1.8, 2) + ' °C'); }
}
function uxjTime(h){
  const t = Math.round(h * 60), H = Math.floor(t / 60), M = t % 60;
  if(pageLangCode() === 'ar'){
    const aH = H === 1 ? 'ساعة' : H === 2 ? 'ساعتان' : H <= 10 ? H + ' ساعات' : H + ' ساعة', aM = M === 1 ? 'دقيقة' : M === 2 ? 'دقيقتان' : M <= 10 ? M + ' دقائق' : M + ' دقيقة';
    return H && M ? aH + ' و' + aM : H ? aH : aM;
  }
  const a = H ? H + ' ' + tr('uxjH') : '', b = M || !H ? M + ' ' + tr('uxjM') : '';
  return (a + ' ' + b).trim();
}
function uxjCalc(){
  if(!$('uxj')) return; const D = uxV('uxjD'), S = uxV('uxjS'), dk = $('uxjDU').value === 'km', sk = $('uxjSU').value === 'kmh', ids = ['uxjT', 'uxjDec', 'uxjAlt', 'uxjDist'];
  if(!(D > 0 && S > 0) || !isFinite(D / S)) return uxDash(ids);
  const h = (dk ? D : D * 1.609344) / (sk ? S : S * 1.609344);
  setT('uxjT', uxjTime(h)); setT('uxjDec', uxN(h, 2) + ' ' + (pageLangCode() === 'ar' ? 'ساعة' : tr('uxjH')));
  setT('uxjAlt', sk ? uxN(S / 1.609344, 2) + ' mph' : uxN(S * 1.609344, 2) + ' km/h'); setT('uxjDist', dk ? uxN(D / 1.609344, 2) + ' mi' : uxN(D * 1.609344, 2) + ' km');
}
const UX_CALCS = {a: uxaCalc, b: uxbCalc, c: uxcCalc, d: uxdCalc, e: uxeCalc, f: uxfCalc, g: uxgCalc, h: uxhCalc, i: uxiCalc, j: uxjCalc};
function uxAll(){ Object.values(UX_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^ux([a-j])[A-Z]/.exec(e.target.id || ''); if(m) UX_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', uxAll);
document.addEventListener('DOMContentLoaded', uxAll);
function ucvSwap(){ /* direction switched: carry the last result over as the new input */
  const box = $('ucv'); if(!box) return; const last = box.dataset.last !== undefined && box.dataset.last !== '' ? +box.dataset.last : NaN; if(!isFinite(last)) return;
  const rev = $('ucvDir').value === 'ba', cur = rev ? 'ba' : 'ab'; if((box.dataset.dir || 'ab') === cur) return; box.dataset.dir = cur;
  if(box.dataset.x === 'ftin' && rev && $('ucvIn2')){ const tin = Math.round(last * 12 * 10) / 10, f = Math.floor(tin / 12 + 1e-9); $('ucvVal').value = f; $('ucvIn2').value = +(tin - f * 12).toFixed(1); }
  else { $('ucvVal').value = +last.toFixed(Math.abs(last) >= 1 ? 4 : 6); if($('ucvIn2')) $('ucvIn2').value = 0; }
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const id = (e.target && e.target.id) || ''; if(!/^ucv[A-Z0-9]/.test(id) || (id === 'ucvDir' && ev === 'input')) return; if(id === 'ucvDir') ucvSwap(); ucvCalc(); }));
