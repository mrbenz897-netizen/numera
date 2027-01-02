/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(bhx|ldv|seq|pvl|sfa|hix|rcc|vdr|mol|dil|mw|tire|rfi|mpo|dcs|dow)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B6[m[1]]();
}));
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(brx|rpx|btx|tcx|cox|mqx|hcx|dox|prx|tlx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U11_CALCS[m[1]](); }));
