/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ckb|dtr|tzm|bdw|tdp|apc|hlx|hld|efm|fnp)[A-Z0-9]/.exec(e.target.id || ''); if(m) U6_CALCS[m[1]](); }));
function tedCalc(){
  if(!$('tedInc')) return;
  const ids = ['tedRatio', 'tedStatus', 'tedMax', 'tedRoom', 'tedCap', 'tedLeft'], msg = $('tedMsg');
  const inc = b4In('tedInc'), old = b4In('tedOld'), nw = b4In('tedNew'), ins = b4In('tedIns'), lim = b4In('tedLim'), rate = b4In('tedRate'), yrs = b4In('tedYears');
  const nn = x => isFinite(x) && x >= 0;
  if(!(isFinite(inc) && inc > 0) || !nn(old) || !nn(nw) || !nn(ins) || !(lim >= 1 && lim <= 100) || !nn(rate) || !(yrs >= 1 && yrs <= 50)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const tot = old + nw + ins, ratio = tot / inc * 100, mx = inc * lim / 100, room = mx - old - ins;
  const r = rate / 1200, n = Math.round(yrs * 12);
  const cap = room <= 0 ? 0 : (r === 0 ? room * n : room * (1 - Math.pow(1 + r, -n)) / r);
  const m2 = x => nwNum(x, 2), d = $('tedStatus').dataset;
  setT('tedRatio', nwNum(ratio, 2) + '\u00a0%');
  setT('tedStatus', ratio <= lim + 1e-9 ? (d.ok || 'OK') : (d.over || '>'));
  setT('tedMax', m2(mx)); setT('tedRoom', m2(Math.max(0, room))); setT('tedCap', nwNum(Math.round(cap), 0)); setT('tedLeft', m2(inc - tot));
}
[['ted', tedCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
