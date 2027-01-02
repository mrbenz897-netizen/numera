/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const SSA = {base: 1320, dep: 660, min: 500, cap: 5000, extra: 500};
function ssaCalc(){
  if(!$('ssaD')) return;
  const ids = ['ssaH', 'ssaC', 'ssaP', 'ssaX', 'ssaS'], msg = $('ssaMsg');
  const d = b4In('ssaD'), e = b4In('ssaE'), u = b4In('ssaU');
  if(!(d >= 0 && d <= 30 && Math.round(d) === d) || !(e >= 0) || !(u >= 0)) return b4Fail(ids, msg, 'x');
  const H = SSA.base + SSA.dep * d, C = e / 2 + u, gap = H - C;
  const P = gap > 0 ? Math.min(SSA.cap, Math.max(SSA.min, gap)) : 0;
  setT('ssaH', b4Fix(H, 0)); setT('ssaC', b4Fix(C, 2)); setT('ssaP', b4Fix(P, 2)); setT('ssaX', b4Fix(P > 0 ? P + SSA.extra : 0, 2));
  setT('ssaS', b4Fix(Math.max(0, 2 * (H - u)), 2));
  if(P > 0) b4Ok(msg); else if(msg) msg.textContent = (msg.dataset && msg.dataset.n) || '';
}
[['ssa', ssaCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
