/* 2 Jan 2027: escape text that is placed into innerHTML (page data-* labels, etc.) */
const hEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);

const NUMERA_LOCALES = {en:'en-US', ar:'en-US', de:'de-DE', fr:'fr-FR', es:'es-ES', zh:'zh-CN', pt:'pt-BR', ru:'ru-RU', hi:'en-IN'};
function curLocale(){ const l = (document.documentElement && document.documentElement.lang) || 'en'; return NUMERA_LOCALES[l] || 'en-US'; }
function money(n){
  n = Number(n); if(!isFinite(n)) return '—';
  const c = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  const lang = (document.documentElement && document.documentElement.lang) || 'en';
  const loc = lang === 'ar' ? 'ar-u-nu-latn' : curLocale();
  try { return n.toLocaleString(loc, {style:'currency', currency:c}); }
  catch (_) { return n.toLocaleString('en-US', {style:'currency', currency:'USD'}); }
}
function num(n, d=2){
  n = Number(n); if(!isFinite(n)) return '—';
  return n.toLocaleString(curLocale(), {minimumFractionDigits:d, maximumFractionDigits:d});
}
function get(id){ const el = $(id); return el ? (parseFloat(el.value) || 0) : 0; }
function setT(id, v){ const el=$(id); if(el) el.textContent = v; }
function parseNums(str){
  return String(str || '').split(/[\s,;]+/).map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
}
function tr(key){
  const el=document.querySelector(`[data-tr="${key}"]`);
  if(el) return el.textContent;
  if(typeof I18N !== 'undefined'){
    const lang=(document.documentElement && document.documentElement.lang) || 'en';
    const v = (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || key;
    return (typeof v === 'string' && v.indexOf('{cur}') !== -1 && typeof window.numeraCurLabel === 'function') ? v.split('{cur}').join(window.numeraCurLabel(lang)) : v;
  }
  return key;
}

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

/* Net salary (net-salary-calculator.html). Saudi GOSI employee share on the contributory wage (basic + housing, floor 1,500, cap 45,000):
   registered before 3 Jul 2024 = 9 % annuities + 0.75 % SANED = 9.75 %; new system (no contributions before 3 Jul 2024) = annuities 9 % + 0.5 % every 1 July
   from 2025 to 2028 (max 11 %) + 0.75 %; non-Saudi = 0 % (employer pays 2 % occupational hazards, floor 400). "Other country": own social-contribution % of gross.
   Saudi Arabia has no personal income tax on salaries; the tax % field is for other countries (average rate on gross). */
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
/* 20 Dec 2026: dealer buyback after a discount + live price per gram for every hallmark stamp (999 ... 333) */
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

function bmiCalc(){
  if(!$('bmiHeight')) return;
  const h = get('bmiHeight'), w = get('bmiWeight');
  const bmi = h > 0 ? w / Math.pow(h / 100, 2) : 0;
  let cat = tr('bmiObese');
  if(bmi < 18.5) cat = tr('bmiUnder');
  else if(bmi < 25) cat = tr('bmiHealthy');
  else if(bmi < 30) cat = tr('bmiOver');
  setT('bmiValue', num(bmi,1));
  setT('bmiCategory', cat);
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

function areaCalc(){
  if(!$('areaShape')) return;
  const s = $('areaShape').value;
  const L1 = get('areaL1'), L2 = get('areaL2'), H = get('areaH'), R = get('areaR');
  let a = 0;
  if(s === 'rect') a = L1 * L2;
  else if(s === 'tri') a = L1 * H / 2;
  else if(s === 'circ') a = Math.PI * R * R;
  setT('areaResult', num(a,2) + ' m²');
}

function volumeCalc(){
  if(!$('volShape')) return;
  const s = $('volShape').value;
  const L1 = get('volL1'), L2 = get('volL2'), H = get('volH'), R = get('volR');
  let v = 0;
  if(s === 'cuboid') v = L1 * L2 * H;
  else if(s === 'cyl') v = Math.PI * R * R * H;
  else if(s === 'sph') v = 4/3 * Math.PI * Math.pow(R,3);
  setT('volResult', num(v,2) + ' m³');
}

function paintCalc(){
  if(!$('paintArea')) return;
  const coats = parseInt($('paintCoats').value, 10) || 1;
  setT('paintResult', get('paintCoverage') > 0 ? num(get('paintArea') * coats / get('paintCoverage'), 1) + ' ' + tr('unitL') : '—');
}

function tileCalc(){
  if(!$('tileArea')) return;
  const tileM2 = Math.pow(get('tileSize') / 100, 2);
  if(!(tileM2 > 0) || !(get('tileArea') > 0)){ setT('tileResult','—'); setT('tileResult2','—'); return; }
  const base = get('tileArea') / tileM2;
  setT('tileResult', Math.ceil(base - 1e-9) + ' ' + tr('units'));
  setT('tileResult2', Math.ceil(base * (1 + get('tileWaste') / 100)) + ' ' + tr('units'));
}

const UNIT_TABLES = {
  length:{units:['m','cm','mm','km','in','ft','mi'],
    factor:{m:1,cm:0.01,mm:0.001,km:1000,in:0.0254,ft:0.3048,mi:1609.344}},
  weight:{units:['kg','g','mg','oz','lb','t'],
    factor:{kg:1,g:0.001,mg:0.000001,oz:0.0283495,lb:0.453592,t:1000}},
  temp:{units:['c','f','k']},
  area:{units:['m2','km2','ha','ft2','ac'],
    factor:{m2:1,km2:1000000,ha:10000,ft2:0.092903,ac:4046.86}},
  volume:{units:['l','ml','m3','gal','ft3'],
    factor:{l:1,ml:0.001,m3:1000,gal:3.78541,ft3:28.3168}},
  speed:{units:['ms','kmh','mph','kn'],
    factor:{ms:1,kmh:0.277778,mph:0.44704,kn:0.514444}},
  data:{units:['mb','kb','gb','tb','bit'],
    factor:{mb:1,kb:0.001,gb:1000,tb:1000000,bit:1/8/1000000}}
};
const UNIT_LABEL_MAP = {
  length:{m:'u_len_m',cm:'u_len_cm',mm:'u_len_mm',km:'u_len_km',in:'u_len_in',ft:'u_len_ft',mi:'u_len_mi'},
  weight:{kg:'u_wt_kg',g:'u_wt_g',mg:'u_wt_mg',oz:'u_wt_oz',lb:'u_wt_lb',t:'u_wt_t'},
  temp:{c:'u_temp_c',f:'u_temp_f',k:'u_temp_k'},
  area:{m2:'u_area_m2',km2:'u_area_km2',ha:'u_area_ha',ft2:'u_area_ft2',ac:'u_area_ac'},
  volume:{l:'u_vol_l',ml:'u_vol_ml',m3:'u_vol_m3',gal:'u_vol_gal',ft3:'u_vol_ft3'},
  speed:{ms:'u_spd_ms',kmh:'u_spd_kmh',mph:'u_spd_mph',kn:'u_spd_kn'},
  data:{mb:'u_data_mb',kb:'u_data_kb',gb:'u_data_gb',tb:'u_data_tb',bit:'u_data_bit'}
};
function unitLabel(cat, code){
  return (UNIT_LABEL_MAP[cat] && UNIT_LABEL_MAP[cat][code]) || code;
}
function buildUnitOptions(cat){
  const t = UNIT_TABLES[cat];
  const fromSel = $('cvFrom'), toSel = $('cvTo');
  if(!fromSel || !toSel || !t) return;
  fromSel.innerHTML = ''; toSel.innerHTML = '';
  t.units.forEach(code => {
    [fromSel, toSel].forEach(sel => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = tr(unitLabel(cat, code));
      sel.appendChild(o);
    });
  });
  fromSel.value = t.units[0];
  toSel.value = t.units[1] || t.units[0];
  unitConvert();
}
function tempToC(code, v){
  if(code === 'c') return v;
  if(code === 'f') return (v - 32) * 5 / 9;
  return v - 273.15;
}
function tempFromC(code, c){
  if(code === 'c') return c;
  if(code === 'f') return c * 9 / 5 + 32;
  return c + 273.15;
}
function unitConvert(){
  if(!$('cvCategory')) return;
  const cat = $('cvCategory').value;
  const v = get('cvValue');
  if(cat === 'temp'){
    const c = tempToC($('cvFrom').value, v);
    setT('cvResult', num(tempFromC($('cvTo').value, c), 2));
    return;
  }
  const t = UNIT_TABLES[cat];
  const base = t.factor[$('cvFrom').value] * v;
  setT('cvResult', num(base / t.factor[$('cvTo').value], 4) + ' ' + tr(unitLabel(cat, $('cvTo').value)));
}

function ageCalc(){
  if(!$('ageBirth')) return;
  const b = new Date($('ageBirth').value + 'T00:00:00');
  if(isNaN(b)) return;
  const now = new Date();
  let years = now.getFullYear() - b.getFullYear();
  let m = now.getMonth() - b.getMonth();
  let d = now.getDate() - b.getDate();
  if(m < 0 || (m === 0 && d < 0)) years--;
  const daysOld = Math.floor((now - b) / 86400000);
  setT('ageResult', years + ' ' + tr('years'));
  setT('ageDays', num(daysOld,0) + ' ' + tr('days'));
}

function dateDiff(){
  if(!$('diffFrom')) return;
  const a = new Date($('diffFrom').value), b = new Date($('diffTo').value);
  if(isNaN(a) || isNaN(b)) return;
  const days = Math.round((b - a) / 86400000);
  setT('diffDays', ddUnit(days, 0, 'd'));
  setT('diffWeeks', ddUnit(days / 7, 1, 'w'));
}
/* Plural-aware day/week label (CLDR categories via Intl.PluralRules; same Arabic forms as rdUnit: 1 يوم, يومان, 3 أيام, 11 يومًا, 100 يوم).
   Numbers shown with decimals (weeks) use the decimal plural category, e.g. ru "52,0 недели", ar "52.0 أسبوع". */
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

function dateAdd(){
  if(!$('addDate')) return;
  const d = new Date($('addDate').value);
  if(isNaN(d)) return;
  d.setUTCDate(d.getUTCDate() + (parseInt($('addDays').value, 10) || 0));
  setT('addResult', d.toISOString().slice(0, 10));
}

function contactForm(){
  const form = $('contactForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('cfName').value.trim();
    const email = $('cfEmail').value.trim();
    const msg = $('cfMessage').value.trim();
    const err = $('cfError'), ok = $('cfSuccess');
    if(!name || !email || !msg){
      if(err){ err.style.display = 'block'; err.textContent = tr('cfErrRequired'); }
      if(ok) ok.style.display = 'none';
      return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      if(err){ err.style.display = 'block'; err.textContent = tr('cfErrEmail'); }
      if(ok) ok.style.display = 'none';
      return;
    }
    if(err) err.style.display = 'none';
    const subject = encodeURIComponent('Message from ' + name + ' — Calcrely');
    const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + msg);
    window.location.href = 'mailto:contact@calcrely.com?subject=' + subject + '&body=' + body;
    if(ok){ ok.style.display = 'block'; ok.textContent = tr('cfSuccess'); }
    form.reset();
  });
}
contactForm();

function idealWeight(){
  if(!$('hiHeight')) return;
  const h=get('hiHeight');
  const male=$('hiGender').value === 'male';
  const inch = h / 2.54;
  const base = male ? 50 : 45.5;
  const devine = base + 2.3 * (inch - 60);
  const lo = Math.round(devine * 0.9), hi = Math.round(devine * 1.1);
  setT('hiResult', num(devine,1) + ' ' + tr('unitKg'));
  setT('hiRange', lo + '–' + hi + ' ' + tr('unitKg'));
}

function waterCalc(){
  if(!$('hwWeight')) return;
  const w=get('hwWeight');
  const factor=parseFloat($('hwFactor').value) || 30;
  setT('hwResult', num(Math.round(w*factor),0) + ' ' + tr('unitMl'));
  setT('hwResultL', num((w*factor)/1000,2) + ' ' + tr('unitL'));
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

function pctCalc(){
  if(!$('mpValue')) return;
  const v=get('mpValue'), p=get('mpPercent');
  setT('mpResult', num(v*p/100,2));
}

function pctChange(){
  if(!$('mcFrom')) return;
  const a=get('mcFrom'), b=get('mcTo');
  setT('mcResult', num(a > 0 ? (b-a)/a*100 : 0,1) + '%');
  setT('mcDelta', num(b-a,2));
}

function fracCalc(){
  if(!$('mfA1')) return;
  const a1=get('mfA1'), b1=get('mfB1'), a2=get('mfA2'), b2=get('mfB2');
  const op=$('mfOp').value;
  let r, den;
  if(op === 'add'){ r = a1*b2 + a2*b1; den = b1*b2; }
  else if(op === 'sub'){ r = a1*b2 - a2*b1; den = b1*b2; }
  else if(op === 'mul'){ r = a1*a2; den = b1*b2; }
  else { r = a1*b2; den = b1*a2; }
  if(den === 0){ setT('mfResult','—'); return; }
  let g = Math.abs(r), t = Math.abs(den);
  while(t){ const m = g % t; g = t; t = m; }
  g = g || 1;
  r /= g; den /= g;
  setT('mfResult', r + '/' + den);
}

function expCalc(){
  if(!$('mxBase')) return;
  const b=get('mxBase'), e=get('mxExp');
  setT('mxResult', num(Math.pow(b,e),4));
}

function rootCalc(){
  if(!$('mrValue')) return;
  const v=get('mrValue'), n=get('mrRoot');
  setT('mrResult', num(Math.pow(Math.abs(v), 1/(n || 2)),4));
}

function elecCost(){
  if(!$('ecPower')) return;
  const w=get('ecPower'), h=get('ecHours'), days=get('ecDays'), price=get('ecPrice');
  const kwh = w * h * days / 1000;
  setT('ecKwh', num(kwh,2) + ' ' + tr('unitKwh'));
  setT('ecCost', money(kwh * price));
}

function kwhCalc(){
  if(!$('ekPower')) return;
  const w=get('ekPower'), h=get('ekHours');
  setT('ekResult', num(w*h/1000,3) + ' ' + tr('unitKwh'));
}

function powerCalc(){
  if(!$('epVolt')) return;
  const v=get('epVolt'), a=get('epAmp'), pf=get('epPf');
  const w = v * a * (pf || 1);
  setT('epResult', num(Math.round(w),0) + ' ' + tr('unitW'));
  setT('epResultKw', num(w/1000,3) + ' ' + tr('unitKw'));
}

function power3Calc(){
  if(!$('e3Volt')) return;
  const v=get('e3Volt'), a=get('e3Amp'), pf=get('e3Pf');
  const w = Math.sqrt(3) * v * a * (pf || 0.8);
  setT('e3Result', num(Math.round(w),0) + ' ' + tr('unitW'));
  setT('e3ResultKw', num(w/1000,3) + ' ' + tr('unitKw'));
}

function tripTime(){
  if(!$('ttDist')) return;
  const d=get('ttDist'), s=get('ttSpeed');
  const h = s > 0 ? d/s : 0;
  const tm=Math.round(h*60), hh=Math.floor(tm/60), mm=tm%60;
  setT('ttResult', hh + ' ' + tr('unitH') + ' ' + mm + ' ' + tr('unitMin'));
}

function fuelCost(){
  if(!$('tfDist')) return;
  const d=get('tfDist'), c=get('tfCons'), p=get('tfPrice');
  const liters = d * c / 100;
  setT('tfLiters', num(liters,2) + ' ' + tr('unitL'));
  setT('tfCost', money(liters * p));
}

function avgSpeed(){
  if(!$('tsDist')) return;
  const d=get('tsDist'), t=get('tsTime');
  setT('tsResult', t > 0 ? num(d/t,1) + ' ' + tr('unitKmh') : '—');
}

function stMean(){
  if(!$('stMeanValue')) return;
  const nums = parseNums($('stMeanValue').value);
  if(!nums.length){ setT('stMeanResult','—'); return; }
  const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
  setT('stMeanResult', num(mean,2));
}

function stMedian(){
  if(!$('stMedianValue')) return;
  const nums = parseNums($('stMedianValue').value).sort((a,b)=>a-b);
  if(!nums.length){ setT('stMedianResult','—'); return; }
  const mid = Math.floor(nums.length/2);
  const med = nums.length % 2 ? nums[mid] : (nums[mid-1]+nums[mid])/2;
  setT('stMedianResult', num(med,2));
}

function stMode(){
  if(!$('stModeValue')) return;
  const nums = parseNums($('stModeValue').value);
  if(!nums.length){ setT('stModeResult','—'); return; }
  const freq = {};
  let max = 0, vals = [];
  nums.forEach(n => { freq[n] = (freq[n]||0)+1; if(freq[n] > max){ max = freq[n]; vals = [n]; } else if(freq[n] === max){ vals.push(n); } });
  setT('stModeResult', max === 1 ? tr('stNoMode') : vals.join(', '));
}

function stStd(){
  if(!$('stStdValue')) return;
  const nums = parseNums($('stStdValue').value);
  if(nums.length < 2){ setT('stStdPop','—'); setT('stStdSample','—'); return; }
  const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
  const sq = nums.map(n => Math.pow(n-mean,2));
  const popVar = sq.reduce((a,b)=>a+b,0)/nums.length;
  const samVar = sq.reduce((a,b)=>a+b,0)/(nums.length-1);
  setT('stStdPop', num(Math.sqrt(popVar),4));
  setT('stStdSample', num(Math.sqrt(samVar),4));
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
/* Yearly amortization: chart (principal vs interest per year + remaining balance) and a table */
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

/* Full monthly home payment (mortgage-calculator.html): price − down payment = loan; P&I by the amortization formula,
   + property tax (% of price / 12) + home insurance (yearly / 12) + mortgage insurance (% of loan / 12, only when down < 20 %) + HOA/service fee. */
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

function mtTax(){
  if(!$('mtPropValue')) return;
  const annual = get('mtPropValue') * get('mtTaxRate')/100;
  setT('mtTaxAnnual', money(annual));
  setT('mtTaxMonthly', money(annual/12));
}

function mtLtv(){
  if(!$('mtLtvPropValue')) return;
  const ltv = get('mtLtvPropValue') > 0 ? get('mtLoanAmount')/get('mtLtvPropValue')*100 : 0;
  setT('mtLtvOut', num(ltv,1) + '%');
}

function mtAfford(){
  if(!$('mtIncome')) return;
  const monthly = get('mtIncome')/12;
  const maxPay = monthly * (get('mtDebtPct')/100) - get('mtDebt');
  if(maxPay <= 0){ setT('mtMaxLoan', money(0)); return; }
  const r = get('mtAffRate')/100/12, n = get('mtAffYears')*12;
  const loan = r === 0 ? maxPay*n : maxPay*(Math.pow(1+r,n)-1)/(r*Math.pow(1+r,n));
  setT('mtMaxLoan', money(loan));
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

function mkCvr(){
  if(!$('mkConversions')) return;
  const vis = get('mkVisitors');
  setT('mkCvrOut', num(vis > 0 ? get('mkConversions')/vis*100 : 0,2) + '%');
}

function mkRoas(){
  if(!$('mkRevenue')) return;
  const cost = get('mkAdCost');
  setT('mkRoasOut', num(cost > 0 ? get('mkRevenue')/cost : 0,2) + 'x');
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

function triCalc(){
  if(!$('triA')) return;
  const a = get('triA'), b = get('triB'), c = get('triC');
  const s = (a + b + c) / 2;
  const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
  setT('triArea', num(area,2));
  setT('triPerim', num(a + b + c,2));
}

function quadCalc(){
  if(!$('quadA')) return;
  const a = get('quadA'), b = get('quadB'), c = get('quadC');
  if(a === 0) { setT('quadX1', tr('noSolution')); setT('quadX2', '—'); return; }
  const disc = b * b - 4 * a * c;
  if(disc < 0) { setT('quadX1', tr('noSolution')); setT('quadX2', tr('noSolution')); return; }
  const sq = Math.sqrt(disc);
  const x1 = (-b + sq) / (2 * a);
  const x2 = (-b - sq) / (2 * a);
  setT('quadX1', num(x1,4));
  setT('quadX2', num(x2,4));
}

function slopeCalc(){
  if(!$('slpY2')) return;
  const y2 = get('slpY2'), y1 = get('slpY1'), x2 = get('slpX2'), x1 = get('slpX1');
  const dx = x2 - x1;
  const m = dx === 0 ? NaN : (y2 - y1) / dx;
  setT('slpSlope', isNaN(m) ? tr('noSolution') : num(m,3));
  setT('slpAngle', isNaN(m) ? '—' : num(Math.atan(m) * 180 / Math.PI, 1) + '°');
}

function bodyFatCalc(){
  if(!$('bfWeight')) return;
  const w = get('bfWeight'), h = get('bfHeight'), age = get('bfAge'), sex = $('bfSex') ? $('bfSex').value : 'm';
  if(w <= 0 || h <= 0){ setT('bfPct','—'); setT('bfCat','—'); return; }
  const bmi = w / Math.pow(h / 100, 2);
  const male = sex !== 'f';
  let bf = 1.2 * bmi + 0.23 * age - (male ? 16.2 : 5.4);
  bf = Math.max(0, bf);
  setT('bfPct', num(bf,1) + '%');
  // ranges match the table in our body-fat guide (ACE): men 14/18/25, women 21/25/32
  const t = male ? [14,18,25] : [21,25,32];
  let cat = bf < t[0] ? 'bfAthlete' : bf < t[1] ? 'bfFit' : bf < t[2] ? 'bfNormal' : 'bfOver';
  setT('bfCat', tr(cat));
}

function hrZones(){
  if(!$('hrAge')) return;
  const age = get('hrAge');
  const max = 220 - age;
  const zones = [
    { name:'hrZ1', lo: max*0.5, hi: max*0.6 },
    { name:'hrZ2', lo: max*0.6, hi: max*0.7 },
    { name:'hrZ3', lo: max*0.7, hi: max*0.8 },
    { name:'hrZ4', lo: max*0.8, hi: max*0.9 },
    { name:'hrZ5', lo: max*0.9, hi: max }
  ];
  setT('hrMax', Math.round(max));
  zones.forEach(z => {
    setT(z.name, Math.round(z.lo) + '–' + Math.round(z.hi));
  });
}

function downloadCalc(){
  if(!$('dlSize')) return;
  const mb = get('dlSize');
  const mbps = get('dlSpeed');
  if(mb <= 0 || mbps <= 0) return;
  const seconds = (mb * 8) / mbps;
  setT('dlTime', formatDur(seconds));
}
function formatDur(s){
  if(s < 60) return num(s,0) + ' ' + tr('unitSec');
  if(s < 3600) return Math.floor(s/60) + ' ' + tr('unitMin') + ' ' + Math.round(s%60) + ' ' + tr('unitSec');
  return Math.floor(s/3600) + ' ' + tr('unitH') + ' ' + Math.floor((s%3600)/60) + ' ' + tr('unitMin');
}

function batteryCalc(){
  if(!$('btCapacity')) return;
  const cap = get('btCapacity'), cons = get('btConsumption');
  if(cap <= 0 || cons <= 0) return;
  const hours = cap / cons;
  setT('btHours', num(hours,1) + ' ' + tr('unitH'));
  setT('btDays', num(hours / 24,1) + ' ' + tr('unitDay'));
}

function gpaCalc(){
  if(!$('gpaGrade1')) return;
  const grades = ['gpaGrade1','gpaGrade2','gpaGrade3','gpaGrade4','gpaGrade5','gpaGrade6'];
  const credits = [1,1,1,1,1,1];
  const scale = { A:4, B:3, C:2, D:1, F:0 };
  let pts = 0, cr = 0;
  grades.forEach((id,i) => {
    const el = $(id);
    if(el && el.value && scale[el.value] !== undefined){ pts += scale[el.value] * credits[i]; cr += credits[i]; }
  });
  if(cr === 0){ setT('gpaResult', '—'); return; }
  setT('gpaResult', num(pts / cr, 2));
}

function gradeCalc(){
  if(!$('grPoints')) return;
  const points = get('grPoints'), total = get('grTotal');
  if(total <= 0) return;
  const pct = points / total * 100;
  setT('grPct', num(pct,1) + '%');
  let letter = pct >= 90 ? 'A' : pct >= 80 ? 'B' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F';
  setT('grLetter', letter);
}

function stairCalc(){
  if(!$('stHeight')) return;
  const h = get('stHeight');
  const riser = get('stRiser');
  if(h <= 0 || riser <= 0) return;
  const steps = Math.ceil(h / riser);
  const actualRiser = h / steps;
  const tread = get('stTread');
  const run = Math.max(steps - 1, 0) * tread;
  setT('stSteps', steps);
  setT('stActualRiser', num(actualRiser,1) + ' ' + tr('unitMm'));
  setT('stRun', num(run,0) + ' ' + tr('unitMm'));
}

function concreteCalc(){
  if(!$('ccLength')) return;
  const l = get('ccLength'), w = get('ccWidth'), d = get('ccDepth');
  if(l <= 0 || w <= 0 || d <= 0) return;
  const m3 = l * w * d / 100;
  const bags = Math.ceil(m3 / 0.0185);
  setT('ccVolume', num(m3,2) + ' m³');
  setT('ccBags', bags);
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

function circleCalc(){
  if(!$('ciRadius')) return;
  const r = get('ciRadius');
  const area = Math.PI * r * r;
  const circ = 2 * Math.PI * r;
  setT('ciArea', num(area,2));
  setT('ciCirc', num(circ,2));
}

function distPointsCalc(){
  if(!$('dtX1')) return;
  const x1=get('dtX1'),y1=get('dtY1'),x2=get('dtX2'),y2=get('dtY2');
  const d = Math.sqrt((x2-x1)**2 + (y2-y1)**2);
  setT('dtDist', num(d,2));
}

function midCalc(){
  if(!$('mdX1')) return;
  const x1=get('mdX1'),y1=get('mdY1'),x2=get('mdX2'),y2=get('mdY2');
  setT('mdX', num((x1+x2)/2,2));
  setT('mdY', num((y1+y2)/2,2));
}

function ratioCalc(){
  if(!$('raA1')) return;
  const a1=get('raA1'),a2=get('raA2'),b1=get('raB1');
  const ratio = a2>0 ? (a1/a2) : 0;
  const b2 = a1>0 ? b1 * a2 / a1 : 0;
  setT('raRatio', num(ratio,3));
  setT('raB2', num(b2,2));
}

function calBurn(){
  if(!$('cbWeight')) return;
  const w=get('cbWeight'), mins=get('cbMins'), met=get('cbMet');
  const kcal = (w * met * mins) / 60;
  setT('cbKcal', num(kcal,0));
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

function timeClock(){
  if(!$('tcStart')) return;
  const s = $('tcStart').value, e = $('tcEnd').value;
  if(!s || !e) return;
  const [sh,sm] = s.split(':').map(Number);
  const [eh,em] = e.split(':').map(Number);
  let mins = (eh*60+em) - (sh*60+sm);
  if(mins < 0) mins += 24*60; // overnight shift
  const hrs = Math.floor(mins/60), m = mins%60;
  setT('tcHoursOut', num(hrs,0) + ' ' + tr('unitH') + ' ' + num(m,0) + ' ' + tr('unitMin'));
}

function roofCalc(){
  if(!$('rcLength')) return;
  const l=get('rcLength'), w=get('rcWidth'), pitch=get('rcPitch');
  const slope = Math.sqrt(1 + (pitch/12)**2);
  const area = l * w * slope;
  setT('rcArea', num(area,2) + ' m²');
}

function floorCalc(){
  if(!$('flLength')) return;
  const l=get('flLength'), w=get('flWidth'), price=get('flPrice');
  const area = l * w;
  const cost = area * price;
  setT('flArea', num(area,2) + ' m²');
  setT('flCost', money(cost));
}

function scoreNeeded(){
  if(!$('snCurrent')) return;
  const cur=get('snCurrent'), curTotal=get('snCurTotal'), target=get('snTarget'), tgtTotal=get('snTgtTotal');
  if(tgtTotal <= 0){ setT('snPct','—'); setT('snScore','—'); return; }
  const needPts = Math.max(0, target / 100 * (curTotal + tgtTotal) - cur);
  const snP = needPts / tgtTotal * 100;
  setT('snPct', num(snP,1) + '%' + (snP > 100 ? ' — ' + tr('snNoWay') : needPts === 0 ? ' — ' + tr('snDone') : ''));
  setT('snScore', num(needPts,1) + ' / ' + num(tgtTotal,0));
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

function sphereCalc(){
  if(!$('spRadius')) return;
  const r=get('spRadius');
  const vol=4/3*Math.PI*Math.pow(r,3);
  const surf=4*Math.PI*Math.pow(r,2);
  setT('spVolume', num(vol,2)+' u³');
  setT('spSurface', num(surf,2)+' u²');
  setT('spDiameter', num(r*2,2));
}

function arcSector(){
  if(!$('asRadius')) return;
  const r=get('asRadius'), deg=get('asAngle')||0;
  const arc=2*Math.PI*r*(deg/360);
  const sector=Math.PI*Math.pow(r,2)*(deg/360);
  const circ=2*Math.PI*r;
  const area=Math.PI*Math.pow(r,2);
  setT('asArc', num(arc,2));
  setT('asSector', num(sector,2));
  setT('asCirc', num(circ,2));
  setT('asArea', num(area,2));
}

function bacCalc(){
  if(!$('bcDrinks')) return;
  const drinks=get('bcDrinks'), weight=get('bcWeight')||1, hours=get('bcHours')||0;
  const female=($('bcSex')&&$('bcSex').value==='f');
  const r=female?0.55:0.68;
  const grams=drinks*14; // US standard drink = 14 g of pure alcohol
  const bac=grams/(weight*1000*r)*100 - 0.015*hours;
  const bacN=Math.max(0,bac);
  const impaired = bacN>=0.08;
  const soberHours = bacN>0 ? bacN/0.015 : 0;
  setT('bcLevel', num(bacN,3)+'%');
  setT('bcStatus', tr(impaired ? 'bcDrunk' : 'bcUnder'));
  setT('bcSober', num(soberHours,1));
}

function paceCalc(){
  if(!$('pcDistance')) return;
  const dist=get('pcDistance'), pace=get('pcPace')||1;
  const totalMin=dist*pace;
  const h=Math.floor(totalMin/60), m=Math.floor(totalMin%60), s=Math.round((totalMin%1)*60);
  const timeStr = h>0 ? (h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')) : (m+':'+String(s).padStart(2,'0'));
  const speedKmh=60/pace;
  const pacePerMile=pace*1.60934;
  setT('pcTime', timeStr);
  setT('pcSpeed', num(speedKmh,1) + ' ' + tr('unitKmh'));
  setT('pcMile', num(pacePerMile,1) + ' ' + tr('unitMin'));
}

function corrCalc(){
  if(!$('corrX')||!$('corrY')) return;
  const xs=parseNums($('corrX').value), ys=parseNums($('corrY').value);
  const n=Math.min(xs.length,ys.length);
  if(n<2){ setT('corrR','—'); setT('corrNote','—'); return; }
  const x=xs.slice(0,n), y=ys.slice(0,n);
  const mx=x.reduce((a,b)=>a+b,0)/n, my=y.reduce((a,b)=>a+b,0)/n;
  let sxy=0,sxx=0,syy=0;
  for(let i=0;i<n;i++){ sxy+=(x[i]-mx)*(y[i]-my); sxx+=Math.pow(x[i]-mx,2); syy+=Math.pow(y[i]-my,2); }
  const r = (sxx>0&&syy>0) ? sxy/Math.sqrt(sxx*syy) : 0;
  const a = Math.abs(r);
  const interp = a>=0.7 ? 'corrStrong' : a>=0.4 ? 'corrModerate' : a>=0.2 ? 'corrWeak' : 'corrVeryWeak';
  setT('corrR', num(r,3));
  setT('corrNote', tr(interp));
}

function sampleSize(){
  if(!$('ssPop')||!$('ssMargin')) return;
  const N=get('ssPop')||0, margin=get('ssMargin')/100, conf=get('ssConf')||95;
  const p=get('ssP')/100;
  const zMap={90:1.645,95:1.96,99:2.576};
  const z=zMap[conf]||1.96;
  let n0=Math.pow(z,2)*p*(1-p)/Math.pow(margin,2);
  if(N>0 && n0>0){ n0 = n0/(1+(n0-1)/N); }
  n0=Math.max(1,Math.ceil(n0));
  setT('ssSize', num(n0,0));
  setT('ssMarginOut', num(margin*100,1)+'%');
  setT('ssConfOut', num(conf,0)+'%');
}

function ltvCac(){
  if(!$('lcLtv')) return;
  const ltv=get('lcLtv'), cac=get('lcCac');
  const ratio = cac>0 ? ltv/cac : 0;
  const verdict = ratio>=3 ? (typeof tr==='function'?tr('lcHealthy'):'Healthy') : (typeof tr==='function'?tr('lcReview'):'Review');
  setT('lcRatio', num(ratio,2));
  setT('lcVerdict', verdict);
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

function wordCount(){
  if(!$('wcText')) return;
  const text=($('wcText').value||'').trim();
  if(!text){ setT('wcWords','0'); setT('wcChars','0'); setT('wcSent','0'); setT('wcRead','0 ' + tr('unitMin')); return; }
  const words=text.split(/\s+/).filter(Boolean).length;
  const chars=text.length;
  const sents=text.split(/[.!?]+/).filter(s=>s.trim().length>0).length;
  const readMin=words/200;
  setT('wcWords', num(words,0));
  setT('wcChars', num(chars,0));
  setT('wcSent', num(sents,0));
  setT('wcRead', num(readMin,1) + ' ' + tr('unitMin'));
}

// ===== Batch 6: high-demand calculators (gap-fill vs calculator.net) =====

// ---- FINANCE ----
// Amortization schedule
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
// Debt payoff (multi-debt simple: single debt)
function debtPayCalc(){
  if(!$('dpBalance')) return;
  const bal=get('dpBalance'), rate=get('dpRate')/100/12, pay=get('dpPayment');
  if(rate<=0){ setT('dpMonths','—'); setT('dpInterest',money(0)); return; }
  let b=bal, m=0, interest=0;
  while(b>0 && m<600){ const i=b*rate; interest+=i; b=b+i-pay; if(b<0)b=0; m++; }
  setT('dpMonths', m>=600?'600+':m);
  setT('dpInterest', money(interest));
}
// Student loan
function slCalc(){
  if(!$('slPrincipal')) return;
  const p=get('slPrincipal'), r=get('slRate')/100/12, n=Math.round(get('slTerm')*12);
  if(p<=0||n<=0){ setT('slPayment','—'); setT('slTotal','—'); setT('slInterest','—'); return; }
  const pay = r<=0 ? p/n : p*r/(1-Math.pow(1+r,-n));
  setT('slPayment', money(pay));
  setT('slTotal', money(pay*n));
  setT('slInterest', money(pay*n-p));
}
// Simple interest
function sinCalc(){
  if(!$('siPrincipal')) return;
  const p=get('siPrincipal'), r=get('siRate')/100, t=get('siTime');
  const i=p*r*t;
  setT('siInterest', money(i));
  setT('siTotal', money(p+i));
}
// House affordability
function affCalc(){
  if(!$('affIncome')) return;
  const inc=get('affIncome'), exp=get('affExpenses'), rate=get('affRate')/100/12, yrs=get('affTerm');
  const n=yrs*12, r=rate;
  const monthly = Math.max(0, inc-exp);
  const loan = r<=0 ? monthly*n : monthly*(1-Math.pow(1+r,-n))/r;
  setT('affPayment', money(monthly));
  setT('affLoan', money(loan));
}
// Payback period
function ppCalc(){
  if(!$('ppInvest')) return;
  const invest=get('ppInvest'), cash=get('ppCashflow');
  if(cash<=0){ setT('ppYears','—'); return; }
  setT('ppYears', num(invest/cash,1));
}
// Present value
function pvCalc(){
  if(!$('pvFuture')) return;
  const fv=get('pvFuture'), r=get('pvRate')/100, n=get('pvPeriods');
  setT('pvValue', money(fv/Math.pow(1+r,n)));
}
// Future value (lump sum)
function fvCalc(){
  if(!$('fvPrincipal')) return;
  const p=get('fvPrincipal'), r=get('fvRate')/100, n=get('fvPeriods');
  setT('fvValue', money(p*Math.pow(1+r,n)));
}
// IRR (approx via Newton on net cashflows)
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
// APR
function aprCalc(){
  if(!$('aprInterest')) return;
  const i=get('aprInterest'), bal=get('aprBalance'), n=get('aprTerm');
  if(bal<=0||n<=0||i<=0){ setT('aprResult','—'); return; }
  const N = n*12;
  const apr = 2*12*i/(bal*(N+1))*100;
  setT('aprResult', num(apr,2)+'%');
}
// Depreciation (straight line)
function depCalc(){
  if(!$('depCost')) return;
  const cost=get('depCost'), sal=get('depSalvage'), life=get('depLife');
  if(life<=0){ setT('depYearly','—'); return; }
  const per=(cost-sal)/life;
  setT('depYearly', money(per));
  setT('depBook', money(cost-per));
}
// Commission
function commCalc(){
  if(!$('commSale')) return;
  const sale=get('commSale'), rate=get('commRate')/100;
  setT('commAmount', money(sale*rate));
  setT('commNet', money(sale-sale*rate));
}

// ---- HEALTH ----
// BMR (Mifflin-St Jeor)
function bmrCalc(){
  if(!$('bmrWeight')) return;
  const w=get('bmrWeight'), h=get('bmrHeight'), age=get('bmrAge'), male=$('bmrGender') && $('bmrGender').value==='male';
  let base = 10*w + 6.25*h - 5*age;
  base = male ? base+5 : base-161;
  setT('bmrValue', num(Math.round(base),0) + ' ' + tr('unitKcal'));
}
// Macros
function macroCalc(){
  if(!$('macroWeight')) return;
  const w=get('macroWeight');
  const p=w*1.6, f=w*0.8, c=w*3;
  setT('macroProtein', Math.round(p) + ' ' + tr('unitG'));
  setT('macroFat', Math.round(f) + ' ' + tr('unitG'));
  setT('macroCarb', Math.round(c) + ' ' + tr('unitG'));
}
/* Macro split by calories (macro-calculator.html): grams = kcal × share ÷ 4 (protein, carbs) or ÷ 9 (fat), Atwater factors.
   Carbohydrate share = 100 − protein − fat. Adult AMDR check (National Academies): carbs 45–65 %, fat 20–35 %, protein 10–35 %. */
function msCalc(){
  if(!$('msKcal')) return;
  const k = get('msKcal'), p = get('msP'), f = get('msF'), c = 100 - p - f;
  if(!(k > 0) || p < 0 || f < 0 || c < 0){ ['msC','msGP','msGF','msGC'].forEach(id => setT(id, '—')); setT('msCheck', tr('msBad')); return; }
  const g = ' ' + tr('unitG');
  setT('msC', num(c, 0) + '%');
  setT('msGP', num(Math.round(k * p / 100 / 4), 0) + g);
  setT('msGF', num(Math.round(k * f / 100 / 9), 0) + g);
  setT('msGC', num(Math.round(k * c / 100 / 4), 0) + g);
  const inR = c >= 45 && c <= 65 && f >= 20 && f <= 35 && p >= 10 && p <= 35;
  setT('msCheck', tr(inR ? 'msIn' : 'msOut'));
}
// Target heart rate
function thrCalc(){
  if(!$('thrAge')) return;
  const age=get('thrAge');
  const max=220-age;
  setT('thrMax', Math.round(max) + ' ' + tr('unitBpm'));
  setT('thrZone', Math.round(max*0.7) + '–' + Math.round(max*0.85) + ' ' + tr('unitBpm'));
}
// One rep max
function ormCalc(){
  if(!$('ormWeight')) return;
  const w=get('ormWeight'), reps=get('ormReps');
  setT('ormMax', Math.round(w*(1+reps/30)) + ' ' + tr('unitKg'));
}
// TDEE
function tdeeCalc(){
  if(!$('tdeeWeight')) return;
  const w=get('tdeeWeight'), h=get('tdeeHeight'), age=get('tdeeAge'), act=get('tdeeActivity')||1.4;
  const female = $('tdeeGender') && $('tdeeGender').value === 'female';
  const bmr = 10*w + 6.25*h - 5*age + (female ? -161 : 5);
  setT('tdeeValue', num(Math.round(bmr*act),0) + ' ' + tr('unitKcal'));
}
// Body surface area (Mosteller)
function bsaCalc(){
  if(!$('bsaHeight')) return;
  const h=get('bsaHeight'), w=get('bsaWeight');
  const bsa=Math.sqrt(h*w/3600);
  setT('bsaValue', num(bsa,2)+' m²');
}

// ---- MATH ----
// Matrix 2x2 determinant
function matCalc(){
  if(!$('matA')) return;
  const a=get('matA'),b=get('matB'),c=get('matC'),d=get('matD');
  const det=a*d-b*c;
  setT('matDet', num(det,2));
  setT('matInv', det===0 ? tr('noSolution') : '[ ' + num(d/det,3) + ', ' + num(-b/det,3) + ' ; ' + num(-c/det,3) + ', ' + num(a/det,3) + ' ]');
}
// Pythagorean
function pythCalc(){
  if(!$('pythA')) return;
  const a=get('pythA'), b=get('pythB');
  const c=Math.sqrt(a*a+b*b);
  setT('pythC', num(c,2));
  setT('pythArea', num((a*b)/2,2));
}
// GCF / LCM
function gclCalc(){
  if(!$('gclA')) return;
  const a=Math.abs(Math.round(get('gclA'))), b=Math.abs(Math.round(get('gclB')));
  if(!(a > 0) || !(b > 0)){ setT('gclGcf','—'); setT('gclLcm','—'); return; }
  const gcd=(x,y)=>y===0?x:gcd(y,x%y);
  const g=gcd(a,b), l=a*b/g;
  setT('gclGcf', g);
  setT('gclLcm', l);
}
// Probability
function probCalc(){
  if(!$('probFav')) return;
  const fav=get('probFav'), total=get('probTotal');
  if(total<=0){ setT('probValue','—'); return; }
  setT('probValue', num(fav/total*100,1)+'%');
}
// Permutation & combination
function permCalc(){
  if(!$('permN')) return;
  const n=Math.round(get('permN')), r=Math.round(get('permR'));
  if(n < 0 || r < 0 || r > n || n > 170){ setT('permResult','—'); setT('permComb','—'); return; }
  let perm = 1; for(let i = n - r + 1; i <= n; i++) perm *= i;
  let comb = 1; for(let i = 1; i <= r; i++) comb = comb * (n - r + i) / i;
  setT('permResult', num(perm,0));
  setT('permComb', num(Math.round(comb),0));
}
// Mean / median / mode / range
function meanCalc(){
  if(!$('meanInput')) return;
  const nums=[...$('meanInput').value.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>parseFloat(m[0]));
  if(!nums.length){ setT('meanMean','—'); return; }
  const mean=nums.reduce((a,b)=>a+b,0)/nums.length;
  const sorted=[...nums].sort((a,b)=>a-b);
  const median=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
  const range=Math.max(...nums)-Math.min(...nums);
  setT('meanMean', num(mean,2));
  setT('meanMedian', num(median,2));
  setT('meanRange', num(range,2));
}

// ---- EVERYDAY ----
// Tip
function tipCalc(){
  if(!$('tipBill')) return;
  const bill=get('tipBill'), pct=get('tipPct'), people=get('tipPeople')||1;
  const tip=bill*pct/100;
  const total=bill+tip;
  setT('tipAmount', money(tip));
  setT('tipTotal', money(total));
  setT('tipPer', money(total/people));
}
// Time card (hourly + overtime)
function tcardCalc(){
  if(!$('tcHours')) return;
  const hrs=get('tcHours'), ot=get('tcOt')||0, rate=get('tcRate');
  const reg=hrs*rate, otpay=ot*rate*1.5;
  setT('tcReg', money(reg));
  setT('tcOtp', money(otpay));
  setT('tcTotal', money(reg+otpay));
}
// Time duration between two times
function tdurCalc(){
  if(!$('tdStart')) return;
  const s=new Date('1970-01-01T'+$('tdStart').value), e=new Date('1970-01-01T'+$('tdEnd').value);
  if(isNaN(s)||isNaN(e)){ setT('tdDur','—'); return; }
  let diff=(e-s)/60000;
  if(diff < 0) diff += 24*60; // crosses midnight
  const h=Math.floor(diff/60), m=Math.round(diff%60);
  setT('tdDur', h + ' ' + tr('unitH') + ' ' + m + ' ' + tr('unitMin'));
}

// ---- SCIENCE ----
// Ohm's law (V=IR)
function ohmCalc(){
  if(!$('ohmV')) return;
  const v=get('ohmV'), i=get('ohmI'), r=get('ohmR');
  const res=[];
  if(v>0 && i>0) res.push('R='+num(v/i,2)+' Ω');
  if(v>0 && r>0) res.push('I='+num(v/r,2)+' A');
  if(i>0 && r>0) res.push('V='+num(i*r,2)+' V');
  setT('ohmRes', res.length?res.join(' · '):'—');
  setT('ohmRes2','');
}
// Speed
function speedCalc(){
  if(!$('spDistance')) return;
  const d=get('spDistance'), t=get('spTime');
  if(t<=0){ setT('spResult','—'); return; }
  setT('spResult', num(d/t,2) + ' ' + tr('unitKmh'));
}
// Distance (speed × time)
function distCalc(){
  if(!$('dSpeed')) return;
  const s=get('dSpeed'), t=get('dTime');
  setT('distResult', num(s*t,2) + ' ' + tr('unitKm'));
}
// Density
function densCalc(){
  if(!$('densMass')) return;
  const m=get('densMass'), v=get('densVol');
  if(v<=0){ setT('densResult','—'); return; }
  setT('densResult', num(m/v,3) + ' kg/m³');
}
// Wind chill (simplified)
function wcCalc(){
  if(!$('wcTemp')) return;
  const t=get('wcTemp'), v=get('wcWind');
  if(t>50){ setT('wcResult','—'); return; }
  if(v<3){ setT('wcResult', Math.round(t)+' °F'); return; }
  const wci=35.74+0.6215*t-35.75*Math.pow(v,0.16)+0.4275*t*Math.pow(v,0.16);
  setT('wcResult', Math.round(wci)+' °F');
}
// Dew point (Magnus approx)
function dewCalc(){
  if(!$('dewTemp')) return;
  const t=get('dewTemp'), h=get('dewHum');
  if(!(h>0 && h<=100)){ setT('dewResult','—'); return; }
  const a=Math.log(h/100)+(17.27*t)/(237.7+t);
  const dp=237.7*a/(17.27-a);
  setT('dewResult', Math.round(dp*1)+' °C');
}

// ---- STATISTICS ----
// Confidence interval
function ciCalc(){
  if(!$('ciMean')) return;
  const mean=get('ciMean'), sd=get('ciSd'), n=get('ciN'), z=get('ciZ')||1.96;
  if(n<=0){ setT('ciLow','—'); return; }
  const margin=z*sd/Math.sqrt(n);
  setT('ciLow', num(mean-margin,2));
  setT('ciHigh', num(mean+margin,2));
}
// Z-score
function zscoreCalc(){
  if(!$('zValue')) return;
  const x=get('zValue'), mean=get('zMean'), sd=get('zSd');
  if(sd<=0){ setT('zResult','—'); return; }
  setT('zResult', num((x-mean)/sd,2));
}

// ===== BATCH 6 END =====
// ===== BATCH 16 (standalone tool pages) =====
/* number + unit with correct plural: tr value "year|years" (en) or "سنة|سنتان|سنوات|سنة" (ar: 1, 2, 3-10, 11+) */
function fmtUnit(n, key){
  const f = String(tr(key)).split('|');
  if(f.length === 4){ if(n === 2) return f[1]; return n + ' ' + (n >= 3 && n <= 10 ? f[2] : n >= 11 ? f[3] : f[0]); }
  if(f.length === 3){ const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]); }  /* ru: 1 / 2-4 / 5+ */
  if(f.length === 2) return n + ' ' + ((n === 1 || (n === 0 && pageLangCode() === 'fr')) ? f[0] : f[1]);
  return n + ' ' + f[0];
}
function fmtYMD(r){ return fmtUnit(r.y, 'eosY') + ' · ' + fmtUnit(r.m, 'eosM') + ' · ' + fmtUnit(r.d, 'eosD'); }
function pctFmt(n, d){ return num(n, d === undefined ? 2 : d) + '%'; }

/* VAT country preset follows the currency (EGP -> Egypt 14%, AED -> UAE 5% ...) until the visitor
   picks a rate or opens a shared link with its own rate. Unknown currencies keep the page default. */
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

/* VAT: add VAT to a net price, or extract it from a VAT-inclusive price */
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

/* Multi-item invoice (17 Dec 2026): quantity x unit price per line, VAT at the rate above, prices before or including VAT */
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
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-vtinv]') : null;
  if(!t || !$('vtLines')) return;
  const list = $('vtLines');
  if(t.dataset.vtinv === 'add'){
    const rows = list.querySelectorAll('.vt-line'); if(rows.length >= 30) return;
    const last = rows[rows.length - 1], k = (parseInt(list.dataset.n || rows.length, 10) || rows.length) + 1;
    list.dataset.n = k;
    const row = last.cloneNode(true);
    row.querySelectorAll('input').forEach(inp => { const c = inp.classList.contains('vtQ') ? 'vtQ' : 'vtP'; inp.id = c + k; inp.value = c === 'vtQ' ? '1' : ''; inp.defaultValue = inp.value; });
    list.appendChild(row); row.querySelector('.vtP').focus();
  } else if(t.dataset.vtinv === 'del'){
    const row = t.closest('.vt-line');
    if(list.querySelectorAll('.vt-line').length > 1) row.remove();
    else row.querySelectorAll('input').forEach(inp => { inp.value = ''; });
  }
  vtInvCalc();
});

/* ===== Zakat calculator (audited Dec 2026) =====
   zkParseNumber  : the one place where typed text becomes a number (Arabic-Indic and Persian digits, Arabic
                    decimal/thousands marks, clear errors for negative, invalid, ambiguous or huge values).
   zakatEngine    : pure function, no DOM. Money is handled in integer minor units (cents) so that a net
                    wealth exactly equal to the nisab counts as reaching it (85 x 120.43 = 10236.55, not ...0001).
   The calculator applies arithmetic only. Which nisab standard and which ruling on worn jewelry to follow are
   scholarly opinions that the visitor chooses; nothing here marks one of them as the only valid view. */
const ZK_MAX = {money: 1e13, grams: 1e7, price: 1e9};
const ZK_KARATS = [24, 22, 21, 18, 14];
const ZK_NUM_KEYS = ['cash', 'goldG', 'gold2G', 'goldPrice', 'jewelG', 'silverG', 'silverPrice', 'invest', 'recv', 'debts'];
function zkParseNumber(raw, opts){
  opts = opts || {};
  let s = String(raw == null ? '' : raw)
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.').replace(/[\u066C\u060C]/g, ',')
    .replace(/[\s\u00A0\u202F\u2009\u200E\u200F\u061C\u066A']/g, '');
  if(s === '') return {ok: true, empty: true, value: 0};
  if(/^[-\u2212\u2012\u2013\u2014]/.test(s)) return {ok: false, code: 'negative'};
  if(s[0] === '+') s = s.slice(1);
  if(!/^[0-9.,]+$/.test(s) || !/[0-9]/.test(s)) return {ok: false, code: 'invalid'};
  const cd = !!opts.commaDecimal;           /* de, fr, es, pt, ru write 1.500,50 */
  let t;
  if(/^\d+$/.test(s)) t = s;
  else if(/^\d+\.$/.test(s)) t = s.slice(0, -1);
  else if(/^\d*\.\d+$/.test(s)) { if(cd && /^\d{1,3}\.\d{3}$/.test(s)) return {ok: false, code: 'ambiguous'}; t = s; }
  else if(/^\d+,\d+$/.test(s)) {
    if(/^\d{1,3},\d{3}$/.test(s)) { if(cd) return {ok: false, code: 'ambiguous'}; t = s.replace(',', ''); }
    else if(/^\d+,\d{1,2}$/.test(s)) t = s.replace(',', '.');
    else return {ok: false, code: 'ambiguous'};
  }
  else if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) t = s.replace(/,/g, '');
  else if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) t = s.replace(/\./g, '').replace(',', '.');
  else return {ok: false, code: /[.,]{2,}|^[.,]|[.,]$/.test(s) ? 'invalid' : 'ambiguous'};
  const v = Number(t);
  if(!isFinite(v)) return {ok: false, code: 'tooLarge'};
  if(opts.max && v > opts.max) return {ok: false, code: 'tooLarge'};
  return {ok: true, empty: false, value: v};
}
function zkCents(x){ return Math.round(+(x * 100).toPrecision(15)); }
/* input: {cash, goldG, karat, gold2G, karat2 (optional second karat), goldPrice, jewelG, jewelRule:'include'|'exclude', silverG, silverPrice, invest, recv, debts,
           nisabStd:'gold'|'gold21'|'silver'|'goldH'|'silverH'}   // goldH/silverH = Hanafi weights 87.48 g / 612.36 g (2 Jan 2027); numbers >= 0, or null/undefined for an empty field.
   Prices are per gram in the visitor's currency (24K gold, silver). All money results are integer cents. */
function zakatEngine(inp){
  inp = inp || {};
  const errors = [], warnings = [], v = {};
  ZK_NUM_KEYS.forEach(k => {
    const x = inp[k];
    if(x == null || x === '') { v[k] = 0; return; }
    if(typeof x !== 'number' || !isFinite(x)) errors.push({field: k, code: 'invalid'});
    else if(x < 0) errors.push({field: k, code: 'negative'});
    else v[k] = x;
  });
  const karat = Number(inp.karat == null ? 24 : inp.karat);
  if(ZK_KARATS.indexOf(karat) < 0) errors.push({field: 'karat', code: 'invalid'});
  const karat2 = Number(inp.karat2 == null ? 18 : inp.karat2);
  if(ZK_KARATS.indexOf(karat2) < 0) errors.push({field: 'karat2', code: 'invalid'});
  const rule = inp.jewelRule === 'exclude' ? 'exclude' : 'include';
  const std = ['gold', 'gold21', 'silver', 'goldH', 'silverH'].indexOf(inp.nisabStd) >= 0 ? inp.nisabStd : 'gold';
  const isSilver = std === 'silver' || std === 'silverH';
  if(!errors.length && v.jewelG > v.goldG) errors.push({field: 'jewelG', code: 'jewelGtGold'});
  const base = {ok: false, status: 'invalid', errors, warnings, karat, jewelRule: rule, nisabStd: std};
  if(errors.length) return base;
  const taxableG = rule === 'exclude' ? v.goldG - v.jewelG : v.goldG;
  const r = Object.assign(base, {ok: true,
    pureGoldG: taxableG * karat / 24 + v.gold2G * karat2 / 24, totalPureGoldG: v.goldG * karat / 24 + v.gold2G * karat2 / 24,
    excludedPureG: rule === 'exclude' ? v.jewelG * karat / 24 : 0,
    goldValueC: null, silverValueC: null, assetsC: null, debtsC: zkCents(v.debts), netC: null, nisabC: null, zakatC: null});
  const needGold = (taxableG > 0 || v.gold2G > 0) && !(v.goldPrice > 0), needSilver = v.silverG > 0 && !(v.silverPrice > 0);
  const nisabPrice = isSilver ? v.silverPrice : v.goldPrice;
  if(needGold) warnings.push({field: 'goldPrice', code: 'needGoldPrice'});
  if(needSilver) warnings.push({field: 'silverPrice', code: 'needSilverPrice'});
  if(!(nisabPrice > 0) && !(isSilver ? needSilver : needGold))
    warnings.push({field: isSilver ? 'silverPrice' : 'goldPrice', code: isSilver ? 'needNisabSilver' : 'needNisabGold'});
  if(!needGold) r.goldValueC = zkCents(r.pureGoldG * v.goldPrice);
  if(!needSilver) r.silverValueC = zkCents(v.silverG * v.silverPrice);
  if(nisabPrice > 0) r.nisabC = zkCents(std === 'silver' ? 595 * nisabPrice : std === 'silverH' ? 612.36 * nisabPrice : std === 'gold21' ? 85 * 21 * nisabPrice / 24 : std === 'goldH' ? 87.48 * nisabPrice : 85 * nisabPrice);
  if(r.goldValueC !== null && r.silverValueC !== null){
    r.assetsC = zkCents(v.cash) + r.goldValueC + r.silverValueC + zkCents(v.invest) + zkCents(v.recv);
    r.netC = r.assetsC - r.debtsC;
    if(r.netC < 0) warnings.push({field: 'debts', code: 'netNegative'});
  }
  const big = [r.goldValueC, r.silverValueC, r.assetsC, r.netC, r.nisabC, r.debtsC].some(c => c !== null && Math.abs(c) > Number.MAX_SAFE_INTEGER);
  if(big){ errors.push({field: null, code: 'tooLarge'}); return Object.assign(r, {ok: false, status: 'invalid'}); }
  if(r.netC === null || r.nisabC === null){ r.status = 'needPrice'; return r; }
  const due = r.netC > 0 && r.netC >= r.nisabC;
  r.status = due ? 'due' : 'below';
  r.zakatC = due ? Math.round(r.netC / 40) : 0;           /* 2.5% = 1/40, rounded half-up to the cent */
  return r;
}

/* ---- messages: <span data-tr="zk_KEY"> on the page wins, then this table, then English ---- */
const ZK_MSG = {
  ar: {e_negative: 'لا يمكن أن تكون القيمة سالبة.', e_invalid: 'اكتب رقمًا فقط، مثل 1500 أو 1500.50.',
    e_ambiguous: 'صيغة الرقم غير واضحة. اكتبه بدون فواصل الآلاف واستخدم النقطة للكسور، مثل 1500.5.',
    e_tooLarge: 'الرقم كبير جدًا، تأكد منه.', e_jewelGtGold: 'وزن ذهب الزينة أكبر من إجمالي الذهب. ذهب الزينة جزء من الذهب الذي تملكه، فصحّح أحد الرقمين.',
    w_needGoldPrice: 'أدخل سعر جرام الذهب عيار 24، لأنك أدخلت وزن ذهب. لن نحسب الذهب بصفر.',
    w_needSilverPrice: 'أدخل سعر جرام الفضة، لأنك أدخلت وزن فضة. لن نحسب الفضة بصفر.',
    w_needNisabGold: 'أدخل سعر جرام الذهب عيار 24 لحساب النصاب.', w_needNisabSilver: 'أدخل سعر جرام الفضة لحساب نصاب الفضة.',
    w_netNegative: 'الديون أكبر من أموالك الزكوية، فالصافي سالب ولا زكاة بهذه الأرقام.',
    w_liveCur: 'هذا السعر جُلب بعملة {c}. تغيير العملة لا يحوّل الأرقام؛ اضغط زر سعر اليوم مجددًا أو اكتب السعر بالعملة الحالية.',
    st_invalid: 'صحّح الخانات المشار إليها أولًا', st_needPrice: 'أدخل الأسعار الناقصة لإكمال الحساب',
    liveLoad: 'جارٍ جلب الأسعار…',
    liveOk: 'تم الجلب {now}. السعر العالمي: أونصة الذهب {au} دولار، وأونصة الفضة {ag} دولار (gold-api.com، آخر تحديث من المصدر: {d}).',
    liveFx: 'سعر الصرف: 1 دولار = {r} {c} (ExchangeRate-API، آخر تحديث: {fd}).',
    liveRes: 'جرام الذهب عيار 24 ≈ {g}، وجرام الفضة ≈ {s}. سعر عالمي تقريبي بدون مصنعية، وقد يختلف سعر الصاغة عندك.',
    liveStale: 'تنبيه: بيانات المصدر قديمة نسبيًا، فتحقق من السعر قبل الاعتماد عليه.', liveNoTime: 'غير متاح',
    liveConfirm: 'في الخانات سعر كتبته أنت. هل تريد استبداله بالسعر المجلوب؟\nجرام الذهب عيار 24 ≈ {g}\nجرام الفضة ≈ {s}',
    liveKept: 'أبقينا أسعارك المكتوبة كما هي، ولم نغيّر شيئًا.',
    liveEdited: 'عدّلت السعر يدويًا، والحساب الآن يستخدم السعر المكتوب في الخانة وليس السعر المجلوب.',
    liveErr_timeout: 'انتهت مهلة الاتصال (10 ثوانٍ) قبل وصول الأسعار.', liveErr_net: 'تعذر الاتصال بمصدر الأسعار. تحقق من الإنترنت.',
    liveErr_offline: 'أنت غير متصل بالإنترنت الآن.', liveErr_http: 'مصدر الأسعار لا يستجيب الآن.',
    liveErr_data: 'وصلت بيانات غير صالحة من مصدر الأسعار، فلم نستخدمها.', liveErr_cur: 'لا يتوفر سعر صرف لعملتك الحالية.',
    liveErr_curChanged: 'تغيّرت العملة أثناء الجلب، فلم نستخدم الأسعار. اضغط الزر مرة أخرى.',
    liveManual: 'لم نغيّر أسعارك؛ يمكنك كتابة سعر اليوم بنفسك.'},
  en: {e_negative: 'The value cannot be negative.', e_invalid: 'Enter a number only, e.g. 1500 or 1500.50.',
    e_ambiguous: 'This number format is ambiguous. Type it without thousands separators and use a dot for decimals, e.g. 1500.5.',
    e_tooLarge: 'This number is too large. Please check it.', e_jewelGtGold: 'Worn jewelry is larger than your total gold. Jewelry is part of the gold you own, so correct one of the two numbers.',
    w_needGoldPrice: 'Enter the price of one gram of 24K gold, because you entered a gold weight. Gold is not counted as zero.',
    w_needSilverPrice: 'Enter the price of one gram of silver, because you entered a silver weight. Silver is not counted as zero.',
    w_needNisabGold: 'Enter the price of one gram of 24K gold to work out the nisab.', w_needNisabSilver: 'Enter the price of one gram of silver to work out the silver nisab.',
    w_netNegative: 'Your debts are larger than your zakatable wealth, so the net is negative and no zakat is due on these figures.',
    w_liveCur: 'This price was fetched in {c}. Changing the currency does not convert numbers; tap the live price button again or type the price in the current currency.',
    st_invalid: 'Correct the highlighted fields first', st_needPrice: 'Enter the missing prices to finish the calculation',
    liveLoad: 'Fetching prices…',
    liveOk: 'Fetched {now}. World price: gold {au} USD/oz, silver {ag} USD/oz (gold-api.com, source last updated: {d}).',
    liveFx: 'Exchange rate: 1 USD = {r} {c} (ExchangeRate-API, last updated: {fd}).',
    liveRes: '24K gold ≈ {g} per gram, silver ≈ {s} per gram. Approximate world price without making charges; your local jeweler may differ.',
    liveStale: 'Note: the source data is not recent. Check the price before relying on it.', liveNoTime: 'not provided',
    liveConfirm: 'The price fields contain prices you typed. Replace them with the fetched prices?\n24K gold ≈ {g} per gram\nSilver ≈ {s} per gram',
    liveKept: 'Your typed prices were kept; nothing was changed.',
    liveEdited: 'You edited the price by hand. The calculation now uses the price in the field, not the fetched price.',
    liveErr_timeout: 'The connection timed out (10 seconds) before the prices arrived.', liveErr_net: 'Could not reach the price source. Check your internet connection.',
    liveErr_offline: 'You are offline right now.', liveErr_http: 'The price source is not responding right now.',
    liveErr_data: 'The price source sent invalid data, so it was not used.', liveErr_cur: 'No exchange rate is available for your current currency.',
    liveErr_curChanged: 'The currency changed while fetching, so the prices were not used. Tap the button again.',
    liveManual: 'Your prices were not changed; you can type today\'s price yourself.'},
  de: {e_negative: 'Der Wert darf nicht negativ sein.', e_invalid: 'Bitte nur eine Zahl eingeben, z. B. 1500 oder 1500,50.',
    e_ambiguous: 'Das Zahlenformat ist mehrdeutig. Bitte ohne Tausendertrennzeichen eingeben, z. B. 1500,5.',
    e_tooLarge: 'Die Zahl ist zu groß. Bitte prüfen.', e_jewelGtGold: 'Getragener Schmuck ist größer als Ihr gesamtes Gold. Schmuck ist Teil Ihres Goldes – bitte eine der beiden Zahlen korrigieren.',
    w_needGoldPrice: 'Geben Sie den Preis für 1 g 24-Karat-Gold ein, da Sie ein Goldgewicht eingegeben haben. Gold wird nicht mit null gerechnet.',
    w_needSilverPrice: 'Geben Sie den Preis für 1 g Silber ein, da Sie ein Silbergewicht eingegeben haben. Silber wird nicht mit null gerechnet.',
    w_needNisabGold: 'Geben Sie den Preis für 1 g 24-Karat-Gold ein, um den Nisab zu berechnen.', w_needNisabSilver: 'Geben Sie den Preis für 1 g Silber ein, um den Silber-Nisab zu berechnen.',
    w_netNegative: 'Ihre Schulden sind höher als Ihr zakatpflichtiges Vermögen; der Saldo ist negativ, mit diesen Zahlen ist keine Zakat fällig.',
    w_liveCur: 'Dieser Preis wurde in {c} abgerufen. Ein Währungswechsel rechnet nicht um; rufen Sie den Tagespreis erneut ab oder geben Sie den Preis in der aktuellen Währung ein.',
    st_invalid: 'Bitte zuerst die markierten Felder korrigieren', st_needPrice: 'Fehlende Preise eingeben, um die Berechnung abzuschließen',
    liveLoad: 'Preise werden abgerufen…',
    liveOk: 'Abgerufen {now}. Weltmarktpreis: Gold {au} USD/oz, Silber {ag} USD/oz (gold-api.com, Stand der Quelle: {d}).',
    liveFx: 'Wechselkurs: 1 USD = {r} {c} (ExchangeRate-API, Stand: {fd}).',
    liveRes: '24-Karat-Gold ≈ {g} pro Gramm, Silber ≈ {s} pro Gramm. Ungefährer Weltmarktpreis ohne Verarbeitung; Ihr Händler kann abweichen.',
    liveStale: 'Hinweis: Die Quelldaten sind nicht aktuell. Bitte den Preis prüfen.', liveNoTime: 'nicht angegeben',
    liveConfirm: 'In den Preisfeldern stehen von Ihnen eingegebene Preise. Durch die abgerufenen Preise ersetzen?\n24-Karat-Gold ≈ {g} pro Gramm\nSilber ≈ {s} pro Gramm',
    liveKept: 'Ihre eingegebenen Preise wurden beibehalten; nichts wurde geändert.',
    liveEdited: 'Sie haben den Preis von Hand geändert. Die Berechnung nutzt jetzt den Preis im Feld, nicht den abgerufenen.',
    liveErr_timeout: 'Zeitüberschreitung (10 Sekunden), bevor die Preise ankamen.', liveErr_net: 'Die Preisquelle ist nicht erreichbar. Bitte Internetverbindung prüfen.',
    liveErr_offline: 'Sie sind gerade offline.', liveErr_http: 'Die Preisquelle antwortet gerade nicht.',
    liveErr_data: 'Die Preisquelle hat ungültige Daten geliefert; sie wurden nicht verwendet.', liveErr_cur: 'Für Ihre aktuelle Währung ist kein Wechselkurs verfügbar.',
    liveErr_curChanged: 'Die Währung wurde während des Abrufs geändert; die Preise wurden nicht verwendet. Bitte erneut tippen.',
    liveManual: 'Ihre Preise wurden nicht geändert; Sie können den Tagespreis selbst eingeben.'},
  fr: {e_negative: 'La valeur ne peut pas être négative.', e_invalid: 'Saisissez uniquement un nombre, p. ex. 1500 ou 1500,50.',
    e_ambiguous: 'Format de nombre ambigu. Saisissez-le sans séparateur de milliers, p. ex. 1500,5.',
    e_tooLarge: 'Nombre trop grand. Vérifiez-le.', e_jewelGtGold: 'Les bijoux portés dépassent votre or total. Les bijoux font partie de votre or : corrigez l’un des deux nombres.',
    w_needGoldPrice: 'Saisissez le prix d’un gramme d’or 24 carats, car vous avez saisi un poids d’or. L’or n’est pas compté à zéro.',
    w_needSilverPrice: 'Saisissez le prix d’un gramme d’argent, car vous avez saisi un poids d’argent. L’argent n’est pas compté à zéro.',
    w_needNisabGold: 'Saisissez le prix d’un gramme d’or 24 carats pour calculer le nisab.', w_needNisabSilver: 'Saisissez le prix d’un gramme d’argent pour calculer le nisab argent.',
    w_netNegative: 'Vos dettes dépassent vos biens soumis à la zakat : le net est négatif, aucune zakat n’est due avec ces chiffres.',
    w_liveCur: 'Ce prix a été obtenu en {c}. Changer de devise ne convertit pas les nombres ; relancez le prix du jour ou saisissez le prix dans la devise actuelle.',
    st_invalid: 'Corrigez d’abord les champs signalés', st_needPrice: 'Saisissez les prix manquants pour terminer le calcul',
    liveLoad: 'Récupération des prix…',
    liveOk: 'Obtenu {now}. Prix mondial : or {au} USD/oz, argent {ag} USD/oz (gold-api.com, mise à jour de la source : {d}).',
    liveFx: 'Taux de change : 1 USD = {r} {c} (ExchangeRate-API, mise à jour : {fd}).',
    liveRes: 'Or 24 carats ≈ {g} le gramme, argent ≈ {s} le gramme. Prix mondial approximatif sans façon ; votre bijoutier peut différer.',
    liveStale: 'Attention : les données de la source ne sont pas récentes. Vérifiez le prix.', liveNoTime: 'non fourni',
    liveConfirm: 'Les champs contiennent des prix que vous avez saisis. Les remplacer par les prix obtenus ?\nOr 24 carats ≈ {g} le gramme\nArgent ≈ {s} le gramme',
    liveKept: 'Vos prix saisis ont été conservés ; rien n’a changé.',
    liveEdited: 'Vous avez modifié le prix à la main. Le calcul utilise maintenant le prix du champ, pas le prix obtenu.',
    liveErr_timeout: 'Délai dépassé (10 secondes) avant l’arrivée des prix.', liveErr_net: 'Impossible de joindre la source des prix. Vérifiez votre connexion.',
    liveErr_offline: 'Vous êtes hors ligne.', liveErr_http: 'La source des prix ne répond pas pour le moment.',
    liveErr_data: 'La source a envoyé des données invalides ; elles n’ont pas été utilisées.', liveErr_cur: 'Aucun taux de change disponible pour votre devise actuelle.',
    liveErr_curChanged: 'La devise a changé pendant la récupération ; les prix n’ont pas été utilisés. Réessayez.',
    liveManual: 'Vos prix n’ont pas été modifiés ; vous pouvez saisir le prix du jour vous-même.'},
  es: {e_negative: 'El valor no puede ser negativo.', e_invalid: 'Escribe solo un número, p. ej. 1500 o 1500,50.',
    e_ambiguous: 'El formato del número es ambiguo. Escríbelo sin separador de miles, p. ej. 1500,5.',
    e_tooLarge: 'El número es demasiado grande. Revísalo.', e_jewelGtGold: 'Las joyas de uso superan tu oro total. Las joyas forman parte de tu oro: corrige uno de los dos números.',
    w_needGoldPrice: 'Introduce el precio de un gramo de oro de 24 quilates, porque escribiste un peso de oro. El oro no se cuenta como cero.',
    w_needSilverPrice: 'Introduce el precio de un gramo de plata, porque escribiste un peso de plata. La plata no se cuenta como cero.',
    w_needNisabGold: 'Introduce el precio de un gramo de oro de 24 quilates para calcular el nisab.', w_needNisabSilver: 'Introduce el precio de un gramo de plata para calcular el nisab de plata.',
    w_netNegative: 'Tus deudas superan tu patrimonio sujeto a zakat: el neto es negativo y no se debe zakat con estas cifras.',
    w_liveCur: 'Este precio se obtuvo en {c}. Cambiar la moneda no convierte los números; vuelve a pedir el precio de hoy o escríbelo en la moneda actual.',
    st_invalid: 'Corrige primero los campos señalados', st_needPrice: 'Introduce los precios que faltan para terminar el cálculo',
    liveLoad: 'Obteniendo precios…',
    liveOk: 'Obtenido {now}. Precio mundial: oro {au} USD/oz, plata {ag} USD/oz (gold-api.com, actualización de la fuente: {d}).',
    liveFx: 'Tipo de cambio: 1 USD = {r} {c} (ExchangeRate-API, actualización: {fd}).',
    liveRes: 'Oro de 24 quilates ≈ {g} por gramo, plata ≈ {s} por gramo. Precio mundial aproximado sin hechura; tu joyero puede variar.',
    liveStale: 'Aviso: los datos de la fuente no son recientes. Comprueba el precio.', liveNoTime: 'no disponible',
    liveConfirm: 'Los campos tienen precios que escribiste tú. ¿Reemplazarlos por los precios obtenidos?\nOro de 24 quilates ≈ {g} por gramo\nPlata ≈ {s} por gramo',
    liveKept: 'Se mantuvieron tus precios; no se cambió nada.',
    liveEdited: 'Editaste el precio a mano. El cálculo usa ahora el precio del campo, no el obtenido.',
    liveErr_timeout: 'Se agotó el tiempo (10 segundos) antes de recibir los precios.', liveErr_net: 'No se pudo conectar con la fuente de precios. Revisa tu conexión.',
    liveErr_offline: 'Estás sin conexión.', liveErr_http: 'La fuente de precios no responde ahora.',
    liveErr_data: 'La fuente envió datos no válidos, así que no se usaron.', liveErr_cur: 'No hay tipo de cambio para tu moneda actual.',
    liveErr_curChanged: 'La moneda cambió durante la consulta; no se usaron los precios. Pulsa de nuevo.',
    liveManual: 'Tus precios no cambiaron; puedes escribir el precio de hoy tú mismo.'},
  pt: {e_negative: 'O valor não pode ser negativo.', e_invalid: 'Digite apenas um número, ex.: 1500 ou 1500,50.',
    e_ambiguous: 'O formato do número é ambíguo. Digite sem separador de milhar, ex.: 1500,5.',
    e_tooLarge: 'Número grande demais. Verifique.', e_jewelGtGold: 'As joias de uso superam o seu ouro total. As joias fazem parte do seu ouro: corrija um dos dois números.',
    w_needGoldPrice: 'Informe o preço de um grama de ouro 24 quilates, pois você informou um peso de ouro. O ouro não é contado como zero.',
    w_needSilverPrice: 'Informe o preço de um grama de prata, pois você informou um peso de prata. A prata não é contada como zero.',
    w_needNisabGold: 'Informe o preço de um grama de ouro 24 quilates para calcular o nisab.', w_needNisabSilver: 'Informe o preço de um grama de prata para calcular o nisab de prata.',
    w_netNegative: 'Suas dívidas superam seu patrimônio sujeito a zakat: o líquido é negativo e não há zakat com esses números.',
    w_liveCur: 'Este preço foi obtido em {c}. Mudar a moeda não converte os números; busque o preço de hoje de novo ou digite o preço na moeda atual.',
    st_invalid: 'Corrija primeiro os campos indicados', st_needPrice: 'Informe os preços que faltam para concluir o cálculo',
    liveLoad: 'Buscando preços…',
    liveOk: 'Obtido {now}. Preço mundial: ouro {au} USD/oz, prata {ag} USD/oz (gold-api.com, atualização da fonte: {d}).',
    liveFx: 'Câmbio: 1 USD = {r} {c} (ExchangeRate-API, atualização: {fd}).',
    liveRes: 'Ouro 24 quilates ≈ {g} por grama, prata ≈ {s} por grama. Preço mundial aproximado sem feitio; seu joalheiro pode variar.',
    liveStale: 'Aviso: os dados da fonte não são recentes. Confira o preço.', liveNoTime: 'não informado',
    liveConfirm: 'Os campos têm preços digitados por você. Substituir pelos preços obtidos?\nOuro 24 quilates ≈ {g} por grama\nPrata ≈ {s} por grama',
    liveKept: 'Seus preços digitados foram mantidos; nada mudou.',
    liveEdited: 'Você editou o preço manualmente. O cálculo agora usa o preço do campo, não o obtido.',
    liveErr_timeout: 'Tempo esgotado (10 segundos) antes de os preços chegarem.', liveErr_net: 'Não foi possível acessar a fonte de preços. Verifique a internet.',
    liveErr_offline: 'Você está offline.', liveErr_http: 'A fonte de preços não está respondendo agora.',
    liveErr_data: 'A fonte enviou dados inválidos, que não foram usados.', liveErr_cur: 'Não há câmbio disponível para sua moeda atual.',
    liveErr_curChanged: 'A moeda mudou durante a busca; os preços não foram usados. Toque de novo.',
    liveManual: 'Seus preços não foram alterados; você pode digitar o preço de hoje.'},
  ru: {e_negative: 'Значение не может быть отрицательным.', e_invalid: 'Введите только число, например 1500 или 1500,50.',
    e_ambiguous: 'Формат числа неоднозначен. Введите без разделителей тысяч, например 1500,5.',
    e_tooLarge: 'Слишком большое число. Проверьте его.', e_jewelGtGold: 'Носимые украшения больше всего вашего золота. Украшения — часть вашего золота; исправьте одно из чисел.',
    w_needGoldPrice: 'Введите цену 1 г золота 999 пробы (24 карата), так как вы указали вес золота. Золото не считается нулём.',
    w_needSilverPrice: 'Введите цену 1 г серебра, так как вы указали вес серебра. Серебро не считается нулём.',
    w_needNisabGold: 'Введите цену 1 г золота 24 карата, чтобы рассчитать нисаб.', w_needNisabSilver: 'Введите цену 1 г серебра, чтобы рассчитать нисаб по серебру.',
    w_netNegative: 'Ваши долги больше облагаемого имущества: итог отрицательный, по этим цифрам закят не нужен.',
    w_liveCur: 'Эта цена получена в {c}. Смена валюты не пересчитывает числа; запросите цену заново или введите цену в текущей валюте.',
    st_invalid: 'Сначала исправьте отмеченные поля', st_needPrice: 'Введите недостающие цены, чтобы завершить расчёт',
    liveLoad: 'Получаем цены…',
    liveOk: 'Получено {now}. Мировая цена: золото {au} USD/унц., серебро {ag} USD/унц. (gold-api.com, обновление источника: {d}).',
    liveFx: 'Курс: 1 USD = {r} {c} (ExchangeRate-API, обновление: {fd}).',
    liveRes: 'Золото 24 карата ≈ {g} за грамм, серебро ≈ {s} за грамм. Примерная мировая цена без работы ювелира; у продавца может отличаться.',
    liveStale: 'Внимание: данные источника устарели. Проверьте цену.', liveNoTime: 'не указано',
    liveConfirm: 'В полях указаны ваши цены. Заменить их полученными?\nЗолото 24 карата ≈ {g} за грамм\nСеребро ≈ {s} за грамм',
    liveKept: 'Ваши цены сохранены, ничего не изменено.',
    liveEdited: 'Вы изменили цену вручную. Расчёт использует цену из поля, а не полученную.',
    liveErr_timeout: 'Время ожидания (10 секунд) истекло до получения цен.', liveErr_net: 'Не удалось связаться с источником цен. Проверьте интернет.',
    liveErr_offline: 'Нет подключения к интернету.', liveErr_http: 'Источник цен сейчас не отвечает.',
    liveErr_data: 'Источник прислал некорректные данные, они не использованы.', liveErr_cur: 'Для текущей валюты нет курса.',
    liveErr_curChanged: 'Валюта изменилась во время запроса, цены не использованы. Нажмите ещё раз.',
    liveManual: 'Ваши цены не изменены; можно ввести цену самостоятельно.'},
  zh: {e_negative: '数值不能为负数。', e_invalid: '请只输入数字，例如 1500 或 1500.50。',
    e_ambiguous: '数字格式不明确。请不要使用千位分隔符，小数用点号，例如 1500.5。',
    e_tooLarge: '数字过大，请检查。', e_jewelGtGold: '佩戴首饰的重量大于黄金总量。首饰属于您拥有的黄金，请更正其中一个数字。',
    w_needGoldPrice: '您填写了黄金重量，请输入每克 24K 金的价格。黄金不会按零计算。',
    w_needSilverPrice: '您填写了白银重量，请输入每克白银的价格。白银不会按零计算。',
    w_needNisabGold: '请输入每克 24K 金的价格以计算起征点（Nisab）。', w_needNisabSilver: '请输入每克白银的价格以计算白银起征点。',
    w_netNegative: '您的债务大于应缴天课的财产，净额为负，按这些数字无需缴纳天课。',
    w_liveCur: '该价格是以 {c} 获取的。切换货币不会换算数字；请重新获取今日价格，或按当前货币输入价格。',
    st_invalid: '请先更正标出的字段', st_needPrice: '请输入缺少的价格以完成计算',
    liveLoad: '正在获取价格…',
    liveOk: '获取时间 {now}。国际价格：黄金 {au} 美元/盎司，白银 {ag} 美元/盎司（gold-api.com，来源更新时间：{d}）。',
    liveFx: '汇率：1 美元 = {r} {c}（ExchangeRate-API，更新时间：{fd}）。',
    liveRes: '24K 金约 {g}/克，白银约 {s}/克。不含加工费的国际参考价，当地金店价格可能不同。',
    liveStale: '提示：来源数据不是最新的，请先核对价格。', liveNoTime: '未提供',
    liveConfirm: '价格栏中是您自己输入的价格。要用获取的价格替换吗？\n24K 金约 {g}/克\n白银约 {s}/克',
    liveKept: '已保留您输入的价格，未做任何更改。',
    liveEdited: '您手动修改了价格，现在按输入框中的价格计算，而不是获取的价格。',
    liveErr_timeout: '连接超时（10 秒），未收到价格。', liveErr_net: '无法连接价格来源，请检查网络。',
    liveErr_offline: '您当前处于离线状态。', liveErr_http: '价格来源暂时没有响应。',
    liveErr_data: '价格来源返回了无效数据，未予使用。', liveErr_cur: '当前货币没有可用汇率。',
    liveErr_curChanged: '获取期间货币已更改，未使用该价格。请再点一次。',
    liveManual: '您的价格未被更改，您可以自行输入今日价格。'}
};
function zkLang(){ return ((document.documentElement && document.documentElement.lang) || 'en').slice(0, 2); }
function zkMsg(key, vars){
  const el = typeof document !== 'undefined' && document.querySelector ? document.querySelector('[data-tr="zk_' + key + '"]') : null;
  const L = ZK_MSG[zkLang()] || ZK_MSG.en;
  let s = el ? el.textContent : (L[key] || ZK_MSG.en[key] || key);
  if(vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}

/* ---- DOM binding ---- */
const ZK_FIELDS = {cash: ['zkCash', 'money'], goldG: ['zkGoldG', 'grams'], gold2G: ['zkGold2G', 'grams'], goldPrice: ['zkGoldPrice', 'price'], jewelG: ['zkJewelG', 'grams'],
  silverG: ['zkSilverG', 'grams'], silverPrice: ['zkSilverPrice', 'price'], invest: ['zkInvest', 'money'], recv: ['zkRecv', 'money'], debts: ['zkDebts', 'money']};
function zkCur(){ return (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD'; }
function zakatRead(){
  const commaDecimal = /^(de|fr|es|pt|ru)$/.test(zkLang());
  const inp = {}, parseErrors = [];
  Object.keys(ZK_FIELDS).forEach(k => {
    const el = $(ZK_FIELDS[k][0]); if(!el){ inp[k] = null; return; }
    const r = zkParseNumber(el.value, {max: ZK_MAX[ZK_FIELDS[k][1]], commaDecimal});
    if(!r.ok){ parseErrors.push({field: k, code: r.code}); inp[k] = null; } else inp[k] = r.empty ? null : r.value;
  });
  inp.karat = parseFloat($('zkGoldK') ? $('zkGoldK').value : 24);
  inp.karat2 = parseFloat($('zkGold2K') ? $('zkGold2K').value : 18);
  inp.jewelRule = $('zkJewelRule') ? $('zkJewelRule').value : 'include';
  inp.nisabStd = $('zkNisab') ? $('zkNisab').value : 'gold';
  return {inp, parseErrors};
}
function zkFieldMsg(id, text, level){
  const el = $(id); if(!el) return;
  const mid = id + 'Msg';
  let m = $(mid);
  if(!text){
    if(m){ m.textContent = ''; m.hidden = true; }
    el.removeAttribute('aria-invalid'); el.style.borderColor = '';
    return;
  }
  if(!m){
    m = document.createElement('small'); m.id = mid; m.className = 'zk-msg';
    m.style.cssText = 'display:block;margin-top:5px;font-size:12.5px;line-height:1.5;font-weight:600';
    el.insertAdjacentElement('afterend', m);
    const d = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if(d.indexOf(mid) < 0){ d.push(mid); el.setAttribute('aria-describedby', d.join(' ')); }
  }
  m.hidden = false; m.textContent = text;
  m.style.color = level === 'error' ? '#b42318' : '#8a5a00';
  if(level === 'error'){ el.setAttribute('aria-invalid', 'true'); el.style.borderColor = '#d92d20'; }
  else { el.removeAttribute('aria-invalid'); el.style.borderColor = '#d6a100'; }
}
function zakatCalc(){
  if(!$('zkCash')) return;
  if($('zkNisab') && !$('zkNisab').dataset.auto){ $('zkNisab').dataset.auto = '1'; zakatNisabPreset(); }
  const {inp, parseErrors} = zakatRead();
  const res = parseErrors.length ? {ok: false, status: 'invalid', errors: parseErrors, warnings: []} : zakatEngine(inp);
  window.zakatLastResult = res;
  const msgs = {};
  const put = (k, text, level) => { const id = ZK_FIELDS[k] ? ZK_FIELDS[k][0] : null; if(id && !msgs[id]) msgs[id] = [text, level]; };
  res.errors.forEach(e => put(e.field, zkMsg('e_' + e.code), 'error'));
  res.warnings.forEach(w => put(w.field, zkMsg('w_' + w.code), 'warn'));
  const cur = zkCur();
  ['zkGoldPrice', 'zkSilverPrice'].forEach(id => {
    const el = $(id);
    if(el && el.dataset.liveCur && el.dataset.liveCur !== cur && el.value === el.dataset.liveVal && !msgs[id]) msgs[id] = [zkMsg('w_liveCur', {c: el.dataset.liveCur}), 'warn'];
  });
  Object.keys(ZK_FIELDS).forEach(k => { const id = ZK_FIELDS[k][0]; zkFieldMsg(id, msgs[id] ? msgs[id][0] : '', msgs[id] ? msgs[id][1] : ''); });
  const C = c => c === null || c === undefined ? '—' : money(c / 100);
  if(!res.ok){
    ['zkPure', 'zkGoldVal', 'zkJewelOut', 'zkSilverVal', 'zkTotal', 'zkNisabVal', 'zkDue'].forEach(id => setT(id, '—'));
    setT('zkStatus', res.errors.some(e => !e.field) ? zkMsg('e_tooLarge') : zkMsg('st_invalid')); return;
  }
  setT('zkPure', num(res.pureGoldG, 2) + ' ' + tr('zkGram'));
  setT('zkJewelOut', res.jewelRule === 'exclude' && res.excludedPureG > 0 ? num(res.excludedPureG, 2) + ' ' + tr('zkGram') : '—');
  setT('zkGoldVal', C(res.goldValueC)); setT('zkSilverVal', C(res.silverValueC));
  setT('zkTotal', C(res.netC)); setT('zkNisabVal', C(res.nisabC));
  if(res.status === 'needPrice'){ setT('zkStatus', zkMsg('st_needPrice')); setT('zkDue', '—'); return; }
  setT('zkStatus', res.status === 'due' ? tr('zkYes') : tr('zkNo'));
  setT('zkDue', C(res.zakatC));
}
/* Egyptian visitors (EGP) start on Dar al-Ifta's 21K nisab unless they chose a standard or opened a shared link */
function zakatNisabPreset(){
  const sel = $('zkNisab'); if(!sel || sel.dataset.user) return;
  if(/[#&\/]zkNisab=/.test(location.hash)){ sel.dataset.user = '1'; return; }
  const want = zkCur() === 'EGP' ? 'gold21' : 'gold';
  if(sel.value !== want && (sel.value === 'gold' || sel.value === 'gold21')) sel.value = want;
}
document.addEventListener('change', e => {
  const t = e.target; if(!t || !t.id || !$('zkNisab')) return;
  if(t.id === 'zkNisab' && e.isTrusted) $('zkNisab').dataset.user = '1';
  if(t.id === 'curSel'){ zakatNisabPreset(); zakatCalc(); }
});
/* A fetched price that the visitor then edits is no longer "live": say so instead of keeping the live note. */
document.addEventListener('input', e => {
  const t = e.target; if(!t || (t.id !== 'zkGoldPrice' && t.id !== 'zkSilverPrice') || !t.dataset.liveVal) return;
  if(t.value !== t.dataset.liveVal){
    ['zkGoldPrice', 'zkSilverPrice'].forEach(id => { const el = $(id); if(el){ delete el.dataset.liveVal; delete el.dataset.liveCur; } });
    const note = $('zkLiveNote'); if(note) note.textContent = zkMsg('liveEdited');
  }
});
/* Optional live price, fetched only when the visitor taps the button: spot price in USD per troy ounce
   (gold-api.com) converted with the daily USD exchange rate (open.er-api.com). No API keys are used. */
const TROY_OZ_G = 31.1034768;
const ZK_LIVE_TIMEOUT_MS = 10000;
function zkErr(code){ const e = new Error(code); e.zk = code; return e; }
function zkDate(d){
  if(!d || isNaN(d.getTime())) return zkMsg('liveNoTime');
  try { return d.toLocaleString(zkLang() === 'ar' ? 'ar-u-nu-latn' : curLocale(), {dateStyle: 'medium', timeStyle: 'short'}); }
  catch(_) { return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; }
}
/* Validates the three API responses; throws zkErr('data'|'cur') on anything unusable. Pure, so it can be unit-tested. */
function zkLiveParse(au, ag, fx, cur, now){
  const auP = Number(au && au.price), agP = Number(ag && ag.price);
  if(!(auP >= 100 && auP <= 100000) || !(agP >= 1 && agP <= 5000)) throw zkErr('data');
  let rate = 1, fxTime = null;
  if(cur !== 'USD'){
    if(!fx || typeof fx !== 'object' || !fx.rates || typeof fx.rates !== 'object' || (fx.result && fx.result !== 'success')) throw zkErr('data');
    if(!(cur in fx.rates)) throw zkErr('cur');
    rate = Number(fx.rates[cur]);
    if(!(rate > 0) || !isFinite(rate)) throw zkErr('data');
    fxTime = fx.time_last_update_unix ? new Date(fx.time_last_update_unix * 1000) : null;
    if(fxTime && isNaN(fxTime.getTime())) fxTime = null;
  }
  let auTime = au.updatedAt ? new Date(au.updatedAt) : null;
  if(auTime && isNaN(auTime.getTime())) auTime = null;
  const t = now || Date.now();
  const stale = !auTime || t - auTime.getTime() > 24 * 3600e3 || (cur !== 'USD' && (!fxTime || t - fxTime.getTime() > 48 * 3600e3));
  return {auP, agP, rate, auTime, fxTime, stale, gold: (auP / TROY_OZ_G * rate).toFixed(2), silver: (agP / TROY_OZ_G * rate).toFixed(2)};
}
async function zakatLivePrice(){
  const btn = $('zkLive'), note = $('zkLiveNote'), gp = $('zkGoldPrice'), sp = $('zkSilverPrice');
  if(!btn || !note || !gp || !sp || btn.disabled || fxEmbedded()) return;
  const cur = zkCur();
  btn.disabled = true; btn.setAttribute('aria-busy', 'true'); note.textContent = zkMsg('liveLoad');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; if(ctrl) ctrl.abort(); }, ZK_LIVE_TIMEOUT_MS);
  let raceTimer = null;          /* backup for browsers without AbortController; cleared in finally */
  const timeout = new Promise((_, rej) => { raceTimer = setTimeout(() => rej(zkErr('timeout')), ZK_LIVE_TIMEOUT_MS + 50); });
  const j = u => fetch(u, {cache: 'no-store', signal: ctrl ? ctrl.signal : undefined})
    .then(r => { if(!r.ok) throw zkErr('http'); return r.json().catch(() => { throw zkErr('data'); }); });
  try {
    if(typeof navigator !== 'undefined' && navigator.onLine === false) throw zkErr('offline');
    const [au, ag, fx] = await Promise.race([Promise.all([j('https://api.gold-api.com/price/XAU'), j('https://api.gold-api.com/price/XAG'),
      cur === 'USD' ? Promise.resolve(null) : j('https://open.er-api.com/v6/latest/USD')]), timeout]);
    if(zkCur() !== cur) throw zkErr('curChanged');
    const p = zkLiveParse(au, ag, fx, cur);
    const isTyped = el => el.value.trim() !== '' && el.value !== el.dataset.liveVal && (!!el.dataset.typed || el.value !== el.dataset.usdDefault);
    const gS = money(+p.gold), sS = money(+p.silver);
    let apply = true;
    if(isTyped(gp) || isTyped(sp)) apply = window.confirm(zkMsg('liveConfirm', {g: gS, s: sS}));
    const lines = [zkMsg('liveOk', {now: zkDate(new Date()), au: num(p.auP, 2), ag: num(p.agP, 2), d: zkDate(p.auTime)})];
    if(cur !== 'USD') lines.push(zkMsg('liveFx', {r: num(p.rate, 4), c: cur, fd: zkDate(p.fxTime)}));
    lines.push(zkMsg('liveRes', {g: gS, s: sS}));
    if(p.stale) lines.push(zkMsg('liveStale'));
    if(apply){
      gp.value = p.gold; sp.value = p.silver;
      gp.dataset.liveVal = p.gold; sp.dataset.liveVal = p.silver; gp.dataset.liveCur = sp.dataset.liveCur = cur;
      delete gp.dataset.typed; delete sp.dataset.typed;
    } else lines.push(zkMsg('liveKept'));
    note.textContent = lines.join(' ');
    if(cur !== 'USD'){   /* ExchangeRate-API open access requires this attribution link wherever its rates are shown */
      const a = document.createElement('a'); a.href = 'https://www.exchangerate-api.com'; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Rates By Exchange Rate API'; note.append(' ', a);
    }
    zakatCalc();
    try { if(apply && typeof window.gtag === 'function') window.gtag('event', 'live_price', {calculator_id: 'zakat', currency: cur}); } catch(_) {}
  } catch(e) {
    const code = (e && e.zk) || (timedOut || (e && e.name === 'AbortError') ? 'timeout' : (e instanceof TypeError ? 'net' : 'data'));
    note.textContent = zkMsg('liveErr_' + (timedOut && code !== 'curChanged' ? 'timeout' : code)) + ' ' + zkMsg('liveManual');
  } finally { clearTimeout(timer); clearTimeout(raceTimer); btn.disabled = false; btn.removeAttribute('aria-busy'); }
}
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#zkLive')) zakatLivePrice(); });
/* Inside a widget/iframe the live button is hidden: ExchangeRate-API terms forbid redistribution (same rule as the currency converter). */
function zkLiveEmbedHide(){ const b = $('zkLive'); if(b && fxEmbedded()){ const box = b.closest('.zk-live') || b; box.style.display = 'none'; } }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zkLiveEmbedHide); else zkLiveEmbedHide();

/* Saudi end-of-service award (Labor Law art. 84, 85, 87) */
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

/* Hijri (Umm al-Qura) <-> Gregorian, via the browser's built-in Intl calendar */
const HJ_PARTS = (function(){ try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'numeric', day:'numeric'}); } catch(_) { return null; } })();
function toHijri(date){
  if(!HJ_PARTS) return null;
  const o = {}; HJ_PARTS.formatToParts(date).forEach(p => { if(p.type === 'year' || p.type === 'month' || p.type === 'day') o[p.type] = parseInt(p.value, 10); });
  return (o.year && o.month && o.day) ? {y:o.year, m:o.month, d:o.day} : null;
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
/* Zakat hawl helper (17 Dec 2026): same Umm al-Qura date one Hijri year later; if that day does not exist, the month's last day. */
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
function pageLangCode(){ return (document.documentElement && document.documentElement.lang) || 'en'; }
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

/* Weighted percentage (Saudi university admission) */
function weightedCalc(){
  if(!$('wpHs')) return;
  const preset = $('wpPreset');
  if(preset.value !== preset.dataset.last){
    if(preset.value !== 'custom'){ const w = preset.value.split('-'); $('wpW1').value = w[0]; $('wpW2').value = w[1]; $('wpW3').value = w[2]; }
    preset.dataset.last = preset.value;
  }
  const s = [get('wpHs'), get('wpQd'), get('wpTh')], w = [get('wpW1'), get('wpW2'), get('wpW3')];
  const sum = w[0] + w[1] + w[2];
  const bad = s.some((v, i) => w[i] > 0 && (v < 0 || v > 100)) || w.some(v => v < 0);
  if(bad || Math.abs(sum - 100) > 0.001){
    setT('wpResult', '—'); setT('wpParts', '—');
    setT('wpWarn', bad ? tr('wpBadScore') : tr('wpBadSum').replace('{n}', num(sum, 0)));
    return;
  }
  const parts = s.map((v, i) => v * w[i] / 100);
  setT('wpResult', pctFmt(parts[0] + parts[1] + parts[2]));
  setT('wpParts', parts.map(p => num(p, 2)).join(' + '));
  setT('wpWarn', '');
}
// ===== BATCH 16 END =====
// ===== BATCH 17 (top-5 standalone pages: calories, BMI, percentage, scientific, age) =====
/* show/hide fields marked data-unit="<selectId>:<value>" */
function spUnitFields(selId){
  const sel = $(selId); if(!sel) return 'metric';
  document.querySelectorAll('[data-unit^="' + selId + ':"]').forEach(el => { el.hidden = el.dataset.unit.split(':')[1].split('|').indexOf(sel.value) < 0; });
  return sel.value;
}
/* height in cm and weight in kg from metric or imperial (ft + in, lb) inputs */
function spBody(p){
  const u = spUnitFields(p + 'Unit');
  if(u === 'imperial') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Lb') * 0.45359237 };
  if(u === 'ftkg') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Kg') };
  return { u, cm: get(p + 'Cm'), kg: get(p + 'Kg') };
}
/* Calorie calculator (Mifflin-St Jeor BMR x activity factor) */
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
/* BMI calculator with WHO category, healthy weight range and BMI Prime */
function bmiPageCalc(){
  if(!$('bpBmi')) return;
  const b = spBody('bp');
  const ids = ['bpBmi','bpCat','bpRange','bpPrime','bpDiff'];
  const mk = $('bpMark');
  if(!(b.cm > 50 && b.cm < 260 && b.kg > 2 && b.kg < 500)){ ids.forEach(id => setT(id, '—')); if(mk) mk.style.left = '0%'; return; }
  const m = b.cm / 100, bmi = b.kg / (m * m);
  const cat = bmi < 18.5 ? 'bpUnder' : bmi < 25 ? 'bpNormal' : bmi < 30 ? 'bpOver' : bmi < 35 ? 'bpOb1' : bmi < 40 ? 'bpOb2' : 'bpOb3';
  const lo = 18.5 * m * m, hi = 24.9 * m * m;
  const w = kg => b.u === 'imperial' ? num(kg / 0.45359237, 1) + ' lb' : num(kg, 1) + ' kg';
  setT('bpBmi', num(bmi, 1)); setT('bpCat', tr(cat)); setT('bpPrime', num(bmi / 25, 2));
  setT('bpRange', w(lo) + ' – ' + w(hi));
  ['bpRange','bpDiff'].forEach(id => { const el = $(id); if(el) el.dir = 'auto'; });
  setT('bpDiff', b.kg < lo ? '+' + w(lo - b.kg) : b.kg > hi ? '−' + w(b.kg - hi) : tr('bpInRange'));
  const c = $('bpCat'); if(c) c.style.color = cat === 'bpNormal' ? 'var(--ok)' : cat === 'bpUnder' || cat === 'bpOver' ? '#d97706' : 'var(--bad)';
  if(mk){ const pos = Math.max(0, Math.min(100, (bmi - 15) / 25 * 100)); mk.style.left = pos + '%'; }
}
/* Percentage calculator: 4 everyday questions */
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
/* Age calculator */
/* Age page (upgraded 17 Dec 2026): Gregorian or Hijri (Umm al-Qura) birth date, Hijri age, nominal age (zh),
   second person's age difference and quick "age on" dates. Every extra element is optional: the page works without it. */
const CN_YEAR = (function(){ try { const f = new Intl.DateTimeFormat('en-u-ca-chinese', {timeZone:'UTC', year:'numeric'}); return f.resolvedOptions().calendar === 'chinese' ? f : null; } catch(_) { return null; } })();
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
/* quick "age on" buttons: today, 1 October (next), 31 December, 1 January next year */
document.addEventListener('click', e => {
  const bt = e.target && e.target.closest ? e.target.closest('[data-agto]') : null;
  if(!bt || !$('agTo')) return;
  const t = todayUTC(), y = t.getUTCFullYear(), k = bt.getAttribute('data-agto');
  let d = t;
  if(k === 'oct1'){ d = new Date(Date.UTC(y, 9, 1, 12)); if(d < t) d = new Date(Date.UTC(y + 1, 9, 1, 12)); }
  else if(k === 'dec31') d = new Date(Date.UTC(y, 11, 31, 12));
  else if(k === 'jan1') d = new Date(Date.UTC(y + 1, 0, 1, 12));
  $('agTo').value = agIso(d);
  agePageCalc();
});
/* Scientific calculator: safe recursive-descent parser (no eval) */
const SC = { ans: 0, deg: true, hist: [] };
function scEval(src){
  const s = String(src).replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
  let i = 0;
  const toR = x => SC.deg ? x * Math.PI / 180 : x, frR = x => SC.deg ? x * 180 / Math.PI : x;
  const fact = n => { if(n < 0 || n !== Math.floor(n) || n > 170) return NaN; let r = 1; for(let k = 2; k <= n; k++) r *= k; return r; };
  const trig = (f, x) => { const v = f(toR(x)); return Math.abs(v) < 1e-12 ? 0 : v; };
  const F = { sin: x => trig(Math.sin, x), cos: x => trig(Math.cos, x), tan: x => { if(SC.deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-9) return NaN; return trig(Math.tan, x); },
    asin: x => frR(Math.asin(x)), acos: x => frR(Math.acos(x)), atan: x => frR(Math.atan(x)),
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp };
  const peek = () => s[i];
  function primary(){
    if(peek() === '('){ i++; const v = expr(); if(peek() === ')') i++; return v; }
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
    if(m){ i += m[0].length; return parseFloat(m[0]); }
    const w = /^[a-z]+/i.exec(s.slice(i));
    if(w){
      const name = w[0].toLowerCase(); i += name.length;
      if(name === 'pi') return Math.PI;
      if(name === 'e') return Math.E;
      if(name === 'ans') return SC.ans;
      if(F[name]) return F[name](unary());
      throw 0;
    }
    throw 0;
  }
  function postfix(){
    let v = primary();
    for(;;){
      if(peek() === '!'){ i++; v = fact(v); }
      else if(peek() === '%'){ i++; v = v / 100; }
      else break;
    }
    return v;
  }
  function power(){
    const b = postfix();
    if(peek() === '^'){ i++; return Math.pow(b, unary()); }
    return b;
  }
  function unary(){
    if(peek() === '-'){ i++; return -unary(); }
    if(peek() === '+'){ i++; return unary(); }
    return power();
  }
  function term(){
    let v = unary();
    for(;;){
      const c = peek();
      if(c === '*'){ i++; v *= unary(); }
      else if(c === '/'){ i++; v /= unary(); }
      else if(c !== undefined && /[\d.(a-z]/i.test(c)){ v *= unary(); }   /* implicit multiplication: 2pi, 3(4), 2sin30 */
      else break;
    }
    return v;
  }
  function expr(){
    let v = term();
    for(;;){
      if(peek() === '+'){ i++; v += term(); }
      else if(peek() === '-'){ i++; v -= term(); }
      else break;
    }
    return v;
  }
  if(!s) return NaN;
  const v = expr();
  if(i < s.length) throw 0;
  return v;
}
function scFmt(v){
  if(!isFinite(v)) return tr('scErr');
  if(v === 0) return '0';
  const a = Math.abs(v);
  if(a >= 1e15 || a < 1e-9) return v.toExponential(9).replace(/\.?0+e/, 'e');
  return String(parseFloat(v.toPrecision(12)));
}
function sciCalc(){
  const ex = $('scExpr'); if(!ex) return;
  const m = $('scMode'); if(m) SC.deg = m.value === 'deg';
  let out = '';
  try { const v = scEval(ex.value); out = ex.value.trim() ? '= ' + scFmt(v) : ''; } catch(_) { out = ''; }
  setT('scPrev', out);
}
function sciPress(k){
  const ex = $('scExpr'); if(!ex) return;
  if(k === 'C'){ ex.value = ''; }
  else if(k === 'DEL'){ ex.value = ex.value.slice(0, -1); }
  else if(k === '='){
    let v; try { v = scEval(ex.value); } catch(_) { v = NaN; }
    if(ex.value.trim()){
      const r = scFmt(v);
      if(isFinite(v)){ SC.ans = v; SC.hist.unshift(ex.value + ' = ' + r); SC.hist = SC.hist.slice(0, 6); ex.value = r; }
      else { setT('scPrev', r); return; }
      const h = $('scHist'); if(h) h.innerHTML = SC.hist.map(x => '<li>' + x.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]) + '</li>').join('');
    }
  }
  else if(k === 'NEG'){ ex.value = /^-\(.*\)$/.test(ex.value) ? ex.value.slice(2, -1) : (ex.value ? '-(' + ex.value + ')' : '-'); }
  else { ex.value += k; }
  sciCalc();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sc]');
  if(b){ e.preventDefault(); sciPress(b.dataset.sc); }
});
document.addEventListener('keydown', e => {
  if(e.target && e.target.id === 'scExpr' && e.key === 'Enter'){ e.preventDefault(); sciPress('='); }
});

// ===== BATCH 18 (accounting desk calculator with editable, saved tape + installable app) =====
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
/* replay the tape: returns rows to draw and the live state */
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


// ===== BATCH 20 (engineers: land area / surveying + rebar steel weight) =====
const LAND_U = {ha: 10000, acre: 4046.8564224, ft2: 0.09290304, dun: 1000, iqd: 2500, ar: 100, mu: 10000 / 15, fed: 4200.8333};
function landFmt(v, d){ return isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: 0, maximumFractionDigits: d}) : '—'; }
function landLen(p){ return $(p + 'U') && $(p + 'U').value === 'ft' ? 0.3048 : 1; }
/* feddan · qirat · sahm (Egypt): 1 feddan = 24 qirat, 1 qirat = 24 sahm, 1 feddan = 4200.8333 m² */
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
/* 1) irregular plot from corner coordinates (shoelace / surveyor's formula) */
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
/* 2) four-sided plot: 4 sides + one diagonal (two triangles, Heron) */
function landQuadCalc(){
  if(!$('lqA')) return;
  const k = landLen('lq'), a = get('lqA') * k, b = get('lqB') * k, c = get('lqC') * k, d = get('lqD') * k, p = get('lqP') * k;
  const area = heron(a, b, p) + heron(c, d, p);
  landOut.bad = true; landOut('lq', area, a + b + c + d);
}
/* 3) triangle from three sides (Heron) */
function landTriCalc(){
  if(!$('ltA')) return;
  const k = landLen('lt'), a = get('ltA') * k, b = get('ltB') * k, c = get('ltC') * k;
  landOut.bad = true; landOut('lt', heron(a, b, c), a + b + c);
}
/* 4) trapezoid plot: two parallel sides + distance between them */
function landTrapCalc(){
  if(!$('lzA')) return;
  const k = landLen('lz'), a = get('lzA') * k, b = get('lzB') * k, h = get('lzH') * k;
  landOut.bad = true; landOut('lz', a > 0 && b > 0 && h > 0 ? (a + b) / 2 * h : NaN, 0);
}
/* rebar (reinforcing steel) weight: kg/m = π/4 · d² · 7850 kg/m³ = 0.0061654 · d²(mm) */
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
/* steel list (17 Dec 2026): several positions, each = kg/m(d) x length x count; allowance % is the user's own assumption */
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
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-rlist]') : null;
  if(!t || !$('rlLines')) return;
  const list = $('rlLines');
  if(t.dataset.rlist === 'add'){
    const rows = list.querySelectorAll('.rl-line'); if(rows.length >= 30) return;
    const last = rows[rows.length - 1], k = (parseInt(list.dataset.n || rows.length, 10) || rows.length) + 1;
    list.dataset.n = k;
    const row = last.cloneNode(true), sel = row.querySelector('.rlD');
    sel.id = 'rlD' + k; sel.value = last.querySelector('.rlD').value;
    row.querySelectorAll('input').forEach(inp => { const c = inp.classList.contains('rlL') ? 'rlL' : 'rlN'; inp.id = c + k; inp.value = c === 'rlL' ? '12' : ''; inp.defaultValue = inp.value; });
    list.appendChild(row); row.querySelector('.rlN').focus();
  } else if(t.dataset.rlist === 'del'){
    const row = t.closest('.rl-line');
    if(list.querySelectorAll('.rl-line').length > 1) row.remove();
    else row.querySelectorAll('input').forEach(inp => { inp.value = ''; });
  }
  rlCalc();
});

// ===== BATCH 21 (engineers: bricks/blocks, concrete mix, plaster, tiles) =====
const BK_PRESET = {eg: [25, 12, 6], blk20: [40, 20, 20], blk15: [40, 15, 20], blk10: [40, 10, 20], nf: [24, 11.5, 7.1], us: [19.4, 9.2, 5.7]};
function btWhole(v){ return isFinite(v) && v > 0 ? Math.ceil(v - 1e-9) : 0; }
document.addEventListener('change', e => {
  if(!e.target || e.target.id !== 'bkPreset') return;
  const p = BK_PRESET[e.target.value]; if(!p) return;
  ['bkL', 'bkW', 'bkH'].forEach((id, i) => { if($(id)) $(id).value = p[i]; });
});
document.addEventListener('input', e => {
  if(!e.target || !['bkL', 'bkW', 'bkH'].includes(e.target.id) || !$('bkPreset')) return;
  const p = BK_PRESET[$('bkPreset').value];
  if(p && ['bkL', 'bkW', 'bkH'].some((id, i) => get(id) !== p[i])) $('bkPreset').value = 'custom';
});
/* mortar: dry volume = wet × 1.33 (bulking of sand + losses), cement 1440 kg/m³, mix 1 : r */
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
/* concrete: kg-based mixes use 0.4 m³ sand + 0.8 m³ gravel per m³; nominal 1:s:2s mixes use dry factor 1.54 */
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
/* plaster: wet volume = area × thickness; dry = wet × 1.27 × (1 + waste) */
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
/* tiles: count = area ÷ tile area × (1 + waste), rounded up; boxes rounded up */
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

// ===== BATCH 22 (engineers: surveying tools + earthwork cut & fill) =====
function svEmpty(id){ return !$(id) || $(id).value.trim() === ''; }
function svFix(v, d){ return isFinite(v) ? landFmt(Math.round(v * Math.pow(10, d)) / Math.pow(10, d), d).replace(/^-0([.,]0+)?$/, '0$1') : '—'; }
function svFixed(v, d){ return isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: d, maximumFractionDigits: d}) : '—'; }
/* decimal degrees -> 36° 52′ 11.6″ (with carry) */
function svDMS(deg, sd){
  if(!isFinite(deg)) return '—';
  const neg = deg < 0; let a = Math.abs(deg), d = Math.floor(a), m = Math.floor((a - d) * 60);
  let s = Math.round(((a - d) * 60 - m) * 60 * Math.pow(10, sd)) / Math.pow(10, sd);
  if(s >= 60){ s -= 60; m++; } if(m >= 60){ m -= 60; d++; }
  return (neg ? '−' : '') + d + '° ' + String(m).padStart(2, '0') + '′ ' + (s < 10 ? '0' : '') + num(s, sd) + '″';
}
function svAz(dE, dN){ let a = Math.atan2(dE, dN) * 180 / Math.PI; if(a < 0) a += 360; return a; }
function svQuad(az, dE, dN){
  if(!(dE !== 0 || dN !== 0)) return '—';
  let ns = 'N', ew = 'E', q = az;
  if(az <= 90){ q = az; } else if(az <= 180){ ns = 'S'; q = 180 - az; } else if(az <= 270){ ns = 'S'; ew = 'W'; q = az - 180; } else { ew = 'W'; q = 360 - az; }
  return ns + ' ' + svDMS(q, 0) + ' ' + ew;
}
/* 1) inverse: distance and bearing between two points */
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
/* 2) forward: coordinates of a new point from bearing and distance */
function svPolarCalc(){
  if(!$('svPE')) return;
  const az = get('svPd') + get('svPm') / 60 + get('svPs') / 3600, dist = get('svPdist'), r = az * Math.PI / 180;
  const ok = dist > 0 && az >= 0 && az <= 360, dE = dist * Math.sin(r), dN = dist * Math.cos(r);
  setT('svPE2', ok ? svFixed(get('svPE') + dE, 3) : '—'); setT('svPN2', ok ? svFixed(get('svPN') + dN, 3) : '—');
  setT('svPdE', ok ? svFixed(dE, 3) + ' m' : '—'); setT('svPdN', ok ? svFixed(dN, 3) + ' m' : '—');
  setT('svPaz', ok ? svDMS(az, 1) + ' = ' + svFixed(az, 4) + '°' : '—');
}
/* 3) angle conversion: decimal degrees <-> DMS, radians, gon */
function svAngleCalc(){
  if(!$('svAm')) return;
  const dms = $('svAm').value === 'dms';
  const a = dms ? get('svAd') + get('svAmn') / 60 + get('svAs') / 3600 : get('svAdec'), ok = isFinite(a);
  setT('svAdms', ok ? svDMS(a, 2) : '—'); setT('svAdeg', ok ? svFixed(a, 6) + '°' : '—');
  setT('svArad', ok ? svFixed(a * Math.PI / 180, 6) + ' rad' : '—'); setT('svAgon', ok ? svFixed(a * 400 / 360, 4) + ' gon' : '—');
}
/* 4) slope / grade between two levels + level of an intermediate point */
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
/* 5) cut & fill from spot levels (each level represents an equal share of the area) */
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
/* 6) trench: trapezoidal section, side slope s (horizontal per 1 vertical) on each side */
function trenchCalc(){
  if(!$('ctL')) return;
  const L = get('ctL'), W = get('ctW'), D = get('ctD'), s = Math.max(0, get('ctS')), n = Math.max(0, get('ctN'));
  const ok = L > 0 && W > 0 && D > 0 && n > 0, v = ok ? L * (W + s * D) * D * n : NaN, loose = v * (1 + Math.max(0, get('ctSwell')) / 100);
  setT('ctVol', ok ? svFixed(v, 2) + ' m³' : '—'); setT('ctTop', ok ? svFixed(W + 2 * s * D, 2) + ' m' : '—');
  setT('ctLoose', ok ? svFixed(loose, 2) + ' m³' : '—'); setT('ctTrucks', ok ? cfTr(loose, get('ctTruck')) : '—');
}
/* 7) excavation pit with sloped sides: prismoidal formula V = d/6 (A_bottom + 4 A_mid + A_top) */
function pitCalc(){
  if(!$('cpL')) return;
  const L = get('cpL'), W = get('cpW'), d = get('cpD'), s = Math.max(0, get('cpS')), ok = L > 0 && W > 0 && d > 0;
  const Lt = L + 2 * s * d, Wt = W + 2 * s * d, v = ok ? d / 6 * (L * W + 4 * (L + s * d) * (W + s * d) + Lt * Wt) : NaN;
  const loose = v * (1 + Math.max(0, get('cpSwell')) / 100);
  setT('cpVol', ok ? svFixed(v, 2) + ' m³' : '—'); setT('cpTop', ok ? svFixed(Lt, 2) + ' × ' + svFixed(Wt, 2) + ' m' : '—');
  setT('cpTopA', ok ? svFixed(Lt * Wt, 2) + ' m²' : '—');
  setT('cpLoose', ok ? svFixed(loose, 2) + ' m³' : '—'); setT('cpTrucks', ok ? cfTr(loose, get('cpTruck')) : '—');
}

// ===== BATCH 23 (students: university GPA — Saudi 5.0 / 4.0 and Egyptian 4.0 credit-hour scales) =====
const UG_ORDER = ['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','F'];
/* points per letter (official KSU/IMSIU tables for Saudi; Egyptian credit-hour table, same points as the US 4.0 scale) */
const UG_PTS = {
  sa5: {'A+':5, 'A':4.75, 'B+':4.5, 'B':4, 'C+':3.5, 'C':3, 'D+':2.5, 'D':2, 'F':1},
  sa4: {'A+':4, 'A':3.75, 'B+':3.5, 'B':3, 'C+':2.5, 'C':2, 'D+':1.5, 'D':1, 'F':0},
  eg4: {'A+':4, 'A':4, 'A-':3.7, 'B+':3.3, 'B':3, 'B-':2.7, 'C+':2.3, 'C':2, 'C-':1.7, 'D+':1.3, 'D':1, 'F':0}
};
const UG_MAX = {sa5: 5, sa4: 4, eg4: 4};
/* mark (%) -> letter: lower bound of each band */
const UG_MARK = {
  sa: [[95,'A+'],[90,'A'],[85,'B+'],[80,'B'],[75,'C+'],[70,'C'],[65,'D+'],[60,'D'],[0,'F']],
  eg: [[95,'A'],[90,'A-'],[85,'B+'],[80,'B'],[75,'B-'],[70,'C+'],[65,'C'],[60,'C-'],[55,'D+'],[50,'D'],[0,'F']]
};
const UG_NAME = {'A+':'ugNAp','A':'ugNA','B+':'ugNBp','B':'ugNB','C+':'ugNCp','C':'ugNC','D+':'ugNDp','D':'ugND','F':'ugNF'};
function ugScale(id){ const v = $(id) ? $(id).value : 'sa5'; return UG_PTS[v] ? v : 'sa5'; }
function ugIso(t){ return '\u2066' + t + '\u2069'; }
function ugOf(v, sc){ return ugIso(svFixed(v, 2) + ' / ' + UG_MAX[sc]); }
function ugR2(v){ return Math.round(v * 100 + 1e-9) / 100; }
function ugGpa(v, sc){ return ugOf(ugR2(v), sc); }
function ugRate(g, sc){
  if(sc === 'eg4') return tr('ugRNA');
  const t = sc === 'sa5' ? [4.5, 3.75, 2.75, 2] : [3.5, 2.75, 1.75, 1];
  return g >= t[0] - 1e-9 ? tr('ugR1') : g >= t[1] - 1e-9 ? tr('ugR2') : g >= t[2] - 1e-9 ? tr('ugR3') : g >= t[3] - 1e-9 ? tr('ugR4') : tr('ugR0');
}
function ugLabel(letter){ const o = $('ugG1') && [...$('ugG1').options].find(x => x.value === letter); return o ? o.text : letter; }
/* show only the letters of the chosen scale; a letter that does not exist there moves to the nearest one */
function ugSyncLetters(sel, pts){
  [...sel.options].forEach(o => { const ok = o.value in pts; o.disabled = !ok; o.hidden = !ok; });
  if(!(sel.value in pts)){
    const i = UG_ORDER.indexOf(sel.value); let best = 'A', bd = 99;
    UG_ORDER.forEach((l, j) => { if(l in pts && Math.abs(j - i) < bd){ bd = Math.abs(j - i); best = l; } });
    sel.value = best;
  }
}
/* 1) semester + cumulative GPA */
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
/* 2) course mark (%) -> letter, points and band */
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
/* 3) semester GPA needed to reach a target cumulative GPA */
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

// ===== BATCH 24 (Ramadan: Zakat al-Fitr + fidya, Ramadan countdown & dates — Umm al-Qura via Intl) =====
const RD_DAY = 864e5;
/* one saa' per person: ~3 kg (Ibn Baz / Saudi Permanent Committee, rice or local staple); 2.04 kg wheat (Dar al-Ifta Egypt, Ibn Uthaymeen) */
const ZF_KG = {sa3: 3, eg204: 2.04};
function rdIso(t){ return '\u2066' + t + '\u2069'; }
/* plural-aware unit: Arabic uses CLDR categories (100, 200… take the singular), other languages reuse fmtUnit */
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
/* upcoming (or current) Ramadan, shifted by the local moon-sighting adjustment */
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
/* 1) Ramadan countdown */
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
/* 2) Ramadan and Eid dates for any Hijri year (Umm al-Qura calendar, no adjustment) */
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
/* 3) Zakat al-Fitr: one saa' of staple food per person, or a cash amount per person */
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
/* 4) Fidya for days that can never be made up: feed one poor person per day
   (food: half a saa' ~ 1.5 kg per day per the Saudi Permanent Committee; or the cash amount set in your country) */
function fidyaCalc(){
  if(!$('fdDays')) return;
  const d = get('fdDays'), per = get('fdAmount'), okD = d >= 1 && d <= 3000 && Math.round(d) === d;
  setT('fdMeals', okD ? rdUnit(d, 'fdMeal') : '—');
  setT('fdFood', okD ? svFix(d * 1.5, 2) + ' ' + tr('zfKgU') : '—');
  setT('fdTotal', okD && !svEmpty('fdAmount') && per > 0 ? money(d * per) : '—');
}
if(typeof window !== 'undefined' && typeof setInterval === 'function') setInterval(() => { if(typeof document !== 'undefined' && document.getElementById('rdLeft') && !document.hidden) rdTick(); }, 1000);

const CALCULATORS = ['calcFx', 
  'llmTokenCost','aiROI','gpuCost','hourlyToSalary','overtimePay','paycheck','contractorRate','marginMarkup'
  ,'breakEven','roiCalc','pnlStatement','goldValue','goldUnits','compoundInterest','loanEmi','savingsGoal'
  ,'bmiCalc','tipDiscount','salesTax','areaCalc','volumeCalc','paintCalc','tileCalc','unitConvert'
  ,'ageCalc','dateDiff','dateAdd','bmrCalc','tdeeCalc','idealWeight','waterCalc','dueDate'
  ,'pctCalc','pctChange','fracCalc','expCalc','rootCalc','elecCost','kwhCalc','powerCalc'
  ,'power3Calc','tripTime','fuelCost','avgSpeed','stMean','stMedian','stMode','stStd'
  ,'mtPayment','mtTax','mtLtv','mtAfford','mkCpc','mkCpm','mkCvr','mkRoas'
  ,'crProfit','crDca','crMining','siInterest','dtiCalc','annReturn','retireCalc','triCalc'
  ,'quadCalc','slopeCalc','bodyFatCalc','hrZones','downloadCalc','batteryCalc','gpaCalc','gradeCalc'
  ,'stairCalc','concreteCalc','inflationCalc','salaryCompare','invGrowth','pythCalc','circleCalc','distCalc'
  ,'midCalc','ratioCalc','calBurn','unitPriceCalc','discountCalc','timeClock','roofCalc','floorCalc'
  ,'scoreNeeded','amCalc','debtPayCalc','slCalc','sinCalc','affCalc'
  ,'ppCalc','pvCalc','fvCalc','irrCalc','aprCalc','depCalc','commCalc','macroCalc','msCalc','hmCalc','npCalc'
  ,'thrCalc','ormCalc','bsaCalc','matCalc','gclCalc','probCalc'
  ,'permCalc','meanCalc','tipCalc','tcardCalc','tdurCalc','ohmCalc','speedCalc','densCalc'
  ,'wcCalc','dewCalc','ciCalc','zscoreCalc','carLoan','ccPayoff','leasePay','fvAnnuity'
  ,'rule72','sphereCalc','arcSector','bacCalc','paceCalc','corrCalc','sampleSize','ltvCac'
  ,'solarCalc','mpgCalc','wordCount','distPointsCalc'
  ,'vatCalc','zakatCalc','zkHawlCalc','eosCalc','hijriCalc','weightedCalc','calPageCalc','bmiPageCalc','pctPageCalc','agePageCalc','sciCalc','landCoordsCalc','landQuadCalc','landTriCalc','landTrapCalc','rebarCalc','brickCalc','concreteMixCalc','plasterCalc','tileBoxCalc','svInverseCalc','svPolarCalc','svAngleCalc','svGradeCalc','cutFillCalc','trenchCalc','pitCalc','ugGpaCalc','ugMarkCalc','ugTargetCalc','ramadanCalc','ramadanYearCalc','zakatFitrCalc','fidyaCalc'];
function syncShapeFields(){
  document.querySelectorAll('[data-shape]').forEach(el => {
    const [selId, list] = el.getAttribute('data-shape').split(':');
    const sel = $(selId); if(!sel) return;
    el.hidden = !list.split(' ').includes(sel.value);
  });
}
/* Market prices (gold, silver, bitcoin, electricity) ship as US-dollar examples, and the currency
   is only a label. In any other currency these fields start empty and ask for the current local price,
   so nobody sees a dollar price written in riyals or pounds. */
const USD_PRICE_FIELDS = ['gvPrice','guPrice','zkGoldPrice','zkSilverPrice','crPrice','crCost'];
function localizePriceDefaults(){
  const cur = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  USD_PRICE_FIELDS.forEach(id => {
    const el = $(id); if(!el) return;
    if(el.dataset.usdDefault === undefined) el.dataset.usdDefault = el.defaultValue;
    const d = el.dataset.usdDefault;
    if(el.dataset.typed){ if(cur !== 'USD') el.placeholder = tr('priceNowPh'); else el.removeAttribute('placeholder'); return; }  /* never touch a value the visitor typed */
    if(cur !== 'USD'){ if(el.value === d) el.value = ''; el.placeholder = tr('priceNowPh'); }
    else { if(el.value === '') el.value = d; el.removeAttribute('placeholder'); }
  });
}
document.addEventListener('input', e => { const t = e.target; if(t && t.id && USD_PRICE_FIELDS.indexOf(t.id) >= 0) t.dataset.typed = '1'; });
/* ===== Currency converter (spec step 6) =====
   Base layer (no third party): ECB reference rates snapshot on our own site (/fx-rates.json, updated each ECB working day
   by .github/workflows/rates-daily.yml) + official US-dollar pegs published by the Gulf/Jordan central banks.
   Extra layer: ONLY after the visitor presses "More currencies", the browser loads open.er-api.com (ExchangeRate-API,
   attribution shown). Never stored, never inside embeds/iframes. Information only — not for transactions. */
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
/* units of currency c per 1 US dollar, or null when unknown */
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
document.addEventListener('numera:languagechange', () => { if(!$('fx')) return; ['fxFrom', 'fxTo'].forEach(id => fxFill($(id))); calcFx(); });

function updateAllCalculators(){
  syncShapeFields();
  for(const name of CALCULATORS){
    const fn = window[name];
    if(typeof fn !== 'function') continue;
    try { fn(); } catch(err) { if(window.console) console.error('Calculator error in ' + name + ':', err); }
  }
}
document.addEventListener('input', updateAllCalculators);
document.addEventListener('change', updateAllCalculators);
window.addEventListener('DOMContentLoaded', () => { localizePriceDefaults(); updateAllCalculators(); });
document.addEventListener('numera:languagechange', () => { localizePriceDefaults(); updateAllCalculators(); });

const siteMenuButton = document.querySelector('.mobile-nav-toggle');
const siteNav = document.getElementById('siteNav');
if(siteMenuButton && siteNav){
  siteMenuButton.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    siteMenuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

document.querySelectorAll('.nav-dd-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const menu = btn.closest('.nav-more').querySelector('.nav-dd-menu');
    if(menu) menu.classList.toggle('open');
  });
});
document.addEventListener('click', () => {
  document.querySelectorAll('.nav-dd-menu.open').forEach(m => m.classList.remove('open'));
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-recalc]');
  if(el){ const fn = el.getAttribute('data-recalc'); if(fn && typeof window[fn]==='function'){ try{ window[fn](); }catch(_){} } }
});

if($('cvCategory')){
  $('cvCategory').addEventListener('change', () => buildUnitOptions($('cvCategory').value));
  window.addEventListener('load', () => buildUnitOptions('length'));
}
// ===== BATCH 19 (share results as a link + embed calculators on other websites) =====
const CR_SH = {
  en: {cres: 'Copy result', reset: 'Reset', rcopied: 'Result copied', rdone: 'Default values restored', print: 'Print / PDF', pfoot: 'Calculated on {d} with Calcrely (estimate for guidance only):', share: 'Share result', wa: 'WhatsApp', copy: 'Copy link', embed: 'Add to your website', copied: 'Link copied', more: 'More options', email: 'Email',
       msg: 'I calculated it on Calcrely — {t}: {r}. Try it yourself for free:', msg0: 'Free {t} on Calcrely:', priv: 'The link contains only the numbers you entered. We do not store anything.',
       recv: 'Someone shared this result with you. Change the numbers to calculate your own.', eh: 'Add this calculator to your website', ep: 'Free for schools, universities, companies and shops. Copy the code and paste it into your page (HTML block). Keep the Calcrely link under the calculator.',
       ecopy: 'Copy code', eterms: 'Terms of use', ewall: 'Browse all ready-made widgets →', close: 'Close', by: 'Calculator by Calcrely', of: 'from'},
  ar: {cres: 'نسخ النتيجة', reset: 'إعادة الضبط', rcopied: 'تم نسخ النتيجة', rdone: 'تمت إعادة القيم الافتراضية', print: 'طباعة / PDF', pfoot: 'حُسبت بتاريخ {d} على Calcrely (نتيجة تقديرية للاسترشاد):', share: 'شارك النتيجة', wa: 'واتساب', copy: 'نسخ الرابط', embed: 'أضفها إلى موقعك', copied: 'تم نسخ الرابط', more: 'خيارات أخرى', email: 'البريد',
       msg: 'حسبتها على Calcrely — {t}: {r}. جرّبها بنفسك مجانًا:', msg0: '{t} مجانًا على Calcrely:', priv: 'الرابط يحمل الأرقام التي أدخلتها فقط، ولا نحفظ أي شيء.',
       recv: 'هذه النتيجة شاركها معك أحد أصدقائك. غيّر الأرقام واحسب بنفسك.', eh: 'أضف هذه الحاسبة إلى موقعك', ep: 'مجانًا للمدارس والجامعات والشركات والمتاجر. انسخ الكود والصقه في صفحتك (مربع HTML)، مع الإبقاء على رابط Calcrely أسفل الحاسبة.',
       ecopy: 'نسخ الكود', eterms: 'شروط الاستخدام', ewall: 'تصفّح كل الحاسبات الجاهزة للتضمين ←', close: 'إغلاق', by: 'الحاسبة مقدمة من Calcrely', of: 'من'},
  de: {cres: 'Ergebnis kopieren', reset: 'Zurücksetzen', rcopied: 'Ergebnis kopiert', rdone: 'Standardwerte wiederhergestellt', print: 'Drucken / PDF', pfoot: 'Berechnet am {d} mit Calcrely (unverbindliche Schätzung):', share: 'Ergebnis teilen', wa: 'WhatsApp', copy: 'Link kopieren', embed: 'Auf Ihrer Website einbinden', copied: 'Link kopiert', more: 'Weitere Optionen', email: 'E-Mail',
       msg: 'Mit Calcrely berechnet — {t}: {r}. Rechne es kostenlos selbst nach:', msg0: '{t} kostenlos bei Calcrely:', priv: 'Der Link enthält nur Ihre eingegebenen Zahlen. Wir speichern nichts.',
       recv: 'Dieses Ergebnis wurde mit Ihnen geteilt. Ändern Sie die Zahlen, um selbst zu rechnen.', eh: 'Diesen Rechner auf Ihrer Website einbinden', ep: 'Kostenlos für Schulen, Hochschulen, Unternehmen und Shops. Code kopieren und in Ihre Seite einfügen (HTML-Block). Der Calcrely-Link unter dem Rechner muss erhalten bleiben.',
       ecopy: 'Code kopieren', eterms: 'Nutzungsbedingungen', ewall: 'Alle fertigen Widgets ansehen (Englisch) →', close: 'Schließen', by: 'Rechner von Calcrely', of: 'von'},
  fr: {cres: 'Copier le résultat', reset: 'Réinitialiser', rcopied: 'Résultat copié', rdone: 'Valeurs par défaut rétablies', print: 'Imprimer / PDF', pfoot: 'Calculé le {d} avec Calcrely (estimation indicative) :', share: 'Partager le résultat', wa: 'WhatsApp', copy: 'Copier le lien', embed: 'Ajouter à votre site', copied: 'Lien copié', more: 'Plus d’options', email: 'E-mail',
       msg: 'Calculé avec Calcrely — {t} : {r}. Essayez gratuitement :', msg0: '{t} gratuit sur Calcrely :', priv: 'Le lien contient uniquement les nombres saisis. Nous n’enregistrons rien.',
       recv: 'Quelqu’un a partagé ce résultat avec vous. Modifiez les nombres pour faire votre propre calcul.', eh: 'Ajouter ce calculateur à votre site', ep: 'Gratuit pour les écoles, universités, entreprises et boutiques. Copiez le code et collez-le dans votre page (bloc HTML). Conservez le lien Calcrely sous le calculateur.',
       ecopy: 'Copier le code', eterms: 'Conditions d’utilisation', ewall: 'Voir tous les widgets prêts à l’emploi (en anglais) →', close: 'Fermer', by: 'Calculateur par Calcrely', of: 'par'},
  es: {cres: 'Copiar resultado', reset: 'Restablecer', rcopied: 'Resultado copiado', rdone: 'Valores predeterminados restablecidos', print: 'Imprimir / PDF', pfoot: 'Calculado el {d} con Calcrely (estimación orientativa):', share: 'Compartir resultado', wa: 'WhatsApp', copy: 'Copiar enlace', embed: 'Añadir a tu web', copied: 'Enlace copiado', more: 'Más opciones', email: 'Correo',
       msg: 'Lo calculé con Calcrely — {t}: {r}. Pruébalo gratis:', msg0: '{t} gratis en Calcrely:', priv: 'El enlace solo contiene los números que introdujiste. No guardamos nada.',
       recv: 'Alguien compartió este resultado contigo. Cambia los números para hacer tu propio cálculo.', eh: 'Añade esta calculadora a tu web', ep: 'Gratis para colegios, universidades, empresas y tiendas. Copia el código y pégalo en tu página (bloque HTML). Mantén el enlace de Calcrely debajo de la calculadora.',
       ecopy: 'Copiar código', eterms: 'Términos de uso', ewall: 'Ver todos los widgets listos (en inglés) →', close: 'Cerrar', by: 'Calculadora de Calcrely', of: 'de'},
  zh: {cres: '复制结果', reset: '重置', rcopied: '结果已复制', rdone: '已恢复默认值', print: '打印 / PDF', pfoot: '{d} 使用 Calcrely 计算（结果仅供参考）：', share: '分享结果', wa: 'WhatsApp', copy: '复制链接', embed: '添加到您的网站', copied: '链接已复制', more: '更多选项', email: '邮件',
       msg: '我在 Calcrely 上算了一下——{t}：{r}。你也免费试试：', msg0: 'Calcrely 免费{t}：', priv: '链接只包含您输入的数字，我们不保存任何内容。',
       recv: '这是朋友分享给您的结果。修改数字即可自己计算。', eh: '把这个计算器添加到您的网站', ep: '学校、大学、公司和商店均可免费使用。复制代码并粘贴到您的网页（HTML 区块），请保留计算器下方的 Calcrely 链接。',
       ecopy: '复制代码', eterms: '使用条款', ewall: '查看所有现成的小工具（英文）→', close: '关闭', by: '计算器由 Calcrely 提供', of: '来自'},
  pt: {cres: 'Copiar resultado', reset: 'Redefinir', rcopied: 'Resultado copiado', rdone: 'Valores padrão restaurados', print: 'Imprimir / PDF', pfoot: 'Calculado em {d} com Calcrely (estimativa apenas para orientação):', share: 'Compartilhar resultado', wa: 'WhatsApp', copy: 'Copiar link', embed: 'Adicionar ao seu site', copied: 'Link copiado', more: 'Mais opções', email: 'E-mail',
       msg: 'Calculei no Calcrely — {t}: {r}. Experimente grátis:', msg0: '{t} grátis no Calcrely:', priv: 'O link contém apenas os números que você digitou. Não guardamos nada.',
       recv: 'Alguém compartilhou este resultado com você. Mude os números para fazer o seu cálculo.', eh: 'Adicione esta calculadora ao seu site', ep: 'Grátis para escolas, universidades, empresas e lojas. Copie o código e cole na sua página (bloco HTML). Mantenha o link do Calcrely abaixo da calculadora.',
       ecopy: 'Copiar código', eterms: 'Termos de uso', ewall: 'Ver todos os widgets prontos (em inglês) →', close: 'Fechar', by: 'Calculadora do Calcrely', of: 'do'},
  hi: {cres: 'नतीजा कॉपी करें', reset: 'रीसेट करें', rcopied: 'नतीजा कॉपी हो गया', rdone: 'शुरुआती मान वापस आ गए', print: 'प्रिंट / PDF', pfoot: '{d} को Calcrely पर कैलकुलेट किया गया (केवल अनुमान, मार्गदर्शन के लिए):', share: 'नतीजा शेयर करें', wa: 'WhatsApp', copy: 'लिंक कॉपी करें', embed: 'अपनी वेबसाइट पर लगाएँ', copied: 'लिंक कॉपी हो गया', more: 'और विकल्प', email: 'ईमेल',
       msg: 'मैंने Calcrely पर कैलकुलेट किया — {t}: {r}. आप भी मुफ़्त में आज़माएँ:', msg0: 'Calcrely पर मुफ़्त {t}:', priv: 'लिंक में सिर्फ़ आपके डाले गए नंबर होते हैं। हम कुछ भी सेव नहीं करते।',
       recv: 'किसी ने यह नतीजा आपके साथ शेयर किया है। अपना हिसाब लगाने के लिए नंबर बदलें।', eh: 'यह कैलकुलेटर अपनी वेबसाइट पर लगाएँ', ep: 'स्कूल, कॉलेज, कंपनियों और दुकानों के लिए मुफ़्त। कोड कॉपी करके अपने पेज (HTML ब्लॉक) में पेस्ट करें। कैलकुलेटर के नीचे Calcrely का लिंक रहने दें।',
       ecopy: 'कोड कॉपी करें', eterms: 'इस्तेमाल की शर्तें', ewall: 'सभी तैयार विजेट देखें (अंग्रेज़ी में) →', close: 'बंद करें', by: 'कैलकुलेटर: Calcrely', of: 'में से'},
  ru: {cres: 'Копировать результат', reset: 'Сбросить', rcopied: 'Результат скопирован', rdone: 'Значения по умолчанию восстановлены', print: 'Печать / PDF', pfoot: 'Рассчитано {d} на Calcrely (ориентировочная оценка):', share: 'Поделиться', wa: 'WhatsApp', copy: 'Копировать ссылку', embed: 'Добавить на свой сайт', copied: 'Ссылка скопирована', more: 'Другие варианты', email: 'E-mail',
       msg: 'Посчитал на Calcrely — {t}: {r}. Попробуйте бесплатно:', msg0: '{t} бесплатно на Calcrely:', priv: 'Ссылка содержит только введённые вами числа. Мы ничего не сохраняем.',
       recv: 'Этим результатом с вами поделились. Измените числа, чтобы посчитать своё.', eh: 'Добавьте этот калькулятор на свой сайт', ep: 'Бесплатно для школ, вузов, компаний и магазинов. Скопируйте код и вставьте на свою страницу (HTML-блок). Ссылка на Calcrely под калькулятором должна остаться.',
       ecopy: 'Копировать код', eterms: 'Условия использования', ewall: 'Все готовые виджеты (на английском) →', close: 'Закрыть', by: 'Калькулятор от Calcrely', of: 'от'}
};
function crT(k){ const l = pageLangCode(); return (CR_SH[l] || CR_SH.en)[k]; }
const CR_SKIP = new Set(['c', 'embed', 'source', 'fbclid', 'gclid']);
function crPageUrl(){ return location.origin + location.pathname; }
function crFields(calc){ return [...calc.querySelectorAll('input[id], select[id], textarea[id]')].filter(el => !el.closest('.cr-share,.ac-tape') && el.type !== 'button' && el.type !== 'file'); }
function crChanged(el){
  if(el.type === 'checkbox' || el.type === 'radio') return el.checked !== el.defaultChecked;
  if(el.tagName === 'SELECT'){ const d = [...el.options].find(o => o.defaultSelected) || el.options[0]; return !!d && el.value !== d.value; }
  return el.value !== el.defaultValue;
}
function crShareUrl(calc, medium){
  /* values go in the #fragment: browsers never send it to the server or to analytics */
  const v = new URLSearchParams();
  crFields(calc).forEach(el => { if(crChanged(el) && el.value.length < 200) v.set(el.id, el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value); });
  const q = medium ? '?utm_source=share&utm_medium=' + encodeURIComponent(medium) + '&utm_campaign=' + encodeURIComponent(calc.id) : '';
  const vs = v.toString();
  return crPageUrl() + q + '#' + calc.id + (vs ? '/' + vs : '');
}
function crTitle(calc){ const h = calc.querySelector('.calc-head h2, h2'); return h ? h.textContent.trim() : document.title.split('|')[0].trim(); }
function crResult(calc){
  if(calc.id === 'accounting') return '';
  const el = calc.querySelector('.result .big, .big, .result b');
  const v = el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  return v && v !== '—' && v !== '-' && v.length < 60 ? v : '';
}
function crMessage(calc){
  const t = crTitle(calc), r = crResult(calc);
  return r ? crT('msg').replace('{t}', t).replace('{r}', r) : crT('msg0').replace('{t}', t);
}
function crToast(calc, msg){
  let t = calc.querySelector('.cr-toast');
  if(!t){ t = document.createElement('div'); t.className = 'cr-toast'; t.setAttribute('role', 'status'); calc.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(crToast.h); crToast.h = setTimeout(() => { t.hidden = true; }, 1800);
}
function crCopy(text, calc, okMsg){
  const done = () => crToast(calc, okMsg);
  if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(() => { window.prompt('', text); });
  else { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch(_) { window.prompt('', text); } ta.remove(); }
}
function crTrack(name, calc){ try { if(typeof window.gtag === 'function') window.gtag('event', name, {calculator_id: calc.id, site_language: pageLangCode()}); } catch(_) {} }
const CR_ICON = {
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c.3 2 2.5 4.3 5 5l1.3-1.3-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  copyr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h10l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>'
};
function crBar(calc){
  const bar = document.createElement('div'); bar.className = 'cr-share'; bar.dataset.crfor = calc.id;
  const rows = !!calc.querySelector('.result .rrow');   /* copy-result + reset only where there is a result box (not the keypad calculators) */
  bar.innerHTML = '<button type="button" class="cr-main" data-cr="share">' + CR_ICON.share + '<span>' + crT('share') + '</span></button>'
    + '<button type="button" data-cr="wa">' + CR_ICON.wa + '<span>' + crT('wa') + '</span></button>'
    + (rows ? '<button type="button" data-cr="cres">' + CR_ICON.copyr + '<span>' + crT('cres') + '</span></button>' : '')
    + '<button type="button" data-cr="copy">' + CR_ICON.link + '<span>' + crT('copy') + '</span></button>'
    + (calc.id === 'fx' ? '' : '<button type="button" data-cr="embed">' + CR_ICON.code + '<span>' + crT('embed') + '</span></button>')   /* no widget: ExchangeRate-API terms forbid redistribution */
    + '<button type="button" data-cr="print">' + CR_ICON.print + '<span>' + crT('print') + '</span></button>'
    + (rows ? '<button type="button" data-cr="save">' + CR_ICON.save + '<span>' + crM('save') + '</span></button>' : '')
    + (rows ? '<button type="button" data-cr="reset">' + CR_ICON.reset + '<span>' + crT('reset') + '</span></button>' : '')
    + '<div class="cr-pop" hidden><a data-cr="tg" target="_blank" rel="nofollow noopener">Telegram</a><a data-cr="li" target="_blank" rel="nofollow noopener">LinkedIn</a>'
    + '<a data-cr="fb" target="_blank" rel="nofollow noopener">Facebook</a><a data-cr="x" target="_blank" rel="nofollow noopener">X</a><a data-cr="mail">' + crT('email') + '</a>'
    + '<small>' + crT('priv') + '</small></div>';
  const sm = crShareMap(calc, crTitle(calc)), base = crPageUrl() + '#' + calc.id;
  bar.querySelectorAll('.cr-pop a[data-cr]').forEach(x => { if(sm[x.dataset.cr]) x.href = sm[x.dataset.cr](base); });
  const how = calc.querySelector(':scope > .how');
  if(how) calc.insertBefore(bar, how); else calc.appendChild(bar);
  crFavBtn(calc);
  if(rows){ const hp = document.createElement('div'); hp.className = 'cr-hist'; hp.dataset.crfor = calc.id; hp.hidden = true; bar.after(hp); crHistRender(calc); }
}
function crEmbedCode(calc){
  const lang = pageLangCode(), page = location.pathname.replace(/^\//, '') || 'index.html';
  const src = 'https://calcrely.com/' + page + '?embed=' + encodeURIComponent(calc.id);
  const href = 'https://calcrely.com/' + page + '#' + calc.id;
  const h = Math.min(1400, Math.max(420, Math.round(calc.getBoundingClientRect().height) + 70));
  const t = crTitle(calc).replace(/[<>"&]/g, '');
  return '<iframe src="' + src + '" title="' + t + ' — Calcrely" width="100%" height="' + h + '" style="border:0;max-width:760px;width:100%" loading="lazy"></iframe>\n'
    + '<p style="font:13px/1.4 sans-serif;margin:4px 0 0"' + (lang === 'ar' ? ' dir="rtl"' : '') + '>' + t + ' ' + crT('of') + ' <a href="' + href + '">Calcrely</a></p>';
}
function crEmbedModal(calc){
  let m = document.getElementById('crEmbed');
  if(!m){
    m = document.createElement('div'); m.id = 'crEmbed'; m.className = 'cr-modal'; m.hidden = true;
    m.innerHTML = '<div class="cr-box" role="dialog" aria-modal="true" aria-labelledby="crEmbedH"><button type="button" class="cr-x" data-crm="close" aria-label="' + crT('close') + '">×</button>'
      + '<h3 id="crEmbedH">' + crT('eh') + '</h3><p>' + crT('ep') + '</p><textarea id="crEmbedCode" readonly spellcheck="false" dir="ltr"></textarea>'
      + '<div class="cr-mact"><button type="button" class="cr-main" data-crm="copy">' + crT('ecopy') + '</button><a href="terms.html#embed" target="_blank" rel="noopener">' + crT('eterms') + '</a></div>'
      + '<a class="cr-wall" href="' + (pageLangCode() === 'ar' ? '/ar/widgets.html' : '/widgets.html') + '" target="_blank" rel="noopener">' + crT('ewall') + '</a></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      const a = e.target.closest('[data-crm]');
      if(e.target === m || (a && a.dataset.crm === 'close')){ m.hidden = true; return; }
      if(a && a.dataset.crm === 'copy'){ crCopy(document.getElementById('crEmbedCode').value, document.getElementById(m.dataset.calc) || document.body, crT('copied')); crTrack('embed_copy', {id: m.dataset.calc}); }
    });
    document.addEventListener('keydown', e => { if(e.key === 'Escape') m.hidden = true; });
  }
  m.dataset.calc = calc.id; document.getElementById('crEmbedCode').value = crEmbedCode(calc); m.hidden = false;
  const ta = document.getElementById('crEmbedCode'); ta.focus(); ta.select();
}
/* Print / save as PDF: only this calculator is printed, with the date and page address */
function crPrint(calc){
  const root = document.documentElement;
  document.querySelectorAll('.cr-ppath,.cr-ptarget').forEach(e => e.classList.remove('cr-ppath', 'cr-ptarget'));
  calc.classList.add('cr-ptarget');
  for(let e = calc.parentElement; e && e !== document.body; e = e.parentElement) e.classList.add('cr-ppath');
  let head = calc.querySelector(':scope > .cr-phead');
  if(!head){ head = document.createElement('p'); head.className = 'cr-phead'; calc.insertBefore(head, calc.firstChild); }
  let d; try { d = new Date().toLocaleDateString(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale(), {year: 'numeric', month: 'long', day: 'numeric'}); } catch(_) { d = new Date().toISOString().slice(0, 10); }
  head.textContent = crT('pfoot').replace('{d}', d) + ' ' + crPageUrl();
  const closed = [...calc.querySelectorAll('details:not([open])')]; closed.forEach(x => { x.open = true; });
  root.classList.add('cr-print');
  const done = () => { root.classList.remove('cr-print'); closed.forEach(x => { x.open = false; }); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  window.print();
}
/* ===== Copy result (as text) + Reset to default values (spec step 3) ===== */
function crVisible(el){ return !!(el && el.getClientRects().length); }
function crClean(t){ return (t || '').replace(/\s+/g, ' ').trim(); }
function crResultText(calc){
  const lines = [crTitle(calc)];
  const big = calc.querySelector('.bn-out'), bl = calc.querySelector('.bn-lbl');   /* big-number page: full result lives outside the rows */
  if(big && crVisible(big) && crClean(big.textContent) !== '—') lines.push((bl ? crClean(bl.textContent) + (pageLangCode() === 'zh' ? '：' : ': ') : '') + big.textContent.trim());
  calc.querySelectorAll('.result .rrow').forEach(r => {
    if(!crVisible(r) || lines.length > 25) return;
    const kids = [...r.children].filter(crVisible);
    const lab = kids.length > 1 ? crClean(kids[0].textContent) : '';
    const val = crClean(kids.length > 1 ? kids[kids.length - 1].textContent : r.textContent);
    if(!val || val === '—' || val === '-') return;
    lines.push(lab ? lab.replace(/[:：]\s*$/, '') + (pageLangCode() === 'zh' ? '：' : ': ') + val : val);
  });
  if(lines.length === 1) return crMessage(calc) + '\n' + crShareUrl(calc, 'copy_result');
  return lines.join('\n') + '\n' + crShareUrl(calc, 'copy_result');
}
/* Default values = the values on the page right after it loaded (before a shared link fills it in).
   Fields created later (e.g. added rows) fall back to their HTML default. */
const CR_DEF = new WeakMap();
function crSnap(){ document.querySelectorAll('main .calc[id]').forEach(c => crFields(c).forEach(el => { if(!CR_DEF.has(el)) CR_DEF.set(el, (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value); })); }
function crDefault(el){
  if(CR_DEF.has(el)) return CR_DEF.get(el);
  if(el.type === 'checkbox' || el.type === 'radio') return el.defaultChecked;
  if(el.tagName === 'SELECT'){ const d = [...el.options].find(o => o.defaultSelected) || el.options[0]; return d ? d.value : ''; }
  return el.defaultValue;
}
function crReset(calc){
  const fields = crFields(calc).filter(el => !el.disabled && !el.readOnly);
  const apply = el => {
    const d = crDefault(el);
    if(el.type === 'checkbox' || el.type === 'radio'){ if(el.checked === d) return; el.checked = d; }
    else { if(el.value === d) return; if(el.tagName === 'SELECT' && ![...el.options].some(o => o.value === d)) return; el.value = d; }
    el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true}));
  };
  fields.filter(el => el.tagName === 'SELECT').forEach(apply);   /* selects first: they can show/hide or rebuild other fields */
  fields.filter(el => el.tagName !== 'SELECT').forEach(apply);
  fields.filter(el => el.tagName === 'SELECT').forEach(apply);   /* again, in case a select was rebuilt by another field */
  calc.querySelectorAll('.cr-recv').forEach(x => x.remove());
  if(location.hash.indexOf('#' + calc.id + '/') === 0){ try { history.replaceState(null, '', location.pathname + location.search + '#' + calc.id); } catch(_) {} }
  crToast(calc, crT('rdone'));
}
function crOpen(url){ window.open(url, '_blank', 'noopener'); }
/* share targets; also used to give the pop-up links a real href (crawlable, Lighthouse) — clicks are still handled in crHandle */
function crShareMap(calc, msg){
  return {
    tg: u => 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(msg),
    li: u => 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u),
    fb: u => 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u) + '&hashtag=' + encodeURIComponent('#Calcrely'),
    x: u => 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(msg) + '&url=' + encodeURIComponent(u) + '&hashtags=Calcrely',
    mail: u => 'mailto:?subject=' + encodeURIComponent(crTitle(calc) + ' — Calcrely') + '&body=' + encodeURIComponent(msg + '\n' + u)
  };
}
function crHandle(btn){
  const bar = btn.closest('.cr-share'), calc = document.getElementById(bar.dataset.crfor); if(!calc) return;
  const k = btn.dataset.cr, msg = crMessage(calc), pop = bar.querySelector('.cr-pop');
  if(k === 'share'){
    const url = crShareUrl(calc, 'native');
    if(navigator.share && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)){ navigator.share({title: crTitle(calc), text: msg, url}).then(() => crTrack('share_native', calc)).catch(() => {}); }
    else pop.hidden = !pop.hidden;
    return;
  }
  if(k === 'wa'){ crOpen('https://wa.me/?text=' + encodeURIComponent(msg + ' ' + crShareUrl(calc, 'whatsapp'))); crTrack('share_whatsapp', calc); return; }
  if(k === 'copy'){ crCopy(crShareUrl(calc, 'copy'), calc, crT('copied')); crTrack('share_copy', calc); return; }
  if(k === 'embed'){ crEmbedModal(calc); crTrack('embed_open', calc); return; }
  if(k === 'cres'){ crCopy(crResultText(calc), calc, crT('rcopied')); crTrack('copy_result', calc); return; }
  if(k === 'reset'){ crReset(calc); crTrack('reset', calc); return; }
  if(k === 'save'){ crHistSave(calc); crTrack('save_result', calc); return; }
  if(k === 'print'){ crPrint(calc); crTrack('print', calc); return; }
  const map = crShareMap(calc, msg);
  if(map[k]){ const u = map[k](crShareUrl(calc, {tg: 'telegram', li: 'linkedin', fb: 'facebook', x: 'x', mail: 'email'}[k])); if(k === 'mail') location.href = u; else crOpen(u); crTrack('share_' + k, calc); pop.hidden = true; }
}
function crRestore(){
  let id = null, q = null;
  const m = /^#([A-Za-z][\w-]*)\/(.+)$/.exec(location.hash);
  if(m){ id = m[1]; q = new URLSearchParams(m[2]); }
  else { q = new URLSearchParams(location.search); id = q.get('c'); }   /* older ?c= links */
  if(!id) return;
  const calc = document.getElementById(id); if(!calc || !calc.classList.contains('calc')) return;
  const fields = crFields(calc); let n = 0;
  const apply = el => {
    if(!q.has(el.id) || CR_SKIP.has(el.id) || el.id.startsWith('utm_')) return;
    const v = q.get(el.id);
    if(el.type === 'checkbox') el.checked = v === '1';
    else if(el.tagName === 'SELECT'){ if(![...el.options].some(o => o.value === v)) return; el.value = v; }
    else el.value = v;
    el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); n++;
  };
  fields.filter(el => el.tagName === 'SELECT').forEach(apply);    /* selects first: they can show/hide other fields */
  fields.filter(el => el.tagName !== 'SELECT').forEach(apply);
  if(!n){ setTimeout(() => calc.scrollIntoView({block: 'start'}), 60); return; }
  calc.querySelectorAll('.cr-recv').forEach(x => x.remove());
  const note = document.createElement('p'); note.className = 'cr-recv'; note.textContent = '👋 ' + crT('recv');
  const head = calc.querySelector('.calc-head'); if(head) head.after(note); else calc.prepend(note);
  calc.classList.add('cr-flash'); setTimeout(() => calc.classList.remove('cr-flash'), 2400);
  setTimeout(() => calc.scrollIntoView({block: 'start'}), 60);
}
function crEmbedMode(){
  const id = new URLSearchParams(location.search).get('embed'); if(!id) return false;
  const calc = document.getElementById(id); if(!calc || !calc.classList.contains('calc') || id === 'fx') return false;   /* currency converter is never offered as a widget */
  document.documentElement.classList.add('cr-embed'); calc.classList.add('cr-target');
  let el = calc; while(el && el.parentElement && el.parentElement !== document.body){ el.parentElement.classList.add('cr-path'); el = el.parentElement; }
  if(el) el.classList.add('cr-path');
  const lang = pageLangCode(), page = location.pathname.replace(/^\//, '');
  const by = document.createElement('a'); by.className = 'cr-by'; by.target = '_blank'; by.rel = 'noopener';
  by.href = 'https://calcrely.com/' + page + '?utm_source=embed&utm_medium=iframe&utm_campaign=' + encodeURIComponent(id) + '#' + id;
  by.textContent = crT('by') + ' ↗'; calc.appendChild(by);
  document.querySelectorAll('a[href]').forEach(a => { if(!a.target) a.target = '_blank'; });
  // no analytics inside embeds (analytics.js does not run with ?embed=)
  return true;
}
/* ===== Favourites star + saved results / compare panel (added 13 Dec 2026) =====
   Kept only in this browser: calcrely-favs (via search.js) and calcrely-history (the field values and result rows you saved).
   Nothing is sent anywhere. Listed in privacy.html. */
const CR_MY = {
  en: {save: 'Save result', saved: 'Result saved — compare below', hist: 'Saved results', load: 'Load', del: 'Delete', clr: 'Clear all', note: 'Saved only in this browser; nothing is sent to us.', fav: 'Add to favourites', unfav: 'Remove from favourites', favd: 'Added to favourites', unfavd: 'Removed from favourites', loaded: 'Values loaded'},
  ar: {save: 'حفظ النتيجة', saved: 'تم حفظ النتيجة — قارنها بالأسفل', hist: 'النتائج المحفوظة', load: 'تحميل', del: 'حذف', clr: 'مسح الكل', note: 'تُحفظ في هذا المتصفح فقط، ولا يُرسل إلينا شيء.', fav: 'إضافة إلى المفضلة', unfav: 'إزالة من المفضلة', favd: 'أُضيفت إلى المفضلة', unfavd: 'أُزيلت من المفضلة', loaded: 'تم تحميل القيم'},
  de: {save: 'Ergebnis speichern', saved: 'Ergebnis gespeichert – unten vergleichen', hist: 'Gespeicherte Ergebnisse', load: 'Laden', del: 'Löschen', clr: 'Alle löschen', note: 'Nur in diesem Browser gespeichert; nichts wird an uns gesendet.', fav: 'Zu Favoriten hinzufügen', unfav: 'Aus Favoriten entfernen', favd: 'Zu Favoriten hinzugefügt', unfavd: 'Aus Favoriten entfernt', loaded: 'Werte geladen'},
  fr: {save: 'Enregistrer le résultat', saved: 'Résultat enregistré — comparez-le ci-dessous', hist: 'Résultats enregistrés', load: 'Charger', del: 'Supprimer', clr: 'Tout effacer', note: 'Enregistré uniquement dans ce navigateur ; rien ne nous est envoyé.', fav: 'Ajouter aux favoris', unfav: 'Retirer des favoris', favd: 'Ajouté aux favoris', unfavd: 'Retiré des favoris', loaded: 'Valeurs chargées'},
  es: {save: 'Guardar resultado', saved: 'Resultado guardado: compáralo abajo', hist: 'Resultados guardados', load: 'Cargar', del: 'Eliminar', clr: 'Borrar todo', note: 'Se guarda solo en este navegador; no nos llega nada.', fav: 'Añadir a favoritos', unfav: 'Quitar de favoritos', favd: 'Añadido a favoritos', unfavd: 'Quitado de favoritos', loaded: 'Valores cargados'},
  zh: {save: '保存结果', saved: '结果已保存——可在下方对比', hist: '已保存的结果', load: '载入', del: '删除', clr: '全部清除', note: '仅保存在此浏览器中，不会发送给我们。', fav: '加入收藏', unfav: '取消收藏', favd: '已加入收藏', unfavd: '已取消收藏', loaded: '已载入数值'},
  pt: {save: 'Salvar resultado', saved: 'Resultado salvo — compare abaixo', hist: 'Resultados salvos', load: 'Carregar', del: 'Excluir', clr: 'Limpar tudo', note: 'Salvo só neste navegador; nada é enviado para nós.', fav: 'Adicionar aos favoritos', unfav: 'Remover dos favoritos', favd: 'Adicionado aos favoritos', unfavd: 'Removido dos favoritos', loaded: 'Valores carregados'},
  hi: {save: 'नतीजा सेव करें', saved: 'नतीजा सेव हो गया — नीचे तुलना करें', hist: 'सेव किए गए नतीजे', load: 'लोड करें', del: 'हटाएँ', clr: 'सब हटाएँ', note: 'सिर्फ़ इसी ब्राउज़र में सेव होता है; हमें कुछ नहीं भेजा जाता।', fav: 'पसंदीदा में जोड़ें', unfav: 'पसंदीदा से हटाएँ', favd: 'पसंदीदा में जुड़ गया', unfavd: 'पसंदीदा से हट गया', loaded: 'मान लोड हो गए'},
  ru: {save: 'Сохранить результат', saved: 'Результат сохранён — сравните ниже', hist: 'Сохранённые результаты', load: 'Загрузить', del: 'Удалить', clr: 'Очистить всё', note: 'Хранится только в этом браузере; нам ничего не отправляется.', fav: 'Добавить в избранное', unfav: 'Убрать из избранного', favd: 'Добавлено в избранное', unfavd: 'Убрано из избранного', loaded: 'Значения загружены'}
};
function crM(k){ return (CR_MY[pageLangCode()] || CR_MY.en)[k]; }
const CR_HK = 'calcrely-history', CR_HMAX = 8, CR_HCALCS = 40;
function crHref(calc){ return (location.pathname.split('/').pop() || 'index.html') + '#' + calc.id; }
function crEsc(s){ return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function crFavBtn(calc){
  const my = window.CalcrelyMy, head = calc.querySelector('.calc-head');
  if(!my || !head || !my.known(crHref(calc))) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'cr-fav'; b.dataset.crfor = calc.id; b.innerHTML = CR_ICON.star;
  crFavState(b, my.isFav(crHref(calc))); head.appendChild(b);
}
function crFavState(b, on){ b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', crM(on ? 'unfav' : 'fav')); b.title = crM(on ? 'unfav' : 'fav'); }
function crHistAll(){ try { const o = JSON.parse(localStorage.getItem(CR_HK) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch(_) { return {}; } }
function crHistPut(o){
  const keys = Object.keys(o).filter(k => Array.isArray(o[k]) && o[k].length);
  keys.sort((a, b) => o[b][0].t - o[a][0].t).slice(CR_HCALCS).forEach(k => delete o[k]);   /* keep the 40 calculators used most recently */
  Object.keys(o).forEach(k => { if(!Array.isArray(o[k]) || !o[k].length) delete o[k]; });
  try { if(Object.keys(o).length) localStorage.setItem(CR_HK, JSON.stringify(o)); else localStorage.removeItem(CR_HK); return true; } catch(_) { return false; }
}
function crRows(calc){
  const out = [];
  calc.querySelectorAll('.result .rrow').forEach(r => {
    if(!crVisible(r) || out.length > 24) return;
    const kids = [...r.children].filter(crVisible);
    const lab = kids.length > 1 ? crClean(kids[0].textContent).replace(/[:：]\s*$/, '') : '';
    const val = crClean(kids.length > 1 ? kids[kids.length - 1].textContent : r.textContent);
    if(val && val !== '—' && val !== '-') out.push([lab, val]);
  });
  return out;
}
function crHistSave(calc){
  const rows = crRows(calc); if(!rows.length) return;
  const v = {}; crFields(calc).forEach(el => { const x = el.type === 'checkbox' || el.type === 'radio' ? (el.checked ? '1' : '0') : el.value; if(String(x).length < 200) v[el.id] = x; });
  const o = crHistAll(), k = crHref(calc), list = Array.isArray(o[k]) ? o[k] : [];
  list.unshift({t: Date.now(), v, r: rows}); o[k] = list.slice(0, CR_HMAX);
  crHistPut(o); crHistRender(calc); crToast(calc, crM('saved'));
}
function crHistLoad(calc, e){
  const fields = crFields(calc).filter(el => !el.disabled && !el.readOnly);
  const apply = el => {
    const has = Object.prototype.hasOwnProperty.call(e.v, el.id), d = crDefault(el);
    if(el.type === 'checkbox' || el.type === 'radio'){ const want = has ? e.v[el.id] === '1' : d; if(el.checked === want) return; el.checked = want; }
    else { const want = has ? e.v[el.id] : d; if(el.value === want) return; if(el.tagName === 'SELECT' && ![...el.options].some(o => o.value === want)) return; el.value = want; }
    el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true}));
  };
  fields.filter(el => el.tagName === 'SELECT').forEach(apply);
  fields.filter(el => el.tagName !== 'SELECT').forEach(apply);
  fields.filter(el => el.tagName === 'SELECT').forEach(apply);
  crToast(calc, crM('loaded'));
}
function crHistRender(calc){
  const box = calc.querySelector('.cr-hist'); if(!box) return;
  const list = crHistAll()[crHref(calc)] || [];
  if(!list.length){ box.hidden = true; box.innerHTML = ''; return; }
  const lang = pageLangCode(), loc = lang === 'en' ? 'en-GB' : (lang === 'ar' ? 'ar-u-nu-latn' : lang);
  const when = t => { try { return new Intl.DateTimeFormat(loc, {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}).format(new Date(t)); } catch(_) { return ''; } };
  const labels = []; list.forEach(e => (e.r || []).forEach(([l]) => { if(!labels.includes(l)) labels.push(l); }));
  const val = (e, l) => { const x = (e.r || []).find(r => r[0] === l); return x ? x[1] : '—'; };
  const dir = s => /[\u0590-\u08ff]/.test(s) ? 'auto' : 'ltr';
  let h = '<div class="cr-hist-h"><b>' + crEsc(crM('hist')) + ' <span dir="ltr">(' + list.length + ')</span></b><button type="button" data-cr="hclr">' + crEsc(crM('clr')) + '</button></div>'
    + '<div class="cr-hist-tw"><table class="cr-hist-t"><thead><tr><th scope="col"></th>';
  list.forEach((e, i) => { h += '<th scope="col"><span class="cr-hist-n" dir="ltr">#' + (list.length - i) + '</span> <span class="cr-hist-d">' + crEsc(when(e.t)) + '</span><span class="cr-hist-a">'
    + '<button type="button" data-cr="hload" data-i="' + i + '">' + crEsc(crM('load')) + '</button><button type="button" data-cr="hdel" data-i="' + i + '" aria-label="' + crEsc(crM('del')) + '" title="' + crEsc(crM('del')) + '">×</button></span></th>'; });
  h += '</tr></thead><tbody>';
  labels.forEach(l => {
    const first = val(list[0], l);
    h += '<tr><th scope="row">' + crEsc(l) + '</th>' + list.map((e, i) => { const x = val(e, l); return '<td dir="' + dir(x) + '"' + (i && x !== first ? ' class="cr-diff"' : '') + '>' + crEsc(x) + '</td>'; }).join('') + '</tr>';
  });
  h += '</tbody></table></div><p class="cr-hist-note">' + crEsc(crM('note')) + '</p>';
  box.innerHTML = h; box.hidden = false;
}
function crMyHandle(btn){
  const calc = document.getElementById((btn.closest('[data-crfor]') || {}).dataset.crfor || btn.dataset.crfor); if(!calc) return;
  if(btn.classList.contains('cr-fav')){ const my = window.CalcrelyMy; if(!my) return; const on = my.toggleFav(crHref(calc)); crFavState(btn, on); crToast(calc, crM(on ? 'favd' : 'unfavd')); crTrack(on ? 'fav_add' : 'fav_remove', calc); return; }
  const k = btn.dataset.cr, o = crHistAll(), key = crHref(calc), list = o[key] || [], i = Number(btn.dataset.i);
  if(k === 'hload' && list[i]){ crHistLoad(calc, list[i]); return; }
  if(k === 'hdel' && list[i]){ list.splice(i, 1); o[key] = list; crHistPut(o); crHistRender(calc); return; }
  if(k === 'hclr'){ delete o[key]; crHistPut(o); crHistRender(calc); }
}
window.addEventListener('storage', e => { if(e.key === CR_HK) document.querySelectorAll('main .calc[id]').forEach(crHistRender); });
function crInit(){
  const calcs = [...document.querySelectorAll('main .calc[id]')];
  if(!calcs.length) return;
  const embed = crEmbedMode();
  if(!embed) calcs.forEach(crBar);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.cr-share [data-cr]');
    if(b){ e.preventDefault(); crHandle(b); return; }
    const m = e.target.closest && e.target.closest('.cr-fav, .cr-hist [data-cr]');
    if(m){ e.preventDefault(); crMyHandle(m); return; }
    document.querySelectorAll('.cr-pop:not([hidden])').forEach(p => { if(!p.parentElement.contains(e.target)) p.hidden = true; });
  });
}
window.addEventListener('DOMContentLoaded', crInit);
window.addEventListener('load', () => setTimeout(() => { crSnap(); crRestore(); }, 80));
window.addEventListener('hashchange', () => { if(/^#[A-Za-z][\w-]*\//.test(location.hash)) crRestore(); });
document.addEventListener('numera:languagechange', () => {
  if(document.documentElement.classList.contains('cr-embed')) return;
  document.querySelectorAll('.cr-share, .cr-hist, .cr-fav').forEach(b => b.remove());
  const m = document.getElementById('crEmbed'); if(m) m.remove();
  document.querySelectorAll('main .calc[id]').forEach(crBar);
});

/* ===== Ovulation calculator (ovulation-calculator.html, id="ov") — added 12 Dec 2026 =====
   Method (ACOG): ovulation ≈ 14 days before the next period = LMP + cycle − 14; fertile window = 5 days before
   ovulation to 1 day after; next period = LMP + cycle; due date if conceived = LMP + 280 + (cycle − 28). */
function ovLocale(){ const l = pageLangCode(); return l === 'en' ? 'en-GB' : (l === 'ar' ? 'ar-u-nu-latn' : l); }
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

/* ===== Random number generator + random picker (random-number-generator.html, ids "rng", "pick") — 12 Dec 2026 =====
   Uses crypto.getRandomValues with rejection sampling (no modulo bias). Runs only when the button is pressed. */
function rngInt(n){                       // uniform integer in [0, n)
  const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while(a[0] >= lim);
  return a[0] % n;
}
function rngShow(id, text, err){ const o = $(id); if(!o) return; o.textContent = text; o.classList.toggle('rng-err', !!err); }
function rngGo(){
  if(!$('rngMin')) return;
  const lo = Math.ceil(parseFloat($('rngMin').value)), hi = Math.floor(parseFloat($('rngMax').value));
  const cnt = Math.floor(parseFloat($('rngCount').value)), uniq = $('rngUnique').checked, sort = $('rngSort').checked;
  const out = $('rngOut'), M = k => (out && out.dataset[k]) || k;
  if(!isFinite(lo) || !isFinite(hi) || hi < lo || hi - lo > 1e9) return rngShow('rngOut', M('errRange'), true);
  if(!(cnt >= 1 && cnt <= 1000)) return rngShow('rngOut', M('errCount'), true);
  const span = hi - lo + 1;
  if(uniq && cnt > span) return rngShow('rngOut', M('errUnique'), true);
  let res = [];
  if(uniq){ const seen = new Set(); while(res.length < cnt){ const x = lo + rngInt(span); if(!seen.has(x)){ seen.add(x); res.push(x); } } }
  else for(let i = 0; i < cnt; i++) res.push(lo + rngInt(span));
  if(sort) res.sort((a, b) => a - b);
  rngShow('rngOut', res.join(', '));
}
function pickGo(){
  if(!$('pickList')) return;
  const items = $('pickList').value.split(/\r?\n|,|،/).map(s => s.trim()).filter(Boolean);
  const cnt = Math.floor(parseFloat($('pickCount').value)), out = $('pickOut'), M = k => (out && out.dataset[k]) || k;
  if(!items.length) return rngShow('pickOut', M('errEmpty'), true);
  if(!(cnt >= 1) || cnt > items.length) return rngShow('pickOut', M('errCount'), true);
  const a = items.slice();
  for(let i = a.length - 1; i > 0; i--){ const j = rngInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }   // Fisher–Yates
  rngShow('pickOut', a.slice(0, cnt).join(' · '));
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#rngGo, #pickGo');
  if(b){ e.preventDefault(); (b.id === 'rngGo' ? rngGo : pickGo)(); }
});
window.addEventListener('DOMContentLoaded', () => { if($('rngMin')) rngGo(); if($('pickList')) pickGo(); });

/* ===== Batch: sleep, password, roman numerals, number bases, prime factors, time durations, week number — 12 Dec 2026 =====
   Each tool listens on its own ids and does nothing on pages that lack them. */
function nwShow(id, text, err){ const o = $(id); if(!o) return; o.textContent = text; o.classList.toggle('rng-err', !!err); }
function nwMsg(id, k){ const o = $(id); return (o && o.dataset[k]) || k; }
function nwLoc(){ return ovLocale(); }
function nwNum(x, d){ return new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {maximumFractionDigits: d == null ? 2 : d}).format(x); }

/* Sleep cycles (NINDS: first REM about 90 minutes after falling asleep; CDC: adults 18–60 need 7 or more hours). */
function sleepCalc(){
  if(!$('sleepTime')) return;
  const t = $('sleepTime').value, lat = Math.round(get('sleepLatency')), mode = $('sleepMode').value, ul = $('sleepList');
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if(!m || !(lat >= 0 && lat <= 120)){ nwShow('sleepBest', nwMsg('sleepBest', 'err'), true); if(ul) ul.innerHTML = ''; return; }
  const base = (+m[1]) * 60 + (+m[2]);
  const fmt = mins => { const x = ((mins % 1440) + 1440) % 1440; return new Intl.DateTimeFormat(nwLoc(), {hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone:'UTC'}).format(new Date(Date.UTC(2026, 0, 1, Math.floor(x / 60), x % 60))); };
  const at = n => mode === 'wake' ? base - lat - n * 90 : base + lat + n * 90;
  nwShow('sleepBest', fmt(at(6)) + '  ·  ' + fmt(at(5)));
  if(ul){
    ul.innerHTML = '';
    [6, 5, 4, 3].forEach(n => {
      const li = document.createElement('li');
      li.textContent = fmt(at(n)) + ' — ' + n + ' ' + (ul.dataset.cycles || 'cycles') + ' · ' + nwNum(n * 1.5, 1) + ' ' + (ul.dataset.h || 'h');
      if(n >= 5) li.className = 'sleep-best';
      ul.appendChild(li);
    });
  }
}

/* Password generator: crypto.getRandomValues + rejection sampling (rngInt); every chosen character set appears at least once. */
const PW_SETS = {pwLower: 'abcdefghijklmnopqrstuvwxyz', pwUpper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', pwDigits: '0123456789', pwSymbols: '!@#$%^&*()-_=+[]{};:,.?/~'};
function pwGo(){
  if(!$('pwLen')) return;
  const len = Math.floor(get('pwLen')), noAmb = $('pwNoAmb').checked;
  const sets = Object.keys(PW_SETS).filter(k => $(k).checked).map(k => noAmb ? PW_SETS[k].replace(/[0O1lI|]/g, '') : PW_SETS[k]);
  if(!sets.length){ nwShow('pwOut', nwMsg('pwOut', 'errNone'), true); setT('pwBits', '—'); setT('pwStrength', '—'); return; }
  if(!(len >= Math.max(4, sets.length) && len <= 128)){ nwShow('pwOut', nwMsg('pwOut', 'errLen'), true); setT('pwBits', '—'); setT('pwStrength', '—'); return; }
  const pool = sets.join(''); let pw;
  do { pw = ''; for(let i = 0; i < len; i++) pw += pool[rngInt(pool.length)]; } while(!sets.every(s => [...pw].some(c => s.includes(c))));
  nwShow('pwOut', pw);
  const bits = len * Math.log2(pool.length), st = $('pwStrength');
  setT('pwBits', nwNum(Math.floor(bits), 0));
  const lv = len < 8 ? 'weak' : (len < 15 || bits < 60) ? 'fair' : bits < 100 ? 'strong' : 'vstrong';
  if(st){ st.textContent = st.dataset[lv] || lv; st.dataset.level = lv; }
}
function pwCopy(){
  const o = $('pwOut'), b = $('pwCopy'); if(!o || o.classList.contains('rng-err')) return;
  const done = () => { if(b){ const t = b.textContent; b.textContent = b.dataset.done || '✓'; setTimeout(() => { b.textContent = t; }, 1500); } };
  if(navigator.clipboard) navigator.clipboard.writeText(o.textContent).then(done, done); else done();
}

/* Roman numerals (standard subtractive form, 1–3999). */
const ROM = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
function toRoman(n){ let s = '', parts = []; for(const [v, r] of ROM){ while(n >= v){ s += r; n -= v; parts.push(r + ' = ' + v); } } return [s, parts]; }
function fromRoman(s){
  const V = {I:1,V:5,X:10,L:50,C:100,D:500,M:1000}; let n = 0;
  for(let i = 0; i < s.length; i++){ const a = V[s[i]], b = V[s[i + 1]] || 0; n += a < b ? -a : a; }
  return toRoman(n)[0] === s ? n : null;             // reject non-standard forms such as IIII or VX
}
function romanCalc(){
  if(!$('romIn')) return;
  const raw = $('romIn').value.trim().toUpperCase().replace(/\s+/g, '');
  if(/^\d+$/.test(raw)){
    const n = parseInt(raw, 10);
    if(n < 1 || n > 3999){ nwShow('romOut', nwMsg('romOut', 'errRange'), true); setT('romSteps', '—'); return; }
    const [r, parts] = toRoman(n); nwShow('romOut', r); setT('romSteps', parts.join(' + ').replace(/ = (\d+)/g, ' ($1)')); return;
  }
  if(/^[IVXLCDM]+$/.test(raw)){
    const n = fromRoman(raw);
    if(n == null){ nwShow('romOut', nwMsg('romOut', 'errForm'), true); setT('romSteps', '—'); return; }
    nwShow('romOut', String(n)); setT('romSteps', toRoman(n)[1].join(' + ')); return;
  }
  nwShow('romOut', nwMsg('romOut', 'errChars'), true); setT('romSteps', '—');
}

/* Number bases 2–36 with BigInt (any size, negative numbers allowed). */
const NB_DIG = '0123456789abcdefghijklmnopqrstuvwxyz';
function nbParse(s, b){
  s = s.trim().toLowerCase().replace(/[\s_]/g, ''); let neg = false;
  if(s.startsWith('-')){ neg = true; s = s.slice(1); }
  if(b === 16) s = s.replace(/^0x/, ''); if(b === 2) s = s.replace(/^0b/, ''); if(b === 8) s = s.replace(/^0o/, '');
  if(!s) return null; let n = 0n; const B = BigInt(b);
  for(const c of s){ const d = NB_DIG.indexOf(c); if(d < 0 || d >= b) return null; n = n * B + BigInt(d); }
  return neg ? -n : n;
}
function nbFmt(n, b){ return (n < 0n ? '-' + (-n).toString(b) : n.toString(b)).toUpperCase(); }
function nbCalc(){
  if(!$('nbIn')) return;
  const from = Math.floor(get('nbFrom')), to = Math.floor(get('nbTo'));
  const ids = ['nbBin', 'nbOct', 'nbDec', 'nbHex', 'nbCustom'];
  if(!(from >= 2 && from <= 36) || !(to >= 2 && to <= 36)){ nwShow('nbMsg', nwMsg('nbMsg', 'errBase'), true); ids.forEach(i => setT(i, '—')); return; }
  const n = nbParse($('nbIn').value, from);
  if(n == null){ nwShow('nbMsg', nwMsg('nbMsg', 'errDigits').replace('{b}', from), true); ids.forEach(i => setT(i, '—')); return; }
  nwShow('nbMsg', '');
  setT('nbBin', nbFmt(n, 2)); setT('nbOct', nbFmt(n, 8)); setT('nbDec', n.toString(10)); setT('nbHex', nbFmt(n, 16)); setT('nbCustom', nbFmt(n, to));
}

/* Prime factorization by trial division (2 … 10^12). */
/* Prime factorization / factor calculator (upgraded 12 Dec 2026): BigInt, n < 10^20 — trial division + Miller–Rabin + Pollard rho (Brent) */
function pfPow(b, e, m){ let r = 1n; b %= m; while(e > 0n){ if(e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function pfIsPrime(n){
  if(n < 2n) return false;
  for(const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]){ if(n === p) return true; if(n % p === 0n) return false; }
  let d = n - 1n, s = 0; while(!(d & 1n)){ d >>= 1n; s++; }
  for(const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]){ /* deterministic below 3.3·10^24 */
    let x = pfPow(a, d, n); if(x === 1n || x === n - 1n) continue; let comp = true;
    for(let r = 1; r < s; r++){ x = x * x % n; if(x === n - 1n){ comp = false; break; } }
    if(comp) return false;
  }
  return true;
}
function pfGcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a < 0n ? -a : a; }
function pfRho(n){
  if(n % 2n === 0n) return 2n;
  for(let c = 1n; ; c++){
    let y = 2n, x = 2n, g = 1n, q = 1n, ys = 2n, r = 1, m = 64; const f = v => (v * v + c) % n;
    do { x = y; for(let i = 0; i < r; i++) y = f(y); let k = 0;
      while(k < r && g === 1n){ ys = y; const lim = Math.min(m, r - k); for(let i = 0; i < lim; i++){ y = f(y); q = q * (x > y ? x - y : y - x) % n; } g = pfGcd(q, n); k += m; }
      r *= 2; } while(g === 1n && r < (1 << 22));
    if(g === n){ do { ys = f(ys); g = pfGcd(x > ys ? x - ys : ys - x, n); } while(g === 1n); }
    if(g !== n && g !== 1n) return g;
  }
}
function pfFactor(n){
  const F = new Map(), add = (p, k) => F.set(p, (F.get(p) || 0) + k);
  for(let p = 2n; p < 1000n && p * p <= n; p += (p === 2n ? 1n : 2n)){ let k = 0; while(n % p === 0n){ n /= p; k++; } if(k) add(p, k); }
  const st = n > 1n ? [n] : [];
  while(st.length){ const m = st.pop(); if(m === 1n) continue; if(pfIsPrime(m)){ add(m, 1); continue; } const d = pfRho(m); st.push(d, m / d); }
  return [...F.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}
function pfCalc(){
  if(!$('pfIn')) return;
  const raw = $('pfIn').value.replace(/[\s,٬.'’\u00a0\u202f]/g, '');
  const ids = ['pfPrime', 'pfFactors', 'pfDivCount', 'pfDivisors', 'pfSum', 'pfType', 'pfPairs'];
  if(!/^\d{1,20}$/.test(raw) || BigInt(raw) < 2n){ nwShow('pfMsg', nwMsg('pfMsg', 'err'), true); ids.forEach(i => setT(i, '—')); return; }
  nwShow('pfMsg', '');
  const n0 = BigInt(raw), f = pfFactor(n0);
  const sup = k => String(k).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  const box = $('pfPrime');
  if(box) box.textContent = (f.length === 1 && f[0][1] === 1) ? (box.dataset.yes || 'prime') : (box.dataset.no || 'composite');
  setT('pfFactors', f.map(([p, k]) => p.toString() + (k > 1 ? sup(k) : '')).join(' × '));
  const cnt = f.reduce((a, [, k]) => a * (k + 1), 1); setT('pfDivCount', String(cnt));
  const sig = f.reduce((a, [p, k]) => a * ((p ** BigInt(k + 1) - 1n) / (p - 1n)), 1n); setT('pfSum', sig.toString());
  const t = $('pfType'); if(t){ const ex = sig - 2n * n0; t.textContent = (ex === 0n ? t.dataset.p : ex > 0n ? t.dataset.a : t.dataset.d) || ''; }
  if(cnt <= 1000){
    let d = [1n]; f.forEach(([p, k]) => { const nx = []; d.forEach(x => { let m = 1n; for(let i = 0; i <= k; i++){ nx.push(x * m); m *= p; } }); d = nx; });
    d.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    setT('pfDivisors', d.join(', '));
    setT('pfPairs', d.slice(0, Math.ceil(d.length / 2)).map(x => x.toString() + ' × ' + (n0 / x).toString()).join(', '));
  } else { setT('pfDivisors', nwMsg('pfDivisors', 'many')); setT('pfPairs', nwMsg('pfPairs', 'many')); }
}

/* Time durations: add / subtract h:m:s, and decimal hours ⇄ hours and minutes. */
function durCalc(){
  if(!$('durH1')) return;
  const s1 = get('durH1') * 3600 + get('durM1') * 60 + get('durS1'), s2 = get('durH2') * 3600 + get('durM2') * 60 + get('durS2');
  let t = Math.round($('durOp').value === 'sub' ? s1 - s2 : s1 + s2); const neg = t < 0; t = Math.abs(t);
  const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60, p = x => String(x).padStart(2, '0');
  setT('durRes', (neg ? '−' : '') + h + ':' + p(m) + ':' + p(s));
  const dd = Math.floor(h / 24), o = $('durDays');
  if(o) o.textContent = dd ? (neg ? '−' : '') + dd + ' ' + (o.dataset.d || 'd') + ' ' + (h % 24) + ':' + p(m) + ':' + p(s) : '—';
  setT('durHours', (neg ? '−' : '') + nwNum(t / 3600, 4)); setT('durMins', (neg ? '−' : '') + nwNum(t / 60, 2)); setT('durSecs', (neg ? '−' : '') + nwNum(t, 0));
  const dec = get('durDec'), dm = Math.round(Math.abs(dec) * 60), o2 = $('durDecOut');
  if(o2) o2.textContent = (dec < 0 ? '−' : '') + Math.floor(dm / 60) + ' ' + (o2.dataset.h || 'h') + ' ' + (dm % 60) + ' ' + (o2.dataset.m || 'min') + '  (' + Math.floor(dm / 60) + ':' + p(dm % 60) + ')';
  setT('durDecMin', nwNum(dm, 0));
}
/* Time page upgrade (17 Dec 2026): time between two clock times (overnight, unpaid break, decimal hours) and clock time +/- duration. */
function twMins(v){ const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : NaN; }
function twCalc(){
  if(!$('twStart')) return;
  const a = twMins($('twStart').value), b = twMins($('twEnd').value), br = $('twBreak').value === '' ? 0 : get('twBreak'), note = $('twNote');
  if(note) note.textContent = '';
  if(isNaN(a) || isNaN(b) || !(br >= 0)){ ['twOut', 'twDec', 'twMin'].forEach(i => setT(i, '—')); return; }
  const night = b < a, t = (night ? b + 1440 : b) - a - br;
  if(t < 0){ ['twOut', 'twDec', 'twMin'].forEach(i => setT(i, '—')); return; }
  const h = Math.floor(t / 60), m = Math.round(t % 60);
  setT('twOut', h + ' ' + tr('twH') + ' ' + m + ' ' + tr('twM') + '  (' + h + ':' + String(m).padStart(2, '0') + ')');
  setT('twDec', nwNum(t / 60, 2)); setT('twMin', nwNum(t, 0));
  if(night && note) note.textContent = tr('twNight');
}
function tmCalc(){
  if(!$('tmTime')) return;
  const a = twMins($('tmTime').value), h = $('tmH').value === '' ? 0 : get('tmH'), mi = $('tmM').value === '' ? 0 : get('tmM');
  if(isNaN(a) || !(h >= 0) || !(mi >= 0)){ setT('tmOut', '—'); return; }
  const d = Math.round(h * 60 + mi), t = $('tmOp').value === 'sub' ? a - d : a + d;
  const day = Math.floor(t / 1440), r = ((t % 1440) + 1440) % 1440, hh = Math.floor(r / 60), mm = r % 60, p = x => String(x).padStart(2, '0');
  let out = p(hh) + ':' + p(mm);
  if(pageLangCode() === 'en') out += ' (' + ((hh + 11) % 12 + 1) + ':' + p(mm) + (hh < 12 ? ' AM' : ' PM') + ')';
  if(day === 1) out += ' — ' + tr('tmNext'); else if(day === -1) out += ' — ' + tr('tmPrev');
  const dn = n => pageLangCode() !== 'ar' ? String(n) : n <= 10 ? n + ' أيام' : n + ' يومًا';   /* n >= 2 here */
  if(day > 1) out += ' — ' + tr('tmLater').replace('{n}', dn(day)); else if(day < -1) out += ' — ' + tr('tmEarlier').replace('{n}', dn(-day));
  setT('tmOut', out);
}

/* Week number (ISO 8601: weeks start on Monday; week 1 contains the year's first Thursday) and day of the year. */
function wkCalc(){
  if(!$('wkDate')) return;
  const v = $('wkDate').value, ids = ['wkDay', 'wkIso', 'wkDoy', 'wkLeft', 'wkQ'];
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){ ids.forEach(i => setT(i, '—')); return; }
  const d = new Date(v + 'T00:00:00Z'), y = d.getUTCFullYear(), day = 86400000;
  const doy = Math.round((d - Date.UTC(y, 0, 1)) / day) + 1, len = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  const th = new Date(d.getTime() + (3 - (d.getUTCDay() + 6) % 7) * day), wy = th.getUTCFullYear();
  const week = Math.floor(Math.round((th - Date.UTC(wy, 0, 1)) / day) / 7) + 1;
  const o = $('wkIso'), oD = $('wkDoy');
  setT('wkDay', new Intl.DateTimeFormat(nwLoc(), {weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(d));
  if(o) o.textContent = (o.dataset.tpl || 'Week {w} of {y}').replace('{w}', week).replace('{y}', wy);
  if(oD) oD.textContent = (oD.dataset.tpl || '{d} of {n}').replace('{d}', doy).replace('{n}', len);
  setT('wkLeft', String(len - doy)); setT('wkQ', 'Q' + (Math.floor(d.getUTCMonth() / 3) + 1));
}
function nwInit(){
  const w = $('wkDate'); if(w && !w.value) w.value = new Date().toISOString().slice(0, 10);
  sleepCalc(); romanCalc(); nbCalc(); pfCalc(); durCalc(); twCalc(); tmCalc(); wkCalc(); if($('pwLen')) pwGo();
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^sleep/.test(id)) sleepCalc(); else if(/^rom/.test(id)) romanCalc(); else if(/^nb/.test(id)) nbCalc();
  else if(/^pf/.test(id)) pfCalc(); else if(/^dur/.test(id)) durCalc(); else if(/^tw/.test(id)) twCalc(); else if(/^tm/.test(id)) tmCalc(); else if(/^wk/.test(id)) wkCalc(); else if(/^pw/.test(id) && id !== 'pwOut') pwGo();
}));
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#pwGo, #pwCopy');
  if(b){ e.preventDefault(); (b.id === 'pwGo' ? pwGo : pwCopy)(); }
});
document.addEventListener('numera:languagechange', () => { sleepCalc(); wkCalc(); durCalc(); });
window.addEventListener('DOMContentLoaded', nwInit);

/* ===== Batch 3: AC BTU, period, car loan, IP subnet, time zones, logarithm — 12 Dec 2026 ===== */
/* AC size (ENERGY STAR room AC chart: square feet → BTU/h; shade −10 %, sunny +10 %, +600 per person above 2, kitchen +4000). */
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

/* Next periods (NHS: cycles usually 21–35 days, periods last 2–7 days; ovulation about 14 days before the next period). */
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

/* Period upgrade (17 Dec 2026): average cycle from up to 6 past start dates; 21–35 days = NHS usual range (cited on the page). */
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
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#pdaUse'); if(!b || !$('pdCycle')) return;
  const last = [...[1, 2, 3, 4, 5, 6].map(i => $('pdaD' + i) && $('pdaD' + i).value).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v || ''))].sort().pop();
  $('pdCycle').value = b.dataset.v; if(last && $('pdLmp')) $('pdLmp').value = last;
  pdCalc(); $('pdCycle').dispatchEvent(new Event('input', {bubbles: true}));
  const top = $('pdLmp') && $('pdLmp').closest('.calc'); if(top && top.scrollIntoView) top.scrollIntoView({behavior: 'smooth', block: 'start'});
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^pdaD\d$/.test(e.target.id || '')) pdaCalc(); }));
document.addEventListener('numera:languagechange', pdaCalc); document.addEventListener('DOMContentLoaded', pdaCalc);
/* Car loan: reducing balance (annuity with optional final/balloon payment) or flat rate (profit on the full financed amount for the whole term). */
function alPay(P, r, n, B){ return r === 0 ? (P - B) / n : (P - B / Math.pow(1 + r, n)) * r / (1 - Math.pow(1 + r, -n)); }
function alApr(P, M, n, B){
  const pv = r => r === 0 ? M * n + B : M * (1 - Math.pow(1 + r, -n)) / r + B / Math.pow(1 + r, n);
  if(pv(0) <= P) return 0;
  let lo = 0, hi = 1; for(let i = 0; i < 100; i++){ const mid = (lo + hi) / 2; if(pv(mid) > P) lo = mid; else hi = mid; }
  return (lo + hi) / 2 * 1200;
}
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

/* IPv4 subnet (RFC 4632 CIDR; RFC 1918 private ranges; RFC 3021 /31 point-to-point links). */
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

/* Time zones (IANA tz database through the browser's Intl API; daylight saving handled automatically). */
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

/* Logarithm (NIST DLMF §4.2: log_b x = ln x / ln b, for x > 0, b > 0, b ≠ 1). */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^btu/.test(id)) btuCalc(); else if(/^pd/.test(id)) pdCalc(); else if(/^al[A-Z]/.test(id)) alCalc();
  else if(/^ip[A-Z]/.test(id)) ipCalc(); else if(/^tz/.test(id)) tzCalc(); else if(/^lg/.test(id)) lgCalc();
}));
document.addEventListener('numera:languagechange', () => { btuCalc(); pdCalc(); alCalc(); ipCalc(); tzCalc(); lgCalc(); });
window.addEventListener('DOMContentLoaded', b3Init);

/* ===== Batch 4: percent error, half-life, rounding, scientific notation, dice, protein, pregnancy weight gain, rent vs buy, shoe size — 12 Dec 2026 ===== */
const B4P10 = n => 10n ** BigInt(n);
const B4SUP = s => String(s).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
function b4Dec(){ return nwNum(1.5, 1).replace(/[\d\u200e\u200f\u061c\s]/g, '') || '.'; }
function b4Fail(ids, msg, k){ ids.forEach(i => setT(i, '—')); if(msg) msg.textContent = (msg.dataset && msg.dataset[k]) || ''; }
function b4Ok(msg){ if(msg) msg.textContent = ''; }
function b4Fix(x, d){ return new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: d, maximumFractionDigits: d}).format(x); }
function b4G(y){
  if(!isFinite(y)) return '—';
  const a = Math.abs(y);
  if(y !== 0 && (a < 1e-6 || a >= 1e15)){ const p = y.toExponential(5).split('e'); return nwNum(+p[0], 5) + ' × 10' + B4SUP(+p[1]); }
  return nwNum(y, a >= 1000 ? 2 : a >= 1 ? 4 : 8);
}
function b4In(id){ const e = $(id); if(!e) return NaN; const s = String(e.value).trim().replace(',', '.'); return s === '' ? NaN : Number(s); }
/* Exact decimal parsing: value = (neg ? -1 : 1) * D * 10^-k, D a BigInt. Accepts 1,5 / 3.45e-4 / 3.45 × 10^-4 / 3.45×10⁻⁴. */
function b4Parse(s){
  s = String(s == null ? '' : s).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => '0123456789-+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(c)]);
  s = s.replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-').replace(/[×xX·*]10\^?([+-]?\d+)$/, 'e$1');
  if(s.includes(',') && !s.includes('.') && (s.match(/,/g) || []).length === 1) s = s.replace(',', '.'); else s = s.replace(/,/g, '');
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d{1,4}))?$/);
  if(!m || ((m[2] || '') + (m[3] || '')) === '') return null;
  const fp = m[3] || ''; let D = BigInt(((m[2] || '') + fp) || '0'), k = fp.length - parseInt(m[4] || '0', 10);
  if(k < 0){ D *= B4P10(-k); k = 0; }
  return {neg: m[1] === '-' && D !== 0n, D, k};
}
/* integer quotient of X / div (X >= 0) rounded with mode: hu half away from zero, he half to even (NIST SP 811 B.7.1), up ceiling, dn floor, tr truncate */
function b4Q(neg, X, div, mode){
  let Q = X / div; const R = X % div;
  if(R !== 0n){
    const t = 2n * R; let inc = false;
    if(mode === 'hu') inc = t >= div; else if(mode === 'he') inc = t > div || (t === div && Q % 2n === 1n);
    else if(mode === 'up') inc = !neg; else if(mode === 'dn') inc = neg;
    if(inc) Q += 1n;
  }
  return Q;
}
function b4RoundQ(p, q, mode){
  if(p.k <= q) return {neg: p.neg, D: p.D * B4P10(q - p.k), k: q};
  const Q = b4Q(p.neg, p.D, B4P10(p.k - q), mode);
  return {neg: p.neg && Q !== 0n, D: Q, k: q};
}
function b4Str(p, dec){
  let D = p.D, k = p.k; if(k < 0){ D *= B4P10(-k); k = 0; }
  let s = D.toString(); if(k > 0){ s = s.padStart(k + 1, '0'); s = s.slice(0, -k) + (dec || '.') + s.slice(-k); }
  return (p.neg && D !== 0n ? '−' : '') + s;
}
function b4Lead(p){ return p.D.toString().length - 1 - p.k; }   /* power of ten of the leading digit */

/* Percent error = |measured − accepted| ÷ |accepted| × 100 */
function pceCalc(){
  if(!$('pceObs')) return;
  const ids = ['pceErr', 'pceSigned', 'pceAbs', 'pceRel', 'pceDiff'], msg = $('pceMsg');
  const o = b4In('pceObs'), t = b4In('pceTrue');
  if(!isFinite(o) || !isFinite(t)) return b4Fail(ids, msg, 'x');
  if(t === 0) return b4Fail(ids, msg, 'zero');
  b4Ok(msg);
  const d = o - t, pe = Math.abs(d) / Math.abs(t) * 100, avg = Math.abs(o + t) / 2;
  setT('pceErr', nwNum(pe, 4) + ' %');
  setT('pceSigned', (d < 0 ? '−' : d > 0 ? '+' : '') + nwNum(pe, 4) + ' %');
  setT('pceAbs', b4G(Math.abs(d))); setT('pceRel', b4G(Math.abs(d) / Math.abs(t)));
  setT('pceDiff', avg ? nwNum(Math.abs(d) / avg * 100, 4) + ' %' : '—');
}

/* Half-life: N = N0 · (1/2)^(t / T½); λ = ln 2 / T½; τ = 1 / λ (NRC glossary: half-life) */
function hlfCalc(){
  if(!$('hlfN0')) return;
  const ids = ['hlfN', 'hlfFrac', 'hlfHalves', 'hlfLambda', 'hlfTau', 'hlfTime'], msg = $('hlfMsg');
  const N0 = b4In('hlfN0'), H = b4In('hlfH'), t = b4In('hlfT'), pct = b4In('hlfPct');
  if(!(N0 > 0) || !(H > 0) || !(t >= 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const halves = t / H, frac = Math.pow(0.5, halves), lam = Math.LN2 / H;
  setT('hlfN', b4G(N0 * frac)); setT('hlfFrac', b4G(frac * 100) + ' %'); setT('hlfHalves', b4G(halves));
  setT('hlfLambda', b4G(lam)); setT('hlfTau', b4G(1 / lam));
  setT('hlfTime', pct > 0 && pct < 100 ? b4G(H * Math.log2(100 / pct)) : '—');
}

/* Rounding with exact decimal arithmetic; all five rules side by side */
function rndCalc(){
  if(!$('rndX')) return;
  const ids = ['rndHu', 'rndHe', 'rndUp', 'rndDn', 'rndTr'], MODES = ['hu', 'he', 'up', 'dn', 'tr'], msg = $('rndMsg');
  const p = b4Parse($('rndX').value), mode = $('rndMode').value, nraw = $('rndN').value.trim(), dec = b4Dec();
  if(!p) return b4Fail(ids, msg, 'x');
  if(mode === 'mult'){
    const m = b4Parse(nraw); if(!m || m.D === 0n || m.neg) return b4Fail(ids, msg, 'm');
    const K = Math.max(p.k, m.k), X = p.D * B4P10(K - p.k), M = m.D * B4P10(K - m.k);
    b4Ok(msg);
    MODES.forEach((md, i) => { const Q = b4Q(p.neg, X, M, md); setT(ids[i], b4Str({neg: p.neg && Q !== 0n, D: Q * m.D, k: m.k}, dec)); });
    return;
  }
  const n = Number(nraw);
  if(nraw === '' || !Number.isInteger(n) || (mode === 'sig' ? (n < 1 || n > 30) : (n < -15 || n > 30))) return b4Fail(ids, msg, 'n');
  b4Ok(msg);
  if(mode === 'sig' && p.D === 0n){ ids.forEach(i => setT(i, '0')); return; }
  const q = mode === 'sig' ? n - 1 - b4Lead(p) : n;
  MODES.forEach((md, i) => setT(ids[i], b4Str(b4RoundQ(p, q, md), dec)));
}

/* Scientific, E and engineering notation (NIST SP 811 B.2 writes factors as a number ≥ 1 and < 10 followed by E and the power of ten) */
function xpnCalc(){
  if(!$('xpnIn')) return;
  const ids = ['xpnSci', 'xpnE', 'xpnEng', 'xpnDec', 'xpnMant', 'xpnExp'], msg = $('xpnMsg');
  let p = b4Parse($('xpnIn').value); const sraw = $('xpnSig').value.trim(), dec = b4Dec();
  if(!p) return b4Fail(ids, msg, 'x');
  let n = null;
  if(sraw !== ''){ n = Number(sraw); if(!Number.isInteger(n) || n < 1 || n > 30) return b4Fail(ids, msg, 'n'); }
  b4Ok(msg);
  if(p.D === 0n){ ['xpnSci', 'xpnEng', 'xpnDec', 'xpnMant', 'xpnExp'].forEach(i => setT(i, '0')); setT('xpnE', '0E0'); return; }
  if(n){ p = b4RoundQ(p, n - 1 - b4Lead(p), 'hu'); if(p.k < 0){ p = {neg: p.neg, D: p.D * B4P10(-p.k), k: 0}; } }
  const E = b4Lead(p), ds = p.D.toString(), sg = p.neg ? '−' : '';
  let digs = n ? ds.slice(0, n).padEnd(n, '0') : (ds.replace(/0+$/, '') || '0');
  const mant = (d, sep) => d[0] + (d.length > 1 ? sep + d.slice(1) : '');
  setT('xpnSci', sg + mant(digs, dec) + ' × 10' + B4SUP(E));
  setT('xpnE', (p.neg ? '-' : '') + mant(digs, '.') + 'E' + E);
  const e3 = Math.floor(E / 3) * 3, sh = E - e3, ip = digs.slice(0, sh + 1).padEnd(sh + 1, '0'), fr = digs.slice(sh + 1);
  setT('xpnEng', sg + ip + (fr ? dec + fr : '') + ' × 10' + B4SUP(e3));
  setT('xpnDec', Math.abs(E) > 100 ? '—' : b4Str(n ? p : {neg: p.neg, D: BigInt(digs), k: digs.length - 1 - E}, dec));
  setT('xpnMant', sg + mant(digs, dec)); setT('xpnExp', String(E).replace('-', '−'));
}

/* Dice: exact distribution of the total by convolution; rolls use crypto.getRandomValues with rejection sampling */
function diceDist(n, s){
  let d = [1];
  for(let i = 0; i < n; i++){ const nd = new Array(d.length + s - 1).fill(0); for(let a = 0; a < d.length; a++){ const v = d[a] / s; if(v) for(let f = 0; f < s; f++) nd[a + f] += v; } d = nd; }
  return d;   /* index 0 = total n */
}
function diceVals(){ return {n: Math.round(b4In('diceCount')), s: parseInt($('diceSides').value, 10), mod: Math.round(b4In('diceMod') || 0), t: Math.round(b4In('diceTarget'))}; }
function diceCalc(){
  if(!$('diceCount')) return;
  const ids = ['diceMin', 'diceMax', 'diceAvg', 'diceMost', 'diceEq', 'diceGe'], msg = $('diceMsg');
  const {n, s, mod, t} = diceVals();
  if(!(n >= 1 && n <= 30) || !(s >= 2 && s <= 1000) || !(Math.abs(mod) <= 1000)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const d = diceDist(n, s), mx = Math.max(...d), top = d.map((v, i) => v >= mx * (1 - 1e-9) ? i + n + mod : null).filter(v => v !== null);
  setT('diceMin', nwNum(n + mod, 0)); setT('diceMax', nwNum(n * s + mod, 0)); setT('diceAvg', nwNum(n * (s + 1) / 2 + mod, 2));
  setT('diceMost', top.length > 1 ? nwNum(top[0], 0) + '–' + nwNum(top[top.length - 1], 0) : nwNum(top[0], 0));
  if(!isFinite(t)){ setT('diceEq', '—'); setT('diceGe', '—'); return; }
  const i = t - n - mod, eq = i >= 0 && i < d.length ? d[i] : 0;
  let ge = 0; for(let j = Math.max(0, i); j < d.length; j++) ge += d[j]; if(i < 0) ge = 1;
  const pc = v => (v > 0 && v < 1e-6 ? b4G(v * 100) : nwNum(v * 100, 4)) + ' %';
  setT('diceEq', pc(eq)); setT('diceGe', pc(Math.min(1, ge)));
}
function diceRand(s){ const a = new Uint32Array(1), lim = Math.floor(4294967296 / s) * s; let x; do { crypto.getRandomValues(a); x = a[0]; } while(x >= lim); return x % s + 1; }
function diceRoll(){
  const o = $('diceOut'); if(!o) return;
  const {n, s, mod} = diceVals();
  if(!(n >= 1 && n <= 30) || !(s >= 2 && s <= 1000)){ o.textContent = '—'; return; }
  const r = []; for(let i = 0; i < n; i++) r.push(diceRand(s));
  const tot = r.reduce((a, b) => a + b, 0) + mod;
  o.textContent = r.join(' + ') + (mod ? (mod > 0 ? ' + ' : ' − ') + Math.abs(mod) : '') + ' = ' + tot;
}

/* Protein: Health Canada DRI RDA g/kg/day (adults 0.80, 14–18 y 0.85, 4–13 y 0.95, pregnancy 1.1); ISSN 1.4–2.0 g/kg/day for exercising people; AMDR 10–35 % of energy (children and teens 10–30 %) */
const PRT = {adult: [0.8], teen: [0.85], child: [0.95], preg: [1.1], active: [1.4, 2.0]};
function prtCalc(){
  if(!$('prtW')) return;
  const ids = ['prtDay', 'prtPerKg', 'prtMeal', 'prtAmdr', 'prtPct'], msg = $('prtMsg');
  const w = b4In('prtW'), kg = $('prtUnit').value === 'lb' ? w * 0.45359237 : w, g = $('prtGroup').value, cal = b4In('prtCal'), f = PRT[g] || PRT.adult;
  if(!(kg >= 10 && kg <= 300)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const lo = kg * f[0], hi = kg * (f[1] || f[0]), rng = (a, b, d) => Math.abs(a - b) < 1e-9 ? nwNum(a, d) : nwNum(a, d) + '–' + nwNum(b, d);
  setT('prtDay', rng(lo, hi, 0) + ' g'); setT('prtPerKg', (f[1] ? b4Fix(f[0], 2) + '–' + b4Fix(f[1], 2) : b4Fix(f[0], 2)) + ' g/kg');
  setT('prtMeal', rng(lo / 3, hi / 3, 0) + ' g');
  const top = (g === 'teen' || g === 'child') ? 0.30 : 0.35;
  if(cal >= 800 && cal <= 8000){ setT('prtAmdr', nwNum(cal * 0.10 / 4, 0) + '–' + nwNum(cal * top / 4, 0) + ' g'); setT('prtPct', rng(lo * 4 / cal * 100, hi * 4 / cal * 100, 1) + ' %'); }
  else { setT('prtAmdr', '—'); setT('prtPct', '—'); }
}

/* Pregnancy weight gain by pre-pregnancy BMI (CDC / Institute of Medicine, pounds; twins underweight per CDC note) */
const GWT = {single: [[28, 40], [25, 35], [15, 25], [11, 20]], twins: [[50, 62], [37, 54], [31, 50], [25, 42]]};
function gwtCalc(){
  if(!$('gwtH')) return;
  const ids = ['gwtBmi', 'gwtCat', 'gwtGain', 'gwtTarget', 'gwtSoFar', 'gwtLeft'], msg = $('gwtMsg');
  const imp = $('gwtUnit').value === 'imperial', h = b4In('gwtH'), w = b4In('gwtW'), now = b4In('gwtNow');
  const m = imp ? h * 0.0254 : h / 100, kg = imp ? w * 0.45359237 : w;
  if(!(m >= 1.2 && m <= 2.3) || !(kg >= 30 && kg <= 250)) return b4Fail(ids, msg, 'x');
  const bmi = kg / (m * m), c = bmi < 18.5 ? 0 : bmi < 25 ? 1 : bmi < 30 ? 2 : 3, tw = $('gwtType').value === 'twins';
  const r = GWT[tw ? 'twins' : 'single'][c], u = imp ? 'lb' : 'kg', cv = lb => imp ? lb : lb * 0.45359237;
  const f = x => (imp ? nwNum(x, 1) : b4Fix(x, 1)), lo = cv(r[0]), hi = cv(r[1]), pre = w;
  const cat = $('gwtCat'); setT('gwtBmi', b4Fix(bmi, 1)); setT('gwtCat', cat ? (cat.dataset['c' + c] || '') : '');
  setT('gwtGain', f(lo) + '–' + f(hi) + ' ' + u); setT('gwtTarget', f(pre + lo) + '–' + f(pre + hi) + ' ' + u);
  if(isFinite(now) && now > 0){ const so = now - pre; setT('gwtSoFar', (so < 0 ? '−' : '') + f(Math.abs(so)) + ' ' + u); setT('gwtLeft', f(Math.max(0, lo - so)) + '–' + f(Math.max(0, hi - so)) + ' ' + u); }
  else { setT('gwtSoFar', '—'); setT('gwtLeft', '—'); }
  if(msg) msg.textContent = bmi >= 40 ? (msg.dataset.b40 || '') : (tw && c === 0 ? (msg.dataset.tw || '') : '');
}

/* switching units converts the entered values (cm <-> in, kg <-> lb) */
function gwtSwap(){
  const sel = $('gwtUnit'), cur = sel.value, prev = sel.dataset.u || 'metric';
  if(cur === prev) return;
  sel.dataset.u = cur; const imp = cur === 'imperial';
  [['gwtH', 2.54], ['gwtW', 0.45359237], ['gwtNow', 0.45359237]].forEach(([id, k]) => {
    const el = $(id); if(!el || el.value === '') return; const v = parseFloat(el.value); if(!isFinite(v)) return;
    el.value = String(Math.round((imp ? v / k : v * k) * 10) / 10);
  });
}

/* Rent vs buy: month-by-month net-worth comparison; whoever pays less each month invests the difference */
function rvbSim(o, Y){
  const L = o.P * (1 - o.d), r = o.rate / 1200, n = Math.round(o.term * 12);
  const M = r ? L * r / (1 - Math.pow(1 + r, -n)) : L / n, gi = Math.pow(1 + o.inv / 100, 1 / 12);
  let bal = L, R = o.P * o.d + o.P * o.bc / 100, Bp = 0, rent = o.rent, V = o.P; const out = [];
  for(let m = 1; m <= Y * 12; m++){
    const own = V * o.own / 100 / 12; let pay = 0;
    if(m <= n){ pay = M; bal = m === n ? 0 : bal * (1 + r) - M; }
    R *= gi; Bp *= gi;
    const diff = pay + own - rent; if(diff > 0) R += diff; else Bp -= diff;
    if(m % 12 === 0){ V *= 1 + o.app / 100; out.push({buy: V * (1 - o.sc / 100) - bal + Bp, rent: R, eq: V - bal}); rent *= 1 + o.ru / 100; }
  }
  return {M, out};
}
function rvbCalc(){
  if(!$('rvbPrice')) return;
  const ids = ['rvbMonthly', 'rvbBuyW', 'rvbRentW', 'rvbDiff', 'rvbVerdict', 'rvbBreak', 'rvbEquity'], msg = $('rvbMsg');
  const o = {P: b4In('rvbPrice'), d: b4In('rvbDown') / 100, rate: b4In('rvbRate'), term: b4In('rvbTerm'), rent: b4In('rvbRent'), app: b4In('rvbApp'), ru: b4In('rvbRentUp'), inv: b4In('rvbInv'), own: b4In('rvbOwn'), bc: b4In('rvbBuyC'), sc: b4In('rvbSellC')};
  const Y = Math.round(b4In('rvbYears'));
  const bad = !(o.P > 0) || !(o.d >= 0 && o.d < 1) || !(o.rate >= 0 && o.rate <= 30) || !(o.term >= 1 && o.term <= 40) || !(o.rent >= 0) || !(Y >= 1 && Y <= 30)
    || [o.app, o.ru, o.inv].some(v => !(v >= -20 && v <= 30)) || [o.own, o.bc, o.sc].some(v => !(v >= 0 && v <= 20));
  if(bad) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const s = rvbSim(o, 30), a = s.out[Y - 1], df = a.buy - a.rent, v = $('rvbVerdict');
  setT('rvbMonthly', money(s.M)); setT('rvbBuyW', money(a.buy)); setT('rvbRentW', money(a.rent)); setT('rvbDiff', money(Math.abs(df)));
  setT('rvbEquity', money(a.eq));
  setT('rvbVerdict', v ? (Math.abs(df) < 0.005 * o.P ? v.dataset.tie : df > 0 ? v.dataset.buy : v.dataset.rent) || '' : '');
  const be = s.out.findIndex(x => x.buy >= x.rent), b = $('rvbBreak');
  setT('rvbBreak', be < 0 ? ((b && b.dataset.never) || '—') : nwNum(be + 1, 0));
}

/* Shoe sizes: last length L = foot length + 1.5 cm; EU (Paris point) = 1.5 × L in cm; UK = 3 × L in inches − 25; US men = UK + 1; US women = UK + 2 */
function shoeCalc(){
  if(!$('shoeVal')) return;
  const ids = ['shoeEu', 'shoeUk', 'shoeUsm', 'shoeUsw', 'shoeCm', 'shoeIn', 'shoeMondo'], msg = $('shoeMsg');
  const sys = $('shoeSys').value, v = b4In('shoeVal');
  const L = sys === 'eu' ? v / 1.5 : sys === 'uk' ? (v + 25) * 2.54 / 3 : sys === 'usm' ? (v + 24) * 2.54 / 3 : sys === 'usw' ? (v + 23) * 2.54 / 3 : v + 1.5, F = L - 1.5;
  if(!isFinite(v) || !(F >= 18 && F <= 36)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const h = x => nwNum(Math.round(x * 2) / 2, 1), uk = 3 * L / 2.54 - 25;
  setT('shoeEu', h(1.5 * L)); setT('shoeUk', h(uk)); setT('shoeUsm', h(uk + 1)); setT('shoeUsw', h(uk + 2));
  setT('shoeCm', nwNum(F, 1) + ' cm'); setT('shoeIn', nwNum(F / 2.54, 2) + ' in'); setT('shoeMondo', String(Math.round(F * 10)));
}

function b4All(){ pceCalc(); hlfCalc(); rndCalc(); xpnCalc(); diceCalc(); prtCalc(); gwtCalc(); rvbCalc(); shoeCalc(); }
function b4Init(){ b4All(); diceRoll(); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^pce/.test(id)) pceCalc(); else if(/^hlf/.test(id)) hlfCalc(); else if(/^rnd/.test(id)) rndCalc(); else if(/^xpn/.test(id)) xpnCalc();
  else if(/^dice/.test(id)) diceCalc(); else if(/^prt/.test(id)) prtCalc(); else if(/^gwt/.test(id)){ if(id === 'gwtUnit' && e.type === 'change') gwtSwap(); gwtCalc(); } else if(/^rvb/.test(id)) rvbCalc(); else if(/^shoe/.test(id)) shoeCalc();
}));
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#diceGo')) diceRoll(); });
document.addEventListener('numera:languagechange', b4All);
window.addEventListener('DOMContentLoaded', b4Init);

/* ===== Batch 5 (12 Dec 2026): Base64 (RFC 4648 §4/§5), URL percent-encoding (RFC 3986 §2.1/§2.2), day counter with working days ===== */
let b5E = null;
const b5Enc = {encode: s => (b5E || (b5E = new TextEncoder())).encode(s)};
function b64Calc(){
  if(!$('b64In')) return;
  const ids = ['b64Out', 'b64InLen', 'b64OutLen'], msg = $('b64Msg'), dec = $('b64Mode').value === 'dec', url = $('b64Var').value === 'url';
  const s = $('b64In').value;
  if(s === ''){ ids.forEach(i => setT(i, '—')); b4Ok(msg); return; }
  let out;
  if(!dec){
    const by = b5Enc.encode(s); let bin = '';
    for(let i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000));
    out = btoa(bin); if(url) out = out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    b4Ok(msg); setT('b64Out', out); setT('b64InLen', nwNum(by.length, 0)); setT('b64OutLen', nwNum(out.length, 0)); return;
  }
  let t = s.replace(/[\s\r\n]+/g, '');
  if(url){ if(/[+/]/.test(t)) return b4Fail(ids, msg, 'x'); t = t.replace(/-/g, '+').replace(/_/g, '/'); }
  else if(/[-_]/.test(t)) return b4Fail(ids, msg, 'x');
  if(url && t.length % 4) t += '='.repeat(4 - t.length % 4);
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t) || t.length % 4) return b4Fail(ids, msg, 'x');
  let bin; try { bin = atob(t); } catch(_) { return b4Fail(ids, msg, 'x'); }
  const by = Uint8Array.from(bin, c => c.charCodeAt(0));
  try { out = new TextDecoder('utf-8', {fatal: true}).decode(by); b4Ok(msg); }
  catch(_) { out = Array.from(by, b => b.toString(16).padStart(2, '0')).join(' '); if(msg) msg.textContent = msg.dataset.u || ''; }
  setT('b64Out', out); setT('b64InLen', nwNum(t.replace(/=+$/, '').length, 0)); setT('b64OutLen', nwNum(by.length, 0));
}
const uenStrict = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
function uenCalc(){
  if(!$('uenIn')) return;
  const ids = ['uenOut', 'uenInLen', 'uenOutLen', 'uenCount'], msg = $('uenMsg'), dec = $('uenMode').value === 'dec', sc = $('uenScope').value;
  const s = $('uenIn').value;
  if(s === ''){ ids.forEach(i => setT(i, '—')); b4Ok(msg); return; }
  let out;
  try {
    if(!dec) out = sc === 'full' ? encodeURI(s) : sc === 'form' ? uenStrict(s).replace(/%20/g, '+') : uenStrict(s);
    else out = sc === 'full' ? decodeURI(s) : decodeURIComponent(sc === 'form' ? s.replace(/\+/g, ' ') : s);
  } catch(_) { return b4Fail(ids, msg, 'x'); }
  b4Ok(msg);
  const pct = ((dec ? s : out).match(/%[0-9A-Fa-f]{2}/g) || []).length;
  setT('uenOut', out); setT('uenInLen', nwNum([...s].length, 0)); setT('uenOutLen', nwNum([...out].length, 0)); setT('uenCount', nwNum(pct, 0));
}
/* Day counter: calendar days between two dates (UTC, no DST), optional end day, working days for a chosen weekend */
const DCN_WE = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0], none: []};
function dcnDate(id){ const v = ($(id) || {}).value || ''; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if(!m) return null; const d = Date.UTC(+m[1], +m[2] - 1, +m[3]); return isFinite(d) ? d : null; }
function dcnCalc(){
  if(!$('dcnFrom')) return;
  const ids = ['dcnTotal', 'dcnWork', 'dcnOff', 'dcnWd', 'dcnYmd', 'dcnHours'], msg = $('dcnMsg');
  let a = dcnDate('dcnFrom'), b = dcnDate('dcnTo');
  if(a === null || b === null) return b4Fail(ids, msg, 'x');
  const rev = b < a; if(rev){ const t = a; a = b; b = t; }
  const inc = $('dcnEnd').checked, DAY = 86400000, n = Math.round((b - a) / DAY) + (inc ? 1 : 0);
  if(n > 366 * 400) return b4Fail(ids, msg, 'x');
  const we = DCN_WE[$('dcnWeekend').value] || DCN_WE.satsun;
  const full = Math.floor(n / 7), rest = n % 7, d0 = new Date(a).getUTCDay();
  let off = full * we.length; for(let i = 0; i < rest; i++) if(we.includes((d0 + full * 7 + i) % 7)) off++;
  const sg = rev ? '−' : '';
  setT('dcnTotal', sg + nwNum(n, 0)); setT('dcnWork', nwNum(n - off, 0)); setT('dcnOff', nwNum(off, 0));
  const wd = $('dcnWd'), ym = $('dcnYmd');
  setT('dcnWd', ((wd && wd.dataset.f) || '{w} w {d} d').replace('{w}', nwNum(full, 0)).replace('{d}', nwNum(rest, 0)));
  /* calendar difference: whole months from the start date, then remaining days */
  const A = new Date(a), E = new Date(b + (inc ? DAY : 0));
  let mo = (E.getUTCFullYear() - A.getUTCFullYear()) * 12 + E.getUTCMonth() - A.getUTCMonth();
  const add = k => { const y = A.getUTCFullYear(), m = A.getUTCMonth() + k, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return Date.UTC(y, m, Math.min(A.getUTCDate(), last)); };
  if(add(mo) > E.getTime()) mo--;
  const dd = Math.round((E.getTime() - add(mo)) / DAY);
  setT('dcnYmd', ((ym && ym.dataset.f) || '{y} y {m} m {d} d').replace('{y}', nwNum(Math.floor(mo / 12), 0)).replace('{m}', nwNum(mo % 12, 0)).replace('{d}', nwNum(dd, 0)));
  setT('dcnHours', nwNum(n * 24, 0));
  if(msg) msg.textContent = rev ? (msg.dataset.rev || '') : '';
}
function b5All(){ b64Calc(); uenCalc(); dcnCalc(); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^b64/.test(id)) b64Calc(); else if(/^uen/.test(id)) uenCalc(); else if(/^dcn/.test(id)) dcnCalc();
}));
document.addEventListener('click', e => {
  const sw = e.target && e.target.closest && e.target.closest('[data-b5swap]'); if(!sw) return;
  const k = sw.dataset.b5swap, mode = $(k + 'Mode'), inp = $(k + 'In'), out = $(k + 'Out');
  if(!mode || !inp || !out || out.textContent === '—') return;
  inp.value = out.textContent; mode.value = mode.value === 'enc' ? 'dec' : 'enc';
  inp.dispatchEvent(new Event('input', {bubbles: true}));
});
document.addEventListener('numera:languagechange', b5All);
window.addEventListener('DOMContentLoaded', b5All);
/* Add or subtract calendar or working days from a date (weekend set chosen by the user) */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(/^dca/.test((e.target && e.target.id) || '')) dcaCalc(); }));
document.addEventListener('numera:languagechange', dcaCalc);
window.addEventListener('DOMContentLoaded', dcaCalc);

/* ===== Batch 6 (12 Dec 2026): 15 tools — bhx ldv seq pvl sfa hix rcc vdr mol dil mw tire rfi mpo dcs dow ===== */
const b6D = (id, k) => { const e = $(id); return (e && e.dataset && e.dataset[k]) || ''; };
const b6Txt = id => { const e = $(id); return e ? String(e.value).trim() : ''; };
const b6Ym = (id, m) => { const t = b6D(id, 'f') || '{y} y {m} m'; return t.replace('{y}', nwNum(Math.floor(m / 12), 0)).replace('{m}', nwNum(m % 12, 0)); };
function b6Pay(P, ratePct, n){ const r = ratePct / 1200; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); }
/* --- Binary / octal / decimal / hex calculator (exact integers with BigInt) --- */
function bhxParse(s, base){
  s = s.replace(/[\s_]/g, ''); let neg = false;
  if(s[0] === '-'){ neg = true; s = s.slice(1); }
  const re = {2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i}[base];
  if(!s || !re.test(s) || s.length > 4096) return null;
  const v = base === 10 ? BigInt(s) : BigInt({2: '0b', 8: '0o', 16: '0x'}[base] + s);
  return neg ? -v : v;
}
const bhxStr = (v, b) => (v < 0n ? '-' + (-v).toString(b) : v.toString(b)).toUpperCase();
function bhxCalc(){
  if(!$('bhxA')) return;
  const ids = ['bhxBin', 'bhxOct', 'bhxDec', 'bhxHex', 'bhxRem'], msg = $('bhxMsg'), base = +$('bhxBase').value, op = $('bhxOp').value;
  const a = bhxParse(b6Txt('bhxA'), base), b = bhxParse(b6Txt('bhxB'), base);
  if(a === null || b === null) return b4Fail(ids, msg, 'x');
  if((op === 'div') && b === 0n) return b4Fail(ids, msg, 'z');
  let r, rem = null;
  switch(op){ case 'add': r = a + b; break; case 'sub': r = a - b; break; case 'mul': r = a * b; break;
    case 'div': r = a / b; rem = a % b; break; case 'and': r = a & b; break; case 'or': r = a | b; break; default: r = a ^ b; }
  b4Ok(msg);
  setT('bhxBin', bhxStr(r, 2)); setT('bhxOct', bhxStr(r, 8)); setT('bhxDec', bhxStr(r, 10)); setT('bhxHex', bhxStr(r, 16));
  setT('bhxRem', rem === null ? '—' : bhxStr(rem, base) + (base === 10 ? '' : ' (' + bhxStr(rem, 10) + ')'));
}
/* --- Long division with steps and exact repeating decimal --- */
function ldvCalc(){
  if(!$('ldvA')) return;
  const ids = ['ldvQ', 'ldvR', 'ldvDec', 'ldvRep', 'ldvMixed', 'ldvCheck'], msg = $('ldvMsg'), st = $('ldvSteps');
  const sa = b6Txt('ldvA'), sb = b6Txt('ldvB'), dp = Math.round(b4In('ldvDp'));
  if(!/^\d{1,30}$/.test(sa) || !/^\d{1,15}$/.test(sb) || !(dp >= 0 && dp <= 30)){ if(st) st.innerHTML = ''; return b4Fail(ids, msg, 'x'); }
  const A = BigInt(sa), B = BigInt(sb);
  if(B === 0n){ if(st) st.innerHTML = ''; return b4Fail(ids, msg, 'z'); }
  b4Ok(msg);
  const q = A / B, r = A % B;
  /* fraction digits with cycle detection */
  const seen = new Map(); let dig = '', rr = r, start = -1;
  while(rr !== 0n && dig.length < 2000){ if(seen.has(rr)){ start = seen.get(rr); break; } seen.set(rr, dig.length); rr *= 10n; dig += (rr / B).toString(); rr %= B; }
  const sep = b4Dec();
  let rep = q.toString();
  if(dig) rep += sep + (start >= 0 ? dig.slice(0, start) + '(' + dig.slice(start) + ')' : dig + (rr !== 0n ? '…' : ''));
  /* rounded to dp (half up) */
  const S = 10n ** BigInt(dp), scaled = (A * S * 2n + B) / (2n * B), ip = scaled / S, fp = (scaled % S).toString().padStart(dp, '0');
  setT('ldvQ', q.toString()); setT('ldvR', r.toString()); setT('ldvDec', ip.toString() + (dp ? sep + fp : '')); setT('ldvRep', rep);
  setT('ldvMixed', r === 0n ? q.toString() : (q === 0n ? '' : q.toString() + ' ') + r.toString() + '/' + B.toString());
  setT('ldvCheck', B.toString() + ' × ' + q.toString() + ' + ' + r.toString() + ' = ' + A.toString());
  if(st){
    const out = []; let cur = 0n, begun = false;
    for(const ch of sa){
      cur = cur * 10n + BigInt(ch); const qq = cur / B;
      if(!begun && qq === 0n && out.length === 0 && sa.length > 1) continue;
      begun = true; const p = qq * B;
      out.push(cur + ' ÷ ' + B + ' = ' + qq + '  →  ' + qq + ' × ' + B + ' = ' + p + '  →  ' + cur + ' − ' + p + ' = ' + (cur - p));
      cur -= p; if(out.length >= 40) break;
    }
    st.innerHTML = ''; out.forEach(t => { const li = document.createElement('li'); li.textContent = t; st.appendChild(li); });
  }
}
/* --- Arithmetic / geometric sequences --- */
function seqCalc(){
  if(!$('seqA1')) return;
  const ids = ['seqNth', 'seqSum', 'seqList'], msg = $('seqMsg'), g = $('seqType').value === 'geom';
  const lb = document.querySelector('label[for="seqD"]'); if(lb && lb.dataset[g ? 'geom' : 'arith']) lb.textContent = lb.dataset[g ? 'geom' : 'arith'];
  const a = b4In('seqA1'), d = b4In('seqD'), n = b4In('seqN');
  if(![a, d].every(isFinite) || !(Number.isInteger(n) && n >= 1 && n <= 100000)) return b4Fail(ids, msg, 'x');
  let an, sn;
  if(!g){ an = a + (n - 1) * d; sn = n * (a + an) / 2; }
  else { an = a * Math.pow(d, n - 1); sn = d === 1 ? a * n : a * (1 - Math.pow(d, n)) / (1 - d); }
  if(!isFinite(an) || !isFinite(sn)) return b4Fail(ids, msg, 'big');
  b4Ok(msg);
  const k = Math.min(n, 12), L = [];
  for(let i = 0; i < k; i++) L.push(b4G(g ? a * Math.pow(d, i) : a + i * d));
  setT('seqNth', b4G(an)); setT('seqSum', b4G(sn)); setT('seqList', L.join(', ') + (n > k ? ', …' : ''));
}
/* --- P-value: normal, Student t, chi-square (regularized gamma / beta, continued fractions) --- */
function b6LnG(x){ const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if(x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - b6LnG(1 - x);
  x -= 1; let a = c[0]; const t = x + 7.5; for(let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
function b6GamP(a, x, upper){ /* regularized incomplete gamma: P(a,x), or Q(a,x) = 1 − P when upper */
  if(x <= 0) return upper ? 1 : 0;
  const gl = b6LnG(a);
  if(x < a + 1){ let s = 1 / a, d = s, ap = a; for(let i = 0; i < 1000; i++){ ap++; d *= x / ap; s += d; if(Math.abs(d) < Math.abs(s) * 1e-16) break; } const P = s * Math.exp(-x + a * Math.log(x) - gl); return upper ? 1 - P : P; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for(let i = 1; i < 1000; i++){ const an = -i * (i - a); b += 2; d = an * d + b; if(Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if(Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if(Math.abs(del - 1) < 1e-16) break; }
  const Q = Math.exp(-x + a * Math.log(x) - gl) * h; return upper ? Q : 1 - Q;
}
function b6BetaCF(a, b, x){ let c = 1, d = 1 - (a + b) * x / (a + 1); if(Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
  for(let m = 1; m < 1000; m++){ const m2 = 2 * m; let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if(Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if(Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if(Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if(Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if(Math.abs(del - 1) < 1e-16) break; }
  return h; }
function b6BetaI(a, b, x){ if(x <= 0) return 0; if(x >= 1) return 1;
  const bt = Math.exp(b6LnG(a + b) - b6LnG(a) - b6LnG(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * b6BetaCF(a, b, x) / a : 1 - bt * b6BetaCF(b, a, 1 - x) / b; }
function b6Phi(z){ return z >= 0 ? 0.5 + 0.5 * b6GamP(0.5, z * z / 2) : 0.5 * b6GamP(0.5, z * z / 2, true); }
function b6Tcdf(t, v){ const x = v / (v + t * t), tail = 0.5 * b6BetaI(v / 2, 0.5, x); return t >= 0 ? 1 - tail : tail; }
function b6Chi(x, k, upper){ return b6GamP(k / 2, Math.max(0, x) / 2, upper); }
function b6Inv(F, p, lo, hi){ for(let i = 0; i < 200; i++){ const m = (lo + hi) / 2; if(F(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
function pvlCalc(){
  if(!$('pvlStat')) return;
  const ids = ['pvlP', 'pvlSig', 'pvlCrit', 'pvlCdf'], msg = $('pvlMsg'), dist = $('pvlDist').value, tail = $('pvlTail').value;
  const x = b4In('pvlStat'), v = b4In('pvlDf'), al = b4In('pvlAlpha');
  const needDf = dist !== 'z';
  const df = $('pvlDf') && $('pvlDf').closest('.field'); if(df) df.hidden = !needDf;
  if(!isFinite(x) || (needDf && !(v > 0 && v <= 1e6)) || !(al > 0 && al < 1) || (dist === 'chi' && x < 0)) return b4Fail(ids, msg, 'x');
  const F = dist === 'z' ? b6Phi : dist === 't' ? (u => b6Tcdf(u, v)) : (u => b6Chi(u, v));
  const c = F(x), up = dist === 'chi' ? b6Chi(x, v, true) : F(-x);
  let p = tail === 'left' ? c : tail === 'right' ? up : 2 * Math.min(c, up);
  p = Math.min(1, Math.max(0, p));
  b4Ok(msg);
  const big = dist === 'chi' ? Math.max(1000, v * 10 + 1000) : 1e3, lo = dist === 'chi' ? 0 : -big;
  const inv = q => b6Inv(F, q, lo, big), f3 = u => b4Fix(u, 3);
  let crit;
  if(tail === 'left') crit = f3(inv(al));
  else if(tail === 'right') crit = f3(inv(1 - al));
  else crit = dist === 'chi' ? f3(inv(al / 2)) + ' / ' + f3(inv(1 - al / 2)) : '±' + f3(inv(1 - al / 2));
  setT('pvlP', p < 1e-6 ? b4G(p) : b4Fix(p, 6)); setT('pvlCdf', b4Fix(c, 6)); setT('pvlCrit', crit);
  setT('pvlSig', (p <= al ? b6D('pvlSig', 'yes') : b6D('pvlSig', 'no')).replace('{a}', nwNum(al, 4)));
}
/* --- Surface area & volume of common solids --- */
function sfaCalc(){
  if(!$('sfaShape')) return;
  const ids = ['sfaTotal', 'sfaLat', 'sfaBase', 'sfaVol'], msg = $('sfaMsg'), s = $('sfaShape').value;
  const useW = s === 'box', useH = ['box', 'cyl', 'cone', 'pyr'].includes(s);
  const fw = $('sfaW').closest('.field'), fh = $('sfaH').closest('.field'), lb = document.querySelector('label[for="sfaL"]');
  if(fw) fw.hidden = !useW; if(fh) fh.hidden = !useH;
  if(lb){ const k = s === 'cube' ? 'cube' : s === 'box' ? 'box' : s === 'pyr' ? 'pyr' : 'r'; if(lb.dataset[k]) lb.textContent = lb.dataset[k]; }
  const L = b4In('sfaL'), W = b4In('sfaW'), H = b4In('sfaH'), pi = Math.PI;
  if(!(L > 0) || (useW && !(W > 0)) || (useH && !(H > 0))) return b4Fail(ids, msg, 'x');
  let t, la, ba, vo;
  if(s === 'cube'){ t = 6 * L * L; la = 4 * L * L; ba = L * L; vo = L * L * L; }
  else if(s === 'box'){ t = 2 * (L * W + L * H + W * H); la = 2 * H * (L + W); ba = L * W; vo = L * W * H; }
  else if(s === 'cyl'){ t = 2 * pi * L * (L + H); la = 2 * pi * L * H; ba = pi * L * L; vo = pi * L * L * H; }
  else if(s === 'cone'){ const sl = Math.hypot(L, H); t = pi * L * (L + sl); la = pi * L * sl; ba = pi * L * L; vo = pi * L * L * H / 3; }
  else if(s === 'sphere'){ t = 4 * pi * L * L; la = t; ba = NaN; vo = 4 / 3 * pi * L ** 3; }
  else if(s === 'hemi'){ t = 3 * pi * L * L; la = 2 * pi * L * L; ba = pi * L * L; vo = 2 / 3 * pi * L ** 3; }
  else { const sl = Math.hypot(H, L / 2); la = 2 * L * sl; ba = L * L; t = la + ba; vo = L * L * H / 3; }
  b4Ok(msg);
  const f = u => isFinite(u) ? b4G(Math.round(u * 1e4) / 1e4) : '—';
  setT('sfaTotal', f(t)); setT('sfaLat', f(la)); setT('sfaBase', f(ba)); setT('sfaVol', f(vo));
}
/* --- Heat index (NWS/WPC: Rothfusz regression with Steadman simple formula and adjustments) --- */
function hixF(T, RH){
  let hi = 0.5 * (T + 61 + (T - 68) * 1.2 + RH * 0.094);
  if((hi + T) / 2 < 80) return (hi + T) / 2;
  hi = -42.379 + 2.04901523 * T + 10.14333127 * RH - 0.22475541 * T * RH - 0.00683783 * T * T - 0.05481717 * RH * RH + 0.00122874 * T * T * RH + 0.00085282 * T * RH * RH - 0.00000199 * T * T * RH * RH;
  if(RH < 13 && T >= 80 && T <= 112) hi -= (13 - RH) / 4 * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  else if(RH > 85 && T >= 80 && T <= 87) hi += (RH - 85) / 10 * (87 - T) / 5;
  return hi;
}
function hixCalc(){
  if(!$('hixT')) return;
  const ids = ['hixHI', 'hixHIo', 'hixLevel', 'hixSun'], msg = $('hixMsg'), c = $('hixUnit').value === 'c';
  const t = b4In('hixT'), rh = b4In('hixRH');
  const T = c ? t * 9 / 5 + 32 : t;
  if(!isFinite(t) || !(rh >= 0 && rh <= 100) || T < 68 || T > 140) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const H = hixF(T, rh), Hc = (H - 32) * 5 / 9, fc = u => b4Fix(u, 1);
  setT('hixHI', c ? fc(Hc) + ' °C' : fc(H) + ' °F'); setT('hixHIo', c ? fc(H) + ' °F' : fc(Hc) + ' °C');
  const lv = H >= 125 ? 'l4' : H >= 103 ? 'l3' : H >= 90 ? 'l2' : H >= 80 ? 'l1' : 'l0';
  setT('hixLevel', b6D('hixLevel', lv));
  const s = H + 15; setT('hixSun', c ? fc((s - 32) * 5 / 9) + ' °C' : fc(s) + ' °F');
}
/* --- Resistor colour code (IEC 60062:2016 Table 1) --- */
const RCC = {pink: {m: -3, h: '#f4a6c6'}, silver: {m: -2, t: 10, h: '#c0c0c0'}, gold: {m: -1, t: 5, h: '#d4af37'}, black: {d: 0, m: 0, c: 250, h: '#111'},
  brown: {d: 1, m: 1, t: 1, c: 100, h: '#7b4a21'}, red: {d: 2, m: 2, t: 2, c: 50, h: '#d22'}, orange: {d: 3, m: 3, t: 0.05, c: 15, h: '#f80'},
  yellow: {d: 4, m: 4, t: 0.02, c: 25, h: '#fd0'}, green: {d: 5, m: 5, t: 0.5, c: 20, h: '#1a1'}, blue: {d: 6, m: 6, t: 0.25, c: 10, h: '#25d'},
  violet: {d: 7, m: 7, t: 0.1, c: 5, h: '#83c'}, grey: {d: 8, m: 8, t: 0.01, c: 1, h: '#888'}, white: {d: 9, m: 9, h: '#fff'}};
function rccOhm(R){ const u = [[1e9, 'GΩ'], [1e6, 'MΩ'], [1e3, 'kΩ']]; for(const [k, s] of u) if(R >= k) return nwNum(+(R / k).toPrecision(6), 4) + ' ' + s; return nwNum(+R.toPrecision(6), 4) + ' Ω'; }
function rccCalc(){
  if(!$('rccBands')) return;
  const ids = ['rccR', 'rccTol', 'rccMin', 'rccMax', 'rccTcr'], msg = $('rccMsg'), n = +$('rccBands').value;
  const nd = n >= 5 ? 3 : 2, roles = [];
  for(let i = 0; i < nd; i++) roles.push('d'); roles.push('m'); if(n >= 4) roles.push('t'); if(n === 6) roles.push('c');
  const col = [], vis = $('rccVis');
  for(let i = 1; i <= 6; i++){
    const s = $('rccB' + i); if(!s) continue; const f = s.closest('.field'), lb = document.querySelector('label[for="rccB' + i + '"]'), r = roles[i - 1];
    if(f) f.hidden = !r; if(r && lb && lb.dataset[r]) lb.textContent = lb.dataset[r].replace('{n}', i); if(r) col.push([r, s.value]);
  }
  if(vis){ vis.innerHTML = ''; col.forEach(([r, c]) => { const sp = document.createElement('span'); sp.style.background = (RCC[c] || {}).h || '#ccc'; if(r === 't') sp.className = 'rcc-tol'; vis.appendChild(sp); }); }
  let digits = '', mult = null, tol = 20, tcr = null;
  for(const [r, c] of col){ const k = RCC[c] || {};
    if(r === 'd'){ if(k.d === undefined) return b4Fail(ids, msg, 'd'); digits += k.d; }
    else if(r === 'm'){ if(k.m === undefined) return b4Fail(ids, msg, 'm'); mult = k.m; }
    else if(r === 't'){ if(k.t === undefined) return b4Fail(ids, msg, 't'); tol = k.t; }
    else { if(k.c === undefined) return b4Fail(ids, msg, 'c'); tcr = k.c; } }
  b4Ok(msg);
  const R = Number(digits) * Math.pow(10, mult), Rr = +R.toPrecision(12);
  setT('rccR', rccOhm(Rr)); setT('rccTol', '±' + nwNum(tol, 2) + ' %');
  setT('rccMin', rccOhm(+(Rr * (1 - tol / 100)).toPrecision(12))); setT('rccMax', rccOhm(+(Rr * (1 + tol / 100)).toPrecision(12)));
  setT('rccTcr', tcr === null ? (b6D('rccTcr', 'none') || '—') : '±' + tcr + ' ppm/K');
}
/* --- Voltage drop (resistive, conductor at 20 °C; IACS copper 1/58 Ω·mm²/m, aluminium 61 % IACS) --- */
function vdrCalc(){
  if(!$('vdrV')) return;
  const ids = ['vdrDrop', 'vdrPct', 'vdrEnd', 'vdrR', 'vdrLoss', 'vdrMax'], msg = $('vdrMsg');
  const ph = $('vdrPhase').value, rho = $('vdrMat').value === 'al' ? 0.017241 / 0.61 : 0.017241;
  const V = b4In('vdrV'), I = b4In('vdrI'), A = b4In('vdrA'); let L = b4In('vdrL');
  if($('vdrLU').value === 'ft') L *= 0.3048;
  if(!(V > 0) || !(I > 0) || !(L > 0) || !(A > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const R1 = rho * L / A, k = ph === '3' ? Math.sqrt(3) : 2, dV = k * I * R1, pct = dV / V * 100;
  const loss = (ph === '3' ? 3 : 2) * I * I * R1;
  setT('vdrDrop', b4Fix(dV, 2) + ' V'); setT('vdrPct', b4Fix(pct, 2) + ' %'); setT('vdrEnd', b4Fix(V - dV, 1) + ' V');
  setT('vdrR', b4Fix(R1, 4) + ' Ω'); setT('vdrLoss', b4Fix(loss, 1) + ' W');
  const mx = 3 / pct * L; setT('vdrMax', $('vdrLU').value === 'ft' ? nwNum(mx / 0.3048, 0) + ' ft' : nwNum(mx, 0) + ' m');
}
/* --- Molarity (amount concentration, IUPAC) and dilution C1V1 = C2V2 --- */
function molCalc(){
  if(!$('molFind')) return;
  const ids = ['molC', 'molN', 'molG', 'molV'], msg = $('molMsg'), f = $('molFind').value;
  const g = b4In('molMass'), mw = b4In('molMw'), v = b4In('molVol'), c = b4In('molConc');
  ['molMass', 'molVol', 'molConc'].forEach(id => { const e = $(id) && $(id).closest('.field'); if(e) e.hidden = (f === 'mass' && id === 'molMass') || (f === 'conc' && id === 'molConc') || (f === 'vol' && id === 'molVol'); });
  if(!(mw > 0)) return b4Fail(ids, msg, 'x');
  let G = g, V = v, C = c;
  if(f === 'conc'){ if(!(g >= 0) || !(v > 0)) return b4Fail(ids, msg, 'x'); C = g / mw / (v / 1000); }
  else if(f === 'mass'){ if(!(c >= 0) || !(v > 0)) return b4Fail(ids, msg, 'x'); G = c * (v / 1000) * mw; }
  else { if(!(g > 0) || !(c > 0)) return b4Fail(ids, msg, 'x'); V = g / mw / c * 1000; }
  b4Ok(msg);
  setT('molC', b4G(+C.toPrecision(6)) + ' mol/L'); setT('molN', b4G(+(G / mw).toPrecision(6)) + ' mol'); setT('molG', b4G(+G.toPrecision(6)) + ' g'); setT('molV', b4G(+V.toPrecision(6)) + ' mL');
}
function dilCalc(){
  if(!$('dilC1')) return;
  const ids = ['dilV2', 'dilAdd', 'dilFactor'], msg = $('dilMsg'), c1 = b4In('dilC1'), v1 = b4In('dilV1'), c2 = b4In('dilC2');
  if(!(c1 > 0) || !(v1 > 0) || !(c2 > 0)) return b4Fail(ids, msg, 'x');
  if(c2 > c1) return b4Fail(ids, msg, 'up');
  b4Ok(msg);
  const v2 = c1 * v1 / c2;
  setT('dilV2', b4G(+v2.toPrecision(6)) + ' mL'); setT('dilAdd', b4G(+(v2 - v1).toPrecision(6)) + ' mL'); setT('dilFactor', '1 : ' + b4G(+(c1 / c2).toPrecision(6)));
}
/* --- Molar mass from a chemical formula (CIAAW abridged standard atomic weights 2024) --- */
const MW_AW = {H: 1.0080, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95,
  K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.630, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798,
  Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.222, Nb: 92.906, Mo: 95.95, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71, Sb: 121.76, Te: 127.60, I: 126.90, Xe: 131.29,
  Cs: 132.91, Ba: 137.33, La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Sm: 150.36, Eu: 151.96, Gd: 157.25, Tb: 158.93, Dy: 162.50, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97,
  Hf: 178.49, Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59, Tl: 204.38, Pb: 207.2, Bi: 208.98, Th: 232.04, Pa: 231.04, U: 238.03};
const MW_NONE = ['Tc', 'Pm', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr'];
function mwParse(s){
  const parts = s.replace(/\s+/g, '').split(/[·•*.]/); const tot = {};
  for(let part of parts){
    if(!part) return {err: 'x'};
    let mult = 1; const m = /^(\d+)(.*)$/.exec(part); if(m){ mult = +m[1]; part = m[2]; if(!part) return {err: 'x'}; }
    const stack = [{}]; let i = 0;
    while(i < part.length){
      const ch = part[i];
      if(ch === '(' || ch === '['){ stack.push({}); i++; continue; }
      if(ch === ')' || ch === ']'){ if(stack.length < 2) return {err: 'x'}; i++; let n = ''; while(/\d/.test(part[i] || '')) n += part[i++]; const g = stack.pop(), k = n ? +n : 1, top = stack[stack.length - 1]; for(const e in g) top[e] = (top[e] || 0) + g[e] * k; continue; }
      const em = /^([A-Z][a-z]?)(\d*)/.exec(part.slice(i)); if(!em) return {err: 'x'};
      const sym = em[1]; if(MW_NONE.includes(sym)) return {err: 'r', sym}; if(MW_AW[sym] === undefined) return {err: 'u', sym};
      const top = stack[stack.length - 1]; top[sym] = (top[sym] || 0) + (em[2] ? +em[2] : 1); i += em[0].length;
    }
    if(stack.length !== 1) return {err: 'x'};
    for(const e in stack[0]) tot[e] = (tot[e] || 0) + stack[0][e] * mult;
  }
  return Object.keys(tot).length ? {tot} : {err: 'x'};
}
function mwCalc(){
  if(!$('mwF')) return;
  const ids = ['mwM', 'mwAtoms', 'mwComp'], msg = $('mwMsg'), r = mwParse(b6Txt('mwF'));
  if(r.err){ b4Fail(ids, msg, r.err); if(msg && r.sym) msg.textContent = msg.textContent.replace('{s}', r.sym); return; }
  b4Ok(msg);
  let M = 0, n = 0; for(const e in r.tot){ M += MW_AW[e] * r.tot[e]; n += r.tot[e]; }
  setT('mwM', b4Fix(M, 3) + ' g/mol'); setT('mwAtoms', nwNum(n, 0));
  setT('mwComp', Object.keys(r.tot).map(e => e + ' ' + r.tot[e] + ' × ' + nwNum(MW_AW[e], 4) + ' = ' + b4Fix(MW_AW[e] * r.tot[e], 3) + ' (' + b4Fix(MW_AW[e] * r.tot[e] / M * 100, 2) + ' %)').join('\n'));
}
/* --- Tire size: metric size W/AR R rim --- */
function tireCalc(){
  if(!$('tireW')) return;
  const ids = ['tireD', 'tireSW', 'tireCirc', 'tireRev', 'tireD2', 'tireDiff', 'tireSpeed'], msg = $('tireMsg');
  const v = ['tireW', 'tireAR', 'tireRim', 'tireW2', 'tireAR2', 'tireRim2'].map(b4In);
  if(!(v[0] >= 100 && v[0] <= 450 && v[1] >= 20 && v[1] <= 100 && v[2] >= 10 && v[2] <= 30 && v[3] >= 100 && v[3] <= 450 && v[4] >= 20 && v[4] <= 100 && v[5] >= 10 && v[5] <= 30)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const sw = v[0] * v[1] / 100, D = v[2] * 25.4 + 2 * sw, D2 = v[5] * 25.4 + 2 * v[3] * v[4] / 100, C = Math.PI * D, d = (D2 / D - 1) * 100;
  setT('tireD', b4Fix(D, 1) + ' mm (' + b4Fix(D / 25.4, 2) + ' in)'); setT('tireSW', b4Fix(sw, 1) + ' mm'); setT('tireCirc', b4Fix(C, 0) + ' mm');
  setT('tireRev', nwNum(Math.round(1e6 / C), 0)); setT('tireD2', b4Fix(D2, 1) + ' mm (' + b4Fix(D2 / 25.4, 2) + ' in)');
  setT('tireDiff', (d > 0 ? '+' : d < 0 ? '−' : '') + b4Fix(Math.abs(d), 2) + ' %'); setT('tireSpeed', b4Fix(100 * D2 / D, 1));
}
/* --- Refinance --- */
function rfiCalc(){
  if(!$('rfiBal')) return;
  const ids = ['rfiOldPay', 'rfiNewPay', 'rfiSave', 'rfiBreak', 'rfiOldInt', 'rfiNewInt', 'rfiNet', 'rfiVerdict'], msg = $('rfiMsg');
  const P = b4In('rfiBal'), r1 = b4In('rfiRate'), y1 = b4In('rfiLeft'), r2 = b4In('rfiNewRate'), y2 = b4In('rfiNewTerm'), cost = b4In('rfiCost');
  if(!(P > 0) || !(r1 >= 0 && r1 <= 30) || !(r2 >= 0 && r2 <= 30) || !(y1 >= 1 && y1 <= 40) || !(y2 >= 1 && y2 <= 40) || !(cost >= 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const n1 = Math.round(y1 * 12), n2 = Math.round(y2 * 12), p1 = b6Pay(P, r1, n1), p2 = b6Pay(P, r2, n2), s = p1 - p2;
  const old = p1 * n1, neu = p2 * n2 + cost, net = old - neu;
  setT('rfiOldPay', money(p1)); setT('rfiNewPay', money(p2)); setT('rfiSave', (s < 0 ? '−' : '') + money(Math.abs(s)));
  setT('rfiBreak', s > 0 ? nwNum(Math.ceil(cost / s), 0) : b6D('rfiBreak', 'never'));
  setT('rfiOldInt', money(old - P)); setT('rfiNewInt', money(p2 * n2 - P)); setT('rfiNet', (net < 0 ? '−' : '') + money(Math.abs(net)));
  setT('rfiVerdict', net > 0 ? b6D('rfiVerdict', 'yes') : b6D('rfiVerdict', 'no'));
}
/* --- Mortgage payoff with extra payments --- */
function b6Amort(P, ratePct, pay, maxN){ const r = ratePct / 1200; let b = P, n = 0, I = 0;
  while(b > 0.005 && n < maxN){ const i = b * r; I += i; b = b + i - pay; n++; } return {n, I: I + Math.min(0, b), left: b}; }
function mpoCalc(){
  if(!$('mpoBal')) return;
  const ids = ['mpoPay', 'mpoTotal', 'mpoNew', 'mpoSaved', 'mpoIntOld', 'mpoIntNew', 'mpoIntSave'], msg = $('mpoMsg');
  const P = b4In('mpoBal'), r = b4In('mpoRate'), y = b4In('mpoLeft'), ex = b4In('mpoExtra'), lump = b4In('mpoLump');
  if(!(P > 0) || !(r >= 0 && r <= 30) || !(y >= 1 && y <= 40) || !(ex >= 0) || !(lump >= 0 && lump < P)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const n = Math.round(y * 12), pay = b6Pay(P, r, n), base = b6Amort(P, r, pay, n + 1), fast = b6Amort(P - lump, r, pay + ex, n + 1);
  setT('mpoPay', money(pay)); setT('mpoTotal', money(pay + ex)); setT('mpoNew', b6Ym('mpoNew', fast.n)); setT('mpoSaved', b6Ym('mpoSaved', Math.max(0, n - fast.n)));
  setT('mpoIntOld', money(base.I)); setT('mpoIntNew', money(fast.I)); setT('mpoIntSave', money(Math.max(0, base.I - fast.I)));
}
/* --- Debt consolidation --- */
function dcsCalc(){
  if(!$('dcsB1')) return;
  const ids = ['dcsOldPay', 'dcsOldTime', 'dcsOldInt', 'dcsLoan', 'dcsNewPay', 'dcsNewInt', 'dcsSave', 'dcsVerdict'], msg = $('dcsMsg');
  let sum = 0, pays = 0, I = 0, mx = 0, any = false;
  for(let i = 1; i <= 3; i++){
    const b = b4In('dcsB' + i) || 0, r = b4In('dcsR' + i) || 0, p = b4In('dcsP' + i) || 0;
    if(b < 0 || r < 0 || r > 100 || p < 0) return b4Fail(ids, msg, 'x');
    if(b === 0) continue; any = true;
    if(p <= b * r / 1200) return b4Fail(ids, msg, 'pay');
    const a = b6Amort(b, r, p, 1200); if(a.n >= 1200) return b4Fail(ids, msg, 'pay');
    sum += b; pays += p; I += a.I; mx = Math.max(mx, a.n);
  }
  const nr = b4In('dcsRate'), ny = b4In('dcsTerm'), fee = b4In('dcsFee');
  if(!any || !(nr >= 0 && nr <= 100) || !(ny >= 0.5 && ny <= 30) || !(fee >= 0 && fee <= 20)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const loan = sum * (1 + fee / 100), n = Math.round(ny * 12), p2 = b6Pay(loan, nr, n), cost2 = p2 * n - sum, sv = I - cost2;
  setT('dcsOldPay', money(pays)); setT('dcsOldTime', b6Ym('dcsOldTime', mx)); setT('dcsOldInt', money(I)); setT('dcsLoan', money(loan));
  setT('dcsNewPay', money(p2)); setT('dcsNewInt', money(cost2)); setT('dcsSave', (sv < 0 ? '−' : '') + money(Math.abs(sv)));
  setT('dcsVerdict', sv > 0 ? b6D('dcsVerdict', 'yes') : b6D('dcsVerdict', 'no'));
}
/* --- Day of the week, ISO week, day of year --- */
function b6Day(v){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if(!m || +m[1] < 1) return null;
  const d = new Date(Date.UTC(2000, +m[2] - 1, +m[3])); d.setUTCFullYear(+m[1], +m[2] - 1, +m[3]);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d.getTime() : null; }
function dowCalc(){
  if(!$('dowDate')) return;
  const de = $('dowDate');
  if(!de.value && !de.dataset.init){ const n = new Date(); de.value = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }
  de.dataset.init = '1';
  const ids = ['dowDay', 'dowLong', 'dowIso', 'dowDoy', 'dowLeft', 'dowLeap'], msg = $('dowMsg'), t = b6Day(de.value);
  if(t === null) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const d = new Date(t), y = d.getUTCFullYear(), l = pageLangCode();
  try { setT('dowDay', new Intl.DateTimeFormat(l, {timeZone: 'UTC', weekday: 'long'}).format(d));
        setT('dowLong', new Intl.DateTimeFormat(l + '-u-nu-latn', {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}).format(d)); }
  catch(_) { setT('dowDay', String(d.getUTCDay())); setT('dowLong', d.toISOString().slice(0, 10)); }
  const wd = (d.getUTCDay() + 6) % 7, th = new Date(t + (3 - wd) * 86400000), wy = th.getUTCFullYear();
  const jan = y0 => { const j = new Date(0); j.setUTCFullYear(y0, 0, 1); return j.getTime(); };
  const wk = 1 + Math.floor((th - jan(wy)) / 86400000 / 7);
  setT('dowIso', String(wy).padStart(4, '0') + '-W' + String(wk).padStart(2, '0') + '-' + (wd + 1));
  const doy = Math.round((t - jan(y)) / 86400000) + 1, leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  setT('dowDoy', nwNum(doy, 0)); setT('dowLeft', nwNum((leap ? 366 : 365) - doy, 0)); setT('dowLeap', leap ? b6D('dowLeap', 'yes') : b6D('dowLeap', 'no'));
}
const B6 = {bhx: bhxCalc, ldv: ldvCalc, seq: seqCalc, pvl: pvlCalc, sfa: sfaCalc, hix: hixCalc, rcc: rccCalc, vdr: vdrCalc, mol: molCalc, dil: dilCalc, mw: mwCalc, tire: tireCalc, rfi: rfiCalc, mpo: mpoCalc, dcs: dcsCalc, dow: dowCalc};
function b6All(){ Object.values(B6).forEach(f => { try { f(); } catch(e) { console.error(e); } }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(bhx|ldv|seq|pvl|sfa|hix|rcc|vdr|mol|dil|mw|tire|rfi|mpo|dcs|dow)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B6[m[1]]();
}));
document.addEventListener('numera:languagechange', b6All);
window.addEventListener('DOMContentLoaded', b6All);
/* ===== Batch 7 (12 Dec 2026): 7 new tools — wtk awc les dtf mtc sri irc ===== */
const b7Hide = (id, h) => { const e = $(id); const f = e && (e.closest('.field') || e.closest('.rrow')); if(f) f.hidden = !!h; };
const b7Pct = (x, d) => (x < 0 ? '−' : '') + b4Fix(Math.abs(x), d == null ? 2 : d) + ' %';
/* --- Water tank capacity --- */
function b7Seg(r, h){ if(h <= 0) return 0; if(h >= 2 * r) return Math.PI * r * r; return r * r * Math.acos((r - h) / r) - (r - h) * Math.sqrt(2 * r * h - h * h); }
function wtkCalc(){
  if(!$('wtkShape')) return;
  const ids = ['wtkCap', 'wtkM3', 'wtkUs', 'wtkUk', 'wtkNow', 'wtkPct', 'wtkDays'], msg = $('wtkMsg'), s = $('wtkShape').value;
  const f = {cm: 0.1, m: 10, in: 0.254, ft: 3.048}[$('wtkUnit').value] || 0.1;   /* to decimetres: 1 dm³ = 1 L */
  b7Hide('wtkL', s === 'vcyl'); b7Hide('wtkW', s !== 'rect'); b7Hide('wtkD', s === 'rect'); b7Hide('wtkH', s === 'hcyl');
  const L = b4In('wtkL') * f, W = b4In('wtkW') * f, D = b4In('wtkD') * f, H = b4In('wtkH') * f, lvRaw = $('wtkFill').value.trim(), use = b4In('wtkUse');
  const need = s === 'rect' ? [L, W, H] : s === 'vcyl' ? [D, H] : [D, L];
  if(!need.every(v => v > 0 && isFinite(v))) return b4Fail(ids, msg, 'x');
  const top = s === 'hcyl' ? D : H, lv = lvRaw === '' ? top : b4In('wtkFill') * f;
  if(!(lv >= 0)) return b4Fail(ids, msg, 'x');
  if(lv > top * (1 + 1e-9)) return b4Fail(ids, msg, 'lvl');
  b4Ok(msg);
  const r = D / 2, cap = s === 'rect' ? L * W * H : s === 'vcyl' ? Math.PI * r * r * H : Math.PI * r * r * L;
  const now = s === 'rect' ? L * W * lv : s === 'vcyl' ? Math.PI * r * r * lv : b7Seg(r, lv) * L;
  setT('wtkCap', b4Fix(cap, 1) + ' L'); setT('wtkM3', b4Fix(cap / 1000, 3) + ' m³'); setT('wtkUs', b4Fix(cap / 3.785411784, 1) + ' gal');
  setT('wtkUk', b4Fix(cap / 4.54609, 1) + ' gal'); setT('wtkNow', b4Fix(now, 1) + ' L'); setT('wtkPct', b4Fix(now / cap * 100, 1) + ' %');
  setT('wtkDays', use > 0 ? b4Fix(now / use, 1) : '—');
}
/* --- Amps ↔ watts ↔ kVA --- */
function awcCalc(){
  if(!$('awcSys')) return;
  const ids = ['awcA', 'awcW', 'awcKw', 'awcKva', 'awcHp', 'awcCv', 'awcFormula'], msg = $('awcMsg'), sys = $('awcSys').value, from = $('awcFrom').value;
  b7Hide('awcPf', sys === 'dc');
  const v = b4In('awcVal'), V = b4In('awcV'), pf = sys === 'dc' ? 1 : b4In('awcPf');
  if(!(v > 0) || !(V > 0) || !(pf > 0 && pf <= 1)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const k = sys === 'ac3' ? Math.sqrt(3) : 1;
  let I;
  if(from === 'a') I = v; else if(from === 'kva') I = v * 1000 / (k * V);
  else { const P = from === 'w' ? v : from === 'kw' ? v * 1000 : from === 'hp' ? v * 745.6999 : v * 735.4988; I = P / (k * V * pf); }
  const S = k * V * I, P = S * pf;
  setT('awcA', b4Fix(I, 2) + ' A'); setT('awcW', b4Fix(P, 0) + ' W'); setT('awcKw', b4Fix(P / 1000, 3) + ' kW'); setT('awcKva', b4Fix(S / 1000, 3) + ' kVA');
  setT('awcHp', b4Fix(P / 745.6999, 2) + ' hp'); setT('awcCv', b4Fix(P / 735.4988, 2));
  setT('awcFormula', sys === 'dc' ? 'P = V × I' : sys === 'ac1' ? 'P = V × I × PF · S = V × I' : 'P = √3 × V(L-L) × I × PF · S = √3 × V × I');
}
/* --- Exact rationals (BigInt) for the equation solver and decimal → fraction --- */
const b7Abs = a => a < 0n ? -a : a;
function b7Gcd(a, b){ a = b7Abs(a); b = b7Abs(b); while(b){ [a, b] = [b, a % b]; } return a; }
function b7Q(n, d){ if(d === 0n) throw new Error('div0'); if(d < 0n){ n = -n; d = -d; } const g = b7Gcd(n, d) || 1n; return [n / g, d / g]; }
const b7Add = (a, b) => b7Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const b7Sub = (a, b) => b7Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const b7Mul = (a, b) => b7Q(a[0] * b[0], a[1] * b[1]);
const b7Div = (a, b) => b7Q(a[0] * b[1], a[1] * b[0]);
function b7Dec(s){ const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s); if(!m || !(m[2] + (m[3] || '')).length) return null;
  const fr = m[3] || ''; return b7Q(BigInt((m[1] === '-' ? '-' : '') + ((m[2] || '0') + fr)), 10n ** BigInt(fr.length)); }
function b7Parse(raw){
  const s = String(raw).trim().replace(/\s+/g, '').replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.');
  if(!s || s.length > 40) return null;
  const p = s.split('/'); if(p.length > 2) return null;
  const a = b7Dec(p[0]); if(!a) return null; if(p.length === 1) return a;
  const b = b7Dec(p[1]); if(!b || b[0] === 0n) return null; return b7Div(a, b);
}
const b7Num = q => Number(q[0]) / Number(q[1]);
function b7Show(q){ const t = (q[0] < 0n ? '−' : '') + b7Abs(q[0]).toString(); return q[1] === 1n ? t : t + '/' + q[1].toString() + ' ≈ ' + b4G(b7Num(q)); }
/* --- System of linear equations (2×2, 3×3): exact Gaussian elimination + Cramer determinants --- */
function b7Det(M){ const n = M.length; if(n === 2) return b7Sub(b7Mul(M[0][0], M[1][1]), b7Mul(M[0][1], M[1][0]));
  let d = [0n, 1n]; for(let j = 0; j < 3; j++){ const minor = [1, 2].map(i => [0, 1, 2].filter(c => c !== j).map(c => M[i][c])); const t = b7Mul(M[0][j], b7Det(minor)); d = j % 2 ? b7Sub(d, t) : b7Add(d, t); } return d; }
function lesCalc(){
  if(!$('lesN')) return;
  const n = +$('lesN').value, V = ['x', 'y', 'z'];
  const ids = ['lesX', 'lesY', 'lesZ', 'lesType', 'lesDet', 'lesDets', 'lesSys'], msg = $('lesMsg');
  for(let i = 1; i <= 3; i++){ for(let j = 1; j <= 3; j++) b7Hide('lesA' + i + j, i > n || j > n); b7Hide('lesB' + i, i > n); }
  b7Hide('lesZ', n < 3);
  const A = [], B = [];
  for(let i = 1; i <= n; i++){ const row = []; for(let j = 1; j <= n; j++){ const q = b7Parse($('lesA' + i + j).value); if(!q) return b4Fail(ids, msg, 'x'); row.push(q); }
    const b = b7Parse($('lesB' + i).value); if(!b) return b4Fail(ids, msg, 'x'); A.push(row); B.push(b); }
  b4Ok(msg);
  const term = (q, v, first) => { if(q[0] === 0n) return ''; const neg = q[0] < 0n, a = [b7Abs(q[0]), q[1]], one = a[0] === a[1];
    const c = one ? '' : (a[1] === 1n ? a[0].toString() : '(' + a[0] + '/' + a[1] + ')');
    return (first ? (neg ? '−' : '') : (neg ? ' − ' : ' + ')) + c + v; };
  setT('lesSys', A.map((row, i) => { let s = ''; row.forEach((q, j) => { const t = term(q, V[j], s === ''); s += t; }); return (s || '0') + ' = ' + b7Show(B[i]).split(' ≈ ')[0]; }).join('\n'));
  /* elimination on [A|B] */
  const M = A.map((r, i) => r.concat([B[i]])); let rank = 0; const piv = [];
  for(let c = 0; c < n && rank < n; c++){
    let p = -1; for(let r = rank; r < n; r++) if(M[r][c][0] !== 0n){ p = r; break; }
    if(p < 0) continue; [M[rank], M[p]] = [M[p], M[rank]];
    const pv = M[rank][c]; M[rank] = M[rank].map(x => b7Div(x, pv));
    for(let r = 0; r < n; r++) if(r !== rank && M[r][c][0] !== 0n){ const f = M[r][c]; M[r] = M[r].map((x, k) => b7Sub(x, b7Mul(f, M[rank][k]))); }
    piv.push(c); rank++;
  }
  const incons = M.some(r => r.slice(0, n).every(x => x[0] === 0n) && r[n][0] !== 0n);
  const D = b7Det(A); setT('lesDet', b7Show(D));
  ['lesX', 'lesY', 'lesZ'].forEach(id => setT(id, '—'));
  if(incons){ setT('lesType', b6D('lesType', 'n')); setT('lesDets', '—'); return; }
  if(rank < n){ setT('lesType', b6D('lesType', 'i')); setT('lesDets', '—'); return; }
  setT('lesType', b6D('lesType', 'u'));
  const sol = new Array(n); piv.forEach((c, r) => { sol[c] = M[r][n]; });
  sol.forEach((q, j) => setT(['lesX', 'lesY', 'lesZ'][j], b7Show(q)));
  setT('lesDets', V.slice(0, n).map((v, j) => 'D' + v + ' = ' + b7Show(b7Det(A.map((r, i) => r.map((x, k) => k === j ? B[i] : x)))).split(' ≈ ')[0]).join(' · '));
}
/* --- Decimal → fraction (terminating or repeating), best approximation with a denominator limit --- */
function dtfParse(raw){
  const s = String(raw).trim().replace(/\s+/g, '').replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.');
  const m = /^([+-]?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/.exec(s);
  if(!m || s.length > 60 || !((m[2] || '') + (m[3] || '') + (m[4] || '')).length) return null;
  const neg = m[1] === '-', I = m[2] || '0', N = m[3] || '', R = m[4] || '';
  let q;
  if(!R) q = b7Q(BigInt(I + N), 10n ** BigInt(N.length));
  else q = b7Q(BigInt(I + N + R) - BigInt(I + N), 10n ** BigInt(N.length) * (10n ** BigInt(R.length) - 1n));
  return {q: neg ? [-q[0], q[1]] : q, I, N, R, neg};
}
function b7Limit(q, max){ /* best rational approximation with denominator ≤ max (as Python's Fraction.limit_denominator) */
  if(q[1] <= max) return q;
  const neg = q[0] < 0n; let n = b7Abs(q[0]), d = q[1], p0 = 0n, q0 = 1n, p1 = 1n, q1 = 0n;
  while(true){ const a = n / d, q2 = q0 + a * q1; if(q2 > max) break; [p0, q0, p1, q1] = [p1, q1, p0 + a * p1, q2]; [n, d] = [d, n - a * d]; if(d === 0n) break; }
  const k = (max - q0) / q1, b1 = b7Q(p0 + k * p1, q0 + k * q1), b2 = b7Q(p1, q1), x = [b7Abs(q[0]), q[1]];
  const e1 = b7Abs(b7Sub(b1, x)[0]) * b2[1], e2 = b7Abs(b7Sub(b2, x)[0]) * b1[1];   /* compare |b1−x| and |b2−x| exactly */
  const r = e2 <= e1 ? b2 : b1; return neg ? [-r[0], r[1]] : r;
}
function dtfCalc(){
  if(!$('dtfIn')) return;
  const ids = ['dtfFrac', 'dtfMixed', 'dtfPct', 'dtfSteps', 'dtfApprox', 'dtfErr'], msg = $('dtfMsg'), p = dtfParse($('dtfIn').value), mx = b4In('dtfMax');
  if(!p || !(Number.isInteger(mx) && mx >= 1 && mx <= 1e9)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const q = p.q, sg = q[0] < 0n ? '−' : '', A = b7Abs(q[0]), fr = q[1] === 1n ? sg + A : sg + A + '/' + q[1];
  setT('dtfFrac', fr);
  const W = A / q[1], Rm = A % q[1]; setT('dtfMixed', Rm === 0n ? sg + W : sg + (W ? W + ' ' : '') + Rm + '/' + q[1]);
  setT('dtfPct', b4G(b7Num(q) * 100) + ' %');
  let st;
  if(!p.R){ const n0 = BigInt(p.I + p.N), d0 = 10n ** BigInt(p.N.length), g = b7Gcd(n0, d0) || 1n;
    st = (p.neg ? '−' : '') + p.I + (p.N ? '.' + p.N : '') + ' = ' + sg + n0 + '/' + d0 + (g > 1n ? ' = ' + sg + '(' + n0 + ' ÷ ' + g + ')/(' + d0 + ' ÷ ' + g + ')' : '') + ' = ' + fr; }
  else { const a = BigInt(p.I + p.N + p.R), b = BigInt(p.I + p.N), den = 10n ** BigInt(p.N.length) * (10n ** BigInt(p.R.length) - 1n);
    st = (p.neg ? '−' : '') + p.I + '.' + p.N + '(' + p.R + ') = ' + sg + '(' + a + ' − ' + b + ')/' + den + ' = ' + sg + (a - b) + '/' + den + ' = ' + fr; }
  setT('dtfSteps', st);
  const ap = b7Limit(q, BigInt(mx)); setT('dtfApprox', (ap[0] < 0n ? '−' : '') + b7Abs(ap[0]) + (ap[1] === 1n ? '' : '/' + ap[1]));
  const e = Math.abs(b7Num(b7Sub(ap, q))); setT('dtfErr', e === 0 ? '0' : b4G(e));
}
/* --- 24-hour (military) time converter --- */
function mtcParse(raw){
  let s = String(raw).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  let ap = null;
  const sm = /\s*(a\.?\s?m\.?|p\.?\s?m\.?|ص|م|上午|下午)\s*$/.exec(s), pm0 = /^(上午|下午)\s*/.exec(s);
  if(sm){ ap = /^(a|ص|上)/.test(sm[1]) ? 'am' : 'pm'; s = s.slice(0, sm.index).trim(); }
  else if(pm0){ ap = pm0[1] === '上午' ? 'am' : 'pm'; s = s.slice(pm0[0].length).trim(); }
  s = s.replace(/\s*(hours|hrs|h)$/, '');
  let h, m = 0, sec = 0, mm;
  if((mm = /^(\d{1,2})(?:[:.h](\d{2}))?(?:[:.](\d{2}))?$/.exec(s))){ h = +mm[1]; m = mm[2] ? +mm[2] : 0; sec = mm[3] ? +mm[3] : 0; }
  else if(!ap && (mm = /^(\d{2})(\d{2})$/.exec(s))){ h = +mm[1]; m = +mm[2]; }
  else return null;
  if(m > 59 || sec > 59) return null;
  if(ap){ if(h < 1 || h > 12) return null; h = (h % 12) + (ap === 'pm' ? 12 : 0); }
  else if(h > 24 || (h === 24 && (m || sec))) return null;
  return {h, m, sec};
}
function mtcCalc(){
  if(!$('mtcIn')) return;
  const ids = ['mtc24', 'mtc12', 'mtcMil', 'mtcMin', 'mtcNote'], msg = $('mtcMsg'), t = mtcParse($('mtcIn').value);
  if(!t) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const p2 = x => String(x).padStart(2, '0'), ss = t.sec ? ':' + p2(t.sec) : '';
  setT('mtc24', p2(t.h) + ':' + p2(t.m) + ss);
  const h12 = t.h % 12 === 0 ? 12 : t.h % 12, sfx = b6D('mtc12', t.h % 24 < 12 ? 'am' : 'pm') || (t.h % 24 < 12 ? 'AM' : 'PM');
  setT('mtc12', (b6D('mtc12', 'f') || '{t} {s}').replace('{t}', h12 + ':' + p2(t.m) + ss).replace('{s}', sfx));
  setT('mtcMil', (b6D('mtcMil', 'f') || '{t}').replace('{t}', p2(t.h) + p2(t.m)));
  setT('mtcMin', nwNum(t.h * 60 + t.m, 0));
  const note = t.h === 24 ? 'end' : (t.h === 0 && !t.m && !t.sec) ? 'mid' : (t.h === 12 && !t.m && !t.sec) ? 'noon' : 'none';
  setT('mtcNote', b6D('mtcNote', note) || '—');
}
/* --- Salary increase --- */
function sriCalc(){
  if(!$('sriCur')) return;
  const ids = ['sriNew', 'sriInc', 'sriPct', 'sriYearInc', 'sriNewYear', 'sriReal', 'sriProj'], msg = $('sriMsg');
  const cur = b4In('sriCur'), per = $('sriPer').value === 'year' ? 1 : 12, ty = $('sriType').value, v = b4In('sriVal'), inf = b4In('sriInfl'), yrs = b4In('sriYears');
  const lb = document.querySelector('label[for="sriVal"]'); if(lb && lb.dataset[ty]) lb.textContent = lb.dataset[ty];
  if(!(cur > 0) || !isFinite(v) || !(inf > -100 && inf <= 1000) || !(Number.isInteger(yrs) && yrs >= 1 && yrs <= 50)) return b4Fail(ids, msg, 'x');
  const nw = ty === 'pct' ? cur * (1 + v / 100) : ty === 'amt' ? cur + v : v;
  if(!(nw > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const inc = nw - cur, pct = inc / cur * 100, real = ((1 + pct / 100) / (1 + inf / 100) - 1) * 100;
  const sm = x => (x < 0 ? '−' : '') + money(Math.abs(x));
  setT('sriNew', money(nw)); setT('sriInc', sm(inc)); setT('sriPct', b7Pct(pct)); setT('sriYearInc', sm(inc * per)); setT('sriNewYear', money(nw * per));
  setT('sriReal', b7Pct(real)); setT('sriProj', money(cur * Math.pow(1 + pct / 100, yrs)));
}
/* --- Interest rate from a payment or from a flat rate (actuarial method, monthly unit-period) --- */
function b7Rate(P, pay, n){ /* monthly rate r with P = pay × (1 − (1 + r)^−n) / r */
  if(pay * n <= P * (1 + 1e-12)) return pay * n >= P * (1 - 1e-12) ? 0 : NaN;
  let lo = 0, hi = 1; const pv = r => pay * (1 - Math.pow(1 + r, -n)) / r;
  while(pv(hi) > P && hi < 1e6) hi *= 2;
  for(let i = 0; i < 200; i++){ const m = (lo + hi) / 2; if(m === 0 || pv(m) > P) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function ircCalc(){
  if(!$('ircMode')) return;
  const ids = ['ircApr', 'ircEar', 'ircPayOut', 'ircTot', 'ircInt', 'ircFlatOut', 'ircAprFee'], msg = $('ircMsg'), mode = $('ircMode').value;
  b7Hide('ircPay', mode !== 'pay'); b7Hide('ircFlat', mode !== 'flat');
  const P = b4In('ircP'), n = b4In('ircN'), fee = $('ircFee').value.trim() === '' ? 0 : b4In('ircFee');
  if(!(P > 0) || !(Number.isInteger(n) && n >= 1 && n <= 600) || !(fee >= 0 && fee < P)) return b4Fail(ids, msg, 'x');
  let pay;
  if(mode === 'flat'){ const f = b4In('ircFlat'); if(!(f >= 0 && f <= 100)) return b4Fail(ids, msg, 'x'); pay = P * (1 + f / 100 * n / 12) / n; }
  else { pay = b4In('ircPay'); if(!(pay > 0)) return b4Fail(ids, msg, 'x'); }
  const r = b7Rate(P, pay, n); if(!isFinite(r)) return b4Fail(ids, msg, 'low');
  b4Ok(msg);
  const rf = b7Rate(P - fee, pay, n), tot = pay * n;
  setT('ircApr', b7Pct(r * 1200, 3)); setT('ircEar', b7Pct((Math.pow(1 + r, 12) - 1) * 100, 3)); setT('ircPayOut', money(pay));
  setT('ircTot', money(tot)); setT('ircInt', money(tot - P)); setT('ircFlatOut', b7Pct((tot - P) / P / (n / 12) * 100, 3));
  setT('ircAprFee', isFinite(rf) ? b7Pct(rf * 1200, 3) : '—');
}
const B7 = {wtk: wtkCalc, awc: awcCalc, les: lesCalc, dtf: dtfCalc, mtc: mtcCalc, sri: sriCalc, irc: ircCalc};
function b7All(){ Object.values(B7).forEach(f => { try { f(); } catch(e) { console.error(e); } }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(wtk|awc|les|dtf|mtc|sri|irc)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B7[m[1]]();
}));
document.addEventListener('numera:languagechange', b7All);
window.addEventListener('DOMContentLoaded', b7All);
/* ===== Batch 8 (12 Dec 2026): salary → hourly, significant figures, circle — sth sgf cir ===== */
/* --- Salary to hourly --- */
function sthCalc(){
  if(!$('sthAmt')) return;
  const ids = ['sthHour', 'sthDay', 'sthWeek', 'sthBi', 'sthMonth', 'sthYear', 'sthEff'], msg = $('sthMsg');
  const a = b4In('sthAmt'), per = $('sthPer').value, h = b4In('sthHrs'), w = b4In('sthWks'), dw = b4In('sthDays'), off = $('sthOff').value.trim() === '' ? 0 : b4In('sthOff');
  if(!(a > 0) || !(h > 0 && h <= 168) || !(w > 0 && w <= 53) || !(dw > 0 && dw <= 7) || !(off >= 0)) return b4Fail(ids, msg, 'x');
  const yr = a * ({year: 1, month: 12, bi: w / 2, week: w, day: w * dw}[per] || 1), hrs = h * w, worked = hrs - off * h / dw;
  if(!(worked > 0)) return b4Fail(ids, msg, 'off');
  b4Ok(msg);
  setT('sthHour', money(yr / hrs)); setT('sthDay', money(yr / w / dw)); setT('sthWeek', money(yr / w)); setT('sthBi', money(yr / w * 2));
  setT('sthMonth', money(yr / 12)); setT('sthYear', money(yr)); setT('sthEff', money(yr / worked));
}
/* --- Significant figures (exact decimal strings, round half away from zero) --- */
function b8Sig(raw){
  let s = String(raw == null ? '' : raw).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => '0123456789-+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(c)]);
  s = s.replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-').replace(/[×xX·*]10\^?([+-]?\d+)$/, 'e$1');
  if(s.includes(',') && !s.includes('.') && (s.match(/,/g) || []).length === 1) s = s.replace(',', '.'); else s = s.replace(/,/g, '');
  const m = s.match(/^([+-]?)(\d*)(\.?)(\d*)(?:[eE]([+-]?\d{1,4}))?$/);
  if(!m || (m[2] + m[4]) === '') return null;
  const all = m[2] + m[4], first = all.search(/[1-9]/), k = m[4].length - parseInt(m[5] || '0', 10);
  if(first < 0) return {zero: true, neg: false, D: 0n, k, n: 0, lsd: -k};
  let sig = all.slice(first), amb = 0;
  if(!m[3]){ const t = sig.match(/0*$/)[0].length; amb = t; sig = sig.slice(0, sig.length - t); }
  const tr = sig.match(/0*$/)[0].length, nz = sig.replace(/0/g, '').length;
  return {zero: false, neg: m[1] === '-', D: BigInt(all), k, n: sig.length, nz, tr, mid: sig.length - nz - tr, lead: first, amb, lsd: amb - k};
}
function b8RoundSig(p, N, md){ /* p {neg, D, k}, D > 0 → {neg, D, k} rounded to N s.f., k may be negative */
  const len = p.D.toString().length, msd = len - 1 - p.k; let q = N - 1 - msd;
  let r = p.k <= q ? {neg: p.neg, D: p.D * B4P10(q - p.k), k: q} : {neg: p.neg, D: b4Q(p.neg, p.D, B4P10(p.k - q), md || 'hu'), k: q};
  if(r.D.toString().length > N){ r = {neg: r.neg, D: r.D / 10n, k: q - 1}; }
  return r;
}
function b8Std(r, dec){ /* plain form that keeps significant trailing zeros */
  let s = b4Str(r, dec); if(r.k === 0 && /0$/.test(r.D.toString())) s += dec; return s;
}
function b8Sci(r, dec){
  const d = r.D.toString().replace(/^0+(?=\d)/, ''); if(r.D === 0n) return '0';
  const e = d.length - 1 - r.k;
  return (r.neg ? '−' : '') + d[0] + (d.length > 1 ? dec + d.slice(1) : '') + ' × 10' + B4SUP(e);
}
function sgfCalc(){
  if(!$('sgfMode')) return;
  const ids = ['sgfCount', 'sgfDec', 'sgfSci', 'sgfRes', 'sgfResSci', 'sgfRaw', 'sgfRule'], msg = $('sgfMsg'), mode = $('sgfMode').value, dec = b4Dec(), md = $('sgfRnd') && $('sgfRnd').value === 'he' ? 'he' : 'hu';
  b7Hide('sgfOp', mode !== 'calc'); b7Hide('sgfB', mode !== 'calc'); b7Hide('sgfN', mode !== 'round'); b7Hide('sgfRaw', mode !== 'calc');
  b7Hide('sgfRnd', mode === 'count'); b7Hide('sgfRes', mode === 'count'); b7Hide('sgfResSci', mode === 'count');
  const A = b8Sig($('sgfA').value); if(!A) return b4Fail(ids, msg, 'x');
  if(A.zero && mode !== 'calc') return b4Fail(ids, msg, 'zero');
  const ruleEl = $('sgfRule'), tpl = k => (ruleEl && ruleEl.dataset[k]) || '';
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, x) => o[x] != null ? o[x] : '');
  if(!A.zero){
    setT('sgfCount', String(A.n)); setT('sgfDec', String(Math.max(0, A.k)));
    setT('sgfSci', b8Sci(b8RoundSig(A, A.n), dec));
  } else { setT('sgfCount', '—'); setT('sgfDec', String(Math.max(0, A.k))); setT('sgfSci', '—'); }
  if(mode === 'count'){
    b4Ok(msg);
    setT('sgfRule', fill(tpl('rc'), A) + (A.amb ? ' ' + tpl('amb') : ''));
    return;
  }
  if(mode === 'round'){
    const N = b4In('sgfN'); if(!(Number.isInteger(N) && N >= 1 && N <= 30)) return b4Fail(ids, msg, 'n');
    b4Ok(msg); const r = b8RoundSig(A, N, md);
    setT('sgfRes', b8Std(r, dec)); setT('sgfResSci', b8Sci(r, dec)); setT('sgfRule', fill(tpl('rr'), {n: N})); return;
  }
  const B = b8Sig($('sgfB').value), op = $('sgfOp').value; if(!B) return b4Fail(ids, msg, 'x');
  const sA = A.neg ? -A.D : A.D, sB = B.neg ? -B.D : B.D; let raw, res, rule;
  if(op === 'add' || op === 'sub'){
    const k = Math.max(A.k, B.k), X = sA * B4P10(k - A.k) + (op === 'sub' ? -1n : 1n) * sB * B4P10(k - B.k);
    raw = {neg: X < 0n, D: X < 0n ? -X : X, k};
    const p = Math.max(A.lsd, B.lsd); res = b4RoundQ(raw, -p, md);
    rule = fill(tpl('ra'), {u: p >= 0 ? (10n ** BigInt(p)).toString() : '0' + dec + '0'.repeat(-p - 1) + '1'});
  } else {
    if(A.zero || B.zero) return b4Fail(ids, msg, 'zero');
    const N = Math.min(A.n, B.n), X = op === 'mul' ? sA * sB : sA * B4P10(60) / sB, k = op === 'mul' ? A.k + B.k : A.k - B.k + 60;
    raw = {neg: X < 0n, D: X < 0n ? -X : X, k}; res = b8RoundSig(raw, N, md); rule = fill(tpl('rm'), {n: N});
  }
  b4Ok(msg);
  if(raw.D === 0n){ setT('sgfRaw', '0'); setT('sgfRes', b4Str(res, dec)); setT('sgfResSci', '0'); setT('sgfRule', rule); return; }
  const r12 = b8RoundSig(raw, 12); let rs = b4Str(r12, dec); if(r12.k > 0) rs = rs.replace(new RegExp('\\' + dec + '?0+$'), '');
  setT('sgfRaw', rs);
  if(res.D === 0n){ setT('sgfRes', b4Str(res, dec)); setT('sgfResSci', '0'); }
  else { const n2 = res.D.toString().length; const rr = b8RoundSig(res, n2); setT('sgfRes', b8Std(res, dec)); setT('sgfResSci', b8Sci(rr, dec)); }
  setT('sgfRule', rule);
}
/* --- Circle: any of radius, diameter, circumference, area --- */
function cirCalc(){
  if(!$('cirKnown')) return;
  const ids = ['cirR', 'cirD', 'cirC', 'cirA'], msg = $('cirMsg'), kn = $('cirKnown').value, v = b4In('cirVal'), u = $('cirUnit').value;
  if(!(v > 0 && isFinite(v))) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const r = kn === 'd' ? v / 2 : kn === 'c' ? v / (2 * Math.PI) : kn === 'a' ? Math.sqrt(v / Math.PI) : v;
  const f = x => b4G(x);
  setT('cirR', f(r) + ' ' + u); setT('cirD', f(2 * r) + ' ' + u); setT('cirC', f(2 * Math.PI * r) + ' ' + u); setT('cirA', f(Math.PI * r * r) + ' ' + u + '²');
}
const B8 = {sth: sthCalc, sgf: sgfCalc, cir: cirCalc};
function b8All(){ Object.values(B8).forEach(f => { try { f(); } catch(e) { console.error(e); } }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(sth|sgf|cir)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B8[m[1]]();
}));
document.addEventListener('numera:languagechange', b8All);
window.addEventListener('DOMContentLoaded', b8All);
/* ===== 17 Dec 2026 converter upgrades (#uxa…#uxj): one extra tool per unit page. Exact factors: 1 in = 2.54 cm, 1 ft = 0.3048 m, 1 mi = 1.609344 km,
   1 lb = 0.45359237 kg, 1 st = 14 lb, troy oz = 31.1034768 g, dwt = 1.55517384 g, US gal = 3.785411784 L, UK gal = 4.54609 L. ===== */
function uxN(x, d){ return new Intl.NumberFormat(nwLoc(), {maximumFractionDigits: d, numberingSystem: 'latn'}).format(x).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−'); }
function uxV(id){ const e = $(id); if(!e || String(e.value).trim() === '') return NaN; return parseFloat(String(e.value).replace(',', '.')); }
function uxDash(ids){ ids.forEach(i => setT(i, '—')); }
function uxGcd(a, b){ return b ? uxGcd(b, a % b) : a; }
function uxFr(n, den){ const w = Math.floor(n / den), r = n % den; if(!r) return String(w); const g = uxGcd(r, den), f = (r / g) + '/' + (den / g); return w ? w + ' ' + f : f; }
function uxPace(sec){ const r = Math.round(sec), m = Math.floor(r / 60), s = r % 60; return m + ':' + String(s).padStart(2, '0'); }
function uxHMS(sec){ const r = Math.round(sec), h = Math.floor(r / 3600), m = Math.floor(r % 3600 / 60), s = r % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^ux([a-j])[A-Z]/.exec(e.target.id || ''); if(m) UX_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', uxAll); document.addEventListener('DOMContentLoaded', uxAll);

/* ===== 17 Dec 2026 upgrades batch 2 (#rmy #wkr #sta #sqn #dlt #ftc #asd #nbt #cgy #pcm): one extra tool per page. Uses uxN/uxV/uxDash/uxHMS from batch 1. ===== */
function u2F(x, d){ return new Intl.NumberFormat(nwLoc(), {minimumFractionDigits: d, maximumFractionDigits: d, numberingSystem: 'latn'}).format(x).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−'); }
function u2P(x, d, sign){ const l = pageLangCode(), s = sign && x > 0.0000001 ? '+' : ''; return s + uxN(x, d) + (['de', 'fr', 'es', 'ru'].includes(l) ? '\u00a0%' : '%'); }
function u2Msg(id, t){ setT(id + 'Msg', t || ''); }
function u2Rom(n){ const v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let r = ''; for(const [a, s] of v){ while(n >= a){ r += s; n -= a; } } return r; }
function rmyCalc(){
  if(!$('rmy')) return; const ids = ['rmyOut', 'rmyY', 'rmyParts'], m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(($('rmyD').value || '').trim());
  if(!m) return uxDash(ids); const y = +m[1], mo = +m[2], d = +m[3]; if(y < 1 || y > 3999 || mo < 1 || mo > 12 || d < 1 || d > 31) return uxDash(ids);
  const sep = {dot: '.', mid: '·', slash: '/', dash: '-'}[$('rmyS').value] || '.', f = $('rmyF').value, D = u2Rom(d), M = u2Rom(mo), Y = u2Rom(y);
  setT('rmyOut', (f === 'mdy' ? [M, D, Y] : f === 'ymd' ? [Y, M, D] : [D, M, Y]).join(sep)); setT('rmyY', Y);
  setT('rmyParts', D + ' = ' + d + '   ' + M + ' = ' + mo + '   ' + Y + ' = ' + y);
}
function wkrCalc(){
  if(!$('wkr')) return; const ids = ['wkrMon', 'wkrSun', 'wkrN'], Y = uxV('wkrY'), W = uxV('wkrW'); u2Msg('wkr');
  if(!(Y >= 1000 && Y <= 9999 && Y % 1 === 0)) return uxDash(ids);
  const day = 86400000, j4 = Date.UTC(Y, 0, 4), mon1 = j4 - ((new Date(j4).getUTCDay() + 6) % 7) * day, n = Math.floor((Date.UTC(Y, 11, 28) - mon1) / (7 * day)) + 1;
  setT('wkrN', String(n));
  if(!(W >= 1 && W % 1 === 0)){ setT('wkrMon', '—'); setT('wkrSun', '—'); return; }
  if(W > n){ setT('wkrMon', '—'); setT('wkrSun', '—'); return u2Msg('wkr', tr('wkrErr').replace('{n}', n)); }
  const fm = new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}), a = mon1 + (W - 1) * 7 * day;
  setT('wkrMon', fm.format(new Date(a))); setT('wkrSun', fm.format(new Date(a + 6 * day)));
}
function staCalc(){
  if(!$('sta')) return; const ids = ['staN', 'staC', 'staTot', 'staInv'], S = uxV('staS'), A = uxV('staA'), P = uxV('staP'), T = uxV('staT'); u2Msg('sta');
  if(!(S > 0 && A > 0 && P > 0 && T > 0)) return uxDash(ids);
  if(!((T > Math.min(A, P) && T < Math.max(A, P)) || T === A)){ uxDash(ids); return u2Msg('sta', tr('staErr')); }
  const N = S * (A - T) / (T - P);
  setT('staN', uxN(N, 2)); setT('staC', u2F(N * P, 2)); setT('staTot', uxN(S + N, 2)); setT('staInv', u2F(S * A + N * P, 2));
}
function sqnCalc(){
  if(!$('sqn')) return; const ids = ['sqnR', 'sqnChk', 'sqnPow'], x = uxV('sqnX'), n = uxV('sqnN'); u2Msg('sqn');
  if(!isFinite(x) || !(n >= 1 && n <= 1000 && n % 1 === 0)) return uxDash(ids);
  if(x < 0 && n % 2 === 0){ uxDash(ids); return u2Msg('sqn', tr('sqnErr')); }
  let r = Math.sign(x) * Math.pow(Math.abs(x), 1 / n); const k = Math.round(r); if(Math.abs(r - k) < 1e-9 * Math.max(1, Math.abs(r))) r = k;
  setT('sqnR', uxN(r, 8)); setT('sqnChk', uxN(Math.pow(r, n), 6)); setT('sqnPow', uxN(x, 8) + '^(1/' + n + ')');
}
function dltCalc(){
  if(!$('dlt')) return; const ids = ['dltT', 'dltSec', 'dltMb'], S = uxV('dltS'), V = uxV('dltV');
  if(!(S > 0 && V > 0)) return uxDash(ids);
  const mb = S * {MB: 1, GB: 1000, TB: 1e6}[$('dltSU').value] * 8, sp = V * {mbps: 1, gbps: 1000, mbs: 8}[$('dltVU').value], sec = mb / sp;
  if(!isFinite(sec)) return uxDash(ids);
  setT('dltT', uxHMS(sec)); setT('dltSec', uxN(sec, sec < 10 ? 2 : 0)); setT('dltMb', uxN(mb, 2));
}
function ftcCalc(){
  if(!$('ftc')) return; const ids = ['ftcCost', 'ftcL', 'ftcGal', 'ftcPer'], D = uxV('ftcD'), C = uxV('ftcC'), P = uxV('ftcP');
  if(!(D > 0 && C > 0 && P >= 0)) return uxDash(ids);
  const mi = $('ftcDU').value === 'mi', km = mi ? D * 1.609344 : D, G = 3.785411784, UK = 4.54609, cu = $('ftcCU').value;
  const l100 = cu === 'l100' ? C : cu === 'mpgus' ? 100 * G / (1.609344 * C) : cu === 'mpguk' ? 100 * UK / (1.609344 * C) : 100 / C;
  const L = km * l100 / 100, pu = $('ftcPU').value, pl = pu === 'usg' ? P / G : pu === 'ukg' ? P / UK : P, cost = L * pl;
  setT('ftcCost', u2F(cost, 2)); setT('ftcL', uxN(L, 2) + ' L'); setT('ftcGal', uxN(L / G, 2) + ' US gal · ' + uxN(L / UK, 2) + ' UK gal');
  setT('ftcPer', mi ? u2F(cost / D, 3) + ' / mi' : u2F(cost / km * 100, 2) + ' / 100 km');
}
function asdCalc(){
  if(!$('asd')) return; const ids = ['asdWH', 'asdWH2', 'asdA', 'asdD2'], D = uxV('asdD'), W = uxV('asdW'), H = uxV('asdH');
  if(!(D > 0 && W > 0 && H > 0)) return uxDash(ids);
  const k = Math.hypot(W, H), w = D * W / k, h = D * H / k, inch = $('asdU').value === 'in', u = inch ? 'in' : 'cm', u2 = inch ? 'cm' : 'in', f = inch ? 2.54 : 1 / 2.54;
  setT('asdWH', u2F(w, 1) + ' × ' + u2F(h, 1) + ' ' + u); setT('asdWH2', u2F(w * f, 1) + ' × ' + u2F(h * f, 1) + ' ' + u2);
  setT('asdA', uxN(w * h, 1) + ' ' + u + '²'); setT('asdD2', u2F(D * f, 1) + ' ' + u2);
}
function nbtCalc(){
  if(!$('nbt')) return; const ids = ['nbtBin', 'nbtHex', 'nbtR'], N = uxV('nbtN'), b = +$('nbtB').value, lo = -Math.pow(2, b - 1), hi = Math.pow(2, b - 1) - 1; u2Msg('nbt');
  const mn = x => String(x).replace('-', '−'); setT('nbtR', mn(lo) + ' … ' + hi);
  if(!(N % 1 === 0)){ setT('nbtBin', '—'); setT('nbtHex', '—'); return; }
  if(N < lo || N > hi){ setT('nbtBin', '—'); setT('nbtHex', '—'); return u2Msg('nbt', tr('nbtErr').replace('{b}', b).replace('{lo}', mn(lo)).replace('{hi}', hi)); }
  const u = N < 0 ? Math.pow(2, b) + N : N;
  setT('nbtBin', u.toString(2).padStart(b, '0').replace(/(.{4})(?=.)/g, '$1 ')); setT('nbtHex', '0x' + u.toString(16).toUpperCase().padStart(b / 4, '0'));
}
function cgyCalc(){
  if(!$('cgy')) return; const ids = ['cgyF', 'cgyG', 'cgyM', 'cgyD'], P = uxV('cgyP'), R = uxV('cgyR'), N = uxV('cgyN');
  if(!(P > 0 && R > -100 && N >= 0) || !isFinite(R)) return uxDash(ids);
  const g = 1 + R / 100, F = P * Math.pow(g, N); if(!isFinite(F)) return uxDash(ids);
  setT('cgyF', u2F(F, 2)); setT('cgyG', u2F(F - P, 2) + ' (' + u2P((F / P - 1) * 100, 2, true) + ')'); setT('cgyM', '×' + uxN(F / P, 4));
  setT('cgyD', R > 0 ? uxN(Math.LN2 / Math.log(g), 2) : '—');
}
function pcmCalc(){
  if(!$('pcm')) return; const ids = ['pcmCh', 'pcmBack', 'pcmDiff', 'pcmPt'], A = uxV('pcmA'), B = uxV('pcmB');
  if(!isFinite(A) || !isFinite(B)) return uxDash(ids);
  setT('pcmCh', A !== 0 ? u2P((B - A) / Math.abs(A) * 100, 2, true) : '—'); setT('pcmBack', B !== 0 ? u2P((A - B) / Math.abs(B) * 100, 2, true) : '—');
  const av = (Math.abs(A) + Math.abs(B)) / 2; setT('pcmDiff', av ? u2P(Math.abs(A - B) / av * 100, 2) : '—'); setT('pcmPt', uxN(Math.abs(A - B), 6));
}
const U2_CALCS = {rmy: rmyCalc, wkr: wkrCalc, sta: staCalc, sqn: sqnCalc, dlt: dltCalc, ftc: ftcCalc, asd: asdCalc, nbt: nbtCalc, cgy: cgyCalc, pcm: pcmCalc};
function u2All(){ Object.values(U2_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(rmy|wkr|sta|sqn|dlt|ftc|asd|nbt|cgy|pcm)[A-Z]/.exec(e.target.id || ''); if(m) U2_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u2All); document.addEventListener('DOMContentLoaded', u2All);

/* ===== 17 Dec 2026 upgrades batch 3 (#ppv #dtg #stq #prd #lgx #hxk #bfl #ccf #cdb #trs). Uses uxN/uxV/uxDash (batch 1) and u2F/u2P/u2Msg (batch 2). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ppv|dtg|stq|prd|lgx|hxk|bfl|ccf|cdb|trs)[A-Z]/.exec(e.target.id || ''); if(m) U3_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u3All); document.addEventListener('DOMContentLoaded', u3All);

/* ===== 17 Dec 2026 upgrades batch 4 (#enb #pyd #cia #wgs #ipd #dcp #exh #fdp #rps #bwd). Uses uxN/uxV/uxDash (batch 1) and u2F/u2P (batch 2). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(enb|pyd|cia|wgs|ipd|dcp|exh|fdp|rps|bwd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U4_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u4All); document.addEventListener('DOMContentLoaded', u4All);

/* ===== 17 Dec 2026 upgrades batch 5 (#dnb #hsg #mlv #pwc #xpa #sqb #mlr #crp #mtd #dnm). Uses uxN/uxV/uxDash (batch 1) and u2F/u2P (batch 2). ===== */
function u5Sup(n){ return String(n).replace('−', '-').split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join(''); }
function u5SciLog(lg, sig){ const k = Math.floor(lg + 1e-12); let c = Math.pow(10, lg - k), e = k; c = Number(c.toPrecision(sig)); if(c >= 10){ c /= 10; e++; } return uxN(c, sig - 1) + ' × 10' + u5Sup(e); }
function u5L(){ return pageLangCode() === 'ru' ? 'л' : 'L'; }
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dnb|hsg|mlv|pwc|xpa|sqb|mlr|crp|mtd|dnm)[A-Z0-9]/.exec(e.target.id || ''); if(m) U5_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u5All); document.addEventListener('DOMContentLoaded', u5All);

/* ===== 17 Dec 2026 upgrades batch 6 (#ckb #dtr #tzm #bdw #tdp #apc #hlx #hld #efm #fnp). Uses uxN/uxV/uxDash/uxGcd (batch 1), u2F/u2P/u2Msg (batch 2), u5L (batch 5). ===== */
function u6Sig(x, s){ return uxN(Number(x.toPrecision(s || 4)), 15); }
function u6HM(min){ const t = ((Math.round(min) % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
function u6Off(h){ const s = h < 0 ? '−' : '+', a = Math.round(Math.abs(h) * 60), m = a % 60; return s + Math.floor(a / 60) + (m ? ':' + String(m).padStart(2, '0') : ''); }
function u6YM(y, m){
  const l = pageLangCode();
  if(l === 'ar'){ const f = (n, w) => n === 1 ? w[0] : n === 2 ? w[1] : n <= 10 ? n + ' ' + w[2] : n + ' ' + w[3];
    const a = y ? f(y, ['سنة واحدة', 'سنتان', 'سنوات', 'سنة']) : '', b = m ? f(m, ['شهر واحد', 'شهران', 'أشهر', 'شهرًا']) : ''; return a && b ? a + ' و' + b : a || b; }
  if(l === 'zh') return (y ? y + ' 年' : '') + (y && m ? ' ' : '') + (m ? m + ' 个月' : '');
  let W;
  if(l === 'ru'){ const p = new Intl.PluralRules('ru'), g = (n, o, f, mn) => { const c = p.select(n); return c === 'one' ? o : c === 'few' ? f : mn; };
    W = [g(y, 'год', 'года', 'лет'), g(m, 'месяц', 'месяца', 'месяцев')]; }
  else { const T = {en: ['year', 'years', 'month', 'months'], de: ['Jahr', 'Jahre', 'Monat', 'Monate'], fr: ['an', 'ans', 'mois', 'mois'], es: ['año', 'años', 'mes', 'meses'], pt: ['ano', 'anos', 'mês', 'meses']}[l] || ['year', 'years', 'month', 'months'];
    W = [y === 1 ? T[0] : T[1], m === 1 ? T[2] : T[3]]; }
  return [y ? y + ' ' + W[0] : '', m ? m + ' ' + W[1] : ''].filter(Boolean).join(' ');
}
function ckbCalc(){
  if(!$('ckb')) return; const ids = ['ckbF', 'ckbQ2', 'ckbP', 'ckbEq'], A = uxV('ckbA'), B = uxV('ckbB'), Q = uxV('ckbQ');
  if(!(A > 0 && B > 0)) return uxDash(ids);
  const ar = (s, x) => s === 'round' ? Math.PI * x * x / 4 : x * x, a1 = ar($('ckbS1').value, A), F = ar($('ckbS2').value, B) / a1;
  setT('ckbF', '× ' + uxN(F, 2)); setT('ckbQ2', Q > 0 ? uxN(Q * F, 1) : '—'); setT('ckbP', u2P((F - 1) * 100, 0, true)); setT('ckbEq', uxN(Math.sqrt(a1), 1));
}
function dtrCalc(){
  if(!$('dtr')) return; const ids = ['dtrX', 'dtrR', 'dtrP', 'dtrM'], N = uxV('dtrN'), D = uxV('dtrD');
  if(!(Number.isInteger(N) && Number.isInteger(D) && N >= 0 && D > 0 && N < 1e15 && D < 1e9)) return uxDash(ids);
  const ds = uxN(1.5, 1).replace(/[0-9]/g, ''), w = Math.floor(N / D); let r = N % D, dg = ''; const seen = {};
  while(r && !(r in seen) && dg.length < 60){ seen[r] = dg.length; r *= 10; dg += Math.floor(r / D); r %= D; }
  let fr = dg; if(r && r in seen) fr = dg.slice(0, seen[r]) + '(' + dg.slice(seen[r]) + ')'; else if(r) fr = dg + '…';
  setT('dtrX', uxN(w, 0) + (fr ? ds + fr : '')); setT('dtrR', uxN(N / D, 6)); setT('dtrP', u2P(N / D * 100, 2));
  const g = uxGcd(N, D) || 1, n = N / g, d = D / g;
  setT('dtrM', d === 1 ? String(n) : n > d ? n + '/' + d + ' = ' + Math.floor(n / d) + ' ' + (n % d) + '/' + d : n + '/' + d);
}
function tzmCalc(){
  if(!$('tzm')) return; const ids = ['tzmR', 'tzmDay', 'tzmU', 'tzmDiff'], t = /^(\d{1,2}):(\d{2})/.exec(($('tzmT').value || '').trim());
  const A = uxV('tzmA'), B = uxV('tzmB'), Hv = uxV('tzmH'), Mv = uxV('tzmM'), H = isFinite(Hv) ? Hv : 0, M = isFinite(Mv) ? Mv : 0;
  if(!(t && +t[1] < 24 && +t[2] < 60 && A >= -12 && A <= 14 && B >= -12 && B <= 14 && H >= 0 && M >= 0 && H * 60 + M > 0 && H < 1000)) return uxDash(ids);
  const dep = +t[1] * 60 + +t[2], utc = dep - A * 60 + H * 60 + M, loc = utc + B * 60, dd = Math.floor(Math.round(loc) / 1440);
  setT('tzmR', u6HM(loc)); setT('tzmU', u6HM(utc) + ' UTC');
  setT('tzmDay', dd === 0 ? tr('tzmS') : dd === 1 ? tr('tzmN') : dd === -1 ? tr('tzmP') : dd > 1 ? tr('tzmX').replace('{n}', dd) : uxN(dd, 0));
  setT('tzmDiff', 'UTC' + u6Off(A) + ' → UTC' + u6Off(B) + ' (' + (B === A ? '0:00' : u6Off(B - A).replace(/^([+−]\d+)$/, '$1:00')) + ')');
}
function bdwCalc(){
  if(!$('bdw')) return; const ids = ['bdwDate', 'bdwW', 'bdwDays', 'bdwLeft'], m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($('bdwD').value || ''), N = uxV('bdwN');
  if(!m || !(Number.isInteger(N) && N >= 1 && N <= 150)) return uxDash(ids);
  const y = +m[1], mo = +m[2] - 1, d = +m[3], b = Date.UTC(y, mo, d); if(isNaN(b) || new Date(b).getUTCDate() !== d) return uxDash(ids);
  const Y = y + N, leap = (Y % 4 === 0 && Y % 100 !== 0) || Y % 400 === 0, T = Date.UTC(Y, mo, mo === 1 && d === 29 && !leap ? 28 : d), now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const k = Math.round((T - today) / 864e5), opt = {timeZone: 'UTC', numberingSystem: 'latn'};
  setT('bdwDate', new Intl.DateTimeFormat(nwLoc(), Object.assign({day: 'numeric', month: 'long', year: 'numeric'}, opt)).format(new Date(T)));
  setT('bdwW', new Intl.DateTimeFormat(nwLoc(), Object.assign({weekday: 'long'}, opt)).format(new Date(T)));
  setT('bdwDays', uxN(Math.round((T - b) / 864e5), 0));
  setT('bdwLeft', k === 0 ? tr('bdwNow') : (k > 0 ? tr('bdwIn') : tr('bdwAgo')).replace('{n}', uxN(Math.abs(k), 0)));
}
function tdpCalc(){
  if(!$('tdp')) return; const ids = ['tdpI', 'tdpA', 'tdpP', 'tdpTot'], L = uxV('tdpL'), R = uxV('tdpR'), Y = uxV('tdpY'), Sv = uxV('tdpS'), Ov = uxV('tdpO'), Lim = uxV('tdpLim'), S = isFinite(Sv) ? Sv : 0, O = isFinite(Ov) ? Ov : 0;
  u2Msg('tdp'); if(!(L > 0 && R >= 0 && R < 100 && Number.isInteger(Y) && Y >= 1 && Y <= 40 && S >= 0 && O >= 0 && Lim > 0 && Lim <= 100)) return uxDash(ids);
  const n = Y * 12, r = R / 1200, p = r ? L * r / (1 - Math.pow(1 + r, -n)) : L / n, t = p + S + O, inc = t / (Lim / 100);
  setT('tdpI', u2F(inc, 2)); setT('tdpA', u2F(inc * 12, 2)); setT('tdpP', u2F(p, 2)); setT('tdpTot', u2F(t, 2));
  if(Y > 25) u2Msg('tdp', tr('tdpMax'));
}
function apcCalc(){
  if(!$('apc')) return; const ids = ['apcW', 'apcA', 'apcB', 'apcIa', 'apcIb'], Ra = uxV('apcRa'), Rb = uxV('apcRb'), D = uxV('apcD'), Y = uxV('apcY'), na = +$('apcCa').value, nb = +$('apcCb').value;
  if(!(Ra >= 0 && Rb >= 0 && Ra < 1000 && Rb < 1000 && D > 0 && Y > 0 && Y <= 100 && na > 0 && nb > 0)) return uxDash(ids);
  const g = (R, n) => Math.pow(1 + R / 100 / n, n), Ia = D * (Math.pow(g(Ra, na), Y) - 1), Ib = D * (Math.pow(g(Rb, nb), Y) - 1), df = Ia - Ib;
  setT('apcA', u2P((g(Ra, na) - 1) * 100, 2)); setT('apcB', u2P((g(Rb, nb) - 1) * 100, 2)); setT('apcIa', u2F(Ia, 2)); setT('apcIb', u2F(Ib, 2));
  setT('apcW', Math.abs(df) < 0.005 ? tr('apcEq') : tr(df > 0 ? 'apcWa' : 'apcWb').replace('{x}', u2F(Math.abs(df), 2)));
}
function hlxCalc(){
  if(!$('hlx')) return; const ids = ['hlxH', 'hlxN', 'hlxL', 'hlxOne'], A = uxV('hlxA'), B = uxV('hlxB'), T = uxV('hlxT');
  if(!(A > 0 && B > 0 && B < A && T > 0 && isFinite(A / B))) return uxDash(ids);
  const k = Math.log(A / B), H = T * Math.LN2 / k;
  setT('hlxH', u6Sig(H)); setT('hlxN', u6Sig(k / Math.LN2)); setT('hlxL', u6Sig(k / T)); setT('hlxOne', u6Sig(H * Math.log2(100)));
}
function hldCalc(){
  if(!$('hld')) return; const ids = ['hldT', 'hldM', 'hldI', 'hldF'], B = uxV('hldB'), R = uxV('hldR'), P = uxV('hldP'); u2Msg('hld');
  if(!(B > 0 && R >= 0 && R < 100 && P > 0)) return uxDash(ids);
  const r = R / 1200, i1 = B * r; if(P <= i1 + 1e-9){ uxDash(ids); setT('hldF', u2F(i1, 2)); return u2Msg('hld', tr('hldNo')); }
  let b = B, k = 0, tot = 0; while(b > 1e-9 && k < 1200){ const i = b * r, p = Math.min(P, b + i); tot += p; b = b + i - p; k++; }
  if(b > 1e-9){ uxDash(ids); return u2Msg('hld', tr('hldNo')); }
  setT('hldT', u6YM(Math.floor(k / 12), k % 12)); setT('hldM', uxN(k, 0)); setT('hldI', u2F(tot - B, 2)); setT('hldF', u2F(i1, 2));
}
function efmCalc(){
  if(!$('efm')) return; const ids = ['efmM', 'efmG', 'efmS', 'efmMc'], F = uxV('efmF'), E = uxV('efmE'), Iv = uxV('efmI'), Cv = uxV('efmC'), I = isFinite(Iv) ? Iv : 0, C = isFinite(Cv) ? Cv : 0;
  if(!(F >= 0 && E > 0 && I >= 0 && C >= 0 && C <= 100)) return uxDash(ids);
  const f = gap => gap <= 1e-9 ? tr('efmInf') : tr('efmMo').replace('{n}', uxN(F / gap, 1)), g = E - I;
  setT('efmM', f(g)); setT('efmG', u2F(Math.max(g, 0), 2)); setT('efmS', u2F(E * C / 100, 2)); setT('efmMc', f(E * (1 - C / 100) - I));
}
function fnpConv(){
  const s = $('fnpU'), u = s.value, p = s.dataset.u || u; s.dataset.u = u; if(p === u) return;
  const k = u === 'cm' ? 2.54 : 1 / 2.54, v = (id, x, d) => { const e = $(id), n = uxV(id); if(isFinite(n)) e.value = String(Number((n * x).toFixed(d))); };
  ['fnpD', 'fnpH', 'fnpP'].forEach(id => v(id, k, u === 'cm' ? 1 : 2)); v('fnpY', u === 'cm' ? 28.316846592 : 1 / 28.316846592, u === 'cm' ? 1 : 3);
}
function fnpCalc(){
  if(!$('fnp')) return; fnpConv(); const ids = ['fnpB', 'fnpV', 'fnpT', 'fnpM'], cm = $('fnpU').value === 'cm', N = uxV('fnpN'), D = uxV('fnpD'), H = uxV('fnpH'), P = uxV('fnpP'), Y = uxV('fnpY'), Wv = uxV('fnpW'), W = isFinite(Wv) ? Wv : 0;
  if(!(Number.isInteger(N) && N >= 1 && N <= 100000 && D > 0 && H > 0 && P > 0 && Y > 0 && W >= 0 && W <= 100)) return uxDash(ids);
  const per = (Math.PI * D * D / 4 - P * P) * H; if(!(per > 0)) return uxDash(ids);
  const ru = pageLangCode() === 'ru', m3u = ru ? ' м³' : ' m³', vol = cm ? per / 1000 : per / 1728, tot = vol * N * (1 + W / 100), m3 = cm ? tot / 1000 : tot * 0.028316846592;
  const u = cm ? ' ' + u5L() : (ru ? ' фут³' : ' ft³');
  setT('fnpV', uxN(vol, cm ? 1 : 2) + u); setT('fnpT', uxN(tot, cm ? 1 : 2) + u); setT('fnpM', uxN(m3, 3) + m3u); setT('fnpB', uxN(Math.ceil(tot / Y - 1e-9), 0));
}
const U6_CALCS = {ckb: ckbCalc, dtr: dtrCalc, tzm: tzmCalc, bdw: bdwCalc, tdp: tdpCalc, apc: apcCalc, hlx: hlxCalc, hld: hldCalc, efm: efmCalc, fnp: fnpCalc};
function u6All(){ Object.values(U6_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ckb|dtr|tzm|bdw|tdp|apc|hlx|hld|efm|fnp)[A-Z0-9]/.exec(e.target.id || ''); if(m) U6_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u6All); document.addEventListener('DOMContentLoaded', u6All);

/* ===== 17 Dec 2026 upgrades batch 7 (#dgp #lod #cyb #gdl #dvg #bsk #dwy #phx #bsz #sqd). Uses uxN/uxV/uxDash (batch 1), u2F/u2P/u2Msg (batch 2), u5L/u5Sup (batch 5), u6YM/u6Sig (batch 6), dsParse. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dgp|lod|cyb|gdl|dvg|bsk|dwy|phx|bsz|sqd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U7_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u7All); document.addEventListener('DOMContentLoaded', u7All);

/* ===== 17 Dec 2026 upgrades batch 8 (#gpx #mlx #lca #cdw #dkr #rmx #slb #hpr #grc #pfx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P/u2Msg (batch 2), u7Comma/u7Num (batch 7), dsParse. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(gpx|mlx|lca|cdw|dkr|rmx|slb|hpr|grc|pfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U8_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u8All); document.addEventListener('DOMContentLoaded', u8All);

/* ===== Batch 9 (12 Dec 2026): unit conversion pages — one engine (ucv), config in data-* on #ucv ===== */
function ucvFmt(x){ const a = Math.abs(x); return a !== 0 && (a < 1e-6 || a >= 1e15) ? b4G(x) : nwNum(x, a >= 1000 ? 3 : a >= 1 ? 4 : 6); }
function ucvCalc(){
  const box = $('ucv'); if(!box || !$('ucvVal')) return;
  const ds = box.dataset, k = +ds.k, off = +(ds.off || 0), rev = $('ucvDir').value === 'ba', x = ds.x || '';
  const A = ds.a, B = ds.b, ids = ['ucvOut', 'ucvFormula', 'ucvAlt'], msg = $('ucvMsg');
  const lb = document.querySelector('label[for="ucvVal"]'); if(lb && lb.dataset[rev ? 'b' : 'a']) lb.textContent = lb.dataset[rev ? 'b' : 'a'];
  b7Hide('ucvIn2', !(x === 'ftin' && rev)); b7Hide('ucvAlt', !x);
  let v = b4In('ucvVal'); const in2 = x === 'ftin' && rev ? ($('ucvIn2').value.trim() === '' ? 0 : b4In('ucvIn2')) : 0;
  if(!isFinite(v) || !isFinite(in2) || (!ds.neg && (v < 0 || in2 < 0))){ box.dataset.last = ''; return b4Fail(ids, msg, 'x'); }
  if(x === 'ftin' && rev) v += in2 / 12;
  b4Ok(msg);
  const d = +(ds.d || 0), r = d ? (rev ? v * d : v / d) : rev ? (v - off) / k : v * k + off, from = rev ? B : A, to = rev ? A : B;
  box.dataset.last = r; setT('ucvOut', ucvFmt(r) + ' ' + to);
  setT('ucvFormula', d ? ucvFmt(v) + ' ' + from + (rev ? ' × ' : ' ÷ ') + d + ' = ' + ucvFmt(r) + ' ' + to : off ? (rev ? '(' + ucvFmt(v) + ' − ' + off + ') ÷ ' + k + ' = ' + ucvFmt(r) : ucvFmt(v) + ' × ' + k + ' + ' + off + ' = ' + ucvFmt(r))
                         : ucvFmt(v) + ' ' + from + ' × ' + ucvFmt(rev ? 1 / k : k) + ' = ' + ucvFmt(r) + ' ' + to);
  let alt = '—';
  if(x === 'ftin'){ const ft = rev ? v : r, tin = Math.round(ft * 12 * 10) / 10, f = Math.floor(tin / 12 + 1e-9), i = tin - f * 12; alt = f + ' ft ' + nwNum(i, 1) + ' in'; }
  else if(x === 'lboz'){ const lbs = rev ? v : r, toz = Math.round(lbs * 16 * 10) / 10, p = Math.floor(toz / 16 + 1e-9); alt = p + ' lb ' + nwNum(toz - p * 16, 1) + ' oz'; }
  else if(x === 'ukgal'){ const L = rev ? r : v; alt = ucvFmt(L / 4.54609) + ' gal (UK)'; }
  else if(x === 'kelvin'){ const C = rev ? r : v; alt = ucvFmt(C + 273.15) + ' K'; }
  else if(x === 'knot'){ const kmh = rev ? r : v; alt = ucvFmt(kmh / 1.852) + ' kn · ' + ucvFmt(kmh / 3.6) + ' m/s'; }
  else if(x === 'm2'){ const m2 = rev ? r : v; alt = ucvFmt(m2 / 10000) + ' ha · ' + ucvFmt(m2 / 4046.8564224) + ' acre'; }
  setT('ucvAlt', alt);
}
function ucvSwap(){ /* direction switched: carry the last result over as the new input */
  const box = $('ucv'); if(!box) return; const last = box.dataset.last !== undefined && box.dataset.last !== '' ? +box.dataset.last : NaN; if(!isFinite(last)) return;
  const rev = $('ucvDir').value === 'ba', cur = rev ? 'ba' : 'ab'; if((box.dataset.dir || 'ab') === cur) return; box.dataset.dir = cur;
  if(box.dataset.x === 'ftin' && rev && $('ucvIn2')){ const tin = Math.round(last * 12 * 10) / 10, f = Math.floor(tin / 12 + 1e-9); $('ucvVal').value = f; $('ucvIn2').value = +(tin - f * 12).toFixed(1); }
  else { $('ucvVal').value = +last.toFixed(Math.abs(last) >= 1 ? 4 : 6); if($('ucvIn2')) $('ucvIn2').value = 0; }
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const id = (e.target && e.target.id) || ''; if(!/^ucv[A-Z0-9]/.test(id) || (id === 'ucvDir' && ev === 'input')) return; if(id === 'ucvDir') ucvSwap(); ucvCalc(); }));
document.addEventListener('numera:languagechange', ucvCalc);
window.addEventListener('DOMContentLoaded', ucvCalc);
/* ===== Batch 10 (12 Dec 2026): Islamic inheritance (mawarith) — Egyptian Law 77/1943 (Qur'an 4:11, 4:12, 4:176); exact BigInt fractions ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(/^inh[A-Z]/.test((e.target && e.target.id) || '')) inhCalc(); }));
document.addEventListener('numera:languagechange', inhCalc);
window.addEventListener('DOMContentLoaded', inhCalc);

/* ===== Batch 11 (12 Dec 2026): matrix calculator — exact rational arithmetic (b7Q fractions), up to 5×5 ===== */
const MX0 = [0n, 1n], MX1 = [1n, 1n];
const mxZero = (r, c) => Array.from({length: r}, () => Array.from({length: c}, () => MX0));
const mxId = n => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => i === j ? MX1 : MX0));
const mxAdd = (A, B, s) => A.map((r, i) => r.map((x, j) => s ? b7Sub(x, B[i][j]) : b7Add(x, B[i][j])));
const mxScal = (k, A) => A.map(r => r.map(x => b7Mul(k, x)));
const mxT = A => A[0].map((_, j) => A.map(r => r[j]));
function mxMul(A, B){ return A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => b7Add(s, b7Mul(x, B[k][j])), MX0))); }
/* Gauss–Jordan: returns {R (RREF), rank, det (square only, else null)} */
function mxRref(A){
  const R = A.map(r => r.slice()), m = R.length, n = R[0].length; let rank = 0, det = MX1;
  for(let c = 0; c < n && rank < m; c++){
    let p = -1; for(let r = rank; r < m; r++) if(R[r][c][0] !== 0n){ p = r; break; }
    if(p < 0){ det = MX0; continue; }
    if(p !== rank){ [R[rank], R[p]] = [R[p], R[rank]]; det = b7Mul(det, [-1n, 1n]); }
    const pv = R[rank][c]; det = b7Mul(det, pv); R[rank] = R[rank].map(x => b7Div(x, pv));
    for(let r = 0; r < m; r++) if(r !== rank && R[r][c][0] !== 0n){ const f = R[r][c]; R[r] = R[r].map((x, k) => b7Sub(x, b7Mul(f, R[rank][k]))); }
    rank++;
  }
  return {R, rank, det: m === n ? (rank < n ? MX0 : det) : null};
}
function mxInv(A){ const n = A.length, g = mxRref(A.map((r, i) => r.concat(mxId(n)[i]))); if(g.R.some((r, i) => r[i][0] !== 1n || r[i][1] !== 1n) || mxRref(A).rank < n) return null; return g.R.map(r => r.slice(n)); }
function mxPow(A, e){ let R = mxId(A.length), B = A; if(e < 0){ B = mxInv(A); if(!B) return null; e = -e; } while(e){ if(e & 1) R = mxMul(R, B); B = mxMul(B, B); e >>= 1; } return R; }
const mxTrace = A => A.reduce((s, r, i) => b7Add(s, r[i]), MX0);
function mxCell(q, fmt){ if(fmt === 'd') return b4G(b7Num(q)); const t = (q[0] < 0n ? '−' : '') + b7Abs(q[0]).toString() + (q[1] === 1n ? '' : '/' + q[1].toString()); return t.length > 40 ? b4G(b7Num(q)) : t; }
function mxRead(P, r, c){ const M = []; for(let i = 1; i <= r; i++){ const row = []; for(let j = 1; j <= c; j++){ const e = $(P + i + j); const v = e ? String(e.value).trim() : ''; const q = b7Parse(v === '' ? '0' : v); if(!q) return null; row.push(q); } M.push(row); } return M; }
function mxShape(P, r, c){ const g = $(P + 'grid'); if(g) g.style.gridTemplateColumns = 'repeat(' + c + ', minmax(44px, 72px))';
  for(let i = 1; i <= 5; i++) for(let j = 1; j <= 5; j++){ const e = $(P + i + j); if(e) e.hidden = i > r || j > c; } }
function mxRender(M, fmt){ const box = $('mtxOut'); if(!box) return; box.textContent = ''; if(!M) return;
  const t = document.createElement('table'); t.className = 'mtx-out'; t.dir = 'ltr';
  M.forEach(r => { const tr = t.insertRow(); r.forEach(q => { const td = tr.insertCell(); td.textContent = mxCell(q, fmt); }); });
  box.appendChild(t); }
function mtxCalc(){
  if(!$('mtx')) return;
  const op = $('mtxOp').value, fmt = $('mtxFmt').value, ar = +$('mtxAr').value, ac = +$('mtxAc').value, two = op === 'add' || op === 'sub' || op === 'mul';
  const br = op === 'mul' ? ac : ar, bc = op === 'mul' ? +$('mtxBc').value : ac;
  mxShape('mtxA', ar, ac); mxShape('mtxB', br, bc);
  const bb = $('mtxBbox'); if(bb) bb.hidden = !two;
  b7Hide('mtxBc', op !== 'mul'); b7Hide('mtxK', op !== 'scal'); b7Hide('mtxN', op !== 'pow');
  const ids = ['mtxDim', 'mtxDet', 'mtxRank', 'mtxTrace'], msg = $('mtxMsg'), fail = k => { mxRender(null); b4Fail(ids, msg, k); };
  const A = mxRead('mtxA', ar, ac); if(!A) return fail('x');
  const B = two ? mxRead('mtxB', br, bc) : null; if(two && !B) return fail('x');
  const sq = ar === ac, g = mxRref(A);
  let R;
  if(op === 'add' || op === 'sub') R = mxAdd(A, B, op === 'sub');
  else if(op === 'mul') R = mxMul(A, B);
  else if(op === 'scal'){ const k = b7Parse($('mtxK').value); if(!k) return fail('x'); R = mxScal(k, A); }
  else if(op === 'tr') R = mxT(A);
  else if(op === 'rref') R = g.R;
  else if(op === 'inv' || op === 'pow'){
    if(!sq) return fail('s');
    if(op === 'inv'){ R = mxInv(A); if(!R) return fail('g'); }
    else { const e = Number($('mtxN').value); if(!Number.isInteger(e) || Math.abs(e) > 20 || String($('mtxN').value).trim() === '') return fail('n'); R = mxPow(A, e); if(!R) return fail('g'); }
  }
  b4Ok(msg);
  setT('mtxDim', R.length + ' × ' + R[0].length);
  setT('mtxDet', sq ? mxCell(g.det, fmt) : '—');
  setT('mtxRank', String(g.rank));
  setT('mtxTrace', sq ? mxCell(mxTrace(A), fmt) : '—');
  mxRender(R, fmt);
}
document.addEventListener('input', e => { if(e.target && /^mtx[A-Z]/.test(e.target.id || '')) mtxCalc(); });
document.addEventListener('change', e => { if(e.target && /^mtx[A-Z]/.test(e.target.id || '')) mtxCalc(); });
document.addEventListener('numera:languagechange', mtxCalc);
document.addEventListener('DOMContentLoaded', mtxCalc);

/* ===== Batch 13 (12 Dec 2026): big number calculator — exact BigInt decimals (value = m × 10^e) ===== */
const BN_MAXD = 100000;
const bnP10 = k => 10n ** BigInt(k);
const bnLen = m => (m < 0n ? -m : m).toString().length;
function bnNorm(m, e){ if(m === 0n) return {m: 0n, e: 0}; while(m % 10n === 0n){ m /= 10n; e++; } return {m, e}; }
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
function bnRound(m, e, sig, sticky){ // value m·10^e (+ sticky fraction of one unit), half away from zero to sig significant digits
  const d = bnLen(m) - sig;
  if(d <= 0) return {v: bnNorm(m, e), exact: !sticky};
  const p = bnP10(d), neg = m < 0n, am = neg ? -m : m; let q = am / p; const r = am % p;
  if(r * 2n >= p) q += 1n;
  return {v: bnNorm(neg ? -q : q, e + d), exact: !sticky && r === 0n};
}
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
function bnSci(v){
  if(v.m === 0n) return '0';
  const r = bnRound(v.m, v.e, 15, false).v, d = (r.m < 0n ? -r.m : r.m).toString(), x = d.length - 1 + r.e;
  const sup = n => String(n).split('').map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''), dec = (1.1).toLocaleString(curLocale()).charAt(1);
  return '\u2066' + (r.m < 0n ? '−' : '') + d[0] + (d.length > 1 ? dec + d.slice(1) : '') + (x ? ' × 10' + sup(x) : '') + '\u2069';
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
document.addEventListener('input', e => { if(e.target && /^bn[A-Z]/.test(e.target.id || '')) bnCalc(); });
document.addEventListener('change', e => { if(e.target && /^bn[A-Z]/.test(e.target.id || '')) bnCalc(); });
document.addEventListener('numera:languagechange', bnCalc);
document.addEventListener('DOMContentLoaded', bnCalc);

/* ===== Batch 14 (12 Dec 2026): descriptive statistics (all-in-one) — OpenStax Intro Stats 2e §2.3/§2.7, NIST e-Handbook 1.3.5.11 ===== */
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
document.addEventListener('input', e => { if(e.target && /^dst[A-Z]/.test(e.target.id || '')) dstCalc(); });
document.addEventListener('change', e => { if(e.target && /^dst[A-Z]/.test(e.target.id || '')) dstCalc(); });
document.addEventListener('numera:languagechange', dstCalc);
document.addEventListener('DOMContentLoaded', dstCalc);

/* ===== Batch 15 (13 Dec 2026): A4 finance — rental yield, bond yield, annuity payout, down payment ===== */
const fnV = id => { const e = $(id); if(!e) return NaN; const s = String(e.value).trim().replace(',', '.'); return s === '' ? NaN : Number(s); };
const fnM = (x, d) => !isFinite(x) ? '—' : (d == null && Math.abs(x - Math.round(x)) >= 0.005 ? b4Fix(x, 2) : nwNum(x, d == null ? 2 : d)).replace(/[\u200e\u200f]/g, '').replace(/^-/, '−');
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const fnPmt = (P, r, n, due) => r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)) / (due ? 1 + r : 1);
const fnOk = (v, lo, hi) => isFinite(v) && v >= lo && v <= hi;
function rylCalc(){
  if(!$('ryl')) return;
  const ids = ['rylGross', 'rylNet', 'rylCap', 'rylNoi', 'rylPmt', 'rylCf', 'rylCoc', 'rylDscr', 'rylGrm'], msg = $('rylMsg');
  const price = fnV('rylPrice'), cost = fnV('rylCost'), rent = fnV('rylRent'), other = fnV('rylOther'), vac = fnV('rylVac'), exp = fnV('rylExp'), mg = fnV('rylMgmt'), dn = fnV('rylDown'), rate = fnV('rylRate'), yrs = fnV('rylYears');
  if(!(price > 0) || !fnOk(cost, 0, 1e13) || !fnOk(rent, 0, 1e12) || !fnOk(other, 0, 1e12) || !fnOk(exp, 0, 1e13)) return b4Fail(ids, msg, 'v');
  if(!fnOk(vac, 0, 100) || !fnOk(mg, 0, 100) || !fnOk(dn, 0, 100)) return b4Fail(ids, msg, 'p');
  if(!fnOk(rate, 0, 50) || !fnOk(yrs, 1, 50)) return b4Fail(ids, msg, 'l');
  b4Ok(msg);
  const gross = (rent + other) * 12, eff = gross * (1 - vac / 100), opex = exp + eff * mg / 100, noi = eff - opex;
  const loan = price * (1 - dn / 100), n = Math.round(yrs * 12), pmt = loan > 0 ? fnPmt(loan, rate / 1200, n) : 0, debt = pmt * 12, cf = noi - debt, cash = price * dn / 100 + cost;
  setT('rylGross', fnP(gross / price * 100)); setT('rylNet', fnP(noi / (price + cost) * 100)); setT('rylCap', fnP(noi / price * 100));
  setT('rylNoi', fnM(noi)); setT('rylPmt', fnM(pmt)); setT('rylCf', fnM(cf / 12) + ' / ' + fnM(cf));
  setT('rylCoc', cash > 0 ? fnP(cf / cash * 100) : '—'); setT('rylDscr', debt > 0 ? fnM(noi / debt, 2) : '—'); setT('rylGrm', gross > 0 ? fnM(price / gross, 2) : '—');
}
function bdPrice(F, cr, f, n, i){ const C = F * cr / f; if(i === 0) return C * n + F; const v = Math.pow(1 + i, -n); return C * (1 - v) / i + F * v; }
function bdDur(F, cr, f, n, i){ const C = F * cr / f; let pv = 0, t = 0; for(let k = 1; k <= n; k++){ const c = (k === n ? C + F : C) / Math.pow(1 + i, k); pv += c; t += c * k / f; } return t / pv; }
function bdyCalc(){
  if(!$('bdy')) return;
  const ids = ['bdyYtm', 'bdyEff', 'bdyPrice', 'bdyCur', 'bdyCpn', 'bdyTot', 'bdyMac', 'bdyMod', 'bdyType'], msg = $('bdyMsg');
  const mode = $('bdyMode').value; b7Hide('bdyPx', mode !== 'ytm'); b7Hide('bdyYld', mode !== 'price');
  const F = fnV('bdyFace'), cr = fnV('bdyCoupon') / 100, yrs = fnV('bdyYears'), f = +$('bdyFreq').value;
  if(!(F > 0) || !fnOk(cr, 0, 1) || !fnOk(yrs, 0.01, 100)) return b4Fail(ids, msg, 'v');
  const n = Math.max(1, Math.round(yrs * f)); let price, i;
  if(mode === 'ytm'){
    price = fnV('bdyPx'); if(!(price > 0)) return b4Fail(ids, msg, 'v');
    let lo = -0.99, hi = 10; if(bdPrice(F, cr, f, n, hi) > price || bdPrice(F, cr, f, n, lo) < price) return b4Fail(ids, msg, 'r');
    for(let k = 0; k < 300; k++){ const mid = (lo + hi) / 2; if(bdPrice(F, cr, f, n, mid) > price) lo = mid; else hi = mid; } i = (lo + hi) / 2;
  } else { const y = fnV('bdyYld'); if(!fnOk(y, -50, 100)) return b4Fail(ids, msg, 'v'); i = y / 100 / f; price = bdPrice(F, cr, f, n, i); }
  b4Ok(msg);
  const C = F * cr / f, mac = bdDur(F, cr, f, n, i), ty = $('bdyType');
  setT('bdyYtm', fnP(i * f * 100, 3)); setT('bdyEff', fnP((Math.pow(1 + i, f) - 1) * 100, 3)); setT('bdyPrice', fnM(price));
  setT('bdyCur', fnP(F * cr / price * 100, 3)); setT('bdyCpn', fnM(C)); setT('bdyTot', fnM(C * n + F - price));
  setT('bdyMac', fnM(mac, 3)); setT('bdyMod', fnM(mac / (1 + i), 3));
  setT('bdyType', Math.abs(price - F) < 0.005 ? ty.dataset.par : price < F ? ty.dataset.disc : ty.dataset.prem);
}
function anpCalc(){
  if(!$('anp')) return;
  const ids = ['anpPay', 'anpN', 'anpTotal', 'anpInt'], msg = $('anpMsg'), sch = $('anpSched');
  const mode = $('anpMode').value; b7Hide('anpYears', mode !== 'pay'); b7Hide('anpAmt', mode !== 'dur');
  const fail = k => { if(sch) sch.innerHTML = ''; b4Fail(ids, msg, k); };
  const P = fnV('anpPrin'), R = fnV('anpRate'), f = +$('anpFreq').value, due = $('anpTime').value === 'b';
  if(!(P > 0) || !fnOk(R, 0, 50)) return fail('v');
  const r = R / 100 / f; let n, pmt;
  if(mode === 'pay'){ const y = fnV('anpYears'); if(!fnOk(y, 1 / f, 100)) return fail('y'); n = Math.round(y * f); pmt = fnPmt(P, r, n, due); }
  else {
    pmt = fnV('anpAmt'); if(!(pmt > 0)) return fail('v');
    const need = due ? P * r / (1 + r) : P * r;   // payment that only covers interest
    if(r > 0 && pmt <= need + 1e-9) return fail('f');
    const x = due ? P * r / (pmt * (1 + r)) : P * r / pmt;
    n = r === 0 ? Math.ceil(P / pmt - 1e-9) : Math.ceil(-Math.log(1 - x) / Math.log(1 + r) - 1e-9);
  }
  b4Ok(msg);
  // simulate to get exact totals (last payment may be smaller in "how long" mode)
  let bal = P, tot = 0, tint = 0, rows = [], yP = 0, yI = 0;
  for(let k = 1; k <= n; k++){
    if(due){ const p = Math.min(pmt, bal); bal -= p; tot += p; yP += p; const it = bal * r; bal += it; tint += it; yI += it; }
    else { const it = bal * r; bal += it; tint += it; yI += it; const p = Math.min(pmt, bal); bal -= p; tot += p; yP += p; }
    if(k % f === 0 || k === n){ rows.push([Math.ceil(k / f), yP, yI, Math.max(bal, 0)]); yP = 0; yI = 0; }
    if(bal <= 1e-9) break;
  }
  setT('anpPay', fnM(pmt)); const yrsTxt = (n / f).toFixed(n % f ? 2 : 0);
  setT('anpN', n + ' (' + nwNum(+yrsTxt, 2) + ' ' + ($('anpN').dataset.y || 'y') + ')'); setT('anpTotal', fnM(tot)); setT('anpInt', fnM(tint));
  if(sch){ const h = sch.dataset; sch.innerHTML = '<table class="eng-table"><thead><tr><th>' + hEsc(h.h1) + '</th><th>' + hEsc(h.h2) + '</th><th>' + hEsc(h.h3) + '</th><th>' + hEsc(h.h4) + '</th></tr></thead><tbody>'
    + rows.slice(0, 100).map(x => '<tr><td>' + x[0] + '</td><td dir="ltr">' + fnM(x[1]) + '</td><td dir="ltr">' + fnM(x[2]) + '</td><td dir="ltr">' + fnM(x[3]) + '</td></tr>').join('') + '</tbody></table>'; }
}
function dpmCalc(){
  if(!$('dpm')) return;
  const ids = ['dpmDown', 'dpmLoan', 'dpmLtv', 'dpmClose', 'dpmCash', 'dpmPi', 'dpmPmi', 'dpmMonthly', 'dpmTime'], msg = $('dpmMsg');
  const price = fnV('dpmPrice'), pct = fnV('dpmPct'), cl = fnV('dpmClosePct'), rate = fnV('dpmRate'), yrs = fnV('dpmYears'), pmi = fnV('dpmPmiRate'), have = fnV('dpmHave'), save = fnV('dpmSave');
  if(!(price > 0) || !fnOk(have, 0, 1e13) || !fnOk(save, 0, 1e12)) return b4Fail(ids, msg, 'v');
  if(!fnOk(pct, 0, 100) || !fnOk(cl, 0, 20) || !fnOk(pmi, 0, 5)) return b4Fail(ids, msg, 'p');
  if(!fnOk(rate, 0, 50) || !fnOk(yrs, 1, 50)) return b4Fail(ids, msg, 'l');
  b4Ok(msg);
  const down = price * pct / 100, loan = price - down, close = price * cl / 100, cash = down + close;
  const pi = loan > 0 ? fnPmt(loan, rate / 1200, Math.round(yrs * 12)) : 0, ltv = loan / price * 100, pm = ltv > 80 ? loan * pmi / 100 / 12 : 0;
  setT('dpmDown', fnM(down)); setT('dpmLoan', fnM(loan)); setT('dpmLtv', fnP(ltv)); setT('dpmClose', fnM(close)); setT('dpmCash', fnM(cash));
  setT('dpmPi', fnM(pi)); const pe = $('dpmPmi'); setT('dpmPmi', pm > 0 ? fnM(pm) : (pe.dataset.none || '0')); setT('dpmMonthly', fnM(pi + pm));
  const gap = cash - have, te = $('dpmTime');
  setT('dpmTime', gap <= 0 ? te.dataset.ready : save > 0 ? te.dataset.m.replace('%n', Math.ceil(gap / save)) : te.dataset.never);
}
[['ryl', rylCalc], ['bdy', bdyCalc], ['anp', anpCalc], ['dpm', dpmCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 15b (13 Dec 2026): A5 health — lean body mass, conception date, pregnancy week, eGFR CKD-EPI 2021 ===== */
const hDay = 864e5;
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
const hAdd = (d, n) => new Date(d.getTime() + n * hDay);
const hIso = d => d.toISOString().slice(0, 10);
function hFillToday(id, offset){ const e = $(id); if(e && !e.value) e.value = hIso(hAdd(todayUTC(), offset || 0)); }
function lbmCalc(){
  if(!$('lbm')) return;
  const ids = ['lbmBoer', 'lbmJames', 'lbmHume', 'lbmPct', 'lbmFat', 'lbmBf'], msg = $('lbmMsg');
  const m = $('lbmSex').value === 'm', wu = $('lbmWu').value, hu = $('lbmHu').value;
  let w = fnV('lbmW'), h = fnV('lbmH'), bf = fnV('lbmBfIn');
  if(wu === 'lb') w *= 0.45359237; if(hu === 'in') h *= 2.54;
  if(!fnOk(w, 20, 300) || !fnOk(h, 120, 230)) return b4Fail(ids, msg, 'v');
  if(isFinite(bf) && !fnOk(bf, 2, 70)) return b4Fail(ids, msg, 'b');
  b4Ok(msg);
  const boer = m ? 0.407 * w + 0.267 * h - 19.2 : 0.252 * w + 0.473 * h - 48.3;
  const james = m ? 1.1 * w - 128 * Math.pow(w / h, 2) : 1.07 * w - 148 * Math.pow(w / h, 2);
  const hume = m ? 0.32810 * w + 0.33929 * h - 29.5336 : 0.29569 * w + 0.41813 * h - 43.2933;
  const kg = x => { const lb = x / 0.45359237; return fnM(x, 1) + ' kg (' + fnM(lb, 1) + ' lb)'; };
  setT('lbmBoer', kg(boer)); setT('lbmJames', kg(james)); setT('lbmHume', kg(hume));
  setT('lbmPct', fnP(boer / w * 100, 1)); setT('lbmFat', kg(w - boer) + ' · ' + fnP((w - boer) / w * 100, 1));
  setT('lbmBf', isFinite(bf) ? kg(w * (1 - bf / 100)) : ($('lbmBf').dataset.none || '—'));
}
function cncCalc(){
  if(!$('cnc')) return;
  const ids = ['cncConc', 'cncWin', 'cncLmp', 'cncDue', 'cncGa'], msg = $('cncMsg');
  const mode = $('cncMode').value; b7Hide('cncCycle', mode !== 'lmp');
  const cb = $('cnc'); if(cb.dataset.m && cb.dataset.m !== mode) $('cncDate').value = ''; cb.dataset.m = mode;   // new default date when the option changes
  hFillToday('cncDate', mode === 'lmp' ? -42 : 238);
  const d = hDate('cncDate'), cyc = fnV('cncCycle');
  if(!d) return b4Fail(ids, msg, 'd');
  if(mode === 'lmp' && !(Number.isInteger(cyc) && cyc >= 20 && cyc <= 45)) return b4Fail(ids, msg, 'c');
  b4Ok(msg);
  let lmp, conc, due;
  if(mode === 'lmp'){ lmp = d; conc = hAdd(d, cyc - 14); due = hAdd(d, 280 + cyc - 28); }
  else { due = d; conc = hAdd(d, -266); lmp = hAdd(d, -280); }
  setT('cncConc', fmtGreg(conc)); setT('cncWin', fmtGreg(hAdd(conc, -5)) + ' – ' + fmtGreg(conc));
  setT('cncLmp', fmtGreg(lmp)); setT('cncDue', fmtGreg(due));
  const ga = Math.round((todayUTC() - lmp) / hDay) - (mode === 'lmp' ? cyc - 28 : 0), e = $('cncGa');
  setT('cncGa', ga < 0 || ga > 300 ? (e.dataset.na || '—') : e.dataset.f.replace('%w', Math.floor(ga / 7)).replace('%d', ga % 7));
}
function pwkCalc(){
  if(!$('pwk')) return;
  const ids = ['pwkGa', 'pwkWeek', 'pwkTri', 'pwkDue', 'pwkLeft', 'pwkPct', 'pwkDev'], msg = $('pwkMsg');
  const mode = $('pwkMode').value; const pb = $('pwk'); if(pb.dataset.m && pb.dataset.m !== mode) $('pwkDate').value = ''; pb.dataset.m = mode; hFillToday('pwkOn'); hFillToday('pwkDate', mode === 'lmp' ? -70 : mode === 'due' ? 210 : -56);
  const d = hDate('pwkDate'), on = hDate('pwkOn');
  if(!d || !on) return b4Fail(ids, msg, 'd');
  const lmp = mode === 'lmp' ? d : mode === 'due' ? hAdd(d, -280) : hAdd(d, -14);
  const ga = Math.round((on - lmp) / hDay);
  if(ga < 0 || ga > 300) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const w = Math.floor(ga / 7), dd = ga % 7, ds = $('pwkGa').dataset, due = hAdd(lmp, 280), left = 280 - ga;
  setT('pwkGa', ds.f.replace('%w', w).replace('%d', dd));
  setT('pwkWeek', ($('pwkWeek').dataset.f || '%n').replace('%n', Math.min(w + 1, 43)));
  const td = $('pwkTri').dataset; setT('pwkTri', w < 14 ? td.t1 : w < 28 ? td.t2 : td.t3);
  setT('pwkDue', fmtGreg(due));
  const ld = $('pwkLeft').dataset; setT('pwkLeft', left >= 0 ? ld.f.replace('%n', left).replace('%w', Math.floor(left / 7)).replace('%d', left % 7) : ld.past.replace('%n', -left));
  setT('pwkPct', fnP(Math.min(ga / 280 * 100, 100), 0));
  const wk = w + 1, b = wk <= 8 ? 1 : wk <= 12 ? 2 : wk <= 16 ? 3 : wk <= 20 ? 4 : wk <= 24 ? 5 : wk <= 28 ? 6 : wk <= 32 ? 7 : wk <= 36 ? 8 : 9;
  setT('pwkDev', $('pwkDev').dataset['m' + b] || '—');
}
function egfCalc(){
  if(!$('egf')) return;
  const ids = ['egfVal', 'egfStage', 'egfScr'], msg = $('egfMsg');
  let s = fnV('egfScr0'); const u = $('egfUnit').value, age = fnV('egfAge'), f = $('egfSex').value === 'f';
  if(u === 'umol') s /= 88.4;
  if(!fnOk(s, 0.1, 25)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 18, 120)) return b4Fail(ids, msg, 'a');
  b4Ok(msg);
  const K = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302, r = s / K;
  const g = 142 * Math.pow(Math.min(r, 1), a) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1);
  const st = $('egfStage').dataset, v = Math.round(g);
  setT('egfVal', nwNum(v, 0) + ' mL/min/1.73 m²');
  setT('egfStage', v >= 90 ? st.g1 : v >= 60 ? st.g2 : v >= 45 ? st.g3a : v >= 30 ? st.g3b : v >= 15 ? st.g4 : st.g5);
  setT('egfScr', fnM(s, 2) + ' mg/dL = ' + fnM(s * 88.4, 0) + ' µmol/L');
}

/* ===== Batch 15c (13 Dec 2026): A6 — gravel, mulch & soil, horsepower ===== */
// convert field values when the unit system changes (metric → imperial multiplies by f)
function fnSwap(cid, imp, list){
  const box = $(cid), was = box.dataset.u || 'met', now = imp ? 'imp' : 'met';
  if(was === now) return; box.dataset.u = now;
  list.forEach(([id, f]) => { const e = $(id), v = fnV(id); if(e && isFinite(v)) e.value = +(imp ? v * f : v / f).toPrecision(4); });
}
function grvCalc(){
  if(!$('grv')) return;
  const ids = ['grvArea', 'grvVol', 'grvWt', 'grvBags', 'grvCost'], msg = $('grvMsg');
  const imp = $('grvUnits').value === 'imp', shp = $('grvShape').value;
  fnSwap('grv', imp, [['grvL', 3.280839895], ['grvW', 3.280839895], ['grvD', 0.3937007874], ['grvBag', 2.2046226218], ['grvPrice', 0.90718474]]);
  b7Hide('grvW', shp === 'circ');
  const L = fnV('grvL'), W = fnV('grvW'), D = fnV('grvD'), rho = fnV('grvRho'), bag = fnV('grvBag') || 0, pr = fnV('grvPrice') || 0, waste = fnV('grvWaste') || 0;
  if(!(L > 0) || (shp !== 'circ' && !(W > 0)) || !(D > 0) || !(rho > 0) || !fnOk(waste, 0, 50) || !fnOk(pr, 0, 1e9) || !fnOk(bag, 0, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const lm = imp ? L * 0.3048 : L, wm = imp ? W * 0.3048 : W, dm = imp ? D * 0.0254 : D / 100;
  const area = shp === 'circ' ? Math.PI * lm * lm / 4 : shp === 'tri' ? lm * wm / 2 : lm * wm;
  const vol = area * dm * (1 + waste / 100), t = vol * rho;   // rho in t/m³ (= g/cm³)
  const yd3 = vol / 0.764554858, st = t / 0.90718474;
  setT('grvArea', imp ? fnM(area / 0.09290304) + ' ft²' : fnM(area) + ' m²');
  setT('grvVol', fnM(vol) + ' m³ · ' + fnM(yd3) + ' yd³');
  setT('grvWt', imp ? fnM(st) + ' short tons (' + fnM(t * 1000 / 0.45359237, 0) + ' lb)' : fnM(t) + ' t (' + fnM(t * 1000, 0) + ' kg)');
  setT('grvBags', bag > 0 ? nwNum(Math.ceil((imp ? t * 1000 / 0.45359237 : t * 1000) / bag - 1e-9), 0) : '—');
  setT('grvCost', pr > 0 ? fnM(pr * (imp ? st : t)) : '—');
}
function mlcCalc(){
  if(!$('mlc')) return;
  const ids = ['mlcArea', 'mlcVol', 'mlcYd', 'mlcBags', 'mlcCost'], msg = $('mlcMsg');
  const imp = $('mlcUnits').value === 'imp';
  fnSwap('mlc', imp, [['mlcA', 10.763910417], ['mlcD', 0.3937007874], ['mlcBag', 0.0353146667]]);
  const A = fnV('mlcA'), D = fnV('mlcD'), bag = fnV('mlcBag'), pr = fnV('mlcPrice') || 0, ex = fnV('mlcExtra') || 0;
  if(!(A > 0) || !(D > 0) || !(bag > 0) || !fnOk(pr, 0, 1e9) || !fnOk(ex, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const am = imp ? A * 0.09290304 : A, dm = imp ? D * 0.0254 : D / 100, vol = am * dm * (1 + ex / 100);
  const bagM3 = imp ? bag * 0.028316846592 : bag / 1000, n = Math.ceil(vol / bagM3 - 1e-9);
  setT('mlcArea', imp ? fnM(A) + ' ft² = ' + fnM(am) + ' m²' : fnM(A) + ' m² = ' + fnM(A / 0.09290304) + ' ft²');
  setT('mlcVol', fnM(vol, 3) + ' m³ = ' + fnM(vol * 1000, 0) + ' L');
  setT('mlcYd', fnM(vol / 0.764554858) + ' yd³ = ' + fnM(vol / 0.028316846592) + ' ft³');
  setT('mlcBags', nwNum(n, 0)); setT('mlcCost', pr > 0 ? fnM(n * pr) : '—');
}
const HP_W = 745.69987158227022, PS_W = 735.49875, EHP_W = 746;
function hpwCalc(){
  if(!$('hpw')) return;
  const ids = ['hpwKw', 'hpwHp', 'hpwPs', 'hpwEhp', 'hpwTq'], msg = $('hpwMsg');
  const mode = $('hpwMode').value;
  ['hpwT', 'hpwTu'].forEach(i => b7Hide(i, mode !== 'tq'));
  ['hpwV', 'hpwI', 'hpwPh', 'hpwPf', 'hpwEff'].forEach(i => b7Hide(i, mode !== 'el'));
  ['hpwP', 'hpwPu'].forEach(i => b7Hide(i, mode !== 'cv'));
  let w;
  if(mode === 'tq'){
    const T = fnV('hpwT'), rpm = fnV('hpwRpm'), nm = $('hpwTu').value === 'lbft' ? T * 1.3558179483314004 : T;
    if(!(T > 0) || !(rpm > 0)) return b4Fail(ids, msg, 'v');
    w = nm * rpm * 2 * Math.PI / 60;
  } else if(mode === 'el'){
    const V = fnV('hpwV'), I = fnV('hpwI'), pf = fnV('hpwPf'), eff = fnV('hpwEff'), three = $('hpwPh').value === '3';
    if(!(V > 0) || !(I > 0) || !fnOk(pf, 0.01, 1) || !fnOk(eff, 1, 100)) return b4Fail(ids, msg, 'v');
    w = (three ? Math.sqrt(3) : 1) * V * I * pf * eff / 100;
  } else {
    const P = fnV('hpwP'), u = $('hpwPu').value;
    if(!(P > 0)) return b4Fail(ids, msg, 'v');
    w = P * ({kw: 1000, w: 1, hp: HP_W, ps: PS_W, ehp: EHP_W}[u] || 1);
  }
  b4Ok(msg);
  setT('hpwKw', fnM(w / 1000, 3) + ' kW'); setT('hpwHp', fnM(w / HP_W, 2) + ' hp'); setT('hpwPs', fnM(w / PS_W, 2) + ' PS'); setT('hpwEhp', fnM(w / EHP_W, 2) + ' hp(E)');
  const rpm = fnV('hpwRpm'); setT('hpwTq', rpm > 0 ? fnM(w * 60 / (2 * Math.PI * rpm), 1) + ' N·m = ' + fnM(w * 60 / (2 * Math.PI * rpm) / 1.3558179483314004, 1) + ' lb·ft' : '—');
}
[['lbm', lbmCalc], ['cnc', cncCalc], ['pwk', pwkCalc], ['egf', egfCalc], ['grv', grvCalc], ['mlc', mlcCalc], ['hpw', hpwCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
/* ===== Batch 15d (13 Dec 2026): Egypt income tax, feddan, square root, Pythagorean, slope, exponent, confidence interval ===== */
const fnSep = () => fnM(1.5, 1).indexOf(',') >= 0 ? '; ' : ', ';
const EGT_PE = 20000;   /* Law 91/2005 art. 13(1) as replaced by Law 7/2024 */
function egtBands(N){   /* Law 91/2005 art. 8 as replaced by Law 7/2024 (the lower bands are lost above 600,000) */
  const T = N <= 600000 ? [[0, 40000, 0], [40000, 55000, 10], [55000, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 700000 ? [[0, 55000, 10], [55000, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 800000 ? [[0, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 900000 ? [[0, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 1200000 ? [[0, 400000, 22.5], [400000, Infinity, 25]]
    : [[0, 1200000, 25], [1200000, Infinity, 27.5]];
  return T.map(([lo, hi, r]) => { const amt = Math.max(0, Math.min(N, hi) - lo); return {lo, hi, r, amt, tax: amt * r / 100}; }).filter((b, i) => b.amt > 0 || i === 0);
}
function egtCalc(){
  if(!$('egt')) return;
  const ids = ['egtTaxable', 'egtTaxY', 'egtTaxM', 'egtEff', 'egtMarg', 'egtNet'], msg = $('egtMsg'), box = $('egtBands');
  const per = $('egtPer').value === 'm' ? 12 : 1, g = fnV('egtGross'), si = fnV('egtSi') || 0, ot = fnV('egtOther') || 0;
  if(!(g > 0) || g > 1e12 || !fnOk(si, 0, 1e12) || !fnOk(ot, 0, 1e12) || si + ot > g){ if(box) box.innerHTML = ''; return b4Fail(ids, msg, 'v'); }
  b4Ok(msg);
  const G = g * per, SI = si * per, OT = ot * per, N = Math.floor(Math.max(0, G - SI - OT - EGT_PE) / 10) * 10;
  const B = egtBands(N), tax = B.reduce((s, b) => s + b.tax, 0);
  setT('egtTaxable', fnM(N, 0)); setT('egtTaxY', fnM(tax)); setT('egtTaxM', fnM(tax / 12)); setT('egtEff', fnP(tax / G * 100));
  setT('egtMarg', fnP(N > 0 ? B[B.length - 1].r : 0, 1)); setT('egtNet', fnM((G - SI - tax) / per));
  if(box){
    const d = box.dataset, row = b => '<tr><td dir="ltr">' + fnM(b.lo, 0) + (b.hi === Infinity ? '+' : ' – ' + fnM(b.hi, 0)) + '</td><td dir="ltr">' + fnP(b.r, 1) + '</td><td dir="ltr">' + fnM(b.amt, 0) + '</td><td dir="ltr">' + fnM(b.tax) + '</td></tr>';
    box.innerHTML = N > 0 ? '<div style="overflow-x:auto"><table class="eng-table"><thead><tr><th>' + hEsc(d.h1) + '</th><th>' + hEsc(d.h2) + '</th><th>' + hEsc(d.h3) + '</th><th>' + hEsc(d.h4) + '</th></tr></thead><tbody>' + B.map(row).join('') + '</tbody></table></div>' : '';
  }
}
const FDN_M2 = {fed: 4200, kir: 175, sahm: 4200 / 576, m2: 1, ha: 10000, acre: 4046.8564224, ft2: 0.09290304};
function fdnCalc(){
  if(!$('fdn')) return;
  const ids = ['fdnFks', 'fdnFed', 'fdnM2', 'fdnHa', 'fdnAc', 'fdnFt2'], msg = $('fdnMsg'), u = $('fdnU').value, fks = u === 'fks';
  ['fdnF', 'fdnK', 'fdnS'].forEach(i => b7Hide(i, !fks)); b7Hide('fdnV', fks);
  let m2;
  if(fks){ const F = fnV('fdnF') || 0, K = fnV('fdnK') || 0, S = fnV('fdnS') || 0; if(!fnOk(F, 0, 1e9) || !fnOk(K, 0, 1e9) || !fnOk(S, 0, 1e9)) return b4Fail(ids, msg, 'v'); m2 = F * 4200 + K * 175 + S * FDN_M2.sahm; }
  else { const V = fnV('fdnV'); if(!fnOk(V, 0, 1e12)) return b4Fail(ids, msg, 'v'); m2 = V * FDN_M2[u]; }
  if(!(m2 > 0)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ts = Math.round(m2 / FDN_M2.sahm * 100) / 100, F = Math.floor(ts / 576 + 1e-9), r = ts - F * 576, K = Math.floor(r / 24 + 1e-9), S = Math.max(0, r - K * 24), d = $('fdnFks').dataset;
  setT('fdnFks', nwNum(F, 0) + ' ' + d.f + ' · ' + nwNum(K, 0) + ' ' + d.k + ' · ' + fnM(S, 2) + ' ' + d.s);
  setT('fdnFed', fnM(m2 / 4200, 4)); setT('fdnM2', fnM(m2, 2) + ' m²'); setT('fdnHa', fnM(m2 / 10000, 4) + ' ha');
  setT('fdnAc', fnM(m2 / FDN_M2.acre, 4)); setT('fdnFt2', fnM(m2 / FDN_M2.ft2, 0) + ' ft²');
}
function sqrSimp(n){ let a = 1, b = n; for(let f = 2; f * f <= b; f++){ while(b % (f * f) === 0){ a *= f; b /= f * f; } } return [a, b]; }
function sqrCalc(){
  if(!$('sqr')) return;
  const ids = ['sqrRoot', 'sqrSimp', 'sqrNear', 'sqrCube'], msg = $('sqrMsg'), x = fnV('sqrX');
  if(!isFinite(x) || Math.abs(x) > 1e15) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ax = Math.abs(x), r = Math.sqrt(ax), i = x < 0 ? 'i' : '';
  setT('sqrRoot', (x === 0 ? '0' : fnM(r, 10)) + i);
  if(Number.isInteger(ax) && ax >= 1 && ax <= 1e12){
    const [a, b] = sqrSimp(ax), k = Math.floor(Math.sqrt(ax) + 1e-9);
    setT('sqrSimp', '√' + nwNum(ax, 0) + ' = ' + (b === 1 ? nwNum(a, 0) : (a > 1 ? nwNum(a, 0) : '') + '√' + nwNum(b, 0)) + i);
    setT('sqrNear', k * k === ax ? nwNum(ax, 0) + ' = ' + nwNum(k, 0) + '²' : nwNum(k, 0) + '² = ' + nwNum(k * k, 0) + ' < ' + nwNum(ax, 0) + ' < ' + nwNum(k + 1, 0) + '² = ' + nwNum((k + 1) * (k + 1), 0));
  } else { setT('sqrSimp', '—'); setT('sqrNear', '—'); }
  setT('sqrCube', fnM(Math.cbrt(x), 10));
}
function pytCalc(){
  if(!$('pyt')) return;
  const ids = ['pytRes', 'pytArea', 'pytPer', 'pytAngA', 'pytAngB', 'pytH'], msg = $('pytMsg'), s = $('pytSolve').value;
  b7Hide('pytA', s === 'a'); b7Hide('pytB', s === 'b'); b7Hide('pytC', s === 'c');
  let a = fnV('pytA'), b = fnV('pytB'), c = fnV('pytC');
  if(s === 'c'){ if(!(a > 0) || !(b > 0)) return b4Fail(ids, msg, 'v'); c = Math.hypot(a, b); }
  else if(s === 'a'){ if(!(b > 0) || !(c > 0)) return b4Fail(ids, msg, 'v'); if(c <= b) return b4Fail(ids, msg, 'h'); a = Math.sqrt(c * c - b * b); }
  else { if(!(a > 0) || !(c > 0)) return b4Fail(ids, msg, 'v'); if(c <= a) return b4Fail(ids, msg, 'h'); b = Math.sqrt(c * c - a * a); }
  b4Ok(msg);
  const al = Math.atan2(a, b) * 180 / Math.PI;
  setT('pytRes', s + ' = ' + fnM({a, b, c}[s], 4)); setT('pytArea', fnM(a * b / 2, 4)); setT('pytPer', fnM(a + b + c, 4));
  setT('pytAngA', 'α = ' + fnM(al, 2) + '°'); setT('pytAngB', 'β = ' + fnM(90 - al, 2) + '°'); setT('pytH', fnM(a * b / c, 4));
}
const sloDec = x => { const s = String(x); return s.indexOf('e') >= 0 ? 99 : (s.split('.')[1] || '').length; };
const sloGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
function sloCalc(){
  if(!$('slo')) return;
  const ids = ['sloM', 'sloFrac', 'sloAng', 'sloGrade', 'sloDist', 'sloEq', 'sloMid'], msg = $('sloMsg');
  const x1 = fnV('sloX1'), y1 = fnV('sloY1'), x2 = fnV('sloX2'), y2 = fnV('sloY2');
  if(![x1, y1, x2, y2].every(isFinite)) return b4Fail(ids, msg, 'v');
  if(x1 === x2 && y1 === y2) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const dx = x2 - x1, dy = y2 - y1, sep = fnSep();
  setT('sloDist', fnM(Math.hypot(dx, dy), 4)); setT('sloMid', '(' + fnM((x1 + x2) / 2, 4) + sep + fnM((y1 + y2) / 2, 4) + ')');
  $('sloM').dir = dx === 0 ? 'auto' : 'ltr';
  if(dx === 0){ setT('sloM', $('sloM').dataset.u || '—'); setT('sloFrac', '—'); setT('sloAng', '90°'); setT('sloGrade', '—'); setT('sloEq', 'x = ' + fnM(x1, 4)); return; }
  const m = dy / dx, b = y1 - m * x1, k = Math.max(sloDec(x1), sloDec(x2), sloDec(y1), sloDec(y2));
  setT('sloM', fnM(m, 6)); setT('sloAng', fnM(Math.atan(m) * 180 / Math.PI, 2) + '°'); setT('sloGrade', fnP(m * 100, 2));
  if(k <= 6){ const p = Math.pow(10, k), N = Math.round(dy * p), D = Math.round(dx * p), g = sloGcd(N, D) || 1, sg = (N < 0) !== (D < 0) && N !== 0 ? '−' : '';
    setT('sloFrac', Math.abs(D / g) === 1 ? sg + nwNum(Math.abs(N / g), 0) : sg + nwNum(Math.abs(N / g), 0) + '/' + nwNum(Math.abs(D / g), 0)); }
  else setT('sloFrac', '—');
  const mt = m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : fnM(m, 4)) + 'x', bt = Math.abs(b) < 1e-12 ? '' : (mt ? (b < 0 ? ' − ' : ' + ') + fnM(Math.abs(b), 4) : fnM(b, 4));
  setT('sloEq', 'y = ' + (mt + bt || '0'));
}
/* Slope upgrade (17 Dec 2026): grade % / angle / ratio 1:n converter + rise over a run. */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^slx[A-Z]/.test(e.target.id || '')) slxCalc(); }));
document.addEventListener('numera:languagechange', slxCalc); document.addEventListener('DOMContentLoaded', slxCalc);
const EXN_SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻'};
const exnSci = (mant, ex) => fnM(mant, 9) + ' × 10' + String(ex).split('').map(ch => EXN_SUP[ch] || ch).join('');
function exnCalc(){
  if(!$('exn')) return;
  const ids = ['exnRes', 'exnSci', 'exnExact', 'exnLog'], msg = $('exnMsg'), b = fnV('exnB'), e = fnV('exnE');
  if(!isFinite(b) || !isFinite(e) || Math.abs(e) > 1e6) return b4Fail(ids, msg, 'v');
  if(b === 0 && e < 0) return b4Fail(ids, msg, 'z');
  if(b < 0 && !Number.isInteger(e)) return b4Fail(ids, msg, 'n');
  b4Ok(msg);
  const neg = b < 0 && Math.abs(e % 2) === 1, L = b === 0 ? NaN : e * Math.log10(Math.abs(b)), r = Math.pow(b, e);
  let ex = Math.floor(L), mant = Math.pow(10, L - ex) * (neg ? -1 : 1);
  if(Math.abs(mant) >= 9.9999999995){ mant /= 10; ex += 1; }
  const big = !isFinite(r) || (r === 0 && b !== 0) || L > 15 || L < -6;
  setT('exnRes', b === 0 ? (e === 0 ? '1' : '0') : big || Math.abs(r) < 1e-6 ? exnSci(mant, ex) : fnM(r, 10));
  setT('exnSci', b === 0 ? (e === 0 ? '1' : '0') : exnSci(mant, ex));
  setT('exnLog', isFinite(L) ? fnM(L, 6) : '—');
  let exact = '—';
  if(Number.isInteger(b) && Number.isInteger(e) && Math.abs(b) <= 1e15 && b !== 0 && (Math.abs(L) <= 3000)){
    const p = BigInt(b) ** BigInt(Math.abs(e)), s = (p < 0n ? '−' : '') + (p < 0n ? -p : p).toString();
    exact = e >= 0 ? s : (p < 0n ? '−1/' + (-p).toString() : '1/' + s);
  }
  setT('exnExact', exact);
}
function cinCalc(){
  if(!$('cin')) return;
  const ids = ['cinInt', 'cinMoe', 'cinSe', 'cinCrit', 'cinLo', 'cinHi'], msg = $('cinMsg'), mode = $('cinMode').value;
  const mean = fnV('cinMean'), sd = fnV('cinSd'), n = fnV('cinN'), lvl = Number($('cinLvl').value);
  if(!isFinite(mean) || !(sd > 0) || !Number.isInteger(n) || n < (mode === 't' ? 2 : 1) || n > 1e9 || !fnOk(lvl, 50, 99.99)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const se = sd / Math.sqrt(n), p = 1 - (1 - lvl / 100) / 2;
  const crit = mode === 'z' ? b6Inv(z => b6Phi(z), p, 0, 40) : b6Inv(t => b6Tcdf(t, n - 1), p, 0, 1e4), moe = crit * se;
  setT('cinInt', fnM(mean - moe, 4) + ' … ' + fnM(mean + moe, 4)); setT('cinMoe', '± ' + fnM(moe, 4)); setT('cinSe', fnM(se, 4));
  setT('cinCrit', (mode === 'z' ? 'z* = ' : 't* = ') + fnM(crit, 4) + (mode === 't' ? ' (df = ' + nwNum(n - 1, 0) + ')' : ''));
  setT('cinLo', fnM(mean - moe, 4)); setT('cinHi', fnM(mean + moe, 4));
}
[['egt', egtCalc], ['fdn', fdnCalc], ['sqr', sqrCalc], ['pyt', pytCalc], ['slo', sloCalc], ['exn', exnCalc], ['cin', cinCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 16 (13 Dec 2026): English-market gap pages — federal income tax, 401(k), Roth IRA, CD, net worth, emergency fund,
   50/30/20 budget, credit utilization, calorie deficit, square footage. US figures: IRS Rev. Proc. 2025-32 / 2026-35, IR-2026-136, Form 8606 instr. ===== */
const b16z = v => isFinite(v) ? v : 0;
const B16US = {
  std: {2026: {s: 16100, j: 32200, m: 16100, h: 24150}, 2027: {s: 16600, j: 33200, m: 16600, h: 24925}},
  br: {2026: {s: [12400, 50400, 105700, 201775, 256225, 640600], j: [24800, 100800, 211400, 403550, 512450, 768700],
              m: [12400, 50400, 105700, 201775, 256225, 384350], h: [17700, 67450, 105700, 201750, 256200, 640600]},
       2027: {s: [12800, 52025, 109125, 208325, 264550, 661375], j: [25600, 104050, 218250, 416650, 529100, 793650],
              m: [12800, 52025, 109125, 208325, 264550, 396825], h: [18250, 69650, 109100, 208300, 264550, 661350]}},
  rates: [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37],
  roth: {2026: {s: [153000, 168000], j: [242000, 252000], m: [0, 10000]}, 2027: {s: [158000, 173000], j: [250000, 260000], m: [0, 10000]}}
};
function b16Tax(ti, yr, st){
  const b = B16US.br[yr][st], R = B16US.rates; let tax = 0, prev = 0, mr = R[0];
  for(let i = 0; i < R.length; i++){ const top = i < b.length ? b[i] : Infinity; if(ti > prev){ tax += (Math.min(ti, top) - prev) * R[i]; mr = R[i]; } prev = top; }
  return [Math.round(tax * 100) / 100, mr];
}
function fitCalc(){
  if(!$('fit')) return;
  const ids = ['fitAgi', 'fitDed', 'fitTi', 'fitTax', 'fitNet', 'fitMarg', 'fitEff', 'fitMonthly', 'fitBal'], msg = $('fitMsg');
  const yr = +$('fitYear').value, st = $('fitStatus').value, g = fnV('fitGross'), pre = b16z(fnV('fitPre')), item = b16z(fnV('fitItem')), cr = b16z(fnV('fitCredits')), wh = b16z(fnV('fitWith'));
  if(!fnOk(g, 0, 1e10) || !fnOk(pre, 0, g) || !fnOk(item, 0, 1e10) || !fnOk(cr, 0, 1e9) || !fnOk(wh, 0, 1e10)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const agi = g - pre, std = B16US.std[yr][st], ded = Math.max(std, item), ti = Math.max(0, agi - ded), [tax, mr] = b16Tax(ti, yr, st), net = Math.max(0, tax - cr), bal = wh - net;
  const de = $('fitDed'), be = $('fitBal');
  setT('fitAgi', fnM(agi)); setT('fitDed', fnM(ded) + ' (' + (item > std ? de.dataset.item : de.dataset.std) + ')'); setT('fitTi', fnM(ti));
  setT('fitTax', fnM(tax)); setT('fitNet', fnM(net)); setT('fitMarg', fnP(mr * 100, 0)); setT('fitEff', fnP(g > 0 ? net / g * 100 : 0)); setT('fitMonthly', fnM(net / 12));
  setT('fitBal', bal >= 0 ? be.dataset.refund.replace('%s', fnM(bal)) : be.dataset.owe.replace('%s', fnM(-bal)));
}
function fokCalc(){
  if(!$('fok')) return;
  const ids = ['fokFinal', 'fokEmp', 'fokEr', 'fokGrowth', 'fokY1', 'fokLimit', 'fokMiss', 'fokCap'], msg = $('fokMsg');
  const sal = fnV('fokSalary'), pct = fnV('fokPct'), mt = fnV('fokMatch'), up = fnV('fokMatchUp'), rs = b16z(fnV('fokRaise')), bal0 = b16z(fnV('fokBal')), ret = fnV('fokRet'), age = fnV('fokAge'), ra = fnV('fokRetAge');
  if(!fnOk(sal, 1, 1e9) || !fnOk(pct, 0, 100) || !fnOk(mt, 0, 200) || !fnOk(up, 0, 100) || !fnOk(bal0, 0, 1e10)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 16, 80) || !fnOk(ra, age + 1, 85) || Math.round(age) !== age || Math.round(ra) !== ra) return b4Fail(ids, msg, 'a');
  if(!fnOk(ret, -10, 20) || !fnOk(rs, -10, 20)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const lim = a => 25500 + (a >= 60 && a <= 63 ? 11750 : a >= 50 ? 8500 : 0);
  let bal = bal0, te = 0, tm = 0, capped = false, y1 = null;
  for(let k = 0; k < ra - age; k++){
    const s = sal * Math.pow(1 + rs / 100, k), a = age + k, want = s * pct / 100, e = Math.min(want, lim(a)); if(want > e + 1e-9) capped = true;
    const m = s * Math.min(e / s, up / 100) * mt / 100; if(k === 0) y1 = [e, m];
    bal = bal * (1 + ret / 100) + e + m; te += e; tm += m;
  }
  const miss = pct < up ? sal * (up - pct) / 100 * mt / 100 : 0, me = $('fokMiss'), ce = $('fokCap');
  setT('fokFinal', fnM(bal)); setT('fokEmp', fnM(te)); setT('fokEr', fnM(tm)); setT('fokGrowth', fnM(bal - bal0 - te - tm));
  setT('fokY1', fnM(y1[0]) + ' + ' + fnM(y1[1]) + ' = ' + fnM(y1[0] + y1[1])); setT('fokLimit', fnM(lim(age)));
  setT('fokMiss', miss > 0 ? me.dataset.m.replace('%s', fnM(miss)) : me.dataset.none); setT('fokCap', capped ? ce.dataset.yes : ce.dataset.no);
}
function rthMax(yr, st, magi, comp, age){
  const base = 7500 + (age >= 50 ? 1100 : 0), l1 = Math.min(base, comp), r = B16US.roth[yr][st === 'ms' ? 's' : st];
  const l6 = r[1] - magi; if(l6 <= 0) return [0, 'none'];
  const l7 = r[1] - r[0]; if(l6 >= l7) return [l1, 'full'];
  const l9 = Math.max(200, Math.ceil(l1 * l6 / l7 / 10 - 1e-9) * 10); return [Math.min(l1, l9), 'part'];
}
function rthCalc(){
  if(!$('rth')) return;
  const ids = ['rthMax', 'rthPhase', 'rthExcess', 'rthFinal', 'rthContrib', 'rthGrowth'], msg = $('rthMsg');
  const yr = +$('rthYear').value, st = $('rthStatus').value, magi = fnV('rthMagi'), comp = fnV('rthComp'), age = fnV('rthAge'), want = fnV('rthWant'), bal0 = b16z(fnV('rthBal')), ret = fnV('rthRet'), ra = fnV('rthRetAge');
  if(!fnOk(magi, 0, 1e10) || !fnOk(comp, 0, 1e10) || !fnOk(want, 0, 1e6) || !fnOk(bal0, 0, 1e10)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 16, 90) || !fnOk(ra, age, 100) || Math.round(age) !== age || Math.round(ra) !== ra) return b4Fail(ids, msg, 'a');
  if(!fnOk(ret, -10, 20)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const [mx, ph] = rthMax(yr, st, magi, comp, age), c = Math.min(want, mx), ex = Math.max(0, want - mx), pe = $('rthPhase'), xe = $('rthExcess');
  let bal = bal0; for(let k = 0; k < ra - age; k++) bal = bal * (1 + ret / 100) + c;
  setT('rthMax', fnM(mx)); setT('rthPhase', pe.dataset[ph]);
  setT('rthExcess', ex > 0 ? xe.dataset.x.replace('%s', fnM(ex)).replace('%t', fnM(ex * 0.06)) : xe.dataset.none);
  setT('rthFinal', fnM(bal)); setT('rthContrib', fnM(c * (ra - age))); setT('rthGrowth', fnM(bal - bal0 - c * (ra - age)));
}
function cdcCalc(){
  if(!$('cdc')) return;
  const ids = ['cdcValue', 'cdcInt', 'cdcApy', 'cdcApr', 'cdcAfter', 'cdcMonthly'], msg = $('cdcMsg');
  const P = fnV('cdcDep'), rate = fnV('cdcRate'), type = $('cdcType').value, n = +$('cdcComp').value, t = fnV('cdcTerm'), tx = b16z(fnV('cdcTax'));
  if(!fnOk(P, 0.01, 1e12)) return b4Fail(ids, msg, 'v');
  if(!fnOk(rate, 0, 50) || !fnOk(tx, 0, 60)) return b4Fail(ids, msg, 'r');
  if(!fnOk(t, 1, 600)) return b4Fail(ids, msg, 't');
  b4Ok(msg);
  let apy, apr; if(type === 'apy'){ apy = rate / 100; apr = n * (Math.pow(1 + apy, 1 / n) - 1); } else { apr = rate / 100; apy = Math.pow(1 + apr / n, n) - 1; }
  const v = P * Math.pow(1 + apy, t / 12), i = v - P;
  setT('cdcValue', fnM(v)); setT('cdcInt', fnM(i)); setT('cdcApy', fnP(apy * 100, 3)); setT('cdcApr', fnP(apr * 100, 3)); setT('cdcAfter', fnM(i * (1 - tx / 100))); setT('cdcMonthly', fnM(i / t));
}
function nwtCalc(){
  if(!$('nwt')) return;
  const ids = ['nwtAssets', 'nwtLiab', 'nwtNet', 'nwtEquity', 'nwtLiquid', 'nwtRatio'], msg = $('nwtMsg');
  const A = ['nwtCash', 'nwtInv', 'nwtRet', 'nwtHome', 'nwtCar', 'nwtOther'].map(i => b16z(fnV(i))), Lb = ['nwtMort', 'nwtCarLoan', 'nwtStud', 'nwtCc', 'nwtDebt'].map(i => b16z(fnV(i)));
  if(A.concat(Lb).some(x => !fnOk(x, 0, 1e13))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const ta = A.reduce((s, x) => s + x, 0), tl = Lb.reduce((s, x) => s + x, 0);
  setT('nwtAssets', fnM(ta)); setT('nwtLiab', fnM(tl)); setT('nwtNet', fnM(ta - tl)); setT('nwtEquity', fnM(A[3] - Lb[0]));
  setT('nwtLiquid', fnM(A[0] + A[1] - Lb[3] - Lb[4])); setT('nwtRatio', ta > 0 ? fnP(tl / ta * 100, 1) : '—');
}
/* Net worth upgrade (17 Dec 2026): saved figure + change (all langs); en: compare with US families by age (Fed SCF 2022, Table 2). */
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
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#nwxSave, #nwxClear'); if(!b) return;
  const msg = $('nwxMsg');
  if(b.id === 'nwxSave'){
    const net = nwNetNow(); if(!isFinite(net)) return;
    try { localStorage.setItem(NWX_KEY, JSON.stringify({d: new Date().toISOString().slice(0, 10), v: net})); if(msg) msg.textContent = msg.dataset.ok || ''; } catch(err){}
  } else { try { localStorage.removeItem(NWX_KEY); } catch(err){} if(msg) msg.textContent = ''; }
  nwxCalc();
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^nw[ta][A-Z]/.test(e.target.id || '')) nwxCalc(); }));
document.addEventListener('numera:languagechange', nwxCalc); document.addEventListener('DOMContentLoaded', nwxCalc);
function efcCalc(){
  if(!$('efc')) return;
  const ids = ['efcMonthly', 'efcTarget', 'efcRange', 'efcGap', 'efcCover', 'efcTime'], msg = $('efcMsg');
  const E = ['efcHousing', 'efcUtil', 'efcFood', 'efcTrans', 'efcIns', 'efcDebt', 'efcOther'].map(i => b16z(fnV(i))), mo = fnV('efcMonths'), have = b16z(fnV('efcHave')), save = b16z(fnV('efcSave'));
  if(E.some(x => !fnOk(x, 0, 1e9)) || !fnOk(have, 0, 1e12) || !fnOk(save, 0, 1e9) || E.every(x => x === 0)) return b4Fail(ids, msg, 'v');
  if(!fnOk(mo, 1, 24)) return b4Fail(ids, msg, 'm');
  b4Ok(msg);
  const m = E.reduce((s, x) => s + x, 0), tg = m * mo, gap = Math.max(0, tg - have), te = $('efcTime'), re = $('efcRange');
  setT('efcMonthly', fnM(m)); setT('efcTarget', fnM(tg)); setT('efcRange', re.dataset.r.replace('%a', fnM(m * 3)).replace('%b', fnM(m * 6)));
  setT('efcGap', fnM(gap)); setT('efcCover', nwNum(have / m, 1)); setT('efcTime', gap <= 0 ? te.dataset.ready : save > 0 ? te.dataset.m.replace('%n', Math.ceil(gap / save - 1e-9)) : te.dataset.never);
}
function bgtCalc(){
  if(!$('bgt')) return;
  const ids = ['bgtN', 'bgtW', 'bgtS', 'bgtYear', 'bgtDN', 'bgtDW', 'bgtDS', 'bgtLeft'], msg = $('bgtMsg');
  const inc = fnV('bgtIncome'), pn = fnV('bgtNeedsPct'), pw = fnV('bgtWantsPct'), ps = fnV('bgtSavePct'), an = fnV('bgtNeeds'), aw = fnV('bgtWants'), as = fnV('bgtSave');
  if(!fnOk(inc, 1, 1e10)) return b4Fail(ids, msg, 'v');
  if(![pn, pw, ps].every(x => fnOk(x, 0, 100)) || Math.abs(pn + pw + ps - 100) > 0.01) return b4Fail(ids, msg, 'p');
  if([an, aw, as].some(x => isFinite(x) && x < 0)) return b4Fail(ids, msg, 'a');
  b4Ok(msg);
  const N = inc * pn / 100, W = inc * pw / 100, S = inc * ps / 100;
  setT('bgtN', fnM(N)); setT('bgtW', fnM(W)); setT('bgtS', fnM(S)); setT('bgtYear', fnM(S * 12));
  const dd = (id, act, bud, good) => { const e = $(id); if(!isFinite(act)) return setT(id, e.dataset.none); const d = act - bud;
    setT(id, Math.abs(d) < 0.005 ? e.dataset.eq : (d > 0 ? (good ? e.dataset.ahead : e.dataset.over) : (good ? e.dataset.short : e.dataset.under)).replace('%s', fnM(Math.abs(d)))); };
  dd('bgtDN', an, N, false); dd('bgtDW', aw, W, false); dd('bgtDS', as, S, true);
  const sum = b16z(an) + b16z(aw) + b16z(as), le = $('bgtLeft');
  setT('bgtLeft', [an, aw, as].every(x => !isFinite(x)) ? le.dataset.none : fnM(inc - sum));
}
function cruCalc(){
  if(!$('cru')) return;
  const ids = ['cruBal', 'cruLim', 'cruUtil', 'cruMax', 'cruAvail', 'cruPay'], msg = $('cruMsg');
  const B = [1, 2, 3, 4].map(i => b16z(fnV('cruB' + i))), L = [1, 2, 3, 4].map(i => b16z(fnV('cruL' + i))), tg = fnV('cruTarget');
  if(B.concat(L).some(x => !fnOk(x, 0, 1e10))) return b4Fail(ids, msg, 'v');
  const tb = B.reduce((s, x) => s + x, 0), tl = L.reduce((s, x) => s + x, 0);
  if(!(tl > 0) || B.some((b, i) => b > 0 && !(L[i] > 0))) return b4Fail(ids, msg, 'l');
  if(!fnOk(tg, 0, 100)) return b4Fail(ids, msg, 't');
  b4Ok(msg);
  let hi = -1, hc = 0; L.forEach((l, i) => { if(l > 0 && B[i] / l > hi){ hi = B[i] / l; hc = i + 1; } });
  const pay = Math.max(0, tb - tl * tg / 100), me = $('cruMax'), pe = $('cruPay');
  setT('cruBal', fnM(tb)); setT('cruLim', fnM(tl)); setT('cruUtil', fnP(tb / tl * 100, 1)); setT('cruMax', me.dataset.card.replace('%n', hc) + ': ' + fnP(hi * 100, 1));
  setT('cruAvail', fnM(tl - tb)); setT('cruPay', pay > 0.005 ? fnM(pay) : pe.dataset.none);
}
function cdfCalc(){
  if(!$('cdf')) return;
  const ids = ['cdfBmr', 'cdfTdee', 'cdfIntake', 'cdfWeek', 'cdfWeeks', 'cdfDate', 'cdfWarn'], msg = $('cdfMsg');
  const m = $('cdfSex').value === 'm', lb = $('cdfWu').value === 'lb', age = fnV('cdfAge'), act = +$('cdfAct').value, def = fnV('cdfDef');
  let w = fnV('cdfW'), h = fnV('cdfH'), goal = fnV('cdfGoal'); const k = lb ? 0.45359237 : 1;
  w *= k; goal *= k; if($('cdfHu').value === 'in') h *= 2.54;
  if(!fnOk(w, 30, 350) || !fnOk(h, 120, 230) || !fnOk(age, 18, 100)) return b4Fail(ids, msg, 'v');
  if(!fnOk(def, 50, 2000)) return b4Fail(ids, msg, 'd');
  if(!fnOk(goal, 25, w - 0.1)) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const bmr = 10 * w + 6.25 * h - 5 * age + (m ? 5 : -161), tdee = bmr * act, intake = tdee - def, wk = def * 7 / 7700, weeks = (w - goal) / wk;
  const d = new Date(todayUTC().getTime() + Math.ceil(weeks * 7) * 864e5), we = $('cdfWarn'), ue = $('cdfWeek');
  setT('cdfBmr', fnM(bmr, 0) + ' kcal'); setT('cdfTdee', fnM(tdee, 0) + ' kcal'); setT('cdfIntake', fnM(intake, 0) + ' kcal');
  setT('cdfWeek', fnM(lb ? wk / k : wk, 2) + (lb ? ' lb' : ' kg')); setT('cdfWeeks', nwNum(weeks, 1));
  setT('cdfDate', fmtGreg(d)); setT('cdfWarn', intake < bmr ? we.dataset.low : we.dataset.ok);
}
function sqfCalc(){
  if(!$('sqf')) return;
  const ids = ['sqfFt', 'sqfM', 'sqfYd', 'sqfWasteA', 'sqfCost'], msg = $('sqfMsg');
  const f = {ft: 0.3048, m: 1, in: 0.0254, yd: 0.9144, cm: 0.01}[$('sqfUnit').value], D = [1, 2, 3].map(i => [b16z(fnV('sqfL' + i)), b16z(fnV('sqfW' + i))]);
  const ws = b16z(fnV('sqfWaste')), pr = b16z(fnV('sqfPrice')), pu = $('sqfPu').value;
  if(D.some(r => !fnOk(r[0], 0, 1e7) || !fnOk(r[1], 0, 1e7)) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e9)) return b4Fail(ids, msg, 'v');
  const m2 = D.reduce((s, r) => s + r[0] * r[1], 0) * f * f;
  if(!(m2 > 0)) return b4Fail(ids, msg, 'z');
  b4Ok(msg);
  const ft2 = m2 / 0.09290304, wf = 1 + ws / 100, ce = $('sqfCost');
  setT('sqfFt', fnM(ft2) + ' ft²'); setT('sqfM', fnM(m2) + ' m²'); setT('sqfYd', fnM(m2 / 0.83612736) + ' yd²');
  setT('sqfWasteA', fnM(ft2 * wf) + ' ft² · ' + fnM(m2 * wf) + ' m²');
  setT('sqfCost', pr > 0 ? fnM((pu === 'm2' ? m2 : ft2) * wf * pr) : ce.dataset.none);
}
[['fit', fitCalc], ['fok', fokCalc], ['rth', rthCalc], ['cdc', cdcCalc], ['nwt', nwtCalc], ['efc', efcCalc], ['bgt', bgtCalc], ['cru', cruCalc], ['cdf', cdfCalc], ['sqf', sqfCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
/* ===== Batch 17 (13 Dec 2026): personal loan, HELOC, capital gains + NIIT, fence, deck, cubic yards, cooking converter, dog age, countdown ===== */
const B17CG = {2026: {s: [49450, 545500], j: [98900, 613700], m: [49450, 306850], h: [66200, 579600]}, 2027: {s: [51050, 563200], j: [102100, 633600], m: [51050, 316800], h: [68350, 598400]}};
const B17NIIT = {s: 200000, j: 250000, m: 125000, h: 200000};
const b17pv = (pay, r, n) => r === 0 ? pay * n : pay * (1 - Math.pow(1 + r, -n)) / r;
function plnCalc(){
  if(!$('pln')) return;
  const ids = ['plnPay', 'plnInt', 'plnFeeAmt', 'plnRecv', 'plnTotal', 'plnCost', 'plnApr'], msg = $('plnMsg');
  if($('plnSched')) $('plnSched').innerHTML = '';
  const amt = fnV('plnAmt'), rate = fnV('plnRate'), n = fnV('plnTerm'), fee = b16z(fnV('plnFee')), add = $('plnFeeMode').value === 'add';
  if(!fnOk(amt, 100, 1e9) || !fnOk(rate, 0, 100) || !(Number.isInteger(n) && n >= 1 && n <= 600) || !fnOk(fee, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const fa = amt * fee / 100, P = add ? amt + fa : amt, recv = add ? amt : amt - fa, pay = fnPmt(P, rate / 1200, n), tot = pay * n;
  let lo = 0, hi = 1;
  for(let i = 0; i < 200; i++){ const mid = (lo + hi) / 2; if(b17pv(pay, mid, n) > recv) lo = mid; else hi = mid; }
  const apr = fee === 0 ? rate : (lo + hi) / 2 * 1200;
  setT('plnPay', fnM(pay)); setT('plnInt', fnM(tot - P)); setT('plnFeeAmt', fnM(fa)); setT('plnRecv', fnM(recv));
  setT('plnTotal', fnM(tot)); setT('plnCost', fnM(tot - recv)); setT('plnApr', fnP(apr, 2));

  const tb = $('plnSched'); if(!tb) return;   /* yearly schedule (17 Dec 2026), whole currency units */
  const r = rate / 1200, w = v => num(Math.round(v), 0); let bal = P, yp = 0, yi = 0, rows = '';
  for(let k = 1; k <= n; k++){
    const i = bal * r, p = pay - i; bal -= p; yp += p; yi += i;
    if(k % 12 === 0 || k === n){ rows += '<tr><td style="padding:3px 4px">' + Math.ceil(k / 12) + '</td><td>' + w(yp) + '</td><td>' + w(yi) + '</td><td>' + w(Math.abs(bal) < 0.005 ? 0 : bal) + '</td></tr>'; yp = 0; yi = 0; }
  }
  tb.innerHTML = rows;
}
function hlcCalc(){
  if(!$('hlc')) return;
  const ids = ['hlcEq', 'hlcLine', 'hlcIo', 'hlcRep', 'hlcJump', 'hlcIntDraw', 'hlcIntRep', 'hlcTotal'], msg = $('hlcMsg');
  const home = fnV('hlcHome'), mort = b16z(fnV('hlcMort')), cltv = fnV('hlcCltv'), draw = fnV('hlcDraw'), rate = fnV('hlcRate'), dy = fnV('hlcDrawYrs'), ry = fnV('hlcRepYrs');
  if(!fnOk(home, 1000, 1e10) || !fnOk(mort, 0, 1e10) || !fnOk(cltv, 1, 100) || !fnOk(draw, 0, 1e10) || !fnOk(rate, 0, 40) || !fnOk(dy, 0, 30) || !fnOk(ry, 1, 40)) return b4Fail(ids, msg, 'v');
  const line = Math.max(0, home * cltv / 100 - mort);
  if(draw > line + 0.005) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const r = rate / 1200, io = draw * r, n = Math.round(ry * 12), rep = draw > 0 ? fnPmt(draw, r, n) : 0, iD = io * 12 * dy, iR = rep * n - draw;
  setT('hlcEq', fnM(home - mort)); setT('hlcLine', fnM(line)); setT('hlcIo', fnM(io)); setT('hlcRep', fnM(rep)); setT('hlcJump', fnM(rep - io));
  setT('hlcIntDraw', fnM(iD)); setT('hlcIntRep', fnM(iR)); setT('hlcTotal', fnM(iD + iR));
}
function cgtCalc(){
  if(!$('cgt')) return;
  const ids = ['cgtGain', 'cgtSplit', 'cgtTax', 'cgtNiit', 'cgtTotal', 'cgtEff', 'cgtNet'], msg = $('cgtMsg');
  const yr = $('cgtYear').value, st = $('cgtStatus').value, lt = $('cgtTerm').value === 'long';
  const inc = fnV('cgtInc'), buy = fnV('cgtBuy'), sell = fnV('cgtSell'), cost = b16z(fnV('cgtCost')), mg = fnV('cgtMagi');
  if(!fnOk(inc, 0, 1e10) || !fnOk(buy, 0, 1e12) || !fnOk(sell, 0, 1e12) || !fnOk(cost, 0, 1e12) || (isFinite(mg) && !fnOk(mg, 0, 1e12))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const g = sell - buy - cost, se = $('cgtSplit');
  setT('cgtGain', fnM(g));
  if(g <= 0){
    const lim = st === 'm' ? 1500 : 3000, ded = Math.min(lim, -g), cf = Math.max(0, -g - lim);
    setT('cgtSplit', se.dataset.loss.replace('%s', fnM(ded)).replace('%c', fnM(cf)));
    ['cgtTax', 'cgtNiit', 'cgtTotal'].forEach(i => setT(i, fnM(0))); setT('cgtEff', '—'); setT('cgtNet', fnM(sell - cost)); return;
  }
  let tax, split;
  if(lt){
    const [t0, t15] = B17CG[yr][st], top = inc + g;
    const z0 = Math.max(0, Math.min(top, t0) - Math.min(inc, t0)), z15 = Math.max(0, Math.min(top, t15) - Math.max(inc, t0)), z20 = Math.max(0, g - z0 - z15);
    tax = 0.15 * z15 + 0.20 * z20;
    split = se.dataset.lt.replace('%a', fnM(z0)).replace('%b', fnM(z15)).replace('%c', fnM(z20));
  } else {
    const [a] = b16Tax(inc, yr, st), [b, mr] = b16Tax(inc + g, yr, st);
    tax = b - a; split = se.dataset.st.replace('%n', fnM(mr * 100, 0));
  }
  const magi = (isFinite(mg) ? mg : inc + B16US.std[yr][st]) + g, niit = 0.038 * Math.max(0, Math.min(g, magi - B17NIIT[st]));
  setT('cgtSplit', split); setT('cgtTax', fnM(tax)); setT('cgtNiit', fnM(niit)); setT('cgtTotal', fnM(tax + niit));
  setT('cgtEff', fnP((tax + niit) / g * 100, 2)); setT('cgtNet', fnM(sell - cost - tax - niit));
}
function fncCalc(){
  if(!$('fnc')) return;
  const ids = ['fncNet', 'fncSec', 'fncPosts', 'fncRails', 'fncPickets', 'fncCost'], msg = $('fncMsg');
  const ft = $('fncUnit').value === 'ft', L = fnV('fncLen'), sp = fnV('fncSpace'), gates = b16z(fnV('fncGates')), gw = b16z(fnV('fncGateW'));
  const rails = b16z(fnV('fncRailN')), pw = fnV('fncPicketW'), gap = b16z(fnV('fncGap')), pr = b16z(fnV('fncPrice'));
  if(!fnOk(L, 0.1, 1e6) || !fnOk(sp, 0.3, 100) || !(Number.isInteger(gates) && gates >= 0 && gates <= 50) || !fnOk(gw, 0, 100) || !fnOk(rails, 0, 10) || !fnOk(pw, 0.1, 100) || !fnOk(gap, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  const net = L - gates * gw;
  if(!(net > 0)) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const sec = Math.ceil(net / sp - 1e-9), posts = sec + 1 + gates, pk = Math.ceil(net * (ft ? 12 : 100) / (pw + gap) - 1e-9), u = ft ? ' ft' : ' m', ce = $('fncCost');
  setT('fncNet', fnM(net) + u); setT('fncSec', fnM(sec, 0)); setT('fncPosts', fnM(posts, 0)); setT('fncRails', fnM(sec * rails, 0)); setT('fncPickets', fnM(pk, 0));
  setT('fncCost', pr > 0 ? fnM(pr * L) : ce.dataset.none);
}
function dckCalc(){
  if(!$('dck')) return;
  const ids = ['dckArea', 'dckRows', 'dckBoards', 'dckLin', 'dckJoists', 'dckScrews', 'dckCost'], msg = $('dckMsg');
  const imp = $('dckSys').value === 'imp', k = imp ? 12 : 1000, L = fnV('dckL'), W = fnV('dckW'), bw = fnV('dckBoardW'), gap = b16z(fnV('dckGap'));
  const bl = fnV('dckBoardLen'), js = fnV('dckJoist'), ws = b16z(fnV('dckWaste')), pr = b16z(fnV('dckPrice'));
  if(!fnOk(L, 0.3, 1000) || !fnOk(W, 0.3, 1000) || !fnOk(bw, 0.5, 1000) || !fnOk(gap, 0, 100) || !fnOk(bl, 0.3, 100) || !fnOk(js, 1, 2000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rows = Math.ceil(W * k / (bw + gap) - 1e-9), per = Math.ceil(L / bl - 1e-9), boards = Math.ceil(rows * per * (1 + ws / 100) - 1e-9);
  const joists = Math.floor(L * k / js + 1e-9) + 1, A = L * W, ce = $('dckCost');
  setT('dckArea', imp ? fnM(A) + ' ft² · ' + fnM(A * 0.09290304) + ' m²' : fnM(A) + ' m² · ' + fnM(A / 0.09290304) + ' ft²');
  setT('dckRows', fnM(rows, 0)); setT('dckBoards', fnM(boards, 0)); setT('dckLin', fnM(rows * L) + (imp ? ' ft' : ' m'));
  setT('dckJoists', fnM(joists, 0)); setT('dckScrews', fnM(rows * joists * 2, 0)); setT('dckCost', pr > 0 ? fnM(boards * pr) : ce.dataset.none);
}
function cydCalc(){
  if(!$('cyd')) return;
  const ids = ['cydYd', 'cydFt', 'cydM', 'cydWasteA', 'cydCost'], msg = $('cydMsg');
  const circ = $('cydShape').value === 'circ'; b7Hide('cydL', circ); b7Hide('cydW', circ); b7Hide('cydDia', !circ);
  const f = {ft: 0.3048, m: 1, yd: 0.9144, in: 0.0254}[$('cydUnit').value], fd = {in: 0.0254, ft: 0.3048, cm: 0.01, m: 1}[$('cydDu').value];
  const L = fnV('cydL'), W = fnV('cydW'), Dm = fnV('cydDia'), D = fnV('cydD'), q = isFinite(fnV('cydQty')) ? fnV('cydQty') : 1, ws = b16z(fnV('cydWaste')), pr = b16z(fnV('cydPrice')), pu = $('cydPu').value;
  const okDim = circ ? fnOk(Dm, 0.001, 1e5) : fnOk(L, 0.001, 1e5) && fnOk(W, 0.001, 1e5);
  if(!okDim || !fnOk(D, 0.001, 1e5) || !fnOk(q, 1, 10000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = circ ? Math.PI * Math.pow(Dm * f / 2, 2) : L * f * W * f, m3 = area * D * fd * q, yd3 = m3 / 0.764554857984, wf = 1 + ws / 100, ce = $('cydCost');
  setT('cydYd', fnM(yd3) + ' yd³'); setT('cydFt', fnM(m3 / 0.028316846592) + ' ft³'); setT('cydM', fnM(m3) + ' m³');
  setT('cydWasteA', fnM(yd3 * wf) + ' yd³ · ' + fnM(m3 * wf) + ' m³'); setT('cydCost', pr > 0 ? fnM((pu === 'm3' ? m3 : yd3) * wf * pr) : ce.dataset.none);
}
const B17ML = {us: {tsp: 4.92892159375, tbsp: 14.78676478125, floz: 29.5735295625, cup: 236.5882365, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000},
               met: {tsp: 5, tbsp: 15, floz: 29.5735295625, cup: 250, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000}};
function ckcFrac(x){
  const w = Math.floor(x + 1e-9), fr = x - w, F = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  let best = F[0]; F.forEach(p => { if(Math.abs(fr - p[0]) < Math.abs(fr - best[0])) best = p; });
  const W = best[0] === 1 ? w + 1 : w; return (W > 0 ? String(W) : (best[1] ? '' : '0')) + (best[1] ? (W > 0 ? ' ' : '') + best[1] : '');
}
function ckcCalc(){
  if(!$('ckc')) return;
  const ids = ['ckcMl', 'ckcTsp', 'ckcTbsp', 'ckcFloz', 'ckcCup', 'ckcFrac', 'ckcPint', 'ckcQt', 'ckcL'], msg = $('ckcMsg');
  const M = B17ML[$('ckcSys').value], v = fnV('ckcVal'), from = $('ckcFrom').value, sf = isFinite(fnV('ckcSf')) ? fnV('ckcSf') : 1, sto = isFinite(fnV('ckcSt')) ? fnV('ckcSt') : sf;
  if(!fnOk(v, 0, 1e7)) return b4Fail(ids, msg, 'v');
  if(!fnOk(sf, 0.01, 10000) || !fnOk(sto, 0.01, 10000)) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const ml = v * M[from] * sto / sf, g = x => fnM(ml / M[x], 3).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
  setT('ckcMl', fnM(ml, 1) + ' mL'); setT('ckcTsp', g('tsp')); setT('ckcTbsp', g('tbsp')); setT('ckcFloz', g('floz')); setT('ckcCup', g('cup'));
  setT('ckcFrac', '≈ ' + ckcFrac(ml / M.cup)); setT('ckcPint', g('pint')); setT('ckcQt', g('quart')); setT('ckcL', g('l'));
}
function dgaCalc(){
  if(!$('dga')) return;
  const ids = ['dgaEpi', 'dgaAvma', 'dga7', 'dgaStage', 'dgaSenior'], msg = $('dgaMsg');
  const y = b16z(fnV('dgaYears')), mo = b16z(fnV('dgaMonths')), sz = $('dgaSize').value, age = y + mo / 12;
  if(!fnOk(y, 0, 30) || !fnOk(mo, 0, 11.99) || !fnOk(age, 0.15, 30)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const epi = 16 * Math.log(age) + 31, avma = age <= 1 ? 15 * age : age <= 2 ? 15 + 9 * (age - 1) : 24 + 5 * (age - 2), sen = {s: 7, l: 6, g: 5}[sz];
  const se = $('dgaStage'), so = $('dgaSenior');
  setT('dgaEpi', fnM(epi, 0)); setT('dgaAvma', fnM(avma, 0)); setT('dga7', fnM(age * 7, 0));
  setT('dgaStage', age < 0.5 ? se.dataset.p : age < 2 ? se.dataset.y : age < sen ? se.dataset.a : se.dataset.s);
  setT('dgaSenior', (age >= sen ? so.dataset.now : so.dataset.at).replace('%n', fnM(sen, 0)));
}
function cdnCalc(){
  if(!$('cdn')) return;
  const ids = ['cdnDays', 'cdnWeeks', 'cdnMonths', 'cdnWork', 'cdnDate', 'cdnLive'], msg = $('cdnMsg');
  const de = $('cdnTarget'); if(de && !de.value){ const t = todayUTC(); de.value = (t.getUTCFullYear() + 1) + '-01-01'; }
  const d = hDate('cdnTarget');
  if(!d) return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const t0 = todayUTC(), days = Math.round((d - t0) / 864e5), a = Math.abs(days), De = $('cdnDays');
  setT('cdnDays', days === 0 ? De.dataset.today : (days > 0 ? De.dataset.fut : De.dataset.ago).replace('%n', fnM(a, 0)));
  setT('cdnWeeks', $('cdnWeeks').dataset.wd.replace('%w', fnM(Math.floor(a / 7), 0)).replace('%d', fnM(a % 7, 0)));
  const [s, e] = days >= 0 ? [t0, d] : [d, t0];
  let m = (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + e.getUTCMonth() - s.getUTCMonth();
  const addM = k => { const x = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + k, 1, 12)); const dim = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0, 12)).getUTCDate(); x.setUTCDate(Math.min(s.getUTCDate(), dim)); return x; };
  if(addM(m) > e) m--;
  setT('cdnMonths', $('cdnMonths').dataset.md.replace('%m', fnM(m, 0)).replace('%d', fnM(Math.round((e - addM(m)) / 864e5), 0)));
  let wk = 0; for(let i = 1; i <= Math.min(a, 40000); i++){ const x = new Date(s.getTime() + i * 864e5).getUTCDay(); if(x !== 0 && x !== 6) wk++; }
  setT('cdnWork', fnM(wk, 0)); setT('cdnDate', fmtGreg(d));
  const now = new Date(), tgt = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), ms = tgt - now;
  if(ms > 0){ const S = Math.floor(ms / 1000), p = x => String(x).padStart(2, '0');
    setT('cdnLive', fnM(Math.floor(S / 86400), 0) + ' · ' + p(Math.floor(S % 86400 / 3600)) + ':' + p(Math.floor(S % 3600 / 60)) + ':' + p(S % 60)); }
  else setT('cdnLive', '—');
  if(!window.cdnTick) window.cdnTick = setInterval(() => { if($('cdn')) cdnCalc(); }, 1000);
}
function b17Phi(z){ const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
const b17FtIn = cm => { const ti = cm / 2.54; let f = Math.floor(ti / 12), i = Math.round((ti - f * 12) * 10) / 10; if(i >= 12){ f++; i -= 12; } return f + '′ ' + fnM(i, 1) + '″'; };
function hgtCalc(){
  if(!$('hgt')) return;
  const ids = ['hgtBoy', 'hgtBoyR', 'hgtBoyP', 'hgtGirl', 'hgtGirlR', 'hgtGirlP'], msg = $('hgtMsg');
  const fi = $('hgtUnit').value === 'ftin'; ['hgtMcm', 'hgtFcm'].forEach(i => b7Hide(i, fi)); ['hgtMft', 'hgtMin', 'hgtFft', 'hgtFin'].forEach(i => b7Hide(i, !fi));
  const rd = p => fi ? (b16z(fnV('hgt' + p + 'ft')) * 12 + b16z(fnV('hgt' + p + 'in'))) * 2.54 : fnV('hgt' + p + 'cm');
  const M = rd('M'), F = rd('F');
  if(!fnOk(M, 100, 230) || !fnOk(F, 100, 250)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const out = (pfx, th, L, Mu, S) => { const z = (Math.pow(th / Mu, L) - 1) / (L * S);
    setT(pfx, fnM(th, 1) + ' cm (' + b17FtIn(th) + ')');
    setT(pfx + 'R', fnM(th - 8.5, 1) + '–' + fnM(th + 8.5, 1) + ' cm (' + b17FtIn(th - 8.5) + ' – ' + b17FtIn(th + 8.5) + ')');
    setT(pfx + 'P', fnM(b17Phi(z) * 100, 0) + ' % · z ' + fnM(z, 2)); };
  out('hgtBoy', (M + 13 + F) / 2, 1.16863827, 176.8414914, 0.04036818);
  out('hgtGirl', (F - 13 + M) / 2, 1.107132561, 163.3354491, 0.039637105);
}
const B17WED = [['wedVenue', 50], ['wedPhoto', 13], ['wedAttire', 9], ['wedDecor', 11], ['wedMusic', 9], ['wedOther', 8]];
function wedCalc(){
  if(!$('wed')) return;
  const ids = ['wedPerGuest', 'wedBuffer', 'wedSpend'].concat(B17WED.map(x => x[0])), msg = $('wedMsg');
  const B = fnV('wedBudget'), G = fnV('wedGuests'), bf = fnV('wedBuf');
  if(!fnOk(B, 1, 1e9) || !fnOk(G, 1, 100000) || !fnOk(bf, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const buf = B * bf / 100, sp = B - buf;
  setT('wedPerGuest', fnM(B / G, 2)); setT('wedBuffer', fnM(buf, 2)); setT('wedSpend', fnM(sp, 2));
  B17WED.forEach(([id, pc]) => setT(id, fnM(sp * pc / 100, 2) + ' (' + pc + ' %)'));
}
[['pln', plnCalc], ['hlc', hlcCalc], ['cgt', cgtCalc], ['fnc', fncCalc], ['dck', dckCalc], ['cyd', cydCalc], ['ckc', ckcCalc], ['dga', dgaCalc], ['cdn', cdnCalc], ['hgt', hgtCalc], ['wed', wedCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
// Batch 18 (13 Dec 2026; IRS 2027 mileage rates 76.5/22.5/14 added 1 Jan 2027 per IR-2026-155 / Notice 2027-2): RMD, HSA, IRS mileage, A1C/eAG, waist-to-hip, waist-to-height, running pace, Unix timestamp, color contrast.
const B18ULT = {72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9,
  90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7,
  110: 3.5, 111: 3.4, 112: 3.3, 113: 3.1, 114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3, 120: 2.0};
const b18Div = a => B18ULT[Math.min(120, a)];
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
function rmdCalc(){
  if(!$('rmd')) return;
  const ids = ['rmdDiv', 'rmdAmt', 'rmdPct', 'rmdMonthly', 'rmdLeft', 'rmdNext'], msg = $('rmdMsg');
  const B = fnV('rmdBal'), age = fnV('rmdAge'), g = b16z(fnV('rmdGrow'));
  if(!fnOk(B, 1, 1e12) || !fnOk(age, 1, 130) || Math.floor(age) !== age || !fnOk(g, -50, 50)) return b4Fail(ids, msg, 'v');
  if(age < 73) return b4Fail(ids, msg, 'y');
  b4Ok(msg);
  const d = b18Div(age), r = B / d, left = (B - r) * (1 + g / 100);
  setT('rmdDiv', fnM(d, 1)); setT('rmdAmt', fnM(r, 2)); setT('rmdPct', fnM(r / B * 100, 2) + ' %'); setT('rmdMonthly', fnM(r / 12, 2));
  setT('rmdLeft', fnM(left, 2)); setT('rmdNext', fnM(left / b18Div(age + 1), 2));
}
const B18HSA = {s: 4400, f: 8750};
function hsaCalc(){
  if(!$('hsa')) return;
  const ids = ['hsaLimit', 'hsaRoom', 'hsaMonthly', 'hsaSave', 'hsaNote'], msg = $('hsaMsg');
  const cov = $('hsaCov').value === 'f' ? 'f' : 's', c55 = $('hsaAge').value === 'y', mo = fnV('hsaMonths'), emp = b16z(fnV('hsaEmp')), rt = b16z(fnV('hsaRate'));
  if(!fnOk(mo, 1, 12) || Math.floor(mo) !== mo || !fnOk(emp, 0, 1e6) || !fnOk(rt, 0, 60)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const lim = (B18HSA[cov] + (c55 ? 1000 : 0)) * mo / 12, room = Math.max(0, lim - emp), n = $('hsaNote');
  setT('hsaLimit', fnM(lim, 2)); setT('hsaRoom', fnM(room, 2)); setT('hsaMonthly', fnM(room / mo, 2)); setT('hsaSave', fnM(room * rt / 100, 2));
  setT('hsaNote', emp > lim ? n.dataset.ov.replace('%n', fnM(emp - lim, 2)) : n.dataset.ok);
}
const B18MLG = {'2027': [76.5, 22.5, 14], '2026b': [76, 23.5, 14], '2026a': [72.5, 20.5, 14], '2025': [70, 21, 14], '2024': [67, 21, 14], '2023': [65.5, 22, 14]};
const b18C = x => fnM(x, x % 1 ? 1 : 0);
function mlgCalc(){
  if(!$('mlg')) return;
  const ids = ['mlgBizAmt', 'mlgMedAmt', 'mlgChAmt', 'mlgTotal', 'mlgMiles', 'mlgRates'], msg = $('mlgMsg');
  const R = B18MLG[$('mlgYear').value] || B18MLG['2027'], f = $('mlgUnit').value === 'km' ? 1 / 1.609344 : 1;
  const b = b16z(fnV('mlgBiz')), m = b16z(fnV('mlgMed')), c = b16z(fnV('mlgChar'));
  if(![b, m, c].every(x => fnOk(x, 0, 1e7)) || b + m + c <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const B = b * f * R[0] / 100, M = m * f * R[1] / 100, C = c * f * R[2] / 100;
  setT('mlgBizAmt', fnM(B, 2)); setT('mlgMedAmt', fnM(M, 2)); setT('mlgChAmt', fnM(C, 2)); setT('mlgTotal', fnM(B + M + C, 2));
  setT('mlgMiles', fnM((b + m + c) * f, 1) + ' mi'); setT('mlgRates', b18C(R[0]) + ' · ' + b18C(R[1]) + ' · ' + b18C(R[2]) + ' ¢/mi');
}
function a1cCalc(){
  if(!$('a1c')) return;
  const ids = ['a1cPct', 'a1cMg', 'a1cMmol', 'a1cCat'], msg = $('a1cMsg');
  const mode = $('a1cMode').value === 'g' ? 'g' : 'a', mm = $('a1cGu').value === 'mmol', lb = document.querySelector('label[for="a1cVal"]');
  b7Hide('a1cGu', mode === 'a');
  const lk = mode === 'a' ? 'a' : (mm ? 'gm' : 'gd'); if(lb && lb.dataset[lk]) lb.textContent = lb.dataset[lk];
  const v = fnV('a1cVal'); let A, mg;
  if(mode === 'a'){ if(!fnOk(v, 4, 20)) return b4Fail(ids, msg, 'v'); A = v; mg = Math.round((28.7 * A - 46.7) * 10) / 10; }
  else { mg = mm ? v * 18 : v; if(!fnOk(mg, 50, 600)) return b4Fail(ids, msg, 'v'); A = (mg + 46.7) / 28.7; }
  b4Ok(msg);
  const c = $('a1cCat'), Ar = Math.round(A * 10) / 10;
  setT('a1cPct', fnM(Ar, 1) + ' %'); setT('a1cMg', fnM(mg, 0) + ' mg/dL'); setT('a1cMmol', fnM(mg / 18, 1) + ' mmol/L');
  setT('a1cCat', Ar < 5.7 ? c.dataset.n : Ar < 6.5 ? c.dataset.p : c.dataset.d);
}
function whrCalc(){
  if(!$('whr')) return;
  const ids = ['whrRatio', 'whrRisk', 'whrWaistR', 'whrTarget'], msg = $('whrMsg');
  const m = $('whrSex').value !== 'f', inch = $('whrUnit').value === 'in', W = fnV('whrWaist'), H = fnV('whrHip');
  const lo = inch ? 10 : 25, hi = inch ? 100 : 250;
  if(!fnOk(W, lo, hi) || !fnOk(H, lo, hi)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rr = Math.round(W / H * 100) / 100, cut = m ? 0.90 : 0.85, wc = inch ? W * 2.54 : W, e = $('whrRisk'), w = $('whrWaistR'), [a, b] = m ? [94, 102] : [80, 88];
  setT('whrRatio', b4Fix(rr, 2));
  setT('whrRisk', (rr >= cut ? e.dataset.hi : e.dataset.lo).replace('%c', b4Fix(cut, 2)));
  setT('whrWaistR', wc > b ? w.dataset.s : wc > a ? w.dataset.i : w.dataset.n);
  setT('whrTarget', fnM(cut * H, 1) + (inch ? ' in' : ' cm'));
}
function whtCalc(){
  if(!$('wht')) return;
  const ids = ['whtRatio', 'whtBand', 'whtHalf', 'whtDiff'], msg = $('whtMsg');
  const inch = $('whtUnit').value === 'in', W = fnV('whtWaist'), Hh = fnV('whtH'), u = inch ? ' in' : ' cm';
  if(!fnOk(W, inch ? 12 : 30, inch ? 100 : 250) || !fnOk(Hh, inch ? 40 : 100, inch ? 100 : 250)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rr = Math.round(W / Hh * 100) / 100, e = $('whtBand'), half = Hh / 2, d = Math.round((W - half) * 10) / 10;
  setT('whtRatio', b4Fix(rr, 2));
  setT('whtBand', rr < 0.4 ? e.dataset.lo : rr < 0.5 ? e.dataset.h : rr < 0.6 ? e.dataset.i : e.dataset.hi);
  setT('whtHalf', fnM(half, 1) + u); setT('whtDiff', (d > 0 ? '+' : '') + fnM(d, 1) + u);
}
const b18Hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = n => String(n).padStart(2, '0'); return h ? h + ':' + p(m) + ':' + p(x) : m + ':' + p(x); };
function pacCalc(){
  if(!$('pac')) return;
  const ids = ['pacKm', 'pacMi', 'pacKmh', 'pacMph', 'pac5k', 'pac10k', 'pacHalf', 'pacFull'], msg = $('pacMsg');
  const d = fnV('pacDist'), mi = $('pacU').value === 'mi', h = b16z(fnV('pacH')), m = b16z(fnV('pacM')), s = b16z(fnV('pacS'));
  const T = h * 3600 + m * 60 + s, km = mi ? d * 1.609344 : d;
  if(!fnOk(d, 0.01, 1000) || !fnOk(h, 0, 999) || !fnOk(m, 0, 59.999) || !fnOk(s, 0, 59.999) || T <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const spk = T / km;
  setT('pacKm', b18Hms(spk) + ' /km'); setT('pacMi', b18Hms(spk * 1.609344) + ' /mi');
  setT('pacKmh', fnM(km / (T / 3600), 2) + ' km/h'); setT('pacMph', fnM(km / 1.609344 / (T / 3600), 2) + ' mph');
  [['pac5k', 5], ['pac10k', 10], ['pacHalf', 21.0975], ['pacFull', 42.195]].forEach(([i, k]) => setT(i, b18Hms(spk * k)));
}
/* Pace upgrade (17 Dec 2026): finish time from a pace + even-pace splits. */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^pcx[A-Z]/.test(e.target.id || '')) pcxCalc(); }));
document.addEventListener('numera:languagechange', pcxCalc); document.addEventListener('DOMContentLoaded', pcxCalc);
const b18Fmt = (d, tz) => { try { return new Intl.DateTimeFormat(curLocale(), Object.assign({dateStyle: 'full', timeStyle: 'long'}, tz ? {timeZone: tz} : {})).format(d); } catch(e){ return tz ? d.toUTCString() : d.toString(); } };
function unxCalc(){
  if(!$('unx')) return;
  const A = ['unxUtc', 'unxLocal', 'unxIso', 'unxSec', 'unxMs'], Bk = ['unxBack', 'unxBackMs'], msg = $('unxMsg');
  const s = b18Txt('unxTs'), u = $('unxUnit').value; let err = '';
  if(/^-?\d+(\.\d+)?$/.test(s)){
    const n = Number(s), ms = u === 'ms' ? n : u === 's' ? n * 1000 : (Math.abs(n) >= 1e11 ? n : n * 1000), dt = new Date(ms);
    if(isNaN(dt.getTime())) { A.forEach(i => setT(i, '—')); err = 'v'; }
    else { setT('unxUtc', b18Fmt(dt, 'UTC')); setT('unxLocal', b18Fmt(dt)); setT('unxIso', dt.toISOString()); setT('unxSec', String(Math.floor(ms / 1000))); setT('unxMs', String(Math.round(ms))); }
  } else { A.forEach(i => setT(i, '—')); err = 'v'; }
  const dv = b18Txt('unxD'), mt = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(b18Txt('unxTime') || '00:00:00'), dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dv);
  if(dm && mt && +mt[1] < 24 && +mt[2] < 60 && +(mt[3] || 0) < 60){
    const t = Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +mt[1], +mt[2], +(mt[3] || 0));
    setT('unxBack', String(Math.floor(t / 1000))); setT('unxBackMs', String(t));
  } else { Bk.forEach(i => setT(i, '—')); err = err || 't'; }
  if(err) msg.textContent = msg.dataset[err] || ''; else b4Ok(msg);
  setT('unxNow', String(Math.floor(Date.now() / 1000)));
  if(!window.unxTick) window.unxTick = setInterval(() => { if($('unxNow')) setT('unxNow', String(Math.floor(Date.now() / 1000))); }, 1000);
}
const b18Hex = s => { let h = String(s || '').trim().replace(/^#/, ''); if(/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) : null; };
const b18Lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function ccrCalc(){
  if(!$('ccr')) return;
  const ids = ['ccrRatio', 'ccrAaN', 'ccrAaL', 'ccrAaaN', 'ccrAaaL', 'ccrUi'], msg = $('ccrMsg');
  const f = b18Hex(b18Txt('ccrFg')), b = b18Hex(b18Txt('ccrBg'));
  if(!f || !b) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const L1 = b18Lum(f), L2 = b18Lum(b), r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  setT('ccrRatio', fnM(Math.floor(r * 100 + 1e-9) / 100, 2) + ':1');
  [['ccrAaN', 4.5], ['ccrAaL', 3], ['ccrAaaN', 7], ['ccrAaaL', 4.5], ['ccrUi', 3]].forEach(([i, t]) => { const e = $(i); setT(i, r >= t ? e.dataset.p : e.dataset.f); });
  const pv = $('ccrPrev'); if(pv && pv.style){ pv.style.color = 'rgb(' + f.join(',') + ')'; pv.style.background = 'rgb(' + b.join(',') + ')'; }
}
[['rmd', rmdCalc], ['hsa', hsaCalc], ['mlg', mlgCalc], ['a1c', a1cCalc], ['whr', whrCalc], ['wht', whtCalc], ['pac', pacCalc], ['unx', unxCalc], ['ccr', ccrCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

// Batch 19 (13 Dec 2026): CAGR, APY, stock average cost, steps to distance, HEX/RGB/HSL, data storage, aspect ratio, screen PPI, board feet.
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
function cgrCalc(){
  if(!$('cgr')) return;
  const ids = ['cgrRate', 'cgrTotal', 'cgrMult', 'cgrNext'], msg = $('cgrMsg');
  const a = fnV('cgrStart'), b = fnV('cgrEnd'), n = fnV('cgrYears');
  if(!fnOk(a, 1e-9, 1e15) || !fnOk(b, 1e-9, 1e15) || !fnOk(n, 0.01, 200)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const r = Math.pow(b / a, 1 / n) - 1;
  setT('cgrRate', fnM(r * 100, 2) + ' %'); setT('cgrTotal', fnM((b / a - 1) * 100, 2) + ' %'); setT('cgrMult', fnM(b / a, 2) + '×'); setT('cgrNext', fnM(b * (1 + r), 2));
}
function apyCalc(){
  if(!$('apy')) return;
  const ids = ['apyApy', 'apyInt', 'apyBal', 'apyPer'], msg = $('apyMsg');
  const r = fnV('apyRate') / 100, c = $('apyComp').value, P = fnV('apyDep'), d = fnV('apyDays');
  if(!fnOk(r, 0, 1) || !fnOk(P, 0.01, 1e12) || !fnOk(d, 1, 36500) || Math.floor(d) !== d) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const t = d / 365, g = c === 'c' ? Math.exp(r * t) : Math.pow(1 + r / +c, +c * t), I = Math.round(P * (g - 1) * 100) / 100;
  const apy = Math.pow(1 + I / P, 365 / d) - 1;   // Regulation DD, Appendix A general formula; interest rounded to cents first
  setT('apyApy', b4Fix(apy * 100, 2) + ' %'); setT('apyInt', fnM(I, 2)); setT('apyBal', fnM(P + I, 2));
  setT('apyPer', c === 'c' ? '—' : fnM(r / +c * 100, 4) + ' %');
}
function stkCalc(){
  if(!$('stk')) return;
  const ids = ['stkShares', 'stkCost', 'stkAvg', 'stkValue', 'stkPl', 'stkPlPct'], msg = $('stkMsg');
  let sh = 0, cost = 0, bad = false;
  [1, 2, 3, 4].forEach(i => {
    const s = b19Num('stkS' + i), p = b19Num('stkP' + i);
    if(isNaN(s) && isNaN(p)) return;
    if(!fnOk(s, 1e-9, 1e12) || !fnOk(p, 0, 1e9)) { bad = true; return; }
    sh += s; cost += s * p;
  });
  const fee = b16z(fnV('stkFee'));
  if(bad || sh <= 0 || !fnOk(fee, 0, 1e9)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  cost += fee;
  const avg = cost / sh, now = b19Num('stkNow');
  setT('stkShares', fnM(sh, 4)); setT('stkCost', fnM(cost, 2)); setT('stkAvg', fnM(avg, 4));
  if(fnOk(now, 0, 1e9)) { const v = sh * now; setT('stkValue', fnM(v, 2)); setT('stkPl', (v - cost > 0 ? '+' : '') + fnM(v - cost, 2)); setT('stkPlPct', (v - cost > 0 ? '+' : '') + fnM((v - cost) / cost * 100, 2) + ' %'); }
  else ['stkValue', 'stkPl', 'stkPlPct'].forEach(i => setT(i, '—'));
}
function stpCalc(){
  if(!$('stp')) return;
  const ids = ['stpKm', 'stpMi', 'stpPerKm', 'stpPerMi'], msg = $('stpMsg');
  const n = fnV('stpSteps'), s = fnV('stpStride'), u = $('stpSu').value;
  const m = u === 'in' ? s * 0.0254 : s / 100;
  if(!fnOk(n, 1, 1e8) || !fnOk(m, 0.2, 2.5)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const km = n * m / 1000;
  setT('stpKm', fnM(km, 2) + ' km'); setT('stpMi', fnM(km / 1.609344, 2) + ' mi');
  setT('stpPerKm', fnM(Math.round(1000 / m), 0)); setT('stpPerMi', fnM(Math.round(1609.344 / m), 0));
}
const b19Hsl = (r, g, b) => {   // CSS Color 4 sample algorithm
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
  if(d !== 0){ s = (l === 0 || l === 1) ? 0 : (mx - l) / Math.min(l, 1 - l);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
};
const b19Rgb = (h, s, l) => {   // CSS Color 4 hslToRgb
  s /= 100; l /= 100; h = ((h % 360) + 360) % 360;
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
};
const b19Parse = str => {
  const s = String(str || '').trim().toLowerCase();
  const h = b18Hex(s); if(h && /^#?[0-9a-f]{3}([0-9a-f]{3})?$/.test(s)) return h;
  let m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
  if(m){ const c = [+m[1], +m[2], +m[3]]; return c.every(v => v <= 255) ? c : null; }
  m = /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%\s*\)$/.exec(s);
  if(m && +m[2] <= 100 && +m[3] <= 100) return b19Rgb(+m[1], +m[2], +m[3]);
  return null;
};
function hxcCalc(){
  if(!$('hxc')) return;
  const ids = ['hxcHexO', 'hxcRgb', 'hxcHsl', 'hxcLum'], msg = $('hxcMsg');
  const c = b19Parse(b18Txt('hxcIn'));
  if(!c) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const hex = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(), [h, s, l] = b19Hsl(...c);
  setT('hxcHexO', hex); setT('hxcRgb', 'rgb(' + c.join(', ') + ')'); setT('hxcHsl', 'hsl(' + Math.round(h) % 360 + ', ' + Math.round(s) + '%, ' + Math.round(l) + '%)');
  setT('hxcLum', fnM(b18Lum(c), 4));
  const sw = $('hxcSwatch'); if(sw && sw.style) sw.style.background = hex;
}
const B19DS = {B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, PB: 1e15, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776, PiB: 1125899906842624, bit: 0.125};
const b19Sig = x => { if(x === 0) return '0'; const a = Math.abs(x); if(a >= 1e15 || a < 1e-6){ const p = x.toExponential(4).split('e'), sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return '\u2066' + fnM(+p[0], 4) + ' × 10' + sup + '\u2069'; } return fnM(x, Math.max(0, Math.min(10, 5 - Math.floor(Math.log10(a))))); };
function dscCalc(){
  if(!$('dsc')) return;
  const outs = {dscBit: 'bit', dscB: 'B', dscKB: 'kB', dscMB: 'MB', dscGB: 'GB', dscTB: 'TB', dscKiB: 'KiB', dscMiB: 'MiB', dscGiB: 'GiB', dscTiB: 'TiB'}, ids = Object.keys(outs), msg = $('dscMsg');
  const v = fnV('dscVal'), f = $('dscFrom').value;
  if(!fnOk(v, 0, 1e21) || !B19DS[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const bytes = v * B19DS[f];
  ids.forEach(i => setT(i, b19Sig(bytes / B19DS[outs[i]]) + ' ' + outs[i]));
}
const b19Gcd = (a, b) => { while(b) [a, b] = [b, a % b]; return a; };
function asrCalc(){
  if(!$('asr')) return;
  const ids = ['asrRatio', 'asrDec', 'asrNewH', 'asrNewW'], msg = $('asrMsg');
  const w = fnV('asrW'), h = fnV('asrH');
  if(!fnOk(w, 1, 1e6) || !fnOk(h, 1, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  if(Number.isInteger(w) && Number.isInteger(h)) { const g = b19Gcd(w, h); setT('asrRatio', (w / g) + ':' + (h / g)); } else setT('asrRatio', '—');
  setT('asrDec', fnM(w / h, 3) + ':1');
  const nw = b19Num('asrNW'), nh = b19Num('asrNH');
  setT('asrNewH', fnOk(nw, 1e-6, 1e7) ? fnM(nw * h / w, 2) : '—');
  setT('asrNewW', fnOk(nh, 1e-6, 1e7) ? fnM(nh * w / h, 2) : '—');
}
function ppiCalc(){
  if(!$('ppi')) return;
  const ids = ['ppiPpi', 'ppiDiagPx', 'ppiDot', 'ppiSize', 'ppiCm'], msg = $('ppiMsg');
  const w = fnV('ppiW'), h = fnV('ppiH'), d = fnV('ppiD');
  if(!fnOk(w, 1, 1e5) || !fnOk(h, 1, 1e5) || !fnOk(d, 0.1, 1000)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const dp = Math.hypot(w, h), ppi = dp / d;
  setT('ppiPpi', fnM(ppi, 2)); setT('ppiDiagPx', fnM(dp, 2)); setT('ppiDot', fnM(25.4 / ppi, 4) + ' mm');
  setT('ppiSize', fnM(w / ppi, 2) + ' × ' + fnM(h / ppi, 2) + ' in'); setT('ppiCm', fnM(d * 2.54, 2) + ' cm');
}
function bftCalc(){
  if(!$('bft')) return;
  const ids = ['bftEach', 'bftTotal', 'bftCost', 'bftM3'], msg = $('bftMsg');
  const t = fnV('bftT'), w = fnV('bftW'), l = fnV('bftL'), q = fnV('bftQty'), soft = $('bftRule').value === 'y';
  if(!fnOk(t, 0.01, 100) || !fnOk(w, 0.01, 200) || !fnOk(l, 0.01, 200) || !fnOk(q, 1, 1e6) || Math.floor(q) !== q) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const each = (soft ? Math.max(1, t) : t) * w * l / 12, tot = each * q, pr = b19Num('bftPrice');
  setT('bftEach', fnM(each, 3)); setT('bftTotal', fnM(tot, 3)); setT('bftM3', fnM(tot * 144 * 1.6387064e-5, 4) + ' m³');
  setT('bftCost', fnOk(pr, 0, 1e6) ? fnM(tot * pr, 2) : '—');
}
[['cgr', cgrCalc], ['apy', apyCalc], ['stk', stkCalc], ['stp', stpCalc], ['hxc', hxcCalc], ['dsc', dscCalc], ['asr', asrCalc], ['ppi', ppiCalc], ['bft', bftCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});


// ===== Batch 20 (13 Dec 2026): closing costs, Social Security, carbs, pressure, torque, trig, birthday, bandwidth =====
const b20Z = id => { const v = b19Num(id); return isNaN(v) ? 0 : v; };
function ccsCalc(){
  if(!$('ccs')) return;
  const ids = ['ccsLoan', 'ccsLender', 'ccsThird', 'ccsTotal', 'ccsPct', 'ccsNet', 'ccsCash'], msg = $('ccsMsg');
  const P = fnV('ccsPrice'), dp = fnV('ccsDown'), o = b20Z('ccsOrig'), pt = b20Z('ccsPts');
  const f = ['ccsAppr', 'ccsTitle', 'ccsTax', 'ccsOther', 'ccsPre', 'ccsCred'].map(b20Z);
  if(!fnOk(P, 1, 1e10) || !fnOk(dp, 0, 100) || !fnOk(o, 0, 10) || !fnOk(pt, 0, 10) || f.some(x => !fnOk(x, 0, 1e9))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const down = P * dp / 100, loan = P - down, lender = loan * (o + pt) / 100, third = f[0] + f[1] + f[2] + f[3];
  const total = lender + third + f[4], net = Math.max(0, total - f[5]);
  setT('ccsLoan', fnM(loan, 2)); setT('ccsLender', fnM(lender, 2)); setT('ccsThird', fnM(third, 2)); setT('ccsTotal', fnM(total, 2));
  setT('ccsPct', fnM(total / P * 100, 2) + ' %'); setT('ccsNet', fnM(net, 2)); setT('ccsCash', fnM(down + net, 2));
}
const B20BP = {2024: [1174, 7078], 2025: [1226, 7391], 2026: [1286, 7749], 2027: [1340, 8077]};
const b20Fra = b => b <= 1954 ? 792 : b >= 1960 ? 804 : 792 + 2 * (b - 1954);
function b20Pia(A, yr){ const [b1, b2] = B20BP[yr]; const x = 0.9 * Math.min(A, b1) + 0.32 * Math.max(0, Math.min(A, b2) - b1) + 0.15 * Math.max(0, A - b2); return Math.floor(x * 10 + 1e-7) / 10; }
function b20SsFactor(birth, claim){
  const d = claim - b20Fra(birth);
  if(d < 0){ const e = -d; return 1 - (Math.min(e, 36) * 5 / 900 + Math.max(0, e - 36) * 5 / 1200); }
  return 1 + d * 2 / 300;
}
function ssbCalc(){
  if(!$('ssb')) return;
  const ids = ['ssbPia', 'ssbFra', 'ssbBen', 'ssbPct', 'ssbYear', 'ssbSpouse'], msg = $('ssbMsg');
  const A = fnV('ssbAime'), yr = $('ssbBp').value, b = fnV('ssbBirth'), y = fnV('ssbAgeY'), m = b20Z('ssbAgeM');
  if(!fnOk(A, 0, 1e6) || !B20BP[yr] || !fnOk(b, 1943, 2010) || !Number.isInteger(b) || !fnOk(y, 62, 70) || !Number.isInteger(y) || !fnOk(m, 0, 11) || !Number.isInteger(m) || y * 12 + m > 840) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const pia = b20Pia(A, yr), fra = b20Fra(b), fac = b20SsFactor(b, y * 12 + m), ben = pia * fac;
  const m2 = x => b4Fix(x, 2);
  setT('ssbPia', m2(pia)); setT('ssbFra', ($('ssbFra').dataset.f || '%y / %m').replace('%y', Math.floor(fra / 12)).replace('%m', fra % 12));
  setT('ssbBen', m2(ben)); setT('ssbPct', fnM(fac * 100, 2) + ' %'); setT('ssbYear', m2(ben * 12)); setT('ssbSpouse', m2(pia / 2));
}
function crbCalc(){
  if(!$('crb')) return;
  const ids = ['crbG', 'crbKcal', 'crbRange', 'crbMeal', 'crbDv', 'crbRda'], msg = $('crbMsg');
  const c = fnV('crbCal'), p = fnV('crbPct'), n = fnV('crbMeals');
  if(!fnOk(c, 500, 10000) || !fnOk(p, 1, 100) || !fnOk(n, 1, 10) || !Number.isInteger(n)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const kc = c * p / 100, g = kc / 4;
  setT('crbG', fnM(g, 1)); setT('crbKcal', fnM(kc, 0)); setT('crbRange', fnM(c * 0.45 / 4, 0) + '–' + fnM(c * 0.65 / 4, 0));
  setT('crbMeal', fnM(g / n, 1)); setT('crbDv', fnM(g / 275 * 100, 1) + ' %');
  const rd = $('crbRda').dataset; setT('crbRda', g >= 130 ? rd.yes : rd.no);
}
function b20Conv(pfx, F, outs, lo){
  if(!$(pfx)) return;
  const ids = Object.keys(outs), msg = $(pfx + 'Msg');
  const v = fnV(pfx + 'Val'), f = $(pfx + 'From').value;
  if(!fnOk(v, lo, 1e18) || !F[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const base = v * F[f];
  ids.forEach(i => setT(i, b19Sig(base / F[outs[i][0]]) + ' ' + outs[i][1]));
  return base;
}
const B20PR = {Pa: 1, kPa: 1e3, MPa: 1e6, bar: 1e5, mbar: 100, psi: 6894.757293168361, atm: 101325, mmHg: 133.322387415, inHg: 3386.388640341, torr: 101325 / 760, kgfcm2: 98066.5};
function prsCalc(){
  b20Conv('prs', B20PR, {prsPa: ['Pa', 'Pa'], prsKpa: ['kPa', 'kPa'], prsMpa: ['MPa', 'MPa'], prsBar: ['bar', 'bar'], prsMbar: ['mbar', 'mbar'], prsPsi: ['psi', 'psi'],
    prsAtm: ['atm', 'atm'], prsMmhg: ['mmHg', 'mmHg'], prsInhg: ['inHg', 'inHg'], prsTorr: ['torr', 'Torr'], prsKgf: ['kgfcm2', 'kgf/cm²']}, 0);
}
const B20TQ = {Nm: 1, kNm: 1000, Ncm: 0.01, lbfft: 1.3558179483314004, lbfin: 0.1129848290276167, ozfin: 0.007061551814, kgfm: 9.80665, kgfcm: 0.0980665};
function trqCalc(){
  b20Conv('trq', B20TQ, {trqNm: ['Nm', 'N·m'], trqKnm: ['kNm', 'kN·m'], trqNcm: ['Ncm', 'N·cm'], trqLbfft: ['lbfft', 'lbf·ft'], trqLbfin: ['lbfin', 'lbf·in'],
    trqOzfin: ['ozfin', 'ozf·in'], trqKgfm: ['kgfm', 'kgf·m'], trqKgfcm: ['kgfcm', 'kgf·cm']}, 0);
}
/* Torque upgrade (17 Dec 2026): torque from force x lever (x sin angle); torque wrench setting with an in-line extension. */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const id = (e.target && e.target.id) || ''; if(/^trx[A-Z]/.test(id)) trxCalc(); else if(/^trw[A-Z]/.test(id)) trwCalc(); }));
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { trxCalc(); trwCalc(); }));
const B20BW = {bps: 1, kbps: 1e3, Mbps: 1e6, Gbps: 1e9, Tbps: 1e12, Bps: 8, kBps: 8e3, MBps: 8e6, GBps: 8e9, KiBps: 8192, MiBps: 8388608, GiBps: 8589934592};
function bwcCalc(){
  const base = b20Conv('bwc', B20BW, {bwcBps: ['bps', 'bit/s'], bwcKbps: ['kbps', 'kbit/s'], bwcMbps: ['Mbps', 'Mbit/s'], bwcGbps: ['Gbps', 'Gbit/s'], bwcByte: ['Bps', 'B/s'],
    bwcKB: ['kBps', 'kB/s'], bwcMB: ['MBps', 'MB/s'], bwcGB: ['GBps', 'GB/s'], bwcKiB: ['KiBps', 'KiB/s'], bwcMiB: ['MiBps', 'MiB/s']}, 0);
  const vol = ['bwcHour', 'bwcDay', 'bwcMonth'];
  if(base === undefined){ vol.forEach(i => setT(i, '—')); return; }
  const Bps = base / 8;
  setT('bwcHour', b19Sig(Bps * 3600 / 1e9) + ' GB'); setT('bwcDay', b19Sig(Bps * 86400 / 1e9) + ' GB'); setT('bwcMonth', b19Sig(Bps * 2592000 / 1e12) + ' TB');
}
const B20AU = {deg: Math.PI / 180, rad: 1, grad: Math.PI / 200};
const b20T = x => Math.abs(x) < 1e-12 ? 0 : x;
function trgCalc(){
  if(!$('trg')) return;
  const ids = ['trgSin', 'trgCos', 'trgTan', 'trgCsc', 'trgSec', 'trgCot', 'trgRad', 'trgDeg'], inv = ['trgAsin', 'trgAcos', 'trgAtan'], msg = $('trgMsg');
  const a = fnV('trgAng'), u = $('trgUnit').value;
  if(!fnOk(a, -1e9, 1e9) || !B20AU[u]){ b4Fail(ids.concat(inv), msg, 'v'); return; }
  b4Ok(msg);
  let r = a * B20AU[u];
  if(u === 'deg' && Number.isInteger(a)){ const k = ((a % 360) + 360) % 360; r = k * Math.PI / 180; }
  const s = b20T(Math.sin(r)), c = b20T(Math.cos(r)), f6 = x => fnM(x === 0 ? 0 : x, 6), und = id => setT(id, $(id).dataset.u || '∞');
  setT('trgSin', f6(s)); setT('trgCos', f6(c));
  c === 0 ? und('trgTan') : setT('trgTan', f6(s / c)); s === 0 ? und('trgCsc') : setT('trgCsc', f6(1 / s));
  c === 0 ? und('trgSec') : setT('trgSec', f6(1 / c)); s === 0 ? und('trgCot') : setT('trgCot', f6(c / s));
  const rr = a * B20AU[u]; setT('trgRad', fnM(rr, 6) + ' rad'); setT('trgDeg', fnM(rr * 180 / Math.PI, 6) + '°');
  const x = b19Num('trgX'), sh = t => fnM(t * 180 / Math.PI, 4) + '° = ' + fnM(t, 6) + ' rad';
  if(!isFinite(x)){ inv.forEach(i => setT(i, '—')); return; }
  setT('trgAsin', Math.abs(x) <= 1 ? sh(Math.asin(x)) : '—'); setT('trgAcos', Math.abs(x) <= 1 ? sh(Math.acos(x)) : '—'); setT('trgAtan', sh(Math.atan(x)));
}
const b20Leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const b20Bday = (y, m, d) => new Date(Date.UTC(y, m, (m === 1 && d === 29 && !b20Leap(y)) ? 28 : d, 12));
function b20Wd(date){ const l = pageLangCode(); try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l, {timeZone: 'UTC', weekday: 'long'}).format(date); } catch(_) { return ''; } }
function bthCalc(){
  if(!$('bth')) return;
  const ids = ['bthAge', 'bthWd', 'bthNext', 'bthDays', 'bthTurn', 'bthLived'], msg = $('bthMsg');
  hFillToday('bthOn');
  const b = hDate('bthDob'), on = hDate('bthOn');
  if(!b || !on) return b4Fail(ids, msg, 'd');
  if(b > on || b.getUTCFullYear() < 1900 || on.getUTCFullYear() - b.getUTCFullYear() > 150) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const by = b.getUTCFullYear(), bm = b.getUTCMonth(), bd = b.getUTCDate(), oy = on.getUTCFullYear(), om = on.getUTCMonth(), od = on.getUTCDate();
  let y = oy - by, m = om - bm, d = od - bd;
  if(d < 0){ m--; d += new Date(Date.UTC(oy, om, 0)).getUTCDate(); }
  if(m < 0){ y--; m += 12; }
  setT('bthAge', ($('bthAge').dataset.f || '%y / %m / %d').replace('%y', y).replace('%m', m).replace('%d', d));
  setT('bthWd', b20Wd(b));
  let nx = b20Bday(oy, bm, bd); if(nx < on) nx = b20Bday(oy + 1, bm, bd);
  const left = Math.round((nx - on) / hDay), td = $('bthDays').dataset;
  setT('bthNext', fmtGreg(nx)); setT('bthDays', left === 0 ? (td.t || '0') : nwNum(left, 0)); setT('bthTurn', nwNum(nx.getUTCFullYear() - by, 0));
  setT('bthLived', nwNum(Math.round((on - b) / hDay), 0));
}
[['ccs', ccsCalc], ['ssb', ssbCalc], ['crb', crbCalc], ['prs', prsCalc], ['trq', trqCalc], ['trg', trgCalc], ['bth', bthCalc], ['bwc', bwcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 21 (13 Dec 2026): energy, fuel economy, wind chill, auto lease, rent affordability, fractions ===== */
const B21EN = {J: 1, kJ: 1e3, MJ: 1e6, Wh: 3600, kWh: 3.6e6, cal: 4.184, kcal: 4184, Btu: 1055.05585262, ftlbf: 1.3558179483314004, eV: 1.602176634e-19, therm: 1.054804e8};
function encCalc(){
  b20Conv('enc', B21EN, {encJ: ['J', 'J'], encKj: ['kJ', 'kJ'], encMj: ['MJ', 'MJ'], encWh: ['Wh', 'Wh'], encKwh: ['kWh', 'kWh'], encCal: ['cal', 'cal'], encKcal: ['kcal', 'kcal'],
    encBtu: ['Btu', 'Btu'], encFtlbf: ['ftlbf', 'ft·lbf'], encEv: ['eV', 'eV'], encTherm: ['therm', 'thm']}, 0);
}
const B21KUS = 1.609344 / 3.785411784, B21KUK = 1.609344 / 4.54609;
function fecCalc(){
  if(!$('fec')) return;
  const ids = ['fecMpgUs', 'fecMpgUk', 'fecL100', 'fecKml', 'fecGal'], msg = $('fecMsg');
  const v = fnV('fecVal'), f = $('fecFrom').value;
  const kml = f === 'mpgus' ? v * B21KUS : f === 'mpguk' ? v * B21KUK : f === 'l100' ? 100 / v : f === 'kml' ? v : NaN;
  if(!fnOk(v, 1e-9, 1e6) || !isFinite(kml) || kml <= 0) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const us = kml / B21KUS;
  setT('fecMpgUs', fnM(us, 2) + ' mpg'); setT('fecMpgUk', fnM(kml / B21KUK, 2) + ' mpg'); setT('fecL100', fnM(100 / kml, 2) + ' L/100 km');
  setT('fecKml', fnM(kml, 2) + ' km/L'); setT('fecGal', fnM(100 / us, 2) + ' gal/100 mi');
}
const B21WV = {kmh: 1 / 1.609344, mph: 1, ms: 1 / 0.44704, kn: 1.852 / 1.609344};
function wchCalc(){
  if(!$('wch')) return;
  const ids = ['wchWc', 'wchWc2', 'wchDiff', 'wchWind'], msg = $('wchMsg');
  const tu = $('wchTu').value, vu = $('wchVu').value, t = fnV('wchT'), v = fnV('wchV');
  if(!fnOk(t, -100, 200) || !fnOk(v, 0, 1000) || !B21WV[vu] || (tu !== 'c' && tu !== 'f')) return b4Fail(ids, msg, 'v');
  const T = tu === 'c' ? t * 9 / 5 + 32 : t, V = v * B21WV[vu];
  if(T > 50 + 1e-9 || V <= 3) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const p = Math.pow(V, 0.16), W = 35.74 + 0.6215 * T - 35.75 * p + 0.4275 * T * p, Wc = (W - 32) * 5 / 9;
  const main = tu === 'c' ? Wc : W, other = tu === 'c' ? W : Wc, u1 = tu === 'c' ? ' °C' : ' °F', u2 = tu === 'c' ? ' °F' : ' °C';
  setT('wchWc', fnM(main, 1) + u1); setT('wchWc2', fnM(other, 1) + u2); setT('wchDiff', fnM(t - main, 1) + u1);
  setT('wchWind', fnM(V, 1) + ' mph / ' + fnM(V * 1.609344, 1) + ' km/h');
}
function lseCalc(){
  if(!$('lse')) return;
  const ids = ['lseAdj', 'lseResV', 'lseDep', 'lseRent', 'lseBase', 'lsePay', 'lseTotal', 'lseApr'], msg = $('lseMsg');
  const pr = fnV('lsePrice'), fe = b20Z('lseFees'), dn = b20Z('lseDown'), ms = fnV('lseMsrp'), rs = fnV('lseRes'), n = fnV('lseTerm'), mf = b20Z('lseMf'), tx = b20Z('lseTax');
  if(!fnOk(pr, 1, 1e9) || !fnOk(fe, 0, 1e9) || !fnOk(dn, 0, 1e9) || !fnOk(ms, 1, 1e9) || !fnOk(rs, 0, 100) || !fnOk(n, 1, 120) || !Number.isInteger(n) || !(mf >= 0 && mf < 0.1) || !fnOk(tx, 0, 100)) return b4Fail(ids, msg, 'v');
  const adj = pr + fe - dn, res = ms * rs / 100;
  if(adj <= 0 || res >= adj) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const dep = (adj - res) / n, rent = (adj + res) * mf, base = dep + rent, pay = base * (1 + tx / 100);
  setT('lseAdj', fnM(adj, 2)); setT('lseResV', fnM(res, 2)); setT('lseDep', fnM(dep, 2)); setT('lseRent', fnM(rent, 2)); setT('lseBase', fnM(base, 2));
  setT('lsePay', fnM(pay, 2)); setT('lseTotal', fnM(pay * n + dn, 2)); setT('lseApr', '≈ ' + fnM(mf * 2400, 2) + ' %');
}
function rnaCalc(){
  if(!$('rna')) return;
  const ids = ['rnaMonthly', 'rnaMax', 'rnaRent', 'rnaYear', 'rnaSevere', 'rnaLeft'], msg = $('rnaMsg');
  const inc = fnV('rnaInc'), per = $('rnaPer').value, pct = fnV('rnaPct'), ut = b20Z('rnaUtil'), dt = b20Z('rnaDebt');
  if(!fnOk(inc, 1, 1e10) || (per !== 'y' && per !== 'm') || !fnOk(pct, 1, 100) || !fnOk(ut, 0, 1e9) || !fnOk(dt, 0, 1e9)) return b4Fail(ids, msg, 'v');
  const m = per === 'y' ? inc / 12 : inc, mx = m * pct / 100, rent = mx - ut;
  if(rent <= 0) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  setT('rnaMonthly', fnM(m, 2)); setT('rnaMax', fnM(mx, 2)); setT('rnaRent', fnM(rent, 2)); setT('rnaYear', fnM(rent * 12, 2));
  setT('rnaSevere', fnM(m * 0.5, 2)); setT('rnaLeft', fnM(m - mx - dt, 2));
}
const b21Gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a || 1; };
function b21Fr(s){
  s = String(s || '').trim().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, ' ');
  let m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if(m){ const w = +m[2], a = +m[3], b = +m[4]; if(b === 0) return 'z'; return b21Norm((m[1] ? -1 : 1) * (w * b + a), b); }
  m = s.match(/^(-?\d+)\/(-?\d+)$/);
  if(m){ const a = +m[1], b = +m[2]; if(b === 0) return 'z'; return b21Norm(a, b); }
  m = s.match(/^-?\d+$/);
  if(m) return b21Norm(+s, 1);
  return null;
}
function b21Norm(n, d){ if(d < 0){ n = -n; d = -d; } if(!(Math.abs(n) < 1e12 && d < 1e12)) return null; const g = b21Gcd(n, d); return [n / g, d / g]; }
const b21S = f => f[1] === 1 ? String(f[0]).replace(/^-/, '−') : (String(f[0]) + '/' + f[1]).replace(/^-/, '−');
function b21Mix(f){
  const [n, d] = f; if(d === 1 || Math.abs(n) < d) return b21S(f);
  const w = Math.trunc(n / d), r = Math.abs(n % d); return (String(w) + (r ? ' ' + r + '/' + d : '')).replace(/^-/, '−');
}
function frcCalc(){
  if(!$('frc')) return;
  const ids = ['frcRes', 'frcMix', 'frcDec', 'frcStep'], msg = $('frcMsg');
  const A = b21Fr($('frcA').value), B = b21Fr($('frcB').value), op = $('frcOp').value;
  if(A === 'z' || B === 'z') return b4Fail(ids, msg, 'z');
  if(!A || !B || ['add', 'sub', 'mul', 'div'].indexOf(op) < 0) return b4Fail(ids, msg, 'v');
  if(op === 'div' && B[0] === 0) return b4Fail(ids, msg, 'z');
  const [a, b] = A, [c, d] = B, sym = {add: '+', sub: '−', mul: '×', div: '÷'}[op];
  let n, q, step = b21S(A) + ' ' + sym + ' ' + b21S(B) + ' = ';
  if(op === 'add' || op === 'sub'){
    const L = b / b21Gcd(b, d) * d, x = a * (L / b), y = c * (L / d);
    n = op === 'add' ? x + y : x - y; q = L;
    step += (x + '/' + L + ' ' + sym + ' ' + y + '/' + L).replace(/(^|\s)-/g, '$1−') + ' = ' + (n + '/' + L).replace(/^-/, '−');
  } else if(op === 'mul'){ n = a * c; q = b * d; step += (n + '/' + q).replace(/^-/, '−'); }
  else { n = a * d; q = b * c; if(q < 0){ n = -n; q = -q; } step += b21S(A) + ' × ' + b21S([d * Math.sign(c), Math.abs(c)]) + ' = ' + (n + '/' + q).replace(/^-/, '−'); }
  const R = b21Norm(n, q);
  if(!R) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  if(R[0] !== n || R[1] !== q) step += ' = ' + b21S(R);
  setT('frcRes', b21S(R)); setT('frcMix', b21Mix(R)); setT('frcDec', fnM(R[0] / R[1], 6)); setT('frcStep', step);
}
/* Fraction upgrade (17 Dec 2026): decimal / fraction / mixed / percent converter, repeating decimals 0.(3) = 1/3. */
function frxParse(s){
  s = String(s || '').trim().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, ' ').replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/\u066b/g, '.');
  let pct = false; if(/%$/.test(s)){ pct = true; s = s.replace(/\s*%$/, ''); }
  let n, d, m;
  if((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))){ d = +m[4]; n = (m[1] ? -1 : 1) * (+m[2] * d + +m[3]); }
  else if((m = s.match(/^(-?\d+)\/(-?\d+)$/))){ n = +m[1]; d = +m[2]; if(d < 0){ n = -n; d = -d; } }
  else if((m = s.match(/^-?\d+$/))){ n = +s; d = 1; }
  else if((m = s.replace(',', '.').match(/^(-?)(\d*)\.(\d*)(?:\((\d+)\))?$/)) && (m[2] || m[3] || m[4])){
    const I = m[2] || '0', A = m[3] || '', B = m[4] || '';
    if((I + A + B).length > 15) return null;
    if(B){ n = Number(I + A + B) - Number(I + A); d = Math.pow(10, A.length) * (Math.pow(10, B.length) - 1); }
    else { n = Number(I + A); d = Math.pow(10, A.length); }
    if(m[1]) n = -n;
  } else return null;
  if(d === 0) return 'z';
  if(pct) d *= 100;
  if(!(Math.abs(n) < 1e15 && d < 1e15)) return null;
  return {n: n, d: d, src: s + (pct ? '%' : '')};
}
function frxRep(n, d, sep){   /* exact decimal of n/d with the repeating block in brackets (up to 60 digits) */
  const neg = n < 0; n = Math.abs(n);
  let ip = Math.floor(n / d), r = n % d, out = '', seen = new Map();
  while(r && !seen.has(r) && out.length < 60){ seen.set(r, out.length); r *= 10; out += Math.floor(r / d); r %= d; }
  let frac = out;
  if(r && seen.has(r)){ const k = seen.get(r); frac = out.slice(0, k) + '(' + out.slice(k) + ')'; }
  else if(r) frac = out + '…';
  return (neg && (ip || frac.replace(/[^1-9]/g, '')) ? '−' : '') + ip + (frac ? sep + frac : '');
}
function frxCalc(){
  if(!$('frx')) return;
  const ids = ['frxFrac', 'frxMix', 'frxDec', 'frxPct', 'frxStep'], msg = $('frxMsg');
  const P = frxParse($('frxIn').value);
  if(!P || P === 'z') return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const g = b21Gcd(P.n, P.d), R = [P.n / g, P.d / g], sep = fnM(1.5, 1).replace(/[0-9\s]/g, '') || '.';
  const raw = (P.n + '/' + P.d).replace(/^-/, '−'), src = P.src.replace(/^-/, '−');
  let step = src === raw ? raw : src + ' = ' + raw;
  if(g > 1) step += ' = ' + b21S(R) + ' (÷' + g + ')';
  setT('frxFrac', b21S(R)); setT('frxMix', b21Mix(R)); setT('frxDec', frxRep(R[0], R[1], sep)); setT('frxPct', frxRep(R[0] * 100, R[1], sep) + ' %'); setT('frxStep', step);
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && e.target.id === 'frxIn') frxCalc(); }));
document.addEventListener('numera:languagechange', frxCalc); document.addEventListener('DOMContentLoaded', frxCalc);
[['enc', encCalc], ['fec', fecCalc], ['wch', wchCalc], ['lse', lseCalc], ['rna', rnaCalc], ['frc', frcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 22 (14 Dec 2026): business days, cat age, mortgage points, EV charging cost, blood pressure, roof pitch ===== */
const b22M = x => !isFinite(x) ? '—' : b4Fix(x, 2).replace(/[\u200e\u200f]/g, '').replace(/^[-\u2212]/, '−');
const B22WE = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0], none: []};
function b22Hol(s){
  const out = new Set(), parts = String(s || '').split(/[\s,;،]+/).filter(Boolean);
  for(const p of parts){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p)) return null;
    const d = new Date(p + 'T12:00:00Z');
    if(isNaN(d) || hIso(d) !== p) return null;
    out.add(p);
  }
  return out;
}
function bdcCalc(){
  if(!$('bdc')) return;
  const ids = ['bdcBiz', 'bdcCal', 'bdcWkd', 'bdcHolN', 'bdcWeeks', 'bdcPlus'], msg = $('bdcMsg');
  const a = hDate('bdcStart'), b = hDate('bdcEnd'), we = B22WE[$('bdcWe').value], inc = $('bdcInc').value === 'y';
  if(!a || !b || !we) return b4Fail(ids, msg, 'd');
  const span = Math.round((b - a) / hDay);
  if(span < 0 || span > 36525) return b4Fail(ids, msg, 'r');
  const hol = b22Hol($('bdcHol').value);
  if(!hol) return b4Fail(ids, msg, 'h');
  b4Ok(msg);
  const cal = inc ? span + 1 : span; let wkd = 0, hn = 0;
  for(let i = 0; i < cal; i++){
    const d = hAdd(a, i);
    if(we.includes(d.getUTCDay())) wkd++; else if(hol.has(hIso(d))) hn++;
  }
  const biz = cal - wkd - hn;
  setT('bdcBiz', nwNum(biz, 0)); setT('bdcCal', nwNum(cal, 0)); setT('bdcWkd', nwNum(wkd, 0)); setT('bdcHolN', nwNum(hn, 0)); setT('bdcWeeks', fnM(biz / 5, 1));
  const n = fnV('bdcAdd');
  if(!(Number.isInteger(n) && n >= 0 && n <= 20000)){ setT('bdcPlus', '—'); return; }
  let d = a, k = 0;
  while(k < n){ d = hAdd(d, 1); if(!we.includes(d.getUTCDay()) && !hol.has(hIso(d))) k++; }
  setT('bdcPlus', fmtGreg(d) + ' · ' + hIso(d));
}
const B22CAT = [[1, 1], [3, 4], [6, 10], [12, 15], [24, 24]];
function b22CatH(t){
  if(t >= 24) return 24 + 4 * (t / 12 - 2);
  for(let i = 1; i < B22CAT.length; i++){
    const [x0, y0] = B22CAT[i - 1], [x1, y1] = B22CAT[i];
    if(t <= x1) return y0 + (y1 - y0) * (t - x0) / (x1 - x0);
  }
  return NaN;
}
function cagCalc(){
  if(!$('cag')) return;
  const ids = ['cagHuman', 'cagStage', 'cagVet', 'cagNext'], msg = $('cagMsg');
  const y = fnV('cagY'), mRaw = $('cagM') && String($('cagM').value).trim(), m = mRaw === '' ? 0 : fnV('cagM');
  if(!fnOk(y, 0, 30) || !fnOk(m, 0, 11)) return b4Fail(ids, msg, 'v');
  const t = y * 12 + m;
  if(!fnOk(t, 1, 360)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const st = t < 12 ? 'k' : t < 84 ? 'y' : t <= 120 ? 'm' : 's', ds = $('cagStage').dataset, dv = $('cagVet').dataset;
  setT('cagHuman', fnM(b22CatH(t), 1)); setT('cagStage', ds[st] || st); setT('cagVet', st === 's' ? (dv.b || '') : (dv.a || ''));
  setT('cagNext', fnM(b22CatH((Math.floor(t / 12) + 1) * 12), 1));
}
const b22Pay = (L, r, n) => { const i = r / 1200; return i === 0 ? L / n : L * i / (1 - Math.pow(1 + i, -n)); };
function mptCalc(){
  if(!$('mpt')) return;
  const ids = ['mptCost', 'mptPay0', 'mptPay1', 'mptSave', 'mptBe', 'mptNet', 'mptLife'], msg = $('mptMsg');
  const L = fnV('mptLoan'), yr = fnV('mptTerm'), r0 = fnV('mptRate'), pt = fnV('mptPts'), r1 = fnV('mptNew'), kp = fnV('mptKeep');
  if(!fnOk(L, 1, 1e10) || !fnOk(yr, 1, 50) || !Number.isInteger(yr) || !fnOk(r0, 0, 30) || !fnOk(pt, 0, 10) || !fnOk(r1, 0, 30) || !fnOk(kp, 0, 50)) return b4Fail(ids, msg, 'v');
  if(r1 >= r0) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const n = yr * 12, cost = L * pt / 100, p0 = b22Pay(L, r0, n), p1 = b22Pay(L, r1, n), sv = p0 - p1, be = cost / sv, km = Math.min(kp * 12, n);
  setT('mptCost', b22M(cost)); setT('mptPay0', b22M(p0)); setT('mptPay1', b22M(p1)); setT('mptSave', b22M(sv));
  setT('mptBe', ($('mptBe').dataset.f || '%m (%y)').replace('%m', fnM(be, 1)).replace('%y', fnM(be / 12, 1)));
  setT('mptNet', b22M(sv * km - cost)); setT('mptLife', b22M(sv * n - cost));
}
function evcCalc(){
  if(!$('evc')) return;
  const ids = ['evcKwh', 'evcCost', 'evcYear', 'evcPer', 'evcGas', 'evcSave'], msg = $('evcMsg');
  const sys = $('evcSys').value, c = fnV('evcCons'), d = fnV('evcDist'), p = fnV('evcPrice'), ls = b20Z('evcLoss'), ge = fnV('evcGasEff'), gp = fnV('evcGasPrice');
  if((sys !== 'km' && sys !== 'mi') || !fnOk(c, 1e-6, 500) || !fnOk(d, 1e-6, 1e7) || !fnOk(p, 0, 1e4) || !fnOk(ls, 0, 50) || !fnOk(ge, 1e-6, 1000) || !fnOk(gp, 0, 1e4)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const f = 1 + ls / 100, kwh = d * c / 100 * f, cost = kwh * p, gas = sys === 'km' ? d * ge / 100 * gp : d / ge * gp;
  setT('evcKwh', fnM(kwh, 1) + ' kWh'); setT('evcCost', b22M(cost)); setT('evcYear', b22M(cost * 12)); setT('evcPer', b22M(c * f * p));
  setT('evcGas', b22M(gas)); setT('evcSave', b22M(gas - cost));
}
const B22BP = ['n', 'e', 'one', 'two', 'sev'];
function bpcCalc(){
  if(!$('bpc')) return;
  const ids = ['bpcCat', 'bpcBy', 'bpcAdv', 'bpcPP', 'bpcMap'], msg = $('bpcMsg');
  const s = fnV('bpcSys'), d = fnV('bpcDia');
  if(!fnOk(s, 50, 300) || !fnOk(d, 30, 200)) return b4Fail(ids, msg, 'v');
  if(s <= d) return b4Fail(ids, msg, 'o');
  b4Ok(msg);
  const ls = s > 180 ? 4 : s >= 140 ? 3 : s >= 130 ? 2 : s >= 120 ? 1 : 0, ld = d > 120 ? 4 : d >= 90 ? 3 : d >= 80 ? 2 : 0, lv = Math.max(ls, ld), k = B22BP[lv];
  const by = ls > ld ? 's' : ld > ls ? 'd' : 'b';
  setT('bpcCat', $('bpcCat').dataset[k] || k); setT('bpcBy', $('bpcBy').dataset[by] || by); setT('bpcAdv', $('bpcAdv').dataset[k] || '');
  setT('bpcPP', fnM(s - d, 0) + ' mm Hg');
  setT('bpcMap', fnM(d + (s - d) / 3, 0) + ' mm Hg');
}
function rptCalc(){
  if(!$('rpt')) return;
  const ids = ['rptPitch', 'rptAng', 'rptPct', 'rptMul', 'rptRaf', 'rptSurf'], msg = $('rptMsg');
  const ri = fnV('rptRise'), ru = fnV('rptRun'), ln = fnV('rptLen'), ar = b20Z('rptArea');
  if(!fnOk(ri, 1e-9, 1e7) || !fnOk(ru, 1e-9, 1e7) || !fnOk(ln, 1e-9, 1e7) || !fnOk(ar, 0, 1e10)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const k = ri / ru, mul = Math.hypot(ri, ru) / ru;
  setT('rptPitch', fnM(k * 12, 2) + '/12'); setT('rptAng', fnM(Math.atan(k) * 180 / Math.PI, 2) + '°'); setT('rptPct', fnM(k * 100, 1) + ' %');
  setT('rptMul', fnM(mul, 3)); setT('rptRaf', fnM(ln * mul, 2)); setT('rptSurf', ar > 0 ? fnM(ar * mul, 1) : '—');
}
[['bdc', bdcCalc], ['cag', cagCalc], ['mpt', mptCalc], ['evc', evcCalc], ['bpc', bpcCalc], ['rpt', rptCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 23 (14 Dec 2026): pool volume, paver, wallpaper, dividend yield ===== */
const b23C = x => Math.ceil(Math.round(x * 1e6) / 1e6);
const b23F = x => Math.floor(Math.round(x * 1e6) / 1e6);
const b23I = x => nwNum(x, 0);
function plvCalc(){
  if(!$('plv')) return;
  const ids = ['plvArea', 'plvAvg', 'plvVol', 'plvGal', 'plvLit', 'plvFill'], msg = $('plvMsg');
  const sh = $('plvShape').value, m = $('plvSys').value === 'm';
  const L = fnV('plvL'), W = sh === 'round' ? 1 : fnV('plvW'), d1 = fnV('plvD1'), d2 = fnV('plvD2'), fl = b20Z('plvFlow');
  if(!fnOk(L, 1e-9, 1e5) || !fnOk(W, 1e-9, 1e5) || !fnOk(d1, 1e-9, 1e3) || !fnOk(d2, 1e-9, 1e3) || !fnOk(fl, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = sh === 'round' ? Math.PI * L * L / 4 : sh === 'oval' ? Math.PI * L * W / 4 : L * W;
  const avg = (d1 + d2) / 2, vol = area * avg;
  const lit = m ? vol * 1000 : vol * 28.316846592, gal = lit / 3.785411784, u = m ? 'm' : 'ft';
  setT('plvArea', b22M(area) + ' ' + u + '²'); setT('plvAvg', b22M(avg) + ' ' + u); setT('plvVol', b22M(vol) + ' ' + u + '³');
  setT('plvGal', b22M(gal) + ' gal'); setT('plvLit', b22M(lit) + ' L');
  setT('plvFill', fl > 0 ? b22M((m ? lit : gal) / fl / 60) + ' h' : '—');
}
function pvrCalc(){
  if(!$('pvr')) return;
  const ids = ['pvrArea', 'pvrPer', 'pvrNeed', 'pvrBuy', 'pvrBaseV', 'pvrSandV', 'pvrCost'], msg = $('pvrMsg');
  const m = $('pvrSys').value === 'm';
  const L = fnV('pvrL'), W = fnV('pvrW'), pl = fnV('pvrPL'), pw = fnV('pvrPW'), w = b20Z('pvrWaste'), bs = b20Z('pvrBase'), sd = b20Z('pvrSand'), pr = b20Z('pvrPrice');
  if(!fnOk(L, 1e-9, 1e5) || !fnOk(W, 1e-9, 1e5) || !fnOk(pl, 1e-9, 1e4) || !fnOk(pw, 1e-9, 1e4) || !fnOk(w, 0, 50) || !fnOk(bs, 0, 1e3) || !fnOk(sd, 0, 1e3) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = L * W, face = m ? pl * pw / 10000 : pl * pw / 144, need = b23C(area / face), buy = b23C(area / face * (1 + w / 100));
  const vol = d => { if(!(d > 0)) return '—'; const v = m ? area * d / 100 : area * d / 12; return m ? b22M(v) + ' m³' : b22M(v) + ' ft³ · ' + b22M(v / 27) + ' yd³'; };
  setT('pvrArea', b22M(area) + (m ? ' m²' : ' ft²')); setT('pvrPer', b22M(1 / face)); setT('pvrNeed', b23I(need)); setT('pvrBuy', b23I(buy));
  setT('pvrBaseV', vol(bs)); setT('pvrSandV', vol(sd)); setT('pvrCost', pr > 0 ? b22M(buy * pr) : '—');
}
function wlpCalc(){
  if(!$('wlp')) return;
  const ids = ['wlpArea', 'wlpStrips', 'wlpDrops', 'wlpRolls', 'wlpRollsA', 'wlpCost'], msg = $('wlpMsg');
  const m = $('wlpSys').value === 'm', k = m ? 100 : 12;
  const L = fnV('wlpL'), W = fnV('wlpW'), H = fnV('wlpH'), op = b20Z('wlpOpen'), rw = fnV('wlpRw'), rl = fnV('wlpRl'), rep = b20Z('wlpRep'), pr = b20Z('wlpPrice');
  if(!fnOk(L, 1e-9, 1e4) || !fnOk(W, 1e-9, 1e4) || !fnOk(H, 1e-9, 1e3) || !fnOk(op, 0, 1e7) || !fnOk(rw, 1e-9, 1e4) || !fnOk(rl, 1e-9, 1e4) || !fnOk(rep, 0, 1e4) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  const per = 2 * (L + W), net = per * H - op, width = (per - op / H) * k;
  if(!(net > 0)) return b4Fail(ids, msg, 'v');
  const drops = b23F(rl * k / (H * k + rep));
  if(drops < 1) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const strips = b23C(width / rw), rolls = Math.ceil(strips / drops), rollsA = b23C(net / (rw / k * rl));
  setT('wlpArea', b22M(net) + (m ? ' m²' : ' ft²')); setT('wlpStrips', b23I(strips)); setT('wlpDrops', b23I(drops));
  setT('wlpRolls', b23I(rolls)); setT('wlpRollsA', b23I(rollsA)); setT('wlpCost', pr > 0 ? b22M(rolls * pr) : '—');
}
function dvyCalc(){
  if(!$('dvy')) return;
  const ids = ['dvyAnnual', 'dvyYield', 'dvyIncome', 'dvyMonthly', 'dvyYoc'], msg = $('dvyMsg');
  const p = fnV('dvyPrice'), d = fnV('dvyDiv'), f = +$('dvyFreq').value, sh = b20Z('dvyShares'), c = b20Z('dvyCost');
  if(!fnOk(p, 1e-9, 1e9) || !fnOk(d, 0, 1e9) || ![1, 2, 4, 12].includes(f) || !fnOk(sh, 0, 1e12) || !fnOk(c, 0, 1e9)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const a = d * f, inc = a * sh;
  setT('dvyAnnual', b22M(a)); setT('dvyYield', b22M(a / p * 100) + ' %');
  setT('dvyIncome', sh > 0 ? b22M(inc) : '—'); setT('dvyMonthly', sh > 0 ? b22M(inc / 12) : '—'); setT('dvyYoc', c > 0 ? b22M(a / c * 100) + ' %' : '—');
}
[['plv', plvCalc], ['pvr', pvrCalc], ['wlp', wlpCalc], ['dvy', dvyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 24 (14 Dec 2026): grade average ===== */
function gavCalc(){
  const box = $('gav'); if(!box) return;
  const lang = pageLangCode(), commaDec = ['de', 'fr', 'es', 'pt', 'ru'].includes(lang);
  const ids = ['gavAvg', 'gavCount', 'gavSum', 'gavRound', 'gavNeed'], msg = $('gavMsg'), fail = k => b4Fail(ids, msg, k);
  const dec = Number(String($('gavDec').value).trim()); if(!Number.isInteger(dec) || dec < 0 || dec > 10) return fail('x');
  const g = dsParse($('gavGrades').value, commaDec); if(g === null) return fail('x'); if(!g.length) return fail('e'); if(g.length > 10000) return fail('x');
  let w = dsParse($('gavWeights').value, commaDec); if(w === null) return fail('w');
  if(!w.length) w = g.map(() => 1); else if(w.length !== g.length || w.some(v => !(v > 0))) return fail('w');
  let S = 0, W = 0; g.forEach((v, i) => { S += v * w[i]; W += w[i]; });
  const avg = S / W; b4Ok(msg);
  const f = v => nwNum(v, dec).replace(/[\u200e\u200f]/g, '').replace(/^-/, '−');
  setT('gavAvg', f(avg)); setT('gavCount', String(g.length)); setT('gavSum', f(S)); setT('gavRound', f(Math.round(avg + 1e-9)));
  const nd = $('gavNeed'), d = k => (nd && nd.dataset[k]) || '—';
  const t = Number($('gavTarget').value), x = Number($('gavNext').value), low = $('gavDir').value === 'l';
  if(String($('gavTarget').value).trim() === '' || String($('gavNext').value).trim() === '' || !isFinite(t) || !isFinite(x)) return setT('gavNeed', '—');
  const eps = 1e-9 * Math.max(1, Math.abs(t));
  if(low ? avg <= t + eps : avg >= t - eps) return setT('gavNeed', d('ok'));
  if(low ? !(x < t) : !(x > t)) return setT('gavNeed', d('no').replace('%g', f(x)));
  const k = Math.max(1, Math.ceil(Math.round((t * W - S) / (x - t) * 1e6) / 1e6));
  if(!isFinite(k) || k > 1e6) return setT('gavNeed', d('no').replace('%g', f(x)));
  setT('gavNeed', d('n').replace('%n', String(k)).replace('%g', f(x)));
}
[['gav', gavCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 26 (14 Dec 2026): density ===== */
const DNS_M = {kg: 1, g: 0.001, lb: 0.45359237}, DNS_V = {m3: 1, l: 0.001, cm3: 1e-6, ft3: 0.028316846592, in3: 1.6387064e-5, gal: 0.003785411784};
const DNS_D = {kgm3: 1, gcm3: 1000, lbft3: 0.45359237 / 0.028316846592, lbin3: 0.45359237 / 1.6387064e-5, lbgal: 0.45359237 / 0.003785411784};
function dnsCalc(){
  if(!$('dnsFind')) return;
  const ids = ['dnsKgm3', 'dnsGcm3', 'dnsLbft3', 'dnsLbgal', 'dnsRel', 'dnsMassO', 'dnsVolO'], msg = $('dnsMsg'), f = $('dnsFind').value;
  const hide = {m: ['dnsMass', 'dnsMu'], v: ['dnsVol', 'dnsVu'], d: ['dnsDen', 'dnsDu']};
  ['dnsMass', 'dnsMu', 'dnsVol', 'dnsVu', 'dnsDen', 'dnsDu'].forEach(id => { const e = $(id) && $(id).closest('.field'); if(e) e.hidden = hide[f].includes(id); });
  const m0 = b4In('dnsMass') * (DNS_M[$('dnsMu').value] || NaN), v0 = b4In('dnsVol') * (DNS_V[$('dnsVu').value] || NaN), d0 = b4In('dnsDen') * (DNS_D[$('dnsDu').value] || NaN);
  let m = m0, v = v0, d = d0;
  const ok = x => isFinite(x) && x > 0;
  if(f === 'd'){ if(!ok(m) || !ok(v)) return b4Fail(ids, msg, 'x'); d = m / v; }
  else if(f === 'm'){ if(!ok(d) || !ok(v)) return b4Fail(ids, msg, 'x'); m = d * v; }
  else { if(!ok(m) || !ok(d)) return b4Fail(ids, msg, 'x'); v = m / d; }
  if(!ok(m) || !ok(v) || !ok(d)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const g = x => b4G(+x.toPrecision(6));
  setT('dnsKgm3', g(d)); setT('dnsGcm3', g(d / 1000)); setT('dnsLbft3', g(d / DNS_D.lbft3)); setT('dnsLbgal', g(d / DNS_D.lbgal)); setT('dnsRel', g(d / 1000));
  setT('dnsMassO', g(m) + ' kg · ' + g(m / DNS_M.lb) + ' lb');
  setT('dnsVolO', g(v * 1000) + ' L · ' + g(v / DNS_V.ft3) + ' ft³');
}
[['dns', dnsCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 27 (14 Dec 2026): Spanish DNI / NIE letter ===== */
function dniCalc(){
  if(!$('dniNum')) return;
  const ids = ['dniLetter', 'dniFull', 'dniType', 'dniRest', 'dniValid'], msg = $('dniMsg'), L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const s = String($('dniNum').value).toUpperCase().replace(/[\s.\-]/g, '');
  const m = s.match(/^([XYZ])?(\d+)([A-Z])?$/);
  if(!m || (m[1] ? m[2].length !== 7 : m[2].length > 8)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const body = m[1] ? m[1] + m[2] : m[2].padStart(8, '0'), n = Number((m[1] ? String('XYZ'.indexOf(m[1])) : '') + m[2]), r = n % 23, k = L[r];
  const da = (id, a) => { const e = $(id); return (e && e.dataset[a]) || ''; };
  setT('dniLetter', k); setT('dniFull', body + k); setT('dniType', da('dniType', m[1] ? 'n' : 'd')); setT('dniRest', String(r));
  setT('dniValid', !m[3] ? da('dniValid', 'none') : m[3] === k ? da('dniValid', 'ok') : da('dniValid', 'bad').replace('%l', k));
}
[['dni', dniCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 28 (14 Dec 2026): Brazil 13th salary (décimo terceiro) ===== */
function dctCalc(){
  if(!$('dctSal')) return;
  const ids = ['dctAvos', 'dctFull', 'dctAvo', 'dctP1', 'dctP2'], msg = $('dctMsg');
  const sal = b4In('dctSal'), vr = String($('dctVar').value).trim() === '' ? 0 : b4In('dctVar');
  if(!(sal >= 0) || !(vr >= 0) || !isFinite(sal + vr) || sal + vr > 1e9) return b4Fail(ids, msg, 'x');
  const pd = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  const a = pd($('dctStart').value), b = pd($('dctEnd').value);
  if(!isFinite(a) || !isFinite(b) || b < a) return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const y = new Date(b).getUTCFullYear(), D = 86400000; let n = 0;
  for(let m = 0; m < 12; m++){
    const s = Math.max(a, Date.UTC(y, m, 1)), e = Math.min(b, Date.UTC(y, m + 1, 0));
    if(e >= s && Math.round((e - s) / D) + 1 >= 15) n++;
  }
  const base = sal + vr, full = base / 12 * n, r = x => 'R$\u00a0' + new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100);
  setT('dctAvos', n + '/12'); setT('dctFull', r(full)); setT('dctAvo', r(base / 12)); setT('dctP1', r(full / 2)); setT('dctP2', r(full - Math.round(full / 2 * 100) / 100));
}
[['dct', dctCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 29 (14 Dec 2026): debt-to-income / taux d'endettement ===== */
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

/* ===== Batch 30 (14 Dec 2026): Russian vacation pay (ТК РФ ст. 139) ===== */
function vpyCalc(){
  if(!$('vpyPay')) return;
  const ids = ['vpyCal', 'vpyAvg', 'vpyOut', 'vpy28'], msg = $('vpyMsg');
  const pay = b4In('vpyPay'), full = b4In('vpyFull'), dd = [b4In('vpyD1'), b4In('vpyD2')], kk = [b4In('vpyK1'), b4In('vpyK2')], days = b4In('vpyDays');
  const int = x => isFinite(x) && x >= 0 && Math.abs(x - Math.round(x)) < 1e-9;
  let bad = !(pay > 0) || !int(full) || full > 12 || !(days > 0), parts = 0, cal = full * 29.3;
  for(let i = 0; i < 2; i++){
    if(!int(dd[i]) || !int(kk[i]) || kk[i] < 28 || kk[i] > 31 || dd[i] > kk[i]) bad = true;
    else if(dd[i] > 0){ parts++; cal += 29.3 / kk[i] * dd[i]; }
  }
  if(bad || full + parts > 12 || !(cal > 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const avg = pay / cal, rub = x => nwNum(Math.round(x * 100) / 100, 2) + '\u00a0₽';
  setT('vpyCal', nwNum(Math.round(cal * 100) / 100, 2)); setT('vpyAvg', rub(avg)); setT('vpyOut', rub(avg * days)); setT('vpy28', rub(avg * 28));
}
[['vpy', vpyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 31 (14 Dec 2026): Brazil vacation pay (férias, CLT arts. 130/142/143/146) ===== */
function frsCalc(){
  if(!$('frsSal')) return;
  const ids = ['frsDays', 'frsPay', 'frsThird', 'frsAb', 'frsAbT', 'frsTotal'], msg = $('frsMsg');
  const sal = b4In('frsSal'), vr = b4In('frsVar'), ab = b4In('frsAbs'), mon = b4In('frsMon'), sell = $('frsSell').value;
  const int = x => isFinite(x) && x >= 0 && Math.abs(x - Math.round(x)) < 1e-9;
  if(!(sal > 0) || !(isFinite(vr) && vr >= 0) || !int(ab) || !int(mon) || mon < 1 || mon > 12) return b4Fail(ids, msg, 'x');
  const ent = ab <= 5 ? 30 : ab <= 14 ? 24 : ab <= 23 ? 18 : ab <= 32 ? 12 : 0;
  if(!ent) return b4Fail(ids, msg, 'n');
  b4Ok(msg);
  const days = ent * mon / 12, sold = sell === 'no' ? 0 : days / 3, rest = days - sold, dv = (sal + vr) / 30;
  const r2 = x => Math.round(x * 100) / 100;
  const pay = r2(dv * rest), third = r2(pay / 3), abn = r2(dv * sold), abt = sell === 'y1' ? r2(abn / 3) : 0;
  const brl = x => 'R$\u00a0' + new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100);
  const dd = x => nwNum(Math.round(x * 100) / 100, 2);
  setT('frsDays', sold ? dd(rest) + ' + ' + dd(sold) : dd(days));
  setT('frsPay', brl(pay)); setT('frsThird', brl(third)); setT('frsAb', brl(abn)); setT('frsAbT', brl(abt)); setT('frsTotal', brl(pay + third + abn + abt));
}
[['frs', frsCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 32 (14 Dec 2026): Saudi salary deduction limit (SAMA Responsible Lending Principles §§14-18) ===== */
function sdlCalc(){
  if(!$('sdlBasic')) return;
  const ids = ['sdlGross', 'sdlTmi', 'sdlCap', 'sdl45', 'sdlTot', 'sdlMax', 'sdlAmt'], msg = $('sdlMsg');
  const v = id => b4In(id), basic = v('sdlBasic'), allow = v('sdlAllow'), pens = v('sdlPens'), other = v('sdlOther'), ded = v('sdlDed'), cards = v('sdlCards'), re = v('sdlRe'), rate = v('sdlRate'), mon = v('sdlMon');
  const nn = x => isFinite(x) && x >= 0;
  if(!(basic > 0) || ![allow, pens, other, ded, cards, re, rate].every(nn) || !(mon >= 1 && mon <= 60) || pens >= basic + allow) return b4Fail(ids, msg, 'x');
  const ret = $('sdlStat').value === 'ret', reDed = $('sdlReDed').value === 'yes', hous = $('sdlHous').value === 'yes';
  const gross = basic - pens + allow, tmi = gross + other / 2, r2 = x => Math.round(x * 100) / 100;
  const cap = gross * (ret ? 0.25 : 0.3333), roomDed = cap - ded - (reDed ? re : 0);
  let room45 = Infinity, roomTot = Infinity;
  if(tmi < 25000){
    room45 = tmi * 0.45 - ded - cards;
    roomTot = tmi * (tmi <= 15000 ? (hous ? 0.65 : 0.55) : 0.65) - ded - cards - re;
  }
  const mx = Math.min(roomDed, room45, roomTot), sar = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100), d45 = $('sdl45').dataset, dT = $('sdlTot').dataset;
  setT('sdlGross', sar(gross)); setT('sdlTmi', sar(tmi)); setT('sdlCap', sar(cap));
  setT('sdl45', isFinite(room45) ? sar(room45) : (d45.na || '—')); setT('sdlTot', isFinite(roomTot) ? sar(roomTot) : (dT.na || '—'));
  if(!(mx > 0)){ setT('sdlMax', sar(0)); setT('sdlAmt', sar(0)); if(msg) msg.textContent = msg.dataset.z || ''; return; }
  b4Ok(msg);
  setT('sdlMax', sar(mx)); setT('sdlAmt', nwNum(Math.round(mx * mon / (1 + rate / 100 * mon / 12)), 0));
}
[['sdl', sdlCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 33 (14 Dec 2026): Brazil termination pay (rescisão: CLT arts. 146/147/477/484-A/487, Lei 12.506/2011, Lei 8.036/1990 art. 18) ===== */
function rscCalc(){
  if(!$('rscSal')) return;
  const ids = ['rscSaldo', 'rscAvDays', 'rscAvVal', 'rscT13', 'rscFv', 'rscFp', 'rscTot', 'rscMulta', 'rscSaque'], msg = $('rscMsg');
  const sal = b4In('rscSal'), yrs = b4In('rscYrs'), days = b4In('rscDays'), m13 = b4In('rscM13'), venc = b4In('rscVenc'), mf = b4In('rscMf'), fgts = b4In('rscFgts');
  const int = x => isFinite(x) && x >= 0 && Math.abs(x - Math.round(x)) < 1e-9;
  if(!(sal > 0) || ![yrs, days, m13, venc, mf].every(int) || days > 31 || m13 > 12 || mf > 12 || !(isFinite(fgts) && fgts >= 0)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const type = $('rscType').value, ind = $('rscNotice').value === 'ind', jc = type === 'jc';
  const brl = x => 'R$\u00a0' + new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100);
  const avDays = (type === 'sjc' || type === 'acd') ? Math.min(30 + 3 * yrs, 90) : 0;
  const avVal = ind ? sal / 30 * avDays * (type === 'acd' ? 0.5 : 1) : 0;
  const proj = (type === 'sjc' && ind) ? Math.floor(avDays / 30) + (avDays % 30 >= 15 ? 1 : 0) : 0;
  const saldo = sal / 30 * days, t13 = jc ? 0 : sal / 12 * Math.min(12, m13 + proj);
  const fv = sal * 4 / 3 * venc, fp = jc ? 0 : sal / 12 * Math.min(12, mf + proj) * 4 / 3;
  const multa = type === 'sjc' ? fgts * 0.4 : type === 'acd' ? fgts * 0.2 : 0;
  const saque = type === 'sjc' ? fgts + multa : type === 'acd' ? fgts * 0.8 + multa : 0;
  setT('rscSaldo', brl(saldo)); setT('rscAvDays', String(avDays)); setT('rscAvVal', brl(avVal)); setT('rscT13', brl(t13));
  setT('rscFv', brl(fv)); setT('rscFp', brl(fp)); setT('rscTot', brl(saldo + avVal + t13 + fv + fp)); setT('rscMulta', brl(multa)); setT('rscSaque', brl(saque));
}
[['rsc', rscCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 34 (14 Dec 2026): France statutory severance (Code du travail L1234-9, R1234-1/2/4) ===== */
function ilcCalc(){
  if(!$('ilcAvg12')) return;
  const ids = ['ilcRef', 'ilcSen', 'ilcP1', 'ilcP2', 'ilcTot', 'ilcMonths'], msg = $('ilcMsg');
  const a12 = b4In('ilcAvg12'), a3 = b4In('ilcAvg3'), yrs = b4In('ilcYrs'), mon = b4In('ilcMon');
  const int = x => isFinite(x) && x >= 0 && Math.abs(x - Math.round(x)) < 1e-9;
  if(!(isFinite(a12) && isFinite(a3) && a12 >= 0 && a3 >= 0 && (a12 > 0 || a3 > 0)) || !int(yrs) || !int(mon) || mon > 11) return b4Fail(ids, msg, 'x');
  if($('ilcFault').value === 'grave') return b4Fail(ids, msg, 'f');
  if(yrs * 12 + mon < 8) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const eur = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100) + '\u00a0€';
  const ref = Math.max(a12, a3), t = yrs + mon / 12, p1 = ref * Math.min(t, 10) / 4, p2 = ref * Math.max(t - 10, 0) / 3;
  setT('ilcRef', eur(ref)); setT('ilcSen', nwNum(Math.round(t * 100) / 100, 2)); setT('ilcP1', eur(p1)); setT('ilcP2', eur(p2));
  setT('ilcTot', eur(p1 + p2)); setT('ilcMonths', nwNum(Math.round((p1 + p2) / ref * 100) / 100, 2));
}
[['ilc', ilcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 35 (14 Dec 2026): Spain severance (Estatuto de los Trabajadores arts. 49.1.c, 53.1.b, 56.1, DT 11ª) ===== */
function isvMonths(s, e){
  const n = new Date(e.getTime() + 86400000);
  let m = (n.getUTCFullYear() - s.getUTCFullYear()) * 12 + (n.getUTCMonth() - s.getUTCMonth());
  if(n.getUTCDate() < s.getUTCDate()) m--;
  const t = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + m, s.getUTCDate(), 12));
  if(t < n) m++;
  return Math.max(m, 0);
}
function isvCalc(){
  if(!$('isvSal')) return;
  const ids = ['isvDaily', 'isvMonths', 'isvPre', 'isvPost', 'isvDays', 'isvAmt', 'isvMens'], msg = $('isvMsg');
  const sal = b4In('isvSal'), s = hDate('isvStart'), e = hDate('isvEnd'), type = $('isvType').value;
  if(!(sal > 0) || !s || !e || e < s) return b4Fail(ids, msg, 'x');
  if(type === 'dis') return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const daily = sal / 365, cut = new Date(Date.UTC(2012, 1, 12, 12)), pre0 = new Date(Date.UTC(2012, 1, 11, 12));
  let months = isvMonths(s, e), days, preD = 0, postD = 0;
  if(type === 'imp'){
    const pm = s < cut ? isvMonths(s, e < cut ? e : pre0) : 0, qm = e >= cut ? isvMonths(s > cut ? s : cut, e) : 0;
    if(s < cut) months = pm + qm;
    preD = 45 * pm / 12; postD = 33 * qm / 12;
    const cap = preD > 720 ? Math.min(preD, 1260) : 720;
    days = Math.min(preD + postD, cap);
  } else if(type === 'obj') days = Math.min(20 * months / 12, 360);
  else days = 12 * months / 12;
  const eur = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100) / 100) + '\u00a0€', d2 = x => nwNum(Math.round(x * 100) / 100, 2);
  setT('isvDaily', eur(daily)); setT('isvMonths', String(months));
  setT('isvPre', type === 'imp' ? d2(preD) : '—'); setT('isvPost', type === 'imp' ? d2(postD) : '—');
  setT('isvDays', d2(days)); setT('isvAmt', eur(days * daily)); setT('isvMens', d2(days / 30));
}
[['isv', isvCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 36 (15 Dec 2026): Russia sick pay (255-ФЗ arts. 3, 7, 14; МРОТ; insurance-base caps) ===== */
const SKP_Y = {2026: {b1: 2225000, b2: 2759000, m: 27093}, 2027: {b1: 2759000, b2: 2979000, m: 28935}};
function skpCalc(){
  if(!$('skpE1')) return;
  const ids = ['skpYears', 'skpAvg', 'skpPct', 'skpDaily', 'skpEmp', 'skpSfr', 'skpTot'], msg = $('skpMsg');
  const s = hDate('skpStart'), e1 = b4In('skpE1'), e2 = b4In('skpE2'), days = b4In('skpDays'), st = $('skpStaz').value, type = $('skpType').value;
  if(!s || !(e1 >= 0) || !(e2 >= 0) || !(days >= 1) || Math.round(days) !== days) return b4Fail(ids, msg, 'x');
  const y = s.getUTCFullYear(), P = SKP_Y[y];
  if(!P) return b4Fail(ids, msg, 'y');
  b4Ok(msg);
  const r2 = x => Math.round(x * 100 + 1e-9) / 100;
  let avg = r2((Math.min(e1, P.b1) + Math.min(e2, P.b2)) / 730);
  const mn = r2(P.m * 24 / 730);
  if(avg < mn) avg = mn;
  const pct = type === 'dis' ? 60 : (st === '8' ? 100 : st === '5' ? 80 : 60);
  let daily = r2(avg * pct / 100);
  if(st === 'h' && type !== 'dis'){
    const dim = new Date(Date.UTC(y, s.getUTCMonth() + 1, 0)).getUTCDate();
    daily = Math.min(daily, r2(P.m / dim));
  }
  const tot = r2(daily * days), emp = type === 'dis' ? null : r2(daily * Math.min(days, 3));
  const rub = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x) + '\u00a0₽';
  setT('skpYears', (y - 2) + '–' + (y - 1)); setT('skpAvg', rub(avg)); setT('skpPct', pct + '\u00a0%');
  setT('skpDaily', rub(daily)); setT('skpEmp', emp === null ? '—' : rub(emp)); setT('skpSfr', emp === null ? rub(tot) : rub(r2(tot - emp))); setT('skpTot', rub(tot));
}
[['skp', skpCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 37 (15 Dec 2026): Germany maternity protection periods (MuSchG § 3) ===== */
function mscCalc(){
  if(!$('mscDue')) return;
  const ids = ['mscStart', 'mscBirthD', 'mscEnd', 'mscBack', 'mscPre', 'mscPost', 'mscExtra', 'mscTot'], msg = $('mscMsg');
  const due = hDate('mscDue'), bIn = $('mscBirth').value ? hDate('mscBirth') : null, type = $('mscType').value;
  if(!due || ($('mscBirth').value && !bIn)) return b4Fail(ids, msg, 'x');
  const D = 86400000, birth = bIn || due, gap = Math.round((due - birth) / D);
  if(gap > 140 || gap < -42) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const add = (d, n) => new Date(d.getTime() + n * D);
  let start = add(due, -42); if(birth < start) start = birth;
  const extra = gap > 0 ? Math.min(gap, 42) : 0, weeks = type === 'n' ? 56 : 84;
  const end = add(birth, weeks + extra);
  const f = d => new Intl.DateTimeFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'}).format(d);
  const pre = Math.round((birth - start) / D), post = weeks + extra;
  setT('mscStart', f(start)); setT('mscBirthD', f(birth)); setT('mscEnd', f(end)); setT('mscBack', f(add(end, 1)));
  setT('mscPre', String(pre)); setT('mscPost', String(post)); setT('mscExtra', String(extra)); setT('mscTot', String(pre + 1 + post));
}
[['msc', mscCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 38 (15 Dec 2026): Germany holiday entitlement and payout (BUrlG §§ 3, 4, 5, 7, 11) ===== */
function ulaAddM(d, m){
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + m, dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, mo, Math.min(d.getUTCDate(), dim), 12));
}
function ulaCalc(){
  if(!$('ulaStart')) return;
  const ids = ['ulaMin', 'ulaRule', 'ulaMonths', 'ulaEnt', 'ulaRest', 'ulaDaily', 'ulaPayout'], msg = $('ulaMsg'), D = 86400000;
  const s = hDate('ulaStart'), e = hDate('ulaEnd'), mode = $('ulaMode').value, wk = b4In('ulaWeek'), days = b4In('ulaDays'), taken = b4In('ulaTaken'), pay = b4In('ulaPay');
  if(!s || !e || !(days >= 0) || !(taken >= 0) || !(pay >= 0)) return b4Fail(ids, msg, 'x');
  if(!(wk >= 1 && wk <= 6) || Math.round(wk) !== wk) return b4Fail(ids, msg, 'w');
  const y = e.getUTCFullYear(), end = mode === 'year' ? new Date(Date.UTC(y, 11, 31, 12)) : e;
  if(end < s) return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const yS = new Date(Date.UTC(y, 0, 1, 12)), p0 = s > yS ? s : yS;
  let months = 0; while(months < 12 && ulaAddM(p0, months + 1).getTime() - D <= end.getTime()) months++;
  const waitDone = ulaAddM(s, 6).getTime() - D <= end.getTime();
  const rule = !waitDone ? (mode === 'exit' ? 'b' : 'a') : (mode === 'exit' && end < new Date(Date.UTC(y, 6, 1, 12)) ? 'c' : 'full');
  const minL = 24 * wk / 6, annual = Math.max(days, minL);
  let ent = annual;
  if(rule !== 'full'){ ent = annual * months / 12; const fr = ent - Math.floor(ent + 1e-9); if(fr >= 0.5 - 1e-9) ent = Math.ceil(ent - 1e-9); }
  const r2 = x => Math.round(x * 100 + 1e-9) / 100, rest = Math.max(r2(ent) - taken, 0), daily = r2(pay / (13 * wk));
  const eur = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x) + '\u00a0€';
  const rb = $('ulaRule'); setT('ulaMin', nwNum(r2(minL), 2)); setT('ulaRule', rb.dataset[rule] || rule); setT('ulaMonths', rule === 'full' ? '12' : String(months));
  setT('ulaEnt', nwNum(r2(ent), 2)); setT('ulaRest', nwNum(r2(rest), 2)); setT('ulaDaily', eur(daily)); setT('ulaPayout', mode === 'exit' ? eur(r2(daily * rest)) : '—');
}
[['ula', ulaCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 39 (15 Dec 2026): Spain contributory unemployment benefit (LGSS arts. 269-270; SEPE 2026 amounts) ===== */
const UPR_I = 700; /* IPREM 600 €/month (Ley 31/2022, prorrogada) + one sixth, art. 270.3 LGSS */
const UPR_D = [[2160, 720], [1980, 660], [1800, 600], [1620, 540], [1440, 480], [1260, 420], [1080, 360], [900, 300], [720, 240], [540, 180], [360, 120]];
function uprCalc(){
  if(!$('uprBase')) return;
  const ids = ['uprDur', 'uprMonths', 'uprBR', 'uprP1', 'uprP2', 'uprTot', 'uprMin', 'uprMax'], msg = $('uprMsg');
  const base = b4In('uprBase'), days = b4In('uprDays'), kids = $('uprKids').value;
  if(!(base > 0) || !(days >= 0)) return b4Fail(ids, msg, 'x');
  const row = UPR_D.find(r => days >= r[0]);
  if(!row) return b4Fail(ids, msg, 'n');
  b4Ok(msg);
  const r2 = x => Math.round(x * 100 + 1e-9) / 100, dur = row[1];
  const mx = UPR_I * (kids === '0' ? 1.75 : kids === '1' ? 2 : 2.25), mn = UPR_I * (kids === '0' ? 0.8 : 1.07);
  const lim = x => Math.min(Math.max(x, mn), mx), p1 = r2(lim(base * 0.7)), p2 = r2(lim(base * 0.6));
  const tot = r2(p1 * Math.min(dur, 180) / 30 + p2 * Math.max(dur - 180, 0) / 30);
  const eur = x => new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x) + '\u00a0€';
  setT('uprDur', String(dur)); setT('uprMonths', String(dur / 30)); setT('uprBR', eur(r2(base)));
  setT('uprP1', eur(p1)); setT('uprP2', eur(p2)); setT('uprTot', eur(tot)); setT('uprMin', eur(r2(mn))); setT('uprMax', eur(r2(mx)));
}
[['upr', uprCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 40 (15 Dec 2026): Debt snowball / avalanche payoff calculator ===== */
function dsnSim(debts, extra, meth){
  const d = debts.map((x, i) => ({n: i + 1, b: x.b, r: x.r / 1200, m: x.m}));
  const ord = d.slice().sort(meth === 'snow' ? (a, b) => a.b - b.b || b.r - a.r : (a, b) => b.r - a.r || a.b - b.b);
  const budget = d.reduce((s, x) => s + x.m, 0) + extra, done = [];
  let mo = 0, int = 0, paid = 0;
  while(d.some(x => x.b > 0.005)){
    if(++mo > 600) return null;
    let left = budget;
    d.forEach(x => { if(x.b > 0.005){ const i = x.b * x.r; x.b += i; int += i; } });
    d.forEach(x => { if(x.b > 0.005){ const p = Math.min(x.m, x.b, left); x.b -= p; left -= p; } });
    for(const x of ord){ if(left <= 0) break; if(x.b > 0.005){ const p = Math.min(x.b, left); x.b -= p; left -= p; } }
    paid += budget - left;
    d.forEach(x => { if(x.b <= 0.005 && !done.includes(x.n)){ x.b = 0; done.push(x.n); } });
  }
  return {mo, int, paid, done};
}
function dsnCalc(){
  if(!$('dsnB1')) return;
  const ids = ['dsnMonths', 'dsnYears', 'dsnInt', 'dsnTot', 'dsnOrder', 'dsnAlt', 'dsnDiff'], msg = $('dsnMsg');
  const debts = [];
  for(let i = 1; i <= 3; i++){
    const b = b4In('dsnB' + i) || 0, r = b4In('dsnR' + i) || 0, m = b4In('dsnM' + i) || 0;
    if(b < 0 || r < 0 || m < 0 || r > 100) return b4Fail(ids, msg, 'x');
    if(b > 0){ if(!(m > 0)) return b4Fail(ids, msg, 'm'); debts.push({b, r, m}); }
  }
  const extra = b4In('dsnX') || 0, meth = $('dsnMeth').value;
  if(!debts.length || extra < 0) return b4Fail(ids, msg, 'x');
  const a = dsnSim(debts, extra, meth), o = dsnSim(debts, extra, meth === 'snow' ? 'aval' : 'snow');
  if(!a || !o) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const L = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), f2 = x => new Intl.NumberFormat(L, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Math.round(x * 100 + 1e-9) / 100);
  const ai = Math.round(a.int * 100) / 100, oi = Math.round(o.int * 100) / 100;
  setT('dsnMonths', String(a.mo)); setT('dsnYears', new Intl.NumberFormat(L, {maximumFractionDigits: 1}).format(a.mo / 12));
  setT('dsnInt', f2(ai)); setT('dsnTot', f2(a.paid)); setT('dsnOrder', a.done.join(' → '));
  setT('dsnAlt', f2(oi)); setT('dsnDiff', f2(oi - ai));
}
[['dsn', dsnCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 41 (15 Dec 2026): Loan comparison calculator (two loans, fees, effective rate) ===== */
function lcmPay(L, ar, n){ const r = ar / 1200; return r ? L * r / (1 - Math.pow(1 + r, -n)) : L / n; }
function lcmApr(net, P, n){
  if(!(net > 0) || P * n <= net) return 0;
  const pv = i => P * (1 - Math.pow(1 + i, -n)) / i;
  let lo = 1e-9, hi = 1;
  for(let k = 0; k < 200; k++){ const m = (lo + hi) / 2; if(pv(m) > net) lo = m; else hi = m; }
  return (lo + hi) / 2 * 1200;
}
function lcmCalc(){
  if(!$('lcmAmt')) return;
  const ids = ['lcmPA', 'lcmPB', 'lcmIA', 'lcmIB', 'lcmCA', 'lcmCB', 'lcmEA', 'lcmEB', 'lcmBest', 'lcmSave'], msg = $('lcmMsg');
  const L = b4In('lcmAmt'), v = k => b4In(k), R = {};
  for(const s of ['A', 'B']){
    const ar = v('lcmR' + s), y = v('lcmY' + s), f = v('lcmF' + s) || 0;
    if(!(L > 0) || !(ar >= 0) || ar > 100 || !(y > 0) || y > 50 || f < 0 || f >= L) return b4Fail(ids, msg, 'x');
    const n = Math.round(y * 12), P = lcmPay(L, ar, n), I = P * n - L;
    R[s] = {P, I, C: I + f, E: lcmApr(L - f, P, n)};
  }
  b4Ok(msg);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), r2 = x => Math.round(x * 100 + 1e-9) / 100;
  const f2 = x => new Intl.NumberFormat(loc, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(r2(x));
  const pc = x => new Intl.NumberFormat(loc, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(r2(x)) + '\u00a0%';
  ['A', 'B'].forEach(s => { setT('lcmP' + s, f2(R[s].P)); setT('lcmI' + s, f2(R[s].I)); setT('lcmC' + s, f2(R[s].C)); setT('lcmE' + s, pc(R[s].E)); });
  const d = r2(R.B.C) - r2(R.A.C), key = Math.abs(d) < 0.005 ? 'eq' : d > 0 ? 'a' : 'b', bb = $('lcmBest');
  setT('lcmBest', bb.dataset[key] || key); setT('lcmSave', f2(Math.abs(d)));
}
[['lcm', lcmCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 42 (15 Dec 2026): AWG wire gauge calculator (NBS Handbook 100: 0000 = 0.46 in, 36 = 0.005 in, ratio 92^(1/39); IACS 58 m/(ohm mm2), alpha20 0.00393) ===== */
function awgN(s){
  s = String(s || '').trim().toUpperCase().replace(/\s*AWG$/, '').replace(/\s+/g, '');
  const m = s.match(/^([1-4])\/0$/); if(m) return 1 - +m[1];
  if(/^0{1,4}$/.test(s)) return 1 - s.length;
  if(/^\d{1,2}$/.test(s) && +s >= 1 && +s <= 40) return +s;
  return null;
}
function awgD(n){ return 0.005 * Math.pow(92, (36 - n) / 39); }
function awgName(n){ return n <= 0 ? (n === 0 ? '0 (1/0)' : '0'.repeat(1 - n) + ' (' + (1 - n) + '/0)') : String(n); }
function awgCalc(){
  if(!$('awgG')) return;
  const ids = ['awgNo', 'awgDin', 'awgDmm', 'awgMm2', 'awgCm', 'awgOkm', 'awgOft', 'awgR'], msg = $('awgMsg');
  const mode = $('awgMode').value, t = b4In('awgT'), len = b4In('awgL');
  if(!(t >= -100 && t <= 300) || !(len >= 0)) return b4Fail(ids, msg, 'x');
  let n;
  if(mode === 'area'){
    const a = b4In('awgA'); if(!(a > 0)) return b4Fail(ids, msg, 'a');
    n = null; for(let k = 40; k >= -3; k--){ const d = awgD(k) * 25.4; if(Math.round(Math.PI / 4 * d * d * 1000) / 1000 >= a - 1e-9){ n = k; break; } }
    if(n === null) return b4Fail(ids, msg, 'b');
  } else { n = awgN($('awgG').value); if(n === null) return b4Fail(ids, msg, 'g'); }
  b4Ok(msg);
  const din = awgD(n), dmm = din * 25.4, mm2 = Math.PI / 4 * dmm * dmm, cm = Math.pow(din * 1000, 2);
  const okm = 1000 / (58 * mm2) * (1 + 0.00393 * (t - 20)), oft = okm * 0.3048;
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  setT('awgNo', awgName(n)); setT('awgDin', F(din, 4) + ' in'); setT('awgDmm', F(dmm, 3) + ' mm'); setT('awgMm2', F(mm2, 3) + ' mm²');
  setT('awgCm', F(Math.round(cm), 0) + ' cmil'); setT('awgOkm', F(okm, 4) + ' Ω/km'); setT('awgOft', F(oft, 4) + ' Ω/1000 ft'); setT('awgR', F(okm * len / 1000, 4) + ' Ω');
}
[['awg', awgCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 43 (15 Dec 2026): US Army body fat calculator, one-site abdominal tape (AD 2023-11 equations; AR 600-9 Table B-2 maximums; AD 2025-17 AFT 465 exemption) ===== */
function abfPctOf(sex, w, a){ const r = sex === 'f' ? -9.15 - 0.015 * w + 1.27 * a : -26.97 - 0.12 * w + 1.99 * a; return Math.round(r * 1e6) / 1e6; }
function abfMaxOf(sex, age){ return (sex === 'f' ? 30 : 20) + 2 * (age <= 20 ? 0 : age <= 27 ? 1 : age <= 39 ? 2 : 3); }
function abfCalc(){
  if(!$('abfW')) return;
  const ids = ['abfPct', 'abfRaw', 'abfMax', 'abfRes', 'abfMxA', 'abfEx'], msg = $('abfMsg');
  const sex = $('abfSex').value, met = $('abfU').value === 'm', age = b4In('abfAge');
  let w = b4In('abfW'), a = b4In('abfA');
  if(!(age >= 17 && age <= 80)) return b4Fail(ids, msg, 'g');
  if(!(w > 0) || !(a > 0)) return b4Fail(ids, msg, 'x');
  if(met){ w = w / 0.45359237; a = a / 2.54; }
  w = Math.round(w);
  if(w < 80 || w > 450 || a < 18 || a > 70) return b4Fail(ids, msg, 'r');
  const raw = abfPctOf(sex, w, a), pct = Math.round(raw);
  if(pct < 2) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const mx = abfMaxOf(sex, age);
  let amax = null; for(let x = 70; x >= 18; x -= 0.5){ if(Math.round(abfPctOf(sex, w, x)) <= mx){ amax = x; break; } }
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x), P = '\u00a0%';
  setT('abfPct', F(pct, 0) + P); setT('abfRaw', F(raw, 3) + P); setT('abfMax', F(mx, 0) + P);
  const rs = $('abfRes'), k = pct <= mx ? 'ok' : 'no'; setT('abfRes', rs.dataset[k] || k);
  setT('abfMxA', amax === null ? '—' : F(amax, 1) + '\u00a0in (' + F(amax * 2.54, 1) + '\u00a0cm)');
  const ex = $('abfEx'), ek = $('abfX').value === 'y' ? 'y' : 'n'; setT('abfEx', ex.dataset[ek] || ek);
}
[['abf', abfCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 44 (15 Dec 2026): drywall calculator (sheets, screws, cost); screw spacing from IRC 2021 Table R702.3.5 (walls 16 in on 16 in framing, 12 in on 24 in framing; ceilings 12 in) ===== */
const DWL_S = {'4x8': [1.2192, 2.4384, 0], '4x10': [1.2192, 3.048, 0], '4x12': [1.2192, 3.6576, 0], '1.2x2.4': [1.2, 2.4, 1], '1.2x2.5': [1.2, 2.5, 1], '1.2x2.6': [1.2, 2.6, 1]};
function dwlCnt(len, sp){ return Math.ceil(Math.round(len / sp * 1e6) / 1e6) + 1; }
function dwlScrews(sz, f24, ceil){
  const s = DWL_S[sz], w = s[0], h = s[1], fr = s[2] ? (f24 ? 0.6 : 0.4) : (f24 ? 0.6096 : 0.4064);
  if(ceil) return dwlCnt(h, fr) * dwlCnt(w, 0.3048);          // long side across joists, screws 12 in along each joist
  return dwlCnt(w, fr) * dwlCnt(h, f24 ? 0.3048 : 0.4064);    // vertical on studs, screws 16 in (16 in framing) or 12 in (24 in framing)
}
function dwlCalc(){
  if(!$('dwlL')) return;
  const ids = ['dwlWa', 'dwlCa', 'dwlTa', 'dwlSw', 'dwlSc', 'dwlSt', 'dwlScr', 'dwlCost'], msg = $('dwlMsg');
  const ft = $('dwlU').value !== 'm', k = ft ? 0.3048 : 1, k2 = k * k;
  const L = b4In('dwlL'), W = b4In('dwlW'), H = b4In('dwlH'), O = b4In('dwlO'), wst = b4In('dwlWs'), pr = b4In('dwlPr');
  if(!(L > 0) || !(W > 0) || !(H > 0) || !(O >= 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(wst >= 0 && wst <= 50)) return b4Fail(ids, msg, 'w');
  const wallG = 2 * (L + W) * H; if(O >= wallG) return b4Fail(ids, msg, 'o');
  b4Ok(msg);
  const wall = wallG - O, ceil = $('dwlC').value === 'y' ? L * W : 0, sz = $('dwlS').value, f24 = $('dwlF').value === '24';
  const sa = DWL_S[sz][0] * DWL_S[sz][1] / k2, m = 1 + wst / 100;
  const sw = Math.ceil(Math.round(wall * m / sa * 1e6) / 1e6), sc = ceil > 0 ? Math.ceil(Math.round(ceil * m / sa * 1e6) / 1e6) : 0, st = sw + sc;
  const scr = sw * dwlScrews(sz, f24, false) + sc * dwlScrews(sz, f24, true);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x), u = ft ? '\u00a0ft²' : '\u00a0m²';
  setT('dwlWa', F(wall, ft ? 0 : 2) + u); setT('dwlCa', F(ceil, ft ? 0 : 2) + u); setT('dwlTa', F(wall + ceil, ft ? 0 : 2) + u);
  setT('dwlSw', F(sw, 0)); setT('dwlSc', F(sc, 0)); setT('dwlSt', F(st, 0)); setT('dwlScr', F(scr, 0)); setT('dwlCost', F(st * pr, 2));
}
[['dwl', dwlCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 45 (15 Dec 2026): asphalt calculator (tons = yd2 x in x lb/yd2/in / 2000, TDOT IB 19-19; 110 typical, 112 IDOT, 106 TDOT dense, 88 OGFC; screed 1.25x dense, 1.15x open-graded, Asphalt Institute) ===== */
function hmaTons(yd2, inch, rate){ return yd2 * inch * rate / 2000; }
function hmaCalc(){
  if(!$('hmaL')) return;
  const ids = ['hmaA', 'hmaV', 'hmaN', 'hmaTon', 'hmaTm', 'hmaCov', 'hmaScr', 'hmaCost'], msg = $('hmaMsg');
  const ft = $('hmaU').value !== 'm', L = b4In('hmaL'), W = b4In('hmaW'), T = b4In('hmaT'), w = b4In('hmaWs'), pr = b4In('hmaPr');
  if(!(L > 0) || !(W > 0) || !(T > 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(w >= 0 && w <= 50)) return b4Fail(ids, msg, 'w');
  const sel = $('hmaR').value, rate = sel === 'c' ? b4In('hmaC') : +sel;
  if(!(rate >= 50 && rate <= 200)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const ft2 = ft ? L * W : L * W / 0.09290304, yd2 = ft2 / 9, inch = ft ? T : T / 2.54;
  const net = hmaTons(yd2, inch, rate), tons = net * (1 + w / 100), tm = tons * 0.90718474, yd3 = yd2 * inch / 36;
  const scr = T * (sel === '88' ? 1.15 : 1.25);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  if(ft){
    setT('hmaA', F(ft2, 0) + '\u00a0ft² (' + F(yd2, 2) + '\u00a0yd²)'); setT('hmaV', F(yd3, 2) + '\u00a0yd³');
    setT('hmaCov', F(2000 / (rate * inch), 2) + '\u00a0yd² / ton'); setT('hmaScr', F(scr, 2) + '\u00a0in');
  } else {
    setT('hmaA', F(L * W, 2) + '\u00a0m²'); setT('hmaV', F(yd3 * 0.764554857984, 2) + '\u00a0m³');
    setT('hmaCov', F(2204.62262185 / (rate * inch) * 0.83612736, 2) + '\u00a0m² / t'); setT('hmaScr', F(scr, 1) + '\u00a0cm');
  }
  setT('hmaN', F(net, 2) + ' US tons'); setT('hmaTon', F(tons, 2) + ' US tons'); setT('hmaTm', F(tm, 2) + '\u00a0t');
  setT('hmaCost', pr > 0 ? F((ft ? tons : tm) * pr, 2) : '—');
}
[['hma', hmaCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 46 (15 Dec 2026): carpet calculator (roll-width strip layout: both directions tried, fewest roll length wins; seams, offcut, cost, underlay) - method note ===== */
const CPT_R = {'12ft': 3.6576, '13.5ft': 4.1148, '15ft': 4.572, '4m': 4, '5m': 5};
function cptLay(L, W, R){   // strips run along L and cover W; metres
  const n = Math.ceil(Math.round(W / R * 1e6) / 1e6);
  return {n: n, run: L, len: n * L};
}
function cptCalc(){
  if(!$('cptL')) return;
  const ids = ['cptA', 'cptDir', 'cptSeam', 'cptLen', 'cptBuy', 'cptWst', 'cptCost', 'cptPad'], msg = $('cptMsg');
  const ft = $('cptU').value !== 'm', k = ft ? 0.3048 : 1, Li = b4In('cptL'), Wi = b4In('cptW'), al = b4In('cptWs'), pr = b4In('cptPr');
  if(!(Li > 0) || !(Wi > 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(al >= 0 && al <= 50)) return b4Fail(ids, msg, 'w');
  b4Ok(msg);
  const L = Li * k, W = Wi * k, R = CPT_R[$('cptR').value];
  const a = cptLay(L, W, R), b = cptLay(W, L, R), best = (b.len < a.len - 1e-9) ? b : a;
  const len = best.len * (1 + al / 100), buy = len * R, floor = L * W;
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  const YD = 0.83612736, area = x => ft ? F(x / 0.09290304, 0) + '\u00a0ft² (' + F(x / YD, 2) + '\u00a0yd²)' : F(x, 2) + '\u00a0m²';
  const lin = x => ft ? F(x / 0.3048, 2) + '\u00a0ft' : F(x, 2) + '\u00a0m';
  setT('cptA', area(floor)); setT('cptDir', F(best.n, 0) + ' × ' + lin(best.run)); setT('cptSeam', F(best.n - 1, 0));
  setT('cptLen', lin(len)); setT('cptBuy', area(buy)); setT('cptWst', F((buy - floor) / buy * 100, 1) + '\u00a0%');
  setT('cptCost', pr > 0 ? F((ft ? buy / YD : buy) * pr, 2) : '—'); setT('cptPad', area(floor * (1 + al / 100)));
}
[['cpt', cptCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 47 (15 Dec 2026): sod / turf calculator (area + extra -> pieces of the chosen size, pallets, cost) - method note ===== */
const SOD_P = {'slab': 8 / 3, 'roll10': 10, 'roll1m': 1 / 0.09290304};   // piece area in ft²
let SOD_LASTU = null;
function sodPieces(area, piece){ return Math.ceil(Math.round(area / piece * 1e6) / 1e6); }
function sodCalc(){
  if(!$('sodL')) return;
  const ids = ['sodA', 'sodN', 'sodPc', 'sodPal', 'sodCost'], msg = $('sodMsg');
  if(SOD_LASTU === null && pageLangCode() !== 'en' && $('sodU').value === 'ft' && $('sodL').value === '30' && $('sodW').value === '20'){
    $('sodU').value = 'm'; $('sodL').value = '10'; $('sodW').value = '6'; $('sodP').value = 'roll1m'; $('sodPl').value = '50'; SOD_LASTU = false;   // metric markets open in m²
  }
  const ft = $('sodU').value !== 'm', pl = $('sodPl');
  if(SOD_LASTU !== null && SOD_LASTU !== ft){ if(ft && pl.value === '50') pl.value = '450'; else if(!ft && pl.value === '450') pl.value = '50'; }
  SOD_LASTU = ft;
  const L = b4In('sodL'), W = b4In('sodW'), al = b4In('sodWs'), pal = b4In('sodPl'), pr = b4In('sodPr');
  if(!(L > 0) || !(W > 0) || !(pr >= 0) || !(pal >= 0)) return b4Fail(ids, msg, 'x');
  if(!(al >= 0 && al <= 50)) return b4Fail(ids, msg, 'w');
  b4Ok(msg);
  const SQ = 0.09290304, A = L * W, N = A * (1 + al / 100), piece = SOD_P[$('sodP').value] * (ft ? 1 : SQ);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  const area = x => ft ? F(x, 0) + '\u00a0ft² (' + F(x * SQ, 2) + '\u00a0m²)' : F(x, 2) + '\u00a0m² (' + F(x / SQ, 0) + '\u00a0ft²)';
  setT('sodA', area(A)); setT('sodN', area(N)); setT('sodPc', F(sodPieces(N, piece), 0));
  setT('sodPal', pal > 0 ? F(sodPieces(N, pal), 0) + ' (' + F(N / pal, 2) + ')' : '—');
  setT('sodCost', pr > 0 ? F(N * pr, 2) : '—');
}
[['sod', sodCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 48 (15 Dec 2026): siding calculator (walls + gable triangles - openings, + waste -> ft²/m² and squares of 100 ft²) - method note ===== */
let SDG_INIT = false;
function sdgCalc(){
  if(!$('sdgL')) return;
  if(!SDG_INIT){
    SDG_INIT = true;
    if(pageLangCode() !== 'en' && $('sdgU').value === 'ft' && $('sdgL').value === '40' && $('sdgW').value === '30' && $('sdgH').value === '9'){
      $('sdgU').value = 'm'; $('sdgL').value = '12'; $('sdgW').value = '9'; $('sdgH').value = '2.8'; $('sdgGr').value = '2'; $('sdgO').value = '15';   // metric markets open in m
    }
  }
  const ids = ['sdgWa', 'sdgGa', 'sdgNet', 'sdgOrd', 'sdgSq', 'sdgCost'], msg = $('sdgMsg');
  const ft = $('sdgU').value !== 'm', L = b4In('sdgL'), W = b4In('sdgW'), H = b4In('sdgH'), g = +$('sdgG').value, rise = b4In('sdgGr'), op = b4In('sdgO'), al = b4In('sdgWs'), pr = b4In('sdgPr');
  if(!(L > 0) || !(W > 0) || !(H > 0) || !(rise >= 0) || !(op >= 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(al >= 0 && al <= 50)) return b4Fail(ids, msg, 'w');
  const wall = 2 * (L + W) * H, gab = g * W * rise / 2, net = wall + gab - op;
  if(!(net > 0)) return b4Fail(ids, msg, 'o');
  b4Ok(msg);
  const SQ = 0.09290304, ord = net * (1 + al / 100), sq = ft ? ord / 100 : ord / (100 * SQ);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  const area = x => ft ? F(x, 0) + '\u00a0ft² (' + F(x * SQ, 2) + '\u00a0m²)' : F(x, 2) + '\u00a0m² (' + F(x / SQ, 0) + '\u00a0ft²)';
  setT('sdgWa', area(wall)); setT('sdgGa', area(gab)); setT('sdgNet', area(net)); setT('sdgOrd', area(ord));
  setT('sdgSq', F(Math.ceil(Math.round(sq * 1e6) / 1e6), 0) + ' (' + F(sq, 2) + ')');
  setT('sdgCost', pr > 0 ? F(ft ? sq * pr : ord * pr, 2) : '—');
}
[['sdg', sdgCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 49 (15 Dec 2026): grout calculator (Mapei TDS formula (A+B)/(A×B) × C × D × factor = kg/m²; bags, coverage per bag, cost; US units on the English page) ===== */
let GRT_INIT = false;
function grtCalc(){
  if(!$('grtA')) return;
  if(!GRT_INIT){
    GRT_INIT = true;
    if(pageLangCode() === 'en' && $('grtU').value === 'mm' && $('grtA').value === '300' && $('grtS').value === '12'){
      $('grtU').value = 'in'; $('grtA').value = '12'; $('grtB').value = '12'; $('grtC').value = '0.375'; $('grtD').value = '0.125'; $('grtS').value = '100'; $('grtBag').value = '10';   // US units on the English page
    }
  }
  const ids = ['grtQ', 'grtNet', 'grtTot', 'grtBags', 'grtCov', 'grtCost'], msg = $('grtMsg');
  const us = $('grtU').value === 'in', A = b4In('grtA'), B = b4In('grtB'), C = b4In('grtC'), D = b4In('grtD'), S = b4In('grtS'), k = b4In('grtK'), al = b4In('grtWs'), bag = b4In('grtBag'), pr = b4In('grtPr');
  if(!(A > 0) || !(B > 0) || !(C > 0) || !(D > 0) || !(S > 0) || !(k > 0) || !(bag > 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(al >= 0 && al <= 50)) return b4Fail(ids, msg, 'w');
  const IN = 25.4, SQ = 0.09290304, LB = 0.45359237, mm = us ? IN : 1;
  const a = A * mm, b = B * mm, c = C * mm, d = D * mm;
  if(d >= Math.min(a, b)) return b4Fail(ids, msg, 'j');
  b4Ok(msg);
  const q = (a + b) / (a * b) * c * d * k;            // kg per m²
  const m2 = us ? S * SQ : S, net = q * m2, tot = net * (1 + al / 100), bagKg = us ? bag * LB : bag, n = Math.ceil(Math.round(tot / bagKg * 1e6) / 1e6);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, dd) => new Intl.NumberFormat(loc, {minimumFractionDigits: dd, maximumFractionDigits: dd}).format(x);
  const mass = x => us ? F(x / LB, 2) + '\u00a0lb (' + F(x, 2) + '\u00a0kg)' : F(x, 2) + '\u00a0kg';
  setT('grtQ', us ? F(q * SQ * 100 / LB, 2) + '\u00a0lb / 100\u00a0ft² (' + F(q, 3) + '\u00a0kg/m²)' : F(q, 3) + '\u00a0kg/m²');
  setT('grtNet', mass(net)); setT('grtTot', mass(tot)); setT('grtBags', F(n, 0));
  setT('grtCov', us ? F(bagKg / q / SQ, 1) + '\u00a0ft²' : F(bagKg / q, 2) + '\u00a0m²');
  setT('grtCost', pr > 0 ? F(n * pr, 2) : '—');
}
[['grt', grtCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 50 (15 Dec 2026): attic insulation calculator (ENERGY STAR R-value to add by US climate zone; PNNL/DOE settled R per inch and settling for loose fill) ===== */
const INS_T = {'1': [30, 25, 13], '2': [49, 38, 13], '3': [49, 38, 19], '4ab': [60, 49, 19], '4c56': [60, 49, 30], '78': [60, 49, 38]};   // [uninsulated attic, attic with 3-4 in, floor]
const INS_M = {'cel': [3.2, 3.8, 0.20], 'fg': [2.2, 2.7, 0.04], 'rw': [3.0, 3.3, 0.04]};   // settled R per inch min, max; settling (upper)
const INS_RSI = 0.1761;
const INS_X = {'lfg': 2.5, 'rw': 2.8, 'cel': 3.7, 'ver': 2.7, 'bat': 3.2};   // ENERGY STAR DIY checks: existing insulation R per inch by type
let INS_INIT = false;
function insCalc(){
  if(!$('insA')) return;
  if(!INS_INIT){
    INS_INIT = true;
    if(pageLangCode() !== 'en' && $('insU').value === 'ft' && $('insA').value === '1000'){ $('insU').value = 'm'; $('insA').value = '100'; if($('insXd').value === '4') $('insXd').value = '10'; if($('insXr').value === '11') $('insXr').value = '1.9'; }   // metric markets
  }
  const ids = ['insEx', 'insR', 'insD', 'insI', 'insBags', 'insCost', 'insFl'], msg = $('insMsg');
  const m = $('insU').value === 'm', z = $('insZ').value, e = $('insE').value, A = b4In('insA'), bc = b4In('insBc'), rc = b4In('insRc'), pr = b4In('insPr');
  if(!(A > 0) || !(bc >= 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  let ex = 0;   // existing R (US units)
  if(e === 'meas'){ const d = b4In('insXd'); if(!(d >= 0)) return b4Fail(ids, msg, 'm'); ex = (m ? d / 2.54 : d) * INS_X[$('insXt').value]; }
  else if(e === 'rv'){ const r = b4In('insXr'); if(!(r > 0)) return b4Fail(ids, msg, 'r'); ex = m ? r / INS_RSI : r; }
  let R, fl = null;
  if(z === 'c'){
    if(!(rc > 0)) return b4Fail(ids, msg, 'c');
    if(e === 'some') return b4Fail(ids, msg, 'e');
    R = (m ? rc / INS_RSI : rc) - ex;
  } else {
    const t = INS_T[z]; fl = t[2];
    R = e === 'some' ? t[1] : t[0] - ex;
  }
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  const rv = r => 'R\u2011' + F(r, Number.isInteger(Math.round(r * 100) / 100) ? 0 : 1) + ' (RSI ' + F(r * INS_RSI, 2) + ')';
  setT('insEx', e === 'meas' || e === 'rv' ? rv(ex) : '—');
  setT('insFl', fl ? rv(fl) : '—');
  if(!(R > 0.05)) return b4Fail(['insR', 'insD', 'insI', 'insBags', 'insCost'], msg, 'done');
  b4Ok(msg);
  const mt = INS_M[$('insM').value];
  const dep = (a, b) => m ? F(a * 2.54, 0) + '–' + F(b * 2.54, 0) + (pageLangCode() === 'ru' ? '\u00a0см' : '\u00a0cm') : F(a, 1) + '–' + F(b, 1) + '\u00a0in';
  const lo = R / mt[1], hi = R / mt[0], bags = bc > 0 ? Math.ceil(Math.round(A / bc * 1e6) / 1e6) : 0;
  setT('insR', rv(R)); setT('insD', dep(lo, hi)); setT('insI', dep(lo / (1 - mt[2]), hi / (1 - mt[2])));
  setT('insBags', bags ? F(bags, 0) : '—');
  setT('insCost', bags && pr > 0 ? F(bags * pr, 2) : '—');
}
[['ins', insCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 51 (15 Dec 2026): Saudi electricity bill calculator (Saudi Energy adjusted tariff from 1 Jan 2027: consumption tariff by category + fixed tariff by breaker capacity, pro-rated fixed × days ÷ 30, prices exclude 15 % VAT; current residential tariff 18 / 30 halalas for comparison) ===== */
const SEB_R = {   // [halalas/kWh up to the threshold, halalas/kWh above, threshold kWh/month (0 = single slab), fixed SAR/month by breaker band]
  'res': [21, 33, 6000, [70, 80, 90, 100]],
  'com': [25, 35, 6000, [350, 500, 700, 900]],
  'ind': [23, 23, 0, [350, 500, 700, 900]],
  'agr': [19, 23, 6000, [140, 160, 180, 200]],
  'cha': [17, 21, 6000, [140, 160, 180, 200]],
  'gov': [35, 35, 0, [350, 500, 700, 900]]
};
const SEB_OLD = [18, 30, 6000];   // current residential consumption tariff (halalas/kWh), Saudi Energy CT1
const SEB_VAT = 0.15;
function sebSlab(k, a, b, t){ return (t > 0 && k > t ? t * a + (k - t) * b : k * a) / 100; }
function sebCalc(){
  if(!$('sebK')) return;
  const ids = ['sebE', 'sebF', 'sebV', 'sebT', 'sebPk', 'sebO', 'sebI'], msg = $('sebMsg');
  const c = $('sebC').value, k = b4In('sebK'), d = b4In('sebD'), mf = b4In('sebM'), band = parseInt($('sebB').value, 10) - 1;
  if(!(k >= 0) || !(d > 0) || !(mf >= 0) || !SEB_R[c]) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const r = SEB_R[c];
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, n) => new Intl.NumberFormat(loc, {minimumFractionDigits: n, maximumFractionDigits: n}).format(x);
  const E = sebSlab(k, r[0], r[1], r[2]), Fx = r[3][band] * d / 30, V = (E + Fx) * SEB_VAT, T = E + Fx + V;
  setT('sebE', F(E, 2)); setT('sebF', F(Fx, 2)); setT('sebV', F(V, 2)); setT('sebT', F(T, 2));
  setT('sebPk', k > 0 ? F(T / k * 100, 1) : '—');
  if(c === 'res'){
    const O = (sebSlab(k, SEB_OLD[0], SEB_OLD[1], SEB_OLD[2]) + mf) * (1 + SEB_VAT);
    setT('sebO', F(O, 2)); setT('sebI', (T - O >= 0 ? '+' : '−') + F(Math.abs(T - O), 2));
  } else { setT('sebO', '—'); setT('sebI', '—'); }
}
[['seb', sebCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 52 (15 Dec 2026): SIP calculator (AMFI Mutual Funds Sahi Hai method: SIP FV = P[(1+i)^n-1](1+i)/i with i = annual rate / 12, instalment at the start of each month; step-up raises the monthly SIP once a year; lumpsum FV = L(1+r)^years; optional inflation discount) ===== */
function sipFV(P, i, months, step){
  let fv = 0, inv = 0;
  for(let m = 0; m < months; m++){
    const a = P * Math.pow(1 + step, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, months - m);
  }
  return [fv, inv];
}
function sipCalc(){
  if(!$('sipP')) return;
  const ids = ['sipI', 'sipG', 'sipV', 'sipF', 'sipD', 'sipReal', 'sipX'], msg = $('sipMsg');
  const P = b4In('sipP'), r = b4In('sipR'), y = b4In('sipY'), s = b4In('sipS'), L = b4In('sipL'), inf = b4In('sipN');
  if(!(P >= 0) || !(L >= 0) || !(P + L > 0) || !(r >= 0 && r <= 100) || !(y >= 1 && y <= 60 && Math.round(y) === y) || !(s >= 0 && s <= 100) || !(inf >= 0 && inf <= 50)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const n = y * 12, i = r / 1200;
  const [fv, inv] = sipFV(P, i, n, s / 100), [fv0] = sipFV(P, i, n, 0);
  const lump = L * Math.pow(1 + r / 100, y);
  const V = fv + lump, I = inv + L, V0 = fv0 + lump;
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  setT('sipI', F(I, 0)); setT('sipG', F(V - I, 0)); setT('sipV', F(V, 0));
  setT('sipF', s > 0 ? F(V0, 0) : '—'); setT('sipD', s > 0 ? '+' + F(V - V0, 0) : '—');
  setT('sipReal', inf > 0 ? F(V / Math.pow(1 + inf / 100, y), 0) : '—');
  setT('sipX', I > 0 ? F(V / I, 2) + '×' : '—');
}
[['sip', sipCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 53 (15 Dec 2026): India GST calculator (CBIC Notification 9/2025-Central Tax (Rate), in force 22 Sep 2025: central tax 2.5 / 9 / 20 / 1.5 % on intra-State supplies = half of the 5 / 18 / 40 / 3 % GST, matching state tax; IGST = CGST + SGST on inter-State supplies; add GST to a net price or extract it from an inclusive price) ===== */
function gstCalc(){
  if(!$('gstA')) return;
  const ids = ['gstN', 'gstG', 'gstCg', 'gstSg', 'gstIg', 'gstTot'], msg = $('gstMsg');
  const A = b4In('gstA'), sel = $('gstR').value, r = sel === 'c' ? b4In('gstC') : parseFloat(sel), mode = $('gstM').value, inter = $('gstT').value === 'inter';
  if(!(A >= 0) || !(r >= 0 && r <= 100)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const N = mode === 'rem' ? A / (1 + r / 100) : A, G = N * r / 100, T = N + G;
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const F = x => new Intl.NumberFormat(loc, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x);
  setT('gstN', F(N)); setT('gstG', F(G)); setT('gstTot', F(T));
  setT('gstCg', inter ? '—' : F(G / 2)); setT('gstSg', inter ? '—' : F(G / 2)); setT('gstIg', inter ? F(G) : '—');
}
[['gst', gstCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 54 (15 Dec 2026): EMI calculator with prepayment and yearly repayment schedule (equated monthly instalment, reducing balance: EMI = P·r·(1+r)^n / ((1+r)^n − 1), r = annual rate ÷ 12 ÷ 100; part-payments one-time / monthly / yearly reduce the tenure or the EMI; RBI KFS circular 15 Apr 2024 defines EMI; RBI Pre-payment Charges Directions 2025: no charge on floating-rate non-business loans to individuals sanctioned from 1 Jan 2026) ===== */
function emiCalc(){
  if(!$('emiP')) return;
  const ids = ['emiE', 'emiI', 'emiT', 'emiIP', 'emiSv', 'emiN', 'emiE2'], msg = $('emiMsg'), body = $('emiSchB');
  const P = b4In('emiP'), R = b4In('emiR'), Y = b4In('emiY'), Mo = b4In('emiMo'), X = b4In('emiX'), S = b4In('emiS');
  const F = $('emiF').value, O = $('emiO').value, n = Math.round(Y * 12 + Mo);
  if(!(P > 0) || !(R >= 0 && R <= 50) || !(Y >= 0 && Y <= 40 && Mo >= 0 && Mo <= 11) || !(n >= 1) || !(X >= 0) || !(S >= 1 && S <= 480 && Number.isInteger(S))){
    if(body) body.innerHTML = '';
    return b4Fail(ids, msg, 'x');
  }
  b4Ok(msg);
  const r = R / 1200, emiOf = (b, k) => r === 0 ? b / k : b * r * Math.pow(1 + r, k) / (Math.pow(1 + r, k) - 1);
  const E = emiOf(P, n), I0 = E * n - P;
  let bal = P, e = E, I = 0, m = 0, e1 = null, yP = 0, yI = 0, yX = 0;
  const rows = [];
  while(bal > 1e-6 && m < n){
    m++;
    const i = bal * r; let p = e - i; if(p > bal) p = bal;
    bal -= p; I += i; yP += p; yI += i;
    if(X > 0 && bal > 1e-6 && ((F === 'o' && m === S) || (F === 'm' && m >= S) || (F === 'y' && m >= S && (m - S) % 12 === 0))){
      const pp = Math.min(X, bal); bal -= pp; yX += pp;
      if(O === 'e' && bal > 1e-6 && n - m > 0){ e = emiOf(bal, n - m); if(e1 === null) e1 = e; }
    }
    if(m % 12 === 0 || bal <= 1e-6 || m === n){ rows.push([Math.ceil(m / 12), yP, yI, yX, Math.max(bal, 0)]); yP = yI = yX = 0; }
  }
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const f0 = x => new Intl.NumberFormat(loc, {maximumFractionDigits: 0}).format(Math.round(x));
  const out = $('emiN'), pr = new Intl.PluralRules(lc === 'ar' ? 'ar' : lc);
  const word = (spec, k) => { const m = {}; (spec || '').split('|').forEach(x => { const j = x.indexOf(':'); if(j > 0) m[x.slice(0, j)] = x.slice(j + 1); else m.other = x; }); return m[pr.select(k)] || m.other || ''; };
  const dur = k => { const a = Math.floor(k / 12), b = k % 12; return (a ? a + ' ' + word(out.dataset.y, a) : '') + (a && b ? ' ' : '') + (b ? b + ' ' + word(out.dataset.m, b) : '') || '0 ' + word(out.dataset.m, 0); };
  setT('emiE', f0(E)); setT('emiI', f0(I0)); setT('emiT', f0(P + I0));
  setT('emiIP', f0(I)); setT('emiSv', f0(Math.max(I0 - I, 0))); setT('emiN', dur(m));
  setT('emiE2', f0(e1 === null ? E : e1));
  if(body) body.innerHTML = rows.map(w => '<tr><td>' + w[0] + '</td>' + w.slice(1).map(v => '<td dir="ltr">' + f0(v) + '</td>').join('') + '</tr>').join('');
}
[['emi', emiCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 55 (15 Dec 2026): India income tax calculator, tax year 2026-27 (FY 2026-27): new regime s.202 Income-tax Act 2025 slabs 0/5/10/15/20/25/30 % at 4/8/12/16/20/24 lakh, standard deduction 75,000 (salaried), rebate up to 60,000 for residents with total income ≤ 12 lakh plus marginal relief; old regime 2.5/3/5 lakh basic exemption by age, 5/20/30 %, standard deduction 50,000, rebate 12,500 ≤ 5 lakh; surcharge 10/15/25 % (old 37 % above 5 crore) with marginal relief; cess 4 % — Finance Bill 2026 memorandum, incometax.gov.in, PIB 2024/2025 ===== */
function itxSlab(ti, sl){ let t = 0, lo = 0; for(const [up, r] of sl){ if(ti > lo) t += (Math.min(ti, up) - lo) * r; lo = up; } return t; }
function itxSur(ti, tax, sl, old){
  const steps = [[5e6, 0.10], [1e7, 0.15], [2e7, 0.25]].concat(old ? [[5e7, 0.37]] : []);
  let rate = 0, th = 0, rPrev = 0;
  for(const [t, r] of steps){ if(ti > t){ rPrev = rate; rate = r; th = t; } }
  if(!rate) return 0;
  const s = tax * rate, base = itxSlab(th, sl), cap = base * (1 + rPrev) + (ti - th);
  return Math.max(0, Math.min(s, cap - tax));
}
function itxCalc(){
  if(!$('itxG')) return;
  const ids = ['itxNT', 'itxNX', 'itxOT', 'itxOX', 'itxBest', 'itxMo', 'itxEr'], msg = $('itxMsg');
  const G = b4In('itxG'), D = b4In('itxD'), sal = $('itxS').value === 'sal', age = $('itxA').value, res = $('itxR').value === 'res';
  if(!(G >= 0) || !(D >= 0) || G > 1e10) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const NEW = [[4e5, 0], [8e5, 0.05], [12e5, 0.10], [16e5, 0.15], [20e5, 0.20], [24e5, 0.25], [Infinity, 0.30]];
  const ex = !res ? 25e4 : (age === '80' ? 5e5 : (age === '60' ? 3e5 : 25e4));
  const OLD = ex === 5e5 ? [[5e5, 0], [10e5, 0.20], [Infinity, 0.30]] : [[ex, 0], [5e5, 0.05], [10e5, 0.20], [Infinity, 0.30]];
  const tN = Math.max(0, G - (sal ? Math.min(75000, G) : 0)), tO = Math.max(0, G - (sal ? Math.min(50000, G) : 0) - D);
  const sN = itxSlab(tN, NEW); let xN = sN;
  if(res){ if(tN <= 12e5) xN = Math.max(0, sN - 60000); else xN = Math.min(sN, tN - 12e5); }
  xN = (xN + itxSur(tN, xN, NEW, false)) * 1.04;
  let xO = itxSlab(tO, OLD);
  if(res && tO <= 5e5) xO = Math.max(0, xO - 12500);
  xO = (xO + itxSur(tO, xO, OLD, true)) * 1.04;
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const f0 = x => new Intl.NumberFormat(loc, {maximumFractionDigits: 0}).format(Math.round(x));
  setT('itxNT', f0(tN)); setT('itxNX', f0(xN)); setT('itxOT', f0(tO)); setT('itxOX', f0(xO));
  const b = $('itxBest'), d = Math.abs(Math.round(xN) - Math.round(xO));
  setT('itxBest', d < 1 ? (b.dataset.eq || '=') : ((xN < xO ? b.dataset.n : b.dataset.o) || '').replace('#X#', f0(d)));
  setT('itxMo', f0(Math.min(xN, xO) / 12));
  setT('itxEr', G > 0 ? new Intl.NumberFormat(loc, {style: 'percent', maximumFractionDigits: 2}).format(Math.min(xN, xO) / G) : '—');
}
[['itx', itxCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 56 (16 Dec 2026): Jordan income tax calculator — Income Tax Law No. 34 of 2014 as amended by Law No. 38 of 2018 (ISTD English text): art. 9 personal exemption 9,000 + dependants 9,000 + documented expenses (1,000 taxpayer, 1,000 spouse, 1,000 per child up to 3,000), total cap 23,000; art. 11(A) 5/10/15/20 % per 5,000, 25 % to 1,000,000, 30 % above; art. 11(E) amounts reduced to the nearest dinar; art. 11(F)(1)(f) national contribution 1 % of taxable income above 200,000 ===== */
function jotSlab(ti){ const sl = [[5000, 0.05], [10000, 0.10], [15000, 0.15], [20000, 0.20], [1e6, 0.25], [Infinity, 0.30]]; let t = 0, lo = 0; for(const [up, r] of sl){ if(ti > lo) t += (Math.min(ti, up) - lo) * r; lo = up; } return t; }
function jotCalc(){
  if(!$('jotG')) return;
  const ids = ['jotT', 'jotX', 'jotNC', 'jotTot', 'jotM', 'jotNet', 'jotEr'], msg = $('jotMsg');
  const g = b4In('jotG'), E = b4In('jotE'), per = $('jotP').value === 'm' ? 12 : 1, dep = $('jotD').value === 'y';
  if(!(g >= 0) || !(E >= 0) || g > 1e9) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const G = g * per, eMax = dep ? 5000 : 1000;
  const ex = Math.min(23000, 9000 + (dep ? 9000 : 0) + Math.min(E, eMax));
  const T = Math.floor(Math.max(0, G - ex));
  const X = Math.floor(jotSlab(T)), NC = Math.floor(Math.max(0, T - 200000) * 0.01), tot = X + NC;
  const lc = pageLangCode(), loc = lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' ? 'en-US' : nwLoc());
  const f0 = x => new Intl.NumberFormat(loc, {maximumFractionDigits: 0}).format(x);
  const f2 = x => new Intl.NumberFormat(loc, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x);
  setT('jotT', f0(T)); setT('jotX', f0(X)); setT('jotNC', f0(NC)); setT('jotTot', f0(tot));
  setT('jotM', f2(tot / 12)); setT('jotNet', f0(G - tot));
  setT('jotEr', G > 0 ? new Intl.NumberFormat(loc, {style: 'percent', maximumFractionDigits: 2}).format(tot / G) : '—');
}
[['jot', jotCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* Updated 1 Jan 2027 to Finance Law 60-26 for 2027 (BO 7568 bis, 11 Dec 2026): tax-free to 60,000; 10% to 80,000 (6,000); 20% to 100,000 (14,000); 34% to 180,000 (28,000); 37% above (33,400); professional expenses 45% capped at 35,000; family reduction 700 per person up to 4,200. Original note follows. */
/* ===== Batch 57 (16 Dec 2026; updated 1 Jan 2027 for LF 2027, loi 60-26, BO 7568 bis of 11 Dec 2026): Morocco income tax (IR) on salaries — 2027 transitional barème (0 % to 60,000; 10 % to 80,000; 20 % to 100,000; 34 % to 180,000; 37 % above), family reduction 700 MAD per person up to 4,200 (art. 74-I as amended by LF 2027), professional expenses 45 % capped at 35,000 for all salaries (art. 59-I as amended by LF 2027), CNSS employee 4.48 % capped at 6,000 MAD/month and AMO 2.26 % (CLEISS, rates at 1 Jan 2024) ===== */
function mirBareme(n){ const b = [[60000, 0, 0], [80000, 0.10, 6000], [100000, 0.20, 14000], [180000, 0.34, 28000], [Infinity, 0.37, 33400]]; /* 2027 scale: LF 60-26, CGI art. 247-XXXXVII */ for(const [up, r, d] of b){ if(n <= up) return Math.max(0, n * r - d); } return 0; }
function mirCalc(){
  if(!$('mirG')) return;
  const ids = ['mirCn', 'mirAm', 'mirFp', 'mirSni', 'mirIr', 'mirNet', 'mirEr'], msg = $('mirMsg');
  const g = b4In('mirG'), n = Math.round(b4In('mirK')), per = $('mirP').value === 'y' ? 1 : 12;
  if(!(g >= 0) || !(n >= 0) || n > 20 || g > 1e9) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const G = g * per, mo = G / 12;
  const cn = Math.min(mo, 6000) * 0.0448 * 12, am = G * 0.0226;
  const fp = Math.min(G * 0.45, 35000); /* LF 2027: 45% for all salaries, cap 35,000 (CGI art. 59-I) */
  const sni = Math.max(0, G - fp - cn - am);
  const ir = Math.max(0, mirBareme(sni) - Math.min(700 * n, 4200)); /* LF 2027: 700 per dependant, cap 4,200 (art. 74-I) */
  const lc = pageLangCode(), loc = lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' ? 'en-US' : nwLoc());
  const d = per === 12 ? 12 : 1;
  const f2 = x => new Intl.NumberFormat(loc, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(x / d);
  setT('mirCn', f2(cn)); setT('mirAm', f2(am)); setT('mirFp', f2(fp)); setT('mirSni', f2(sni)); setT('mirIr', f2(ir)); setT('mirNet', f2(G - cn - am - ir));
  setT('mirEr', G > 0 ? new Intl.NumberFormat(loc, {style: 'percent', maximumFractionDigits: 2}).format(ir / G) : '—');
}
[['mir', mirCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 58 (16 Dec 2026): India gratuity calculator — Code on Social Security 2020 s.53 (in force 21 Nov 2025): 15 days' wages per completed year or part over six months, monthly rate ÷ 26 × 15; 5 years' continuous service (not needed on death/disablement or end of fixed term); s.2(88) wages = basic + DA + retaining allowance, excluded allowances above one-half of all remuneration added back; Ministry of Labour FAQs (25.10.2026): fixed-term employees after one year, ceiling ₹20 lakh ===== */
function gtyCalc(){
  if(!$('gtyB')) return;
  const ids = ['gtyW', 'gtyYc', 'gtyG', 'gtySt'], msg = $('gtyMsg');
  const B = b4In('gtyB'), X = b4In('gtyX'), Y = b4In('gtyY'), M = b4In('gtyM'), T = $('gtyT').value;
  if(!(B >= 0) || !(X >= 0) || !(Y >= 0) || !(M >= 0) || M > 11 || Y > 60 || B > 1e9 || X > 1e9) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const W = B + Math.max(0, X - 0.5 * (B + X));
  const svc = Math.floor(Y) + Math.floor(M) / 12;
  const yc = Math.floor(Y) + (Math.floor(M) > 6 ? 1 : 0);
  const ok = T === 'dth' ? svc > 0 : (T === 'fte' ? svc >= 1 : svc >= 5);
  const raw = W / 26 * 15 * yc, g = ok ? Math.min(raw, 2e6) : 0;
  const lc = pageLangCode(), loc = lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc());
  const f0 = x => new Intl.NumberFormat(loc, {maximumFractionDigits: 0}).format(Math.round(x));
  setT('gtyW', f0(W)); setT('gtyYc', new Intl.NumberFormat(loc).format(yc)); setT('gtyG', f0(g));
  const s = $('gtySt');
  setT('gtySt', (!ok ? (T === 'fte' ? s.dataset.n1 : s.dataset.n5) : (raw > 2e6 ? s.dataset.cap : s.dataset.ok)) || '');
}
[['gty', gtyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 59 (16 Dec 2026): FD (fixed / term deposit) and RD (recurring deposit) calculators — compounding per period with simple interest for the part period (SBI Reinvestment Plan: compounded quarterly; India Post RD 6.7% quarterly compounded); payout options pay simple interest (RBI deposit directions 2025: interest rounded to the nearest rupee) ===== */
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpDec(){ const lc = pageLangCode(); return lc === 'en' || lc === 'ar' || lc === 'hi' ? 0 : 2; }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function fdcCalc(){
  if(!$('fdcP')) return;
  const ids = ['fdcA', 'fdcI', 'fdcE', 'fdcQ'], msg = $('fdcMsg');
  const P = b4In('fdcP'), r = b4In('fdcR') / 100, Y = b4In('fdcY'), M = b4In('fdcM'), D = b4In('fdcD'), C = $('fdcC').value;
  const t = Y + M / 12 + D / 365;
  if(!(P > 0) || !(r >= 0) || r > 1 || !(Y >= 0) || !(M >= 0) || !(D >= 0) || Y > 50 || M > 11 || D > 365 || !(t > 0) || P > 1e12) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const K = {m: 12, q: 4, h: 2, y: 1}[C];
  let A, per = '—', eff;
  if(K){ const n = Math.floor(t * K + 1e-9); A = P * Math.pow(1 + r / K, n) * (1 + r * (t - n / K)); eff = Math.pow(1 + r / K, K) - 1; }
  else { A = P * (1 + r * t); eff = r; if(C === 'pq') per = dpF(P * r / 4, 2); if(C === 'pm') per = dpF(P * r / 12, 2); }
  const I = A - P;
  const q = dpDec(), rd = x => q ? Math.round(x * 100) / 100 : Math.round(x);
  setT('fdcA', dpF(C === 'pq' || C === 'pm' ? P : rd(A), q)); setT('fdcI', dpF(rd(I), q));
  setT('fdcE', new Intl.NumberFormat(dpLoc(), {style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2}).format(eff));
  setT('fdcQ', per);
}
function rdcCalc(){
  if(!$('rdcP')) return;
  const ids = ['rdcA', 'rdcI', 'rdcD'], msg = $('rdcMsg');
  const P = b4In('rdcP'), r = b4In('rdcR') / 100, Y = b4In('rdcY'), M = b4In('rdcM'), C = $('rdcC').value;
  const N = Math.round(Y * 12 + M);
  if(!(P > 0) || !(r >= 0) || r > 1 || !(Y >= 0) || !(M >= 0) || Y > 50 || M > 11 || !(N >= 1) || P > 1e10) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const step = {m: 1, q: 3, y: 12}[C] || 3;
  let bal = 0, acc = 0;
  for(let k = 1; k <= N; k++){ bal += P; acc += bal * r / 12; if(k % step === 0){ bal += acc; acc = 0; } }
  bal += acc;
  const q = dpDec(), rd = x => q ? Math.round(x * 100) / 100 : Math.round(x);
  setT('rdcA', dpF(rd(bal), q)); setT('rdcI', dpF(rd(bal - P * N), q)); setT('rdcD', dpF(P * N, q));
}
[['fdc', fdcCalc], ['rdc', rdcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 60 (16 Dec 2026): PPF and Sukanya Samriddhi (SSY) calculators — PPF Scheme 2019 (G.S.R. 915(E)) para 3, 7, 11: ₹500–₹1.5 lakh a year, interest each month on the lowest balance after the 5th, credited at year end, 15-year term; SSA Scheme 2019: girl under 10, ₹250–₹1.5 lakh a year, deposits for 15 years, maturity at 21 years, yearly interest rounded to the rupee; rates from India Post (PPF 7.1%, SSA 8.2%) ===== */
function ssvSim(P, freq, r, depYears, totYears, roundYr){
  let bal = 0, dep = 0;
  for(let y = 1; y <= totYears; y++){
    let acc = 0;
    for(let m = 1; m <= 12; m++){
      if(y <= depYears && (freq === 'm' || m === 1)){ bal += P; dep += P; }
      acc += bal * r / 12;
    }
    bal += roundYr ? Math.round(acc) : acc;
  }
  return [bal, dep];
}
function ppfCalc(){
  if(!$('ppfA')) return;
  const ids = ['ppfM', 'ppfD', 'ppfI'], msg = $('ppfMsg');
  const P = b4In('ppfA'), F = $('ppfF').value, r = b4In('ppfR') / 100, N = b4In('ppfN');
  const yr = F === 'm' ? P * 12 : P;
  if(!(P > 0) || !(r >= 0) || r > 0.5 || !(N >= 15) || N > 50 || (N - 15) % 5 !== 0) return b4Fail(ids, msg, 'x');
  if(yr < 500 || yr > 150000) return b4Fail(ids, msg, 'lim');
  b4Ok(msg);
  const [M, D] = ssvSim(P, F, r, N, N, false);
  setT('ppfM', dpF(Math.round(M))); setT('ppfD', dpF(D)); setT('ppfI', dpF(Math.round(M - D)));
}
function ssyCalc(){
  if(!$('ssyA')) return;
  const ids = ['ssyM', 'ssyD', 'ssyI', 'ssyAge'], msg = $('ssyMsg');
  const P = b4In('ssyA'), F = $('ssyF').value, r = b4In('ssyR') / 100, G = b4In('ssyG');
  const yr = F === 'm' ? P * 12 : P;
  if(!(P > 0) || !(r >= 0) || r > 0.5 || !(G >= 0) || G > 9 || G !== Math.floor(G)) return b4Fail(ids, msg, 'x');
  if(yr < 250 || yr > 150000) return b4Fail(ids, msg, 'lim');
  b4Ok(msg);
  const [M, D] = ssvSim(P, F, r, 15, 21, true);
  setT('ssyM', dpF(Math.round(M))); setT('ssyD', dpF(D)); setT('ssyI', dpF(Math.round(M - D))); setT('ssyAge', dpF(G + 21));
}
[['ppf', ppfCalc], ['ssy', ssyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});

/* ===== Batch 61 (16 Dec 2026): HRA exemption calculator (India) — Income-tax Rules 2026 rule 279 (G.S.R. 198(E), in force 1 April 2026): least of HRA received, rent paid minus one-tenth of salary, and 50% of salary in Mumbai, Kolkata, Delhi, Chennai, Hyderabad, Pune, Ahmedabad and Bengaluru (40% elsewhere); salary = basic + DA forming part of salary; old regime only (Income Tax Department FAQ) ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^hra[A-Z]/.test(e.target.id || '')) hraCalc(); }));
document.addEventListener('numera:languagechange', hraCalc); document.addEventListener('DOMContentLoaded', hraCalc);

/* ===== Batch 63 (16 Dec 2026): CTC to in-hand salary calculator (India, tax year 2026-27) — employer + employee PF 12% (Code on Social Security 2020 s.16) on basic + DA, optional cap at the EPF wage ceiling Rs 25,000 a month (from 17 Sep 2026, PIB/Labour Ministry 16 Sep 2026); gratuity provision 15/26 of a month's wages a year (s.53); professional tax <= Rs 2,500 a year (Constitution art. 276(2)), deductible only in the old regime (Income-tax Act 2025 s.19(1) Table Sl.1, s.202(2)(a)(iv)); standard deduction 75,000 new / 50,000 old (s.19); s.123 limit 1,50,000 (old); tax = itxSlab/itxSur (Batch 55) ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^ctc[A-Z]/.test(e.target.id || '')) ctcCalc(); }));
document.addEventListener('numera:languagechange', ctcCalc); document.addEventListener('DOMContentLoaded', ctcCalc);

/* ===== Batch 64 (16 Dec 2026): EPF calculator (India) — employee 12% of PF wages + optional VPF; employer 12% of which 8.33% of wages up to the ceiling goes to EPS (PIB 23 Sep 2026: max Rs 2,083 a month at the Rs 25,000 pensionable ceiling; ceiling Rs 25,000 from 17 Sep 2026, PIB 16 Sep 2026); no EPS from age 58; interest = opening balance of each month x rate/12, credited once a year (rate 8.25% for 2025-26, PIB 2 Mar 2026) ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^epf[A-Z]/.test(e.target.id || '')) epfCalc(); }));
document.addEventListener('numera:languagechange', epfCalc); document.addEventListener('DOMContentLoaded', epfCalc);

/* ===== Batch 65 (16 Dec 2026): NPS calculator (India) — contributions as % of basic + DA (central government: employee 10%, Government 14%, PFRDA "NPS for Central Government") plus any extra own amount, rising yearly; monthly compounding at return/12 with contributions at the start of each month (same as the SIP calculator); exit split per PFRDA exit amendment 19 Dec 2025: government up to 60% lump sum / at least 40% annuity, non-government up to 80% / at least 20%; small-corpus bands <= Rs 8 lakh and Rs 8-12 lakh; monthly pension = annuity amount x annuity rate / 12 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^nps[A-Z]/.test(e.target.id || '')) npsCalc(); }));
document.addEventListener('numera:languagechange', npsCalc); document.addEventListener('DOMContentLoaded', npsCalc);

/* ===== Batch 66 (16 Dec 2026): Atal Pension Yojana calculator — prescribed monthly / quarterly / half-yearly contributions by entry age (18-40) and guaranteed pension (Rs 1,000-5,000), return of corpus Rs 1.7-8.5 lakh, contributions until 60: Annex-1, APY scheme details, jansuraksha.gov.in (opened 16 Dec 2026) ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^atl[A-Z]/.test(e.target.id || '')) atlCalc(); }));
document.addEventListener('numera:languagechange', atlCalc); document.addEventListener('DOMContentLoaded', atlCalc);

/* ===== Batch 67 (16 Dec 2026): India Post small savings — MIS (7.4% a year paid monthly, 5 years, max Rs 9 lakh single / 15 lakh joint), NSC VIII (7.7% compounded yearly, paid at maturity after 5 years), KVP (7.5% compounded yearly, doubles in 115 months), SCSS (8.2% a year paid quarterly, 5 years, max Rs 30 lakh); rates: India Post savings schemes page, limits/tenures: India Post (Karnataka Circle) small savings e-book — opened 16 Dec 2026 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const id = (e.target && e.target.id) || '';
  if(/^pom[A-Z]/.test(id)) pomCalc(); else if(/^nsc[A-Z]/.test(id)) nscCalc(); else if(/^kvp[A-Z]/.test(id)) kvpCalc(); else if(/^scs[A-Z]/.test(id)) scsCalc(); }));
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { pomCalc(); nscCalc(); kvpCalc(); scsCalc(); }));

/* ===== Batch 68 (16 Dec 2026): Progress payment (interim certificate / مستخلص) calculator — this period = cumulative works + paid share of materials on site − previously certified; retention, advance recovery and other deductions as % of this period; VAT added on this period. Sources: Egypt Law 182/2018 arts 44-45 (advance recovered from payments; payments on account within 60 days of the mostakhlas), France loi 71-584 art. 1 (retenue ≤ 5% of each acompte), Germany BGB § 632a (Abschlagszahlung = value of work performed) — opened 16 Dec 2026 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^prg[A-Z]/.test(e.target.id || '')) prgCalc(); }));
document.addEventListener('numera:languagechange', prgCalc); document.addEventListener('DOMContentLoaded', prgCalc);

/* ===== Batch 69 (16 Dec 2026): SWP calculator (systematic withdrawal plan) — fixed monthly withdrawal from a corpus earning an expected yearly return (monthly rate = yearly ÷ 12), withdrawal at the end or start of each month, optional yearly step-up of the withdrawal (inflation); balance after N years, total withdrawn, returns earned, how long the money lasts, withdrawal that lasts exactly N years, withdrawal that keeps the capital; year-wise table. AMFI investor education (SWP definition) opened 16 Dec 2026 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^swp[A-Z]/.test(e.target.id || '')) swpCalc(); }));
document.addEventListener('numera:languagechange', swpCalc); document.addEventListener('DOMContentLoaded', swpCalc);

/* ===== Batch 70 (16 Dec 2026): Lakh / crore converter — Indian system (thousand, lakh = 1,00,000, crore = 100 lakh, arab = 100 crore) ⇄ international (million, billion, trillion); Indian 3-2-2 comma grouping vs 3-3-3; number in words both systems. NCERT Ganita Prakash Grade 7, ch. 1 "Large Numbers Around Us" (Indian vs American system table) opened 16 Dec 2026 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^lkc[A-Z]/.test(e.target.id || '')) lkcCalc(); }));
document.addEventListener('numera:languagechange', lkcCalc); document.addEventListener('DOMContentLoaded', lkcCalc);

/* ===== Batch 71 (16 Dec 2026): CGPA to percentage — CBSE indicative percentage = 9.5 × CGPA (Circular No. 24, 28 May 2010, s. 1.3), grade points A1 10 … D 4 (Circular No. 40, 29 Sep 2009, s. 2.3), reverse (CGPA for a target %), and German grade by the modified Bavarian formula X = 1 + 3 (Nmax − Nd)/(Nmax − Nmin), one decimal, not rounded (KMK agreement 15.03.1991 as amended 12.09.2013). Sources opened 16 Dec 2026 ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^cgp[A-Z]/.test(e.target.id || '')) cgpCalc(); }));
document.addEventListener('numera:languagechange', cgpCalc); document.addEventListener('DOMContentLoaded', cgpCalc);

/* ===== Batch 73 (16 Dec 2026): Marks percentage calculator — percentage = marks obtained ÷ maximum marks × 100 (OpenStax Contemporary Mathematics 6.1: part = percent × total), up to 8 subjects or tests, best-N subjects, highest and lowest subject ===== */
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
document.addEventListener('numera:languagechange', mkpCalc); document.addEventListener('DOMContentLoaded', mkpCalc);
/* Marks needed for a target percentage (17 Dec 2026). */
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
document.addEventListener('numera:languagechange', mkrCalc); document.addEventListener('DOMContentLoaded', mkrCalc);

/* ===== Batch 74 (17 Dec 2026): Egypt fuel prices + fuel cost calculator — official station prices of the Automatic Fuel Pricing Committee, effective 00:00 Thu 10 Dec 2026 (old = prices from 10 Mar 2026 until 9 Dec 2026). fuel = km × L/100km ÷ 100; cost = fuel × price; per km = cost ÷ km; fuel for an amount = amount ÷ price. Update EFP_PRICES at the next committee decision (review due end of Mar 2027). */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^efp[A-Z]/.test(e.target.id || '')) efpCalc(); }));
document.addEventListener('numera:languagechange', efpCalc); document.addEventListener('DOMContentLoaded', efpCalc);


/* ===== 17 Dec 2026 upgrades batch 9 (#wlx #cbx #cix #shx #bdx #ldx #sax #wtx #ctx #pvx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P/u2Msg (batch 2), u7Comma (batch 7), b22CatH (cat age). ===== */
function u9Int(id){ const v = uxV(id); return Number.isInteger(v) ? v : NaN; }
function u9HM(min){ const t = Math.round(min); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(wlx|cbx|cix|shx|bdx|ldx|sax|wtx|ctx|pvx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U9_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u9All); document.addEventListener('DOMContentLoaded', u9All);

/* ===== 17 Dec 2026 upgrades batch 10 (#wbx #ecx #dpx #vsx #dtx #scx #rix #adx #srx #ffx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P (batch 2), u9HM (batch 9), nwLoc. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(wbx|ecx|dpx|vsx|dtx|scx|rix|adx|srx|ffx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U10_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u10All); document.addEventListener('DOMContentLoaded', u10All);

/* ===== 17 Dec 2026 upgrades batch 11 (#brx #rpx #btx #tcx #cox #mqx #hcx #dox #prx #tlx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P (batch 2), u9HM (batch 9). ===== */
function brxCalc(){
  if(!$('brx')) return; const ids = ['brxWh', 'brxU', 'brxT', 'brxA'], Ah = uxV('brxAh'), V = uxV('brxV'), W = uxV('brxW'), D = uxV('brxD'), E = uxV('brxE');
  if(!(Ah > 0 && V > 0 && W > 0 && D > 0 && D <= 100 && E > 0 && E <= 100 && Ah < 1e6 && V < 1e4 && W < 1e7)) return uxDash(ids);
  const wh = Ah * V, u = wh * D / 100 * E / 100;
  setT('brxWh', uxN(wh, 2)); setT('brxU', uxN(u, 2)); setT('brxT', u9HM(u / W * 60)); setT('brxA', u2F(W / (V * E / 100), 2));
}
function u11Ohm(s){ const m = /^(\d+(?:[.,]\d+)?)\s*([kKmM]?)$/.exec(s); if(!m) return NaN; return parseFloat(m[1].replace(',', '.')) * ({k: 1e3, K: 1e3, m: 1e6, M: 1e6}[m[2]] || 1); }
function rpxCalc(){
  if(!$('rpx')) return; const ids = ['rpxS', 'rpxP', 'rpxN'], parts = ($('rpxL').value || '').trim().split(/[\s;]+/).filter(Boolean), r = parts.map(u11Ohm);
  if(!r.length || r.length > 50 || r.some(x => !(x > 0 && x < 1e12))) return uxDash(ids);
  setT('rpxS', uxN(r.reduce((a, b) => a + b, 0), 2) + ' Ω'); setT('rpxP', uxN(1 / r.reduce((a, b) => a + 1 / b, 0), 2) + ' Ω'); setT('rpxN', uxN(r.length, 0));
}
function btxCalc(){
  if(!$('btx')) return; const ids = ['btxB', 'btxK', 'btxT', 'btxC'], v = uxV('btxV'), u = $('btxU').value;
  const kw = {btu: v / 3412.142, kw: v, ton: v * 12000 / 3412.142, kcal: v / 859.845}[u];
  if(!(v > 0 && v < 1e9 && kw > 0)) return uxDash(ids);
  setT('btxB', uxN(Math.round(kw * 3412.142), 0)); setT('btxK', u2F(kw, 2)); setT('btxT', u2F(kw * 3412.142 / 12000, 2)); setT('btxC', uxN(Math.round(kw * 859.845), 0));
}
function tcxCalc(){
  if(!$('tcx')) return; const ids = ['tcxB', 'tcxH', 'tcxU'], b = +$('tcxN').value, v = uxV('tcxV');
  if(!([8, 16, 32].includes(b) && Number.isInteger(v) && v >= -Math.pow(2, b - 1) && v < Math.pow(2, b - 1))) return uxDash(ids);
  const x = v < 0 ? Math.pow(2, b) + v : v, s = x.toString(2).padStart(b, '0');
  setT('tcxB', s.match(/.{4}/g).join(' ')); $('tcxB').style.fontSize = b > 8 ? '1.1rem' : ''; setT('tcxH', x.toString(16).toUpperCase().padStart(b / 4, '0')); setT('tcxU', uxN(x, 0));
}
function coxCalc(){
  if(!$('cox')) return; const ids = ['coxL', 'coxC', 'coxN'], H = uxV('coxH'), B = $('coxB').value === '' ? 0 : uxV('coxB'), M = uxV('coxM');
  if(!(H > 0 && H < 1e12 && B >= 0 && M > 0 && M <= 100)) return uxDash(ids);
  const L = H * M / 100;
  setT('coxL', u2F(L, 2)); setT('coxC', L > B ? u2F(L - B, 2) : u2F(0, 2)); setT('coxN', u2P(B / H * 100, 2));
}
function mqxCalc(){
  if(!$('mqx')) return; const ids = ['mqxP', 'mqxI', 'mqxT'], P = uxV('mqxB'), R = uxV('mqxR'), Y = uxV('mqxY');
  if(!(P > 0 && P < 1e12 && R >= 0 && R < 100 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, pm = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
  setT('mqxP', u2F(pm, 2)); setT('mqxI', u2F(pm * n - P, 2)); setT('mqxT', u2F(pm * n, 2));
}
function hcxCalc(){
  if(!$('hcx')) return; const ids = ['hcxC', 'hcxF', 'hcxI'], ft = $('hcxU').value === 'ftin', a = uxV('hcxA'), b = ft ? ($('hcxB').value === '' ? 0 : uxV('hcxB')) : 0;
  const cm = ft ? (a * 12 + b) * 2.54 : a;
  if(!(a >= 0 && b >= 0 && cm > 0 && cm < 1000)) return uxDash(ids);
  const t = cm / 2.54; let f = Math.floor(t / 12), rem = Math.round((t - f * 12) * 10) / 10; if(rem >= 12){ f++; rem -= 12; }
  setT('hcxC', u2F(cm, 1)); setT('hcxF', '\u2066' + f + '′ ' + u2F(rem, 1) + '″\u2069'); setT('hcxI', u2F(t, 2));
}
function doxCalc(){
  if(!$('dox')) return; const ids = ['doxW', 'doxY', 'doxA'], m = /^(\d{2})(\d{2})$/.exec(($('doxC').value || '').replace(/\s/g, '')), now = new Date();
  if(!m) return uxDash(ids);
  const w = +m[1], y = 2000 + +m[2];
  if(!(w >= 1 && w <= 53 && y <= now.getUTCFullYear())) return uxDash(ids);
  const j4 = new Date(Date.UTC(y, 0, 4)), mon = Date.UTC(y, 0, 4) - ((j4.getUTCDay() + 6) % 7) * 864e5 + (w - 1) * 7 * 864e5, age = (now.getTime() - mon) / (365.25 * 864e5);
  if(age < -0.1) return uxDash(ids);
  setT('doxW', uxN(w, 0)); setT('doxY', String(y)); setT('doxA', u2F(Math.max(0, age), 1));
}
function prxCalc(){
  if(!$('prx')) return; const ids = ['prxR', 'prxY'], P = uxV('prxP'), R = uxV('prxM');
  if(!(P > 0 && R > 0 && P < 1e12 && R < 1e10)) return uxDash(ids);
  setT('prxR', u2F(P / (R * 12), 2)); setT('prxY', u2P(R * 12 / P * 100, 2));
}
function tlxCalc(){
  if(!$('tlx')) return; const ids = ['tlxN', 'tlxBx', 'tlxE'], im = $('tlxU').value === 'ft', d = im ? 144 : 10000;
  const A = uxV('tlxA'), L = uxV('tlxL'), W = uxV('tlxW'), ws = $('tlxWs').value === '' ? 0 : uxV('tlxWs'), B = $('tlxB').value === '' ? 0 : uxV('tlxB');
  if(!(A > 0 && L > 0 && W > 0 && ws >= 0 && ws < 100 && B >= 0 && A < 1e7)) return uxDash(ids);
  const t = L * W / d, n = Math.ceil(A * (1 + ws / 100) / t - 1e-9);
  setT('tlxN', uxN(n, 0)); setT('tlxBx', B > 0 ? uxN(Math.ceil(n / B - 1e-9), 0) : '—'); setT('tlxE', uxN(t, 4));
}
const U11_CALCS = {brx: brxCalc, rpx: rpxCalc, btx: btxCalc, tcx: tcxCalc, cox: coxCalc, mqx: mqxCalc, hcx: hcxCalc, dox: doxCalc, prx: prxCalc, tlx: tlxCalc};
function u11All(){ Object.values(U11_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(brx|rpx|btx|tcx|cox|mqx|hcx|dox|prx|tlx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U11_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u11All); document.addEventListener('DOMContentLoaded', u11All);

/* ===== 17 Dec 2026 upgrades batch 12 (#dsx #gsx #lax #mfx #mpx #hwx #gmx #kbx #snx #zsx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P (batch 2), b6Phi. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dsx|gsx|lax|mfx|mpx|hwx|gmx|kbx|snx|zsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U12_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u12All); document.addEventListener('DOMContentLoaded', u12All);

/* ===== 17 Dec 2026 upgrades batch 13 (#mcx #mnx #wrx #spx #lux #pgx #bwx #ppx #mmx #fcx). Uses uxN/uxV/uxDash (batch 1), u2F/u2P (batch 2), u12Sup (batch 12). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All); document.addEventListener('DOMContentLoaded', u13All);

/* ===== 17 Dec 2026 upgrades batch 14 (#bex #whx #otx #rtm #czx #fex #tey #upx #lix #dhx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), u13Pct/u13Opt (batch 13). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(bex|whx|otx|rtm|czx|fex|tey|upx|lix|dhx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U14_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u14All); document.addEventListener('DOMContentLoaded', u14All);

/* ===== 17 Dec 2026 upgrades batch 15 (#pnx #vbx #qdx #bte #mpb #psx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), u13Opt (batch 13). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pnx|vbx|qdx|bte|mpb|psx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U15_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u15All); document.addEventListener('DOMContentLoaded', u15All);

/* ===== 17 Dec 2026 upgrades batch 16 (#pft #gkx #kmx #sbx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), u15Tr/u15D/u15Fmt/u15Today (batch 15). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pft|gkx|kmx|sbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U16_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u16All); document.addEventListener('DOMContentLoaded', u16All);

/* ===== 17 Dec 2026 upgrades batch 17 (#hmy #sdq #sgx #cnx #pwx #rdq #rtx #ssx #cgx #wfx #fbx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), u14S (batch 14), u15Tr/u15D/u15Fmt/u15Today (batch 15). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(hmy|sdq|sgx|cnx|pwx|rdq|rtx|ssx|cgx|wfx|fbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U17_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u17All); document.addEventListener('DOMContentLoaded', u17All);



/* ===== 17 Dec 2026 upgrades batch 18 (#emx #sgl #fdx #rdx #gtc #pfe #ssq #hrx #nsx #pmx #skx #shl). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), u15Fmt (batch 15), sipFV (SIP page). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(emx|sgl|fdx|rdx|gtc|pfe|ssq|hrx|nsx|pmx|skx|shl)[A-Z0-9]/.exec(e.target.id || ''); if(m) U18_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u18All); document.addEventListener('DOMContentLoaded', u18All);


/* ===== 18 Dec 2026 upgrades batch 19 (#apx #sga #hkx #epx #gyx #atx #kvx #lkx #npx #mrd #scq #swx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2), ATL_T (APY page). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(apx|sga|hkx|epx|gyx|atx|kvx|lkx|npx|mrd|scq|swx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U19_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u19All); document.addEventListener('DOMContentLoaded', u19All);


/* ===== 18 Dec 2026 upgrades batch 20 (#dmx #ibx #cfx #abx #wtq #fxm #fgx #vcx #sfx #kfx #hjx #rfx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dmx|ibx|cfx|abx|wtq|fxm|fgx|vcx|sfx|kfx|hjx|rfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U20_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u20All); document.addEventListener('DOMContentLoaded', u20All);

/* ===== 18 Dec 2026 upgrades batch 21 (#szx #egx #efx #jox #mox #sex #nsg #ihx #ppr #sdx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(szx|egx|efx|jox|mox|sex|nsg|ihx|ppr|sdx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U21_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u21All); document.addEventListener('DOMContentLoaded', u21All);

/* ===== 18 Dec 2026 upgrades batch 22 (#fgb #bvx #thx #rkx #fnx #sfn #spu #guh #mgx #rsx). Uses uxN/uxV/uxDash (batch 1), u2F (batch 2). ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(fgb|bvx|thx|rkx|fnx|sfn|spu|guh|mgx|rsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U22_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u22All); document.addEventListener('DOMContentLoaded', u22All);

/* ===== 18 Dec 2026 upgrades batch 23 (#gjx). Uses uxV/uxDash (batch 1), u2F (batch 2). ===== */
function gjxCalc(){
  if(!$('gjx')) return; const ids = ['gjxT', 'gjxG', 'gjxM', 'gjxV', 'gjxP'], W = uxV('gjxW'), P = uxV('gjxR'), K = +$('gjxK').value, M = uxV('gjxM0'), V = uxV('gjxX');
  if(!(W > 0 && W < 1e6 && P > 0 && P < 1e7 && K > 0 && K <= 24 && M >= 0 && M < 1e6 && V >= 0 && V <= 50)) return uxDash(ids);
  const g = W * P * K / 24, m = W * M, v = (g + m) * V / 100, t = g + m + v;
  setT('gjxG', u2F(g, 2)); setT('gjxM', u2F(m, 2)); setT('gjxV', u2F(v, 2)); setT('gjxT', u2F(t, 2)); setT('gjxP', u2F(t / W, 2));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^gjx[A-Z0-9]/.test(e.target.id || '')) gjxCalc(); }));
document.addEventListener('numera:languagechange', () => { try { gjxCalc(); } catch(e){} }); document.addEventListener('DOMContentLoaded', () => { try { gjxCalc(); } catch(e){} });

/* ===== 18 Dec 2026: live gold price on the gold calculator (#glLive). Same source and rules as the zakat live button:
   gold-api.com spot (no key) + open.er-api.com USD rate for other currencies (attribution link shown), hidden inside embeds. ===== */
const GL_T = {
 en: {ok: 'Fetched {now}: gold {au} USD per troy ounce (gold-api.com, source updated {d}). In {c}: 1 g of 24K = {g}, 1 oz = {o}. Shops add a premium and making charge.'},
 ar: {ok: 'تم الجلب {now}: أونصة الذهب {au} دولار (gold-api.com، آخر تحديث من المصدر {d}). بعملة {c}: جرام عيار 24 = {g}، والأونصة = {o}، والمحلات تضيف هامشًا والمصنعية.'},
 de: {ok: 'Abgerufen {now}: Gold {au} USD je Feinunze (gold-api.com, Stand {d}). In {c}: 1 g 24 K = {g}, 1 oz = {o}. Händler schlagen Aufpreis und Arbeitslohn auf.'},
 fr: {ok: 'Obtenu {now} : or {au} USD l’once (gold-api.com, mise à jour {d}). En {c} : 1 g 24 carats = {g}, 1 oz = {o}. Les bijoutiers ajoutent une marge et la façon.'},
 es: {ok: 'Obtenido {now}: oro {au} USD por onza troy (gold-api.com, actualizado {d}). En {c}: 1 g de 24 k = {g}, 1 oz = {o}. Las tiendas añaden margen y hechura.'},
 pt: {ok: 'Obtido {now}: ouro {au} USD por onça troy (gold-api.com, atualizado {d}). Em {c}: 1 g 24k = {g}, 1 oz = {o}. As lojas somam margem e feitio.'},
 ru: {ok: 'Получено {now}: золото {au} USD за тройскую унцию (gold-api.com, обновлено {d}). В {c}: 1 г 24 карата = {g}, 1 унция = {o}. Магазины добавляют наценку и работу.'},
 zh: {ok: '获取时间 {now}：黄金 {au} 美元/金衡盎司（gold-api.com，来源更新 {d}）。按 {c}：24K 每克 = {g}，每盎司 = {o}。金店另加溢价和加工费。'}
};
function glMsg(vars){ let s = (GL_T[zkLang()] || GL_T.en).ok; Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); }); return s; }
async function goldLivePrice(){
  const btn = $('glLive'), note = $('glLiveNote');
  if(!btn || !note || btn.disabled || fxEmbedded()) return;
  const cur = zkCur();
  btn.disabled = true; btn.setAttribute('aria-busy', 'true'); note.textContent = zkMsg('liveLoad');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timedOut = false, raceTimer = null;
  const timer = setTimeout(() => { timedOut = true; if(ctrl) ctrl.abort(); }, ZK_LIVE_TIMEOUT_MS);
  const timeout = new Promise((_, rej) => { raceTimer = setTimeout(() => rej(zkErr('timeout')), ZK_LIVE_TIMEOUT_MS + 50); });
  const j = u => fetch(u, {cache: 'no-store', signal: ctrl ? ctrl.signal : undefined}).then(r => { if(!r.ok) throw zkErr('http'); return r.json().catch(() => { throw zkErr('data'); }); });
  try {
    if(typeof navigator !== 'undefined' && navigator.onLine === false) throw zkErr('offline');
    const [au, ag, fx] = await Promise.race([Promise.all([j('https://api.gold-api.com/price/XAU'), j('https://api.gold-api.com/price/XAG'),
      cur === 'USD' ? Promise.resolve(null) : j('https://open.er-api.com/v6/latest/USD')]), timeout]);
    if(zkCur() !== cur) throw zkErr('curChanged');
    const p = zkLiveParse(au, ag, fx, cur), perG = +p.gold, perOz = p.auP * p.rate;
    const set = (id, v) => { const el = $(id); if(!el) return; el.value = v.toFixed(2); el.dataset.liveVal = el.value; delete el.dataset.typed; };
    const basis = $('gvBasis') ? $('gvBasis').value : 'oz', pur = $('gvPurity') ? parseFloat($('gvPurity').value) / 100 : 1;
    set('gvPrice', basis === 'g24' ? perG : (basis === 'gk' ? perG * pur : perOz)); set('guPrice', perOz); set('gjxR', perG);
    const lines = [glMsg({now: zkDate(new Date()), au: num(p.auP, 2), d: zkDate(p.auTime), c: cur, g: money(perG), o: money(perOz)})];
    if(p.stale) lines.push(zkMsg('liveStale'));
    note.textContent = lines.join(' ');
    if(cur !== 'USD'){ const a = document.createElement('a'); a.href = 'https://www.exchangerate-api.com'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Rates By Exchange Rate API'; note.append(' ', a); }
    [typeof goldValue === 'function' && goldValue, typeof goldUnits === 'function' && goldUnits, typeof gjxCalc === 'function' && gjxCalc].forEach(f => { try { if(f) f(); } catch(_) {} });
    try { if(typeof window.gtag === 'function') window.gtag('event', 'live_price', {calculator_id: 'gold', currency: cur}); } catch(_) {}
  } catch(e) {
    const code = (e && e.zk) || (timedOut || (e && e.name === 'AbortError') ? 'timeout' : (e instanceof TypeError ? 'net' : 'data'));
    note.textContent = zkMsg('liveErr_' + (timedOut && code !== 'curChanged' ? 'timeout' : code)) + ' ' + zkMsg('liveManual');
  } finally { clearTimeout(timer); clearTimeout(raceTimer); btn.disabled = false; btn.removeAttribute('aria-busy'); }
}
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#glLive')) goldLivePrice(); });
function glLiveEmbedHide(){ const b = $('glLive'); if(b && fxEmbedded()){ const box = b.closest('.zk-live') || b; box.style.display = 'none'; } }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', glLiveEmbedHide); else glLiveEmbedHide();

/* ===== Batch 75 (18 Dec 2026): Ideal weight calculator (prefix iwc) — Devine 1974, Robinson 1983, Miller 1983, Hamwi 1964
   (base + increment per inch over 5 ft) + healthy weight range from BMI 18.5–24.9 (WHO / CDC adult categories). ===== */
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
document.addEventListener('numera:languagechange', iwcCalc); document.addEventListener('DOMContentLoaded', iwcCalc);

/* ===== Batch 76 (18 Dec 2026): Simple interest calculator (prefix sic) — I = P × r × t; solve for I, P, r or t;
   time in days (actual/365 or actual/360 "banker's year"), months (n/12, i.e. 30/360) or years. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^sic[A-Z]/.test(e.target.id || '')) sicCalc(); }));
document.addEventListener('numera:languagechange', sicCalc); document.addEventListener('DOMContentLoaded', sicCalc);

/* ===== Batch 77 (18 Dec 2026): LCM and GCF calculator (prefix lcg) — 2 to 10 whole numbers; GCF by Euclid's algorithm,
   LCM = a × b ÷ GCF(a, b) chained pairwise; prime factorization by trial division (numbers up to 10^12). BigInt throughout. ===== */
function lcgGcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function lcgFac(n){
  const f = []; let p = 2n;
  while(p * p <= n){ let e = 0; while(n % p === 0n){ n /= p; e++; } if(e) f.push([p, e]); p += p === 2n ? 1n : 2n; }
  if(n > 1n) f.push([n, 1]); return f;
}
function lcgNum(x){ return b4Fix(x, 0); }
function lcgCalc(){
  if(!$('lcgIn')) return;
  const ids = ['lcgG', 'lcgL', 'lcgPf', 'lcgSt', 'lcgSl'], msg = $('lcgMsg'), ds = (msg && msg.dataset) || {};
  const G = ds.g || 'GCF', L = ds.l || 'LCM';
  const raw = String($('lcgIn').value || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).trim();
  const parts = raw === '' ? [] : raw.split(/[\s,;،、，；]+/).filter(Boolean);
  if(parts.length < 2 || parts.length > 10 || parts.some(s => !/^\d{1,13}$/.test(s))) return b4Fail(ids, msg, 'x');
  const n = parts.map(s => BigInt(s));
  if(n.some(v => v < 1n || v > 1000000000000n)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  let g = n[0], l = n[0]; const sg = [], sl = [];
  for(let i = 1; i < n.length; i++){
    const g2 = lcgGcd(g, n[i]), l2 = l / lcgGcd(l, n[i]) * n[i];
    sg.push(G + '\u200e(' + lcgNum(g) + ', ' + lcgNum(n[i]) + ') = ' + lcgNum(g2)); sl.push(L + '\u200e(' + lcgNum(l) + ', ' + lcgNum(n[i]) + ') = ' + lcgNum(l2));
    g = g2; l = l2;
  }
  if(n.length === 2){
    let a = n[0] > n[1] ? n[0] : n[1], b = n[0] > n[1] ? n[1] : n[0]; sg.length = 0;
    while(b && sg.length < 40){ const q = a / b, r = a % b; sg.push(lcgNum(a) + ' = ' + lcgNum(q) + ' × ' + lcgNum(b) + ' + ' + lcgNum(r)); [a, b] = [b, r]; }
    sl.length = 0; sl.push(lcgNum(n[0]) + ' × ' + lcgNum(n[1]) + ' ÷ ' + lcgNum(g) + ' = ' + lcgNum(l));
  }
  setT('lcgG', lcgNum(g)); setT('lcgL', lcgNum(l));
  setT('lcgPf', n.map(v => lcgNum(v) + ' = ' + (v === 1n ? '1' : lcgFac(v).map(([p, e]) => lcgNum(p) + (e > 1 ? B4SUP(e) : '')).join(' × '))).join(' · '));
  setT('lcgSt', sg.join(' · ')); setT('lcgSl', sl.join(' · '));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^lcg[A-Z]/.test(e.target.id || '')) lcgCalc(); }));
document.addEventListener('numera:languagechange', lcgCalc); document.addEventListener('DOMContentLoaded', lcgCalc);

/* ===== Batch 78 (18 Dec 2026): BMR calculator (prefix bmx) — Mifflin-St Jeor 1990 (10·kg + 6.25·cm − 5·age + 5 men / −161 women),
   Harris-Benedict revised by Roza & Shizgal 1984, Katch-McArdle 370 + 21.6·lean mass (needs body fat %). kcal/day. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^bmx[A-Z]/.test(e.target.id || '')) bmxCalc(); }));
document.addEventListener('numera:languagechange', bmxCalc); document.addEventListener('DOMContentLoaded', bmxCalc);

/* ===== Batch 79 (18 Dec 2026): Body fat calculator (prefix bfc) — US Navy tape method (Hodgdon & Beckett 1984; DoDI 1308.3 of 2002):
   men 86.010·log10(abdomen − neck) − 70.041·log10(height) + 36.76; women 163.205·log10(waist + hip − neck) − 97.684·log10(height) − 78.387 (inches).
   Categories: American Council on Exercise (ACE) ranges. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^bfc[A-Z]/.test(e.target.id || '')) bfcCalc(); }));
document.addEventListener('numera:languagechange', bfcCalc); document.addEventListener('DOMContentLoaded', bfcCalc);

/* ===== Batch 80 (18 Dec 2026): UAE end-of-service gratuity calculator (prefix uag) — Federal Decree-Law 33/2021 Art. 51:
   no gratuity under 1 year of continuous service; 21 days' basic wage per year for the first 5 years, 30 days per year after;
   fractions of a year pro rata; unpaid absence excluded; total capped at 2 years' wage. Daily wage = basic ÷ 30; years = days ÷ 365. ===== */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^uag[A-Z]/.test(e.target.id || '')) uagCalc(); }));
document.addEventListener('numera:languagechange', uagCalc); document.addEventListener('DOMContentLoaded', uagCalc);

/* ageQuick: birth year -> age in a given year (age page mini tool, 20 Dec 2026) */
function ageQuick(){
  var box = document.getElementById('ageQ'), b = document.getElementById('agQb'), y = document.getElementById('agQy'), r = document.getElementById('agQr');
  if(!box || !b || !y || !r) return null;
  var by = parseInt(b.value, 10), ty = parseInt(y.value, 10);
  if(!(by > 0) || !(ty > 0)){ r.textContent = ''; return null; }
  var a = ty - by;
  if(a < 0){ r.textContent = box.getAttribute('data-n'); return null; }
  r.textContent = box.getAttribute('data-t').split('{y}').join(String(ty)).split('{a}').join(String(a)).split('{b}').join(String(Math.max(a - 1, 0)));
  return a;
}
document.addEventListener('input', function(e){ var t = e.target; if(t && (t.id === 'agQb' || t.id === 'agQy')) ageQuick(); });
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ageQuick); else ageQuick();

/* ===== 20 Dec 2026: Saudi Developed Social Security pension estimator (executive regulation art. 9 + 13):
   threshold = 1,320 + 660 per dependant (royal directive Oct 2023); counted income = 50% earned + 100% unearned;
   pension = threshold - counted, min 500 / max 5,000 for an eligible household; +500 SAR monthly support from 1 Jan 2027
   (royal directive 25 Oct 2026, not counted as income). ===== */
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

/* ===== Batch 83 (22 Dec 2026): Egypt Building Violation Reconciliation Calculator — Law 187/2023, Executive Regulations Decree 1121/2024 (Arts. 6, 7, 10, 12), Cash Discount Decree 1676/2024 (25%), Amendment Decree 36/2026 (Official Gazette 1 bis-c, 4 Jan 2026: staged structural works), Extension Decree 3166/2026 (deadline 5 May 2027). ===== */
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
document.addEventListener('numera:languagechange', ebrCalc); document.addEventListener('DOMContentLoaded', ebrCalc);
