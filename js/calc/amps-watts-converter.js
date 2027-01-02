/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(wtk|awc|les|dtf|mtc|sri|irc)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B7[m[1]]();
}));
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(brx|rpx|btx|tcx|cox|mqx|hcx|dox|prx|tlx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U11_CALCS[m[1]](); }));
