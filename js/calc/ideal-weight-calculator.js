/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const IWC_F = {m: [[50, 2.3], [52, 1.9], [56.2, 1.41], [48, 2.7]], f: [[45.5, 2.3], [49, 1.7], [53.1, 1.36], [45.5, 2.2]]};
const IWC_LB = 2.20462262185;
function iwcCalc(){
  if(!$('iwcH')) return;
  const ids = ['iwcD', 'iwcR', 'iwcM', 'iwcHw', 'iwcA', 'iwcRg', 'iwcB', 'iwcDf'], msg = $('iwcMsg');
  const us = $('iwcU') && $('iwcU').value === 'us', sex = $('iwcS') && $('iwcS').value === 'f' ? 'f' : 'm';
  const H = b4In('iwcH'), Wraw = $('iwcW') && String($('iwcW').value).trim() !== '' ? b4In('iwcW') : null;
  const cm = us ? H * 2.54 : H;
  if(!(cm >= 120 && cm <= 230) || (Wraw !== null && !(Wraw > 0 && (us ? Wraw / IWC_LB : Wraw) <= 400))) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const inch = cm / 2.54 - 60, m = cm / 100, out = v => b4Fix(us ? v * IWC_LB : v, 1);
  const r = IWC_F[sex].map(([b, k]) => b + k * inch);
  ['iwcD', 'iwcR', 'iwcM', 'iwcHw'].forEach((id, i) => setT(id, out(r[i])));
  setT('iwcA', out(r.reduce((a, b) => a + b, 0) / 4));
  const lo = 18.5 * m * m, hi = 24.9 * m * m;
  setT('iwcRg', out(lo) + ' – ' + out(hi));
  if(Wraw === null){ setT('iwcB', '—'); setT('iwcDf', '—'); return; }
  const kg = us ? Wraw / IWC_LB : Wraw, bmi = kg / (m * m);
  setT('iwcB', b4Fix(bmi, 1));
  const d = kg < lo ? kg - lo : (kg > hi ? kg - hi : 0);
  setT('iwcDf', d === 0 ? '0' : (d > 0 ? '+' : '−') + out(Math.abs(d)));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^iwc[A-Z]/.test(e.target.id || '')) iwcCalc(); }));
document.addEventListener('numera:languagechange', iwcCalc);
document.addEventListener('DOMContentLoaded', iwcCalc);
