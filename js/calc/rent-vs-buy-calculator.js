/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function gwtSwap(){
  const sel = $('gwtUnit'), cur = sel.value, prev = sel.dataset.u || 'metric';
  if(cur === prev) return;
  sel.dataset.u = cur; const imp = cur === 'imperial';
  [['gwtH', 2.54], ['gwtW', 0.45359237], ['gwtNow', 0.45359237]].forEach(([id, k]) => {
    const el = $(id); if(!el || el.value === '') return; const v = parseFloat(el.value); if(!isFinite(v)) return;
    el.value = String(Math.round((imp ? v / k : v * k) * 10) / 10);
  });
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^pce/.test(id)) pceCalc(); else if(/^hlf/.test(id)) hlfCalc(); else if(/^rnd/.test(id)) rndCalc(); else if(/^xpn/.test(id)) xpnCalc();
  else if(/^dice/.test(id)) diceCalc(); else if(/^prt/.test(id)) prtCalc(); else if(/^gwt/.test(id)){ if(id === 'gwtUnit' && e.type === 'change') gwtSwap(); gwtCalc(); } else if(/^rvb/.test(id)) rvbCalc(); else if(/^shoe/.test(id)) shoeCalc();
}));
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(brx|rpx|btx|tcx|cox|mqx|hcx|dox|prx|tlx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U11_CALCS[m[1]](); }));
