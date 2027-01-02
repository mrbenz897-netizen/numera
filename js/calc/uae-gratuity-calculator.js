/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function uagDate(id){ const v = $(id) && $(id).value; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
function uagCalc(){
  if(!$('uagB')) return;
  const ids = ['uagG', 'uagSt', 'uagY', 'uagDw', 'uagF5', 'uagR5', 'uagCap'], msg = $('uagMsg'), ds = (msg && msg.dataset) || {};
  const B = b4In('uagB'), s = uagDate('uagS'), e = uagDate('uagE');
  const A = $('uagA') && String($('uagA').value).trim() !== '' ? b4In('uagA') : 0;
  const days = Math.round((e - s) / 864e5) + 1 - A;
  if(!(B > 0 && B <= 1e7) || !isFinite(s) || !isFinite(e) || !(e >= s) || !(A >= 0) || !(days > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const y = days / 365, dw = B / 30, cap = B * 24;
  const f5 = Math.min(y, 5) * 21 * dw, r5 = Math.max(y - 5, 0) * 30 * dw;
  let g = f5 + r5, st = 'q1';
  if(y < 1){ g = 0; st = 'q0'; } else if(g >= cap){ g = cap; st = 'q2'; }
  setT('uagG', b4Fix(g, 2)); setT('uagSt', ds[st] || st); setT('uagY', b4Fix(y, 2)); setT('uagDw', b4Fix(dw, 2));
  setT('uagF5', b4Fix(y < 1 ? 0 : f5, 2)); setT('uagR5', b4Fix(y < 1 ? 0 : r5, 2)); setT('uagCap', b4Fix(cap, 2));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^uag[A-Z]/.test(e.target.id || '')) uagCalc(); }));
document.addEventListener('numera:languagechange', uagCalc);
document.addEventListener('DOMContentLoaded', uagCalc);
