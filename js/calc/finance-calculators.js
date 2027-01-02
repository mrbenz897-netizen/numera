/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function llmTokenCost(){
  if(!$('llmInputTokens')) return;
  const inCost = get('llmInputTokens') * get('llmInputPrice') / 1e6;
  const outCost = get('llmOutputTokens') * get('llmOutputPrice') / 1e6;
  setT('llmInCost', money(inCost));
  setT('llmOutCost', money(outCost));
  setT('llmTotalCost', money(inCost + outCost));
}
function aiROI(){
  if(!$('aiInvest')) return;
  const invest = get('aiInvest'), net = get('aiGain') - get('aiOpCost');
  const roi = invest > 0 ? (net / invest) * 100 : 0;
  const months = net > 0 ? (invest / net) * 12 : Infinity;
  setT('aiNetGain', money(net));
  setT('aiRoi', num(roi,1) + '%');
  setT('aiBreakeven', isFinite(months) ? num(months,1) + ' ' + tr('unitMonths') : tr('never'));
}
function gpuCost(){
  if(!$('gpuCount')) return;
  const monthly = get('gpuCount') * get('gpuPrice') * get('gpuHours');
  setT('gpuMonthly', money(monthly));
  setT('gpuAnnual', money(monthly * (get('gpuMonths') || 12)));
}
function hourlyToSalary(){
  if(!$('hrHourly')) return;
  const annual = get('hrHourly') * get('hrHours') * get('hrWeeks');
  setT('hrAnnual', money(annual));
  setT('hrMonthly', money(annual / 12));
}
function overtimePay(){
  if(!$('otHourly')) return;
  const r = get('otHourly') * get('otRegHours');
  const ot = get('otHourly') * get('otMultiplier') * get('otOtHours');
  setT('otRegPay', money(r));
  setT('otPay', money(ot));
  setT('otGross', money(r + ot));
}
function paycheck(){
  if(!$('pcSalary')) return;
  const gross = get('pcSalary') / get('pcPeriods');
  const net = gross * (1 - get('pcDeduction') / 100);
  setT('pcGross', money(gross));
  setT('pcNet', money(net));
  setT('pcYearlyNet', money(net * get('pcPeriods')));
}
function npNewRate(d){ const y = d.getUTCFullYear(), steps = Math.min(4, Math.max(0, y - 2025 + (d.getUTCMonth() >= 6 ? 1 : 0))); return 9 + 0.5 * steps; }
function npCalc(){
  if(!$('npBasic')) return;
  const basic = get('npBasic'), housing = get('npHousing'), other = get('npOther'), type = $('npType').value;
  const gross = basic + housing + other, ids = ['npGross','npBase','npRateOut','npGosi','npTaxAmt','npNet','npYear','npEmployer'];
  if(!(basic > 0) || housing < 0 || other < 0){ ids.forEach(id => setT(id, '—')); return; }
  const cw = basic + housing, newP = npNewRate(todayUTC());
  let base, emp, er;
  if(type === 'other'){ base = gross; emp = get('npSoc'); er = null; }
  else if(type === 'non'){ base = Math.min(45000, Math.max(400, cw)); emp = 0; er = 2; }
  else { base = Math.min(45000, Math.max(1500, cw)); const pen = type === 'new' ? newP : 9; emp = pen + 0.75; er = pen + 0.75 + 2; }
  const soc = base * emp / 100, tax = gross * get('npTax') / 100, net = gross - soc - tax - get('npDed');
  setT('npGross', money(gross)); setT('npBase', money(base)); setT('npRateOut', num(emp, 2) + '%');
  setT('npGosi', money(soc)); setT('npTaxAmt', money(tax)); setT('npNet', money(net)); setT('npYear', money(net * 12));
  setT('npEmployer', er === null ? '—' : money(base * er / 100));
}
function contractorRate(){
  if(!$('crTarget')) return;
  const daily = get('crTarget') * (1 + get('crExpenses') / 100) / get('crDays');
  setT('crDaily', money(daily));
  setT('crHourly', money(daily / 8));
  setT('crMonthly', money(daily * get('crDays') / 12));
}
function marginMarkup(){
  if(!$('mmCost')) return;
  const profit = get('mmRevenue') - get('mmCost');
  setT('mmProfit', money(profit));
  setT('mmMargin', num(profit / get('mmRevenue') * 100 || 0,1) + '%');
  setT('mmMarkup', num(profit / get('mmCost') * 100 || 0,1) + '%');
}
function breakEven(){
  if(!$('beFixed')) return;
  const cm = get('bePrice') - get('beVar');
  const units = cm > 0 ? get('beFixed') / cm : Infinity;
  setT('beMargin', money(cm));
  setT('beUnits', isFinite(units) ? num(units,0) : '—');   /* price must exceed variable cost */
  setT('beRevenue', isFinite(units) ? money(units * get('bePrice')) : '—');
}
function roiCalc(){
  if(!$('roiInit')) return;
  const gain = get('roiFinal') - get('roiInit');
  setT('roiGain', money(gain));
  setT('roiPct', num(get('roiInit') > 0 ? gain / get('roiInit') * 100 : 0,1) + '%');
}
function pnlStatement(){
  if(!$('pnlRevenue')) return;
  const revenue = get('pnlRevenue'), gross = revenue - get('pnlCogs');
  const op = get('pnlRent') + get('pnlSalaries') + get('pnlMarketing') + get('pnlOther');
  const opInc = gross - op;
  setT('pnlGross', money(gross));
  setT('pnlGrossMargin', revenue > 0 ? num(gross / revenue * 100,1) + '%' : '—');
  setT('pnlOpExp', money(op));
  setT('pnlNet', money(opInc));
  setT('pnlNetMargin', revenue > 0 ? num(opInc / revenue * 100,1) + '%' : '—');
}
const OZ_TO_G = 31.1034768;
function goldValue(){
  if(!$('gvPrice')) return;
  const unit = $('gvUnit').value;
  /* NIST SP 811 B.8: 1 pennyweight = 1.555 174 g, 1 grain = 64.798 91 mg */
  const grams = get('gvWeight') * ({oz: OZ_TO_G, kg: 1000, mg: 0.001, dwt: 1.55517384, gr: 0.06479891}[unit] || 1);
  const purity = parseFloat($('gvPurity').value) / 100;
  // price basis: per troy ounce of 24K, per gram of 24K, or per gram of the chosen karat
  const basis = $('gvBasis') ? $('gvBasis').value : 'oz', price = get('gvPrice');
  if(!(price > 0)){ ['gvPerGram','gvPure','gvValue'].forEach(id => setT(id, '—')); setT('gvPurityPct', num(purity * 100,1) + '%'); goldBuyback(0, grams, purity); return; }
  const perGram = basis === 'g24' ? price : (basis === 'gk' ? (purity > 0 ? price / purity : 0) : price / OZ_TO_G);
  setT('gvPerGram', money(perGram));
  setT('gvPure', money(perGram * grams));
  setT('gvPurityPct', num(purity * 100,1) + '%');
  setT('gvValue', money(perGram * grams * purity));
  goldBuyback(perGram, grams, purity);
}
function goldBuyback(perGram, grams, purity){
  const d = $('gvDisc') ? Math.min(100, Math.max(0, get('gvDisc'))) : 0, keep = 1 - d / 100, ok = perGram > 0;
  if($('gvBuy')) setT('gvBuy', ok ? money(perGram * grams * purity * keep) : '—');
  document.querySelectorAll('#gvTbl [data-gvs]').forEach(td => { td.textContent = ok ? money(perGram * parseFloat(td.dataset.gvs) / 100) : '—'; });
  document.querySelectorAll('#gvTbl [data-gvb]').forEach(td => { td.textContent = ok ? money(perGram * parseFloat(td.dataset.gvb) / 100 * keep) : '—'; });
}
function goldUnits(){
  if(!$('guPrice')) return;
  if(!(get('guPrice') > 0)){ ['guGram','guKg','guTola','guPenny'].forEach(id => setT(id, '—')); return; }
  const perGram = get('guPrice') / OZ_TO_G;
  setT('guGram', money(perGram));
  setT('guKg', money(perGram * 1000));
  setT('guTola', money(perGram * 11.6638));
  setT('guPenny', money(perGram * 1.55517384));
}
function compoundInterest(){
  if(!$('ciPrincipal')) return;
  const r = get('ciRate') / 100 / 12;
  const n = get('ciYears') * 12;
  const p = get('ciPrincipal'), c = get('ciContrib');
  let fv;
  if(r === 0){ fv = p + c * n; }
  else { fv = p * Math.pow(1 + r, n) + c * (Math.pow(1 + r, n) - 1) / r * (1 + r); }
  const contribs = p + c * n;
  setT('ciFuture', money(fv));
  setT('ciContribs', money(contribs));
  setT('ciInterest', money(fv - contribs));
}
function loanEmi(){
  if(!$('loanAmount')) return;
  const r = get('loanRate') / 100 / 12;
  const n = get('loanTerm') * 12;
  const p = get('loanAmount');
  const m = r === 0 ? p / n : p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  setT('loanMonthly', money(m));
  setT('loanTotal', money(m * n));
  setT('loanInterest', money(m * n - p));
}
function savingsGoal(){
  if(!$('savGoal')) return;
  const r = get('savRate') / 100 / 12;
  const n = get('savYears') * 12;
  const goal = get('savGoal');
  const c = r === 0 ? goal / n : goal * r / ((Math.pow(1 + r, n) - 1) * (1 + r));
  setT('savMonthly', money(c));
  setT('savDeposited', money(c * n));
  setT('savEarned', money(goal - c * n));
}
function tipDiscount(){
  if(!$('tdBill')) return;
  const bill = get('tdBill');
  const tip = bill * get('tdTip') / 100;
  const disc = bill * get('tdDiscount') / 100;
  setT('tdTipLbl', money(tip));
  setT('tdDiscountLbl', money(disc));
  setT('tdTotal', money(bill - disc + tip));
}
function salesTax(){
  if(!$('taxSubtotal')) return;
  const sub = get('taxSubtotal');
  const tax = sub * get('taxRate') / 100;
  setT('taxTax', money(tax));
  setT('taxTotal', money(sub + tax));
}
function dateDiff(){
  if(!$('diffFrom')) return;
  const a = new Date($('diffFrom').value), b = new Date($('diffTo').value);
  if(isNaN(a) || isNaN(b)) return;
  const days = Math.round((b - a) / 86400000);
  setT('diffDays', ddUnit(days, 0, 'd'));
  setT('diffWeeks', ddUnit(days / 7, 1, 'w'));
}
const DD_FORMS = {
  en: {d: {one: 'day', other: 'days'}, w: {one: 'week', other: 'weeks'}},
  de: {d: {one: 'Tag', other: 'Tage'}, w: {one: 'Woche', other: 'Wochen'}},
  fr: {d: {one: 'jour', other: 'jours'}, w: {one: 'semaine', other: 'semaines'}},
  es: {d: {one: 'día', other: 'días'}, w: {one: 'semana', other: 'semanas'}},
  pt: {d: {one: 'dia', other: 'dias'}, w: {one: 'semana', other: 'semanas'}},
  zh: {d: {other: '天'}, w: {other: '周'}},
  ru: {d: {one: 'день', few: 'дня', many: 'дней', other: 'дня'}, w: {one: 'неделя', few: 'недели', many: 'недель', other: 'недели'}},
  ar: {d: {zero: 'يوم', one: 'يوم', two: 'يومان', few: 'أيام', many: 'يومًا', other: 'يوم'}, w: {zero: 'أسبوع', one: 'أسبوع', two: 'أسبوعان', few: 'أسابيع', many: 'أسبوعًا', other: 'أسبوع'}}
};
function ddUnit(n, dec, kind){
  const l = pageLangCode(), F = DD_FORMS[l], shown = num(n, dec);
  if(!F || !isFinite(n)) return shown + ' ' + tr(kind === 'd' ? 'days' : 'weeks');
  let c = 'other';
  try { c = new Intl.PluralRules(l, {minimumFractionDigits: dec, maximumFractionDigits: dec}).select(Math.abs(Number(Math.abs(n).toFixed(dec)))); } catch(_) {}
  /* pt (CLDR "one" = 0 and 1) and es/en/de: only exactly 1 takes the singular */
  if(c === 'one' && (l === 'pt') && Math.abs(Number(n.toFixed(dec))) !== 1) c = 'other';
  const w = F[kind][c] || F[kind].other;
  return (l === 'ar' && c === 'two') ? w : shown + ' ' + w;
}
function dueDate(){
  if(!$('hdLmp')) return;
  const d=new Date($('hdLmp').value);
  if(isNaN(d)){ setT('hdResult', '—'); setT('hdWeeks', '—'); setT('hdGa', '—'); return; }   /* field emptied -> clear the old result */
  const lmp = d.getTime();
  /* optional cycle length (standalone page): due date = LMP + 280 days + (cycle − 28), as in the NHS due date calculator */
  let adj = 0;
  if($('hdCycle')){ const c = parseInt($('hdCycle').value, 10); if(c >= 20 && c <= 45) adj = c - 28; }
  d.setUTCDate(d.getUTCDate() + 280 + adj);
  setT('hdResult', d.toISOString().slice(0,10));
  const now=new Date();
  const weeks = Math.floor((d - now) / (7 * 86400000));
  setT('hdWeeks', weeks >= 0 ? ddUnit(weeks, 0, 'w') : tr('hdPassed'));   /* plural-aware (ar 25 أسبوعًا, ru 25 недель, en 1 week) */
  /* gestational age today (weeks + days), only for a plausible current pregnancy (0 … 300 days) */
  if($('hdGa')){
    const ga = Math.floor((todayUTC().getTime() - lmp) / 864e5) - adj;
    setT('hdGa', ga >= 0 && ga <= 300 ? ddUnit(Math.floor(ga / 7), 0, 'w') + ' + ' + ddUnit(ga % 7, 0, 'd') : '—');
  }
}
function elecCost(){
  if(!$('ecPower')) return;
  const w=get('ecPower'), h=get('ecHours'), days=get('ecDays'), price=get('ecPrice');
  const kwh = w * h * days / 1000;
  setT('ecKwh', num(kwh,2) + ' ' + tr('unitKwh'));
  setT('ecCost', money(kwh * price));
}
function fuelCost(){
  if(!$('tfDist')) return;
  const d=get('tfDist'), c=get('tfCons'), p=get('tfPrice');
  const liters = d * c / 100;
  setT('tfLiters', num(liters,2) + ' ' + tr('unitL'));
  setT('tfCost', money(liters * p));
}
function mtPayment(){
  if(!$('mtPrincipal')) return;
  const p = get('mtPrincipal'), r = get('mtRate')/100/12, n = get('mtYears')*12;
  const m = r === 0 ? p/n : p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
  setT('mtMonthly', money(m));
  setT('mtTotal', money(m*n));
  setT('mtInterest', money(m*n-p));
  amortSchedule('mtPay', p, get('mtRate'), get('mtYears'));
}
function amortRows(p, annualRate, years){
  const n = Math.round(years * 12), r = annualRate / 100 / 12;
  if(!(p > 0) || !(n > 0) || n > 1200 || !(r >= 0)) return null;
  const pay = r === 0 ? p / n : p * r / (1 - Math.pow(1 + r, -n));
  const rows = []; let bal = p, yp = 0, yi = 0;
  for(let k = 1; k <= n; k++){
    const it = bal * r; let pr = pay - it; if(k === n) pr = bal;
    bal = Math.max(0, bal - pr); yp += pr; yi += it;
    if(k % 12 === 0 || k === n){ rows.push({y: Math.ceil(k / 12), p: yp, i: yi, b: bal}); yp = 0; yi = 0; }
  }
  return rows;
}
function amortSchedule(calcId, p, annualRate, years){
  const calc = $(calcId); if(!calc) return;
  let box = calc.querySelector('.am-box');
  const rows = amortRows(p, annualRate, years);
  if(!rows){ if(box) box.hidden = true; return; }
  if(!box){
    box = document.createElement('div'); box.className = 'am-box';
    box.innerHTML = '<div class="am-chart" role="img"></div><div class="am-legend"><span class="am-k am-kp"></span><span class="am-lp"></span><span class="am-k am-ki"></span><span class="am-li"></span><span class="am-k am-kb"></span><span class="am-lb"></span></div>'
      + '<details class="am-det"><summary></summary><div class="am-tw"><table class="eng-table am-table"><thead><tr><th></th><th></th><th></th><th></th></tr></thead><tbody></tbody></table></div></details>';
    const res = calc.querySelector(':scope > .result');
    const after = calc.querySelector(':scope > .am-note') || res;
    if(after && after.nextSibling) calc.insertBefore(box, after.nextSibling); else calc.appendChild(box);
  }
  box.hidden = false;
  box.querySelector('.am-lp').textContent = tr('amPrinPaid'); box.querySelector('.am-li').textContent = tr('amIntPaid'); box.querySelector('.am-lb').textContent = tr('amBalance');
  box.querySelector('summary').textContent = tr('amSchedT');
  const th = box.querySelectorAll('thead th'); [tr('amYear'), tr('amPrinPaid'), tr('amIntPaid'), tr('amBalance')].forEach((t, i) => { th[i].textContent = t; });
  box.querySelector('tbody').innerHTML = rows.map(o => '<tr><td>' + o.y + '</td><td>' + money(o.p) + '</td><td>' + money(o.i) + '</td><td>' + money(o.b) + '</td></tr>').join('');
  /* SVG chart, always left-to-right (year 1 on the left) */
  const W = 640, H = 230, L = 8, R = 8, T = 10, B = 24, cw = W - L - R, ch = H - T - B;
  const maxY = Math.max(...rows.map(o => o.p + o.i)) || 1, bw = cw / rows.length;
  let bars = '', pts = [];
  rows.forEach((o, k) => {
    const x = L + k * bw + bw * 0.12, w = Math.max(1, bw * 0.76), hp = o.p / maxY * ch, hi = o.i / maxY * ch;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hp.toFixed(1) + '" fill="#4c60df"/>'
         +  '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp - hi).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hi.toFixed(1) + '" fill="#f2a33a"/>';
    pts.push((L + k * bw + bw / 2).toFixed(1) + ',' + (T + ch - o.b / p * ch).toFixed(1));
  });
  pts.unshift(L.toFixed(1) + ',' + T);
  const step = rows.length > 20 ? 5 : rows.length > 10 ? 2 : 1;
  let ticks = '';
  rows.forEach((o, k) => { if(o.y === 1 || o.y % step === 0) ticks += '<text x="' + (L + k * bw + bw / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + o.y + '</text>'; });
  const chart = box.querySelector('.am-chart');
  chart.setAttribute('aria-label', tr('amChartT'));
  chart.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" dir="ltr"><line x1="' + L + '" y1="' + (T + ch) + '" x2="' + (W - R) + '" y2="' + (T + ch) + '" stroke="#cfd6e6"/>' + bars
    + '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0f7a5a" stroke-width="2.5" vector-effect="non-scaling-stroke"/>'
    + '<g font-size="11" fill="#5a687e">' + ticks + '</g></svg>';
}
function hmCalc(){
  if(!$('hmPrice')) return;
  const price = get('hmPrice'), dp = get('hmDown'), rate = get('hmRate'), yrs = get('hmYears');
  const loan = price * (1 - dp / 100), n = Math.round(yrs * 12), r = rate / 1200;
  const ids = ['hmDownAmt','hmLoan','hmPI','hmTaxM','hmInsM','hmPmiM','hmTotal','hmIntTotal','hmLtv'];
  if(!(price > 0) || dp < 0 || dp >= 100 || !(n > 0) || n > 1200 || r < 0){ ids.forEach(id => setT(id, '—')); amortSchedule('hm', 0, rate, yrs); return; }
  const pi = r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n));
  const tax = price * get('hmTax') / 100 / 12, ins = get('hmIns') / 12, pmi = dp < 20 ? loan * get('hmPmi') / 100 / 12 : 0, hoa = get('hmHoa');
  setT('hmDownAmt', money(price - loan)); setT('hmLoan', money(loan)); setT('hmPI', money(pi));
  setT('hmTaxM', money(tax)); setT('hmInsM', money(ins)); setT('hmPmiM', money(pmi));
  setT('hmTotal', money(pi + tax + ins + pmi + hoa)); setT('hmIntTotal', money(pi * n - loan)); setT('hmLtv', num(100 - dp, 1) + '%');
  amortSchedule('hm', loan, rate, yrs);
}
function mkCpc(){
  if(!$('mkCost')) return;
  const clicks = get('mkClicks');
  setT('mkCpcOut', money(clicks > 0 ? get('mkCost')/clicks : 0));
}
function mkCpm(){
  if(!$('mkCpmCost')) return;
  const imps = get('mkImpressions');
  setT('mkCpmOut', money(imps > 0 ? get('mkCpmCost')/imps*1000 : 0));
}
function crProfit(){
  if(!$('crBuy')) return;
  const qty = get('crQty');
  const buy = get('crBuy'), sell = get('crSell');
  const profit = (sell - buy) * qty;
  setT('crProfitOut', money(profit));
  setT('crRoi', num(buy > 0 ? (sell-buy)/buy*100 : 0,1) + '%');
}
function crDca(){
  if(!$('crInitial')) return;
  const r = get('crRate')/100/12, n = get('crYears')*12, p = get('crInitial'), c = get('crMonthly');
  let fv;
  if(r === 0){ fv = p + c*n; }
  else { fv = p*Math.pow(1+r,n) + c*(Math.pow(1+r,n)-1)/r*(1+r); }
  setT('crFuture', money(fv));
  setT('crInvested', money(p + c*n));
  setT('crGain', money(fv - (p + c*n)));
}
function crMining(){
  if(!$('crHash')) return;
  const hashTH = get('crHash'), netEH = get('crNetHash'), reward = get('crReward');
  const share = netEH > 0 ? hashTH / (netEH * 1e6) : 0;        // 1 EH/s = 1,000,000 TH/s
  if(!(get('crPrice') > 0)){ ['crMiningDaily','crMiningMonthly','crMiningNet'].forEach(id => setT(id, '—')); return; }
  const perDay = share * 144 * reward * get('crPrice');         // ~144 blocks per day
  const kwhDay = get('crPower') * 24 / 1000;
  const costDay = kwhDay * get('crCost');
  const net = perDay - costDay;
  setT('crMiningDaily', money(perDay));
  setT('crMiningMonthly', money(perDay*30));
  setT('crMiningNet', money(net));
}
function siInterest(){
  if(!$('siPrincipal')) return;
  const p = get('siPrincipal'), r = get('siRate'), t = get('siTime');
  const i = p * r / 100 * t;
  setT('siInterest', money(i));
  setT('siTotal', money(p + i));
}
function dtiCalc(){
  if(!$('dtiIncome')) return;
  const income = get('dtiIncome');
  const debts = get('dtiDebts');
  const pct = income > 0 ? debts / income * 100 : 0;
  setT('dtiPct', num(pct,1) + '%');
  const status = pct < 20 ? 'dtiGood' : pct < 36 ? 'dtiOk' : pct < 43 ? 'dtiWarn' : 'dtiBad';
  setT('dtiStatus', tr(status));
}
function annReturn(){
  if(!$('arInit')) return;
  const init = get('arInit'), final = get('arFinal'), yrs = get('arYears');
  if(init <= 0 || yrs <= 0) return;
  const cagr = (Math.pow(final / init, 1 / yrs) - 1) * 100;
  setT('arCagr', num(cagr,2) + '%');
  setT('arAbs', money(final - init));
}
function retireCalc(){
  if(!$('rtAge')) return;
  const cur = get('rtAge'), target = get('rtTarget'), monthly = get('rtMonthly'), rate = get('rtRate');
  const years = target - cur;
  if(years <= 0 || monthly <= 0) return;
  const mr = rate / 100 / 12;
  const fv = mr === 0 ? monthly * years * 12 : monthly * ((Math.pow(1 + mr, years * 12) - 1) / mr);
  setT('retYears', years);
  setT('retFV', money(fv));
  setT('retContrib', money(monthly * years * 12));
  setT('retGain', money(fv - monthly * years * 12));
}
function inflationCalc(){
  if(!$('ifAmount')) return;
  const amt = get('ifAmount'), rate = get('ifRate'), yrs = get('ifYears');
  const future = amt * Math.pow(1 + rate/100, yrs);
  const loss = future - amt;
  setT('ifFuture', money(future));
  setT('ifLoss', money(loss));
}
function salaryCompare(){
  if(!$('scSal1')) return;
  const s1 = get('scSal1'), s2 = get('scSal2');
  const diff = s2 - s1;
  setT('scDiff', money(Math.abs(diff)));
  setT('scBetter', tr(diff >= 0 ? 'scWin2' : 'scWin1'));
}
function invGrowth(){
  if(!$('igPrincipal')) return;
  const p = get('igPrincipal'), m = get('igMonthly'), rate = get('igRate'), yrs = get('igYears');
  const mr = rate/100/12, n = yrs*12;
  const fv = mr === 0 ? p + m * n : p * Math.pow(1+mr, n) + m * ((Math.pow(1+mr, n) - 1)/mr);
  const contrib = p + m * n;
  setT('igFV', money(fv));
  setT('igContrib', money(contrib));
  setT('igGain', money(fv - contrib));
}
function unitPriceCalc(){
  if(!$('upPrice1')) return;
  const p1=get('upPrice1'),w1=get('upWeight1'),p2=get('upPrice2'),w2=get('upWeight2');
  const u1 = w1>0 ? p1/w1 : 0;
  const u2 = w2>0 ? p2/w2 : 0;
  setT('upUnit1', money(u1));
  setT('upUnit2', money(u2));
  setT('upBetter', tr(Math.abs(u1 - u2) < 1e-9 ? 'upTie' : (u1 < u2 ? 'upWin1' : 'upWin2')));
}
function discountCalc(){
  if(!$('dcPrice')) return;
  const price=get('dcPrice'), pct=get('dcPct');
  const disc = price * pct / 100;
  setT('dcAmount', money(disc));
  setT('dcFinal', money(price - disc));
}
function floorCalc(){
  if(!$('flLength')) return;
  const l=get('flLength'), w=get('flWidth'), price=get('flPrice');
  const area = l * w;
  const cost = area * price;
  setT('flArea', num(area,2) + ' m²');
  setT('flCost', money(cost));
}
function carLoan(){
  if(!$('clPrice')) return;
  const price=get('clPrice'), down=get('clDown'), apr=get('clApr')/100/12, term=get('clTerm')||1;
  const principal=Math.max(0, price-down);
  const r=apr, n=term;
  let payment;
  if(r<=0){ payment=principal/n; }
  else { payment=principal*r/(1-Math.pow(1+r,-n)); }
  const totalPaid=payment*n;
  setT('clPayment', money(payment));
  setT('clInterest', money(totalPaid-principal));
  setT('clTotal', money(totalPaid));
}
function ccPayoff(){
  if(!$('ccBalance')) return;
  const bal=get('ccBalance'), apr=get('ccApr')/100/12, pay=get('ccPayment');
  if(pay<=0 || apr<=0 || apr>=1){ setT('ccMonths','—'); setT('ccInterest','—'); return; }
  if(pay <= apr*bal){ setT('ccMonths', tr('ccNever')); setT('ccInterest','—'); return; }
  const months = -Math.log(1 - (apr*bal)/pay) / Math.log(1+apr);
  const totalInterest = pay*months - bal;
  setT('ccMonths', num(months,1) + ' ' + tr('unitMonths'));
  setT('ccInterest', money(totalInterest));
}
function leasePay(){
  if(!$('lpCapCost')) return;
  const cap=get('lpCapCost'), res=get('lpResidual'), term=get('lpTerm')||1, mf=get('lpMoneyFactor');
  const depreciation=(cap-res)/term;
  const financeFee=(cap+res)*mf;
  const monthly=depreciation+financeFee;
  setT('lpPayment', money(monthly));
  setT('lpDepreciation', money(depreciation*term));
  setT('lpFinance', money(financeFee*term));
  setT('lpTotal', money(monthly*term));
}
function fvAnnuity(){
  if(!$('faPayment')) return;
  const p=get('faPayment'), r=get('faRate')/100, n=get('faPeriods')||0;
  let fv;
  if(r<=0){ fv=p*n; }
  else { fv=p*(Math.pow(1+r,n)-1)/r; }
  setT('faFuture', money(fv));
  setT('faContrib', money(p*n));
  setT('faInterest', money(fv-p*n));
}
function rule72(){
  if(!$('r72Rate')) return;
  const rate=get('r72Rate'), principal=get('r72Principal');
  const years=rate>0 ? 72/rate : 0;
  const doubled=principal*2;
  const actual=principal*Math.pow(1+rate/100, years);
  setT('r72Years', num(years,1));
  setT('r72Doubled', money(doubled));
  setT('r72Actual', money(actual));
}
function solarCalc(){
  if(!$('soSize')) return;
  const size=get('soSize'), cost=get('soCost'), price=get('soPrice'), usage=get('soUsage');
  const annualGen=size*1300;
  const offset=Math.min(annualGen, usage);
  const savings=offset*price;
  const payback = savings>0 ? cost/savings : 0;
  const total25=savings*25;
  setT('soSavings', money(savings) + tr('perYear'));
  setT('soPayback', savings > 0 ? num(payback,1) + ' ' + tr('years') : tr('never'));
  setT('soTotal', money(total25));
}
function mpgCalc(){
  if(!$('mgDistance')) return;
  const dist=get('mgDistance'), fuel=get('mgFuel')||1, price=get('mgPrice'), unit=($('mgUnit')?$('mgUnit').value:'us');
  const mpg = fuel>0 ? dist/fuel : 0;
  const lPer100 = mpg>0 ? 235.215/mpg : 0;
  const costPerMile = mpg>0 ? price/mpg : 0;
  setT('mgMpg', num(mpg,1));
  setT('mgL100', num(lPer100,1));
  setT('mgCost', money(costPerMile));
}
function amCalc(){
  if(!$('amPrincipal')) return;
  const p=get('amPrincipal'), r=get('amRate')/100/12, n=Math.round(get('amTerm')*12);
  if(p<=0||n<=0){ setT('amPayment','—'); setT('amInterest','—'); setT('amTotal','—'); amortSchedule('am', 0, 0, 0); return; }
  if(r<=0){
    setT('amPayment', money(p/n));
    setT('amInterest', money(0));
    setT('amTotal', money(p));
    amortSchedule('am', p, 0, get('amTerm'));
    return;
  }
  const pay = p*r/(1-Math.pow(1+r,-n));
  const total = pay*n;
  setT('amPayment', money(pay));
  setT('amInterest', money(total-p));
  setT('amTotal', money(total));
  amortSchedule('am', p, get('amRate'), get('amTerm'));
}
function debtPayCalc(){
  if(!$('dpBalance')) return;
  const bal=get('dpBalance'), rate=get('dpRate')/100/12, pay=get('dpPayment');
  if(rate<=0){ setT('dpMonths','—'); setT('dpInterest',money(0)); return; }
  let b=bal, m=0, interest=0;
  while(b>0 && m<600){ const i=b*rate; interest+=i; b=b+i-pay; if(b<0)b=0; m++; }
  setT('dpMonths', m>=600?'600+':m);
  setT('dpInterest', money(interest));
}
function slCalc(){
  if(!$('slPrincipal')) return;
  const p=get('slPrincipal'), r=get('slRate')/100/12, n=Math.round(get('slTerm')*12);
  if(p<=0||n<=0){ setT('slPayment','—'); setT('slTotal','—'); setT('slInterest','—'); return; }
  const pay = r<=0 ? p/n : p*r/(1-Math.pow(1+r,-n));
  setT('slPayment', money(pay));
  setT('slTotal', money(pay*n));
  setT('slInterest', money(pay*n-p));
}
function sinCalc(){
  if(!$('siPrincipal')) return;
  const p=get('siPrincipal'), r=get('siRate')/100, t=get('siTime');
  const i=p*r*t;
  setT('siInterest', money(i));
  setT('siTotal', money(p+i));
}
function affCalc(){
  if(!$('affIncome')) return;
  const inc=get('affIncome'), exp=get('affExpenses'), rate=get('affRate')/100/12, yrs=get('affTerm');
  const n=yrs*12, r=rate;
  const monthly = Math.max(0, inc-exp);
  const loan = r<=0 ? monthly*n : monthly*(1-Math.pow(1+r,-n))/r;
  setT('affPayment', money(monthly));
  setT('affLoan', money(loan));
}
function ppCalc(){
  if(!$('ppInvest')) return;
  const invest=get('ppInvest'), cash=get('ppCashflow');
  if(cash<=0){ setT('ppYears','—'); return; }
  setT('ppYears', num(invest/cash,1));
}
function pvCalc(){
  if(!$('pvFuture')) return;
  const fv=get('pvFuture'), r=get('pvRate')/100, n=get('pvPeriods');
  setT('pvValue', money(fv/Math.pow(1+r,n)));
}
function fvCalc(){
  if(!$('fvPrincipal')) return;
  const p=get('fvPrincipal'), r=get('fvRate')/100, n=get('fvPeriods');
  setT('fvValue', money(p*Math.pow(1+r,n)));
}
function irrCalc(){
  if(!$('irrCashflows')) return;
  const raw=$('irrCashflows').value, cf=[];
  raw.split(/[,\s]+/).forEach(x=>{const v=parseFloat(x); if(!isNaN(v))cf.push(v);});
  if(cf.length<2){ setT('irrResult','—'); return; }
  const npv=(rate)=>cf.reduce((acc,c,i)=>acc+c/Math.pow(1+rate,i),0);
  let lo=-0.9, hi=10, guess=0.1;
  for(let k=0;k<60;k++){
    guess=(lo+hi)/2;
    if(npv(guess)>0) lo=guess; else hi=guess;
  }
  setT('irrResult', num(guess*100,2)+'%');
}
function aprCalc(){
  if(!$('aprInterest')) return;
  const i=get('aprInterest'), bal=get('aprBalance'), n=get('aprTerm');
  if(bal<=0||n<=0||i<=0){ setT('aprResult','—'); return; }
  const N = n*12;
  const apr = 2*12*i/(bal*(N+1))*100;
  setT('aprResult', num(apr,2)+'%');
}
function depCalc(){
  if(!$('depCost')) return;
  const cost=get('depCost'), sal=get('depSalvage'), life=get('depLife');
  if(life<=0){ setT('depYearly','—'); return; }
  const per=(cost-sal)/life;
  setT('depYearly', money(per));
  setT('depBook', money(cost-per));
}
function commCalc(){
  if(!$('commSale')) return;
  const sale=get('commSale'), rate=get('commRate')/100;
  setT('commAmount', money(sale*rate));
  setT('commNet', money(sale-sale*rate));
}
function tipCalc(){
  if(!$('tipBill')) return;
  const bill=get('tipBill'), pct=get('tipPct'), people=get('tipPeople')||1;
  const tip=bill*pct/100;
  const total=bill+tip;
  setT('tipAmount', money(tip));
  setT('tipTotal', money(total));
  setT('tipPer', money(total/people));
}
function tcardCalc(){
  if(!$('tcHours')) return;
  const hrs=get('tcHours'), ot=get('tcOt')||0, rate=get('tcRate');
  const reg=hrs*rate, otpay=ot*rate*1.5;
  setT('tcReg', money(reg));
  setT('tcOtp', money(otpay));
  setT('tcTotal', money(reg+otpay));
}
function fmtUnit(n, key){
  const f = String(tr(key)).split('|');
  if(f.length === 4){ if(n === 2) return f[1]; return n + ' ' + (n >= 3 && n <= 10 ? f[2] : n >= 11 ? f[3] : f[0]); }
  if(f.length === 3){ const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]); }  /* ru: 1 / 2-4 / 5+ */
  if(f.length === 2) return n + ' ' + ((n === 1 || (n === 0 && pageLangCode() === 'fr')) ? f[0] : f[1]);
  return n + ' ' + f[0];
}
function fmtYMD(r){ return fmtUnit(r.y, 'eosY') + ' · ' + fmtUnit(r.m, 'eosM') + ' · ' + fmtUnit(r.d, 'eosD'); }
function pctFmt(n, d){ return num(n, d === undefined ? 2 : d) + '%'; }
const VAT_CUR_REGION = {SAR:'SA',EGP:'EG',AED:'AE',OMR:'OM',BHD:'BH',JOD:'JO',MAD:'MA',TND:'TN',DZD:'DZ',TRY:'TR',GBP:'GB',CHF:'CH',
  MXN:'MX',ARS:'AR',COP:'CO',CLP:'CL',PEN:'PE',CAD:'CA',KZT:'KZ',UAH:'UA',JPY:'JP',KRW:'KR',AUD:'AU',NZD:'NZ'};
const VAT_REGION_ALIAS = {ar:{SA:'السعودية', AE:'الإمارات'}};
function vatPresetByCurrency(){
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(!preset || !rateEl || preset.dataset.user) return;
  if(/[#&\/](vtPreset|vtRate)=/.test(location.hash)) { preset.dataset.user = '1'; return; }
  const cur = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  const cc = VAT_CUR_REGION[cur], lang = pageLangCode();
  let idx = 0;
  if(cc){
    const names = [];
    try { names.push(new Intl.DisplayNames([lang], {type:'region'}).of(cc)); } catch (_) {}
    if(VAT_REGION_ALIAS[lang] && VAT_REGION_ALIAS[lang][cc]) names.push(VAT_REGION_ALIAS[lang][cc]);
    const opts = [...preset.options];
    const i = opts.findIndex(o => o.value !== 'custom' && names.some(n => n && o.textContent.normalize('NFC').indexOf(n.normalize('NFC')) !== -1));
    if(i >= 0) idx = i;
  }
  if(preset.selectedIndex !== idx){
    preset.selectedIndex = idx; rateEl.value = preset.value; preset.dataset.last = preset.value;
  }
}
document.addEventListener('change', e => {
  const t = e.target;
  if(!t || !t.id) return;
  if((t.id === 'vtPreset' || t.id === 'vtRate') && $('vtPreset')) $('vtPreset').dataset.user = '1';
  if(t.id === 'curSel' && $('vtPreset') && !$('vtPreset').dataset.user){ vatPresetByCurrency(); vatCalc(); }
});
function vatCalc(){
  if(!$('vtAmount')) return;
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(preset && !preset.dataset.auto){ preset.dataset.auto = '1'; vatPresetByCurrency(); }
  if(preset && preset.value !== preset.dataset.last){
    if(preset.value !== 'custom') rateEl.value = preset.value;
    preset.dataset.last = preset.value;
  } else if(preset && preset.value !== 'custom' && parseFloat(preset.value) !== parseFloat(rateEl.value)){
    preset.value = 'custom'; preset.dataset.last = 'custom';
  }
  const amt = get('vtAmount'), rate = get('vtRate');
  vtInvCalc();
  if(!(amt >= 0) || !(rate >= 0) || rate > 100){ ['vtNet','vtTax','vtGross'].forEach(id => setT(id, '—')); return; }
  let net, tax, gross;
  if($('vtMode').value === 'remove'){ gross = amt; net = amt / (1 + rate / 100); tax = gross - net; }
  else { net = amt; tax = amt * rate / 100; gross = net + tax; }
  setT('vtNet', money(net)); setT('vtTax', money(tax)); setT('vtGross', money(gross));
}
function vtInvCalc(){
  const box = $('vtInv'); if(!box) return;
  const rate = get('vtRate'), inc = $('vtInvMode') && $('vtInvMode').value === 'in';
  let sum = 0, n = 0, bad = false;
  box.querySelectorAll('.vt-line').forEach(r => {
    const q = parseFloat(r.querySelector('.vtQ').value), p = parseFloat(r.querySelector('.vtP').value);
    if(isNaN(q) && isNaN(p)) return;
    if(!(q >= 0) || !(p >= 0)){ bad = true; return; }
    sum += q * p; n++;
  });
  if(bad || !(rate >= 0) || rate > 100){ ['vtInvNet','vtInvTax','vtInvGross'].forEach(id => setT(id, '—')); return; }
  const net = inc ? sum / (1 + rate / 100) : sum, gross = inc ? sum : sum * (1 + rate / 100);
  setT('vtInvNet', money(net)); setT('vtInvTax', money(gross - net)); setT('vtInvGross', money(gross));
}
document.addEventListener('change', e => {
  const t = e.target; if(!t || !t.id || !$('zkNisab')) return;
  if(t.id === 'zkNisab' && e.isTrusted) $('zkNisab').dataset.user = '1';
  if(t.id === 'curSel'){ zakatNisabPreset(); zakatCalc(); }
});
function ymdDiff(a, b){
  let y = b.getUTCFullYear() - a.getUTCFullYear(), m = b.getUTCMonth() - a.getUTCMonth(), d = b.getUTCDate() - a.getUTCDate();
  if(d < 0){ m -= 1; d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate(); }
  if(m < 0){ y -= 1; m += 12; }
  return {y, m, d};
}
function parseDateInput(id){
  const v = $(id) && $(id).value; if(!v) return null;
  const p = v.split('-').map(Number); if(p.length !== 3 || p.some(isNaN)) return null;
  return new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
}
function eosCalc(){
  if(!$('eosWage')) return;
  const wage = get('eosWage'), a = parseDateInput('eosStart'), b0 = parseDateInput('eosEnd');
  const unpaid = Math.max(0, Math.round(get('eosUnpaid')));
  const b = b0 ? new Date(b0.getTime() - unpaid * 864e5) : null;   /* unpaid leave beyond 20 days suspends the contract (art. 116) */
  const ids = ['eosLen','eosYears','eosFull','eosPct','eosDue'];
  if(!a || !b || isNaN(b.getTime()) || b <= a || !(wage > 0)){ ids.forEach(id => setT(id, '—')); setT('eosNote', ''); return; }
  const r = ymdDiff(a, b);
  const years = r.y + r.m / 12 + r.d / 365;
  const full = Math.min(years, 5) * wage / 2 + Math.max(years - 5, 0) * wage;
  let share = 1, note = 'eosNoteFull';
  if($('eosReason').value === 'art80'){ share = 0; note = 'eosNoteA80'; }
  else if($('eosReason').value === 'resign'){
    if(years < 2){ share = 0; note = 'eosNoteR0'; }
    else if(years <= 5){ share = 1 / 3; note = 'eosNoteR1'; }
    else if(years < 10){ share = 2 / 3; note = 'eosNoteR2'; }
    else { share = 1; note = 'eosNoteR3'; }
  }
  setT('eosLen', fmtYMD(r));
  setT('eosYears', num(years, 3));
  setT('eosFull', money(full));
  setT('eosPct', pctFmt(share * 100, share === 1 || share === 0 ? 0 : 2));
  setT('eosDue', money(full * share));
  setT('eosNote', tr(note) + (unpaid > 0 && $('eosUnpaid') ? ' ' + tr('eosNoteUnpaid').replace('{n}', unpaid) : ''));
}
function fromHijri(y, m, d){
  if(!HJ_PARTS || !(y >= 1343 && y <= 1500) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 30)) return null;
  const DAY = 864e5, EPOCH = Date.UTC(622, 6, 19, 12);
  let t = EPOCH + Math.round((y - 1) * 354.36667 + (m - 1) * 29.5306 + (d - 1)) * DAY;
  for(let i = 0; i < 60; i++){
    const h = toHijri(new Date(t)); if(!h) return null;
    const diff = (y - h.y) * 354 + (m - h.m) * 29.5 + (d - h.d);
    if(h.y === y && h.m === m && h.d === d) return new Date(t);
    if(Math.abs(diff) < 1){
      // day d does not exist in this month (29-day month) -> invalid
      for(const k of [-1, 1]){
        const nb = toHijri(new Date(t + k * DAY));
        if(nb && nb.y === y && nb.m === m && nb.d === d) return new Date(t + k * DAY);
      }
      return null;
    }
    t += Math.round(diff) * DAY;
  }
  return null;
}
function hijriMonthLength(y, m){
  const a = fromHijri(y, m, 1); if(!a) return 30;
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  const b = fromHijri(ny, nm, 1); return b ? Math.round((b - a) / 864e5) : 30;
}
function zkHawlCalc(){
  const inp = $('zkHawlStart'); if(!inp) return;
  const ids = ['zkHawlH', 'zkHawlEnd', 'zkHawlLeft'], none = () => ids.forEach(i => setT(i, '—'));
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inp.value || ''); if(!m) return none();
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)), h = toHijri(d); if(!h) return none();
  const end = fromHijri(h.y + 1, h.m, Math.min(h.d, hijriMonthLength(h.y + 1, h.m))); if(!end) return none();
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12), left = Math.round((end - today) / 864e5);
  const l = pageLangCode(), hf = x => { try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'long', day:'numeric'}).format(x); } catch(_) { return fmtHijri(x); } };
  /* Arabic number agreement: 1 يوم واحد, 2 يومان, 3-10 أيام, 11+ يومًا */
  const days = n => l !== 'ar' ? String(n) : n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? n + ' أيام' : n + ' يومًا';
  setT('zkHawlH', hf(d)); setT('zkHawlEnd', fmtGreg(end) + ' — ' + hf(end));
  setT('zkHawlLeft', left > 0 ? tr('zkHawlN').replace('{n}', days(left)) : left === 0 ? tr('zkHawlToday') : tr('zkHawlDone').replace('{n}', days(-left)));
}
function fmtHijri(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { const h = toHijri(date); return h ? h.d + '/' + h.m + '/' + h.y : '—'; }
}
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function hijriCalc(){
  if(!$('hjGDate')) return;
  if(!$('hjGDate').value){ const t = todayUTC(); $('hjGDate').value = t.toISOString().slice(0, 10); }
  if(!HJ_PARTS){ ['hjGOut','hjHOut','hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, tr('hjNoSupport'))); return; }
  const g = parseDateInput('hjGDate');
  const gh = g && toHijri(g);
  setT('hjGOut', gh ? fmtHijri(g) : '—');
  setT('hjGNum', gh ? gh.d + '/' + gh.m + '/' + gh.y : '—');
  const hd = fromHijri(Math.round(get('hjHYear')), parseInt($('hjHMonth').value, 10), Math.round(get('hjHDay')));
  setT('hjHOut', hd ? fmtGreg(hd) : tr('hjInvalid'));
  setT('hjHNum', hd ? hd.toISOString().slice(0, 10) : '—');
  // age
  const b = parseDateInput('hjBirth'), today = todayUTC();
  if(!b || b > today){ ['hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, '—')); return; }
  const bh = toHijri(b), th = toHijri(today);
  if(!bh || !th){ ['hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, '—')); return; }
  let y = th.y - bh.y, m = th.m - bh.m, d = th.d - bh.d;
  if(d < 0){ m -= 1; const pm = th.m === 1 ? 12 : th.m - 1, py = th.m === 1 ? th.y - 1 : th.y; d += hijriMonthLength(py, pm); }
  if(m < 0){ y -= 1; m += 12; }
  const gr = ymdDiff(b, today);
  setT('hjAgeH', fmtYMD({y, m, d}));
  setT('hjAgeG', fmtYMD(gr));
  setT('hjBirthH', fmtHijri(b));
}
function spUnitFields(selId){
  const sel = $(selId); if(!sel) return 'metric';
  document.querySelectorAll('[data-unit^="' + selId + ':"]').forEach(el => { el.hidden = el.dataset.unit.split(':')[1].split('|').indexOf(sel.value) < 0; });
  return sel.value;
}
function spBody(p){
  const u = spUnitFields(p + 'Unit');
  if(u === 'imperial') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Lb') * 0.45359237 };
  if(u === 'ftkg') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Kg') };
  return { u, cm: get(p + 'Cm'), kg: get(p + 'Kg') };
}
function calPageCalc(){
  if(!$('clAge')) return;
  const b = spBody('cl'), age = get('clAge'), male = $('clSex').value === 'm', act = parseFloat($('clAct').value) || 1.2;
  const ids = ['clBmr','clKeep','clMild','clLose','clGain','clMac'];
  const note = $('clNote');
  if(!(b.cm > 50 && b.cm < 260 && b.kg > 20 && b.kg < 400 && age >= 15 && age <= 100)){ ids.forEach(id => setT(id, '—')); if(note) note.hidden = true; return; }
  const bmr = 10 * b.kg + 6.25 * b.cm - 5 * age + (male ? 5 : -161);
  const keep = bmr * act, floor = male ? 1500 : 1200;
  const k = v => Math.round(v).toLocaleString(curLocale()) + ' kcal';
  setT('clBmr', k(bmr)); setT('clKeep', k(keep)); setT('clMild', k(keep - 250)); setT('clLose', k(keep - 500)); setT('clGain', k(keep + 300));
  /* protein / fat / carbs for maintenance, 25/30/45 % of kcal (inside the adult AMDR), Atwater 4/9/4 kcal per g */
  if($('clMac')){ const r = v => Math.round(v).toLocaleString(curLocale()); setT('clMac', r(keep * 0.25 / 4) + ' / ' + r(keep * 0.30 / 9) + ' / ' + r(keep * 0.45 / 4) + ' ' + tr('unitG')); }
  if(note) note.hidden = keep - 500 >= floor;
}
function pctPageCalc(){
  if(!$('pq1r')) return;
  const n = (v, d) => isFinite(v) ? num(v, d === undefined ? 2 : d).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') : '—';
  const a1 = get('pq1a'), b1 = get('pq1b'); setT('pq1r', n(a1 * b1 / 100, 4));
  const a2 = get('pq2a'), b2 = get('pq2b'); setT('pq2r', b2 ? n(a2 / b2 * 100, 4) + '%' : '—');
  const a3 = get('pq3a'), b3 = get('pq3b');
  if(a3){ const ch = (b3 - a3) / Math.abs(a3) * 100; setT('pq3r', (ch > 0 ? '+' : ch < 0 ? '−' : '') + n(Math.abs(ch), 4) + '%'); setT('pq3d', (b3 - a3 > 0 ? '+' : b3 - a3 < 0 ? '−' : '') + n(Math.abs(b3 - a3), 4)); }
  else { setT('pq3r', '—'); setT('pq3d', '—'); }
  const a4 = get('pq4a'), b4 = get('pq4b'); setT('pq4up', n(a4 * (1 + b4 / 100), 4)); setT('pq4dn', n(a4 * (1 - b4 / 100), 4));
  const a5 = get('pq5a'), b5 = get('pq5b'); setT('pq5r', b5 ? n(a5 / b5 * 100, 4) : '—');

  /* successive changes (17 Dec 2026): blank steps count as 0 %; a step below -100 % is rejected */
  if($('pq6r')){
    const st = ['pq6b', 'pq6c', 'pq6d'].map(id => $(id) && $(id).value !== '' ? get(id) : 0), a6 = get('pq6a');
    if(st.some(p => !isFinite(p) || p < -100) || !isFinite(a6)){ setT('pq6r', '—'); setT('pq6t', '—'); }
    else {
      const f = st.reduce((m, p) => m * (1 + p / 100), 1), ch = (f - 1) * 100, chr = Math.round(ch * 1e8) / 1e8;
      setT('pq6r', n(a6 * f, 4));
      const pt = (chr > 0 ? '+' : chr < 0 ? '−' : '') + n(Math.abs(chr), 4) + '%';
      setT('pq6t', pageLangCode() === 'ar' ? '\u2066' + pt + '\u2069' : pt);
    }
  }
}
function cnYear(date){
  if(!CN_YEAR) return null;
  const p = CN_YEAR.formatToParts(date).find(x => x.type === 'relatedYear');
  return p ? parseInt(p.value, 10) : null;
}
function agHijriDiff(a, b){
  const ah = toHijri(a), bh = toHijri(b); if(!ah || !bh) return null;
  let y = bh.y - ah.y, m = bh.m - ah.m, d = bh.d - ah.d;
  if(d < 0){ m -= 1; const pm = bh.m === 1 ? 12 : bh.m - 1, py = bh.m === 1 ? bh.y - 1 : bh.y; d += hijriMonthLength(py, pm); }
  if(m < 0){ y -= 1; m += 12; }
  return {y, m, d};
}
function agIso(dt){ return dt.toISOString().slice(0, 10); }
function agePageCalc(){
  if(!$('agBirth')) return;
  const to = $('agTo');
  if(to && !to.value) to.value = agIso(todayUTC());
  const ids = ['agYmd','agMonths','agWeeks','agDays','agHours','agNext','agWeekday','agHijri','agHAge','agXu'];
  const cal = $('agCal') ? spUnitFields('agCal') : 'g';
  if(cal === 'h' && $('agHy')){
    const hd = fromHijri(Math.round(get('agHy')), parseInt($('agHm').value, 10), Math.round(get('agHd')));
    if(!hd){ ids.forEach(id => setT(id, '—')); setT('agYmd', tr('agHBad')); return; }
    $('agBirth').value = agIso(hd);
  } else if($('agHy') && HJ_PARTS){
    /* keep the Hijri fields on the same date, so switching calendars never loses the entry */
    const a0 = parseDateInput('agBirth'), h = a0 && toHijri(a0);
    if(h && h.y >= 1343 && h.y <= 1500){ $('agHy').value = h.y; $('agHm').value = h.m; $('agHd').value = h.d; }
  }
  const a = parseDateInput('agBirth'), b = parseDateInput('agTo');
  if(!a || !b || b < a){ ids.forEach(id => setT(id, '—')); agSecond(a); return; }
  const r = ymdDiff(a, b), days = Math.round((b - a) / 864e5);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale();
  setT('agYmd', fmtYMD(r));
  setT('agMonths', (r.y * 12 + r.m).toLocaleString(curLocale()));
  setT('agWeeks', fmtUnit(Math.floor(days / 7), 'agW') + ' · ' + fmtUnit(days % 7, 'eosD'));
  setT('agDays', days.toLocaleString(curLocale()));
  setT('agHours', (days * 24).toLocaleString(curLocale()));
  let nx = new Date(Date.UTC(b.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate(), 12));
  if(nx.getUTCMonth() !== a.getUTCMonth()) nx = new Date(Date.UTC(b.getUTCFullYear(), 2, 1, 12));      /* 29 Feb -> 1 Mar */
  if(nx < b) { nx = new Date(Date.UTC(b.getUTCFullYear() + 1, a.getUTCMonth(), a.getUTCDate(), 12)); if(nx.getUTCMonth() !== a.getUTCMonth()) nx = new Date(Date.UTC(b.getUTCFullYear() + 1, 2, 1, 12)); }
  const left = Math.round((nx - b) / 864e5);
  setT('agNext', left === 0 ? tr('agToday') : fmtUnit(left, 'eosD') + ' · ' + nx.toLocaleDateString(loc, {timeZone:'UTC', day:'numeric', month:'long', year:'numeric'}));
  setT('agWeekday', a.toLocaleDateString(loc, {timeZone:'UTC', weekday:'long'}));
  if($('agHijri')){
    const hr = HJ_PARTS ? agHijriDiff(a, b) : null;
    setT('agHijri', HJ_PARTS && toHijri(a) ? fmtHijri(a) : '—');
    setT('agHAge', hr ? fmtYMD(hr) : '—');
  }
  if($('agXu')){ const ca = cnYear(a), cb = cnYear(b); setT('agXu', ca && cb ? tr('agXuN').replace('{n}', cb - ca + 1) : '—'); }
  agSecond(a);
}
function agSecond(a){
  if(!$('agBirth2') || !$('agDiff')) return;
  const c = parseDateInput('agBirth2'), row = $('agDiff').closest('.rrow');
  if(row) row.hidden = !c;
  if(!c || !a){ setT('agDiff', '—'); return; }
  const x = a <= c ? a : c, y = a <= c ? c : a, dd = Math.round((y - x) / 864e5);
  setT('agDiff', dd === 0 ? tr('agSame') : fmtYMD(ymdDiff(x, y)) + ' (' + fmtUnit(dd, 'eosD') + ') — ' + tr(a < c ? 'agOlder1' : 'agOlder2'));
}
const AC = { items: [], entry: '', mem: 0, rate: 15, dec: 2, key: 'calcrely-ac-v1' };
function acRound(x){ return Math.round(x * 1e10) / 1e10; }
function acApply(op, a, b){ return acRound(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? (b === 0 ? NaN : a / b) : b); }
function acFmt(n){
  if(!isFinite(n)) return tr('acErr');
  const loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
  const d = AC.dec;
  if(d < 0) return n.toLocaleString(loc, {maximumFractionDigits: 10});
  return n.toLocaleString(loc, {minimumFractionDigits: d, maximumFractionDigits: d});
}
function acReplay(){
  let acc = null, pend = null, last = null, gt = 0; const rows = [];
  AC.items.forEach((it, i) => {
    const v = it.v;
    if(it.op === 'AC'){ acc = null; pend = null; rows.push({k: 'sep', i}); return; }
    if(it.op === 'T+' || it.op === 'T-'){
      const r = it.r, tax = it.op === 'T+' ? acRound(v * r / 100) : acRound(v - v / (1 + r / 100)), res = it.op === 'T+' ? acRound(v + tax) : acRound(v - tax);
      rows.push({k: 'num', i, v, sym: it.op === 'T+' ? tr('acNet') : tr('acGross')});
      rows.push({k: 'info', v: tax, sym: tr('acTax') + ' ' + r + '%'});
      rows.push({k: 'res', v: res, sym: it.op === 'T+' ? tr('acGross') : tr('acNet')});
      last = res; acc = null; pend = null; return;
    }
    if(it.op === '=' || it.op === '%'){
      let res;
      if(it.op === '=') res = acc === null ? v : acApply(pend, acc, v);
      else res = acc === null ? acRound(v / 100) : pend === '*' ? acRound(acc * v / 100) : pend === '/' ? acRound(acc / v * 100) : pend === '-' ? acRound(acc - acc * v / 100) : acRound(acc + acc * v / 100);
      const ps = pend ? {'+': '+', '-': '−', '*': '×', '/': '÷'}[pend] : '';
      rows.push({k: 'num', i, v, sym: it.op === '%' ? (ps + ' %').trim() : ps});
      rows.push({k: 'res', v: res, sym: '='});
      if(isFinite(res)) gt = acRound(gt + res);
      last = res; acc = null; pend = null; return;
    }
    rows.push({k: 'num', i, v, sym: acc === null ? '' : {'+': '+', '-': '−', '*': '×', '/': '÷'}[pend]});   /* sign = the operation applied to this number */
    acc = acc === null ? v : acApply(pend, acc, v); pend = it.op;
  });
  return {rows, acc, pend, last, gt};
}
function acSave(){ try { localStorage.setItem(AC.key, JSON.stringify({items: AC.items, mem: AC.mem, rate: AC.rate, dec: AC.dec})); } catch(_) {} }
function acLoad(){
  try { const d = JSON.parse(localStorage.getItem(AC.key) || 'null'); if(d){ AC.items = Array.isArray(d.items) ? d.items : []; AC.mem = +d.mem || 0; if(d.rate !== undefined) AC.rate = +d.rate; if(d.dec !== undefined) AC.dec = +d.dec; } } catch(_) {}
}
function acEsc(s){ return String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]); }
function acRender(){
  const st = acReplay();
  let disp = st.acc !== null ? acFmt(st.acc) : st.last !== null ? acFmt(st.last) : acFmt(0);
  if(AC.entry === '-') disp = '-';
  else if(AC.entry !== ''){   /* keep what the user typed (trailing dot / zeros) visible */
    const [ip, fp] = AC.entry.replace('-', '').split('.');
    const loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
    const sep = (1.5).toLocaleString(loc).charAt(1);
    disp = (AC.entry.startsWith('-') ? '-' : '') + Number(ip || 0).toLocaleString(loc) + (fp !== undefined ? sep + fp : '');
  }
  setT('acDisp', disp);
  setT('acOp', st.pend && AC.entry === '' ? {'+': '+', '-': '−', '*': '×', '/': '÷'}[st.pend] : '');
  setT('acMem', AC.mem ? 'M' : '');
  setT('acGt', st.gt ? 'GT ' + acFmt(st.gt) : '');
  const box = $('acTape'); if(!box) return;
  if(!st.rows.length){ box.innerHTML = '<p class="ac-empty">' + acEsc(tr('acEmpty')) + '</p>'; }
  else box.innerHTML = st.rows.map(r => {
    if(r.k === 'sep') return '<div class="ac-row ac-sep"><span>AC</span><button type="button" class="ac-del" data-acdel="' + r.i + '" aria-label="×">×</button></div>';
    const note = r.k === 'num' ? '<input class="ac-note" data-acnote="' + r.i + '" value="' + acEsc(AC.items[r.i].n || '') + '" placeholder="' + acEsc(tr('acNote')) + '" maxlength="60">' : '<span class="ac-note-sp"></span>';
    const amt = r.k === 'num' ? '<button type="button" class="ac-amt" data-acedit="' + r.i + '">' + acFmt(r.v) + '</button>' : '<b class="ac-amt">' + acFmt(r.v) + '</b>';
    const del = r.k === 'num' ? '<button type="button" class="ac-del" data-acdel="' + r.i + '" aria-label="×">×</button>' : '<span class="ac-del-sp"></span>';
    return '<div class="ac-row ac-' + r.k + '">' + note + amt + '<span class="ac-sym" dir="auto">' + acEsc(r.sym) + '</span>' + del + '</div>';
  }).join('');
  box.scrollTop = box.scrollHeight;
  acSave();
}
function acValue(){ const st = acReplay(); return AC.entry !== '' && AC.entry !== '-' ? parseFloat(AC.entry) : st.acc !== null ? st.acc : st.last !== null ? st.last : 0; }
function acPress(k){
  const st = acReplay();
  const fresh = AC.fresh; AC.fresh = false;
  if(fresh && (/^\d$/.test(k) || k === '00' || k === '000' || k === '.')) AC.entry = '';   /* a new number starts after M+/M−/MR/GT */
  if(/^\d$/.test(k) || k === '00' || k === '000'){
    if(AC.entry.replace(/[-.]/g, '').length >= 15) return;
    AC.entry = (AC.entry === '0' ? '' : AC.entry === '-0' ? '-' : AC.entry) + k;
    if(/^-?0{2,}$/.test(AC.entry)) AC.entry = AC.entry.startsWith('-') ? '-0' : '0';
  }
  else if(k === '.'){ if(!AC.entry.includes('.')) AC.entry = (AC.entry === '' || AC.entry === '-' ? AC.entry + '0' : AC.entry) + '.'; }
  else if(k === 'BS'){ AC.entry = AC.entry.slice(0, -1); }
  else if(k === 'C'){ AC.entry = ''; }
  else if(k === 'AC'){ AC.entry = ''; if(AC.items.length && AC.items[AC.items.length - 1].op !== 'AC' && (st.acc !== null)) AC.items.push({v: 0, op: 'AC'}); }
  else if(k === 'NEG'){
    if(AC.entry !== '') AC.entry = AC.entry.startsWith('-') ? AC.entry.slice(1) : '-' + AC.entry;
    else { const v = acValue(); AC.entry = String(-v); }
  }
  else if(['+', '-', '*', '/'].includes(k)){
    if(AC.entry !== '' && AC.entry !== '-'){ AC.items.push({v: parseFloat(AC.entry), op: k}); AC.entry = ''; }
    else if(st.acc !== null && AC.items.length){ const lastIt = AC.items[AC.items.length - 1]; if(['+', '-', '*', '/'].includes(lastIt.op)) lastIt.op = k; }
    else AC.items.push({v: st.last !== null && isFinite(st.last) ? st.last : 0, op: k});
  }
  else if(k === '=' || k === '%'){
    if(AC.entry !== '' && AC.entry !== '-'){ AC.items.push({v: parseFloat(AC.entry), op: k}); AC.entry = ''; }
    else if(st.acc !== null){ AC.items.push({v: st.acc, op: k}); }
  }
  else if(k === 'T+' || k === 'T-'){
    const v = acValue(); AC.entry = '';
    if(st.acc !== null) AC.items.push({v: 0, op: 'AC'});
    AC.items.push({v, op: k, r: AC.rate});
  }
  else if(k === 'M+'){ AC.mem = acRound(AC.mem + acValue()); AC.fresh = true; }
  else if(k === 'M-'){ AC.mem = acRound(AC.mem - acValue()); AC.fresh = true; }
  else if(k === 'MR'){ AC.entry = String(AC.mem); AC.fresh = true; }
  else if(k === 'MC'){ AC.mem = 0; }
  else if(k === 'GT'){ AC.entry = String(st.gt); AC.fresh = true; }
  acRender();
}
function acText(sepCsv){
  const st = acReplay(), loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
  if(sepCsv){
    const dc = (1.5).toLocaleString(loc).charAt(1), sep = dc === ',' ? ';' : ',';
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const num = v => isFinite(v) ? String(v).replace('.', dc) : '';
    return '\ufeff' + [[tr('acNote').replace(/[….\s]+$/, ''), tr('acAmount'), tr('acOpCol')].map(q).join(sep)].concat(st.rows.filter(r => r.k !== 'sep').map(r => [q(r.k === 'num' ? (AC.items[r.i].n || '') : ''), num(r.v), q(r.sym)].join(sep))).join('\r\n');
  }
  return st.rows.map(r => r.k === 'sep' ? '--------' : (acFmt(r.v) + ' ' + r.sym + (r.k === 'num' && AC.items[r.i].n ? '   ' + AC.items[r.i].n : ''))).join('\n');
}
function acToast(msg){ const t = $('acToast'); if(!t) return; t.textContent = msg; t.hidden = false; clearTimeout(acToast.h); acToast.h = setTimeout(() => { t.hidden = true; }, 1800); }
function acInit(){
  if(!$('acTape')) return;
  const lang = pageLangCode();
  const defRate = {en: 15, ar: 15, de: 19, fr: 20, es: 21, zh: 13, pt: 23, ru: 22}[lang] || 15;
  AC.rate = defRate; AC.key = 'calcrely-ac-v1-' + lang;
  acLoad();
  const rate = $('acRate'), dec = $('acDec');
  if(rate){ rate.value = AC.rate; rate.addEventListener('input', () => { const v = parseFloat(rate.value); if(v >= 0 && v <= 100){ AC.rate = v; acSave(); } }); }
  if(dec){ dec.value = String(AC.dec); dec.addEventListener('change', () => { AC.dec = parseInt(dec.value, 10); acRender(); }); }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ac],[data-acdel],[data-acedit],[data-acact]');
    if(!b) return;
    if(b.dataset.ac){ e.preventDefault(); acPress(b.dataset.ac); return; }
    if(b.dataset.acdel !== undefined){ AC.items.splice(+b.dataset.acdel, 1); acRender(); return; }
    if(b.dataset.acedit !== undefined){
      const i = +b.dataset.acedit, inp = document.createElement('input');
      inp.type = 'text'; inp.inputMode = 'decimal'; inp.className = 'ac-edit'; inp.value = String(AC.items[i].v);
      b.replaceWith(inp); inp.focus(); inp.select();
      const done = () => { const v = parseFloat(inp.value.replace(/\s/g, '').replace(',', '.')); if(isFinite(v)) AC.items[i].v = v; acRender(); };
      inp.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ ev.preventDefault(); inp.blur(); } if(ev.key === 'Escape'){ inp.value = String(AC.items[i].v); inp.blur(); } });
      inp.addEventListener('blur', done, {once: true});
      return;
    }
    const a = b.dataset.acact;
    if(a === 'copy'){ const t = acText(false); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => acToast(tr('acCopied'))).catch(() => { window.prompt('', t); }); }
    if(a === 'csv'){ const blob = new Blob([acText(true)], {type: 'text/csv;charset=utf-8'}); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'calcrely-tape-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
    if(a === 'print'){ document.body.classList.add('ac-printing'); window.print(); setTimeout(() => document.body.classList.remove('ac-printing'), 500); }
    if(a === 'clear'){ if(!AC.items.length || window.confirm(tr('acConfirm'))){ AC.items = []; AC.entry = ''; acRender(); } }
    if(a === 'install'){ if(acInit.prompt){ acInit.prompt.prompt(); acInit.prompt.userChoice.finally(() => { acInit.prompt = null; }); } else { const h = $('acIosHint'); if(h) h.hidden = false; } }
  });
  document.addEventListener('input', e => { const n = e.target && e.target.dataset && e.target.dataset.acnote; if(n !== undefined && AC.items[+n]){ AC.items[+n].n = e.target.value; acSave(); } });
  document.addEventListener('keydown', e => {
    const t = e.target, tag = t && t.tagName;
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    const map = {'Enter': '=', '=': '=', '+': '+', '-': '-', '*': '*', 'x': '*', 'X': '*', '/': '/', '%': '%', '.': '.', ',': '.', 'Backspace': 'BS', 'Delete': 'C', 'Escape': 'AC'};
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if(!k) return;
    const calc = $('accounting'); if(!calc) return;
    const r = calc.getBoundingClientRect(); if(r.bottom < 0 || r.top > window.innerHeight) return;   /* only while the calculator is on screen */
    e.preventDefault(); acPress(k);
    const btn = calc.querySelector('[data-ac="' + k + '"]'); if(btn){ btn.classList.add('ac-hit'); setTimeout(() => btn.classList.remove('ac-hit'), 120); }
  });
  /* installable app (PWA) */
  const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  const inst = $('acInstall');
  if(standalone && inst) inst.hidden = true;
  if(!document.querySelector('link[rel="manifest"]')){ const m = document.createElement('link'); m.rel = 'manifest'; m.href = '/manifest-' + (lang === 'hi' ? 'en' : lang) + '.webmanifest'; document.head.appendChild(m); }
  if(!document.querySelector('link[rel="apple-touch-icon"]')){ const m = document.createElement('link'); m.rel = 'apple-touch-icon'; m.href = '/assets/icons/icon-180.png'; document.head.appendChild(m); }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); acInit.prompt = e; });
  if('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  acRender();
}
window.addEventListener('DOMContentLoaded', acInit);
const LAND_U = {ha: 10000, acre: 4046.8564224, ft2: 0.09290304, dun: 1000, iqd: 2500, ar: 100, mu: 10000 / 15, fed: 4200.8333};
function landFmt(v, d){ return isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: 0, maximumFractionDigits: d}) : '—'; }
function landLen(p){ return $(p + 'U') && $(p + 'U').value === 'ft' ? 0.3048 : 1; }
function landFed(m2){
  const sahmAll = m2 / LAND_U.fed * 576;
  let f = Math.floor(sahmAll / 576), q = Math.floor((sahmAll - f * 576) / 24), s = Math.round((sahmAll - f * 576 - q * 24) * 10) / 10;
  if(s >= 24){ s = 0; q++; } if(q >= 24){ q = 0; f++; }
  return f + ' ' + tr('lnFed') + ' · ' + q + ' ' + tr('lnQir') + ' · ' + landFmt(s, 1) + ' ' + tr('lnSahm');
}
function landOut(p, m2, perim){
  const ok = isFinite(m2) && m2 > 0;
  setT(p + 'M2', ok ? landFmt(m2, 2) + ' m²' : '—');
  setT(p + 'Per', ok && perim > 0 ? landFmt(perim, 2) + ' m' : '—');
  setT(p + 'Ha', ok ? landFmt(m2 / LAND_U.ha, 4) + ' ha' : '—');
  setT(p + 'Acre', ok ? landFmt(m2 / LAND_U.acre, 4) + ' ac' : '—');
  setT(p + 'Ft2', ok ? landFmt(m2 / LAND_U.ft2, 0) + ' ft²' : '—');
  setT(p + 'Ar', ok ? landFmt(m2 / LAND_U.ar, 2) + ' ' + tr('lnAr') : '—');
  setT(p + 'Dun', ok ? landFmt(m2 / LAND_U.dun, 3) + ' ' + tr('lnDun') : '—');
  setT(p + 'Iqd', ok ? landFmt(m2 / LAND_U.iqd, 3) + ' ' + tr('lnDun') : '—');
  setT(p + 'Mu', ok ? landFmt(m2 / LAND_U.mu, 3) + ' ' + tr('lnMu') : '—');
  setT(p + 'Fed', ok ? landFed(m2) : '—');
  const er = $(p + 'Err'); if(er) er.hidden = ok || !landOut.bad;
}
function heron(a, b, c){
  if(!(a > 0 && b > 0 && c > 0) || a + b <= c || a + c <= b || b + c <= a) return NaN;
  const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c));
}
function landCoordsCalc(){
  if(!$('lcX1')) return;
  const k = landLen('lc'), pts = [];
  for(let i = 1; i <= 8; i++){
    const xe = $('lcX' + i), ye = $('lcY' + i);
    if(!xe || !ye || xe.value.trim() === '' || ye.value.trim() === '') continue;
    const x = parseFloat(xe.value), y = parseFloat(ye.value);
    if(isFinite(x) && isFinite(y)) pts.push([x * k, y * k]);
  }
  let a = 0, per = 0;
  for(let i = 0; i < pts.length; i++){
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1; per += Math.hypot(x2 - x1, y2 - y1);
  }
  const area = pts.length >= 3 ? Math.abs(a) / 2 : NaN;
  landOut.bad = pts.length >= 3 && !(area > 0); landOut('lc', area, per);
  setT('lcN', String(pts.length));
}
function landQuadCalc(){
  if(!$('lqA')) return;
  const k = landLen('lq'), a = get('lqA') * k, b = get('lqB') * k, c = get('lqC') * k, d = get('lqD') * k, p = get('lqP') * k;
  const area = heron(a, b, p) + heron(c, d, p);
  landOut.bad = true; landOut('lq', area, a + b + c + d);
}
function landTriCalc(){
  if(!$('ltA')) return;
  const k = landLen('lt'), a = get('ltA') * k, b = get('ltB') * k, c = get('ltC') * k;
  landOut.bad = true; landOut('lt', heron(a, b, c), a + b + c);
}
function landTrapCalc(){
  if(!$('lzA')) return;
  const k = landLen('lz'), a = get('lzA') * k, b = get('lzB') * k, h = get('lzH') * k;
  landOut.bad = true; landOut('lz', a > 0 && b > 0 && h > 0 ? (a + b) / 2 * h : NaN, 0);
}
function rebarCalc(){
  if(!$('rbDia')) return;
  const d = parseFloat($('rbDia').value) || 0, len = get('rbLen'), n = get('rbCount'), price = get('rbPrice');
  const kgm = Math.PI / 4 * d * d * 7850 / 1e6, bar = kgm * len, total = bar * n;
  const ok = d > 0 && len > 0 && n > 0;
  const f = (v, dd) => isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: dd, maximumFractionDigits: dd}) : '—';
  setT('rbKgm', d > 0 ? f(kgm, 3) + ' ' + tr('rbKgPerM') : '—');
  setT('rbBar', d > 0 && len > 0 ? f(bar, 2) + ' ' + tr('rbKg') : '—');
  setT('rbTotal', ok ? f(total, 2) + ' ' + tr('rbKg') : '—');
  setT('rbTons', ok ? f(total / 1000, 3) + ' ' + tr('rbTon') : '—');
  setT('rbPerTon', d > 0 && len > 0 ? f(1000 / bar, 1) + ' ' + tr('rbBars') : '—');
  setT('rbMeters', ok ? f(len * n, 1) + ' ' + tr('rbM') : '—');
  setT('rbCost', ok && price > 0 ? money(total / 1000 * price) : '—');
  rlCalc();
}
function rlCalc(){
  const box = $('rlList'); if(!box) return;
  const allow = $('rlAllow') && $('rlAllow').value !== '' ? get('rlAllow') : 0, price = get('rbPrice');
  const f = (v, dd) => isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: dd, maximumFractionDigits: dd}) : '—';
  let net = 0, n = 0, bad = false;
  box.querySelectorAll('.rl-line').forEach(r => {
    const d = parseFloat(r.querySelector('.rlD').value), L = parseFloat(r.querySelector('.rlL').value), c = parseFloat(r.querySelector('.rlN').value);
    if(isNaN(L) && isNaN(c)) return;
    if(!(d > 0) || !(L >= 0) || !(c >= 0)){ bad = true; return; }
    net += Math.PI / 4 * d * d * 7850 / 1e6 * L * c; n++;
  });
  if(bad || !n || !(allow >= 0) || allow > 100){ ['rlNet','rlExtra','rlTotal','rlTons','rlCost'].forEach(id => setT(id, '—')); return; }
  const extra = net * allow / 100, total = net + extra;
  setT('rlNet', f(net, 1) + ' ' + tr('rbKg')); setT('rlExtra', f(extra, 1) + ' ' + tr('rbKg'));
  setT('rlTotal', f(total, 1) + ' ' + tr('rbKg')); setT('rlTons', f(total / 1000, 3) + ' ' + tr('rbTon'));
  setT('rlCost', price > 0 ? money(total / 1000 * price) : '—');
}
function btWhole(v){ return isFinite(v) && v > 0 ? Math.ceil(v - 1e-9) : 0; }
function btMortar(dry, r){ return {kg: dry / (1 + r) * 1440, sand: dry * r / (1 + r)}; }
function brickCalc(){
  if(!$('bkL')) return;
  const L = get('bkL') / 100, W = get('bkW') / 100, H = get('bkH') / 100, j = Math.max(0, get('bkJoint')) / 1000;
  const one = $('bkThick') && $('bkThick').value === 'one';
  const area = get('bkLen') * get('bkHt') - get('bkOpen');
  const ok = L > 0 && W > 0 && H > 0 && area > 0;
  const per = ok ? 1 / ((L + j) * (H + j)) * (one ? (L + j) / (W + j) : 1) : NaN;
  const n = area * per, waste = Math.max(0, get('bkWaste')) / 100, total = btWhole(n * (1 + waste));
  const wet = ok ? Math.max(0, area * (one ? L : W) - n * L * W * H) : NaN;
  const r = parseFloat($('bkMix').value) || 4, m = btMortar(wet * 1.33, r), price = get('bkPrice');
  setT('bkCount', ok ? landFmt(total, 0) + ' ' + tr('btBricks') : '—');
  setT('bkPerM2', ok ? landFmt(per, 1) + ' ' + tr('btPerM2') : '—');
  setT('bkArea', ok ? landFmt(area, 2) + ' m²' : '—');
  setT('bkMortar', ok ? landFmt(wet, 3) + ' m³' : '—');
  setT('bkCement', ok ? landFmt(m.kg, 0) + ' ' + tr('btKg') + ' · ' + btWhole(m.kg / 50) + ' ' + tr('btBags50') : '—');
  setT('bkSand', ok ? landFmt(m.sand, 2) + ' m³' : '—');
  setT('bkCost', ok && price > 0 ? money(total / 1000 * price) : '—');
}
function concreteMixCalc(){
  if(!$('cmMix')) return;
  const round = $('cmShape') && $('cmShape').value === 'round';
  const one = round ? Math.PI / 4 * Math.pow(get('cmD'), 2) * get('cmH') : get('cmL') * get('cmW') * get('cmT');
  const vol = one * Math.max(0, get('cmCount')) * (1 + Math.max(0, get('cmWaste')) / 100);
  const v = $('cmMix').value; let c, s, g;
  if(['350', '300', '250'].includes(v)){ c = parseFloat(v); s = 0.4; g = 0.8; }
  else { const k = parseFloat(v) || 2, sum = 1 + 3 * k; c = 1.54 / sum * 1440; s = 1.54 * k / sum; g = 1.54 * 2 * k / sum; }
  const ok = vol > 0, bag = get('cmBag'), kg = c * vol, bags = bag > 0 ? btWhole(kg / bag) : NaN, price = get('cmPrice');
  setT('cmVol', ok ? landFmt(vol, 3) + ' m³' : '—');
  setT('cmCement', ok ? landFmt(kg, 0) + ' ' + tr('btKg') : '—');
  setT('cmBags', ok && bag > 0 ? landFmt(bags, 0) + ' ' + tr('btBags') + ' (' + landFmt(bag, 1) + ' ' + tr('btKg') + ')' : '—');
  setT('cmSand', ok ? landFmt(s * vol, 2) + ' m³' : '—');
  setT('cmGravel', ok ? landFmt(g * vol, 2) + ' m³' : '—');
  setT('cmWater', ok ? landFmt(kg * 0.5, 0) + ' ' + tr('btLiters') : '—');
  setT('cmCost', ok && bag > 0 && price > 0 ? money(bags * price) : '—');
}
function plasterCalc(){
  if(!$('plArea')) return;
  const net = get('plArea') - get('plOpen'), ok = net > 0 && get('plThick') > 0;
  const wet = ok ? net * get('plThick') / 1000 : NaN, r = parseFloat($('plMix').value) || 4;
  const m = btMortar(wet * 1.27 * (1 + Math.max(0, get('plWaste')) / 100), r), bags = btWhole(m.kg / 50), price = get('plPrice');
  setT('plBags', ok ? landFmt(bags, 0) + ' ' + tr('btBags50') : '—');
  setT('plCement', ok ? landFmt(m.kg, 0) + ' ' + tr('btKg') : '—');
  setT('plSand', ok ? landFmt(m.sand, 2) + ' m³' : '—');
  setT('plWet', ok ? landFmt(wet, 3) + ' m³' : '—');
  setT('plNet', ok ? landFmt(net, 2) + ' m²' : '—');
  setT('plCost', ok && price > 0 ? money(bags * price) : '—');
}
function tileBoxCalc(){
  if(!$('tbTL')) return;
  const area = get('tbLen') * get('tbWid'), ta = get('tbTL') * get('tbTW') / 10000, box = Math.floor(get('tbBox'));
  const ok = area > 0 && ta > 0, cnt = ok ? btWhole(area / ta * (1 + Math.max(0, get('tbWaste')) / 100)) : 0;
  const boxes = ok && box > 0 ? btWhole(cnt / box) : NaN, buy = boxes * box * ta, adh = area * Math.max(0, get('tbAdh')), price = get('tbPrice');
  setT('tbCount', ok ? landFmt(cnt, 0) + ' ' + tr('btTiles') : '—');
  setT('tbBoxes', ok && box > 0 ? landFmt(boxes, 0) + ' ' + tr('btBoxes') : '—');
  setT('tbBuy', ok && box > 0 ? landFmt(buy, 2) + ' m²' : '—');
  setT('tbArea', ok ? landFmt(area, 2) + ' m²' : '—');
  setT('tbAdhKg', ok && adh > 0 ? landFmt(adh, 0) + ' ' + tr('btKg') + ' · ' + btWhole(adh / 25) + ' ' + tr('btBags25') : '—');
  setT('tbCost', ok && box > 0 && price > 0 ? money(buy * price) : '—');
}
function svEmpty(id){ return !$(id) || $(id).value.trim() === ''; }
function svFix(v, d){ return isFinite(v) ? landFmt(Math.round(v * Math.pow(10, d)) / Math.pow(10, d), d).replace(/^-0([.,]0+)?$/, '0$1') : '—'; }
function svFixed(v, d){ return isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: d, maximumFractionDigits: d}) : '—'; }
function svAz(dE, dN){ let a = Math.atan2(dE, dN) * 180 / Math.PI; if(a < 0) a += 360; return a; }
function svInverseCalc(){
  if(!$('svE1')) return;
  const dE = get('svE2') - get('svE1'), dN = get('svN2') - get('svN1'), hd = Math.hypot(dE, dN), ok = hd > 0, az = svAz(dE, dN);
  setT('svDist', ok ? svFixed(hd, 3) + ' m' : '—');
  setT('svAzD', ok ? svDMS(az, 1) : '—');
  setT('svAzDec', ok ? svFixed(az, 4) + '°' : '—');
  setT('svQuad', ok ? svQuad(az, dE, dN) : '—');
  setT('svDE', svFixed(dE, 3) + ' m'); setT('svDN', svFixed(dN, 3) + ' m');
  const hasZ = !svEmpty('svZ1') && !svEmpty('svZ2'), dz = get('svZ2') - get('svZ1');
  setT('svSD', ok && hasZ ? svFixed(Math.hypot(hd, dz), 3) + ' m' : '—');
  setT('svGrade', ok && hasZ ? svFixed(dz / hd * 100, 2) + ' % · ' + svDMS(Math.atan2(dz, hd) * 180 / Math.PI, 0) : '—');
}
function svPolarCalc(){
  if(!$('svPE')) return;
  const az = get('svPd') + get('svPm') / 60 + get('svPs') / 3600, dist = get('svPdist'), r = az * Math.PI / 180;
  const ok = dist > 0 && az >= 0 && az <= 360, dE = dist * Math.sin(r), dN = dist * Math.cos(r);
  setT('svPE2', ok ? svFixed(get('svPE') + dE, 3) : '—'); setT('svPN2', ok ? svFixed(get('svPN') + dN, 3) : '—');
  setT('svPdE', ok ? svFixed(dE, 3) + ' m' : '—'); setT('svPdN', ok ? svFixed(dN, 3) + ' m' : '—');
  setT('svPaz', ok ? svDMS(az, 1) + ' = ' + svFixed(az, 4) + '°' : '—');
}
function svAngleCalc(){
  if(!$('svAm')) return;
  const dms = $('svAm').value === 'dms';
  const a = dms ? get('svAd') + get('svAmn') / 60 + get('svAs') / 3600 : get('svAdec'), ok = isFinite(a);
  setT('svAdms', ok ? svDMS(a, 2) : '—'); setT('svAdeg', ok ? svFixed(a, 6) + '°' : '—');
  setT('svArad', ok ? svFixed(a * Math.PI / 180, 6) + ' rad' : '—'); setT('svAgon', ok ? svFixed(a * 400 / 360, 4) + ' gon' : '—');
}
function svGradeCalc(){
  if(!$('svL1')) return;
  const l1 = get('svL1'), l2 = get('svL2'), d = get('svLd'), dh = l2 - l1, ok = d > 0, g = dh / d;
  setT('svGp', ok ? svFixed(g * 100, 2) + ' %' : '—');
  setT('svGdh', svFixed(dh, 3) + ' m');
  setT('svGr', ok && dh !== 0 ? '1 : ' + svFix(Math.abs(d / dh), 1) : '—');
  setT('svGa', ok ? svFixed(Math.atan(g) * 180 / Math.PI, 3) + '° · ' + svDMS(Math.atan(g) * 180 / Math.PI, 0) : '—');
  setT('svGm', ok ? svFixed(g * 1000, 1) + ' ‰' : '—');
  setT('svGx', ok && !svEmpty('svLx') ? svFixed(l1 + g * get('svLx'), 3) + ' m' : '—');
}
function cfTr(v, truck){ return truck > 0 && v > 0 ? btWhole(v / truck) + ' ' + tr('btTrucks') : '—'; }
function cutFillCalc(){
  if(!$('cfL')) return;
  const area = get('cfL') * get('cfW'), dz = get('cfD'), hs = [];
  for(let i = 1; i <= 9; i++){ if(!svEmpty('cfH' + i)){ const v = parseFloat($('cfH' + i).value); if(isFinite(v)) hs.push(v); } }
  const ok = area > 0 && hs.length > 0 && !svEmpty('cfD'), share = ok ? area / hs.length : 0;
  const cut = hs.reduce((s, h) => s + Math.max(0, h - dz), 0) * share, fill = hs.reduce((s, h) => s + Math.max(0, dz - h), 0) * share;
  const cl = cut * (1 + Math.max(0, get('cfSwell')) / 100), fl = fill * (1 + Math.max(0, get('cfComp')) / 100), bal = cl - fl, truck = get('cfTruck');
  setT('cfCut', ok ? svFixed(cut, 2) + ' m³' : '—'); setT('cfFill', ok ? svFixed(fill, 2) + ' m³' : '—');
  setT('cfCutL', ok ? svFixed(cl, 2) + ' m³' : '—'); setT('cfFillL', ok ? svFixed(fl, 2) + ' m³' : '—');
  setT('cfBal', ok ? (Math.abs(bal) < 0.005 ? tr('cfEven') : (bal > 0 ? tr('cfSurplus') : tr('cfShort')) + ' \u2066' + svFixed(Math.abs(bal), 2) + ' m³\u2069') : '—');
  setT('cfTrucks', ok ? cfTr(Math.abs(bal), truck) : '—');
  setT('cfAvg', ok ? '\u2066' + svFixed(hs.reduce((s, h) => s + h, 0) / hs.length, 3) + ' m\u2069 · ' + hs.length + ' ' + tr('cfPts') : '—');
  setT('cfArea', ok ? svFixed(area, 2) + ' m²' : '—');
}
function trenchCalc(){
  if(!$('ctL')) return;
  const L = get('ctL'), W = get('ctW'), D = get('ctD'), s = Math.max(0, get('ctS')), n = Math.max(0, get('ctN'));
  const ok = L > 0 && W > 0 && D > 0 && n > 0, v = ok ? L * (W + s * D) * D * n : NaN, loose = v * (1 + Math.max(0, get('ctSwell')) / 100);
  setT('ctVol', ok ? svFixed(v, 2) + ' m³' : '—'); setT('ctTop', ok ? svFixed(W + 2 * s * D, 2) + ' m' : '—');
  setT('ctLoose', ok ? svFixed(loose, 2) + ' m³' : '—'); setT('ctTrucks', ok ? cfTr(loose, get('ctTruck')) : '—');
}
function pitCalc(){
  if(!$('cpL')) return;
  const L = get('cpL'), W = get('cpW'), d = get('cpD'), s = Math.max(0, get('cpS')), ok = L > 0 && W > 0 && d > 0;
  const Lt = L + 2 * s * d, Wt = W + 2 * s * d, v = ok ? d / 6 * (L * W + 4 * (L + s * d) * (W + s * d) + Lt * Wt) : NaN;
  const loose = v * (1 + Math.max(0, get('cpSwell')) / 100);
  setT('cpVol', ok ? svFixed(v, 2) + ' m³' : '—'); setT('cpTop', ok ? svFixed(Lt, 2) + ' × ' + svFixed(Wt, 2) + ' m' : '—');
  setT('cpTopA', ok ? svFixed(Lt * Wt, 2) + ' m²' : '—');
  setT('cpLoose', ok ? svFixed(loose, 2) + ' m³' : '—'); setT('cpTrucks', ok ? cfTr(loose, get('cpTruck')) : '—');
}
const UG_ORDER = ['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','F'];
const UG_MAX = {sa5: 5, sa4: 4, eg4: 4};
const UG_MARK = {
  sa: [[95,'A+'],[90,'A'],[85,'B+'],[80,'B'],[75,'C+'],[70,'C'],[65,'D+'],[60,'D'],[0,'F']],
  eg: [[95,'A'],[90,'A-'],[85,'B+'],[80,'B'],[75,'B-'],[70,'C+'],[65,'C'],[60,'C-'],[55,'D+'],[50,'D'],[0,'F']]
};
const UG_NAME = {'A+':'ugNAp','A':'ugNA','B+':'ugNBp','B':'ugNB','C+':'ugNCp','C':'ugNC','D+':'ugNDp','D':'ugND','F':'ugNF'};
function ugIso(t){ return '\u2066' + t + '\u2069'; }
function ugOf(v, sc){ return ugIso(svFixed(v, 2) + ' / ' + UG_MAX[sc]); }
function ugGpa(v, sc){ return ugOf(ugR2(v), sc); }
function ugLabel(letter){ const o = $('ugG1') && [...$('ugG1').options].find(x => x.value === letter); return o ? o.text : letter; }
function ugSyncLetters(sel, pts){
  [...sel.options].forEach(o => { const ok = o.value in pts; o.disabled = !ok; o.hidden = !ok; });
  if(!(sel.value in pts)){
    const i = UG_ORDER.indexOf(sel.value); let best = 'A', bd = 99;
    UG_ORDER.forEach((l, j) => { if(l in pts && Math.abs(j - i) < bd){ bd = Math.abs(j - i); best = l; } });
    sel.value = best;
  }
}
function ugGpaCalc(){
  if(!$('ugScale')) return;
  const sc = ugScale('ugScale'), pts = UG_PTS[sc];
  let qp = 0, hrs = 0;
  for(let i = 1; i <= 8; i++){
    const g = $('ugG' + i), h = $('ugH' + i); if(!g || !h) continue;
    ugSyncLetters(g, pts);
    const hv = parseFloat(h.value);
    if(isFinite(hv) && hv > 0){ qp += pts[g.value] * hv; hrs += hv; }
  }
  const ok = hrs > 0, sem = ok ? qp / hrs : NaN;
  const hasPrev = !svEmpty('ugPrev') && !svEmpty('ugPrevH'), pg = get('ugPrev'), ph = get('ugPrevH');
  const prevOk = !hasPrev || (pg >= 0 && pg <= UG_MAX[sc] && ph >= 0);
  const tq = qp + (hasPrev && prevOk ? pg * ph : 0), th = hrs + (hasPrev && prevOk ? ph : 0), cum = th > 0 ? tq / th : NaN;
  setT('ugSem', ok ? ugGpa(sem, sc) : '—');
  setT('ugCum', ok && prevOk ? ugGpa(cum, sc) : '—');
  setT('ugRate', ok && prevOk ? ugRate(ugR2(cum), sc) : '—');
  setT('ugPts', ok ? svFix(qp, 2) : '—');
  setT('ugHrs', ok ? svFix(hrs, 1) + ' ' + tr('ugHu') : '—');
  setT('ugTotH', ok && prevOk ? svFix(th, 1) + ' ' + tr('ugHu') : '—');
}
function ugMarkCalc(){
  if(!$('umScale')) return;
  const sc = ugScale('umScale'), band = UG_MARK[sc === 'eg4' ? 'eg' : 'sa'], m = parseFloat($('umMark').value);
  const ok = isFinite(m) && m >= 0 && m <= 100;
  let k = 0; if(ok) while(m < band[k][0] - 1e-9) k++;
  const L = ok ? band[k][1] : null;
  setT('umLetter', ok ? ugLabel(L) : '—');
  setT('umPts', ok ? ugOf(UG_PTS[sc][L], sc) : '—');
  setT('umRange', ok ? ugIso(k === band.length - 1 ? '< ' + band[k - 1][0] : k === 0 ? band[0][0] + '–100' : band[k][0] + '–' + svFixed(band[k - 1][0] - 0.01, 2)) : '—');
  setT('umName', ok ? (sc === 'eg4' ? tr('ugRNA') : tr(UG_NAME[L])) : '—');
}
function ugTargetCalc(){
  if(!$('utScale')) return;
  const sc = ugScale('utScale'), mx = UG_MAX[sc], mn = Math.min(...Object.values(UG_PTS[sc]));
  const cur = get('utCur'), done = get('utDone'), h = get('utHrs'), tg = get('utTarget');
  const ok = h > 0 && done >= 0 && cur >= 0 && cur <= mx && tg > 0 && tg <= mx, need = ok ? (tg * (done + h) - cur * done) / h : NaN;
  const best = ok ? (cur * done + mx * h) / (done + h) : NaN;
  setT('utNeed', ok ? (need > mx + 1e-9 ? '—' : ugOf(Math.ceil(Math.max(need, mn) * 100 - 1e-7) / 100, sc)) : '—');
  setT('utVerdict', ok ? (need > mx + 1e-9 ? tr('utNo') : need <= mn + 1e-9 ? tr('utSure') : tr('utOk')) : '—');
  setT('utBest', ok ? ugGpa(best, sc) : '—');
}
const RD_DAY = 864e5;
const ZF_KG = {sa3: 3, eg204: 2.04};
function rdIso(t){ return '\u2066' + t + '\u2069'; }
function rdUnit(n, key){
  const f = String(tr(key)).split('|');
  if(pageLangCode() === 'ar' && f.length === 4 && typeof Intl !== 'undefined' && Intl.PluralRules){
    const c = new Intl.PluralRules('ar').select(n);
    return c === 'two' ? f[1] : n + ' ' + (c === 'few' ? f[2] : c === 'many' ? f[3] : f[0]);
  }
  return fmtUnit(n, key);
}
function rdShift(d, k){ return new Date(d.getTime() + k * RD_DAY); }
function rdMonthYear(d){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'long'}).format(d); }
  catch(_) { const h = toHijri(d); return h ? h.m + '/' + h.y : '—'; }
}
function rdAdj(id){ const v = $(id) ? parseInt($(id).value, 10) : 0; return v === 1 || v === -1 ? v : 0; }
function rdNext(adj){
  if(!HJ_PARTS) return null;
  const today = todayUTC(), h = toHijri(rdShift(today, -adj)); if(!h) return null;
  const y = h.m <= 9 ? h.y : h.y + 1;
  const s0 = fromHijri(y, 9, 1), e0 = fromHijri(y, 10, 1); if(!s0 || !e0) return null;
  const start = rdShift(s0, adj), eid = rdShift(e0, adj);
  return {y, start, eid, len: Math.round((e0 - s0) / RD_DAY), today, inRamadan: h.m === 9, day: h.m === 9 ? h.d : 0};
}
function rdLocalMidnight(d){ return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
function rdPad(n){ return (n < 10 ? '0' : '') + n; }
function rdTick(){
  if(!$('rdLeft')) return;
  const r = rdNext(rdAdj('rdAdjust'));
  if(!r){ setT('rdLeft', HJ_PARTS ? '—' : tr('hjNoSupport')); return; }
  if(r.inRamadan){ setT('rdLeft', tr('rdNowDay').replace('{d}', r.day).replace('{n}', r.len)); return; }
  let s = Math.max(0, Math.floor((rdLocalMidnight(r.start) - new Date()) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  setT('rdLeft', rdUnit(d, 'rdD') + ' · ' + rdIso(rdPad(hh) + ':' + rdPad(mm) + ':' + rdPad(ss)));
}
function ramadanCalc(){
  if(!$('rdAdjust')) return;
  const r = rdNext(rdAdj('rdAdjust'));
  if(!r){ ['rdStart','rdMonth','rdEid','rdEidLeft','rdLen','rdTen'].forEach(id => setT(id, '—')); rdTick(); return; }
  setT('rdStart', fmtGreg(r.start));
  setT('rdMonth', rdMonthYear(fromHijri(r.y, 9, 1)));
  setT('rdEid', fmtGreg(r.eid));
  setT('rdEidLeft', rdUnit(Math.round((r.eid - r.today) / RD_DAY), 'rdD'));
  setT('rdLen', rdUnit(r.len, 'rdD'));
  setT('rdTen', fmtGreg(rdShift(r.start, 19)));
  rdTick();
}
function ramadanYearCalc(){
  if(!$('rdYear')) return;
  const el = $('rdYear');
  if(!el.dataset.init){ el.dataset.init = '1'; if(!el.value){ const r = rdNext(0); if(r) el.value = r.y; } }
  const y = Math.round(get('rdYear'));
  const s = HJ_PARTS && fromHijri(y, 9, 1), e = HJ_PARTS && fromHijri(y, 10, 1), a = HJ_PARTS && fromHijri(y, 12, 10);
  const ok = !!(s && e);
  setT('rdYStart', ok ? fmtGreg(s) : (HJ_PARTS ? tr('hjInvalid') : tr('hjNoSupport')));
  setT('rdYEnd', ok ? fmtGreg(rdShift(e, -1)) : '—');
  setT('rdYLen', ok ? rdUnit(Math.round((e - s) / RD_DAY), 'rdD') : '—');
  setT('rdYEid', ok ? fmtGreg(e) : '—');
  setT('rdYTen', ok ? fmtGreg(rdShift(s, 19)) : '—');
  setT('rdYAdha', ok && a ? fmtGreg(a) : '—');
}
function zakatFitrCalc(){
  if(!$('zfBasis')) return;
  const b = $('zfBasis').value, n = get('zfPeople'), okN = n >= 1 && n <= 10000 && Math.round(n) === n;
  const r = rdNext(0); setT('zfEid', r ? fmtGreg(r.eid) : '—');
  if(b === 'cash'){
    const per = get('zfCash'), ok = okN && !svEmpty('zfCash') && per > 0;
    setT('zfTotal', ok ? money(n * per) : '—'); setT('zfPer', ok ? money(per) : '—'); setT('zfCost', '—');
    return;
  }
  const kg = b === 'custom' ? get('zfKg') : ZF_KG[b], ok = okN && kg > 0 && kg <= 10;
  const price = get('zfPrice'), hasP = !svEmpty('zfPrice') && price > 0;
  setT('zfTotal', ok ? svFix(n * kg, 2) + ' ' + tr('zfKgU') : '—');
  setT('zfPer', ok ? svFix(kg, 2) + ' ' + tr('zfKgU') : '—');
  setT('zfCost', ok && hasP ? money(n * kg * price) : '—');
}
function fidyaCalc(){
  if(!$('fdDays')) return;
  const d = get('fdDays'), per = get('fdAmount'), okD = d >= 1 && d <= 3000 && Math.round(d) === d;
  setT('fdMeals', okD ? rdUnit(d, 'fdMeal') : '—');
  setT('fdFood', okD ? svFix(d * 1.5, 2) + ' ' + tr('zfKgU') : '—');
  setT('fdTotal', okD && !svEmpty('fdAmount') && per > 0 ? money(d * per) : '—');
}
const FX_PEG = {SAR: [3.75, 'sama'], AED: [3.6725, 'cbuae'], QAR: [3.64, 'qcb'], BHD: [0.376, 'cbb'], OMR: [1 / 2.6008, 'cbo'], JOD: [0.709, 'cbj']};
const FX_ECB_CODES = ['AUD','BRL','CAD','CHF','CNY','CZK','DKK','GBP','HKD','HUF','IDR','ILS','INR','ISK','JPY','KRW','MXN','MYR','NOK','NZD','PHP','PLN','RON','SEK','SGD','THB','TRY','USD','ZAR'];
const FX_DEF = {en: ['USD', 'EUR'], ar: ['USD', 'SAR'], de: ['EUR', 'USD'], fr: ['EUR', 'USD'], es: ['EUR', 'USD'], pt: ['USD', 'BRL'], zh: ['USD', 'CNY'], ru: ['USD', 'EUR']};
const FX_T = {
 en: {ecb: 'ECB reference rate of {d}', peg: 'fixed rate {r} per US dollar ({b})', er: 'ExchangeRate-API, updated {d}', cross: 'Cross rate calculated by Calcrely.', usd: 'US dollar (base)',
      load: 'Loading more currencies…', ok: '{n} more currencies added. Rates by ExchangeRate-API.', fail: 'More currencies are not available right now. The main list above still works.', grp: 'More currencies (ExchangeRate-API)',
      stale: 'Note: these rates are from {d}. Check a current source before relying on them.', wait: 'Loading rates…', off: 'Rates could not be loaded. Please reload the page.', need: 'This link uses a currency from the extended list. Press “More currencies” to load it.'},
 ar: {ecb: 'سعر البنك المركزي الأوروبي المرجعي بتاريخ {d}', peg: 'سعر ثابت {r} لكل دولار أمريكي ({b})', er: 'ExchangeRate-API، آخر تحديث {d}', cross: 'السعر المتقاطع محسوب بواسطة Calcrely.', usd: 'الدولار الأمريكي (الأساس)',
      load: 'جارٍ تحميل عملات إضافية…', ok: 'أُضيفت {n} عملة. الأسعار من ExchangeRate-API.', fail: 'العملات الإضافية غير متاحة الآن. القائمة الأساسية أعلاه تعمل كالمعتاد.', grp: 'عملات إضافية (ExchangeRate-API)',
      stale: 'تنبيه: هذه الأسعار بتاريخ {d}. تحقّق من مصدر حديث قبل الاعتماد عليها.', wait: 'جارٍ تحميل الأسعار…', off: 'تعذّر تحميل الأسعار. أعد تحميل الصفحة.', need: 'هذا الرابط يستخدم عملة من القائمة الإضافية. اضغط «عملات إضافية» لتحميلها.'},
 de: {ecb: 'EZB-Referenzkurs vom {d}', peg: 'Festkurs {r} je US-Dollar ({b})', er: 'ExchangeRate-API, aktualisiert {d}', cross: 'Kreuzkurs von Calcrely berechnet.', usd: 'US-Dollar (Basis)',
      load: 'Weitere Währungen werden geladen…', ok: '{n} weitere Währungen hinzugefügt. Kurse von ExchangeRate-API.', fail: 'Weitere Währungen sind gerade nicht verfügbar. Die Hauptliste oben funktioniert weiterhin.', grp: 'Weitere Währungen (ExchangeRate-API)',
      stale: 'Hinweis: Diese Kurse stammen vom {d}. Prüfen Sie eine aktuelle Quelle, bevor Sie sich darauf verlassen.', wait: 'Kurse werden geladen…', off: 'Kurse konnten nicht geladen werden. Bitte laden Sie die Seite neu.', need: 'Dieser Link nutzt eine Währung aus der erweiterten Liste. Drücken Sie „Weitere Währungen“, um sie zu laden.'},
 fr: {ecb: 'taux de référence de la BCE du {d}', peg: 'taux fixe de {r} par dollar américain ({b})', er: 'ExchangeRate-API, mis à jour le {d}', cross: 'Taux croisé calculé par Calcrely.', usd: 'dollar américain (base)',
      load: 'Chargement d’autres devises…', ok: '{n} devises ajoutées. Taux fournis par ExchangeRate-API.', fail: 'Les autres devises ne sont pas disponibles pour le moment. La liste principale ci-dessus fonctionne toujours.', grp: 'Autres devises (ExchangeRate-API)',
      stale: 'Remarque : ces taux datent du {d}. Vérifiez une source à jour avant de vous y fier.', wait: 'Chargement des taux…', off: 'Impossible de charger les taux. Veuillez recharger la page.', need: 'Ce lien utilise une devise de la liste étendue. Appuyez sur « Autres devises » pour la charger.'},
 es: {ecb: 'tipo de referencia del BCE del {d}', peg: 'tipo fijo de {r} por dólar estadounidense ({b})', er: 'ExchangeRate-API, actualizado el {d}', cross: 'Tipo cruzado calculado por Calcrely.', usd: 'dólar estadounidense (base)',
      load: 'Cargando más monedas…', ok: 'Se añadieron {n} monedas. Tipos de ExchangeRate-API.', fail: 'Las monedas adicionales no están disponibles ahora. La lista principal de arriba sigue funcionando.', grp: 'Más monedas (ExchangeRate-API)',
      stale: 'Aviso: estos tipos son del {d}. Consulta una fuente actual antes de usarlos.', wait: 'Cargando tipos…', off: 'No se pudieron cargar los tipos. Vuelve a cargar la página.', need: 'Este enlace usa una moneda de la lista ampliada. Pulsa «Más monedas» para cargarla.'},
 pt: {ecb: 'taxa de referência do BCE de {d}', peg: 'taxa fixa de {r} por dólar americano ({b})', er: 'ExchangeRate-API, atualizado em {d}', cross: 'Taxa cruzada calculada pela Calcrely.', usd: 'dólar americano (base)',
      load: 'Carregando mais moedas…', ok: '{n} moedas adicionadas. Taxas da ExchangeRate-API.', fail: 'As moedas extras não estão disponíveis agora. A lista principal acima continua funcionando.', grp: 'Mais moedas (ExchangeRate-API)',
      stale: 'Aviso: estas taxas são de {d}. Confira uma fonte atual antes de usá-las.', wait: 'Carregando taxas…', off: 'Não foi possível carregar as taxas. Recarregue a página.', need: 'Este link usa uma moeda da lista ampliada. Toque em “Mais moedas” para carregá-la.'},
 zh: {ecb: '欧洲央行 {d} 参考汇率', peg: '固定汇率：1 美元 = {r}（{b}）', er: 'ExchangeRate-API，更新于 {d}', cross: '交叉汇率由 Calcrely 计算。', usd: '美元（基准）',
      load: '正在载入更多货币…', ok: '已添加 {n} 种货币。汇率来自 ExchangeRate-API。', fail: '更多货币暂时无法使用。上方的主要列表仍可正常使用。', grp: '更多货币（ExchangeRate-API）',
      stale: '注意：这些汇率的日期是 {d}。使用前请核对最新来源。', wait: '正在载入汇率…', off: '无法载入汇率，请刷新页面。', need: '此链接使用了扩展列表中的货币。请点击“更多货币”载入。'},
 ru: {ecb: 'справочный курс ЕЦБ на {d}', peg: 'фиксированный курс {r} за доллар США ({b})', er: 'ExchangeRate-API, обновлено {d}', cross: 'Кросс-курс рассчитан Calcrely.', usd: 'доллар США (база)',
      load: 'Загрузка других валют…', ok: 'Добавлено валют: {n}. Курсы от ExchangeRate-API.', fail: 'Другие валюты сейчас недоступны. Основной список выше работает.', grp: 'Другие валюты (ExchangeRate-API)',
      stale: 'Внимание: курсы на {d}. Сверьтесь с актуальным источником, прежде чем на них полагаться.', wait: 'Загрузка курсов…', off: 'Не удалось загрузить курсы. Обновите страницу.', need: 'В ссылке указана валюта из расширенного списка. Нажмите «Другие валюты», чтобы её загрузить.'}
};
const FX_BANK = {
 sama: {en: 'Saudi Central Bank', ar: 'البنك المركزي السعودي'}, cbuae: {en: 'Central Bank of the UAE', ar: 'مصرف الإمارات العربية المتحدة المركزي'},
 qcb: {en: 'Qatar Central Bank', ar: 'مصرف قطر المركزي'}, cbb: {en: 'Central Bank of Bahrain', ar: 'مصرف البحرين المركزي'},
 cbo: {en: 'Central Bank of Oman', ar: 'البنك المركزي العُماني'}, cbj: {en: 'Central Bank of Jordan', ar: 'البنك المركزي الأردني'}
};
const FX = {ecb: null, er: null, erDate: null, loading: false};
function fxL(){ return FX_T[pageLangCode()] ? pageLangCode() : 'en'; }
function fxT(k, v){ let s = FX_T[fxL()][k]; for(const x in (v || {})) s = s.replace('{' + x + '}', v[x]); return s; }
function fxLoc(){ return pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale(); }
function fxDate(iso){ try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}); } catch(_) { return iso; } }
function fxName(c){ try { const n = new Intl.DisplayNames([pageLangCode()], {type: 'currency'}).of(c); return n && n !== c ? n : ''; } catch(_) { return ''; } }
function fxPerUsd(c){
  if(c === 'USD') return 1;
  if(FX_PEG[c]) return FX_PEG[c][0];
  if(FX.ecb){ const u = FX.ecb.rates.USD; if(c === 'EUR') return 1 / u; if(FX.ecb.rates[c]) return FX.ecb.rates[c] / u; }
  if(FX.er && FX.er[c]) return FX.er[c];
  return null;
}
function fxSrcOf(c){
  if(c === 'USD') return '';
  if(FX_PEG[c]){ const b = FX_BANK[FX_PEG[c][1]]; return c + ': ' + fxT('peg', {r: (+FX_PEG[c][0].toFixed(6)).toLocaleString(fxLoc(), {maximumFractionDigits: 6}) + ' ' + c, b: b[fxL()] || b.en}); }
  if(c === 'EUR' || (FX.ecb && FX.ecb.rates[c])) return c + ': ' + fxT('ecb', {d: FX.ecb ? fxDate(FX.ecb.date) : '—'});
  if(FX.er && FX.er[c]) return c + ': ' + fxT('er', {d: FX.erDate || '—'});
  return '';
}
function fxBaseCodes(){ return [...new Set(['EUR', ...FX_ECB_CODES, ...Object.keys(FX_PEG)])].sort(); }
function fxOpt(c){ const o = document.createElement('option'); o.value = c; const n = fxName(c); o.textContent = n ? c + ' — ' + n : c; return o; }
function fxFill(sel){
  const keep = sel.value || sel.dataset.want || '';
  sel.innerHTML = '';
  fxBaseCodes().forEach(c => sel.appendChild(fxOpt(c)));
  if(FX.er){
    const base = new Set(fxBaseCodes()), g = document.createElement('optgroup'); g.label = fxT('grp');
    Object.keys(FX.er).filter(c => !base.has(c) && /^[A-Z]{3}$/.test(c)).sort().forEach(c => g.appendChild(fxOpt(c)));
    if(g.children.length) sel.appendChild(g);
  }
  if(keep && [...sel.options].some(o => o.value === keep)) sel.value = keep;
}
function calcFx(){
  const out = $('fxOut'); if(!out) return;
  const a = get('fxAmt'), f = $('fxFrom').value, t = $('fxTo').value, rf = fxPerUsd(f), rt = fxPerUsd(t);
  const note = $('fxSrc'), warn = $('fxStale');
  if(rf == null || rt == null){ out.textContent = '—'; setT('fxRate', '—'); setT('fxInv', '—'); note.textContent = FX.ecb === false ? fxT('off') : fxT('wait'); return; }
  const r = rt / rf, loc = fxLoc();
  const m = (v, c) => { try { return v.toLocaleString(loc, {style: 'currency', currency: c, currencyDisplay: 'code', maximumFractionDigits: Math.abs(v) < 1 && v ? 6 : undefined}); } catch(_) { return num(v) + ' ' + c; } };
  const s6 = v => v.toLocaleString(loc, {maximumSignificantDigits: 6});
  out.textContent = m(a * r, t);
  setT('fxRate', '1 ' + f + ' = ' + s6(r) + ' ' + t);
  setT('fxInv', '1 ' + t + ' = ' + s6(1 / r) + ' ' + f);
  const src = [fxSrcOf(f), fxSrcOf(t)].filter(Boolean);
  if(src.length === 2 && src[0].slice(5) === src[1].slice(5)) src.splice(0, 2, f + ', ' + t + src[0].slice(3));   /* same source: "EUR, JPY: ECB reference rate of …" */
  const ecbDirect = FX.ecb && ((f === 'EUR' && FX.ecb.rates[t]) || (t === 'EUR' && FX.ecb.rates[f]));   /* ECB publishes EUR rates directly */
  note.textContent = ((src.length ? src.join(' · ') + '. ' : '') + (f !== t && f !== 'USD' && t !== 'USD' && !ecbDirect ? fxT('cross') : '')).trim();
  const age = FX.ecb ? (Date.now() - Date.parse(FX.ecb.date + 'T16:00:00Z')) / 864e5 : 0;
  const usesEcb = [f, t].some(c => c === 'EUR' || (FX.ecb && FX.ecb.rates[c] && c !== 'USD'));
  warn.hidden = !(usesEcb && age > 6); if(!warn.hidden) warn.textContent = fxT('stale', {d: fxDate(FX.ecb.date)});
}
function fxSwap(){ const f = $('fxFrom'), t = $('fxTo'), v = f.value; f.value = t.value; t.value = v; calcFx(); f.dispatchEvent(new Event('change', {bubbles: true})); }
function fxEmbedded(){ try { return window.top !== window.self || /[?&]embed=/.test(location.search); } catch(_) { return true; } }
async function fxMore(){
  const btn = $('fxMore'), st = $('fxMoreNote'); if(!btn || FX.loading || FX.er) return;
  if(fxEmbedded()){ btn.hidden = true; return; }      /* ExchangeRate-API terms: no redistribution — never inside a frame/widget */
  FX.loading = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); st.textContent = fxT('load');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), 12000);
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', {signal: ctrl ? ctrl.signal : undefined, credentials: 'omit', referrerPolicy: 'no-referrer'});
    const d = await r.json();
    if(!r.ok || d.result !== 'success' || !d.rates || !(d.rates.EUR > 0)) throw new Error('data');
    FX.er = {}; for(const k in d.rates) if(d.rates[k] > 0 && isFinite(d.rates[k])) FX.er[k] = +d.rates[k];
    FX.erDate = new Date(d.time_last_update_unix * 1000).toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
    const base = new Set(fxBaseCodes()), n = Object.keys(FX.er).filter(c => !base.has(c)).length;
    ['fxFrom', 'fxTo'].forEach(id => fxFill($(id)));
    st.textContent = fxT('ok', {n}); btn.hidden = true; $('fxCredit').hidden = false;
    calcFx();
  } catch(_) {
    FX.er = null; st.textContent = fxT('fail'); btn.disabled = false;
  } finally { clearTimeout(timer); FX.loading = false; btn.removeAttribute('aria-busy'); }
}
function fxInit(){
  const box = $('fx'); if(!box) return;
  const d = FX_DEF[pageLangCode()] || FX_DEF.en;
  ['fxFrom', 'fxTo'].forEach((id, i) => { const s = $(id); fxFill(s); s.value = d[i]; });
  $('fxSwap').addEventListener('click', fxSwap);
  if(fxEmbedded()) $('fxMore').hidden = true; else $('fxMore').addEventListener('click', fxMore);
  /* shared link that needs an extended-list currency -> tell the visitor how to load it */
  const m = /^#fx\/(.+)$/.exec(location.hash);
  if(m){ const q = new URLSearchParams(m[1]), base = new Set(fxBaseCodes());
    const want = ['fxFrom', 'fxTo'].filter(id => q.get(id) && !base.has(q.get(id)));
    want.forEach(id => { $(id).dataset.want = q.get(id); });
    if(want.length && !fxEmbedded()) $('fxMoreNote').textContent = fxT('need'); }
  calcFx();
  fetch('/fx-rates.json', {cache: 'no-cache'}).then(r => { if(!r.ok) throw 0; return r.json(); })
    .then(j => { if(!j || !j.rates || !(j.rates.USD > 0)) throw 0; FX.ecb = j; calcFx(); })
    .catch(() => { FX.ecb = false; calcFx(); });
}
document.addEventListener('DOMContentLoaded', fxInit);
function ovFmt(d, long){ return new Intl.DateTimeFormat(ovLocale(), long === false ? {day:'numeric', month:'short'} : {weekday:'short', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(d); }
function ovAdd(d, n){ return new Date(d.getTime() + n * 86400000); }
function ovulationCalc(){
  if(!$('ovLmp')) return;
  const v = $('ovLmp').value, cyc = Math.round(get('ovCycle'));
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(v) || !(cyc >= 21 && cyc <= 45);
  const msg = $('ovMsg'); if(msg) msg.hidden = !bad;
  ['ovDay','ovWindow','ovNext','ovTest','ovDue'].forEach(id => { if(bad) setT(id, '—'); });
  const list = $('ovList'); if(bad){ if(list) list.innerHTML = ''; return; }
  const lmp = new Date(v + 'T00:00:00Z');
  const ov = ovAdd(lmp, cyc - 14);
  const short = { timeZone:'UTC', day:'numeric', month:'short' };
  const f2 = d => new Intl.DateTimeFormat(ovLocale(), short).format(d);
  setT('ovDay', ovFmt(ov));
  setT('ovWindow', ovFmt(ovAdd(ov, -5)) + ' – ' + ovFmt(ovAdd(ov, 1)));
  setT('ovNext', ovFmt(ovAdd(lmp, cyc)));
  setT('ovTest', ovFmt(ovAdd(lmp, cyc)));
  setT('ovDue', ovFmt(ovAdd(lmp, 280 + cyc - 28)));
  if(list){
    list.innerHTML = '';
    for(let k = 1; k <= 3; k++){
      const s = ovAdd(lmp, cyc * k), o = ovAdd(s, cyc - 14);
      const li = document.createElement('li');
      li.textContent = (list.dataset.period || 'Period') + ': ' + f2(s) + ' · ' + (list.dataset.fertile || 'Fertile') + ': ' + f2(ovAdd(o, -5)) + ' – ' + f2(ovAdd(o, 1)) + ' · ' + (list.dataset.ov || 'Ovulation') + ': ' + f2(o);
      list.appendChild(li);
    }
  }
}
function ovInit(){
  const el = $('ovLmp'); if(!el) return;
  if(!el.value){ const t = new Date(); t.setUTCDate(t.getUTCDate() - 10); el.value = t.toISOString().slice(0, 10); }
  ovulationCalc();
}
document.addEventListener('input', ovulationCalc);
document.addEventListener('change', ovulationCalc);
document.addEventListener('numera:languagechange', ovulationCalc);
window.addEventListener('DOMContentLoaded', ovInit);
document.addEventListener('numera:languagechange', () => { sleepCalc(); wkCalc(); durCalc(); });
const BTU_CHART = [[150, 5000], [250, 6000], [300, 7000], [350, 8000], [400, 9000], [450, 10000], [550, 12000], [700, 14000], [1000, 18000], [1200, 21000], [1400, 23000], [1500, 24000], [2000, 30000], [2500, 34000]];
const BTU_SPLIT = [9000, 12000, 18000, 24000, 30000, 36000];
function btuCalc(){
  if(!$('btuL')) return;
  const ids = ['btuArea', 'btuNeed', 'btuTon', 'btuUnitSize'];
  const ft = $('btuUnit').value === 'ft', L = get('btuL'), W = get('btuW');
  const people = Math.round(get('btuPeople')), sun = $('btuSun').value, kit = $('btuKitchen').checked;
  const sq = L * W * (ft ? 1 : 10.7639104), m2 = ft ? L * W / 10.7639104 : L * W;
  const msg = $('btuMsg');
  const bad = !(L > 0 && W > 0) || !(people >= 1 && people <= 50);
  if(bad || sq > 2500){ ids.forEach(i => setT(i, '—')); if(msg){ msg.textContent = bad ? (msg.dataset.err || '') : (msg.dataset.big || ''); } return; }
  if(msg) msg.textContent = '';
  let base = BTU_CHART.find(r => sq < r[0] || r[0] === 2500)[1];
  if(sun === 'shade') base *= 0.9; else if(sun === 'sunny') base *= 1.1;
  let need = Math.round(base + Math.max(0, people - 2) * 600 + (kit ? 4000 : 0));
  setT('btuArea', nwNum(m2, 1) + ' m² · ' + nwNum(sq, 0) + ' ft²');
  setT('btuNeed', nwNum(need, 0) + ' BTU/h');
  setT('btuTon', nwNum(need / 12000, 2));
  const u = $('btuUnitSize'), pick = BTU_SPLIT.find(s => s >= need);
  if(u) u.textContent = pick ? nwNum(pick, 0) + ' BTU/h (' + nwNum(pick / 12000, pick % 12000 ? 2 : 0) + ' ' + (u.dataset.ton || 'ton') + ')' : (u.dataset.more || '—');
}
function pdCalc(){
  if(!$('pdLmp')) return;
  const v = $('pdLmp').value, cyc = Math.round(get('pdCycle')), len = Math.round(get('pdLen')), ul = $('pdList');
  const ids = ['pdNext', 'pdEnd', 'pdOv', 'pdFert', 'pdDay'];
  const msg = $('pdMsg'), day = 86400000;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v) || !(cyc >= 20 && cyc <= 45) || !(len >= 1 && len <= 10)){
    ids.forEach(i => setT(i, '—')); if(ul) ul.innerHTML = ''; if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  const lmp = Date.parse(v + 'T00:00:00Z'), f = new Intl.DateTimeFormat(nwLoc(), {weekday:'short', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  const fs = new Intl.DateTimeFormat(nwLoc(), {day:'numeric', month:'short', timeZone:'UTC'});
  const D = t => f.format(new Date(t)), S = t => fs.format(new Date(t));
  /* first period start that is today or later */
  const today = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
  let k = 1; while(lmp + k * cyc * day < today - (len - 1) * day && k < 500) k++;
  const next = lmp + k * cyc * day, ov = next - 14 * day;
  setT('pdNext', D(next)); setT('pdEnd', D(next + (len - 1) * day));
  setT('pdOv', D(ov)); setT('pdFert', S(ov - 5 * day) + ' – ' + S(ov + day));
  const cd = $('pdDay'), dd = Math.floor((today - lmp) / day);
  if(cd) cd.textContent = dd < 0 ? '—' : (cd.dataset.tpl || 'Day {d} of {c}').replace('{d}', dd % cyc + 1).replace('{c}', cyc);
  if(ul){ ul.innerHTML = ''; for(let i = 0; i < 6; i++){ const s = next + i * cyc * day; const li = document.createElement('li'); li.textContent = S(s) + ' – ' + D(s + (len - 1) * day); ul.appendChild(li); } }
}
function pdaDays(v){
  const t = new Intl.NumberFormat(nwLoc(), {maximumFractionDigits: 1, numberingSystem: 'latn'}).format(v);
  if(pageLangCode() !== 'ar') return t + ' ' + tr('pdaDays');
  if(Math.round(v) !== v) return '\u2066' + t + '\u2069 يوم';
  return v === 0 ? '0 يوم' : v === 1 ? 'يوم واحد' : v === 2 ? 'يومان' : v <= 10 ? v + ' أيام' : v + ' يومًا';
}
function pdaCalc(){
  if(!$('pda')) return;
  const ids = ['pdaN', 'pdaAvg', 'pdaRng', 'pdaVar', 'pdaNext'], msg = $('pdaMsg'), btn = $('pdaUse'), day = 86400000;
  const ts = [...new Set([1, 2, 3, 4, 5, 6].map(i => $('pdaD' + i) && $('pdaD' + i).value).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v || '')))].map(v => Date.parse(v + 'T00:00:00Z')).sort((a, b) => a - b);
  const cyc = []; for(let i = 1; i < ts.length; i++) cyc.push(Math.round((ts[i] - ts[i - 1]) / day));
  if(cyc.length < 2){ ids.forEach(i => setT(i, '—')); if(btn) btn.hidden = true; if(msg) msg.textContent = ts.length ? (msg.dataset.few || '') : ''; return; }
  const avg = cyc.reduce((a, x) => a + x, 0) / cyc.length, a1 = Math.round(avg * 10) / 10, mn = Math.min(...cyc), mx = Math.max(...cyc);
  const f = new Intl.DateTimeFormat(nwLoc(), {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'});
  setT('pdaN', String(cyc.length)); setT('pdaAvg', pdaDays(a1));
  setT('pdaRng', pdaDays(mn) + ' – ' + pdaDays(mx)); setT('pdaVar', pdaDays(mx - mn));
  setT('pdaNext', f.format(new Date(ts[ts.length - 1] + Math.round(avg) * day)));
  if(msg) msg.textContent = (avg < 21 || avg > 35) ? (msg.dataset.out || '') : '';
  if(btn){ btn.hidden = !(Math.round(avg) >= 20 && Math.round(avg) <= 45); btn.dataset.v = String(Math.round(avg)); }
}
document.addEventListener('numera:languagechange', pdaCalc);
document.addEventListener('DOMContentLoaded', pdaCalc);
function alPay(P, r, n, B){ return r === 0 ? (P - B) / n : (P - B / Math.pow(1 + r, n)) * r / (1 - Math.pow(1 + r, -n)); }
function alCalc(){
  if(!$('alPrice')) return;
  /* upgraded 17 Dec 2026: trade-in, amount still owed on it, financed fees, (en) sales tax with full/after-trade-in basis,
     (ru) differentiated payments, yearly schedule. Every new field defaults to 0, so the original results are unchanged. */
  const price = get('alPrice'), down = get('alDown'), B = get('alBalloon'), rate = get('alRate'), yrs = get('alYears'), type = $('alType').value;
  const flat = type === 'flat', diff = type === 'diff', opt = id => $(id) && $(id).value !== '' ? get(id) : 0;
  const trade = opt('alTrade'), owed = opt('alOwed'), fees = opt('alFees'), taxR = opt('alTax'), after = $('alTaxBase') && $('alTaxBase').value === 'after';
  const ids = ['alMonthly', 'alFinanced', 'alInterest', 'alTotal', 'alApr', 'alTaxAmt'], msg = $('alMsg'), tb = $('alSched');
  const tax = taxR > 0 ? Math.max(0, after ? price - trade : price) * taxR / 100 : 0;
  const P = price - down - (trade - owed) + fees + tax, n = Math.round(yrs * 12), r = rate / 1200;
  if(!(price > 0) || down < 0 || B < 0 || trade < 0 || owed < 0 || fees < 0 || taxR < 0 || taxR > 30 || !(P > 0) || B >= P || rate < 0 || rate > 50 || !(n >= 1 && n <= 120)){
    ids.forEach(i => setT(i, '—')); if(tb) tb.innerHTML = ''; if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  let M, interest, first, last;
  const pp = (P - B) / n;
  if(flat){ interest = P * rate / 100 * (n / 12); M = (P + interest - B) / n; }
  else if(diff){ interest = 0; for(let k = 0; k < n; k++) interest += (P - k * pp) * r; first = pp + P * r; last = pp + (P - (n - 1) * pp) * r; M = (P - B + interest) / n; }
  else { M = alPay(P, r, n, B); interest = M * n + B - P; }
  setT('alMonthly', diff ? money(first) + ' → ' + money(last) : money(M)); setT('alFinanced', money(P)); setT('alInterest', money(interest));
  setT('alTotal', money(price + tax + fees + interest));
  setT('alApr', num(flat ? alApr(P, M, n, B) : rate, 2) + ' %');
  if($('alTaxAmt')) setT('alTaxAmt', money(tax));
  if(!tb) return;
  let bal = P, rows = '', yp = 0, yi = 0;
  for(let k = 1; k <= n; k++){
    let i, p;
    if(flat){ i = interest / n; p = pp; }
    else if(diff){ i = bal * r; p = pp; }
    else { i = bal * r; p = M - i; }
    if(k === n) p += B;
    bal -= p; yp += p; yi += i;
    if(k % 12 === 0 || k === n){
      const b = Math.abs(bal) < 0.005 ? 0 : bal;
      const w = v => num(Math.round(v), 0);
      rows += '<tr><td style="padding:3px 4px">' + Math.ceil(k / 12) + '</td><td>' + w(yp) + '</td><td>' + w(yi) + '</td><td>' + w(b) + '</td></tr>';
      yp = 0; yi = 0;
    }
  }
  tb.innerHTML = rows;
}
function ipToStr(x){ return [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join('.'); }
function ipCalc(){
  if(!$('ipAddr')) return;
  const ids = ['ipNet', 'ipBcast', 'ipMask', 'ipWild', 'ipFirst', 'ipLast', 'ipHosts', 'ipType', 'ipBin'], msg = $('ipMsg');
  let raw = $('ipAddr').value.trim(), cidr = Math.round(get('ipCidr'));
  const m = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\s*\/\s*(\d{1,2}))?$/);
  if(m && m[5] !== undefined) cidr = +m[5];
  if(!m || m.slice(1, 5).some(o => +o > 255) || !(cidr >= 0 && cidr <= 32) || $('ipCidr').value === ''){
    ids.forEach(i => setT(i, '—')); if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  const ip = ((+m[1] << 24) >>> 0) + (+m[2] << 16) + (+m[3] << 8) + +m[4];
  const mask = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0, net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - cidr);
  let first = net + 1, last = bc - 1, hosts = total - 2;
  if(cidr === 31){ first = net; last = bc; hosts = 2; } else if(cidr === 32){ first = net; last = net; hosts = 1; }
  setT('ipNet', ipToStr(net) + '/' + cidr); setT('ipBcast', cidr >= 31 ? '—' : ipToStr(bc));
  setT('ipMask', ipToStr(mask)); setT('ipWild', ipToStr(~mask >>> 0));
  setT('ipFirst', ipToStr(first)); setT('ipLast', ipToStr(last));
  setT('ipHosts', nwNum(hosts, 0) + ' / ' + nwNum(total, 0));
  const o1 = ip >>> 24, o2 = (ip >>> 16) & 255, t = $('ipType');
  const priv = o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168);
  const kind = priv ? 'priv' : o1 === 127 ? 'loop' : (o1 === 169 && o2 === 254) ? 'link' : o1 >= 224 && o1 <= 239 ? 'multi' : o1 >= 240 ? 'res' : 'pub';
  if(t) t.textContent = t.dataset[kind] || kind;
  setT('ipBin', [24, 16, 8, 0].map(s => ((mask >>> s) & 255).toString(2).padStart(8, '0')).join('.'));
}
function tzOffset(zone, t){
  const p = {}; new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'}).formatToParts(new Date(t)).forEach(x => p[x.type] = x.value);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(t / 1000) * 1000;
}
function tzOffStr(ms){ const s = ms < 0 ? '−' : '+', a = Math.abs(ms) / 60000; return 'UTC' + s + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''); }
function tzCalc(){
  if(!$('tzDate')) return;
  const v = $('tzDate').value, from = $('tzFrom').value, to = $('tzTo').value, ids = ['tzRes', 'tzDiff', 'tzFromOff', 'tzToOff'], ul = $('tzList');
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if(!m){ ids.forEach(i => setT(i, '—')); if(ul) ul.innerHTML = ''; return; }
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = wall - tzOffset(from, wall); t = wall - tzOffset(from, t);
  const f = z => new Intl.DateTimeFormat(nwLoc(), {timeZone: z, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(t));
  const oF = tzOffset(from, t), oT = tzOffset(to, t), d = (oT - oF) / 3600000;
  setT('tzRes', f(to)); setT('tzFromOff', tzOffStr(oF)); setT('tzToOff', tzOffStr(oT));
  setT('tzDiff', (d > 0 ? '+' : d < 0 ? '−' : '±') + nwNum(Math.abs(d), 2) + ' h');
  if(ul){ ul.innerHTML = ''; [...$('tzTo').options].forEach(o => { const li = document.createElement('li'); li.textContent = o.textContent + ': ' + f(o.value); if(o.value === to) li.className = 'sleep-best'; ul.appendChild(li); }); }
}
function lgCalc(){
  if(!$('lgX')) return;
  const ids = ['lgRes', 'lgLn', 'lgLog10', 'lgLog2', 'lgExp'], msg = $('lgMsg');
  const xs = $('lgX').value.trim(), bs = $('lgBase').value.trim().toLowerCase();
  const x = xs.toLowerCase() === 'e' ? Math.E : Number(xs.replace(',', '.')), b = bs === 'e' ? Math.E : Number(bs.replace(',', '.'));
  const g = y => { if(!isFinite(y)) return '—'; const r = Math.abs(y) >= 1e15 || (y !== 0 && Math.abs(y) < 1e-6) ? y.toExponential(10).replace(/\.?0+e/, 'e') : nwNum(y, 10); return r; };
  const okB = isFinite(b) && b > 0 && b !== 1 && bs !== '';
  if(!okB || !(isFinite(x) && x > 0) || xs === ''){
    ids.forEach(i => setT(i, '—'));
    if(msg) msg.textContent = !okB ? (msg.dataset.base || '') : (msg.dataset.x || '');
    if(okB && isFinite(x) && xs !== '') setT('lgExp', g(Math.pow(b, x)));
    return;
  }
  if(msg) msg.textContent = '';
  let r = Math.log(x) / Math.log(b); const ri = Math.round(r); if(Math.abs(r - ri) < 1e-12) r = ri;
  setT('lgRes', g(r)); setT('lgLn', g(Math.log(x))); setT('lgLog10', g(Math.log10(x))); setT('lgLog2', g(Math.log2(x)));
  setT('lgExp', g(Math.pow(b, x)));
}
function b3Init(){
  const p = $('pdLmp'); if(p && !p.value) p.value = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
  const z = $('tzDate'); if(z && !z.value){ const n = new Date(); z.value = new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
  btuCalc(); pdCalc(); alCalc(); ipCalc(); tzCalc(); lgCalc();
}
document.addEventListener('numera:languagechange', () => { btuCalc(); pdCalc(); alCalc(); ipCalc(); tzCalc(); lgCalc(); });
window.addEventListener('DOMContentLoaded', b3Init);
function dcaCalc(){
  if(!$('dcaStart')) return;
  const ids = ['dcaDate', 'dcaIso', 'dcaWeekday', 'dcaCal'], msg = $('dcaMsg');
  const a = dcnDate('dcaStart'), n = Math.round(+$('dcaN').value), sub = $('dcaDir').value === 'sub', work = $('dcaMode').value === 'work';
  if(a === null || !isFinite(n) || n < 0 || n > 100000 || $('dcaN').value === '') return b4Fail(ids, msg, 'x');
  const we = DCN_WE[$('dcaWeekend').value] || DCN_WE.satsun, DAY = 86400000, s = sub ? -1 : 1;
  let t = a;
  if(!work || !we.length) t = a + s * n * DAY;
  else { let left = n; while(left > 0){ t += s * DAY; if(!we.includes(new Date(t).getUTCDay())) left--; } }
  if(Math.abs(t) > 8.64e15) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const d = new Date(t), l = pageLangCode();
  let long, wd;
  try { long = new Intl.DateTimeFormat(l + '-u-nu-latn', {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}).format(d);
        wd = new Intl.DateTimeFormat(l, {timeZone: 'UTC', weekday: 'long'}).format(d); }
  catch(_) { long = d.toISOString().slice(0, 10); wd = String(d.getUTCDay()); }
  setT('dcaDate', long); setT('dcaIso', d.toISOString().slice(0, 10)); setT('dcaWeekday', wd);
  setT('dcaCal', (sub ? '−' : '') + nwNum(Math.round(Math.abs(t - a) / DAY), 0));
}
document.addEventListener('numera:languagechange', dcaCalc);
window.addEventListener('DOMContentLoaded', dcaCalc);
function uxFr(n, den){ const w = Math.floor(n / den), r = n % den; if(!r) return String(w); const g = uxGcd(r, den), f = (r / g) + '/' + (den / g); return w ? w + ' ' + f : f; }
function uxPace(sec){ const r = Math.round(sec), m = Math.floor(r / 60), s = r % 60; return m + ':' + String(s).padStart(2, '0'); }
function uxaCalc(){
  if(!$('uxa')) return; const cm = uxV('uxaCm'), den = +$('uxaPr').value, ids = ['uxaFr', 'uxaFtIn', 'uxaDec', 'uxaErr'];
  if(!(cm >= 0) || !isFinite(cm)) return uxDash(ids);
  const inch = cm / 2.54, n = Math.round(inch * den), ft = Math.floor(n / (12 * den)), e = (n / den - inch) * 25.4;
  setT('uxaFr', uxFr(n, den) + '″'); setT('uxaFtIn', ft + '′ ' + uxFr(n - ft * 12 * den, den) + '″'); setT('uxaDec', uxN(inch, 4) + ' in');
  setT('uxaErr', (e > 0.0005 ? '+' : e < -0.0005 ? '−' : '') + uxN(Math.abs(e), 2) + ' mm');
}
function uxbCalc(){
  if(!$('uxb')) return; const f = uxV('uxbFt'), ids = ['uxbFtIn', 'uxbIn', 'uxbM', 'uxbCm'];
  if(!(f >= 0) || !isFinite(f)) return uxDash(ids);
  const n = Math.round(f * 12 * 16), ft = Math.floor(n / 192);
  setT('uxbFtIn', ft + '′ ' + uxFr(n - ft * 192, 16) + '″'); setT('uxbIn', uxN(f * 12, 3) + ' in'); setT('uxbM', uxN(f * 0.3048, 4) + ' m'); setT('uxbCm', uxN(f * 30.48, 2) + ' cm');
}
function uxcCalc(){
  if(!$('uxc')) return; const m = uxV('uxcMin'), s0 = uxV('uxcSec'), s = isNaN(s0) ? 0 : s0, ids = ['uxcPace', 'uxcKmh', 'uxcMph', 'uxcMar'];
  const t = (isNaN(m) ? 0 : m) * 60 + s;
  if((isNaN(m) && isNaN(s0)) || m < 0 || s < 0 || !(t > 0) || !isFinite(t)) return uxDash(ids);
  const km = $('uxcDir').value === 'km', spk = km ? t : t / 1.609344, kmh = 3600 / spk;
  setT('uxcPace', km ? uxPace(t * 1.609344) + ' /mi' : uxPace(spk) + ' /km');
  setT('uxcKmh', uxN(kmh, 2) + ' km/h'); setT('uxcMph', uxN(kmh / 1.609344, 2) + ' mph'); setT('uxcMar', uxHMS(spk * 42.195));
}
function uxdCalc(){
  if(!$('uxd')) return; const st = uxV('uxdSt'), lb = uxV('uxdLb'), k = uxV('uxdKgIn');
  if((isNaN(st) && isNaN(lb)) || st < 0 || lb < 0) uxDash(['uxdKg', 'uxdTot']);
  else { const tot = (isNaN(st) ? 0 : st) * 14 + (isNaN(lb) ? 0 : lb); setT('uxdKg', uxN(tot * 0.45359237, 2) + ' kg'); setT('uxdTot', uxN(tot, 2) + ' lb'); }
  if(!(k >= 0) || !isFinite(k)) setT('uxdStLb', '—');
  else { const r = Math.round(k / 0.45359237 * 10) / 10, s = Math.floor(r / 14), rem = Math.round((r - s * 14) * 10) / 10; setT('uxdStLb', s + ' st ' + uxN(rem, 1) + ' lb'); }
}
function uxeCalc(){
  if(!$('uxe')) return; const f = uxV('uxeFt'), i = uxV('uxeIn'), ids = ['uxeCm', 'uxeM', 'uxeTot'];
  if((isNaN(f) && isNaN(i)) || f < 0 || i < 0) return uxDash(ids);
  const tot = (isNaN(f) ? 0 : f) * 12 + (isNaN(i) ? 0 : i);
  setT('uxeCm', uxN(tot * 2.54, 2) + ' cm'); setT('uxeM', uxN(tot * 0.0254, 4) + ' m'); setT('uxeTot', uxN(tot, 2) + ' in');
}
function uxfCalc(){
  if(!$('uxf')) return; const g = uxV('uxfG'), t = uxV('uxfT');
  if(!(g >= 0) || !isFinite(g)) uxDash(['uxfTroy', 'uxfDwt', 'uxfOz']);
  else { setT('uxfTroy', uxN(g / 31.1034768, 4) + ' oz t'); setT('uxfDwt', uxN(g / 1.55517384, 3) + ' dwt'); setT('uxfOz', uxN(g / 28.349523125, 4) + ' oz'); }
  setT('uxfTG', (t >= 0 && isFinite(t)) ? uxN(t * 31.1034768, 4) + ' g' : '—');
}
function uxgCalc(){
  if(!$('uxg')) return; const p = uxV('uxgP'), d = $('uxgDir').value, ids = ['uxgMain', 'uxgL', 'uxgUS', 'uxgUK'];
  if(!(p >= 0) || !isFinite(p)) return uxDash(ids);
  const L = d === 'usg' ? p / 3.785411784 : d === 'ukg' ? p / 4.54609 : p, us = L * 3.785411784, uk = L * 4.54609;
  setT('uxgMain', d === 'l' ? uxN(us, 3) + ' / US gal' : uxN(L, 3) + ' / L');
  setT('uxgL', uxN(L, 3)); setT('uxgUS', uxN(us, 3)); setT('uxgUK', uxN(uk, 3));
}
function uxhCalc(){
  if(!$('uxh')) return; const L = uxV('uxhL'), W = uxV('uxhW'), m = $('uxhU').value === 'm', ids = ['uxhArea', 'uxhYd2', 'uxhPer'];
  if(!(L > 0 && W > 0) || !isFinite(L * W)) return uxDash(ids);
  const a = L * W, m2 = m ? a : a * 0.09290304, ft2 = m2 / 0.09290304, p = 2 * (L + W);
  setT('uxhArea', m ? uxN(m2, 2) + ' m² = ' + uxN(ft2, 2) + ' ft²' : uxN(ft2, 2) + ' ft² = ' + uxN(m2, 2) + ' m²');
  setT('uxhYd2', uxN(ft2 / 9, 2) + ' yd²'); setT('uxhPer', m ? uxN(p, 2) + ' m = ' + uxN(p / 0.3048, 2) + ' ft' : uxN(p, 2) + ' ft = ' + uxN(p * 0.3048, 2) + ' m');
}
function uxiCalc(){
  if(!$('uxi')) return; const d = uxV('uxiD'), c = $('uxiDir').value === 'c', ids = ['uxiOut', 'uxiK', 'uxiAbs'];
  if(!isFinite(d)) return uxDash(ids);
  if(c){ setT('uxiOut', uxN(d * 1.8, 2) + ' °F'); setT('uxiK', uxN(d, 2) + ' K'); setT('uxiAbs', uxN(d * 1.8 + 32, 2) + ' °F'); }
  else { setT('uxiOut', uxN(d / 1.8, 2) + ' °C'); setT('uxiK', uxN(d / 1.8, 2) + ' K'); setT('uxiAbs', uxN((d - 32) / 1.8, 2) + ' °C'); }
}
function uxjTime(h){
  const t = Math.round(h * 60), H = Math.floor(t / 60), M = t % 60;
  if(pageLangCode() === 'ar'){
    const aH = H === 1 ? 'ساعة' : H === 2 ? 'ساعتان' : H <= 10 ? H + ' ساعات' : H + ' ساعة', aM = M === 1 ? 'دقيقة' : M === 2 ? 'دقيقتان' : M <= 10 ? M + ' دقائق' : M + ' دقيقة';
    return H && M ? aH + ' و' + aM : H ? aH : aM;
  }
  const a = H ? H + ' ' + tr('uxjH') : '', b = M || !H ? M + ' ' + tr('uxjM') : '';
  return (a + ' ' + b).trim();
}
function uxjCalc(){
  if(!$('uxj')) return; const D = uxV('uxjD'), S = uxV('uxjS'), dk = $('uxjDU').value === 'km', sk = $('uxjSU').value === 'kmh', ids = ['uxjT', 'uxjDec', 'uxjAlt', 'uxjDist'];
  if(!(D > 0 && S > 0) || !isFinite(D / S)) return uxDash(ids);
  const h = (dk ? D : D * 1.609344) / (sk ? S : S * 1.609344);
  setT('uxjT', uxjTime(h)); setT('uxjDec', uxN(h, 2) + ' ' + (pageLangCode() === 'ar' ? 'ساعة' : tr('uxjH')));
  setT('uxjAlt', sk ? uxN(S / 1.609344, 2) + ' mph' : uxN(S * 1.609344, 2) + ' km/h'); setT('uxjDist', dk ? uxN(D / 1.609344, 2) + ' mi' : uxN(D * 1.609344, 2) + ' km');
}
const UX_CALCS = {a: uxaCalc, b: uxbCalc, c: uxcCalc, d: uxdCalc, e: uxeCalc, f: uxfCalc, g: uxgCalc, h: uxhCalc, i: uxiCalc, j: uxjCalc};
function uxAll(){ Object.values(UX_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', uxAll);
document.addEventListener('DOMContentLoaded', uxAll);
function u3Hex(s){ const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim()); if(!m) return null; let h = m[1]; if(h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function u3ToHex(c){ return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function u3Lum(c){ const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function u3Ratio(a, b){ const x = u3Lum(a), y = u3Lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function u3Hsl(c){ const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if(mx !== mn){ const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function u3Rgb(h, s, l){ if(!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
function u3Ar(n, one, two, few, many){ return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
function ppvCalc(){
  if(!$('ppv')) return; const ids = ['ppvR', 'ppvN', 'ppvPPD', 'ppvV'], P = uxV('ppvP'), D = uxV('ppvD');
  if(!(P > 0 && D > 0)) return uxDash(ids);
  const K = 1 / Math.tan(Math.PI / 10800), dIn = $('ppvU').value === 'cm' ? D / 2.54 : D, R = K / P, N = K / dIn;
  setT('ppvR', uxN(R * 2.54, 1) + ' cm · ' + uxN(R, 1) + ' in'); setT('ppvN', uxN(N, 0) + ' PPI'); setT('ppvPPD', uxN(P * dIn * Math.tan(Math.PI / 180), 1)); setT('ppvV', tr(P >= N ? 'ppvYes' : 'ppvNo'));
}
function dtgCalc(){
  if(!$('dtg')) return; const ids = ['dtgU', 'dtgF', 'dtgf', 'dtgR', 'dtgd', 'dtgt'], d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(($('dtgD').value || '').trim()), t = /^(\d{1,2}):(\d{2})/.exec(($('dtgT').value || '').trim());
  let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){} setT('dtgZ', z || '—');
  if(!d) return uxDash(ids); const ms = new Date(+d[1], +d[2] - 1, +d[3], t ? +t[1] : 0, t ? +t[2] : 0, 0).getTime(); if(!isFinite(ms)) return uxDash(ids);
  const s = Math.floor(ms / 1000); setT('dtgU', String(s)); [['dtgF', 'F'], ['dtgf', 'f'], ['dtgR', 'R'], ['dtgd', 'd'], ['dtgt', 't']].forEach(([i, k]) => setT(i, '<t:' + s + ':' + k + '>'));
}
function stqCalc(){
  if(!$('stq')) return; const ids = ['stqN', 'stqPct', 'stqWk'], D = uxV('stqD'), L = uxV('stqL'), G = uxV('stqG');
  if(!(D > 0 && L > 0)) return uxDash(ids);
  const km = $('stqU').value === 'mi' ? D * 1.609344 : D, Lm = $('stqLU').value === 'in' ? L * 0.0254 : L / 100, N = km * 1000 / Lm;
  setT('stqN', uxN(Math.round(N), 0));
  if(G > 0){ const wk = G * 7 * Lm / 1000; setT('stqPct', u2P(N / G * 100, 0)); setT('stqWk', uxN(wk, 1) + ' km · ' + uxN(wk / 1.609344, 1) + ' mi'); } else { setT('stqPct', '—'); setT('stqWk', '—'); }
}
function prdCalc(){
  if(!$('prd')) return; const ids = ['prdA', 'prdG', 'prdAtm', 'prdPsi'], H = uxV('prdH');
  if(!(H >= 0) || !isFinite(H)) return uxDash(ids);
  const hm = $('prdU').value === 'ft' ? H * 0.3048 : H, g = ($('prdW').value === 'fresh' ? 1000 : 1025) * 9.80665 * hm, a = g + 101325;
  setT('prdA', u2F(a / 1e5, 3) + ' bar'); setT('prdG', u2F(g / 1e5, 3) + ' bar · ' + uxN(g / 1000, 1) + ' kPa'); setT('prdAtm', uxN(a / 101325, 3) + ' atm'); setT('prdPsi', uxN(a / 6894.757293168, 2) + ' psi');
}
function lgxCalc(){
  if(!$('lgx')) return; const ids = ['lgxX', 'lgxN', 'lgxP'], B = uxV('lgxB'), Y = uxV('lgxY'); u2Msg('lgx');
  if(isNaN(B) || isNaN(Y)) return uxDash(ids);
  if(!(B > 0 && B !== 1 && Y > 0)){ uxDash(ids); return u2Msg('lgx', tr('lgxErr')); }
  const x = Math.log(Y) / Math.log(B); setT('lgxX', uxN(x, 6));
  if(B > 1){ let n = Math.ceil(x - 1e-9); if(Math.pow(B, n) < Y * (1 - 1e-12)) n++; setT('lgxN', String(n).replace('-', '−')); setT('lgxP', uxN(Math.pow(B, n), 6)); } else { setT('lgxN', '—'); setT('lgxP', '—'); }
}
function hxkCalc(){
  if(!$('hxk')) return; const ids = ['hxkCmyk', 'hxkComp', 'hxkInv', 'hxkGray'], c = u3Hex($('hxkC').value);
  if(!c) return uxDash(ids);
  const mx = Math.max(...c), mn = Math.min(...c), K = 1 - mx / 255, p = v => Math.round(v * 100) + '%';
  const [C, M, Y] = c.map(v => K >= 1 ? 0 : (1 - v / 255 - K) / (1 - K));
  setT('hxkCmyk', 'C ' + p(C) + ' · M ' + p(M) + ' · Y ' + p(Y) + ' · K ' + p(K)); setT('hxkComp', u3ToHex(c.map(v => mx + mn - v))); setT('hxkInv', u3ToHex(c.map(v => 255 - v)));
  const g = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; setT('hxkGray', u3ToHex([g, g, g]));
}
function bflCalc(){
  if(!$('bfl')) return; const ids = ['bflBF', 'bflM3', 'bflFt3', 'bflPBF', 'bflPM3'], V = uxV('bflV'), P = uxV('bflP'), BFm3 = 0.002359737216;
  if(!(V > 0)) return uxDash(ids);
  const f = {m3: 1 / BFm3, bf: 1, ft3: 12}[$('bflU').value], bf = V * f;
  setT('bflBF', uxN(bf, 2)); setT('bflM3', uxN(bf * BFm3, 4)); setT('bflFt3', uxN(bf / 12, 3));
  if(P > 0){ setT('bflPBF', u2F(P / f, 2)); setT('bflPM3', u2F(P / f / BFm3, 2)); } else { setT('bflPBF', '—'); setT('bflPM3', '—'); }
}
function ccfCalc(){
  if(!$('ccf')) return; const ids = ['ccfS', 'ccfSR', 'ccfNow'], t = u3Hex($('ccfT').value), b = u3Hex($('ccfB').value), T = +$('ccfL').value; u2Msg('ccf');
  if(!t || !b) return uxDash(ids);
  const r0 = u3Ratio(t, b), R = x => uxN(Math.floor(x * 100 + 1e-9) / 100, 2) + ':1'; setT('ccfNow', R(r0));
  if(r0 >= T){ setT('ccfS', u3ToHex(t)); setT('ccfSR', R(r0)); return; }
  const [h, s, l] = u3Hsl(t), dark = u3Lum(b) > 0.18, dirs = dark ? [-1, 1] : [1, -1];
  for(const dir of dirs){ for(let k = 1; k <= 1000; k++){ const L = l + dir * k / 1000; if(L < 0 || L > 1) break; const c = u3Rgb(h, s, L).map(Math.round), r = u3Ratio(c, b);
    if(r >= T){ setT('ccfS', u3ToHex(c)); setT('ccfSR', R(r)); return; } } }
  setT('ccfS', '—'); setT('ccfSR', '—'); u2Msg('ccf', tr('ccfErr'));
}
function cdbCalc(){
  if(!$('cdb')) return; const ids = ['cdbN', 'cdbDate', 'cdbWk', 'cdbAge'], m = +$('cdbM').value, d = uxV('cdbD'), Y = uxV('cdbY');
  if(!(d >= 1 && d <= 31 && d % 1 === 0)) return uxDash(ids);
  const now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); let T = null, y;
  for(y = now.getFullYear(); y <= now.getFullYear() + 8; y++){ const u = Date.UTC(y, m - 1, d); if(new Date(u).getUTCDate() === d && u >= t0){ T = u; break; } }
  if(T === null) return uxDash(ids);
  const n = Math.round((T - t0) / 86400000), w = Math.floor(n / 7), r = n % 7, ar = pageLangCode() === 'ar';
  setT('cdbN', n === 0 ? tr('cdbToday') : uxN(n, 0));
  setT('cdbDate', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(T)));
  if(ar){ const a = w ? u3Ar(w, 'أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعًا') : '', b2 = r || !w ? (r === 0 ? '0 يوم' : u3Ar(r, 'يوم', 'يومان', 'أيام', 'يومًا')) : ''; setT('cdbWk', a && b2 ? a + ' و' + b2 : a || b2); }
  else setT('cdbWk', (w ? w + ' ' + tr('cdbW') + ' ' : '') + (r || !w ? r + ' ' + tr('cdbDd') : '').trim());
  setT('cdbAge', Y > 0 && Y <= y ? String(y - Y) : '—');
}
function trsCalc(){
  if(!$('trs')) return; const ids = ['trsS', 'trsAB', 'trsArea', 'trsP'], a = uxV('trsA'), b = uxV('trsB'), C = uxV('trsC');
  if(!(a > 0 && b > 0 && C > 0 && C < 180)) return uxDash(ids);
  const cr = C * Math.PI / 180, c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(cr)), A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180 / Math.PI;
  setT('trsS', uxN(c, 4)); setT('trsAB', uxN(A, 2) + '° · ' + uxN(180 - A - C, 2) + '°'); setT('trsArea', uxN(0.5 * a * b * Math.sin(cr), 4)); setT('trsP', uxN(a + b + c, 4));
}
const U3_CALCS = {ppv: ppvCalc, dtg: dtgCalc, stq: stqCalc, prd: prdCalc, lgx: lgxCalc, hxk: hxkCalc, bfl: bflCalc, ccf: ccfCalc, cdb: cdbCalc, trs: trsCalc};
function u3All(){ Object.values(U3_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
const U4_UNITS = {kwh: {ru: 'кВт·ч'}, gb: {fr: 'Go', ru: 'ГБ'}, mb: {fr: 'Mo', ru: 'МБ'}};
function u4U(k){ const m = U4_UNITS[k] || {}; return m[pageLangCode()] || {kwh: 'kWh', gb: 'GB', mb: 'MB'}[k]; }
function u4Big(x){ const a = Math.abs(x); if(a !== 0 && (a >= 1e15 || a < 1e-6)){ const p = x.toExponential(6).replace(/\.?0+e/, 'e').split('e'), d = (p[0].split('.')[1] || '').length, sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); return '\u2066' + uxN(+p[0], d) + ' × 10' + sup + '\u2069'; } return uxN(x, 6); }
function u4Sep(){ return uxN(1.5, 1).indexOf(',') >= 0 ? (pageLangCode() === 'fr' ? '\u202f; ' : '; ') : ', '; }
function enbCalc(){
  if(!$('enb')) return; const ids = ['enbM', 'enbK', 'enbDay', 'enbY'], W = uxV('enbW'), H = uxV('enbH'), P = uxV('enbP');
  if(!(W > 0 && H > 0 && H <= 24 && P >= 0)) return uxDash(ids);
  const k = W * H / 1000, c = k * P;
  setT('enbK', uxN(k, 3) + ' ' + u4U('kwh')); setT('enbDay', u2F(c, 2)); setT('enbM', u2F(c * 30, 2)); setT('enbY', u2F(c * 365, 2));
}
function pydCalc(){
  if(!$('pyd')) return; const ids = ['pydD', 'pydM', 'pydDel', 'pydAng'], v = ['pydX1', 'pydY1', 'pydX2', 'pydY2'].map(uxV);
  if(v.some(x => !isFinite(x))) return uxDash(ids);
  const dx = v[2] - v[0], dy = v[3] - v[1], s = u4Sep();
  setT('pydD', uxN(Math.hypot(dx, dy), 6)); setT('pydM', '(' + uxN((v[0] + v[2]) / 2, 6) + s + uxN((v[1] + v[3]) / 2, 6) + ')');
  setT('pydDel', 'Δx = ' + uxN(dx, 6) + ' · Δy = ' + uxN(dy, 6)); setT('pydAng', (dx || dy) ? uxN(Math.atan2(dy, dx) * 180 / Math.PI, 2) + '°' : '—');
}
function ciaCalc(){
  if(!$('cia')) return; const ids = ['ciaL', 'ciaS', 'ciaC', 'ciaSeg'], r = uxV('ciaR'), A = uxV('ciaA');
  if(!(r > 0 && A > 0 && A <= 360)) return uxDash(ids);
  const t = A * Math.PI / 180, S = 0.5 * r * r * t;
  setT('ciaL', uxN(r * t, 4)); setT('ciaS', uxN(S, 4)); setT('ciaC', uxN(2 * r * Math.sin(t / 2), 4)); setT('ciaSeg', uxN(S - 0.5 * r * r * Math.sin(t), 4));
}
function wgsCalc(){
  if(!$('wgs')) return; const ids = ['wgsMo', 'wgsWk', 'wgsTwo', 'wgsPct'], T = uxV('wgsT'), S = isFinite(uxV('wgsS')) ? uxV('wgsS') : 0, M = uxV('wgsM');
  if(!(T > 0 && S >= 0 && M >= 1)) return uxDash(ids);
  const mo = Math.max(0, T - S) / M;
  setT('wgsMo', u2F(mo, 2)); setT('wgsWk', u2F(mo * 12 / 52, 2)); setT('wgsTwo', u2F(mo / 2, 2)); setT('wgsPct', u2P(Math.min(100, S / T * 100), 1));
}
function ipdCalc(){
  if(!$('ipd')) return; const ids = ['ipdC', 'ipdM', 'ipdU', 'ipdN'], H = uxV('ipdH'), P = uxV('ipdP');
  if(!(H >= 1 && H <= 2147483646 && Number.isInteger(H))) return uxDash(ids);
  const bits = Math.ceil(Math.log2(H + 2) - 1e-12), p = 32 - bits, m = [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, p - i * 8)); return 256 - Math.pow(2, 8 - b); });
  setT('ipdC', '/' + p); setT('ipdM', m.join('.')); setT('ipdU', uxN(Math.pow(2, bits) - 2, 0));
  setT('ipdN', (Number.isInteger(P) && P >= 0 && P <= 30) ? uxN(p >= P ? Math.pow(2, p - P) : 0, 0) : '—');
}
function dcpCalc(){
  if(!$('dcp')) return; const ids = ['dcpP', 'dcpO', 'dcpE', 'dcpZ'], N = uxV('dcpN'), S = uxV('dcpS'), K = uxV('dcpK');
  if(!(Number.isInteger(N) && N >= 1 && N <= 1000 && Number.isInteger(S) && S >= 2 && S <= 1000 && Number.isInteger(K) && K >= 0 && K <= N)) return uxDash(ids);
  const p = 1 / S, lr = Math.log(p / (1 - p)); let lp = N * Math.log(1 - p), P = 0;
  for(let i = 0; i <= N; i++){ if(i >= K) P += Math.exp(lp); lp += Math.log((N - i) / (i + 1)) + lr; }
  P = Math.min(1, P); const Z = Math.pow(1 - p, N), d = x => x > 0 && x < 0.01 ? 6 : 2;
  setT('dcpP', u2P(P * 100, d(P * 100))); setT('dcpO', P > 0 ? uxN(1 / P, 2) : '—'); setT('dcpE', uxN(N / S, 2)); setT('dcpZ', u2P(Z * 100, d(Z * 100)));
}
function exhCalc(){
  if(!$('exh')) return; const ids = ['exhX', 'exhLo', 'exhHi', 'exhL'], b = uxV('exhB'), y = uxV('exhY');
  if(!(b > 0 && b !== 1 && y > 0)) return uxDash(ids);
  let x = Math.log(y) / Math.log(b); if(Math.abs(x - Math.round(x)) < 1e-9) x = Math.round(x);
  const lo = Math.floor(x), hi = Number.isInteger(x) ? x + 1 : Math.ceil(x), bs = uxN(b, 6), pw = n => bs + '^' + uxN(n, 0).replace('−', '-').replace('-', '−') + ' = ' + u4Big(Math.pow(b, n));
  setT('exhX', uxN(x, 6)); setT('exhLo', pw(lo)); setT('exhHi', pw(hi)); setT('exhL', uxN(Math.log10(y), 6));
}
function fdpCalc(){
  if(!$('fdp')) return; const ids = ['fdpM', 'fdpK', 'fdpF', 'fdpS'], A = uxV('fdpA'), P = uxV('fdpP'), u = {fed: 4200, kir: 175, m2: 1}[$('fdpU').value];
  if(!(A > 0 && P > 0 && u)) return uxDash(ids);
  const pm = P / (A * u);
  setT('fdpM', u2F(pm, 2)); setT('fdpK', u2F(pm * 175, 2)); setT('fdpF', u2F(pm * 4200, 2)); setT('fdpS', u2F(pm * 175 / 24, 2));
}
function rpsCalc(){
  if(!$('rps')) return; const ids = ['rpsR', 'rpsT', 'rpsF', 'rpsX'], A = uxV('rpsA'), V = uxV('rpsV'), Wv = uxV('rpsW'), W = isFinite(Wv) ? Wv : 0, u = $('rpsU').value;
  if(!(A > 0 && V >= 0 && W >= 0 && W <= 100) || (u === 'deg' && V >= 90)) return uxDash(ids);
  const f = u === 'deg' ? 1 / Math.cos(V * Math.PI / 180) : Math.sqrt(1 + Math.pow(V / (u === 'x12' ? 12 : 100), 2)), R = A * f;
  setT('rpsR', u2F(R, 2)); setT('rpsT', u2F(R * (1 + W / 100), 2)); setT('rpsF', uxN(f, 4)); setT('rpsX', u2P((f - 1) * 100, 2));
}
function bwdCalc(){
  if(!$('bwd')) return; const ids = ['bwdMo', 'bwdHr', 'bwdDay', 'bwdMin'], S = uxV('bwdS'), H = uxV('bwdH'), D = uxV('bwdD');
  if(!(S > 0 && H > 0 && H <= 24 && D >= 1)) return uxDash(ids);
  const hr = S * 3600 / 8 / 1000, G = ' ' + u4U('gb');
  setT('bwdHr', uxN(hr, 2) + G); setT('bwdDay', uxN(hr * H, 2) + G); setT('bwdMo', uxN(hr * H * D, 2) + G); setT('bwdMin', uxN(S * 60 / 8, 2) + ' ' + u4U('mb'));
}
const U4_CALCS = {enb: enbCalc, pyd: pydCalc, cia: ciaCalc, wgs: wgsCalc, ipd: ipdCalc, dcp: dcpCalc, exh: exhCalc, fdp: fdpCalc, rps: rpsCalc, bwd: bwdCalc};
function u4All(){ Object.values(U4_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u4All);
document.addEventListener('DOMContentLoaded', u4All);
function u5Sup(n){ return String(n).replace('−', '-').split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join(''); }
function u5SciLog(lg, sig){ const k = Math.floor(lg + 1e-12); let c = Math.pow(10, lg - k), e = k; c = Number(c.toPrecision(sig)); if(c >= 10){ c /= 10; e++; } return uxN(c, sig - 1) + ' × 10' + u5Sup(e); }
function dnbCalc(){
  if(!$('dnb')) return; const ids = ['dnbV', 'dnbI', 'dnbFix', 'dnbX'], L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const toks = String($('dnbL').value || '').toUpperCase().split(/[\s,;]+/).map(t => t.replace(/[.\-]/g, '')).filter(Boolean);
  if(!toks.length) return uxDash(ids);
  let v = 0, w = 0, x = 0; const fix = [];
  toks.forEach(t => { const m = /^([XYZ])?(\d+)([A-Z])?$/.exec(t);
    if(!m || (m[1] ? m[2].length !== 7 : m[2].length > 8)){ x++; return; }
    const body = m[1] ? m[1] + m[2] : m[2].padStart(8, '0'), k = L[Number((m[1] ? String('XYZ'.indexOf(m[1])) : '') + m[2]) % 23];
    if(m[3] === k) v++; else { w++; fix.push(t + ' → ' + body + k); } });
  setT('dnbV', uxN(v, 0)); setT('dnbI', uxN(w, 0)); setT('dnbX', uxN(x, 0)); setT('dnbFix', fix.length ? fix.slice(0, 3).join(' · ') + (fix.length > 3 ? ' …' : '') : '—');
}
function hsgCalc(){
  if(!$('hsg')) return; const ids = ['hsgB', 'hsgS', 'hsgTot', 'hsgG'], C = uxV('hsgC'), T = uxV('hsgT'), R = uxV('hsgR'), Y = uxV('hsgY');
  if(!(C > 0 && T >= 0 && T <= 100 && R > -100 && R <= 100 && Number.isInteger(Y) && Y >= 1 && Y <= 100)) return uxDash(ids);
  const r = R / 100, B = Math.abs(r) < 1e-12 ? C * Y : C * (Math.pow(1 + r, Y) - 1) / r;
  setT('hsgB', u2F(B, 2)); setT('hsgS', u2F(C * T / 100, 2)); setT('hsgTot', u2F(C * T / 100 * Y, 2)); setT('hsgG', u2F(B - C * Y, 2));
}
function mlvCalc(){
  if(!$('mlv')) return; const ids = ['mlvM', 'mlvC', 'mlvFu', 'mlvK'], F = uxV('mlvF'), E = uxV('mlvE'), Ov = uxV('mlvO'), O = isFinite(Ov) ? Ov : 0, R = uxV('mlvR');
  if(!(F > 0 && E > 0 && O >= 0 && R >= 0)) return uxDash(ids);
  const fu = F / E, c = fu + O, m = R - c;
  setT('mlvFu', u2F(fu, 3)); setT('mlvC', u2F(c, 3)); setT('mlvM', u2F(m, 3)); setT('mlvK', u2F(m * 1000, 2));
}
function pwcCalc(){
  if(!$('pwc')) return; const ids = ['pwcT', 'pwcB', 'pwcN', 'pwcW'], Ln = uxV('pwcL'), S = Number($('pwcS').value), G = Number($('pwcG').value);
  if(!(Number.isInteger(Ln) && Ln >= 1 && Ln <= 256 && S > 1 && G > 0)) return uxDash(ids);
  const lgN = Ln * Math.log10(S), U = (tr('pwcU') || 'seconds|minutes|hours|days|years').split('|'), YS = 31557600;
  const fmt = lg => { const f = v => uxN(v, v < 10 ? 2 : v < 100 ? 1 : 0);
    if(lg < Math.log10(60)) return f(Math.pow(10, lg)) + ' ' + U[0];
    if(lg < Math.log10(3600)) return f(Math.pow(10, lg) / 60) + ' ' + U[1];
    if(lg < Math.log10(86400)) return f(Math.pow(10, lg) / 3600) + ' ' + U[2];
    if(lg < Math.log10(YS)) return f(Math.pow(10, lg) / 86400) + ' ' + U[3];
    const ly = lg - Math.log10(YS); return (ly < 9 ? f(Math.pow(10, ly)) : u5SciLog(ly, 3)) + ' ' + U[4]; };
  const lgAvg = lgN - Math.log10(2) - Math.log10(G);
  setT('pwcB', uxN(Ln * Math.log2(S), 1)); setT('pwcN', lgN < 6 ? uxN(Math.round(Math.pow(10, lgN)), 0) : u5SciLog(lgN, 3)); setT('pwcT', fmt(lgAvg)); setT('pwcW', fmt(lgAvg + Math.log10(2)));
}
function xpaCalc(){
  if(!$('xpa')) return; const ids = ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'], a = uxV('xpaA'), e = uxV('xpaE'), b = uxV('xpaB'), f = uxV('xpaF'), op = $('xpaO').value;
  if(![a, b].every(isFinite) || !Number.isInteger(e) || !Number.isInteger(f) || Math.abs(e) > 300 || Math.abs(f) > 300 || (op === 'div' && b === 0)) return uxDash(ids);
  let c, x;
  if(op === 'mul'){ c = a * b; x = e + f; } else if(op === 'div'){ c = a / b; x = e - f; }
  else { x = Math.max(e, f); c = a * Math.pow(10, e - x) + (op === 'sub' ? -1 : 1) * b * Math.pow(10, f - x); }
  if(c === 0 || !isFinite(c)){ if(c === 0){ ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'].forEach(i => setT(i, '0')); return; } return uxDash(ids); }
  const k = Math.floor(Math.log10(Math.abs(c))); c = Number((c / Math.pow(10, k)).toPrecision(10)); x += k; if(Math.abs(c) >= 10){ c = Number((c / 10).toPrecision(10)); x++; }
  const x3 = Math.floor(x / 3) * 3, ce = Number((c * Math.pow(10, x - x3)).toPrecision(10));
  setT('xpaR', uxN(c, 9) + ' × 10' + u5Sup(x)); setT('xpaEn', String(c) + 'E' + x); setT('xpaEng', uxN(ce, 9) + ' × 10' + u5Sup(x3));
  setT('xpaD', x >= -12 && x <= 21 ? new Intl.NumberFormat(nwLoc(), {maximumSignificantDigits: 10, maximumFractionDigits: 20, numberingSystem: 'latn'}).format(Number(c + 'e' + x)).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−') : '—');
}
function sqbCalc(){
  if(!$('sqb')) return; const ids = ['sqbN', 'sqbT', 'sqbCov', 'sqbL'], A = uxV('sqbA'), C = uxV('sqbC'), Wv = uxV('sqbW'), W = isFinite(Wv) ? Wv : 0, P = uxV('sqbP');
  if(!(A > 0 && C > 0 && W >= 0 && W <= 100)) return uxDash(ids);
  const need = A * (1 + W / 100), n = Math.ceil(need / C - 1e-9);
  setT('sqbN', uxN(n, 0)); setT('sqbT', P >= 0 ? u2F(n * P, 2) : '—'); setT('sqbCov', uxN(n * C, 2)); setT('sqbL', uxN(n * C - need, 2));
}
function mlrCalc(){
  if(!$('mlr')) return; const ids = ['mlrV', 'mlrF', 'mlrL', 'mlrA'], box = $('mlr');
  if(box && box.dataset && !box.dataset.u5){ box.dataset.u5 = '1'; if(pageLangCode() !== 'en' && $('mlrU').value === 'imp' && uxV('mlrD') === 6 && uxV('mlrH') === 3){ $('mlrU').value = 'met'; $('mlrD').value = '2'; $('mlrH').value = '8'; } }
  const met = $('mlrU').value === 'met', D = uxV('mlrD'), Iv = uxV('mlrI'), I = isFinite(Iv) ? Iv : 0, H = uxV('mlrH');
  if(!(D > 0 && I >= 0 && I < D && H > 0)) return uxDash(ids);
  const area = Math.PI / 4 * (D * D - I * I), vol = area * H / (met ? 100 : 12), ft3 = met ? vol / 0.028316846592 : vol, l = met ? vol * 1000 : vol * 28.316846592;
  setT('mlrV', met ? uxN(vol, 3) + ' m³' : uxN(vol / 27, 2) + ' yd³'); setT('mlrF', uxN(ft3, 2) + ' ft³'); setT('mlrL', uxN(l, 1) + ' ' + u5L()); setT('mlrA', uxN(area, 2) + (met ? ' m²' : ' ft²'));
}
function crpCalc(){
  if(!$('crp')) return; const ids = ['crpM', 'crpU', 'crpN', 'crpI'], B = uxV('crpB'), L = uxV('crpL'), T = uxV('crpT'), P = uxV('crpP'), Av = uxV('crpA'), A = isFinite(Av) ? Av : 0;
  if(!(B >= 0 && L > 0 && T >= 0 && T <= 100 && P > 0 && A >= 0 && A <= 100)) return uxDash(ids);
  const tgt = T / 100 * L; setT('crpU', u2P(B / L * 100, 1)); setT('crpN', u2F(Math.max(0, B - tgt), 2));
  if(B <= tgt){ setT('crpM', '0'); setT('crpI', u2F(0, 2)); return; }
  let bal = B, m = 0, sum = 0;
  while(bal > tgt + 1e-9 && m < 1200){ const i = bal * A / 1200; if(P <= i){ m = -1; break; } bal = bal + i - P; sum += i; m++; }
  if(m < 0 || m >= 1200){ setT('crpM', '—'); setT('crpI', '—'); return; }
  setT('crpM', uxN(m, 0)); setT('crpI', u2F(sum, 2));
}
function mtdCalc(){
  if(!$('mtd')) return; const ids = ['mtdD', 'mtdH', 'mtdM', 'mtdP'], pm = id => { const t = /^(\d{1,2}):(\d{2})/.exec(($(id).value || '').trim()); return t && +t[1] < 24 && +t[2] < 60 ? +t[1] * 60 + +t[2] : NaN; };
  const s = pm('mtdS'), e = pm('mtdE'), Bv = uxV('mtdB'), B = isFinite(Bv) ? Bv : 0, R = uxV('mtdR');
  if(!(isFinite(s) && isFinite(e) && B >= 0)) return uxDash(ids);
  let d = e - s; if(d < 0) d += 1440; const w = d - B;
  if(!(d > 0 && w > 0)) return uxDash(ids);
  setT('mtdD', Math.floor(w / 60) + ':' + String(Math.round(w % 60)).padStart(2, '0')); setT('mtdH', u2F(w / 60, 2)); setT('mtdM', uxN(w, 0)); setT('mtdP', R > 0 ? u2F(w / 60 * R, 2) : '—');
}
function dnmCalc(){
  if(!$('dnm')) return; const ids = ['dnmD', 'dnmM', 'dnmV', 'dnmW'], d1 = uxV('dnmD1'), v1 = uxV('dnmV1'), d2 = uxV('dnmD2'), v2 = uxV('dnmV2');
  if(!(d1 > 0 && d2 > 0 && v1 >= 0 && v2 >= 0 && v1 + v2 > 0)) return uxDash(ids);
  const m = d1 * v1 + d2 * v2, V = v1 + v2;
  setT('dnmD', uxN(m / V, 4)); setT('dnmM', uxN(m, 2)); setT('dnmV', uxN(V, 2)); setT('dnmW', u2P(d1 * v1 / m * 100, 2));
}
const U5_CALCS = {dnb: dnbCalc, hsg: hsgCalc, mlv: mlvCalc, pwc: pwcCalc, xpa: xpaCalc, sqb: sqbCalc, mlr: mlrCalc, crp: crpCalc, mtd: mtdCalc, dnm: dnmCalc};
function u5All(){ Object.values(U5_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u5All);
document.addEventListener('DOMContentLoaded', u5All);
function u7Iso(t){ return '\u2066' + t + '\u2069'; }
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
function u7AgeYM(a){ const m = Math.round(a * 12); return u6YM(Math.floor(m / 12), m % 12) || u6YM(0, 0) || '0'; }
function dgpCalc(){
  if(!$('dgp')) return; const ids = ['dgpE', 'dgpV', 'dgpR'], H = uxV('dgpH'); u2Msg('dgp');
  if(!(H > 0 && H <= 130)) return uxDash(ids);
  const e = Math.exp((H - 31) / 16), v = H <= 15 ? H / 15 : H <= 24 ? 1 + (H - 15) / 9 : 2 + (H - 24) / 5;
  if(v > 20 || e > 20) u2Msg('dgp', tr('dgpBig'));
  setT('dgpE', e > 20 ? '—' : u7AgeYM(e)); setT('dgpV', v > 20 ? '—' : u7AgeYM(v)); setT('dgpR', e > 20 ? '—' : uxN(16 / e, 1));
}
function u7C(n, k){ if(k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for(let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
function lodCalc(){
  if(!$('lod')) return; const ids = ['lodO', 'lodP', 'lodA'], N = uxV('lodN'), K = uxV('lodK'), M = uxV('lodM');
  if(!([N, K, M].every(Number.isInteger) && N >= 1 && N <= 1000 && K >= 1 && K <= N && M >= 0 && M <= K)) return uxDash(ids);
  const T = u7C(N, K), p = u7C(K, M) * u7C(N - K, K - M) / T; let a = 0; for(let j = M; j <= K; j++) a += u7C(K, j) * u7C(N - K, K - j) / T;
  const f = q => q <= 0 ? '—' : tr('lodIn').replace('{x}', u7Iso(uxN(1 / q, 1 / q < 1000 ? 2 : 0)));
  setT('lodO', f(p)); setT('lodP', p > 0 ? u2P(Number((p * 100).toPrecision(4)), 12) : '—'); setT('lodA', f(a));
}
function cybCalc(){
  if(!$('cyb')) return; const ids = ['cybW', 'cybMt', 'cybB', 'cybTr'], V = uxV('cybV'), D = +$('cybM').value, Bs = uxV('cybBs'), T = uxV('cybT');
  if(!(V > 0 && D > 0 && Bs > 0 && T > 0)) return uxDash(ids);
  const lb = V * D; setT('cybW', uxN(lb / 2000, 2)); setT('cybMt', uxN(lb * 0.45359237 / 1000, 2)); setT('cybB', uxN(Math.ceil(V * 27 / Bs - 1e-9), 0)); setT('cybTr', uxN(Math.ceil(V / T - 1e-9), 0));
}
function gdlCalc(){
  if(!$('gdl')) return; const ids = ['gdlA', 'gdlO', 'gdlC', 'gdlR'], g = dsParse($('gdlG').value, u7Comma()), K = uxV('gdlK'), low = $('gdlD').value === 'low';
  if(!g || !(Number.isInteger(K) && K >= 0 && g.length - K >= 1)) return uxDash(ids);
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length, s = g.map((x, i) => [x, i]).sort((a, b) => low ? b[0] - a[0] : a[0] - b[0]), drop = s.slice(0, K), keep = s.slice(K).map(x => x[0]);
  const o = avg(g), n = avg(keep), c = n - o;
  setT('gdlA', uxN(n, 2)); setT('gdlO', uxN(o, 2)); setT('gdlC', (c > 0.0000001 ? '+' : '') + uxN(c, 2)); setT('gdlR', drop.length ? drop.map(x => uxN(x[0], 2)).join(' · ') : '—');
}
function dvgCalc(){
  if(!$('dvg')) return; const ids = ['dvgC', 'dvgA', 'dvg10', 'dvgD'], I = uxV('dvgI'), Y = uxV('dvgY'), Tv = uxV('dvgT'), Gv = uxV('dvgG'), T = isFinite(Tv) ? Tv : 0, G = isFinite(Gv) ? Gv : 0;
  if(!(I > 0 && Y > 0 && Y <= 100 && T >= 0 && T < 100 && G > -100 && G <= 100)) return uxDash(ids);
  const gross = I * 12 / (1 - T / 100);
  setT('dvgC', u2F(gross / (Y / 100), 2)); setT('dvgA', u2F(gross, 2)); setT('dvg10', u2F(I * Math.pow(1 + G / 100, 10), 2)); setT('dvgD', G > 0 ? uxN(Math.log(2) / Math.log(1 + G / 100), 1) : '—');
}
function bskCalc(){
  if(!$('bsk')) return; const ids = ['bskM', 'bskW', 'bskY', 'bskP'], v = ['bskA', 'bskB', 'bskC', 'bskD', 'bskE'].map(uxV), I = uxV('bskI');
  if(v.some(x => x < 0) || v.every(x => !isFinite(x))) return uxDash(ids);
  const t = v.reduce((s, x) => s + (isFinite(x) ? x : 0), 0); if(!(t > 0)) return uxDash(ids);
  setT('bskM', u2F(t / 12, 2)); setT('bskW', u2F(t / 52, 2)); setT('bskY', u2F(t, 2)); setT('bskP', I > 0 ? u2P(t / 12 / I * 100, 2) : '—');
}
function dwyCalc(){
  if(!$('dwy')) return; const ids = ['dwyN', 'dwyL', 'dwyC'], m = /^\d{4}-(\d{2})-(\d{2})$/.exec($('dwyD').value || ''), W = +$('dwyW').value, Y0 = uxV('dwyY');
  if(!m || !(Number.isInteger(Y0) && Y0 >= 1 && Y0 <= 9000)) return uxDash(ids);
  const mo = +m[1] - 1, d = +m[2], hits = [];
  if(new Date(Date.UTC(2000, mo, d)).getUTCDate() !== d) return uxDash(ids);
  let c = 0; for(let y = Y0; y < Y0 + 400; y++){ const t = new Date(Date.UTC(2000, mo, d)); t.setUTCFullYear(y); if(t.getUTCDate() !== d || t.getUTCMonth() !== mo) continue; if(t.getUTCDay() === W){ hits.push(t); if(y < Y0 + 100) c++; } }
  if(!hits.length) return uxDash(ids);
  setT('dwyN', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn'}).format(hits[0]));
  setT('dwyL', hits.slice(0, 5).map(t => t.getUTCFullYear()).join(' · ')); setT('dwyC', uxN(c, 0));
}
function phxConv(){
  const s = $('phxU'), u = s.value, p = s.dataset.u || u; s.dataset.u = u; if(p === u) return;
  const us = u === 'us', v = (id, x, d) => { const e = $(id), n = uxV(id); if(isFinite(n)) e.value = String(Number((n * x).toFixed(d))); };
  v('phxV', us ? 1 / 3.785411784 : 3.785411784, 0); v('phxT', us ? 1.8 : 1 / 1.8, 1);
}
function phxCalc(){
  if(!$('phx')) return; phxConv(); const ids = ['phxCst', 'phxH', 'phxE', 'phxHr'], us = $('phxU').value === 'us', V = uxV('phxV'), T = uxV('phxT'), C = uxV('phxC'), K = uxV('phxK'), P = uxV('phxP');
  if(!(V > 0 && T > 0 && C > 0 && C <= 10 && P >= 0)) return uxDash(ids);
  const kg = us ? V * 3.785411784 : V, dT = us ? T / 1.8 : T, q = kg * 4.186 * dT / 3600, e = q / C, ku = pageLangCode() === 'ru' ? ' кВт·ч' : pageLangCode() === 'zh' ? ' 千瓦时' : ' kWh';
  const hu = {en: ' h', ar: ' ساعة', de: ' h', fr: ' h', es: ' h', pt: ' h', ru: ' ч', zh: ' 小时'}[pageLangCode()] || ' h';
  setT('phxH', uxN(q, 1) + ku); setT('phxE', uxN(e, 1) + ku); setT('phxCst', isFinite(P) ? u2F(e * P, 2) : '—'); setT('phxHr', K > 0 ? uxN(q / K, 1) + hu : '—');
}
function bszCalc(){
  if(!$('bsz')) return; const ids = ['bszO', 'bszP', 'bszX', 'bszW', 'bszD'], n0 = uxV('bszN'), mul = {B: 1, KiB: 1024, MiB: 1048576}[$('bszU').value] || 1, n = Math.round(n0 * mul);
  if(!(n0 > 0 && n >= 1 && n <= 1e15)) return uxDash(ids);
  const o = 4 * Math.ceil(n / 3), pad = [0, 2, 1][n % 3];
  setT('bszO', uxN(o, 0)); setT('bszP', pad ? u7Iso('='.repeat(pad) + ' (' + pad + ')') : '0'); setT('bszX', u2P((o - n) / n * 100, 2, true));
  setT('bszW', uxN(o + 2 * (Math.ceil(o / 76) - 1), 0)); setT('bszD', uxN(o + 22, 0));
}
function u7Num(x){ return uxN(Number(x.toPrecision(12)), 6); }
function sqdCalc(){
  if(!$('sqd')) return; const ids = ['sqdT', 'sqdN', 'sqdF', 'sqd10'], a = dsParse($('sqdL').value, u7Comma());
  if(!a || a.length < 3 || a.length > 1000) return uxDash(ids);
  const n = a.length, eq = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)), nx = [], sg = x => x < 0 ? ' − ' : ' + ';
  const d = a.map((x, i) => i ? x - a[i - 1] : 0).slice(1); let typ = '', f, F = '';
  if(d.every(x => eq(x, d[0]))){ const D = d[0], c = a[0] - D; typ = tr('sqdA').replace('{x}', u7Iso(u7Num(D))); f = k => a[0] + (k - 1) * D;
    F = 'aₙ = ' + (eq(D, 0) ? u7Num(a[0]) : (eq(D, 1) ? '' : eq(D, -1) ? '−' : u7Num(D)) + 'n' + (eq(c, 0) ? '' : sg(c) + u7Num(Math.abs(c)))); }
  else if(a.every(x => x !== 0) && a.slice(1).every((x, i) => eq(x / a[i], a[1] / a[0]))){ const r = a[1] / a[0]; typ = tr('sqdG').replace('{x}', u7Iso(u7Num(r))); f = k => a[0] * Math.pow(r, k - 1);
    F = 'aₙ = ' + (eq(a[0], 1) ? '' : eq(a[0], -1) ? '−' : u7Num(a[0]) + ' × ') + (r < 0 ? '(' + u7Num(r) + ')' : u7Num(r)) + 'ⁿ⁻¹'; }
  else if(n >= 4){ const s = d.slice(1).map((x, i) => x - d[i]); if(s.every(x => eq(x, s[0]))){ const A = s[0] / 2, B = d[0] - 3 * A, C = a[0] - A - B; typ = tr('sqdQ').replace('{x}', u7Iso(u7Num(s[0]))); f = k => A * k * k + B * k + C;
      const t = [[A, 'n²'], [B, 'n'], [C, '']].filter(x => !eq(x[0], 0)); F = 'aₙ = ' + t.map((x, i) => { const v = Math.abs(x[0]), num = (eq(v, 1) && x[1]) ? '' : u7Num(v); return (i ? sg(x[0]) : x[0] < 0 ? '−' : '') + num + x[1]; }).join('') || 'aₙ = 0'; } }
  if(!f){ setT('sqdT', tr('sqdNo')); setT('sqdN', '—'); setT('sqdF', '—'); setT('sqd10', '—'); return; }
  for(let k = n + 1; k <= n + 3; k++) nx.push(u7Num(f(k)));
  setT('sqdT', typ); setT('sqdN', nx.join(' · ')); setT('sqdF', F.replace(/\+ −/g, '− ')); setT('sqd10', u7Num(f(10)));
}
const U7_CALCS = {dgp: dgpCalc, lod: lodCalc, cyb: cybCalc, gdl: gdlCalc, dvg: dvgCalc, bsk: bskCalc, dwy: dwyCalc, phx: phxCalc, bsz: bszCalc, sqd: sqdCalc};
function u7All(){ Object.values(U7_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u7All);
document.addEventListener('DOMContentLoaded', u7All);
function u8Sig(x, s){ return uxN(Number(x.toPrecision(s)), 12); }
function u8Sci(x){
  if(!(x > 0) || !isFinite(x)) return '—'; let e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if(Number(m.toFixed(3)) >= 10){ m /= 10; e++; }
  if(e >= -3 && e <= 6) return u8Sig(x, 4);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return uxN(Number(m.toFixed(3)), 3) + ' × 10' + sup;
}
function u8Ru(a, b){ return pageLangCode() === 'ru' ? b : a; }
function u8AwgN(t){
  t = String(t || '').replace(/awg/i, '').trim(); let m;
  if((m = /^([1-4])\s*\/\s*0$/.exec(t))) return 1 - +m[1];
  if(/^0{2,4}$/.test(t)) return 1 - t.length;
  if(/^\d{1,2}$/.test(t) && +t <= 40) return +t; return NaN;
}
function u8AwgL(n){ return (n > 0 ? String(n) : (1 - n) + '/0') + ' AWG'; }
function u8AwgA(n){ const d = 0.127 * Math.pow(92, (36 - n) / 39); return Math.PI / 4 * d * d; }
function gpxCalc(){
  if(!$('gpx')) return; const ids = ['gpxA', 'gpxE', 'gpxS', 'gpxM'], n = u8AwgN($('gpxG').value), N = uxV('gpxN'); u2Msg('gpx');
  if(!isFinite(n) || !(Number.isInteger(N) && N >= 1 && N <= 1000)) return uxDash(ids);
  const A = N * u8AwgA(n), eq = n - 19.5 * Math.log(N) / Math.log(92), mm = u8Ru(' mm²', ' мм²');
  let s = null; for(let g = 40; g >= -3; g--) if(u8AwgA(g) >= A * (1 - 1e-9)){ s = g; break; }
  const iec = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630].find(v => v >= A * (1 - 1e-9));
  setT('gpxA', uxN(A, 2) + mm); setT('gpxE', eq >= -0.05 ? '≈ ' + uxN(Math.max(eq, 0), 1) + ' AWG' : eq >= -3.5 ? '≈ ' + u8AwgL(Math.round(eq)) : '—');
  setT('gpxS', s === null ? '—' : u8AwgL(s)); setT('gpxM', iec ? uxN(iec, 2) + mm : '—'); if(s === null) u2Msg('gpx', tr('gpxBig'));
}
function mlxCalc(){
  if(!$('mlx')) return; const M = uxV('mlxM'), G = uxV('mlxG'), T = uxV('mlxT');
  if(!(M > 0 && M < 1e7)) return uxDash(['mlxN', 'mlxP', 'mlxW']);
  if(G >= 0){ const n = G / M; setT('mlxN', G === 0 ? '0' : u8Sci(n)); setT('mlxP', G === 0 ? '0' : u8Sci(n * 6.02214076e23)); } else uxDash(['mlxN', 'mlxP']);
  setT('mlxW', T >= 0 ? (T * M >= 1e7 ? u8Sci(T * M) : uxN(T * M, 2)) : '—');
}
function u8Pay(B, R, n){ const r = R / 1200; return r ? B * r / (1 - Math.pow(1 + r, -n)) : B / n; }
function lcaCalc(){
  if(!$('lca')) return; const ids = ['lcaX', 'lcaP1', 'lcaP2', 'lcaT'], L = uxV('lcaL'), R = uxV('lcaR'), Y = uxV('lcaY'), F = uxV('lcaF'), n = Math.round(Y * 12);
  if(!(L > 0 && R >= 0 && R <= 100 && n >= 1 && n <= 600 && F >= 0)) return uxDash(ids);
  const p1 = u8Pay(L, R, n), p2 = u8Pay(L + F, R, n);
  setT('lcaX', u2F(Math.max(0, (p2 - p1) * n - F), 2)); setT('lcaP1', u2F(p1, 2)); setT('lcaP2', u2F(p2, 2)); setT('lcaT', u2F(p2 * n, 2));
}
function cdwCalc(){
  if(!$('cdw')) return; const ids = ['cdwN', 'cdwE', 'cdwX', 'cdwY'], D = uxV('cdwD'), A = uxV('cdwA'), M = uxV('cdwM'), P = uxV('cdwP');
  if(!(D > 0 && A >= 0 && A <= 100 && M > 0 && M <= 600 && P >= 0 && P <= 600)) return uxDash(ids);
  const g = 1 + A / 100, e = D * (Math.pow(g, M / 12) - 1), p = D * (Math.pow(g, P / 12) - 1), net = e - p, y = (Math.pow(1 + net / D, 12 / M) - 1) * 100;
  setT('cdwN', (net > 0.004 ? '+' : '') + u2F(net, 2)); setT('cdwE', u2F(e, 2)); setT('cdwX', u2F(p, 2)); setT('cdwY', u2P(y, 2));
}
function dkrCalc(){
  if(!$('dkr')) return; const ids = ['dkrT', 'dkrN', 'dkrA', 'dkrP', 'dkrW'], L = uxV('dkrL'), S = uxV('dkrS'), B = uxV('dkrB'), G = uxV('dkrG');
  if(!(L > 0 && S > 0 && B > 0 && G > 0 && L / S <= 10000)) return uxDash(ids);
  const k = Math.ceil(L / S - 1e-9), s = L / k, n = Math.max(0, Math.ceil((s - G) / (B + G) - 1e-9)), gap = (s - n * B) / (n + 1);
  if(gap < 0) return uxDash(ids);
  setT('dkrT', uxN(k * n, 0)); setT('dkrN', uxN(n, 0)); setT('dkrA', uxN(gap, 2)); setT('dkrP', uxN(k + 1, 0)); setT('dkrW', uxN(s, 2));
}
function rmxCalc(){
  if(!$('rmx')) return; const ids = ['rmxA', 'rmxQ', 'rmxR', 'rmxE'], a = dsParse($('rmxL').value, u7Comma()), d = uxV('rmxD');
  if(!a || a.length < 1 || a.length > 500 || !(Number.isInteger(d) && d >= 0 && d <= 8)) return uxDash(ids);
  const f = Math.pow(10, d), x = a.map(v => v * f), fl = x.map(v => Math.floor(v + 1e-9)), sum = a.reduce((s, v) => s + v, 0), t = Math.round(x.reduce((s, v) => s + v, 0) + 1e-9);
  let r = t - fl.reduce((s, v) => s + v, 0); const ord = x.map((v, i) => [v - fl[i], i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]), adj = fl.slice();
  for(let j = 0; j < ord.length && r > 0; j++, r--) adj[ord[j][1]]++;
  const q = x.map(v => Math.round(v + 1e-9) / f), fmt = v => u2F(v, d), sep = ' · ';
  setT('rmxA', adj.map(v => fmt(v / f)).join(sep)); setT('rmxQ', q.map(fmt).join(sep)); setT('rmxR', fmt(q.reduce((s, v) => s + v, 0))); setT('rmxE', u7Num(sum));
}
function u8HM(h){ const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
function slbCalc(){
  if(!$('slb')) return; const ids = ['slbD', 'slbA', 'slbS', 'slbN'], T = uxV('slbT'), el = $('slbD');
  const raw = String($('slbL').value || '').replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/٫/g, '.').trim(), tok = raw ? raw.split(/[\s;،]+/) : [];
  const v = tok.map(t => { let m = /^(\d{1,2})[:h](\d{1,2})$/.exec(t); if(m && +m[2] < 60) return +m[1] + m[2] / 60; return /^\d+([.,]\d+)?$/.test(t) ? parseFloat(t.replace(',', '.')) : NaN; });
  el.dir = 'ltr';
  if(!(T > 0 && T <= 24) || !v.length || v.length > 366 || v.some(x => !(x >= 0 && x <= 24))) return uxDash(ids);
  const S = v.reduce((s, x) => s + x, 0), debt = T * v.length - S;
  if(debt > 1 / 120) setT('slbD', u8HM(debt)); else { el.dir = 'auto'; setT('slbD', tr('slbNone')); }
  setT('slbA', u8HM(S / v.length)); setT('slbS', u8HM(S)); setT('slbN', v.filter(x => x < T - 1e-9).length + ' / ' + v.length);
}
function hprCalc(){
  if(!$('hpr')) return; const ids = ['hprH', 'hprK', 'hprKg', 'hprLb'], P = uxV('hprP'), W = uxV('hprW');
  if(!(P > 0 && W > 0)) return uxDash(ids);
  const w = P * ({hp: 745.699872, kW: 1000, PS: 735.49875}[$('hprPu').value] || 745.699872), kg = $('hprWu').value === 'lb' ? W * 0.45359237 : W, hp = w / 745.699872;
  setT('hprH', uxN(hp / kg * 1000, 1)); setT('hprK', uxN(w / kg, 1)); setT('hprKg', uxN(kg / hp, 2)); setT('hprLb', uxN(kg / 0.45359237 / hp, 2));
}
function grcConv(){
  const s = $('grcU'), u = s.value, p = s.dataset.u || u; s.dataset.u = u; if(p === u) return;
  const us = u === 'us', v = (id, x) => { const e = $(id), n = uxV(id); if(isFinite(n)) e.value = String(Number((n * x).toFixed(3))); };
  v('grcQ', us ? 1 / 0.90718474 : 0.90718474); v('grcD', us ? 1 / 2.54 : 2.54);
}
function grcCalc(){
  if(!$('grc')) return; grcConv(); const ids = ['grcA', 'grcV', 'grcX'], us = $('grcU').value === 'us', Q = uxV('grcQ'), R = uxV('grcR'), D = uxV('grcD');
  if(!(Q > 0 && R > 0 && R < 25 && D > 0)) return uxDash(ids);
  const t = us ? Q * 0.90718474 : Q, cm = us ? D * 2.54 : D, V = t / R, A = V / (cm / 100), ft = A / 0.09290304;
  const m2 = u8Ru(' m²', ' м²'), f2 = u8Ru(' ft²', ' фут²'), m3 = u8Ru(' m³', ' м³'), y3 = u8Ru(' yd³', ' ярд³');
  setT('grcA', us ? uxN(ft, 1) + f2 : uxN(A, 1) + m2); setT('grcV', us ? uxN(V / 0.764554857984, 2) + y3 : uxN(V, 2) + m3); setT('grcX', us ? uxN(A, 1) + m2 : uxN(ft, 1) + f2);
}
function u8Gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function pfxCalc(){
  if(!$('pfx')) return; const ids = ['pfxG', 'pfxM', 'pfxR'], raw = String($('pfxL').value || '').replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).trim(), tok = raw ? raw.split(/[\s,;،]+/).filter(Boolean) : [];
  if(tok.length < 2 || tok.length > 100 || tok.some(t => !/^\d{1,30}$/.test(t))) return uxDash(ids);
  const b = tok.map(t => BigInt(t)); if(b.every(x => x === 0n)) return uxDash(ids);
  const g = b.reduce((a, x) => u8Gcd(a, x), 0n), l = b.some(x => x === 0n) ? 0n : b.reduce((a, x) => a / u8Gcd(a, x) * x, 1n), F = new Intl.NumberFormat(nwLoc(), {numberingSystem: 'latn'});
  setT('pfxG', F.format(g)); setT('pfxM', String(l).length > 60 ? '—' : F.format(l)); setT('pfxR', b.map(x => F.format(x / g)).join(' : '));
}
const U8_CALCS = {gpx: gpxCalc, mlx: mlxCalc, lca: lcaCalc, cdw: cdwCalc, dkr: dkrCalc, rmx: rmxCalc, slb: slbCalc, hpr: hprCalc, grc: grcCalc, pfx: pfxCalc};
function u8All(){ Object.values(U8_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u8All);
document.addEventListener('DOMContentLoaded', u8All);
const IH0 = [0n, 1n], ihF = (n, d) => b7Q(BigInt(n), BigInt(d)), ihPos = q => q[0] > 0n, ihCmp = (a, b) => { const x = a[0] * b[1] - b[0] * a[1]; return x > 0n ? 1 : x < 0n ? -1 : 0; };
function ihStr(q){ return q[0] === 0n ? '0' : q[1] === 1n ? q[0].toString() : q[0].toString() + '/' + q[1].toString(); }
function ihSolve(c){
  /* c: counts {hus, wiv, son, dau, ss, sd, fa, mo, gf, gmm, gmf, fb, fs, pb, ps, mb, ms, nf, np, uf, up, cf, cp}; returns {rows, kind, notes} with exact shares of the net estate */
  const R = [], add = (k, n, share, basis) => R.push({k, n, share, basis}), notes = [];
  const maleD = c.son + c.ss > 0, femD = c.dau + c.sd > 0, desc = maleD || femD, sibs = c.fb + c.fs + c.pb + c.ps + c.mb + c.ms;
  const B = {}; /* blocked flags */
  if(c.son) B.ss = 1;
  if(c.son || (c.dau >= 2 && !c.ss)) B.sd = 1;
  if(c.fa) B.gf = 1;
  if(c.mo){ B.gmm = 1; B.gmf = 1; }
  if(c.fa) B.gmf = 1;
  const gf = c.gf && !B.gf;
  if(maleD || c.fa){ ['fb', 'fs', 'pb', 'ps'].forEach(k => B[k] = 1); }
  if(desc || c.fa || gf){ B.mb = 1; B.ms = 1; }
  const sdLive = c.sd && !B.sd, femDL = c.dau > 0 || sdLive;
  const fsAsabaG = !B.fs && c.fs && !c.fb && femDL;                  /* full sisters residuary with daughters (Art. 20) */
  if(!B.pb && (c.fb || fsAsabaG)) B.pb = 1;
  if(!B.ps && (c.fb || fsAsabaG || (c.fs >= 2 && !c.pb))) B.ps = 1;  /* Art. 29 */
  const psAsabaG = !B.ps && c.ps && !c.pb && femDL && !c.fs;
  const sisAsaba = fsAsabaG || psAsabaG;
  const hiBlock = maleD || c.fa || gf || (c.fb && !B.fb) || (c.pb && !B.pb) || sisAsaba;
  const chain = ['nf', 'np', 'uf', 'up', 'cf', 'cp'];
  let prev = hiBlock; chain.forEach(k => { if(prev) B[k] = 1; else if(c[k]) prev = true; });
  /* fixed shares */
  if(c.hus) add('hus', 1, desc ? ihF(1, 4) : ihF(1, 2), 'f');
  if(c.wiv) add('wiv', c.wiv, desc ? ihF(1, 8) : ihF(1, 4), 'f');
  const res = []; /* residuary groups: {keys:[[k,n,units]], kind} in priority order; first one wins */
  if(c.son) res.push([['son', c.son, 2], ['dau', c.dau, 1]]);
  else if(c.dau) add('dau', c.dau, c.dau === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(c.ss && !B.ss) res.push([['ss', c.ss, 2], ['sd', sdLive ? c.sd : 0, 1]]);
  else if(sdLive) add('sd', c.sd, c.dau === 1 ? ihF(1, 6) : c.sd === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  let umar = false;
  if(c.fa){ if(desc) add('fa', 1, ihF(1, 6), maleD ? 'f' : 'fa'); if(!maleD) res.push([['fa', 1, 1]]); }
  if(c.mo){
    let m = desc || sibs >= 2 ? ihF(1, 6) : ihF(1, 3);
    if(c.fa && (c.hus || c.wiv) && !desc && sibs < 2){ umar = true; m = b7Mul(ihF(1, 3), b7Sub([1n, 1n], c.hus ? ihF(1, 2) : ihF(1, 4))); notes.push('u'); }
    add('mo', 1, m, 'f');
  }
  const gms = (c.gmm && !B.gmm ? 1 : 0) + (c.gmf && !B.gmf ? 1 : 0);
  if(c.gmm && !B.gmm) add('gmm', 1, ihF(1, 6 * gms), 'f');
  if(c.gmf && !B.gmf) add('gmf', 1, ihF(1, 6 * gms), 'f');
  const mm = (B.mb ? 0 : c.mb) + (B.ms ? 0 : c.ms);
  if(mm){ const q = mm === 1 ? ihF(1, 6) : ihF(1, 3); if(c.mb && !B.mb) add('mb', c.mb, b7Mul(q, ihF(c.mb, mm)), 'f'); if(c.ms && !B.ms) add('ms', c.ms, b7Mul(q, ihF(c.ms, mm)), 'f'); }
  if(!B.fs && c.fs && !c.fb && !fsAsabaG) add('fs', c.fs, c.fs === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(!B.ps && c.ps && !c.pb && !psAsabaG) add('ps', c.ps, c.fs === 1 ? ihF(1, 6) : c.ps === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  /* sibling residuary groups */
  const sibRes = [];
  if(!B.fb && c.fb) sibRes.push([['fb', c.fb, 2], ['fs', c.fs, 1]]);
  else if(fsAsabaG) sibRes.push([['fs', c.fs, 1]]);
  else if(!B.pb && c.pb) sibRes.push([['pb', c.pb, 2], ['ps', B.ps ? 0 : c.ps, 1]]);
  else if(psAsabaG) sibRes.push([['ps', c.ps, 1]]);
  /* grandfather (Art. 9, 21, 22) */
  let gfMode = '';
  if(gf){
    if(maleD) add('gf', 1, ihF(1, 6), 'f');
    else if(sibRes.length) gfMode = 'muq';                                   /* shares with residuary siblings as a brother */
    else if(!B.fs && c.fs || !B.ps && c.ps) gfMode = 'rest';                 /* sisters with fixed shares: grandfather takes the rest */
    else { if(femD) add('gf', 1, ihF(1, 6), 'fa'); res.push([['gf', 1, 1]]); }
  }
  if(!gfMode) sibRes.forEach(g => res.push(g));
  chain.forEach(k => { if(c[k] && !B[k]) res.push([[k, c[k], 1]]); });
  let S = R.reduce((s, r) => b7Add(s, r.share), IH0), rem = b7Sub([1n, 1n], S);
  if(gfMode){
    notes.push('g'); const sixth = ihF(1, 6);
    if(gfMode === 'muq'){
      const g = sibRes[0], units = g.reduce((s, x) => s + x[1] * x[2], 0) + 2;
      let gs = ihPos(rem) ? b7Mul(rem, ihF(2, units)) : IH0;
      if(ihCmp(gs, sixth) < 0){ add('gf', 1, sixth, 'f'); res.push(g); }
      else { add('gf', 1, gs, 'a'); const left = b7Sub(rem, gs), u = units - 2; g.forEach(x => { if(x[1]) add(x[0], x[1], b7Mul(left, ihF(x[1] * x[2], u)), 'a'); }); }
    } else {
      if(ihCmp(rem, sixth) < 0) add('gf', 1, sixth, 'f'); else add('gf', 1, rem, 'a');
    }
    S = R.filter(r => r.basis !== 'a').reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], R.reduce((s, r) => b7Add(s, r.share), IH0));
  }
  /* mushtaraka (Art. 10): fixed shares exhaust the estate, full brother(s) would get nothing, 2+ maternal siblings share their third with them */
  if(mm >= 2 && !B.fb && c.fb && !ihPos(rem) && !gfMode){
    const heads = mm + c.fb + c.fs, third = ihF(1, 3);
    for(let i = R.length - 1; i >= 0; i--) if(R[i].k === 'mb' || R[i].k === 'ms') R.splice(i, 1);
    [['mb', B.mb ? 0 : c.mb], ['ms', B.ms ? 0 : c.ms], ['fb', c.fb], ['fs', c.fs]].forEach(([k, n]) => { if(n) add(k, n, b7Mul(third, ihF(n, heads)), 'm'); });
    for(let i = res.length - 1; i >= 0; i--) if(res[i][0][0] === 'fb') res.splice(i, 1);
    notes.push('m');
  }
  S = R.reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], S);
  let kind = 'n';
  if(ihCmp(S, [1n, 1n]) > 0){ kind = 'awl'; R.forEach(r => r.share = b7Div(r.share, S)); rem = IH0; }
  else if(ihPos(rem)){
    const g = res.find(x => x.some(y => y[1] > 0));
    if(g){
      const units = g.reduce((s, x) => s + x[1] * x[2], 0);
      g.forEach(x => { if(!x[1]) return; const part = b7Mul(rem, ihF(x[1] * x[2], units)), have = R.find(r => r.k === x[0]);
        if(have){ have.share = b7Add(have.share, part); have.basis = 'fa'; } else add(x[0], x[1], part, 'a'); });
    } else {
      const blood = R.filter(r => r.k !== 'hus' && r.k !== 'wiv');
      if(blood.length){ const bs = blood.reduce((s, r) => b7Add(s, r.share), IH0); blood.forEach(r => { r.share = b7Add(r.share, b7Mul(rem, b7Div(r.share, bs))); r.basis = r.basis + 'r'; }); kind = 'radd'; }
      else if(R.length){ R.forEach(r => { r.share = b7Add(r.share, rem); r.basis = 'fr'; }); kind = 'sradd'; }
      else kind = 'none';
    }
  }
  /* blocked heirs that were entered */
  Object.keys(c).forEach(k => { if(c[k] && !R.some(r => r.k === k) && !['hus', 'wiv'].includes(k)) add(k, c[k], IH0, B[k] || (k === 'gf' && c.fa) ? 'b' : 'z'); });
  return {rows: R, kind, notes};
}
function inhCalc(){
  const box = $('inh'), tb = $('inhTable'); if(!box || !tb) return;
  const ids = ['inhNet', 'inhBeqOut', 'inhDist', 'inhCase'], msg = $('inhMsg');
  const v = id => { const e = $(id); if(!e) return 0; const s = String(e.value).trim(); return s === '' ? 0 : Number(s.replace(',', '.')); };
  const est = v('inhEstate'), debt = v('inhDebt'), fun = v('inhFuneral'), beq = v('inhBeq');
  const cnt = id => { const n = v(id); return Number.isInteger(n) && n >= 0 && n <= 99 ? n : NaN; };
  const sp = $('inhSpouse').value, c = {hus: sp === 'h' ? 1 : 0, wiv: sp === 'w' ? cnt('inhWives') : 0};
  b7Hide('inhWives', sp !== 'w');
  [['son', 'inhSons'], ['dau', 'inhDaus'], ['ss', 'inhSS'], ['sd', 'inhSD'], ['fa', 'inhFa'], ['mo', 'inhMo'], ['gf', 'inhGf'], ['gmm', 'inhGmm'], ['gmf', 'inhGmf'],
   ['fb', 'inhFB'], ['fs', 'inhFS'], ['pb', 'inhPB'], ['ps', 'inhPS'], ['mb', 'inhMB'], ['ms', 'inhMS'], ['nf', 'inhNF'], ['np', 'inhNP'], ['uf', 'inhUF'], ['up', 'inhUP'], ['cf', 'inhCF'], ['cp', 'inhCP']]
    .forEach(([k, id]) => c[k] = cnt(id));
  tb.textContent = '';
  if(![est, debt, fun, beq].every(x => isFinite(x) && x >= 0) || Object.values(c).some(x => !isFinite(x)) || (sp === 'w' && (c.wiv < 1 || c.wiv > 4))) return b4Fail(ids, msg, 'x');
  const net = est - fun - debt; if(net < 0) return b4Fail(ids, msg, 'd');
  const cap = $('inhBeqMode').value === 'all' ? net : net / 3, bq = Math.min(beq, cap), dist = net - bq;
  b4Ok(msg); setT('inhNet', money(net)); setT('inhBeqOut', money(bq) + (beq > cap + 1e-9 ? ' (' + (tb.dataset.cap || '≤ 1/3') + ')' : '')); setT('inhDist', money(dist));
  const out = ihSolve(c), K = tb.dataset, lab = k => {
    if(k === 'hus' || k === 'wiv') return $('inhSpouse').selectedOptions[0].textContent;
    const map = {son: 'inhSons', dau: 'inhDaus', ss: 'inhSS', sd: 'inhSD', fa: 'inhFa', mo: 'inhMo', gf: 'inhGf', gmm: 'inhGmm', gmf: 'inhGmf', fb: 'inhFB', fs: 'inhFS', pb: 'inhPB', ps: 'inhPS', mb: 'inhMB', ms: 'inhMS', nf: 'inhNF', np: 'inhNP', uf: 'inhUF', up: 'inhUP', cf: 'inhCF', cp: 'inhCP'};
    const l = document.querySelector('label[for="' + map[k] + '"]'); return l ? l.textContent : k; };
  setT('inhCase', (K['case' + out.kind] || out.kind) + out.notes.map(n => ' · ' + (K['note' + n] || n)).join(''));
  if(out.kind === 'none'){ msg.textContent = K.none || ''; return; }
  const lcm = out.rows.reduce((l, r) => { if(!ihPos(r.share)) return l; const d = b7Div(r.share, ihF(r.n, 1))[1]; let a = l, b = d; while(b){ [a, b] = [b, a % b]; } return l / a * d; }, 1n);
  const cols = (K.cols || 'Heir|No.|Share|Each|Amount|Each (amount)|Basis').split('|'), tbl = document.createElement('table'); tbl.className = 'eng-table';
  const hr = tbl.createTHead().insertRow(); cols.forEach(t => { const th = document.createElement('th'); th.textContent = t; hr.appendChild(th); });
  const body = tbl.createTBody(), bas = {f: K.bf, a: K.ba, fa: K.bfa, fr: K.bfr, far: K.bfr, ar: K.ba, m: K.bm, b: K.bb, z: K.bz};
  out.rows.forEach(r => {
    const tr = body.insertRow(), each = b7Div(r.share, ihF(r.n, 1)), pct = Number(r.share[0] * 1000000n / r.share[1]) / 10000, amt = dist * Number(r.share[0]) / Number(r.share[1]);
    [lab(r.k), String(r.n), ihStr(r.share) + (ihPos(r.share) ? ' (' + nwNum(pct, 2) + ' %)' : ''), ihPos(r.share) ? ihStr(each) + ' = ' + (each[0] * (lcm / each[1])).toString() + '/' + lcm.toString() : '0', money(amt), money(amt / r.n), bas[r.basis] || r.basis]
      .forEach((t, i) => { const td = tr.insertCell(); td.textContent = t; if(i > 0 && i < 6) td.dir = 'ltr'; });
    if(r.basis === 'b' || r.basis === 'z') tr.style.opacity = '.55';
  });
  const wrap = document.createElement('div'); wrap.style.overflowX = 'auto'; wrap.appendChild(tbl); tb.appendChild(wrap);
}
document.addEventListener('numera:languagechange', inhCalc);
window.addEventListener('DOMContentLoaded', inhCalc);
const BN_MAXD = 100000;
function bnParse(raw){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/[\s\u00a0\u202f\u2009'’_]/g, '').replace(/٬/g, ',').replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[×xX]10\^/g, 'e').replace(/\*10\^/g, 'e').replace(/E/g, 'e');
  if(!s || s.length > 60000) return null;
  let ex = 0; const ei = s.indexOf('e');
  if(ei >= 0){ const t = s.slice(ei + 1); if(!/^[+-]?\d{1,6}$/.test(t)) return null; ex = parseInt(t, 10); s = s.slice(0, ei); }
  const m0 = /^([+-]?)([\d.,]+)$/.exec(s); if(!m0) return null;
  let b = m0[2]; const nc = (b.match(/,/g) || []).length, nd = (b.match(/\./g) || []).length;
  const commaThou = ['en', 'zh', 'ar'].includes(typeof pageLangCode === 'function' ? pageLangCode() : 'en');
  let dec = '';
  if(nc && nd) dec = b.lastIndexOf(',') > b.lastIndexOf('.') ? ',' : '.';
  else if(nc) dec = nc === 1 && !commaThou ? ',' : (nc === 1 && !/,\d{3}$/.test(b) ? ',' : '');
  else if(nd) dec = nd === 1 ? '.' : '';
  const thou = dec === ',' ? '.' : dec === '.' ? ',' : (nc ? ',' : '.');
  b = b.split(thou).join(''); if(dec === ',') b = b.replace(',', '.');
  const m1 = /^(\d*)(?:\.(\d*))?$/.exec(b); if(!m1 || !(m1[1] + (m1[2] || '')).length) return null;
  const fr = m1[2] || '', digits = (m1[1] + fr).replace(/^0+/, '');
  if(digits.length > 50000) return null;
  const r = bnNorm(BigInt((m0[1] === '-' ? '-' : '') + (digits || '0')), ex - fr.length);
  return Math.abs(r.e) > 50000 ? null : r;
}
const bnIsInt = a => a.e >= 0;
const bnToInt = a => a.m * bnP10(a.e);
function bnAlign(a, b){ const e = Math.min(a.e, b.e); return [a.m * bnP10(a.e - e), b.m * bnP10(b.e - e), e]; }
function bnAdd(a, b, neg){ const [x, y, e] = bnAlign(a, b); return bnNorm(neg ? x - y : x + y, e); }
const bnMul = (a, b) => bnNorm(a.m * b.m, a.e + b.e);
function bnDiv(a, b, sig){
  const la = bnLen(a.m) + a.e, lb = bnLen(b.m) + b.e, s = sig + 2 - la + lb, k = a.e - b.e + s;
  const num = k >= 0 ? a.m * bnP10(k) : a.m, den = k >= 0 ? b.m : b.m * bnP10(-k);
  const q = num / den; return bnRound(q, -s, sig, num % den !== 0n);
}
function bnIsqrt(n){ if(n < 2n) return n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); for(;;){ const y = (x + n / x) >> 1n; if(y >= x) return x; x = y; } }
function bnSqrt(a, sig){
  const la = bnLen(a.m) + a.e; let s = sig + 2 - Math.ceil(la / 2); if(a.e + 2 * s < 0) s = Math.ceil(-a.e / 2);
  const N = a.m * bnP10(a.e + 2 * s), r = bnIsqrt(N); return bnRound(r, -s, sig, r * r !== N);
}
function bnFact(n){ const pr = (lo, hi) => hi - lo < 8 ? (() => { let p = 1n; for(let i = lo; i <= hi; i++) p *= BigInt(i); return p; })() : (() => { const mid = (lo + hi) >> 1; return pr(lo, mid) * pr(mid + 1, hi); })(); return n < 2 ? 1n : pr(2, n); }
function bnGcd(x, y){ x = x < 0n ? -x : x; y = y < 0n ? -y : y; while(y){ [x, y] = [y, x % y]; } return x; }
function bnStr(v, grp){ // plain decimal string, '−' sign
  const neg = v.m < 0n; let d = (neg ? -v.m : v.m).toString(), ip, fp = '';
  if(v.e >= 0) ip = d + '0'.repeat(v.e); else { if(d.length <= -v.e) d = '0'.repeat(-v.e - d.length + 1) + d; ip = d.slice(0, d.length + v.e); fp = d.slice(d.length + v.e); }
  if(grp) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return {s: (neg ? '−' : '') + ip + (fp ? '.' + fp : ''), ip: v.m === 0n ? 1 : (v.e >= 0 ? d.length + v.e : Math.max(d.length + v.e, 0) || 1), fp: fp.length};
}
const bnShowLen = v => bnLen(v.m) + Math.abs(v.e) + 2;
function bnRun(op, X, Y, sig){ // returns {v, exact} or error key
  const uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  if(!X || (!uni && !Y)) return 'x';
  if(op === 'add' || op === 'sub') return {v: bnAdd(X, Y, op === 'sub'), exact: true};
  if(op === 'mul' || op === 'sq'){ const B = op === 'sq' ? X : Y; if(bnLen(X.m) + bnLen(B.m) > BN_MAXD) return 'b'; return {v: bnMul(X, B), exact: true}; }
  if(op === 'div'){ if(Y.m === 0n) return 'z'; return bnDiv(X, Y, sig); }
  if(op === 'sqrt'){ if(X.m < 0n) return 'n'; return X.m === 0n ? {v: X, exact: true} : bnSqrt(X, sig); }
  if(op === 'fact'){ if(!bnIsInt(X) || X.m < 0n) return 'i'; const n = Number(bnToInt(X)); if(n > 20000) return 'b'; return {v: bnNorm(bnFact(n), 0), exact: true}; }
  if(op === 'pow'){
    if(!bnIsInt(Y)) return 'w'; const yb = bnToInt(Y), ay = yb < 0n ? -yb : yb;
    if(X.m === 0n){ if(yb < 0n) return 'z'; return {v: bnNorm(yb === 0n ? 1n : 0n, 0), exact: true}; }
    const am = X.m < 0n ? -X.m : X.m;
    if(am === 1n && ay > 1000000n && X.e === 0) return {v: bnNorm(X.m < 0n && ay % 2n ? -1n : 1n, 0), exact: true};
    const ams = am.toString(), lg = Math.max(ams.length - 15, 0) + Math.log10(Number(ams.slice(0, 15)));
    if(ay > 1000000n || Number(ay) * lg > BN_MAXD || Number(ay) * Math.abs(X.e) > BN_MAXD) return 'b';
    const P = bnNorm(X.m ** ay, X.e * Number(ay));
    return yb >= 0n ? {v: P, exact: true} : bnDiv({m: 1n, e: 0}, P, sig);
  }
  if(op === 'mod' || op === 'gcd' || op === 'lcm'){
    if(!bnIsInt(X) || !bnIsInt(Y)) return 'i'; const x = bnToInt(X), y = bnToInt(Y);
    if(op === 'mod'){ if(y === 0n) return 'z'; let r = x % y; if(r !== 0n && (r < 0n) !== (y < 0n)) r += y; return {v: bnNorm(r, 0), exact: true}; }
    const g = bnGcd(x, y); if(op === 'gcd') return {v: bnNorm(g, 0), exact: true};
    const l = g === 0n ? 0n : (x / g) * y; return {v: bnNorm(l < 0n ? -l : l, 0), exact: true};
  }
  return 'x';
}
function bnCalc(){
  const box = $('bn'); if(!box) return;
  const op = $('bnOp').value, uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  b7Hide('bnY', uni);
  const ids = ['bnSci', 'bnIntD', 'bnFracD', 'bnExact'], msg = $('bnMsg'), out = $('bnOut');
  const fail = k => { if(out) out.textContent = '—'; b4Fail(ids, msg, k); };
  let sig = Number(String($('bnP').value).trim()); if(!Number.isInteger(sig) || sig < 1 || sig > 1000) return fail('p');
  const X = bnParse($('bnX').value), Y = uni ? null : bnParse($('bnY').value);
  let r; try { r = bnRun(op, X, Y, sig); } catch(e){ r = 'b'; }
  if(typeof r === 'string') return fail(r);
  if(bnShowLen(r.v) > BN_MAXD * 2) return fail('b');
  b4Ok(msg);
  const st = bnStr(r.v, $('bnGrp').value === 'y');
  if(out) out.textContent = st.s;
  setT('bnSci', bnSci(r.v)); setT('bnIntD', String(st.ip)); setT('bnFracD', String(st.fp));
  const ex = $('bnExact'); if(ex) setT('bnExact', r.exact ? ex.dataset.yes : (ex.dataset.no || '').replace('%n', sig));
}
document.addEventListener('numera:languagechange', bnCalc);
document.addEventListener('DOMContentLoaded', bnCalc);
function dsParse(raw, commaDec){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/٫/g, commaDec ? ',' : '.').replace(/[−–]/g, '-').trim();
  if(!s) return [];
  let tok = commaDec ? s.split(/[\s;،]+/) : s.split(/[\s,;،]+/);
  if(commaDec) tok = tok.flatMap(t => (t.match(/,/g) || []).length > 1 ? t.split(',') : [t]);
  const out = [];
  for(let t of tok){ if(!t) continue; if(commaDec) t = t.replace(',', '.'); if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null; const v = Number(t); if(!isFinite(v)) return null; out.push(v); }
  return out;
}
function dsMedian(a, lo, hi){ const n = hi - lo; if(n <= 0) return NaN; const m = lo + (n >> 1); return n % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
function dsInterp(a, h){ const n = a.length; if(h <= 0) return a[0]; if(h >= n - 1) return a[n - 1]; const f = Math.floor(h); return a[f] + (h - f) * (a[f + 1] - a[f]); }
function dsQuart(a, m){ // a sorted; returns [Q1, Q3]
  const n = a.length; if(n === 1) return [a[0], a[0]];
  if(m === 'i') return [dsInterp(a, 0.25 * (n - 1)), dsInterp(a, 0.75 * (n - 1))];
  if(m === 'e') return [dsInterp(a, 0.25 * (n + 1) - 1), dsInterp(a, 0.75 * (n + 1) - 1)];
  const h = n >> 1; return [dsMedian(a, 0, h), dsMedian(a, n - h, n)];   // Tukey / TI-84: halves exclude the median when n is odd
}
function dsStats(x, qm){
  const n = x.length, a = [...x].sort((p, q) => p - q);
  let sum = 0; for(const v of x) sum += v; const mean = sum / n;
  let m2 = 0, m3 = 0, m4 = 0; for(const v of x){ const d = v - mean, d2 = d * d; m2 += d2; m3 += d2 * d; m4 += d2 * d2; }
  const freq = new Map(); for(const v of a) freq.set(v, (freq.get(v) || 0) + 1);
  let top = 0; freq.forEach(c => { if(c > top) top = c; });
  const modes = top > 1 ? [...freq].filter(([, c]) => c === top).map(([v]) => v) : [];
  const [q1, q3] = dsQuart(a, qm), iqr = q3 - q1, lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
  const pos = a[0] > 0; let lg = 0, inv = 0; if(pos) for(const v of a){ lg += Math.log(v); inv += 1 / v; }
  const varS = n > 1 ? m2 / (n - 1) : NaN, sdS = Math.sqrt(varS), varP = m2 / n, mp2 = m2 / n;
  return {n, sum, mean, med: dsMedian(a, 0, n), modes, top, min: a[0], max: a[n - 1], range: a[n - 1] - a[0], q1, q3, iqr, lf, uf,
    out: a.filter(v => v < lf || v > uf), varS, sdS, varP, sdP: Math.sqrt(varP), se: sdS / Math.sqrt(n), cv: mean !== 0 && n > 1 ? sdS / Math.abs(mean) * 100 : NaN,
    gm: pos ? Math.exp(lg / n) : NaN, hm: pos ? n / inv : NaN,
    skew: n > 2 && mp2 > 0 ? Math.sqrt(n * (n - 1)) / (n - 2) * (m3 / n) / Math.pow(mp2, 1.5) : NaN,   // adjusted Fisher–Pearson G1 (NIST)
    kurt: n > 1 && mp2 > 0 ? (m4 / n) / (mp2 * mp2) - 3 : NaN,                                        // excess kurtosis m4/m2² − 3 (NIST)
    ss: m2, sorted: a};
}
function dstCalc(){
  const box = $('dst'); if(!box) return;
  const lang = pageLangCode(), commaDec = ['de', 'fr', 'es', 'pt', 'ru'].includes(lang);
  const ids = ['dstN', 'dstSum', 'dstMean', 'dstMed', 'dstMode', 'dstMin', 'dstMax', 'dstRange', 'dstQ1', 'dstQ3', 'dstIqr', 'dstFence', 'dstOut', 'dstVarS', 'dstSdS', 'dstVarP', 'dstSdP', 'dstSe', 'dstCv', 'dstGm', 'dstHm', 'dstSkew', 'dstKurt', 'dstSs', 'dstSorted'];
  const msg = $('dstMsg'), fail = k => b4Fail(ids, msg, k);
  const dec = Number(String($('dstDec').value).trim()); if(!Number.isInteger(dec) || dec < 0 || dec > 10) return fail('d');
  const x = dsParse($('dstData').value, commaDec); if(x === null) return fail('x'); if(!x.length) return fail('e'); if(x.length > 100000) return fail('m');
  const r = dsStats(x, $('dstQm').value); b4Ok(msg);
  const f = v => isFinite(v) ? nwNum(Math.abs(v) < 1e-12 * Math.max(1, Math.abs(r.mean)) ? 0 : v, dec).replace(/[\u200e\u200f]/g, '').replace(/^-/, '−') : '—';
  const sep = commaDec ? '; ' : (lang === 'ar' ? '، ' : (lang === 'zh' ? '、' : ', '));
  const list = arr => arr.map(f).join(sep);
  const da = (id, k) => { const e = $(id); return (e && e.dataset[k]) || '—'; };
  setT('dstN', String(r.n)); setT('dstSum', f(r.sum)); setT('dstMean', f(r.mean)); setT('dstMed', f(r.med));
  setT('dstMode', r.modes.length ? (r.modes.length > 20 ? da('dstMode', 'many') : list(r.modes) + ' (×' + r.top + ')') : da('dstMode', 'none'));
  setT('dstMin', f(r.min)); setT('dstMax', f(r.max)); setT('dstRange', f(r.range)); setT('dstQ1', f(r.q1)); setT('dstQ3', f(r.q3)); setT('dstIqr', f(r.iqr));
  setT('dstFence', f(r.lf) + ' … ' + f(r.uf));
  setT('dstOut', r.out.length ? (r.out.length > 200 ? r.out.length + ' ×' : list(r.out)) : da('dstOut', 'none'));
  setT('dstVarS', f(r.varS)); setT('dstSdS', f(r.sdS)); setT('dstVarP', f(r.varP)); setT('dstSdP', f(r.sdP)); setT('dstSe', f(r.se));
  setT('dstCv', isFinite(r.cv) ? f(r.cv) + ' %' : '—');
  setT('dstGm', isFinite(r.gm) ? f(r.gm) : da('dstGm', 'pos')); setT('dstHm', isFinite(r.hm) ? f(r.hm) : da('dstHm', 'pos'));
  setT('dstSkew', f(r.skew)); setT('dstKurt', f(r.kurt)); setT('dstSs', f(r.ss));
  setT('dstSorted', r.n > 1000 ? da('dstSorted', 'many') : list(r.sorted));
}
document.addEventListener('numera:languagechange', dstCalc);
document.addEventListener('DOMContentLoaded', dstCalc);
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
function slxCalc(){
  if(!$('slx')) return;
  const ids = ['slxPct', 'slxDeg', 'slxRatio', 'slxM', 'slxRise'], md = $('slxMode').value, v = fnV('slxVal'), run = fnV('slxRun');
  let m = NaN;
  if(md === 'pct' && fnOk(v, 0, 1e6)) m = v / 100;
  else if(md === 'deg' && fnOk(v, 0, 89.999)) m = Math.tan(v * Math.PI / 180);
  else if(md === 'ratio' && fnOk(v, 1e-9, 1e9)) m = 1 / v;
  if(!isFinite(m)){ ids.forEach(i => setT(i, '—')); return; }
  setT('slxPct', fnP(m * 100, 2)); setT('slxDeg', fnM(Math.atan(m) * 180 / Math.PI, 2) + '°');
  setT('slxRatio', m > 0 ? '1 : ' + fnM(1 / m, 2) : '—'); setT('slxM', fnM(m, 4));
  setT('slxRise', fnOk(run, 0, 1e12) ? fnM(run * m, 3) : '—');
}
document.addEventListener('numera:languagechange', slxCalc);
document.addEventListener('DOMContentLoaded', slxCalc);
const EXN_SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻'};
const exnSci = (mant, ex) => fnM(mant, 9) + ' × 10' + String(ex).split('').map(ch => EXN_SUP[ch] || ch).join('');
const b16z = v => isFinite(v) ? v : 0;
const NWX_KEY = 'calcrely-networth-snapshot';
function nwNetNow(){
  const v = ['nwtCash', 'nwtInv', 'nwtRet', 'nwtHome', 'nwtCar', 'nwtOther', 'nwtMort', 'nwtCarLoan', 'nwtStud', 'nwtCc', 'nwtDebt'].map(i => b16z(fnV(i)));
  if(v.some(x => !fnOk(x, 0, 1e13))) return NaN;
  return v.slice(0, 6).reduce((a, x) => a + x, 0) - v.slice(6).reduce((a, x) => a + x, 0);
}
function nwxGet(){ try { const o = JSON.parse(localStorage.getItem(NWX_KEY) || 'null'); return o && isFinite(o.v) && o.d ? o : null; } catch(e){ return null; } }
function nwxDate(iso){ try { return new Date(iso + 'T12:00:00').toLocaleDateString(pageLangCode() === 'zh' ? 'zh-CN' : pageLangCode(), Object.assign({month: 'short', day: 'numeric'}, iso.slice(0, 4) !== String(new Date().getFullYear()) ? {year: 'numeric'} : {})); } catch(e){ return iso; } }
function nwxCalc(){
  if(!$('nwt')) return;
  const net = nwNetNow();
  if($('nwx')){
    const snap = nwxGet();
    if(!snap){ setT('nwxLast', '—'); setT('nwxChg', '—'); setT('nwxPct', '—'); }
    else {
      if($('nwxLast')) $('nwxLast').dir = pageLangCode() === 'ar' ? 'rtl' : 'ltr';
      setT('nwxLast', '\u2066' + fnM(snap.v) + '\u2069 · ' + nwxDate(snap.d));
      if(!isFinite(net)){ setT('nwxChg', '—'); setT('nwxPct', '—'); }
      else {
        const d = net - snap.v, sg = d > 0 ? '+' : d < 0 ? '−' : '';
        setT('nwxChg', '\u2066' + sg + fnM(Math.abs(d)) + '\u2069'); setT('nwxPct', snap.v !== 0 ? '\u2066' + sg + fnP(Math.abs(d / snap.v * 100), 1) + '\u2069' : '—');
      }
    }
  }
  if($('nwaAge')){
    const a = fnV('nwaAge'), out = ['nwaGrp', 'nwaMed', 'nwaMean', 'nwaDiff', 'nwaX'];
    if(!(a >= 18 && a <= 120) || !isFinite(net)){ out.forEach(i => setT(i, '—')); return; }
    /* [upper age bound (exclusive), median, mean, label] — Federal Reserve SCF 2022, Table 2, 2022 dollars */
    const G = [[35, 39000, 183500, 'Under 35'], [45, 135600, 549600, '35–44'], [55, 247200, 975800, '45–54'], [65, 364500, 1566900, '55–64'], [75, 409900, 1794600, '65–74'], [Infinity, 335600, 1624100, '75 or older']];
    const g = G.find(x => a < x[0]), d = net - g[1];
    setT('nwaGrp', g[3]); setT('nwaMed', fnM(g[1])); setT('nwaMean', fnM(g[2]));
    setT('nwaDiff', tr(d >= 0 ? 'nwaAbove' : 'nwaBelow').replace('{v}', fnM(Math.abs(d))));
    setT('nwaX', num(Math.round(net / g[1] * 100) / 100, 2) + '×');
  }
}
document.addEventListener('numera:languagechange', nwxCalc);
document.addEventListener('DOMContentLoaded', nwxCalc);
const b18Hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = n => String(n).padStart(2, '0'); return h ? h + ':' + p(m) + ':' + p(x) : m + ':' + p(x); };
function pcxCalc(){
  if(!$('pcx')) return;
  const ids = ['pcxTime', 'pcxSpeed', 'pcxOther'], mi = $('pcxU').value === 'mi', rv = $('pcxRace').value, tb = $('pcxSplits');
  const fld = $('pcxDist') && $('pcxDist').closest('.field'); if(fld) fld.hidden = rv !== 'c';
  const m = b16z(fnV('pcxM')), s = b16z(fnV('pcxS')), p = m * 60 + s;
  const dist = rv === 'c' ? fnV('pcxDist') : Number(rv) / (mi ? 1.609344 : 1);
  if(!fnOk(m, 0, 999) || !fnOk(s, 0, 59.999) || !(p > 0) || !fnOk(dist, 0.01, 10000)){ ids.forEach(i => setT(i, '—')); if(tb) tb.textContent = ''; return; }
  const U = mi ? 'mi' : 'km';
  setT('pcxTime', b18Hms(p * dist)); setT('pcxSpeed', fnM(3600 / p, 2) + (mi ? ' mph' : ' km/h'));
  setT('pcxOther', b18Hms(mi ? p / 1.609344 : p * 1.609344) + (mi ? ' /km' : ' /mi'));
  if(!tb) return;
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(x => dist / x <= 26) || 1000, rows = [];
  for(let k = step; k < dist - 1e-9; k += step) rows.push(k);
  rows.push(dist);
  const td = 'padding:5px 4px;border-bottom:1px dashed var(--line)';
  tb.innerHTML = rows.map(k => '<tr><td style="' + td + '"><span dir="ltr">' + fnM(k, 4) + ' ' + U + '</span></td><td style="' + td + ';text-align:end"><span dir="ltr">' + b18Hms(p * k) + '</span></td></tr>').join('');
}
document.addEventListener('numera:languagechange', pcxCalc);
document.addEventListener('DOMContentLoaded', pcxCalc);
const B20TQ = {Nm: 1, kNm: 1000, Ncm: 0.01, lbfft: 1.3558179483314004, lbfin: 0.1129848290276167, ozfin: 0.007061551814, kgfm: 9.80665, kgfcm: 0.0980665};
function trxCalc(){
  if(!$('trx')) return;
  const ids = ['trxNm', 'trxLbft', 'trxLbin', 'trxKgm'], F = {N: 1, kgf: 9.80665, lbf: 4.4482216152605}, L = {m: 1, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048};
  const f = fnV('trxF'), ln = fnV('trxL'), a = fnV('trxA'), fu = F[$('trxFU').value], lu = L[$('trxLU').value];
  if(!fnOk(f, 0, 1e12) || !fnOk(ln, 0, 1e9) || !fnOk(a, 0, 180) || !fu || !lu){ ids.forEach(i => setT(i, '—')); return; }
  const nm = f * fu * ln * lu * Math.sin(a * Math.PI / 180), r = Math.abs(nm) < 1e-12 ? 0 : nm;
  setT('trxNm', fnM(r, 3)); setT('trxLbft', fnM(r / B20TQ.lbfft, 3)); setT('trxLbin', fnM(r / B20TQ.lbfin, 2)); setT('trxKgm', fnM(r / B20TQ.kgfm, 4));
}
function trwCalc(){
  if(!$('trw')) return;
  const t = fnV('trwT'), wl = fnV('trwL'), e = fnV('trwE');
  setT('trwSet', fnOk(t, 0, 1e9) && fnOk(wl, 1e-9, 1e9) && fnOk(e, 0, 1e9) ? fnM(t * wl / (wl + e), 2) : '—');
}
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { trxCalc(); trwCalc(); }));
function sipFV(P, i, months, step){
  let fv = 0, inv = 0;
  for(let m = 0; m < months; m++){
    const a = P * Math.pow(1 + step, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, months - m);
  }
  return [fv, inv];
}
function itxSlab(ti, sl){ let t = 0, lo = 0; for(const [up, r] of sl){ if(ti > lo) t += (Math.min(ti, up) - lo) * r; lo = up; } return t; }
function itxSur(ti, tax, sl, old){
  const steps = [[5e6, 0.10], [1e7, 0.15], [2e7, 0.25]].concat(old ? [[5e7, 0.37]] : []);
  let rate = 0, th = 0, rPrev = 0;
  for(const [t, r] of steps){ if(ti > t){ rPrev = rate; rate = r; th = t; } }
  if(!rate) return 0;
  const s = tax * rate, base = itxSlab(th, sl), cap = base * (1 + rPrev) + (ti - th);
  return Math.max(0, Math.min(s, cap - tax));
}
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpDec(){ const lc = pageLangCode(); return lc === 'en' || lc === 'ar' || lc === 'hi' ? 0 : 2; }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
const HRA50 = ['mum', 'del', 'kol', 'che', 'hyd', 'pun', 'amd', 'blr'];
function hraCalc(){
  if(!$('hraB')) return;
  const ids = ['hraXa', 'hraXb', 'hraXc', 'hraE', 'hraT', 'hraEm'], msg = $('hraMsg');
  const B = b4In('hraB'), Dv = b4In('hraD'), H = b4In('hraH'), R = b4In('hraR'), N = b4In('hraN'), C = $('hraC').value;
  if(!(B >= 0) || !(Dv >= 0) || !(H >= 0) || !(R >= 0) || !(B + Dv > 0) || !(N >= 1) || N > 12 || N !== Math.floor(N)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const S = B + Dv, pc = HRA50.includes(C) ? 0.5 : 0.4;
  const a = H * N, b = Math.max(0, R - S / 10) * N, c = pc * S * N, E = Math.min(a, b, c);
  setT('hraXa', dpF(Math.round(a))); setT('hraXb', dpF(Math.round(b))); setT('hraXc', dpF(Math.round(c)));
  setT('hraE', dpF(Math.round(E))); setT('hraT', dpF(Math.round(a - E))); setT('hraEm', dpF(Math.round(E / N)));
}
document.addEventListener('numera:languagechange', hraCalc);
document.addEventListener('DOMContentLoaded', hraCalc);
function ctcTax(ti, nw){
  const NEW = [[4e5, 0], [8e5, 0.05], [12e5, 0.10], [16e5, 0.15], [20e5, 0.20], [24e5, 0.25], [Infinity, 0.30]];
  const OLD = [[25e4, 0], [5e5, 0.05], [10e5, 0.20], [Infinity, 0.30]];
  const sl = nw ? NEW : OLD, s = itxSlab(ti, sl);
  let x = s;
  if(nw){ x = ti <= 12e5 ? Math.max(0, s - 60000) : Math.min(s, ti - 12e5); }
  else if(ti <= 5e5) x = Math.max(0, s - 12500);
  return (x + itxSur(ti, x, sl, !nw)) * 1.04;
}
function ctcCalc(){
  if(!$('ctcC')) return;
  const ids = ['ctcGS', 'ctcEP', 'ctcGr', 'ctcPF', 'ctcTN', 'ctcTO', 'ctcMN', 'ctcMO', 'ctcYN', 'ctcBest'], msg = $('ctcMsg');
  const C = b4In('ctcC'), V = b4In('ctcV'), bp = b4In('ctcB'), T = b4In('ctcT'), I = b4In('ctcI'), O = b4In('ctcO');
  const pm = $('ctcP').value, gi = $('ctcG').value === 'y';
  if(!(C > 0) || C > 1e10 || !(V >= 0) || !(V < C) || !(bp > 0) || bp > 100 || !(T >= 0) || T > 2500 || !(I >= 0) || !(O >= 0)) return b4Fail(ids, msg, 'x');
  const B = bp / 100 * (C - V), w = B / 12;
  const pf = pm === 'none' ? 0 : Math.round(0.12 * (pm === 'cap' ? Math.min(w, 25000) : w)) * 12;
  const gr = gi ? B * 15 / 312 : 0, G = C - pf - gr, Gf = G - V;
  if(!(Gf - pf - T > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const tn = g => ctcTax(Math.max(0, g - Math.min(75000, g)), true);
  const to = g => ctcTax(Math.max(0, g - Math.min(50000, g) - T - Math.min(150000, pf + I) - O), false);
  const TN = tn(G), TO = to(G), MN = (Gf - pf - T - tn(Gf)) / 12, MO = (Gf - pf - T - to(Gf)) / 12;
  const r = x => dpF(Math.round(x));
  setT('ctcGS', r(G)); setT('ctcEP', r(pf)); setT('ctcGr', r(gr)); setT('ctcPF', r(pf));
  setT('ctcTN', r(TN)); setT('ctcTO', r(TO)); setT('ctcMN', r(MN)); setT('ctcMO', r(MO)); setT('ctcYN', r(G - pf - T - TN));
  const b = $('ctcBest'), d = Math.abs(Math.round(MN) - Math.round(MO));
  setT('ctcBest', d < 1 ? (b.dataset.eq || '=') : ((MN > MO ? b.dataset.n : b.dataset.o) || '').replace('#X#', r(d)));
}
document.addEventListener('numera:languagechange', ctcCalc);
document.addEventListener('DOMContentLoaded', ctcCalc);
function epfRun(B, A, R, X, I, rt, V, cap, S){
  let bal = X, acc = 0, own = 0, er = 0, eps = 0, int = 0, m1 = null;
  const n = Math.round((R - A) * 12);
  for(let m = 0; m < n; m++){
    if(m > 0 && m % 12 === 0) B = B * (1 + I / 100);
    const w = cap ? Math.min(B, 25000) : B, e = Math.round(0.12 * w), v = Math.round(V / 100 * B);
    const p = (S && A + m / 12 < 58) ? Math.round(0.0833 * Math.min(B, 25000)) : 0, r = e - p;
    if(!m1) m1 = [e + v, r, p];
    acc += bal * rt / 1200; bal += e + v + r; own += e + v; er += r; eps += p;
    if((m + 1) % 12 === 0 || m === n - 1){ bal += acc; int += acc; acc = 0; }
  }
  return {bal, own, er, eps, int, m1};
}
function epfCalc(){
  if(!$('epfB')) return;
  const ids = ['epfC', 'epfOwn', 'epfEr', 'epfInt', 'epfEPS', 'epfMe', 'epfMr', 'epfMs'], msg = $('epfMsg');
  const B = b4In('epfB'), A = b4In('epfA'), R = b4In('epfR'), X = b4In('epfX'), I = b4In('epfI'), rt = b4In('epfRt'), V = b4In('epfV');
  if(!(B > 0) || B > 1e8 || !(A >= 15) || !(R > A) || R > 70 || !(X >= 0) || !(I >= 0) || I > 50 || !(rt >= 0) || rt > 20 || !(V >= 0) || V > 88) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const o = epfRun(B, A, R, X, I, rt, V, $('epfP').value === 'cap', $('epfS').value === 'y'), r = x => dpF(Math.round(x));
  setT('epfC', r(o.bal)); setT('epfOwn', r(o.own)); setT('epfEr', r(o.er)); setT('epfInt', r(o.int)); setT('epfEPS', r(o.eps));
  setT('epfMe', r(o.m1[0])); setT('epfMr', r(o.m1[1])); setT('epfMs', r(o.m1[2]));
}
document.addEventListener('numera:languagechange', epfCalc);
document.addEventListener('DOMContentLoaded', epfCalc);
function npsRun(B, E, G, O, A, R, X, I, rt){
  const n = Math.round((R - A) * 12), i = rt / 1200;
  let fv = X * Math.pow(1 + i, n), inv = 0;
  for(let m = 0; m < n; m++){
    const a = (B * (E + G) / 100 + O) * Math.pow(1 + I / 100, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, n - m);
  }
  return {fv, inv, first: B * (E + G) / 100 + O};
}
function npsCalc(){
  if(!$('npsB')) return;
  const ids = ['npsC', 'npsInv', 'npsGain', 'npsLS', 'npsAP', 'npsP', 'npsM1', 'npsRule'], msg = $('npsMsg');
  const B = b4In('npsB'), E = b4In('npsE'), G = b4In('npsG'), O = b4In('npsO'), A = b4In('npsA'), R = b4In('npsR'), X = b4In('npsX'),
        I = b4In('npsI'), rt = b4In('npsRt'), L = b4In('npsL'), an = b4In('npsAn'), mx = $('npsS').value === 'g' ? 60 : 80;
  if(!(B >= 0) || B > 1e8 || !(E >= 0) || E > 100 || !(G >= 0) || G > 100 || !(O >= 0) || !(B * (E + G) / 100 + O > 0) || !(A >= 18) || !(R > A) || R > 85 ||
     !(X >= 0) || !(I >= 0) || I > 50 || !(rt >= 0) || rt > 30 || !(L >= 0) || !(an >= 0) || an > 20) return b4Fail(ids, msg, 'x');
  if(L > mx) return b4Fail(ids, msg, mx === 60 ? 'lg' : 'ln');
  b4Ok(msg);
  const o = npsRun(B, E, G, O, A, R, X, I, rt), C = o.fv, LS = C * L / 100, AP = C - LS, r = x => dpF(Math.round(x));
  setT('npsC', r(C)); setT('npsInv', r(o.inv)); setT('npsGain', r(C - o.inv - X)); setT('npsLS', r(LS)); setT('npsAP', r(AP));
  setT('npsP', r(AP * an / 1200)); setT('npsM1', r(o.first));
  const el = $('npsRule'); setT('npsRule', (C <= 8e5 ? el.dataset.s : (C <= 12e5 ? el.dataset.m : (mx === 60 ? el.dataset.g : el.dataset.n))) || '');
}
document.addEventListener('numera:languagechange', npsCalc);
document.addEventListener('DOMContentLoaded', npsCalc);
const ATL_T = [[42,125,248,84,250,496,126,376,744,168,501,991,210,626,1239],[46,137,271,92,274,543,138,411,814,183,545,1080,228,679,1346],[50,149,295,100,298,590,150,447,885,198,590,1169,248,739,1464],[54,161,319,108,322,637,162,483,956,215,641,1269,269,802,1588],[59,176,348,117,349,690,177,527,1045,234,697,1381,292,870,1723],[64,191,378,127,378,749,192,572,1133,254,757,1499,318,948,1877],[70,209,413,139,414,820,208,620,1228,277,826,1635,346,1031,2042],[76,226,449,151,450,891,226,674,1334,301,897,1776,376,1121,2219],[82,244,484,164,489,968,246,733,1452,327,975,1930,409,1219,2414],[90,268,531,178,530,1050,268,799,1582,356,1061,2101,446,1329,2632],[97,289,572,194,578,1145,292,870,1723,388,1156,2290,485,1445,2862],[106,316,626,212,632,1251,318,948,1877,423,1261,2496,529,1577,3122],[116,346,685,231,688,1363,347,1034,2048,462,1377,2727,577,1720,3405],[126,376,744,252,751,1487,379,1129,2237,504,1502,2974,630,1878,3718],[138,411,814,276,823,1629,414,1234,2443,551,1642,3252,689,2053,4066],[151,450,891,302,900,1782,453,1350,2673,602,1794,3553,752,2241,4438],[165,492,974,330,983,1948,495,1475,2921,659,1964,3889,824,2456,4863],[181,539,1068,362,1079,2136,543,1618,3205,722,2152,4261,902,2688,5323],[198,590,1169,396,1180,2337,594,1770,3506,792,2360,4674,990,2950,5843],[218,650,1287,436,1299,2573,654,1949,3860,870,2593,5134,1087,3239,6415],[240,715,1416,480,1430,2833,720,2146,4249,957,2852,5648,1196,3564,7058],[264,787,1558,528,1574,3116,792,2360,4674,1054,3141,6220,1318,3928,7778],[291,867,1717,582,1734,3435,873,2602,5152,1164,3469,6869,1454,4333,8581]];
function atlCalc(){
  if(!$('atlA')) return;
  const ids = ['atlC', 'atlN', 'atlT', 'atlY', 'atlP', 'atlR', 'atlM'], msg = $('atlMsg');
  const A = b4In('atlA'), p = parseInt($('atlS').value, 10), f = $('atlF').value;
  if(!(A >= 18) || A > 40 || Math.floor(A) !== A || !(p >= 1 && p <= 5)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const row = ATL_T[A - 18], k = (p - 1) * 3, y = 60 - A, per = {m: 12, q: 4, h: 2}[f] || 12, c = row[k + ({m: 0, q: 1, h: 2}[f] || 0)], n = per * y;
  setT('atlC', dpF(c)); setT('atlN', dpF(n)); setT('atlT', dpF(c * n)); setT('atlY', dpF(y));
  setT('atlP', dpF(p * 1000)); setT('atlR', dpF(p * 170000)); setT('atlM', dpF(row[k]));
}
document.addEventListener('numera:languagechange', atlCalc);
document.addEventListener('DOMContentLoaded', atlCalc);
function pomCalc(){
  if(!$('pomP')) return;
  const ids = ['pomM', 'pomY', 'pomT', 'pomB'], msg = $('pomMsg');
  const P = b4In('pomP'), r = b4In('pomR'), mx = $('pomJ').value === 'j' ? 15e5 : 9e5;
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > mx) return b4Fail(ids, msg, mx === 9e5 ? 'ms' : 'mj');
  b4Ok(msg);
  const m = Math.round(P * r / 1200);
  setT('pomM', dpF(m)); setT('pomY', dpF(m * 12)); setT('pomT', dpF(m * 60)); setT('pomB', dpF(P + m * 60));
}
function nscCalc(){
  if(!$('nscP')) return;
  const ids = ['nscA', 'nscI', 'nscY1', 'nscY5'], msg = $('nscMsg');
  const P = b4In('nscP'), r = b4In('nscR');
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const A = P * Math.pow(1 + r / 100, 5), y1 = P * r / 100, y5 = P * Math.pow(1 + r / 100, 4) * r / 100;
  setT('nscA', dpF(Math.round(A))); setT('nscI', dpF(Math.round(A - P))); setT('nscY1', dpF(Math.round(y1))); setT('nscY5', dpF(Math.round(y5)));
}
function kvpCalc(){
  if(!$('kvpP')) return;
  const ids = ['kvpA', 'kvpI', 'kvpD'], msg = $('kvpMsg');
  if(!$('kvpS').value && !$('kvpS').dataset.t){ $('kvpS').dataset.t = 1; $('kvpS').value = new Date().toISOString().slice(0, 10); }
  const P = b4In('kvpP'), d = $('kvpS').value;
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const t = new Date(d + 'T00:00:00Z'); const day = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + 115);
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(day, last));
  setT('kvpA', dpF(P * 2)); setT('kvpI', dpF(P));
  setT('kvpD', new Intl.DateTimeFormat(dpLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}).format(t));
}
function scsCalc(){
  if(!$('scsP')) return;
  const ids = ['scsQ', 'scsM', 'scsY', 'scsT', 'scsB'], msg = $('scsMsg');
  const P = b4In('scsP'), r = b4In('scsR');
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > 3e6) return b4Fail(ids, msg, 'mx');
  b4Ok(msg);
  const q = Math.round(P * r / 400);
  setT('scsQ', dpF(q)); setT('scsM', dpF(Math.round(q / 3))); setT('scsY', dpF(q * 4)); setT('scsT', dpF(q * 20)); setT('scsB', dpF(P + q * 20));
}
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { pomCalc(); nscCalc(); kvpCalc(); scsCalc(); }));
function prgCalc(){
  if(!$('prgC')) return;
  const ids = ['prgG', 'prgRt', 'prgAd', 'prgOt', 'prgVt', 'prgN', 'prgK'], msg = $('prgMsg');
  const C = b4In('prgC'), M = $('prgM').value === '' ? 0 : b4In('prgM'), Mp = b4In('prgMp'), P = $('prgP').value === '' ? 0 : b4In('prgP');
  const R = b4In('prgR'), A = b4In('prgA'), D = b4In('prgD'), V = b4In('prgV');
  const pc = x => x >= 0 && x <= 100;
  if(!(C >= 0) || !(M >= 0) || !(P >= 0) || !pc(Mp) || !pc(R) || !pc(A) || !pc(D) || !pc(V) || C > 1e13 || M > 1e13 || P > 1e13) return b4Fail(ids, msg, 'x');
  const T = C + M * Mp / 100, G = T - P;
  if(!(G > 0)) return b4Fail(ids, msg, 'p');
  b4Ok(msg);
  const r2 = x => Math.round(x * 100) / 100;
  const rt = r2(G * R / 100), ad = r2(G * A / 100), ot = r2(G * D / 100), vt = r2(G * V / 100), g = r2(G);
  setT('prgG', b4Fix(g, 2)); setT('prgRt', b4Fix(rt, 2)); setT('prgAd', b4Fix(ad, 2)); setT('prgOt', b4Fix(ot, 2)); setT('prgVt', b4Fix(vt, 2));
  setT('prgN', b4Fix(r2(g - rt - ad - ot + vt), 2)); setT('prgK', b4Fix(r2(T * R / 100), 2));
}
document.addEventListener('numera:languagechange', prgCalc);
document.addEventListener('DOMContentLoaded', prgCalc);
function swpSim(C, W, i, s, beg, months){
  let b = C, w = W, tot = 0, full = 0, out = false; const yr = [];
  let yw = 0, yi = 0;
  for(let m = 1; m <= months; m++){
    if(m > 1 && (m - 1) % 12 === 0) w *= 1 + s;
    let take = 0;
    if(!out){
      if(beg){ take = Math.min(w, b); b -= take; const it = b * i; b += it; yi += it; }
      else { const it = b * i; b += it; yi += it; take = Math.min(w, b); b -= take; }
      if(take >= w - 1e-9) full++; else out = true;
      if(b < 1e-6){ b = 0; if(take >= w - 1e-9 && !out){ out = true; } }
    }
    tot += take; yw += take;
    if(m % 12 === 0){ yr.push([m / 12, yw, yi, b]); yw = 0; yi = 0; }
  }
  return {b, tot, full, yr};
}
function swpCalc(){
  if(!$('swpC')) return;
  const ids = ['swpB', 'swpW', 'swpG', 'swpL', 'swpS', 'swpK'], msg = $('swpMsg');
  const C = b4In('swpC'), W = b4In('swpW0'), R = b4In('swpR'), Y = b4In('swpY'), S = $('swpU').value === '' ? 0 : b4In('swpU'), beg = $('swpM').value === 'b';
  if(!(C > 0) || !(W > 0) || !(R >= 0) || !(Y >= 1) || !(S >= 0) || C > 1e12 || W > 1e12 || R > 30 || Y > 50 || S > 20 || Y % 1){ if($('swpT')) $('swpT').innerHTML = ''; return b4Fail(ids, msg, 'x'); }
  b4Ok(msg);
  const i = R / 1200, s = S / 100, n = Y * 12, d = dpDec();
  const r = swpSim(C, W, i, s, beg, n);
  setT('swpB', dpF(r.b, d)); setT('swpW', dpF(r.tot, d)); setT('swpG', dpF(r.tot + r.b - C, d));
  const L = swpSim(C, W, i, s, beg, 1200).full;
  const ds = (msg && msg.dataset) || {};
  setT('swpL', L >= 1200 ? (ds.n || '∞') : (ds.y || '@y y @m m').replace('@y', Math.floor(L / 12)).replace('@m', L % 12));
  let fv = 0, w = 1;   // future value at month n of a unit withdrawal stream with step-up
  for(let m = 1; m <= n; m++){ if(m > 1 && (m - 1) % 12 === 0) w *= 1 + s; fv += w * Math.pow(1 + i, n - m + (beg ? 1 : 0)); }
  setT('swpS', dpF(C * Math.pow(1 + i, n) / fv, d));
  setT('swpK', dpF(beg ? C * i / (1 + i) : C * i, d));
  const T = $('swpT');
  if(T){
    const h = (T.dataset.h || 'Year|Withdrawn|Returns|Balance').split('|');
    T.innerHTML = '<div style="overflow-x:auto"><table class="eng-table"><thead><tr>' + h.map(x => '<th>' + hEsc(x) + '</th>').join('') + '</tr></thead><tbody>' +
      r.yr.map(y => '<tr><td>' + y[0] + '</td><td dir="ltr">' + dpF(y[1], d) + '</td><td dir="ltr">' + dpF(y[2], d) + '</td><td dir="ltr">' + dpF(y[3], d) + '</td></tr>').join('') + '</tbody></table></div>';
  }
}
document.addEventListener('numera:languagechange', swpCalc);
document.addEventListener('DOMContentLoaded', swpCalc);
const LKC_U = {one: 1, th: 1e3, lakh: 1e5, crore: 1e7, arab: 1e9, lcr: 1e12, mn: 1e6, bn: 1e9, tn: 1e12};
function lkcLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function lkcF(x, loc){ return new Intl.NumberFormat(loc || lkcLoc(), {maximumFractionDigits: Math.abs(x) >= 1 ? 4 : 8}).format(Math.round(x * 1e8) / 1e8); }
function lkcCalc(){
  if(!$('lkcN')) return;
  const ids = ['lkcV', 'lkcI', 'lkcL', 'lkcC', 'lkcM', 'lkcB', 'lkcW', 'lkcW2'], msg = $('lkcMsg');
  const n = b4In('lkcN'), u = LKC_U[$('lkcU').value];
  if(!(n >= 0) || !u || n * u > 1e18) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const v = n * u, ds = (msg && msg.dataset) || {};
  setT('lkcV', lkcF(v, 'en-IN')); setT('lkcI', lkcF(v, 'en-US'));
  setT('lkcL', lkcF(v / 1e5)); setT('lkcC', lkcF(v / 1e7)); setT('lkcM', lkcF(v / 1e6)); setT('lkcB', lkcF(v / 1e9));
  const w = Math.round(v), cr = Math.floor(w / 1e7), lk = Math.floor(w % 1e7 / 1e5), th = Math.floor(w % 1e5 / 1e3), rest = w % 1e3, parts = [];
  const nm = k => ds[k] || k;
  if(cr) parts.push(lkcF(cr) + ' ' + nm('c')); if(lk) parts.push(lk + ' ' + nm('l')); if(th) parts.push(th + ' ' + nm('t')); if(rest || !parts.length) parts.push(String(rest));
  setT('lkcW', parts.join(' '));
  const big = v >= 1e12 ? [1e12, 'tn'] : v >= 1e9 ? [1e9, 'b'] : v >= 1e6 ? [1e6, 'm'] : v >= 1e3 ? [1e3, 't'] : [1, ''];
  setT('lkcW2', lkcF(v / big[0]) + (big[1] ? ' ' + nm(big[1]) : ''));
}
document.addEventListener('numera:languagechange', lkcCalc);
document.addEventListener('DOMContentLoaded', lkcCalc);
function cgpLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function cgpN(x, d){ return new Intl.NumberFormat(cgpLoc(), {minimumFractionDigits: 0, maximumFractionDigits: d}).format(x); }
function cgpPct(x){ return new Intl.NumberFormat(cgpLoc(), {style: 'percent', minimumFractionDigits: 0, maximumFractionDigits: 2}).format(Math.round(x * 100) / 10000); }
function cgpCalc(){
  if(!$('cgpC')) return;
  const ids = ['cgpP', 'cgpD', 'cgpR', 'cgpA', 'cgpAP'], msg = $('cgpMsg'), ds = (msg && msg.dataset) || {};
  const c = b4In('cgpC'), s = b4In('cgpS'), n = b4In('cgpN'), f = b4In('cgpF'), t = b4In('cgpT');
  if(!(s > 0 && s <= 100) || !(n >= 0 && n < s) || !(c >= 0 && c <= s) || !(f > 0 && f <= 20)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const ten = s === 10;
  setT('cgpP', ten ? cgpPct(c * f) : '—');
  if(c < n) setT('cgpD', ds.f || '—');
  else { const X = 1 + 3 * (s - c) / (s - n); setT('cgpD', cgpN(Math.floor(X * 10 + 1e-9) / 10, 1)); }
  setT('cgpR', ten && t >= 0 && t <= 100 ? cgpN(Math.round(t / f * 100) / 100, 2) : '—');
  const gp = [1, 2, 3, 4, 5, 6].map(i => $('cgpG' + i)).filter(e => e && e.value !== '').map(e => Number(e.value));
  if(gp.length){ const a = gp.reduce((x, y) => x + y, 0) / gp.length; setT('cgpA', cgpN(Math.round(a * 100) / 100, 2)); setT('cgpAP', cgpPct(a * 9.5)); }
  else { setT('cgpA', '—'); setT('cgpAP', '—'); }
}
document.addEventListener('numera:languagechange', cgpCalc);
document.addEventListener('DOMContentLoaded', cgpCalc);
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
document.addEventListener('numera:languagechange', mkrCalc);
document.addEventListener('DOMContentLoaded', mkrCalc);
const EFP_PRICES = {'95': [26.50, 24.00], '92': [24.50, 22.25], '80': [22.75, 20.75], 'd': [22.50, 20.50], 'c': [15.50, 13.00]};
function efpCalc(){
  if(!$('efpK')) return;
  const ids = ['efpP', 'efpQ', 'efpN', 'efpO', 'efpD', 'efpKm', 'efpL'], msg = $('efpMsg');
  const pr = EFP_PRICES[$('efpF').value] || EFP_PRICES['92'];
  const K = b4In('efpK'), C = b4In('efpC'), A = $('efpA').value === '' ? 0 : b4In('efpA');
  if(!(K >= 0) || !(C > 0) || C > 100 || !(A >= 0) || K > 1e7 || A > 1e10) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const Q = K * C / 100, N = Q * pr[0], O = Q * pr[1];
  setT('efpP', b4Fix(pr[0], 2)); setT('efpQ', b4Fix(Q, 2)); setT('efpN', b4Fix(N, 2)); setT('efpO', b4Fix(O, 2));
  setT('efpD', b4Fix(N - O, 2)); setT('efpKm', K > 0 ? b4Fix(pr[0] * C / 100, 2) : '—'); setT('efpL', b4Fix(A / pr[0], 2));
}
document.addEventListener('numera:languagechange', efpCalc);
document.addEventListener('DOMContentLoaded', efpCalc);
function u9Int(id){ const v = uxV(id); return Number.isInteger(v) ? v : NaN; }
function wlxCalc(){
  if(!$('wlx')) return; const ids = ['wlxS', 'wlxSl', 'wlxPr', 'wlxR'], ft = $('wlxU').value === 'ft';
  const k = ft ? 30.48 : 100, ki = ft ? 2.54 : 1, L = uxV('wlxL') * k, W = uxV('wlxW') * k, rw = uxV('wlxRw') * ki, rl = uxV('wlxRl') * k;
  const rr = $('wlxP').value === '' ? 0 : uxV('wlxP') * ki;
  if(!(L > 0 && W > 0 && rw > 0 && rl > 0 && rr >= 0 && L < 1e6 && W < 1e6)) return uxDash(ids);
  let s = W + (ft ? 10.16 : 10); if(rr > 0) s = Math.ceil(s / rr - 1e-9) * rr;
  const n = Math.ceil(L / rw - 1e-9), pr = Math.floor(rl / s + 1e-9);
  setT('wlxS', uxN(n, 0)); setT('wlxSl', u2F(s / k, 2)); setT('wlxPr', uxN(pr, 0)); setT('wlxR', pr > 0 ? uxN(Math.ceil(n / pr), 0) : '—');
}
function cbxCalc(){
  if(!$('cbx')) return; const ids = ['cbxN', 'cbxH', 'cbxP'], T = uxV('cbxT'), F = $('cbxF').value === '' ? 0 : uxV('cbxF'), S = $('cbxS').value === '' ? 0 : uxV('cbxS'), K = uxV('cbxK');
  if(!(T >= 0 && F >= 0 && S >= 0 && F + S <= T && T < 1e5)) return uxDash(ids);
  setT('cbxN', uxN(T - F - S, 1)); setT('cbxH', uxN(T - F - S / 2, 1)); setT('cbxP', K > 0 ? u2P(T * 4 / K * 100, 0) : '—');
}
function cixCalc(){
  if(!$('cix')) return; const ids = ['cixS', 'cixI', 'cixZ'], z = {'90': 1.6448536269514722, '95': 1.959963984540054, '99': 2.5758293035489004}[$('cixC').value];
  const E = uxV('cixE') / 100, p = uxV('cixP') / 100, N = $('cixN').value === '' ? 0 : uxV('cixN');
  if(!(z && E > 0 && E < 1 && p > 0 && p < 1 && N >= 0)) return uxDash(ids);
  const n0 = z * z * p * (1 - p) / (E * E), n = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
  setT('cixS', uxN(Math.ceil(n - 1e-9), 0)); setT('cixI', uxN(Math.ceil(n0 - 1e-9), 0)); setT('cixZ', u2F(z, 3));
}
function shxCalc(){
  if(!$('shx')) return; const ids = ['shxWk', 'shxY', 'shxMo', 'shxE'], R = uxV('shxR'), H = uxV('shxH'), O = $('shxO').value === '' ? 0 : uxV('shxO'), M = uxV('shxM'), W = uxV('shxW');
  if(!(R >= 0 && H >= 0 && O >= 0 && M >= 1 && M <= 5 && W > 0 && W <= 53 && H + O <= 168 && H + O > 0)) return uxDash(ids);
  const wk = R * H + R * M * O;
  setT('shxWk', u2F(wk, 2)); setT('shxY', u2F(wk * W, 2)); setT('shxMo', u2F(wk * W / 12, 2)); setT('shxE', u2F(wk / (H + O), 2));
}
function bdxCalc(){
  if(!$('bdx')) return; const ids = ['bdxD', 'bdxE', 'bdxW', 'bdxH'], m = /^(\d{4})-(\d{2})/.exec($('bdxM').value || ''), hd = uxV('bdxHd');
  const we = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0]}[$('bdxWe').value];
  if(!m || !we || !(+m[2] >= 1 && +m[2] <= 12)) return uxDash(ids);
  const y = +m[1], mo = +m[2], d = new Date(Date.UTC(y, mo, 0)).getUTCDate(); let e = 0;
  for(let i = 1; i <= d; i++) if(we.includes(new Date(Date.UTC(y, mo - 1, i)).getUTCDay())) e++;
  setT('bdxD', uxN(d, 0)); setT('bdxE', uxN(e, 0)); setT('bdxW', uxN(d - e, 0)); setT('bdxH', hd >= 0 && hd <= 24 ? uxN((d - e) * hd, 2) : '—');
}
function u9Gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function ldxCalc(){
  if(!$('ldx')) return; const ids = ['ldxQ', 'ldxR', 'ldxMx', 'ldxD'], A = u9Int('ldxA'), B = u9Int('ldxB');
  if(!(A >= 0 && B >= 1 && A <= 1e12 && B <= 1e9)) return uxDash(ids);
  const q = Math.floor(A / B), r = A % B, g = u9Gcd(r, B), dec = u7Comma() ? ',' : '.';
  setT('ldxQ', uxN(q, 0)); setT('ldxR', uxN(r, 0));
  setT('ldxMx', '\u2066' + (r === 0 ? uxN(q, 0) : (q ? uxN(q, 0) + ' ' : '') + (r / g) + '/' + (B / g)) + '\u2069');
  let s = '', rem = r, seen = new Map(), rep = -1;
  while(rem && s.length < 60){ if(seen.has(rem)){ rep = seen.get(rem); break; } seen.set(rem, s.length); rem *= 10; s += Math.floor(rem / B); rem %= B; }
  const frac = rep >= 0 ? s.slice(0, rep) + '(' + s.slice(rep) + ')' : s + (rem ? '…' : '');
  const dv = uxN(q, 0) + (frac ? dec + frac : ''), de = $('ldxD'); de.dir = 'ltr'; de.style.whiteSpace = dv.length <= 18 ? 'nowrap' : 'normal'; de.style.wordBreak = 'break-all'; setT('ldxD', '\u2066' + dv + '\u2069');
}
function saxCalc(){
  if(!$('sax')) return; const ids = ['saxA2', 'saxV2', 'saxR1', 'saxR2'], A = uxV('saxA'), V = uxV('saxV'), k = uxV('saxK');
  if(!(A > 0 && V > 0 && k > 0 && k < 1e4)) return uxDash(ids);
  setT('saxA2', uxN(A * k * k, 4)); setT('saxV2', uxN(V * k * k * k, 4)); setT('saxR1', uxN(A / V, 4)); setT('saxR2', uxN(A / V / k, 4));
}
function wtxCalc(){
  if(!$('wtx')) return; const ids = ['wtxNow', 'wtxNeed', 'wtxT', 'wtxE'], V = uxV('wtxV'), F = uxV('wtxF'), P = $('wtxP').value === '' ? 0 : uxV('wtxP');
  if(!(V > 0 && F > 0 && P >= 0 && P <= 100 && V < 1e9)) return uxDash(ids);
  const now = V * P / 100, need = V - now;
  setT('wtxNow', uxN(now, 2)); setT('wtxNeed', uxN(need, 2)); setT('wtxT', u9HM(need / F)); setT('wtxE', u9HM(now / F));
}
function ctxCalc(){
  if(!$('ctx')) return; const ids = ['ctxY', 'ctxM', 'ctxS'], H = uxV('ctxH');
  if(!(H > 0 && H <= 136)) return uxDash(ids);
  const P = [[0, 0], [1, 1], [3, 4], [6, 10], [12, 15], [24, 24]]; let t = 24 + (H - 24) / 4 * 12;
  if(H <= 24) for(let i = 1; i < P.length; i++) if(H <= P[i][1]){ t = P[i - 1][0] + (H - P[i - 1][1]) / (P[i][1] - P[i - 1][1]) * (P[i][0] - P[i - 1][0]); break; }
  const r = Math.round(t), st = r < 12 ? 'k' : r < 84 ? 'y' : r <= 120 ? 'm' : 's', ds = ($('cagStage') && $('cagStage').dataset) || {};
  setT('ctxY', uxN(Math.floor(r / 12), 0)); setT('ctxM', uxN(r % 12, 0)); setT('ctxS', ds[st] || st);
}
function pvxCalc(){
  if(!$('pvx')) return; const ids = ['pvxP', 'pvxN', 'pvxI'], d = $('pvxU').value === 'ft' ? 12 : 100;
  const L = uxV('pvxL'), W = uxV('pvxW'), pl = uxV('pvxPl') / d, pw = uxV('pvxPw') / d;
  if(!(L > 0 && W > 0 && pl > 0 && pw > 0 && 2 * pw < Math.min(L, W) && L < 1e5 && W < 1e5)) return uxDash(ids);
  const P = 2 * (L + W);
  setT('pvxP', u2F(P, 2)); setT('pvxN', uxN(Math.ceil((P - 4 * pw) / pl - 1e-9), 0)); setT('pvxI', u2F((L - 2 * pw) * (W - 2 * pw), 2));
}
const U9_CALCS = {wlx: wlxCalc, cbx: cbxCalc, cix: cixCalc, shx: shxCalc, bdx: bdxCalc, ldx: ldxCalc, sax: saxCalc, wtx: wtxCalc, ctx: ctxCalc, pvx: pvxCalc};
function u9All(){ Object.values(U9_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u9All);
document.addEventListener('DOMContentLoaded', u9All);
function wbxCalc(){
  if(!$('wbx')) return; const ids = ['wbxMs', 'wbxKm', 'wbxMph', 'wbxKn', 'wbxB'], v = uxV('wbxV');
  const f = {kmh: 1 / 3.6, mph: 0.44704, ms: 1, kn: 1852 / 3600}[$('wbxU').value];
  if(!(f && v >= 0 && v < 1e4)) return uxDash(ids);
  const ms = v * f, r = Math.round(ms * 10) / 10, B = [0.3, 1.6, 3.4, 5.5, 8.0, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7].filter(t => r >= t).length;
  setT('wbxMs', u2F(ms, 2)); setT('wbxKm', u2F(ms * 3.6, 2)); setT('wbxMph', u2F(ms / 0.44704, 2)); setT('wbxKn', u2F(ms * 3600 / 1852, 2)); setT('wbxB', uxN(B, 0));
}
function ecxCalc(){
  if(!$('ecx')) return; const ids = ['ecxK', 'ecxG', 'ecxH'], B = uxV('ecxB'), F = $('ecxF').value === '' ? 0 : uxV('ecxF'), T = uxV('ecxT'), P = uxV('ecxP'), E = uxV('ecxE');
  if(!(B > 0 && B < 1e4 && F >= 0 && T > F && T <= 100 && P > 0 && P < 1e4 && E > 0 && E <= 100)) return uxDash(ids);
  const k = B * (T - F) / 100, g = k / (E / 100);
  setT('ecxK', u2F(k, 2)); setT('ecxG', u2F(g, 2)); setT('ecxH', u9HM(g / P * 60));
}
function dpxCalc(){
  if(!$('dpx')) return; const ids = ['dpxD', 'dpxS', 'dpxA'], F = $('dpxU').value === 'f', t = uxV('dpxT'), RH = uxV('dpxRH');
  const T = F ? (t - 32) / 1.8 : t;
  if(!(T > -45 && T < 70 && RH > 0 && RH <= 100)) return uxDash(ids);
  const g = Math.log(RH / 100) + 17.62 * T / (243.12 + T), td = 243.12 * g / (17.62 - g), es = 6.112 * Math.exp(17.62 * T / (243.12 + T));
  const D = F ? td * 1.8 + 32 : td;
  setT('dpxD', u2F(D, 1) + (F ? ' °F' : ' °C')); setT('dpxS', u2F(t - D, 1) + (F ? ' °F' : ' °C')); setT('dpxA', u2F(216.7 * (RH / 100 * es) / (273.15 + T), 1));
}
function vsxCalc(){
  if(!$('vsx')) return; const ids = ['vsxA', 'vsxS', 'vsxP'], k = $('vsxPh').value === '3' ? Math.sqrt(3) : 2, rho = $('vsxM').value === 'al' ? 0.017241 / 0.61 : 0.017241;
  const V = uxV('vsxV'), I = uxV('vsxI'), L = uxV('vsxL') * ($('vsxLU').value === 'ft' ? 0.3048 : 1), p = uxV('vsxPct');
  if(!(V > 0 && I > 0 && L > 0 && p > 0 && p < 100 && V < 1e6 && I < 1e5 && L < 1e5)) return uxDash(ids);
  const A = k * L * I * rho / (V * p / 100), S = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630].find(x => x >= A - 1e-9);
  setT('vsxA', u2F(A, 2) + ' mm²'); $('vsxS').style.whiteSpace = 'nowrap'; setT('vsxS', S ? uxN(S, 1) + ' mm²' : '> 630 mm²'); setT('vsxP', S ? u2P(k * I * rho * L / S / V * 100, 2) : '—');
}
function dtxCalc(){
  if(!$('dtx')) return; const ids = ['dtxD', 'dtx72', 'dtxT'], r = uxV('dtxR');
  if(!(r > 0 && r <= 1000)) return uxDash(ids);
  setT('dtxD', u2F(Math.log(2) / Math.log(1 + r / 100), 2)); setT('dtx72', u2F(72 / r, 2)); setT('dtxT', u2F(Math.log(3) / Math.log(1 + r / 100), 2));
}
function scxCalc(){
  if(!$('scx')) return; const ids = ['scxLen', 'scxA', 'scxPer'], im = $('scxU').value === 'in', d = im ? 12 : 100;
  const N = uxV('scxN'), T = uxV('scxT'), R = $('scxR').value === '' ? 0 : uxV('scxR'), W = uxV('scxW');
  if(!(Number.isInteger(N) && N >= 1 && N <= 500 && T > 0 && R >= 0 && W > 0 && T < 1e4 && R < 1e4 && W < 1e4)) return uxDash(ids);
  const len = N * (T + R) / d;
  setT('scxLen', u2F(len, 2)); setT('scxA', u2F(len * W / d, 2)); setT('scxPer', uxN(T + R, 2));
}
function rixCalc(){
  if(!$('rix')) return; const ids = ['rixM', 'rixY', 'rix40'], R = uxV('rixR'), p = uxV('rixP');
  if(!(R > 0 && R < 1e9 && p > 0 && p <= 100)) return uxDash(ids);
  setT('rixM', u2F(R / (p / 100), 2)); setT('rixY', u2F(R / (p / 100) * 12, 2)); setT('rix40', u2F(R * 40, 2));
}
function adxCalc(){
  if(!$('adx')) return; const ids = ['adxD', 'adxW', 'adxWk', 'adxDy'], m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($('adxS').value || ''), n = uxV('adxN');
  if(!m || !(Number.isInteger(n) && n >= 0 && n <= 100000)) return uxDash(ids);
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]) + ($('adxOp').value === 'sub' ? -1 : 1) * n * 864e5, d = new Date(t);
  if(isNaN(t)) return uxDash(ids);
  $('adxD').style.whiteSpace = 'nowrap'; setT('adxD', '\u2066' + d.toISOString().slice(0, 10) + '\u2069'); setT('adxW', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', timeZone: 'UTC'}).format(d));
  setT('adxWk', uxN(Math.floor(n / 7), 0)); setT('adxDy', uxN(n % 7, 0));
}
function srxCalc(){
  if(!$('srx')) return; const ids = ['srxT', 'srxA', 'srxN'], C = uxV('srxC'), T = uxV('srxG'), Y = uxV('srxY');
  if(!(C > 0 && T > 0 && Y > 0 && Y <= 60 && C < 1e12 && T < 1e12)) return uxDash(ids);
  const a = Math.pow(T / C, 1 / Y) - 1;
  setT('srxT', u2P((T / C - 1) * 100, 2)); setT('srxA', u2P(a * 100, 2)); setT('srxN', u2F(C * a, 2));
}
function ffxCalc(){
  if(!$('ffx')) return; const ids = ['ffxL', 'ffxF', 'ffxN'], im = $('ffxU').value === 'imp', w = uxV('ffxW'), h = uxV('ffxH'), bf = uxV('ffxB');
  if(!(w > 0 && w < 2000 && h > 0 && h < 400 && bf >= 0 && bf < 100)) return uxDash(ids);
  const l = w * (1 - bf / 100), kg = im ? l * 0.45359237 : l, m = im ? h * 0.0254 : h / 100, f = kg / (m * m);
  setT('ffxL', u2F(l, 1)); setT('ffxF', u2F(f, 2)); setT('ffxN', u2F(f + 6.1 * (1.8 - m), 2));
}
const U10_CALCS = {wbx: wbxCalc, ecx: ecxCalc, dpx: dpxCalc, vsx: vsxCalc, dtx: dtxCalc, scx: scxCalc, rix: rixCalc, adx: adxCalc, srx: srxCalc, ffx: ffxCalc};
function u10All(){ Object.values(U10_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u10All);
document.addEventListener('DOMContentLoaded', u10All);
function dsxCalc(){
  if(!$('dsx')) return; const ids = ['dsxF', 'dsxE', 'dsxS'], P = uxV('dsxP'), ds = ['dsxA', 'dsxB', 'dsxC'].map(i => $(i).value === '' ? 0 : uxV(i));
  if(!(P > 0 && P < 1e12 && ds.every(d => d >= 0 && d <= 100))) return uxDash(ids);
  const f = ds.reduce((a, d) => a * (1 - d / 100), P);
  setT('dsxF', u2F(f, 2)); setT('dsxE', u2P((1 - f / P) * 100, 2)); setT('dsxS', u2F(P - f, 2));
}
function gsxCalc(){
  if(!$('gsx')) return; const ids = ['gsxM', 'gsxC', 'gsxI'], G = uxV('gsxG'), S = $('gsxS').value === '' ? 0 : uxV('gsxS'), R = uxV('gsxR'), Y = uxV('gsxY');
  if(!(G > 0 && G < 1e13 && S >= 0 && R >= 0 && R < 100 && Y > 0 && Y <= 100)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, g = Math.pow(1 + r, n), fv = S * g;
  if(fv >= G){ setT('gsxM', u2F(0, 2)); setT('gsxC', u2F(S, 2)); setT('gsxI', u2F(G - S, 2)); return; }
  const pm = r ? (G - fv) * r / (g - 1) : (G - fv) / n;
  setT('gsxM', u2F(pm, 2)); setT('gsxC', u2F(pm * n + S, 2)); setT('gsxI', u2F(G - pm * n - S, 2));
}
function laxCalc(){
  if(!$('lax')) return; const ids = ['laxL', 'laxT', 'laxI'], P = uxV('laxP'), R = uxV('laxR'), Y = uxV('laxY');
  if(!(P > 0 && P < 1e10 && R >= 0 && R < 100 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, L = r ? P * (1 - Math.pow(1 + r, -n)) / r : P * n;
  setT('laxL', u2F(L, 2)); setT('laxT', u2F(P * n, 2)); setT('laxI', u2F(P * n - L, 2));
}
function mfxCalc(){
  if(!$('mfx')) return; const ids = ['mfxA', 'mfxF'], v = uxV('mfxV'), apr = $('mfxM').value === 'apr';
  if(!(v > 0 && (apr ? v < 100 : v < 0.05))) return uxDash(ids);
  const a = apr ? v : v * 2400;
  setT('mfxA', u2P(a, 2)); setT('mfxF', u2F(a / 2400, 5));
}
function mpxCalc(){
  if(!$('mpx')) return; const ids = ['mpxM', 'mpxP'], S = uxV('mpxS'), D = uxV('mpxD');
  if(!(S > 0 && D > 0 && S > D && S < 400 && D < 300)) return uxDash(ids);
  setT('mpxM', uxN(Math.round(D + (S - D) / 3), 0)); setT('mpxP', uxN(S - D, 0));
}
function hwxCalc(){
  if(!$('hwx')) return; const ids = ['hwxR', 'hwxM', 'hwxW'], S = uxV('hwxS'), H = uxV('hwxH'), W = uxV('hwxWk');
  if(!(S > 0 && S < 1e12 && H > 0 && H <= 168 && W > 0 && W <= 53)) return uxDash(ids);
  setT('hwxR', u2F(S / (H * W), 2)); setT('hwxM', u2F(S / 12, 2)); setT('hwxW', u2F(S / W, 2));
}
function gmxCalc(){
  if(!$('gmx')) return; const ids = ['gmxG', 'gmxI'], v = uxV('gmxV'), mg = $('gmxU').value === 'mmol' ? v * 18.016 : v;
  if(!(mg >= 40 && mg <= 600)) return uxDash(ids);
  const g = 3.31 + 0.02392 * mg;
  setT('gmxG', u2F(g, 1) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%')); setT('gmxI', uxN(Math.round((g - 2.15) * 10.929), 0));
}
function kbxCalc(){
  if(!$('kbx')) return; const ids = ['kbxK', 'kbxH', 'kbxF'], met = +$('kbxA').value, w = uxV('kbxW'), kg = $('kbxU').value === 'lb' ? w * 0.45359237 : w, m = uxV('kbxM');
  if(!(met > 0 && kg >= 20 && kg <= 400 && m > 0 && m <= 1440)) return uxDash(ids);
  const k = met * 3.5 * kg / 200 * m;
  setT('kbxK', uxN(Math.round(k), 0)); setT('kbxH', uxN(Math.round(k / m * 60), 0)); setT('kbxF', uxN(Math.round(k / 7.7), 0));
}
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function snxCalc(){
  if(!$('snx')) return; const ids = ['snxS', 'snxE', 'snxC'], t = ($('snxN').value || '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return uxDash(ids);
  const x = parseFloat(t); if(!isFinite(x)) return uxDash(ids);
  if(x === 0){ ['snxS', 'snxE', 'snxC'].forEach(i => setT(i, '0')); return; }
  const [ms, es] = x.toExponential().split('e'), e = +es, m = parseFloat(ms), e3 = Math.floor(e / 3) * 3, me = parseFloat((x / Math.pow(10, e3)).toPrecision(15));
  const L = '\u2066', R = '\u2069';
  setT('snxS', L + uxN(m, 15) + ' × 10' + u12Sup(e) + R); setT('snxE', L + uxN(me, 15) + ' × 10' + u12Sup(e3) + R); setT('snxC', L + ms.replace('-', '−') + 'E' + e + R);
}
function zsxCalc(){
  if(!$('zsx')) return; const ids = ['zsxZ', 'zsxB', 'zsxA'], x = uxV('zsxX'), mu = uxV('zsxM'), sd = uxV('zsxS');
  if(!(isFinite(x) && isFinite(mu) && sd > 0)) return uxDash(ids);
  const z = (x - mu) / sd, p = b6Phi(z);
  setT('zsxZ', u2F(z, 2)); setT('zsxB', u2P(p * 100, 2)); setT('zsxA', u2P((1 - p) * 100, 2));
}
const U12_CALCS = {dsx: dsxCalc, gsx: gsxCalc, lax: laxCalc, mfx: mfxCalc, mpx: mpxCalc, hwx: hwxCalc, gmx: gmxCalc, kbx: kbxCalc, snx: snxCalc, zsx: zsxCalc};
function u12All(){ Object.values(U12_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u12All);
document.addEventListener('DOMContentLoaded', u12All);
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function bexCalc(){
  if(!$('bex')) return; const ids = ['bexB', 'bexT', 'bexD'], imp = $('bexU').value === 'i', h = uxV('bexH'), w = uxV('bexW'), t = uxV('bexT2');
  if(!(h > 0 && h < 400 && w > 0 && w < 2000 && t >= 10 && t <= 60)) return uxDash(ids);
  const b = imp ? 703 * w / (h * h) : w / Math.pow(h / 100, 2), tw = imp ? t * h * h / 703 : t * Math.pow(h / 100, 2);
  setT('bexB', u2F(b, 1)); setT('bexT', u2F(tw, 1)); setT('bexD', u14S(tw - w, 1));
}
function whxCalc(){
  if(!$('whx')) return; const ids = ['whxM', 'whxL', 'whxH'], h = uxV('whxHt');
  if(!(h > 0 && h < 400)) return uxDash(ids);
  setT('whxM', u2F(h * 0.5, 1)); setT('whxL', u2F(h * 0.4, 1)); setT('whxH', u2F(h * 0.6, 1));
}
function otxCalc(){
  if(!$('otx')) return; const ids = ['otxN', 'otxP', 'otxE'], r = uxV('otxR'), m = +$('otxM').value, h = uxV('otxH'), g = uxV('otxG');
  if(!(r > 0 && m > 0 && h >= 0 && h < 200 && g > 0)) return uxDash(ids);
  const extra = Math.max(0, g - r * h), n = extra / (r * m), tot = h + n;
  setT('otxN', u2F(n, 1)); setT('otxP', u2F(extra, 2)); setT('otxE', tot > 0 ? u2F(Math.max(g, r * h) / tot, 2) : '—');
}
function rtmCalc(){
  if(!$('rtm')) return; const ids = ['rtmP', 'rtmG', 'rtmN'], rent = uxV('rtmR'), ex = u13Opt('rtmE'), y = uxV('rtmY');
  if(!(rent > 0 && ex >= 0 && y > 0 && y < 100)) return uxDash(ids);
  const net = rent * 12 - ex; if(!(net > 0)) return uxDash(ids);
  const p = net / (y / 100);
  setT('rtmP', uxN(Math.round(p), 0)); setT('rtmG', u13Pct(rent * 12 / p * 100, 2)); setT('rtmN', u2F(net, 2));
}
function u14InvN(p){
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], lo = 0.02425;
  let q, r;
  if(p < lo){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if(p > 1 - lo){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function czxCalc(){
  if(!$('czx')) return; const ids = ['czxT', 'czxO', 'czxA'], c = uxV('czxC');
  if(!(c > 0 && c < 100)) return uxDash(ids);
  const a = 1 - c / 100;
  setT('czxT', u2F(u14InvN(1 - a / 2), 4)); setT('czxO', u2F(u14InvN(1 - a), 4)); setT('czxA', uxN(+a.toPrecision(6), 6));
}
function fexCalc(){
  if(!$('fex')) return; const ids = ['fexS', 'fexI', 'fexF', 'fexL'], B = uxV('fexB'), r = uxV('fexR'), f = u13Opt('fexP'), m = uxV('fexM'), P = uxV('fexPay');
  if(!(B > 0 && B < 1e9 && r >= 0 && r < 100 && f >= 0 && f < 50 && Number.isInteger(m) && m > 0 && m <= 60 && P > 0)) return uxDash(ids);
  const i = r / 1200; let b = B, I = 0;
  for(let k = 0; k < m && b > 0.005; k++){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; }
  const fee = B * f / 100;
  setT('fexS', u14S(I - fee, 2).replace(/^\+/, '')); setT('fexI', u2F(I, 2)); setT('fexF', u2F(fee, 2)); setT('fexL', u2F(Math.max(0, B + fee - P * m), 2));
}
function teyCalc(){
  if(!$('tey')) return; const ids = ['teyF', 'teyC'], y = uxV('teyY'), t = +$('teyT').value, s = u13Opt('teyS');
  if(!(y > 0 && y < 100 && t >= 0 && s >= 0 && t + s < 100)) return uxDash(ids);
  setT('teyF', u13Pct(y / (1 - t / 100), 2)); setT('teyC', u13Pct(y / (1 - (t + s) / 100), 2));
}
function upxCalc(){
  if(!$('upx')) return; const ids = ['upxH', 'upxP', 'upxQ', 'upxF']; let t = ($('upxU').value || '').trim();
  if(!t) return uxDash(ids);
  if(!/^[a-z][a-z0-9+.-]*:/i.test(t)) t = 'https://' + t;
  let u; try { u = new URL(t); } catch(_) { return uxDash(ids); }
  if(!u.hostname) return uxDash(ids);
  let n = 0; u.searchParams.forEach(() => n++);
  setT('upxH', u.hostname); setT('upxP', decodeURIComponent(u.pathname) || '/'); setT('upxQ', uxN(n, 0)); setT('upxF', u.hash ? u.hash.slice(1) : '—');
}
function lixCalc(){
  if(!$('lix')) return; const ids = ['lixP', 'lixA'], m1 = uxV('lixM1'), b1 = uxV('lixB1'), m2 = uxV('lixM2'), b2 = uxV('lixB2');
  if(![m1, b1, m2, b2].every(isFinite)) return uxDash(ids);
  if(Math.abs(m1 - m2) < 1e-12){ setT('lixP', '∥'); setT('lixA', uxN(0, 0) + '°'); return; }
  const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1, den = 1 + m1 * m2;
  const ang = Math.abs(den) < 1e-12 ? 90 : Math.atan(Math.abs((m1 - m2) / den)) * 180 / Math.PI;
  const sep = ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()) ? '; ' : ', ';
  setT('lixP', '\u2066(' + uxN(+x.toFixed(6), 4) + sep + uxN(+y.toFixed(6), 4) + ')\u2069'); setT('lixA', uxN(+ang.toFixed(6), 2) + '°');
}
function dhxCalc(){
  if(!$('dhx')) return; const ids = ['dhxP', 'dhxD', 'dhxC'], S = uxV('dhxS'), d = uxV('dhxDp'), c = u13Opt('dhxCp');
  if(!(S > 0 && S < 1e12 && d > 0 && d <= 100 && c >= 0 && c < 50)) return uxDash(ids);
  const p = S / ((d + c) / 100);
  setT('dhxP', uxN(Math.round(p), 0)); setT('dhxD', u2F(p * d / 100, 2)); setT('dhxC', u2F(p * c / 100, 2));
}
const U14_CALCS = {bex: bexCalc, whx: whxCalc, otx: otxCalc, rtm: rtmCalc, czx: czxCalc, fex: fexCalc, tey: teyCalc, upx: upxCalc, lix: lixCalc, dhx: dhxCalc};
function u14All(){ Object.values(U14_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u14All);
document.addEventListener('DOMContentLoaded', u14All);
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15Rg(lo, hi, d, unit){ return '\u2066' + u2F(lo, d) + '–' + u2F(hi, d) + '\u2069 ' + unit; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
const U15_PW = {u: [1, 1.3, 28, 40], n: [0.8, 1, 25, 35], o: [0.5, 0.7, 15, 25], b: [0.4, 0.6, 11, 20]};
function pnxCalc(){
  if(!$('pnx')) return; const ids = ['pnxR', 'pnxS', 'pnxT'], c = U15_PW[$('pnxC').value], w = uxV('pnxW'), kg = $('pnxU').value === 'kg';
  if(!(c && w >= 1 && w <= 42)) return uxDash(ids);
  const f = kg ? 0.45359237 : 1, u = u15Tr('pnx', kg ? 'kg' : 'lb'), ww = Math.min(w, 40);
  const lo = ww <= 13 ? 1.1 * ww / 13 : 1.1 + c[0] * (ww - 13), hi = ww <= 13 ? 4.4 * ww / 13 : 4.4 + c[1] * (ww - 13);
  setT('pnxR', u15Rg(c[0] * f, c[1] * f, 2, u) + ' ' + u15Tr('pnx', 'wk')); setT('pnxS', u15Rg(lo * f, hi * f, 1, u)); setT('pnxT', u15Rg(c[2] * f, c[3] * f, 1, u));
}
function vbxCalc(){
  if(!$('vbx')) return; const ids = ['vbxA', 'vbxN', 'vbxO', 'vbxV'], a = u15D('vbxD1'), b = u15D('vbxD2'), c = u15D('vbxD3');
  if(!(a < b && b < c)) return uxDash(ids);
  const c1 = (b - a) / 864e5, c2 = (c - b) / 864e5; if(!(c1 >= 15 && c1 <= 60 && c2 >= 15 && c2 <= 60)) return uxDash(ids);
  const avg = (c1 + c2) / 2, nx = c + Math.round(avg) * 864e5;
  setT('vbxA', uxN(avg, 1)); setT('vbxN', u15Fmt(nx, true)); setT('vbxO', u15Fmt(nx - 14 * 864e5, true)); setT('vbxV', uxN(Math.abs(c2 - c1), 0));
}
function qdxCalc(){
  if(!$('qdx')) return; const ids = ['qdxD', 'qdxR', 'qdxC'], kg = $('qdxU').value === 'kg', L = uxV('qdxL'), W = uxV('qdxW');
  if(!(L > 0 && L < 500 && W >= 1 && W <= 520)) return uxDash(ids);
  const d = L * (kg ? 7700 : 3500) / (W * 7), r = L / W, rk = kg ? r : r * 0.45359237;
  setT('qdxD', uxN(Math.round(d), 0)); setT('qdxR', u2F(r, 2) + ' ' + u15Tr('qdx', kg ? 'kg' : 'lb'));
  setT('qdxC', u15Tr('qdx', rk <= 0.5 ? 'ok' : rk <= 1 ? 'hi' : 'fast'));
}
function bteCalc(){
  if(!$('bte')) return; const ids = ['bteN', 'bteW', 'bteY'], e = $('bteD'); if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), t = isNaN(u15D('bteT')) ? u15Today() : u15D('bteT'), ty = new Date(t).getUTCFullYear();
  const on = y => { const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; return Date.UTC(y, p[1] - 1, p[1] === 2 && p[2] === 29 && !leap ? 28 : p[2]); };
  let y = ty, d = on(y); if(d < t) { y++; d = on(y); }
  if(!(y - p[0] >= 0)) return uxDash(ids);
  setT('bteN', uxN(Math.round((d - t) / 864e5), 0)); setT('bteW', u15Fmt(d, true)); setT('bteY', uxN(y - p[0], 0));
}
function u15Pay(P, r, n){ const i = r / 1200; return i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n; }
function mpbCalc(){
  if(!$('mpb')) return; const ids = ['mpbS', 'mpbA', 'mpbB', 'mpbC'], L = uxV('mpbL'), T = uxV('mpbT'), R = uxV('mpbR'), P = uxV('mpbP'), R2 = uxV('mpbR2');
  if(!(L > 0 && T > 0 && T <= 50 && R >= 0 && R < 40 && P > 0 && P < 20 && R2 >= 0 && R2 < 40)) return uxDash(ids);
  const cash = L * P / 100, n = Math.round(T * 12), a = u15Pay(L, R2, n), b = u15Pay(L - cash, R, n), df = Math.abs(a - b);
  setT('mpbA', u2F(a, 2)); setT('mpbB', u2F(b, 2)); setT('mpbC', u2F(cash, 2));
  setT('mpbS', df < 0.005 ? u15Tr('mpb', 'eq') : u15Tr('mpb', a < b ? 'pts' : 'pay').replace('{x}', u2F(df, 2)));
}
function psxCalc(){
  if(!$('psx')) return; const ids = ['psxF', 'psxM', 'psxL', 'psxT'], B = uxV('psxB'), r = uxV('psxR') / 100, g = u13Opt('psxG') / 100, n = uxV('psxN');
  if(!(B > 0 && r > -0.5 && r < 1 && g > -0.5 && g < 1 && n >= 1 && n <= 100 && Math.round(n) === n)) return uxDash(ids);
  const q = (1 + g) / (1 + r), p1 = Math.abs(r - g) < 1e-12 ? B * (1 + r) / n : B * (r - g) / (1 - Math.pow(q, n));
  let tot = 0; for(let k = 0; k < n; k++) tot += p1 * Math.pow(1 + g, k);
  setT('psxF', u2F(p1, 2)); setT('psxM', u2F(p1 / 12, 2)); setT('psxL', u2F(p1 * Math.pow(1 + g, n - 1), 2)); setT('psxT', u2F(tot, 2));
}
const U15_CALCS = {pnx: pnxCalc, vbx: vbxCalc, qdx: qdxCalc, bte: bteCalc, mpb: mpbCalc, psx: psxCalc};
function u15All(){ Object.values(U15_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u15All);
document.addEventListener('DOMContentLoaded', u15All);
function pftCalc(){
  if(!$('pft')) return; const ids = ['pftL', 'pftK', 'pftR', 'pftE'], N = uxV('pftN'), P = uxV('pftP'), W = uxV('pftW'), T = uxV('pftT');
  if(!(N > 0 && N < 1e8 && P >= 1 && W > 0 && W < 100 && T > 0)) return uxDash(ids);
  const pal = Math.ceil(N / P - 1e-9), kg = N * W;
  setT('pftL', uxN(pal, 0)); setT('pftK', u2F(kg / 1000, 1)); setT('pftR', uxN(Math.ceil(kg / 1000 / T - 1e-9), 0)); setT('pftE', uxN(Math.round(pal * P - N), 0));
}
const U16_CEM = {I: [4, 0.85], III: [2.3, 0.92]};
function gkxCalc(){
  if(!$('gkx')) return; const ids = ['gkxS', 'gkxP', 'gkxT'], F = uxV('gkxF'), D = uxV('gkxD'), c = U16_CEM[$('gkxC').value];
  if(!(c && F > 0 && F < 1e5 && D >= 1 && D <= 365)) return uxDash(ids);
  const p = D / (c[0] + c[1] * D);
  setT('gkxS', u2F(F * p, 1)); setT('gkxP', u2F(p * 100, 1) + ' %'); setT('gkxT', u2F(c[0] * 0.7 / (1 - c[1] * 0.7), 1));
}
function kmxCalc(){
  if(!$('kmx')) return; const ids = ['kmxC', 'kmxI', 'kmxM'], s0 = uxV('kmxS'), um = $('kmxU').value === 'u', A = uxV('kmxA'), W = uxV('kmxW'), H = uxV('kmxH'), f = $('kmxX').value === 'f';
  const s = um ? s0 / 88.42 : s0;
  if(!(s > 0.05 && s < 30 && A >= 18 && A < 120 && W > 20 && W < 400)) return uxDash(ids);
  const k = (140 - A) / (72 * s) * (f ? 0.85 : 1);
  setT('kmxC', uxN(Math.round(k * W), 0)); setT('kmxM', u2F(s, 2));
  if(H > 120 && H < 250){ const ibw = (f ? 45.5 : 50) + 2.3 * (H - 152.4) / 2.54; setT('kmxI', ibw > 0 ? uxN(Math.round(k * Math.min(W, ibw)), 0) : '—'); } else setT('kmxI', '—');
}
function sbxCalc(){
  if(!$('sbx')) return; const ids = ['sbxDue', 'sbxL', 'sbxG'], t = u15D('sbxD'), e = +$('sbxE').value;
  if(isNaN(t) || !(e >= 2 && e <= 7)) return uxDash(ids);
  const due = t + (266 - e) * 864e5, lmp = due - 280 * 864e5, g = Math.round((u15Today() - lmp) / 864e5);
  setT('sbxDue', u15Fmt(due, true)); setT('sbxL', u15Fmt(lmp, false));
  setT('sbxG', g < 0 || g > 300 ? '—' : uxN(Math.floor(g / 7), 0) + ' ' + u15Tr('sbx', 'w') + ' ' + uxN(g % 7, 0) + ' ' + u15Tr('sbx', 'd'));
}
const U16_CALCS = {pft: pftCalc, gkx: gkxCalc, kmx: kmxCalc, sbx: sbxCalc};
function u16All(){ Object.values(U16_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u16All);
document.addEventListener('DOMContentLoaded', u16All);
function hmyCalc(){
  if(!$('hmy')) return; const ids = ['hmyA', 'hmyP'], T = uxV('hmyT'), H = uxV('hmyH'), imp = $('hmyU').value === 'i';
  if(!(T > 0 && T < 1e6 && H > 0 && H < (imp ? 40 : 100))) return uxDash(ids);
  const per = imp ? 2000 * 9 / (110 * H) : 1 / (2.35 * H / 100);
  setT('hmyA', u2F(T * per, 1)); setT('hmyP', u2F(per, 1));
}
function sdqCalc(){
  if(!$('sdq')) return; const ids = ['sdqC', 'sdqT', 'sdqS'], D = uxV('sdqD'), B = uxV('sdqB'), H = uxV('sdqH');
  if(!(D >= 0 && B >= 0 && H >= 0 && D < 1e5 && B < 1e5 && H < 1e5)) return uxDash(ids);
  const c = Math.PI * D * D / 4, t = B * H / 2;
  if(!(c + t > 0)) return uxDash(ids);
  setT('sdqC', u2F(c, 2)); setT('sdqT', u2F(t, 2)); setT('sdqS', u2F(c + t, 2));
}
function sgxCalc(){
  if(!$('sgx')) return; const ids = ['sgxL', 'sgxP'], N = uxV('sgxN'), W = uxV('sgxW'), H = uxV('sgxH'), P = uxV('sgxPc'), X = uxV('sgxX');
  if(!(N >= 1 && N < 1e4 && W > 0 && H > 0 && W < 1e3 && H < 1e3 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const L = N * 2 * (W + H);
  setT('sgxL', uxN(L, 1)); setT('sgxP', uxN(Math.ceil(L * (1 + X / 100) / P - 1e-9), 0));
}
function cnxCalc(){
  if(!$('cnx')) return; const ids = ['cnxE', 'cnxL', 'cnxT'], d = u15D('cnxD');
  if(isNaN(d)) return uxDash(ids);
  setT('cnxE', u15Fmt(d + 266 * 864e5, false)); setT('cnxL', u15Fmt(d + 271 * 864e5, false)); setT('cnxT', u15Fmt(d + 14 * 864e5, true));
}
function pwxCalc(){
  if(!$('pwx')) return; const ids = ['pwxD', 'pwxE', 'pwxN'], L = u15D('pwxL'), W = uxV('pwxW');
  if(isNaN(L) || !(W >= 1 && W <= 42 && Math.floor(W) === W)) return uxDash(ids);
  const s = L + 7 * W * 864e5;
  setT('pwxD', u15Fmt(s, true)); setT('pwxE', u15Fmt(s + 6 * 864e5, true)); setT('pwxN', uxN(Math.round((s - u15Today()) / 864e5), 0));
}
function rdqCalc(){
  if(!$('rdq')) return; const ids = ['rdqW', 'rdqN', 'rdqM'], A = uxV('rdqA'), F = uxV('rdqF'), S = uxV('rdqS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && F + S < 100)) return uxDash(ids);
  const w = A * (F + S) / 100;
  setT('rdqW', u2F(w, 2)); setT('rdqN', u2F(A - w, 2)); setT('rdqM', u2F((A - w) / 12, 2));
}
function rtxCalc(){
  if(!$('rtx')) return; const ids = ['rtxR', 'rtxT', 'rtxD'], C = uxV('rtxC'), t1 = uxV('rtxN'), t2 = uxV('rtxL'), Y = uxV('rtxY'), R = uxV('rtxG');
  if(!(C > 0 && C < 1e9 && t1 >= 0 && t1 < 100 && t2 >= 0 && t2 < 100 && Y >= 0 && Y <= 80 && R > -50 && R < 50)) return uxDash(ids);
  const g = Math.pow(1 + R / 100, Y), ro = C * (1 - t1 / 100) * g, tr = C * g * (1 - t2 / 100);
  setT('rtxR', uxN(Math.round(ro), 0)); setT('rtxT', uxN(Math.round(tr), 0)); setT('rtxD', u14S(Math.round(ro - tr), 0));
}
function ssxCalc(){
  if(!$('ssx')) return; const ids = ['ssxB', 'ssxE', 'ssxL'], A1 = uxV('ssxA1'), B1 = uxV('ssxB1'), A2 = uxV('ssxA2'), B2 = uxV('ssxB2'), L = uxV('ssxX');
  if(!(A1 >= 62 && A2 <= 70 && A2 > A1 && B1 > 0 && B2 > B1 && B2 < 1e6 && L >= 62 && L <= 110)) return uxDash(ids);
  const m = (B2 * A2 - B1 * A1) / (B2 - B1), t = (b, x) => b * Math.max(0, L - x) * 12;
  setT('ssxB', u2F(m, 1)); setT('ssxE', uxN(Math.round(t(B1, A1)), 0)); setT('ssxL', uxN(Math.round(t(B2, A2)), 0));
}
function cgxCalc(){
  if(!$('cgx')) return; const ids = ['cgxD', 'cgxN', 'cgxS'], e = $('cgxP');
  if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), d = Date.UTC(p[0] + 1, p[1] - 1, p[2] + 1), n = Math.round((d - u15Today()) / 864e5);
  if(isNaN(d)) return uxDash(ids);
  setT('cgxD', u15Fmt(d, true)); setT('cgxN', uxN(Math.max(0, n), 0)); setT('cgxS', u15Tr('cgx', n <= 0 ? 'y' : 'n'));
}
function wfxCalc(){
  if(!$('wfx')) return; const ids = ['wfxN', 'wfxM', 'wfxS'], h = uxV('wfxH'), q = uxV('wfxQ'), w1 = uxV('wfxW1'), w2 = uxV('wfxW2'), w3 = uxV('wfxW3'), T = uxV('wfxT');
  if(!(h >= 0 && h <= 100 && q >= 0 && q <= 100 && w1 >= 0 && w2 >= 0 && w3 > 0 && Math.abs(w1 + w2 + w3 - 100) < 0.01 && T > 0 && T <= 100)) return uxDash(ids);
  const base = h * w1 / 100 + q * w2 / 100, need = (T - base) / (w3 / 100);
  setT('wfxN', u2F(need, 2)); setT('wfxM', u2F(base + w3, 2)); setT('wfxS', u15Tr('wfx', need > 100 ? 'no' : need <= 0 ? 'done' : 'ok'));
}
function fbxCalc(){
  if(!$('fbx')) return; const ids = ['fbxF', 'fbxI', 'fbxN'], B = uxV('fbxB'), S = uxV('fbxS');
  if(!(B > 0 && B < 1e10 && S >= 0 && S < 30)) return uxDash(ids);
  const f = Math.min(B, 1e6) * 0.22 + Math.max(0, B - 1e6) * 0.37, i = B * 0.0765;
  setT('fbxF', u2F(f, 2)); setT('fbxI', u2F(i, 2)); setT('fbxN', u2F(B - f - i - B * S / 100, 2));
}
const U17_CALCS = {hmy: hmyCalc, sdq: sdqCalc, sgx: sgxCalc, cnx: cnxCalc, pwx: pwxCalc, rdq: rdqCalc, rtx: rtxCalc, ssx: ssxCalc, cgx: cgxCalc, wfx: wfxCalc, fbx: fbxCalc};
function u17All(){ Object.values(U17_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u17All);
document.addEventListener('DOMContentLoaded', u17All);
function emxCalc(){
  if(!$('emx')) return; const ids = ['emxP', 'emxI', 'emxT'], E = uxV('emxE'), R = uxV('emxR'), Y = uxV('emxY');
  if(!(E > 0 && E < 1e9 && R >= 0 && R <= 50 && Y >= 1 && Y <= 40)) return uxDash(ids);
  const n = Math.round(Y * 12), i = R / 1200, P = i ? E * (1 - Math.pow(1 + i, -n)) / i : E * n;
  setT('emxP', uxN(Math.round(P), 0)); setT('emxI', uxN(Math.round(E * n - P), 0)); setT('emxT', uxN(Math.round(E * n), 0));
}
function sglCalc(){
  if(!$('sgl')) return; const ids = ['sglP', 'sglI', 'sglG'], G = uxV('sglG0'), Y = uxV('sglY'), R = uxV('sglR');
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 50 && Math.round(Y) === Y && R >= 0 && R <= 50)) return uxDash(ids);
  const n = Y * 12, i = R / 1200, f1 = typeof sipFV === 'function' ? sipFV(1, i, n, 0)[0] : (i ? (Math.pow(1 + i, n) - 1) / i * (1 + i) : n), P = G / f1;
  setT('sglP', uxN(Math.ceil(P), 0)); setT('sglI', uxN(Math.round(Math.ceil(P) * n), 0)); setT('sglG', uxN(Math.round(G - Math.ceil(P) * n), 0));
}
function fdxCalc(){
  if(!$('fdx')) return; const ids = ['fdxA', 'fdxB', 'fdxC'], R = uxV('fdxR'), T = uxV('fdxT'), N = uxV('fdxN');
  if(!(R >= 0 && R <= 30 && T >= 0 && T < 100 && N >= 0 && N <= 50)) return uxDash(ids);
  const p = R * (1 - T / 100), real = ((1 + p / 100) / (1 + N / 100) - 1) * 100;
  setT('fdxA', u2F(p, 2) + '\u00a0%'); setT('fdxB', u2F(real, 2) + '\u00a0%'); setT('fdxC', uxN(Math.round(100000 * p / 100), 0));
}
function rdxCalc(){
  if(!$('rdx')) return; const ids = ['rdxP', 'rdxD', 'rdxI'], G = uxV('rdxG'), Y = uxV('rdxY'), R = uxV('rdxR') / 100;
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 10 && Math.round(Y) === Y && R >= 0 && R <= 0.3)) return uxDash(ids);
  const N = Y * 12; let bal = 0, acc = 0;
  for(let k = 1; k <= N; k++){ bal += 1; acc += bal * R / 12; if(k % 3 === 0){ bal += acc; acc = 0; } }
  bal += acc; const P = Math.ceil(G / bal);
  setT('rdxP', uxN(P, 0)); setT('rdxD', uxN(P * N, 0)); setT('rdxI', uxN(Math.round(P * bal - P * N), 0));
}
function gtcCalc(){
  if(!$('gtc')) return; const ids = ['gtcN', 'gtcO', 'gtcC'], S = uxV('gtcS'), U = uxV('gtcU'), R = uxV('gtcR');
  if(!(S >= 0 && U >= 0 && S + U > 0 && S < 1e13 && U < 1e13 && R >= 0 && R <= 100)) return uxDash(ids);
  const o = S * R / 100, c = U * R / 100;
  setT('gtcN', uxN(Math.round(o - c), 0)); setT('gtcO', uxN(Math.round(o), 0)); setT('gtcC', uxN(Math.round(c), 0));
}
function pfeCalc(){
  if(!$('pfe')) return; const ids = ['pfeV', 'pfeI', 'pfeD'], B = uxV('pfeB'), D = uxV('pfeD0'), R = uxV('pfeR') / 100, Y = +$('pfeY').value;
  if(!(B >= 0 && D >= 0 && D <= 150000 && B + D > 0 && R >= 0 && R <= 0.3 && Y > 0)) return uxDash(ids);
  const g = Math.pow(1 + R, Y), V = B * g + (R ? D * (g - 1) / R * (1 + R) : D * Y);
  setT('pfeV', uxN(Math.round(V), 0)); setT('pfeI', uxN(Math.round(V - B - D * Y), 0)); setT('pfeD', uxN(D * Y, 0));
}
function ssqCalc(){
  if(!$('ssq')) return; const ids = ['ssqL', 'ssqW', 'ssqM'], b = $('ssqB').value, o = $('ssqO').value;
  if(!b || !o) return uxDash(ids);
  const B = b.split('-').map(Number), O = o.split('-').map(Number), ad = (p, y) => Date.UTC(p[0] + y, p[1] - 1, p[2]);
  if(!(ad(O, 0) >= ad(B, 0) && ad(O, 0) < ad(B, 10))) return uxDash(ids);
  setT('ssqL', u15Fmt(ad(O, 15), false)); setT('ssqW', u15Fmt(ad(B, 18), false)); setT('ssqM', u15Fmt(ad(O, 21), false));
}
function hrxCalc(){
  if(!$('hrx')) return; const ids = ['hrxR', 'hrxE', 'hrxY'], S = uxV('hrxS'), H = uxV('hrxH'), m = $('hrxM').value === 'm';
  if(!(S > 0 && S < 1e9 && H > 0 && H < 1e9)) return uxDash(ids);
  const ex = Math.min(H, S * (m ? 0.5 : 0.4));
  setT('hrxR', uxN(Math.round(ex + 0.1 * S), 0)); setT('hrxE', uxN(Math.round(ex), 0)); setT('hrxY', uxN(Math.round(ex * 12), 0));
}
function nsxCalc(){
  if(!$('nsx')) return; const ids = ['nsxD', 'nsxA', 'nsxF'], A = uxV('nsxA0'), R = uxV('nsxR') / 100;
  if(!(A >= 100 && A < 1e11 && R > 0 && R <= 0.3)) return uxDash(ids);
  setT('nsxD', uxN(Math.round(A * (Math.pow(1 + R, 4) - 1)), 0)); setT('nsxA', uxN(Math.round(A * R), 0)); setT('nsxF', uxN(Math.round(A * Math.pow(1 + R, 4) * R), 0));
}
function pmxCalc(){
  if(!$('pmx')) return; const ids = ['pmxP', 'pmxK', 'pmxG'], C = uxV('pmxC'), M = uxV('pmxM');
  if(!(C > 0 && C < 1e12 && M >= 0 && M < 100)) return uxDash(ids);
  const P = C / (1 - M / 100);
  setT('pmxP', u2F(P, 2)); setT('pmxK', u2F(M / (1 - M / 100), 2) + '\u00a0%'); setT('pmxG', u2F(P - C, 2));
}
function skxCalc(){
  if(!$('skx')) return; const ids = ['skxP', 'skxL'], L = uxV('skxL0'), W = uxV('skxW'), D = uxV('skxD'), P = uxV('skxPc'), X = uxV('skxX');
  if(!(L > 0 && W > 0 && L < 1e4 && W < 1e4 && D >= 0 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const len = 2 * (L + W) - D; if(!(len > 0)) return uxDash(ids);
  setT('skxL', u2F(len, 2)); setT('skxP', uxN(Math.ceil(len * 100 / P * (1 + X / 100) - 1e-9), 0));
}
function shlCalc(){
  if(!$('shl')) return; const ids = ['shlA', 'shlH', 'shlP'], p = [1, 2, 3, 4].map(k => [uxV('shlE' + k), uxV('shlN' + k)]);
  if(p.some(q => !isFinite(q[0]) || !isFinite(q[1]))) return uxDash(ids);
  let a = 0, per = 0;
  for(let k = 0; k < 4; k++){ const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % 4]; a += x1 * y2 - x2 * y1; per += Math.hypot(x2 - x1, y2 - y1); }
  a = Math.abs(a) / 2; if(!(a > 0)) return uxDash(ids);
  setT('shlA', u2F(a, 2)); setT('shlH', u2F(a / 10000, 4)); setT('shlP', u2F(per, 2));
}
const U18_CALCS = {emx: emxCalc, sgl: sglCalc, fdx: fdxCalc, rdx: rdxCalc, gtc: gtcCalc, pfe: pfeCalc, ssq: ssqCalc, hrx: hrxCalc, nsx: nsxCalc, pmx: pmxCalc, skx: skxCalc, shl: shlCalc};
function u18All(){ Object.values(U18_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u18All);
document.addEventListener('DOMContentLoaded', u18All);
function apxCalc(){
  if(!$('apx')) return; const ids = ['apxM', 'apxN', 'apxX'], A = uxV('apxA'), D = +$('apxD').value, L = +$('apxL').value;
  if(!(typeof ATL_T !== 'undefined' && A >= 18 && A <= 39 && Math.round(A) === A && A + D <= 40 && L >= 1000 && L <= 5000)) return uxDash(ids);
  const c = (L / 1000 - 1) * 3, now = ATL_T[A - 18][c], later = ATL_T[A + D - 18][c];
  setT('apxM', uxN(later, 0)); setT('apxN', uxN(now, 0)); setT('apxX', uxN(later * 12 * (60 - A - D) - now * 12 * (60 - A), 0));
}
function sgaCalc(){
  if(!$('sga')) return; const ids = ['sgaC', 'sgaP', 'sgaK']; let sc = 0, c = 0;
  for(let k = 1; k <= 4; k++){ const s = uxV('sgaS' + k), w = uxV('sgaW' + k); if(isNaN(s) && isNaN(w)) continue; if(!(s >= 0 && s <= 10 && w > 0 && w < 100)) return uxDash(ids); sc += s * w; c += w; }
  if(!(c > 0)) return uxDash(ids);
  const g = sc / c; setT('sgaC', u2F(g, 2)); setT('sgaP', u2F(g * 9.5, 2) + '\u00a0%'); setT('sgaK', uxN(c, 1));
}
function hkxCalc(){
  if(!$('hkx')) return; const ids = ['hkxN', 'hkxM', 'hkxR'], C = uxV('hkxC'), H = uxV('hkxH'), I = uxV('hkxI');
  if(!(C > 0 && C < 1e11 && H > -100 && H <= 500 && I > -50 && I <= 100)) return uxDash(ids);
  setT('hkxN', uxN(Math.round(C * (1 + H / 100)), 0)); setT('hkxM', uxN(Math.round(C * H / 1200), 0)); setT('hkxR', u2F(((1 + H / 100) / (1 + I / 100) - 1) * 100, 2) + '\u00a0%');
}
function epxCalc(){
  if(!$('epx')) return; const ids = ['epxP', 'epxW', 'epxN'], S = uxV('epxS'), Y = uxV('epxY'), a = $('epxH').value === 'a';
  if(!(S > 0 && S < 1e8 && Y >= 0 && Y <= 50)) return uxDash(ids);
  const w = a ? S : Math.min(S, 15000), y = Math.floor(Y) + (Y >= 20 ? 2 : 0), p = Y < 10 ? 0 : Math.max(1000, Math.round(w * y / 70));
  setT('epxP', uxN(p, 0)); setT('epxW', uxN(w, 0)); setT('epxN', uxN(y, 0));
}
function gyxCalc(){
  if(!$('gyx')) return; const ids = ['gyxN', 'gyxC', 'gyxD'], S = uxV('gyxS'), Y = uxV('gyxY'), M = uxV('gyxM');
  if(!(S > 0 && S < 1e8 && Y >= 0 && Y <= 60 && Math.round(Y) === Y && M >= 0 && M <= 11 && Math.round(M) === M)) return uxDash(ids);
  const cap = 2000000, cov = Math.min(cap, S * 15 / 26 * (Y + (M >= 6 ? 1 : 0))), non = Math.min(cap, S * 15 / 30 * Y);
  setT('gyxN', uxN(Math.round(non), 0)); setT('gyxC', uxN(Math.round(cov), 0)); setT('gyxD', uxN(Math.round(cov) - Math.round(non), 0));
}
function atxCalc(){
  if(!$('atx')) return; const ids = ['atxN', 'atxJ', 'atxS', 'atxD', 'atxM'], T = uxV('atxT'), D = uxV('atxD0');
  if(!(T >= 0 && T < 1e12 && D >= 0 && D < 1e12)) return uxDash(ids);
  const n = Math.max(0, T - D), due = n >= 10000 ? n : 0, cum = [0.15, 0.45, 0.75, 1].map(f => Math.round(due * f));
  setT('atxN', uxN(Math.round(n), 0)); ['atxJ', 'atxS', 'atxD', 'atxM'].forEach((id, k) => setT(id, uxN(cum[k] - (k ? cum[k - 1] : 0), 0)));
}
function kvxCalc(){
  if(!$('kvx')) return; const ids = ['kvxK', 'kvxF', 'kvxG'], A = uxV('kvxA'), R = uxV('kvxR');
  if(!(A >= 1000 && A < 1e11 && R >= 0 && R <= 30)) return uxDash(ids);
  const f = A * Math.pow(1 + R / 400, 115 / 3);
  setT('kvxK', uxN(2 * A, 0)); setT('kvxF', uxN(Math.round(f), 0)); setT('kvxG', uxN(Math.round(2 * A - f), 0));
}
function lkxCalc(){
  if(!$('lkx')) return; const ids = ['lkxM', 'lkxY', 'lkxD'], L = uxV('lkxL');
  if(!(L > 0 && L < 1e6)) return uxDash(ids);
  setT('lkxM', uxN(Math.round(L * 100000 / 12), 0)); setT('lkxY', uxN(Math.round(L * 100000), 0)); setT('lkxD', uxN(Math.round(L * 100000 / 365), 0));
}
function npxCalc(){
  if(!$('npx')) return; const ids = ['npxS', 'npxE', 'npxN'], C = uxV('npxC'), T = +$('npxT').value;
  if(!(C >= 0 && C < 1e10 && T >= 0)) return uxDash(ids);
  const e = Math.min(C, 50000), s = Math.round(e * T / 100 * 1.04);
  setT('npxS', uxN(s, 0)); setT('npxE', uxN(e, 0)); setT('npxN', uxN(Math.round(C - s), 0));
}
function mrdCalc(){
  if(!$('mrd')) return; const ids = ['mrdT', 'mrdM', 'mrdD'], A = uxV('mrdA'), R = uxV('mrdR') / 100, Q = uxV('mrdQ') / 100;
  if(!(A > 0 && A < 1e10 && R >= 0 && R <= 0.3 && Q >= 0 && Q <= 0.3)) return uxDash(ids);
  const m = Math.round(A * R / 12); let bal = 0, acc = 0;
  for(let k = 1; k <= 60; k++){ bal += 1; acc += bal * Q / 12; if(k % 3 === 0){ bal += acc; acc = 0; } }
  bal += acc; const d = Math.round(m * bal);
  setT('mrdT', uxN(A + d, 0)); setT('mrdM', uxN(m, 0)); setT('mrdD', uxN(d, 0));
}
function scqCalc(){
  if(!$('scq')) return; const ids = ['scqD', 'scqQ', 'scqX'], M = uxV('scqM'), R = uxV('scqR');
  if(!(M > 0 && M < 1e9 && R > 0 && R <= 30)) return uxDash(ids);
  const d = Math.ceil(M * 12 / (R / 100) / 1000 - 1e-9) * 1000;
  setT('scqD', uxN(d, 0)); setT('scqQ', uxN(Math.round(d * R / 400), 0)); setT('scqX', uxN(Math.round(3000000 * R / 1200), 0));
}
function swxCalc(){
  if(!$('swx')) return; const ids = ['swxC', 'swxP', 'swxT'], W = uxV('swxW'), Y = uxV('swxY'), R = uxV('swxR'), G = uxV('swxG');
  if(!(W > 0 && W < 1e10 && Y >= 1 && Y <= 50 && Math.round(Y) === Y && R >= 0 && R <= 30 && G >= 0 && G <= 20)) return uxDash(ids);
  const i = R / 1200; let pv = 0, tot = 0, w = W;
  for(let m = 1; m <= Y * 12; m++){ if(m > 1 && (m - 1) % 12 === 0) w *= 1 + G / 100; pv += w / Math.pow(1 + i, m); tot += w; }
  setT('swxC', uxN(Math.round(pv), 0)); setT('swxP', i > 0 ? uxN(Math.round(W / i), 0) : '—'); setT('swxT', uxN(Math.round(tot), 0));
}
const U19_CALCS = {apx: apxCalc, sga: sgaCalc, hkx: hkxCalc, epx: epxCalc, gyx: gyxCalc, atx: atxCalc, kvx: kvxCalc, lkx: lkxCalc, npx: npxCalc, mrd: mrdCalc, scq: scqCalc, swx: swxCalc};
function u19All(){ Object.values(U19_CALCS).forEach(f => { try { f(); } catch(e){} }); }
document.addEventListener('numera:languagechange', u19All);
document.addEventListener('DOMContentLoaded', u19All);
function dmxCalc(){
  if(!$('dmx')) return; const ids = ['dmxT', 'dmxC', 'dmxR'], A = uxV('dmxA'), m = $('dmxU').value === 'm';
  if(!(A > 0 && A < 1e7)) return uxDash(ids);
  const t = A * (m ? 1.21393 : 0.37), c = A * (m ? 0.67378 : 0.138);
  setT('dmxT', uxN(Math.round(t), 0)); setT('dmxC', uxN(Math.round(c), 0)); setT('dmxR', uxN(Math.ceil(t / (m ? 76.2 : 250) - 1e-9), 0));
}
function ibxCalc(){
  if(!$('ibx')) return; const ids = ['ibxN', 'ibxE'], A = uxV('ibxA'), C = uxV('ibxC'), X = uxV('ibxX');
  if(!(A > 0 && A < 1e7 && C > 0 && C < 1e5 && X >= 0 && X <= 50)) return uxDash(ids);
  const e = A / C * (1 + X / 100); setT('ibxE', u2F(e, 2)); setT('ibxN', uxN(Math.ceil(e - 1e-9), 0));
}
function cfxCalc(){
  if(!$('cfx')) return; const ids = ['cfxR', 'cfxL', 'cfxA', 'cfxG'], H = uxV('cfxH'), N = uxV('cfxN');
  if(!(H > 0 && H < 1e4 && N > 0 && N <= 100)) return uxDash(ids);
  setT('cfxR', u2F(H * N, 2)); setT('cfxL', u2F(H * Math.sqrt(1 + N * N), 2)); setT('cfxA', u2F(Math.atan(1 / N) * 180 / Math.PI, 2) + '°'); setT('cfxG', u2F(100 / N, 2) + '\u00a0%');
}
function abxCalc(){
  if(!$('abx')) return; const ids = ['abxG', 'abxL', 'abxM'], W = uxV('abxW'), F = uxV('abxF'), T = uxV('abxT');
  if(!(W > 0 && W < 2000 && F > 0 && F < 80 && T > 0 && T < 80)) return uxDash(ids);
  const lean = W * (1 - F / 100), g = lean / (1 - T / 100);
  setT('abxG', u2F(g, 1)); setT('abxL', u2F(W - g, 1)); setT('abxM', u2F(lean, 1));
}
function wtqCalc(){
  if(!$('wtq')) return; const ids = ['wtqR', 'wtqM', 'wtqD'], W = uxV('wtqW'), H = uxV('wtqH');
  if(!(W > 0 && H > 0 && W < 1000 && H < 1000)) return uxDash(ids);
  setT('wtqR', u2F(W / H, 2)); setT('wtqM', u2F(H / 2, 1)); setT('wtqD', u2F(W - H / 2, 1));
}
function fxmCalc(){
  if(!$('fxm')) return; const ids = ['fxmC', 'fxmP', 'fxmF', 'fxmR'], A = uxV('fxmA'), M = uxV('fxmM'), O = uxV('fxmO');
  if(!(A > 0 && A < 1e12 && M > 0 && M < 1e7 && O > 0 && O < 1e7)) return uxDash(ids);
  setT('fxmF', u2F(A * M, 2)); setT('fxmR', u2F(A * O, 2)); setT('fxmC', u2F(A * (M - O), 2)); setT('fxmP', u2F((M - O) / M * 100, 2) + '\u00a0%');
  const mg = $('fxmMsg'); if(mg) mg.textContent = O > M ? (mg.dataset.warn || '') : '';
}
function fgxCalc(){
  if(!$('fgx')) return; const ids = ['fgxN', 'fgxK', 'fgxZ'], C = uxV('fgxC'), W = uxV('fgxW') / 100, T = uxV('fgxT');
  if(!(C >= 0 && C <= 150 && W > 0 && W <= 1 && T >= 0 && T <= 150)) return uxDash(ids);
  setT('fgxN', u2F((T - C * (1 - W)) / W, 1) + '\u00a0%'); setT('fgxK', u2F(C * (1 - W) + 100 * W, 1) + '\u00a0%'); setT('fgxZ', u2F(C * (1 - W), 1) + '\u00a0%');
}
function vcxCalc(){
  if(!$('vcx')) return; const ids = ['vcxD', 'vcxC', 'vcxG'], a = [1, 2, 3].map(k => uxV('vcxA' + k)), b = [1, 2, 3].map(k => uxV('vcxB' + k));
  if(a.concat(b).some(v => !isFinite(v) || Math.abs(v) > 1e9)) return uxDash(ids);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], na = Math.hypot(...a), nb = Math.hypot(...b);
  setT('vcxD', uxN(d, 6)); setT('vcxC', '(' + c.map(v => uxN(v, 6)).join('; ') + ')');
  setT('vcxG', na && nb ? u2F(Math.acos(Math.max(-1, Math.min(1, d / (na * nb)))) * 180 / Math.PI, 2) + '°' : '—');
}
function sfxSup(n){ return String(n).replace(/-/g, '⁻').replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); }
function sfxCalc(){
  if(!$('sfx')) return; const ids = ['sfxR', 'sfxE', 'sfxO'], X = uxV('sfxX'), S = uxV('sfxS');
  if(!(isFinite(X) && X !== 0 && Math.abs(X) < 1e100 && Math.abs(X) > 1e-100 && S >= 1 && S <= 15 && Math.round(S) === S)) return uxDash(ids);
  const r = Number(X.toPrecision(S)), e = Math.floor(Math.log10(Math.abs(r)) + 1e-12), m = r / Math.pow(10, e);
  setT('sfxR', uxN(r, 15)); setT('sfxE', u2F(m, S - 1) + ' × 10' + sfxSup(e)); setT('sfxO', uxN(e, 0));
}
function kfxCalc(){
  if(!$('kfx')) return; const ids = ['kfxT', 'kfxM', 'kfxD'], P = uxV('kfxP'), N = uxV('kfxN');
  if(!(P > 0 && P < 1e7 && N >= 1 && N <= 1000 && Math.round(N) === N)) return uxDash(ids);
  setT('kfxT', u2F(10 * P * N, 2)); setT('kfxM', uxN(10 * N, 0)); setT('kfxD', uxN(3 * N, 0));
}
function hjxCalc(){
  if(!$('hjx')) return; const ids = ['hjxH', 'hjxD', 'hjxX'], Y = uxV('hjxY');
  if(!(Y > 0 && Y <= 1000)) return uxDash(ids);
  setT('hjxH', u2F(Y * 365.2425 / 354.36707, 2)); setT('hjxD', uxN(Math.round(Y * 365.2425), 0)); setT('hjxX', uxN(Math.round(Y * (365.2425 - 354.36707)), 0));
}
function rfxHM(min){ const h = Math.floor(min / 60), m = Math.round(min - h * 60); return h + ':' + String(m).padStart(2, '0'); }
function rfxCalc(){
  if(!$('rfx')) return; const ids = ['rfxH', 'rfxT', 'rfxE'], f = $('rfxF').value, g = $('rfxM').value, N = +$('rfxN').value;
  if(!/^\d\d:\d\d/.test(f) || !/^\d\d:\d\d/.test(g)) return uxDash(ids);
  const mi = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), d = mi(g) - mi(f);
  if(!(d > 0)) return uxDash(ids);
  setT('rfxH', rfxHM(d)); setT('rfxT', u2F(d * N / 60, 1)); setT('rfxE', rfxHM(1440 - d));
}
const U20_CALCS = {dmx: dmxCalc, ibx: ibxCalc, cfx: cfxCalc, abx: abxCalc, wtq: wtqCalc, fxm: fxmCalc, fgx: fgxCalc, vcx: vcxCalc, sfx: sfxCalc, kfx: kfxCalc, hjx: hjxCalc, rfx: rfxCalc};
function u20All(){ Object.values(U20_CALCS).forEach(f => { try { f(); } catch(e){} }); }
document.addEventListener('numera:languagechange', u20All);
document.addEventListener('DOMContentLoaded', u20All);
function szxCalc(){
  if(!$('szx')) return; const ids = ['szxE', 'szxI', 'szxM'], L = uxV('szxL'), A = uxV('szxA');
  if(!(L >= 8 && L <= 40 && A >= 0 && A <= 3)) return uxDash(ids);
  const ins = L + A; setT('szxI', u2F(ins, 1)); setT('szxE', uxN(Math.round(ins * 1.5 * 2) / 2, 1)); setT('szxM', uxN(Math.round(L * 10), 0));
}
function egxCalc(){
  if(!$('egx')) return; const ids = ['egxR', 'egxN', 'egxV'], S = uxV('egxS'), R = uxV('egxP') / 100, I = uxV('egxI') / 100;
  if(!(S > 0 && S < 1e10 && R > -1 && R < 10 && I > -1 && I < 10)) return uxDash(ids);
  setT('egxN', u2F(S * (1 + R), 2)); setT('egxR', u2F(((1 + R) / (1 + I) - 1) * 100, 2) + '\u00a0%'); setT('egxV', u2F(S * (1 + R) / (1 + I), 2));
}
function efxCalc(){
  if(!$('efx')) return; const ids = ['efxP', 'efxT', 'efxL', 'efxK'], D = uxV('efxD'), C = uxV('efxC'), P = uxV('efxR'), N = uxV('efxN');
  if(!(D > 0 && D < 1e6 && C > 0 && C < 100 && P > 0 && P < 1e4 && N >= 1 && N <= 50)) return uxDash(ids);
  const l = D * C / 100, t = l * P;
  setT('efxL', u2F(l, 1)); setT('efxT', u2F(t, 2)); setT('efxP', u2F(t / Math.round(N), 2)); setT('efxK', u2F(t / D, 2));
}
function joxCalc(){
  if(!$('jox')) return; const ids = ['joxE', 'joxR', 'joxN', 'joxC'], W = uxV('joxW');
  if(!(W > 0 && W < 1e8)) return uxDash(ids);
  const b = Math.min(W, 3733), e = b * 0.075, r = b * 0.1425;
  setT('joxE', u2F(e, 2)); setT('joxR', u2F(r, 2)); setT('joxN', u2F(W - e, 2)); setT('joxC', u2F(W + r, 2));
}
function moxCalc(){
  if(!$('mox')) return; const ids = ['moxT', 'moxC', 'moxA', 'moxN', 'moxE'], G = uxV('moxG');
  if(!(G > 0 && G < 1e8)) return uxDash(ids);
  const b = Math.min(G, 6000), c = b * 0.0448, a = G * 0.0226, e = b * 0.0898 + G * (0.064 + 0.0411 + 0.016);
  setT('moxC', u2F(c, 2)); setT('moxA', u2F(a, 2)); setT('moxT', u2F(c + a, 2)); setT('moxN', u2F(G - c - a, 2)); setT('moxE', u2F(e, 2));
}
function sexCalc(){
  if(!$('sex')) return; const ids = ['sexC', 'sexK', 'sexN'], W = uxV('sexW'), H = uxV('sexH'), D = uxV('sexD'), P = uxV('sexP'), Q = uxV('sexQ');
  if(!(W > 0 && W < 1e6 && H > 0 && H <= 24 && D > 0 && D <= 366 && P >= 0 && P < 10 && Q >= 0 && Q < 10)) return uxDash(ids);
  const k = W / 1000 * H * D; setT('sexK', u2F(k, 1)); setT('sexC', u2F(k * P, 2)); setT('sexN', u2F(k * Q, 2));
}
function nsgCalc(){
  if(!$('nsg')) return; const ids = ['nsgG', 'nsgD', 'nsgY'], N = uxV('nsgN'), D = uxV('nsgP') / 100;
  if(!(N > 0 && N < 1e10 && D >= 0 && D < 0.9)) return uxDash(ids);
  const g = N / (1 - D); setT('nsgG', u2F(g, 2)); setT('nsgD', u2F(g - N, 2)); setT('nsgY', u2F(g * 12, 2));
}
function ihxCalc(){
  if(!$('ihx')) return; const ids = ['ihxS', 'ihxP', 'ihxR'], E = uxV('ihxE'), A = uxV('ihxA'), B = uxV('ihxB');
  if(!(E > 0 && E < 1e13 && A > 0 && B > 0 && A <= B && B <= 1000)) return uxDash(ids);
  const s = E * A / B; setT('ihxS', u2F(s, 2)); setT('ihxP', u2F(A / B * 100, 2) + '\u00a0%'); setT('ihxR', u2F(E - s, 2));
}
function pprCalc(){
  if(!$('ppr')) return; const ids = ['pprT', 'pprA', 'pprB'], C = uxV('pprC'), R = uxV('pprR') / 100, L = uxV('pprL') / 100, H = uxV('pprH') / 100;
  if(!(C > 0 && C < 1e13 && R >= 0 && R <= 0.5 && L >= 0 && L <= 0.5 && H >= 0 && H <= 1)) return uxDash(ids);
  const t = C * Math.min(R, L); setT('pprT', u2F(t, 2)); setT('pprA', u2F(t * H, 2)); setT('pprB', u2F(t * (1 - H), 2));
}
function sdxCalc(){
  if(!$('sdx')) return; const ids = ['sdxP', 'sdxT', 'sdxF'], I = uxV('sdxI'), M = uxV('sdxM'), R = uxV('sdxR') / 100;
  if(!(I > 0 && I < 1e9 && M >= 1 && M <= 600 && R >= 0 && R < 1)) return uxDash(ids);
  const t = I * Math.round(M), p = t / (1 + R * Math.round(M) / 12);
  setT('sdxP', u2F(p, 2)); setT('sdxT', u2F(t, 2)); setT('sdxF', u2F(t - p, 2));
}
const U21_CALCS = {szx: szxCalc, egx: egxCalc, efx: efxCalc, jox: joxCalc, mox: moxCalc, sex: sexCalc, nsg: nsgCalc, ihx: ihxCalc, ppr: pprCalc, sdx: sdxCalc};
function u21All(){ Object.values(U21_CALCS).forEach(f => { try { f(); } catch(e){} }); }
document.addEventListener('numera:languagechange', u21All);
document.addEventListener('DOMContentLoaded', u21All);
function fgbCalc(){
  if(!$('fgb')) return; const ids = ['fgbF', 'fgbD', 'fgbT'], S = uxV('fgbS'), M = uxV('fgbM');
  if(!(S > 0 && S < 1e8 && M >= 1 && M <= 600)) return uxDash(ids);
  const d = S * 0.08, t = d * Math.round(M); setT('fgbD', u2F(d, 2)); setT('fgbT', u2F(t, 2)); setT('fgbF', u2F(t * 0.4, 2));
}
function bvxCalc(){
  if(!$('bvx')) return; const ids = ['bvxT', 'bvxA', 'bvxB', 'bvxC'], S = uxV('bvxS'), A = uxV('bvxDA'), B = uxV('bvxDB'), C = uxV('bvxDC');
  if(!(S > 0 && S < 1e8 && A >= 0 && B >= 0 && C >= 0 && A + B + C > 0 && A + B + C <= 30)) return uxDash(ids);
  const v = d => S / 30 * d * 4 / 3; setT('bvxA', u2F(v(A), 2)); setT('bvxB', u2F(v(B), 2)); setT('bvxC', u2F(v(C), 2)); setT('bvxT', u2F(v(A + B + C), 2));
}
function thxCalc(){
  if(!$('thx')) return; const ids = ['thxN', 'thxA', 'thxB'], G = uxV('thxG'), I = uxV('thxI'), R = uxV('thxR');
  if(!(G > 0 && G < 1e8 && I >= 0 && R >= 0 && I + R < G / 2)) return uxDash(ids);
  setT('thxA', u2F(G / 2, 2)); setT('thxB', u2F(G / 2 - I - R, 2)); setT('thxN', u2F(G - I - R, 2));
}
function rkxCalc(){
  if(!$('rkx')) return; const ids = ['rkxC', 'rkxD', 'rkxN'], D = uxV('rkxA'), M = uxV('rkxM'), T = uxV('rkxT'), Y = uxV('rkxY');
  if(!(D > 0 && D < 1e7 && M >= 0 && M <= 12 && T >= 0 && Y >= 28 && Y <= 80)) return uxDash(ids);
  const days = Y / 12 * M - T; if(!(days > 0)) return uxDash(ids);
  const c = days * D; setT('rkxD', u2F(days, 2)); setT('rkxC', u2F(c, 2)); setT('rkxN', u2F(c * 0.87, 2));
}
function fnxCalc(){
  if(!$('fnx')) return; const ids = ['fnxP', 'fnxM', 'fnxC'], S = uxV('fnxS'), Y = uxV('fnxY'), E = uxV('fnxE');
  if(!(S > 0 && S < 1e7 && Y >= 0 && Y < 70 && E >= 0 && E < 1e8)) return uxDash(ids);
  const m = Y < 0.5 ? 0 : (Y < 2 ? 1 : 2); setT('fnxM', uxN(m, 0)); setT('fnxP', u2F(S * m, 2)); setT('fnxC', u2F(E * 0.1, 2));
}
function sfnCalc(){
  if(!$('sfn')) return; const ids = ['sfnV', 'sfnD', 'sfnS'], A = uxV('sfnA'), W = uxV('sfnW'), T = uxV('sfnT'), V = uxV('sfnY');
  if(!(A > 0 && A < 1e8 && W >= 1 && W <= 366 && T >= 0 && V >= 22 && V <= 60)) return uxDash(ids);
  const daily = A / 365, p = V * W / 365 - T; setT('sfnS', u2F(daily, 2));
  if(!(p > 0)) { setT('sfnD', u2F(Math.max(p, 0), 2)); return setT('sfnV', u2F(0, 2)); }
  setT('sfnD', u2F(p, 2)); setT('sfnV', u2F(p * daily, 2));
}
function spuCalc(){
  if(!$('spu')) return; const ids = ['spuP', 'spuT'], P = uxV('spuP0'), H = uxV('spuH'), W = uxV('spuW');
  if(!(P > 0 && P < 1e5 && H > 0 && H < 100 && W >= 0 && W < 1e6)) return uxDash(ids);
  const p = P * (1 - H / 100); setT('spuP', u2F(p, 2)); setT('spuT', u2F(p + W, 2));
}
function guhCalc(){
  if(!$('guh')) return; const ids = ['guhD', 'guhH'], F = uxV('guhF'), K = uxV('guhK'), N = uxV('guhN'), H = uxV('guhH0');
  if(!(F > 0 && F < 100 && K >= 1 && K <= 7 && N > 0 && N <= 7 && H >= 0 && H <= 24)) return uxDash(ids);
  const d = F * N / K; setT('guhD', u2F(d, 1)); setT('guhH', u2F(d * H, 1));
}
function mgxCalc(){
  if(!$('mgx')) return; const ids = ['mgxT', 'mgxY', 'mgxK', 'mgxE'], N = uxV('mgxN'), D = uxV('mgxD');
  if(!(N > 0 && N < 1e6 && D >= 1 && D <= 200)) return uxDash(ids);
  const daily = N * 3 / 90, top = Math.max(daily - 13, 0), d = Math.round(D), k = Math.min(daily, 13) * d;
  setT('mgxY', u2F(daily, 2)); setT('mgxK', u2F(k, 2)); setT('mgxE', u2F(top * d, 2)); setT('mgxT', u2F(k + top * d, 2));
}
function rsxCalc(){
  if(!$('rsx')) return; const ids = ['rsxN', 'rsxE', 'rsxF'], A = uxV('rsxA'), D = uxV('rsxD');
  if(!(A > 0 && A < 1e6 && D >= 1 && D <= 366)) return uxDash(ids);
  const d = Math.round(D), e = A * Math.min(d, 3), f = A * Math.max(d - 3, 0);
  setT('rsxE', u2F(e, 2)); setT('rsxF', u2F(f, 2)); setT('rsxN', u2F((e + f) * 0.87, 2));
}
const U22_CALCS = {fgb: fgbCalc, bvx: bvxCalc, thx: thxCalc, rkx: rkxCalc, fnx: fnxCalc, sfn: sfnCalc, spu: spuCalc, guh: guhCalc, mgx: mgxCalc, rsx: rsxCalc};
function u22All(){ Object.values(U22_CALCS).forEach(f => { try { f(); } catch(e){} }); }
document.addEventListener('numera:languagechange', u22All);
document.addEventListener('DOMContentLoaded', u22All);
function gjxCalc(){
  if(!$('gjx')) return; const ids = ['gjxT', 'gjxG', 'gjxM', 'gjxV', 'gjxP'], W = uxV('gjxW'), P = uxV('gjxR'), K = +$('gjxK').value, M = uxV('gjxM0'), V = uxV('gjxX');
  if(!(W > 0 && W < 1e6 && P > 0 && P < 1e7 && K > 0 && K <= 24 && M >= 0 && M < 1e6 && V >= 0 && V <= 50)) return uxDash(ids);
  const g = W * P * K / 24, m = W * M, v = (g + m) * V / 100, t = g + m + v;
  setT('gjxG', u2F(g, 2)); setT('gjxM', u2F(m, 2)); setT('gjxV', u2F(v, 2)); setT('gjxT', u2F(t, 2)); setT('gjxP', u2F(t / W, 2));
}
document.addEventListener('numera:languagechange', () => { try { gjxCalc(); } catch(e){} });
document.addEventListener('DOMContentLoaded', () => { try { gjxCalc(); } catch(e){} });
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
document.addEventListener('numera:languagechange', iwcCalc);
document.addEventListener('DOMContentLoaded', iwcCalc);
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
document.addEventListener('numera:languagechange', sicCalc);
document.addEventListener('DOMContentLoaded', sicCalc);
const BMX_LB = 2.20462262185;
function bmxCalc(){
  if(!$('bmxW')) return;
  const ids = ['bmxM', 'bmxHb', 'bmxK', 'bmxLbm', 'bmxHr', 'bmxSe'], msg = $('bmxMsg');
  const us = $('bmxU') && $('bmxU').value === 'us', f = $('bmxS') && $('bmxS').value === 'f';
  const age = b4In('bmxA'), H = b4In('bmxH'), W = b4In('bmxW');
  const bfRaw = $('bmxF') && String($('bmxF').value).trim() !== '' ? b4In('bmxF') : null;
  const cm = us ? H * 2.54 : H, kg = us ? W / BMX_LB : W;
  if(!(age >= 15 && age <= 100) || !(cm >= 120 && cm <= 230) || !(kg >= 30 && kg <= 300) || (bfRaw !== null && !(bfRaw >= 3 && bfRaw <= 60))) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const mif = 10 * kg + 6.25 * cm - 5 * age + (f ? -161 : 5);
  const hb = f ? 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age : 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age;
  setT('bmxM', b4Fix(mif, 0)); setT('bmxHb', b4Fix(hb, 0)); setT('bmxHr', b4Fix(mif / 24, 1)); setT('bmxSe', b4Fix(mif * 1.2, 0));
  if(bfRaw === null){ setT('bmxK', '—'); setT('bmxLbm', '—'); return; }
  const lbm = kg * (1 - bfRaw / 100);
  setT('bmxK', b4Fix(370 + 21.6 * lbm, 0)); setT('bmxLbm', b4Fix(us ? lbm * BMX_LB : lbm, 1));
}
document.addEventListener('numera:languagechange', bmxCalc);
document.addEventListener('DOMContentLoaded', bmxCalc);
const BFC_LB = 2.20462262185;
function bfcCalc(){
  if(!$('bfcH')) return;
  const ids = ['bfcP', 'bfcC', 'bfcFm', 'bfcLm', 'bfcBm'], msg = $('bfcMsg'), ds = (msg && msg.dataset) || {};
  const us = $('bfcU') && $('bfcU').value === 'us', f = $('bfcS') && $('bfcS').value === 'f';
  const k = us ? 1 : 1 / 2.54, h = b4In('bfcH') * k, n = b4In('bfcN') * k, w = b4In('bfcW') * k, hp = b4In('bfcHp') * k;
  const Wraw = $('bfcKg') && String($('bfcKg').value).trim() !== '' ? b4In('bfcKg') : null;
  const kg = Wraw === null ? null : (us ? Wraw / BFC_LB : Wraw);
  const sum = f ? w + hp - n : w - n;
  if(!(h >= 47 && h <= 91) || !(n > 0) || !(w > 0) || (f && !(hp > 0)) || !(sum > 0) || (kg !== null && !(kg >= 25 && kg <= 300))) return b4Fail(ids, msg, 'x');
  const p = f ? 163.205 * Math.log10(sum) - 97.684 * Math.log10(h) - 78.387 : 86.010 * Math.log10(sum) - 70.041 * Math.log10(h) + 36.76;
  if(!(p >= 1 && p <= 70)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const lim = f ? [10, 14, 21, 25, 32] : [2, 6, 14, 18, 25];
  let c = 0; while(c < 5 && p >= lim[c]) c++;
  setT('bfcP', b4Fix(p, 1) + '\u00a0%'); setT('bfcC', ds['c' + c] || String(c));
  if(kg === null){ setT('bfcFm', '—'); setT('bfcLm', '—'); setT('bfcBm', '—'); return; }
  const fm = kg * p / 100, out = v => b4Fix(us ? v * BFC_LB : v, 1);
  setT('bfcFm', out(fm)); setT('bfcLm', out(kg - fm)); setT('bfcBm', b4Fix(kg / Math.pow(h * 0.0254, 2), 1));
}
document.addEventListener('numera:languagechange', bfcCalc);
document.addEventListener('DOMContentLoaded', bfcCalc);
function uagDate(id){ const v = $(id) && $(id).value; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
function uagCalc(){
  if(!$('uagB')) return;
  const ids = ['uagG', 'uagSt', 'uagY', 'uagDw', 'uagF5', 'uagR5', 'uagCap'], msg = $('uagMsg'), ds = (msg && msg.dataset) || {};
  const B = b4In('uagB'), s = uagDate('uagS'), e = uagDate('uagE');
  const A = $('uagA') && String($('uagA').value).trim() !== '' ? b4In('uagA') : 0;
  const days = Math.round((e - s) / 864e5) + 1 - A;
  if(!(B > 0 && B <= 1e7) || !isFinite(s) || !isFinite(e) || !(e >= s) || !(A >= 0) || !(days > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const y = days / 365, dw = B / 30, cap = B * 24;
  const f5 = Math.min(y, 5) * 21 * dw, r5 = Math.max(y - 5, 0) * 30 * dw;
  let g = f5 + r5, st = 'q1';
  if(y < 1){ g = 0; st = 'q0'; } else if(g >= cap){ g = cap; st = 'q2'; }
  setT('uagG', b4Fix(g, 2)); setT('uagSt', ds[st] || st); setT('uagY', b4Fix(y, 2)); setT('uagDw', b4Fix(dw, 2));
  setT('uagF5', b4Fix(y < 1 ? 0 : f5, 2)); setT('uagR5', b4Fix(y < 1 ? 0 : r5, 2)); setT('uagCap', b4Fix(cap, 2));
}
document.addEventListener('numera:languagechange', uagCalc);
document.addEventListener('DOMContentLoaded', uagCalc);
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
document.addEventListener('numera:languagechange', ebrCalc);
document.addEventListener('DOMContentLoaded', ebrCalc);
