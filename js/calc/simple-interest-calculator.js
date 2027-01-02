/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function sicCalc(){
  if(!$('sicP')) return;
  const ids = ['sicI', 'sicTot', 'sicPp', 'sicRr', 'sicN', 'sicY', 'sicDd'], msg = $('sicMsg');
  const find = ($('sicF') && $('sicF').value) || 'i', unit = ($('sicU') && $('sicU').value) || 'd', base = $('sicB') && $('sicB').value === '360' ? 360 : 365;
  let P = b4In('sicP'), r = b4In('sicR'), t = b4In('sicT'), I = b4In('sicI0');
  const per = unit === 'd' ? base : (unit === 'm' ? 12 : 1);
  const ok = x => isFinite(x) && x > 0;
  if((find !== 'p' && !ok(P)) || (find !== 'r' && !ok(r)) || (find !== 't' && !ok(t)) || (find !== 'i' && !ok(I)) || (find !== 'r' && r > 1000)) return b4Fail(ids, msg, 'x');
  let y = t / per;
  if(find === 'i') I = P * r / 100 * y;
  else if(find === 'p') P = I / (r / 100 * y);
  else if(find === 'r') r = I / (P * y) * 100;
  else { y = I / (P * r / 100); t = y * per; }
  if(!isFinite(I + P + r + t) || P > 1e15) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  setT('sicI', b4Fix(I, 2)); setT('sicTot', b4Fix(P + I, 2)); setT('sicPp', b4Fix(P, 2));
  setT('sicRr', b4Fix(r, find === 'r' ? 3 : 2) + '\u00a0%'); setT('sicN', b4Fix(t, find === 't' ? 1 : (Number.isInteger(t) ? 0 : 2)));
  setT('sicY', b4Fix(y, 4)); setT('sicDd', b4Fix(P * r / 100 / (unit === 'd' ? base : 365), 2));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^sic[A-Z]/.test(e.target.id || '')) sicCalc(); }));
document.addEventListener('numera:languagechange', sicCalc);
document.addEventListener('DOMContentLoaded', sicCalc);
