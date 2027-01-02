/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^sleep/.test(id)) sleepCalc(); else if(/^rom/.test(id)) romanCalc(); else if(/^nb/.test(id)) nbCalc();
  else if(/^pf/.test(id)) pfCalc(); else if(/^dur/.test(id)) durCalc(); else if(/^tw/.test(id)) twCalc(); else if(/^tm/.test(id)) tmCalc(); else if(/^wk/.test(id)) wkCalc(); else if(/^pw/.test(id) && id !== 'pwOut') pwGo();
}));
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(rmy|wkr|sta|sqn|dlt|ftc|asd|nbt|cgy|pcm)[A-Z]/.exec(e.target.id || ''); if(m) U2_CALCS[m[1]](); }));
