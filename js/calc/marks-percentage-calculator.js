/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function mkpLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function mkpN(x){ return new Intl.NumberFormat(mkpLoc(), {maximumFractionDigits: 2}).format(x); }
function mkpPct(x){ return new Intl.NumberFormat(mkpLoc(), {style: 'percent', maximumFractionDigits: 2}).format(Math.round(x * 100) / 10000); }
function mkpCalc(){
  if(!$('mkpO1')) return;
  const ids = ['mkpT', 'mkpP', 'mkpB', 'mkpH', 'mkpL'], msg = $('mkpMsg'), rows = [];
  for(let i = 1; i <= 8; i++){
    if(!$('mkpO' + i)) continue;
    const o = b4In('mkpO' + i), m = b4In('mkpM' + i);
    if(isNaN(o)) continue;
    if(!(m > 0) || !(o >= 0) || o > m) return b4Fail(ids, msg, 'x');
    rows.push([o, m]);
  }
  if(!rows.length) return b4Fail(ids, msg, 'e');
  b4Ok(msg);
  const so = rows.reduce((a, r) => a + r[0], 0), sm = rows.reduce((a, r) => a + r[1], 0), p = rows.map(r => r[0] / r[1] * 100);
  setT('mkpT', '\u2066' + mkpN(so) + ' / ' + mkpN(sm) + '\u2069'); setT('mkpP', mkpPct(so / sm * 100));
  setT('mkpH', mkpPct(Math.max(...p))); setT('mkpL', mkpPct(Math.min(...p)));
  const n = b4In('mkpN');
  if(n >= 1 && n < rows.length && Math.floor(n) === n){
    const top = rows.slice().sort((a, b) => b[0] / b[1] - a[0] / a[1]).slice(0, n);
    setT('mkpB', mkpPct(top.reduce((a, r) => a + r[0], 0) / top.reduce((a, r) => a + r[1], 0) * 100));
  } else setT('mkpB', '—');
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^mkp[A-Z]/.test(e.target.id || '')) mkpCalc(); }));
document.addEventListener('numera:languagechange', mkpCalc);
document.addEventListener('DOMContentLoaded', mkpCalc);
function mkrCalc(){
  if(!$('mkrT')) return;
  const ids = ['mkrNeed', 'mkrLeft', 'mkrPct'], msg = $('mkrMsg');
  const tg = b4In('mkrT'), mx = b4In('mkrMax'), hv = isNaN(b4In('mkrHave')) ? 0 : b4In('mkrHave'), hm = isNaN(b4In('mkrHaveMax')) ? 0 : b4In('mkrHaveMax');
  if(msg) msg.textContent = '';
  if(!(tg >= 0 && tg <= 100) || !(mx > 0) || !(hv >= 0) || !(hm >= 0) || hv > hm || hm > mx){ ids.forEach(i => setT(i, '—')); return; }
  const need = tg * mx / 100, left = need - hv, rem = mx - hm;
  setT('mkrNeed', '\u2066' + mkpN(need) + ' / ' + mkpN(mx) + '\u2069');
  const pe = $('mkrPct'); if(pe) pe.dir = left <= 1e-9 ? 'auto' : 'ltr';
  if(left <= 1e-9){ setT('mkrLeft', '0'); setT('mkrPct', tr('mkrDone')); return; }
  setT('mkrLeft', '\u2066' + mkpN(left) + (rem > 0 ? ' / ' + mkpN(rem) : '') + '\u2069');
  setT('mkrPct', rem > 0 ? mkpPct(left / rem * 100) : '—');
  if(left > rem + 1e-9 && msg) msg.textContent = msg.dataset.imp || '';
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^mkr[A-Z]/.test(e.target.id || '')) mkrCalc(); }));
document.addEventListener('numera:languagechange', mkrCalc);
document.addEventListener('DOMContentLoaded', mkrCalc);
