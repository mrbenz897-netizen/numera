/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const BMX_LB = 2.20462262185;
function bmxCalc(){
  if(!$('bmxW')) return;
  const ids = ['bmxM', 'bmxHb', 'bmxK', 'bmxLbm', 'bmxHr', 'bmxSe'], msg = $('bmxMsg');
  const us = $('bmxU') && $('bmxU').value === 'us', f = $('bmxS') && $('bmxS').value === 'f';
  const age = b4In('bmxA'), H = b4In('bmxH'), W = b4In('bmxW');
  const bfRaw = $('bmxF') && String($('bmxF').value).trim() !== '' ? b4In('bmxF') : null;
  const cm = us ? H * 2.54 : H, kg = us ? W / BMX_LB : W;
  if(!(age >= 15 && age <= 100) || !(cm >= 120 && cm <= 230) || !(kg >= 30 && kg <= 300) || (bfRaw !== null && !(bfRaw >= 3 && bfRaw <= 60))) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const mif = 10 * kg + 6.25 * cm - 5 * age + (f ? -161 : 5);
  const hb = f ? 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age : 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age;
  setT('bmxM', b4Fix(mif, 0)); setT('bmxHb', b4Fix(hb, 0)); setT('bmxHr', b4Fix(mif / 24, 1)); setT('bmxSe', b4Fix(mif * 1.2, 0));
  if(bfRaw === null){ setT('bmxK', '—'); setT('bmxLbm', '—'); return; }
  const lbm = kg * (1 - bfRaw / 100);
  setT('bmxK', b4Fix(370 + 21.6 * lbm, 0)); setT('bmxLbm', b4Fix(us ? lbm * BMX_LB : lbm, 1));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^bmx[A-Z]/.test(e.target.id || '')) bmxCalc(); }));
document.addEventListener('numera:languagechange', bmxCalc);
document.addEventListener('DOMContentLoaded', bmxCalc);
