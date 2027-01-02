/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
function stMean(){
  if(!$('stMeanValue')) return;
  const nums = parseNums($('stMeanValue').value);
  if(!nums.length){ setT('stMeanResult','—'); return; }
  const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
  setT('stMeanResult', num(mean,2));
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
function tdurCalc(){
  if(!$('tdStart')) return;
  const s=new Date('1970-01-01T'+$('tdStart').value), e=new Date('1970-01-01T'+$('tdEnd').value);
  if(isNaN(s)||isNaN(e)){ setT('tdDur','—'); return; }
  let diff=(e-s)/60000;
  if(diff < 0) diff += 24*60; // crosses midnight
  const h=Math.floor(diff/60), m=Math.round(diff%60);
  setT('tdDur', h + ' ' + tr('unitH') + ' ' + m + ' ' + tr('unitMin'));
}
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
function zakatNisabPreset(){
  const sel = $('zkNisab'); if(!sel || sel.dataset.user) return;
  if(/[#&\/]zkNisab=/.test(location.hash)){ sel.dataset.user = '1'; return; }
  const want = zkCur() === 'EGP' ? 'gold21' : 'gold';
  if(sel.value !== want && (sel.value === 'gold' || sel.value === 'gold21')) sel.value = want;
}
const HJ_PARTS = (function(){ try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'numeric', day:'numeric'}); } catch(_) { return null; } })();
function toHijri(date){
  if(!HJ_PARTS) return null;
  const o = {}; HJ_PARTS.formatToParts(date).forEach(p => { if(p.type === 'year' || p.type === 'month' || p.type === 'day') o[p.type] = parseInt(p.value, 10); });
  return (o.year && o.month && o.day) ? {y:o.year, m:o.month, d:o.day} : null;
}
function pageLangCode(){ return (document.documentElement && document.documentElement.lang) || 'en'; }
const CN_YEAR = (function(){ try { const f = new Intl.DateTimeFormat('en-u-ca-chinese', {timeZone:'UTC', year:'numeric'}); return f.resolvedOptions().calendar === 'chinese' ? f : null; } catch(_) { return null; } })();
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
function svDMS(deg, sd){
  if(!isFinite(deg)) return '—';
  const neg = deg < 0; let a = Math.abs(deg), d = Math.floor(a), m = Math.floor((a - d) * 60);
  let s = Math.round(((a - d) * 60 - m) * 60 * Math.pow(10, sd)) / Math.pow(10, sd);
  if(s >= 60){ s -= 60; m++; } if(m >= 60){ m -= 60; d++; }
  return (neg ? '−' : '') + d + '° ' + String(m).padStart(2, '0') + '′ ' + (s < 10 ? '0' : '') + num(s, sd) + '″';
}
function svQuad(az, dE, dN){
  if(!(dE !== 0 || dN !== 0)) return '—';
  let ns = 'N', ew = 'E', q = az;
  if(az <= 90){ q = az; } else if(az <= 180){ ns = 'S'; q = 180 - az; } else if(az <= 270){ ns = 'S'; ew = 'W'; q = az - 180; } else { ew = 'W'; q = 360 - az; }
  return ns + ' ' + svDMS(q, 0) + ' ' + ew;
}
const UG_PTS = {
  sa5: {'A+':5, 'A':4.75, 'B+':4.5, 'B':4, 'C+':3.5, 'C':3, 'D+':2.5, 'D':2, 'F':1},
  sa4: {'A+':4, 'A':3.75, 'B+':3.5, 'B':3, 'C+':2.5, 'C':2, 'D+':1.5, 'D':1, 'F':0},
  eg4: {'A+':4, 'A':4, 'A-':3.7, 'B+':3.3, 'B':3, 'B-':2.7, 'C+':2.3, 'C':2, 'C-':1.7, 'D+':1.3, 'D':1, 'F':0}
};
function ugScale(id){ const v = $(id) ? $(id).value : 'sa5'; return UG_PTS[v] ? v : 'sa5'; }
function ugR2(v){ return Math.round(v * 100 + 1e-9) / 100; }
function ugRate(g, sc){
  if(sc === 'eg4') return tr('ugRNA');
  const t = sc === 'sa5' ? [4.5, 3.75, 2.75, 2] : [3.5, 2.75, 1.75, 1];
  return g >= t[0] - 1e-9 ? tr('ugR1') : g >= t[1] - 1e-9 ? tr('ugR2') : g >= t[2] - 1e-9 ? tr('ugR3') : g >= t[3] - 1e-9 ? tr('ugR4') : tr('ugR0');
}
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
       ecopy: 'Code kopieren', eterms: 'Nutzungsbedingungen', ewall: 'Alle fertigen Widgets ansehen →', close: 'Schließen', by: 'Rechner von Calcrely', of: 'von'},
  fr: {cres: 'Copier le résultat', reset: 'Réinitialiser', rcopied: 'Résultat copié', rdone: 'Valeurs par défaut rétablies', print: 'Imprimer / PDF', pfoot: 'Calculé le {d} avec Calcrely (estimation indicative) :', share: 'Partager le résultat', wa: 'WhatsApp', copy: 'Copier le lien', embed: 'Ajouter à votre site', copied: 'Lien copié', more: 'Plus d’options', email: 'E-mail',
       msg: 'Calculé avec Calcrely — {t} : {r}. Essayez gratuitement :', msg0: '{t} gratuit sur Calcrely :', priv: 'Le lien contient uniquement les nombres saisis. Nous n’enregistrons rien.',
       recv: 'Quelqu’un a partagé ce résultat avec vous. Modifiez les nombres pour faire votre propre calcul.', eh: 'Ajouter ce calculateur à votre site', ep: 'Gratuit pour les écoles, universités, entreprises et boutiques. Copiez le code et collez-le dans votre page (bloc HTML). Conservez le lien Calcrely sous le calculateur.',
       ecopy: 'Copier le code', eterms: 'Conditions d’utilisation', ewall: 'Voir tous les widgets prêts à l’emploi →', close: 'Fermer', by: 'Calculateur par Calcrely', of: 'par'},
  es: {cres: 'Copiar resultado', reset: 'Restablecer', rcopied: 'Resultado copiado', rdone: 'Valores predeterminados restablecidos', print: 'Imprimir / PDF', pfoot: 'Calculado el {d} con Calcrely (estimación orientativa):', share: 'Compartir resultado', wa: 'WhatsApp', copy: 'Copiar enlace', embed: 'Añadir a tu web', copied: 'Enlace copiado', more: 'Más opciones', email: 'Correo',
       msg: 'Lo calculé con Calcrely — {t}: {r}. Pruébalo gratis:', msg0: '{t} gratis en Calcrely:', priv: 'El enlace solo contiene los números que introdujiste. No guardamos nada.',
       recv: 'Alguien compartió este resultado contigo. Cambia los números para hacer tu propio cálculo.', eh: 'Añade esta calculadora a tu web', ep: 'Gratis para colegios, universidades, empresas y tiendas. Copia el código y pégalo en tu página (bloque HTML). Mantén el enlace de Calcrely debajo de la calculadora.',
       ecopy: 'Copiar código', eterms: 'Términos de uso', ewall: 'Ver todos los widgets listos →', close: 'Cerrar', by: 'Calculadora de Calcrely', of: 'de'},
  zh: {cres: '复制结果', reset: '重置', rcopied: '结果已复制', rdone: '已恢复默认值', print: '打印 / PDF', pfoot: '{d} 使用 Calcrely 计算（结果仅供参考）：', share: '分享结果', wa: 'WhatsApp', copy: '复制链接', embed: '添加到您的网站', copied: '链接已复制', more: '更多选项', email: '邮件',
       msg: '我在 Calcrely 上算了一下——{t}：{r}。你也免费试试：', msg0: 'Calcrely 免费{t}：', priv: '链接只包含您输入的数字，我们不保存任何内容。',
       recv: '这是朋友分享给您的结果。修改数字即可自己计算。', eh: '把这个计算器添加到您的网站', ep: '学校、大学、公司和商店均可免费使用。复制代码并粘贴到您的网页（HTML 区块），请保留计算器下方的 Calcrely 链接。',
       ecopy: '复制代码', eterms: '使用条款', ewall: '查看所有现成的小工具 →', close: '关闭', by: '计算器由 Calcrely 提供', of: '来自'},
  pt: {cres: 'Copiar resultado', reset: 'Redefinir', rcopied: 'Resultado copiado', rdone: 'Valores padrão restaurados', print: 'Imprimir / PDF', pfoot: 'Calculado em {d} com Calcrely (estimativa apenas para orientação):', share: 'Compartilhar resultado', wa: 'WhatsApp', copy: 'Copiar link', embed: 'Adicionar ao seu site', copied: 'Link copiado', more: 'Mais opções', email: 'E-mail',
       msg: 'Calculei no Calcrely — {t}: {r}. Experimente grátis:', msg0: '{t} grátis no Calcrely:', priv: 'O link contém apenas os números que você digitou. Não guardamos nada.',
       recv: 'Alguém compartilhou este resultado com você. Mude os números para fazer o seu cálculo.', eh: 'Adicione esta calculadora ao seu site', ep: 'Grátis para escolas, universidades, empresas e lojas. Copie o código e cole na sua página (bloco HTML). Mantenha o link do Calcrely abaixo da calculadora.',
       ecopy: 'Copiar código', eterms: 'Termos de uso', ewall: 'Ver todos os widgets prontos →', close: 'Fechar', by: 'Calculadora do Calcrely', of: 'do'},
  hi: {cres: 'नतीजा कॉपी करें', reset: 'रीसेट करें', rcopied: 'नतीजा कॉपी हो गया', rdone: 'शुरुआती मान वापस आ गए', print: 'प्रिंट / PDF', pfoot: '{d} को Calcrely पर कैलकुलेट किया गया (केवल अनुमान, मार्गदर्शन के लिए):', share: 'नतीजा शेयर करें', wa: 'WhatsApp', copy: 'लिंक कॉपी करें', embed: 'अपनी वेबसाइट पर लगाएँ', copied: 'लिंक कॉपी हो गया', more: 'और विकल्प', email: 'ईमेल',
       msg: 'मैंने Calcrely पर कैलकुलेट किया — {t}: {r}. आप भी मुफ़्त में आज़माएँ:', msg0: 'Calcrely पर मुफ़्त {t}:', priv: 'लिंक में सिर्फ़ आपके डाले गए नंबर होते हैं। हम कुछ भी सेव नहीं करते।',
       recv: 'किसी ने यह नतीजा आपके साथ शेयर किया है। अपना हिसाब लगाने के लिए नंबर बदलें।', eh: 'यह कैलकुलेटर अपनी वेबसाइट पर लगाएँ', ep: 'स्कूल, कॉलेज, कंपनियों और दुकानों के लिए मुफ़्त। कोड कॉपी करके अपने पेज (HTML ब्लॉक) में पेस्ट करें। कैलकुलेटर के नीचे Calcrely का लिंक रहने दें।',
       ecopy: 'कोड कॉपी करें', eterms: 'इस्तेमाल की शर्तें', ewall: 'सभी तैयार विजेट देखें (अंग्रेज़ी में) →', close: 'बंद करें', by: 'कैलकुलेटर: Calcrely', of: 'में से'},
  ru: {cres: 'Копировать результат', reset: 'Сбросить', rcopied: 'Результат скопирован', rdone: 'Значения по умолчанию восстановлены', print: 'Печать / PDF', pfoot: 'Рассчитано {d} на Calcrely (ориентировочная оценка):', share: 'Поделиться', wa: 'WhatsApp', copy: 'Копировать ссылку', embed: 'Добавить на свой сайт', copied: 'Ссылка скопирована', more: 'Другие варианты', email: 'E-mail',
       msg: 'Посчитал на Calcrely — {t}: {r}. Попробуйте бесплатно:', msg0: '{t} бесплатно на Calcrely:', priv: 'Ссылка содержит только введённые вами числа. Мы ничего не сохраняем.',
       recv: 'Этим результатом с вами поделились. Измените числа, чтобы посчитать своё.', eh: 'Добавьте этот калькулятор на свой сайт', ep: 'Бесплатно для школ, вузов, компаний и магазинов. Скопируйте код и вставьте на свою страницу (HTML-блок). Ссылка на Calcrely под калькулятором должна остаться.',
       ecopy: 'Копировать код', eterms: 'Условия использования', ewall: 'Все готовые виджеты →', close: 'Закрыть', by: 'Калькулятор от Calcrely', of: 'от'}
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
      + '<a class="cr-wall" href="' + (/^(ar|de|fr|es|pt|ru|zh)$/.test(pageLangCode()) ? '/' + pageLangCode() + '/widgets.html' : '/widgets.html') + '" target="_blank" rel="noopener">' + crT('ewall') + '</a></div>';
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
function ovLocale(){ const l = pageLangCode(); return l === 'en' ? 'en-GB' : (l === 'ar' ? 'ar-u-nu-latn' : l); }
function rngInt(n){                       // uniform integer in [0, n)
  const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while(a[0] >= lim);
  return a[0] % n;
}
function nwShow(id, text, err){ const o = $(id); if(!o) return; o.textContent = text; o.classList.toggle('rng-err', !!err); }
function nwMsg(id, k){ const o = $(id); return (o && o.dataset[k]) || k; }
function nwLoc(){ return ovLocale(); }
function nwNum(x, d){ return new Intl.NumberFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {maximumFractionDigits: d == null ? 2 : d}).format(x); }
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
window.addEventListener('DOMContentLoaded', nwInit);
function alApr(P, M, n, B){
  const pv = r => r === 0 ? M * n + B : M * (1 - Math.pow(1 + r, -n)) / r + B / Math.pow(1 + r, n);
  if(pv(0) <= P) return 0;
  let lo = 0, hi = 1; for(let i = 0; i < 100; i++){ const mid = (lo + hi) / 2; if(pv(mid) > P) lo = mid; else hi = mid; }
  return (lo + hi) / 2 * 1200;
}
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
function b4Lead(p){ return p.D.toString().length - 1 - p.k; }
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
document.addEventListener('numera:languagechange', b4All);
window.addEventListener('DOMContentLoaded', b4Init);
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
document.addEventListener('numera:languagechange', b5All);
window.addEventListener('DOMContentLoaded', b5All);
const b6D = (id, k) => { const e = $(id); return (e && e.dataset && e.dataset[k]) || ''; };
const b6Txt = id => { const e = $(id); return e ? String(e.value).trim() : ''; };
const b6Ym = (id, m) => { const t = b6D(id, 'f') || '{y} y {m} m'; return t.replace('{y}', nwNum(Math.floor(m / 12), 0)).replace('{m}', nwNum(m % 12, 0)); };
function b6Pay(P, ratePct, n){ const r = ratePct / 1200; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); }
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
document.addEventListener('numera:languagechange', b6All);
window.addEventListener('DOMContentLoaded', b6All);
const b7Hide = (id, h) => { const e = $(id); const f = e && (e.closest('.field') || e.closest('.rrow')); if(f) f.hidden = !!h; };
const b7Pct = (x, d) => (x < 0 ? '−' : '') + b4Fix(Math.abs(x), d == null ? 2 : d) + ' %';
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
document.addEventListener('numera:languagechange', b7All);
window.addEventListener('DOMContentLoaded', b7All);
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
document.addEventListener('numera:languagechange', b8All);
window.addEventListener('DOMContentLoaded', b8All);
function uxN(x, d){ return new Intl.NumberFormat(nwLoc(), {maximumFractionDigits: d, numberingSystem: 'latn'}).format(x).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−'); }
function uxV(id){ const e = $(id); if(!e || String(e.value).trim() === '') return NaN; return parseFloat(String(e.value).replace(',', '.')); }
function uxDash(ids){ ids.forEach(i => setT(i, '—')); }
function uxGcd(a, b){ return b ? uxGcd(b, a % b) : a; }
function uxHMS(sec){ const r = Math.round(sec), h = Math.floor(r / 3600), m = Math.floor(r % 3600 / 60), s = r % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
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
document.addEventListener('numera:languagechange', u2All);
document.addEventListener('DOMContentLoaded', u2All);
function u5L(){ return pageLangCode() === 'ru' ? 'л' : 'L'; }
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
document.addEventListener('numera:languagechange', u6All);
document.addEventListener('DOMContentLoaded', u6All);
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
document.addEventListener('numera:languagechange', ucvCalc);
window.addEventListener('DOMContentLoaded', ucvCalc);
const MX0 = [0n, 1n], MX1 = [1n, 1n];
const mxId = n => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => i === j ? MX1 : MX0));
const mxAdd = (A, B, s) => A.map((r, i) => r.map((x, j) => s ? b7Sub(x, B[i][j]) : b7Add(x, B[i][j])));
const mxScal = (k, A) => A.map(r => r.map(x => b7Mul(k, x)));
const mxT = A => A[0].map((_, j) => A.map(r => r[j]));
function mxMul(A, B){ return A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => b7Add(s, b7Mul(x, B[k][j])), MX0))); }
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
document.addEventListener('numera:languagechange', mtxCalc);
document.addEventListener('DOMContentLoaded', mtxCalc);
const bnP10 = k => 10n ** BigInt(k);
const bnLen = m => (m < 0n ? -m : m).toString().length;
function bnNorm(m, e){ if(m === 0n) return {m: 0n, e: 0}; while(m % 10n === 0n){ m /= 10n; e++; } return {m, e}; }
function bnRound(m, e, sig, sticky){ // value m·10^e (+ sticky fraction of one unit), half away from zero to sig significant digits
  const d = bnLen(m) - sig;
  if(d <= 0) return {v: bnNorm(m, e), exact: !sticky};
  const p = bnP10(d), neg = m < 0n, am = neg ? -m : m; let q = am / p; const r = am % p;
  if(r * 2n >= p) q += 1n;
  return {v: bnNorm(neg ? -q : q, e + d), exact: !sticky && r === 0n};
}
function bnSci(v){
  if(v.m === 0n) return '0';
  const r = bnRound(v.m, v.e, 15, false).v, d = (r.m < 0n ? -r.m : r.m).toString(), x = d.length - 1 + r.e;
  const sup = n => String(n).split('').map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''), dec = (1.1).toLocaleString(curLocale()).charAt(1);
  return '\u2066' + (r.m < 0n ? '−' : '') + d[0] + (d.length > 1 ? dec + d.slice(1) : '') + (x ? ' × 10' + sup(x) : '') + '\u2069';
}
const fnV = id => { const e = $(id); if(!e) return NaN; const s = String(e.value).trim().replace(',', '.'); return s === '' ? NaN : Number(s); };
const fnM = (x, d) => !isFinite(x) ? '—' : (d == null && Math.abs(x - Math.round(x)) >= 0.005 ? b4Fix(x, 2) : nwNum(x, d == null ? 2 : d)).replace(/[\u200e\u200f]/g, '').replace(/^-/, '−');
const fnOk = (v, lo, hi) => isFinite(v) && v >= lo && v <= hi;
function egtBands(N){   /* Law 91/2005 art. 8 as replaced by Law 7/2024 (the lower bands are lost above 600,000) */
  const T = N <= 600000 ? [[0, 40000, 0], [40000, 55000, 10], [55000, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 700000 ? [[0, 55000, 10], [55000, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 800000 ? [[0, 70000, 15], [70000, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 900000 ? [[0, 200000, 20], [200000, 400000, 22.5], [400000, Infinity, 25]]
    : N <= 1200000 ? [[0, 400000, 22.5], [400000, Infinity, 25]]
    : [[0, 1200000, 25], [1200000, Infinity, 27.5]];
  return T.map(([lo, hi, r]) => { const amt = Math.max(0, Math.min(N, hi) - lo); return {lo, hi, r, amt, tax: amt * r / 100}; }).filter((b, i) => b.amt > 0 || i === 0);
}
function sqrSimp(n){ let a = 1, b = n; for(let f = 2; f * f <= b; f++){ while(b % (f * f) === 0){ a *= f; b /= f * f; } } return [a, b]; }
function ckcFrac(x){
  const w = Math.floor(x + 1e-9), fr = x - w, F = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  let best = F[0]; F.forEach(p => { if(Math.abs(fr - p[0]) < Math.abs(fr - best[0])) best = p; });
  const W = best[0] === 1 ? w + 1 : w; return (W > 0 ? String(W) : (best[1] ? '' : '0')) + (best[1] ? (W > 0 ? ' ' : '') + best[1] : '');
}
const B20AU = {deg: Math.PI / 180, rad: 1, grad: Math.PI / 200};
const b21Gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a || 1; };
const b21S = f => f[1] === 1 ? String(f[0]).replace(/^-/, '−') : (String(f[0]) + '/' + f[1]).replace(/^-/, '−');
function b21Mix(f){
  const [n, d] = f; if(d === 1 || Math.abs(n) < d) return b21S(f);
  const w = Math.trunc(n / d), r = Math.abs(n % d); return (String(w) + (r ? ' ' + r + '/' + d : '')).replace(/^-/, '−');
}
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
document.addEventListener('numera:languagechange', frxCalc);
document.addEventListener('DOMContentLoaded', frxCalc);
function isvMonths(s, e){
  const n = new Date(e.getTime() + 86400000);
  let m = (n.getUTCFullYear() - s.getUTCFullYear()) * 12 + (n.getUTCMonth() - s.getUTCMonth());
  if(n.getUTCDate() < s.getUTCDate()) m--;
  const t = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + m, s.getUTCDate(), 12));
  if(t < n) m++;
  return Math.max(m, 0);
}
function u9HM(min){ const t = Math.round(min); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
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
document.addEventListener('numera:languagechange', u11All);
document.addEventListener('DOMContentLoaded', u11All);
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
document.addEventListener('numera:languagechange', lcgCalc);
document.addEventListener('DOMContentLoaded', lcgCalc);
