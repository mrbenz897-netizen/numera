/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const EBR_VIOL = {
  u100:  [1.00, 1, [40000, 160000, 250000]],
  u50:   [0.50, 1, [40000, 160000, 250000]],
  r100:  [1.00, 1, [20000,  80000,  80000]],
  r50:   [0.50, 1, [20000,  80000,  80000]],
  rm:    [1.00, 1, [12000,  50000,  50000]],
  sb:    [1.00, 1, [10000,  40000,  40000]],
  ch100: [1.00, 0, [30000, 120000, 120000]],
  ch50:  [0.50, 0, [30000, 120000, 120000]],
  sp150: [1.50, 0, [40000, 160000, 250000]],
  dr15:  [0.15, 0, [ 5000,  20000,  20000]],
  dr10:  [0.10, 0, [ 5000,  20000,  20000]],
  dr5:   [0.05, 0, [ 5000,  20000,  20000]],
  fn15:  [0.15, 0, [ 5000,  20000,  20000]]
};
const EBR_STG = {'100': 1.00, '75': 0.75, '50': 0.50, '35': 0.35, '25': 0.25, '15': 0.15};
function ebrCalc(){
  if(!$('ebrA')) return;
  const ids = ['ebrRate', 'ebrGross', 'ebrEx', 'ebrSer', 'ebrNow', 'ebrCash', 'ebrRem', 'ebrQ', 'ebrTot'], msg = $('ebrMsg');
  const z = $('ebrZ').value, zi = z === 'v' ? 0 : z === 'n' ? 2 : 1;
  const v = EBR_VIOL[$('ebrV').value] || EBR_VIOL.u100;
  const stg = v[1] ? (EBR_STG[$('ebrS').value] || 1) : 1;
  const A = b4In('ebrA'), P = b4In('ebrP'), J = $('ebrJ').value === '' ? 0 : b4In('ebrJ');
  if(!(A > 0) || A > 1e6 || !(P >= 50) || P > 2500 || !(J >= 0) || J > 1e9) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const effP = Math.min(2500, Math.max(50, P * v[0] * stg));
  const gross = A * effP;
  const exam = z === 'v'
    ? (A <= 250 ? 125 : A <= 500 ? 250 : A <= 1000 ? 1000 : A <= 2000 ? 2000 : A <= 4000 ? 3500 : 5000)
    : (A <= 250 ? 500 : A <= 500 ? 1000 : A <= 1000 ? 2000 : A <= 2000 ? 3000 : A <= 4000 ? 4000 : 5000);
  const ser = Math.min(gross * 0.25, v[2][zi]);
  const nowDue = exam + ser;
  const cashVal = gross * 0.75;
  const md = $('ebrM').value;
  let rem = 0, qPay = 0;
  if(md === 'cash'){
    rem = Math.max(0, cashVal - ser - J);
  } else {
    const yrs = +md.slice(1) || 3;
    const baseRem = Math.max(0, gross - ser - J);
    const rate = yrs === 4 ? 0.05 : yrs === 5 ? 0.07 : 0;
    rem = baseRem * (1 + rate);
    qPay = rem / (yrs * 4);
  }
  const totOut = exam + ser + rem;
  setT('ebrRate', b4Fix(effP, 2));
  setT('ebrGross', b4Fix(gross, 2));
  setT('ebrEx', b4Fix(exam, 0));
  setT('ebrSer', b4Fix(ser, 2));
  setT('ebrNow', b4Fix(nowDue, 2));
  setT('ebrCash', b4Fix(cashVal, 2));
  setT('ebrRem', b4Fix(rem, 2));
  setT('ebrQ', b4Fix(qPay, 2));
  setT('ebrTot', b4Fix(totOut, 2));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^ebr[A-Z]/.test(e.target.id || '')) ebrCalc(); }));
document.addEventListener('numera:languagechange', ebrCalc);
document.addEventListener('DOMContentLoaded', ebrCalc);
