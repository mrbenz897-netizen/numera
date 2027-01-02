/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
let GRT_INIT = false;
function grtCalc(){
  if(!$('grtA')) return;
  if(!GRT_INIT){
    GRT_INIT = true;
    if(pageLangCode() === 'en' && $('grtU').value === 'mm' && $('grtA').value === '300' && $('grtS').value === '12'){
      $('grtU').value = 'in'; $('grtA').value = '12'; $('grtB').value = '12'; $('grtC').value = '0.375'; $('grtD').value = '0.125'; $('grtS').value = '100'; $('grtBag').value = '10';   // US units on the English page
    }
  }
  const ids = ['grtQ', 'grtNet', 'grtTot', 'grtBags', 'grtCov', 'grtCost'], msg = $('grtMsg');
  const us = $('grtU').value === 'in', A = b4In('grtA'), B = b4In('grtB'), C = b4In('grtC'), D = b4In('grtD'), S = b4In('grtS'), k = b4In('grtK'), al = b4In('grtWs'), bag = b4In('grtBag'), pr = b4In('grtPr');
  if(!(A > 0) || !(B > 0) || !(C > 0) || !(D > 0) || !(S > 0) || !(k > 0) || !(bag > 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(al >= 0 && al <= 50)) return b4Fail(ids, msg, 'w');
  const IN = 25.4, SQ = 0.09290304, LB = 0.45359237, mm = us ? IN : 1;
  const a = A * mm, b = B * mm, c = C * mm, d = D * mm;
  if(d >= Math.min(a, b)) return b4Fail(ids, msg, 'j');
  b4Ok(msg);
  const q = (a + b) / (a * b) * c * d * k;            // kg per m²
  const m2 = us ? S * SQ : S, net = q * m2, tot = net * (1 + al / 100), bagKg = us ? bag * LB : bag, n = Math.ceil(Math.round(tot / bagKg * 1e6) / 1e6);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, dd) => new Intl.NumberFormat(loc, {minimumFractionDigits: dd, maximumFractionDigits: dd}).format(x);
  const mass = x => us ? F(x / LB, 2) + '\u00a0lb (' + F(x, 2) + '\u00a0kg)' : F(x, 2) + '\u00a0kg';
  setT('grtQ', us ? F(q * SQ * 100 / LB, 2) + '\u00a0lb / 100\u00a0ft² (' + F(q, 3) + '\u00a0kg/m²)' : F(q, 3) + '\u00a0kg/m²');
  setT('grtNet', mass(net)); setT('grtTot', mass(tot)); setT('grtBags', F(n, 0));
  setT('grtCov', us ? F(bagKg / q / SQ, 1) + '\u00a0ft²' : F(bagKg / q, 2) + '\u00a0m²');
  setT('grtCost', pr > 0 ? F(n * pr, 2) : '—');
}
[['grt', grtCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(brx|rpx|btx|tcx|cox|mqx|hcx|dox|prx|tlx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U11_CALCS[m[1]](); }));
