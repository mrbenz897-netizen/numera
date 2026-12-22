/* ============ Calcrely — related calculators (internal links) ============
   Built from window.NUMERA_TOOLS (search-data.js). Rendered after the dictionaries load and
   re-rendered on every language change, so titles always match the selected language. */
(function(){
  "use strict";
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const SKIP = ['index.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html', '404.html'];
  if(SKIP.includes(page) || document.querySelector('meta[name="robots"][content*="noindex"]')) return;

  const ARTICLE_PAGE = {
    'article-cagr-annualized-return-guide.html': 'finance-calculators.html',
    'article-emergency-fund-guide.html': 'finance-calculators.html',
    'article-road-trip-fuel-cost-guide.html': 'travel-calculators.html',
    'article-gross-net-salary-guide.html': 'labor-calculators.html',
    'article-break-even-point-guide.html': 'profit-loss.html',
    'article-debt-to-income-ratio-guide.html': 'finance-calculators.html',
    'article-apr-vs-apy-guide.html': 'finance-calculators.html',
    'article-bmi-healthy-weight-guide.html': 'health-calculators.html',
    'article-budget-savings-guide.html': 'finance-calculators.html',
    'article-compound-interest.html': 'finance-calculators.html',
    'article-construction-guide.html': 'construction-calculators.html',
    'article-credit-card-payoff-guide.html': 'finance-calculators.html',
    'article-date-age-calculation-guide.html': 'date-calculators.html',
    'article-gpa-guide.html': 'education-calculators.html',
    'article-health-metrics.html': 'health-calculators.html',
    'article-loan-emi-guide.html': 'finance-calculators.html',
    'article-mortgage-payment-guide.html': 'mortgage-calculators.html',
    'article-pay-time-clock-guide.html': 'labor-calculators.html',
    'article-percentage-discount-guide.html': 'math-calculators.html',
    'article-retirement-planning-guide.html': 'finance-calculators.html',
    'article-roi-profit-guide.html': 'profit-loss.html',
    'article-standard-deviation-guide.html': 'statistics-calculators.html',
    'article-unit-conversion-guide.html': 'converters.html',
    'article-calorie-guide.html': 'health-calculators.html'
  };
  const POPULAR = [
    'accounting-calculator.html#accounting', 'compound-interest-calculator.html#ci', 'calorie-calculator.html#calories', 'bmi-calculator.html#bmi',
    'percentage-calculator.html#pct', 'age-calculator.html#age', 'scientific-calculator.html#scientific',
    'mortgage-calculator.html#hm', 'loan-calculator.html#loan',
    'gold-calculator.html#value', 'profit-loss.html#margin', 'education-calculators.html#gp',
    'converters.html#conv', 'hourly-to-salary-calculator.html#hourly', 'statistics-calculators.html#stMean'
  ];

  // cross-links between related tools (shown first)
  const EXTRA = {
    'egypt-building-reconciliation-calculator.html': ['land-area-calculator.html#land-coords', 'feddan-converter.html#fdn', 'egypt-income-tax-calculator.html#egt', 'egypt-fuel-price-calculator.html#efp'],
    'ai-math-solver.html': ['scientific-calculator.html#scientific', 'fraction-calculator.html#frc', 'linear-equation-solver.html#les', 'percentage-calculator.html#pct'],
    'saudi-social-security-calculator.html': ['end-of-service-calculator.html#eos', 'saudi-electricity-bill-calculator.html#seb', 'zakat-calculator.html#zakat', 'net-salary-calculator.html#np'],
    'uae-gratuity-calculator.html': ['end-of-service-calculator.html#eos', 'net-salary-calculator.html#np', 'overtime-calculator.html#overtime', 'days-between-dates-calculator.html#diff'],
    'body-fat-calculator.html': ['army-body-fat-calculator.html#abf', 'bmi-calculator.html#bmi', 'lean-body-mass-calculator.html#lbm', 'waist-to-height-ratio-calculator.html#wht'],
    'bmr-calculator.html': ['calorie-calculator.html#calories', 'ideal-weight-calculator.html#iwc', 'lean-body-mass-calculator.html#lbm', 'health-calculators.html#bmr'],
    'lcm-gcf-calculator.html': ['prime-factorization-calculator.html#pf', 'fraction-calculator.html#frc', 'math-calculators.html#gcl', 'square-root-calculator.html#sqr'],
    'simple-interest-calculator.html': ['compound-interest-calculator.html#ci', 'interest-rate-calculator.html#irc', 'loan-calculator.html#loan', 'days-between-dates-calculator.html#diff'],
    'ideal-weight-calculator.html': ['bmi-calculator.html#bmi', 'lean-body-mass-calculator.html#lbm', 'waist-to-height-ratio-calculator.html#wht', 'calorie-calculator.html#calories', 'bmr-calculator.html#bmx'],
    'article-cagr-annualized-return-guide.html': ['cagr-calculator.html#cgr', 'finance-calculators.html#ar', 'finance-calculators.html#ig'],
    'article-emergency-fund-guide.html': ['emergency-fund-calculator.html#efc', 'finance-calculators.html#sav', 'article-budget-savings-guide.html'],
    'article-road-trip-fuel-cost-guide.html': ['travel-calculators.html#tf', 'travel-calculators.html#mg', 'fuel-economy-converter.html#fec'],
    'article-gross-net-salary-guide.html': ['net-salary-calculator.html#np', 'hourly-to-salary-calculator.html#hourly', 'salary-to-hourly-calculator.html#sth'],
    'article-break-even-point-guide.html': ['profit-loss.html#breakeven', 'profit-loss.html#margin'],
    'article-debt-to-income-ratio-guide.html': ['debt-to-income-ratio-calculator.html#ted', 'finance-calculators.html#dti', 'mortgage-calculators.html#mtAfford'],
    'article-apr-vs-apy-guide.html': ['apy-calculator.html#apy', 'finance-calculators.html#ci', 'finance-calculators.html#apr'],
    'egypt-fuel-price-calculator.html': ['travel-calculators.html#tf', 'fuel-economy-converter.html#fec', 'car-loan-calculator.html#al', 'egypt-income-tax-calculator.html#egt'],
    'marks-percentage-calculator.html': ['cgpa-to-percentage-calculator.html#cgp', 'percentage-calculator.html#pct', 'grade-average-calculator.html#gav'],
    'cgpa-to-percentage-calculator.html': ['gpa-calculator.html#uni-gpa', 'grade-average-calculator.html#gav', 'percentage-calculator.html#pct', 'marks-percentage-calculator.html#mkp'],
    'lakh-to-crore-converter.html': ['big-number-calculator.html#bn', 'number-base-converter.html#nb', 'sip-calculator.html#sip'],
    'swp-calculator.html': ['sip-calculator.html#sip', 'annuity-payout-calculator.html#anp', 'scss-calculator.html#scs'],
    'progress-payment-calculator.html': ['vat-calculator.html#vat', 'brick-calculator.html#bricks', 'plaster-tile-calculator.html#plaster'],
    'kvp-calculator.html': ['nsc-calculator.html#nsc', 'ppf-calculator.html#ppf', 'sukanya-samriddhi-yojana-calculator.html#ssy'],
    'nsc-calculator.html': ['kvp-calculator.html#kvp', 'ppf-calculator.html#ppf', 'fd-calculator.html#fdc'],
    'scss-calculator.html': ['post-office-mis-calculator.html#pom', 'fd-calculator.html#fdc', 'atal-pension-yojana-calculator.html#atl', 'swp-calculator.html#swp'],
    'post-office-mis-calculator.html': ['scss-calculator.html#scs', 'fd-calculator.html#fdc', 'rd-calculator.html#rdc'],
    'atal-pension-yojana-calculator.html': ['nps-calculator.html#nps', 'ppf-calculator.html#ppf', 'epf-calculator.html#epf'],
    'nps-calculator.html': ['epf-calculator.html#epf', 'ppf-calculator.html#ppf', 'sip-calculator.html#sip', 'atal-pension-yojana-calculator.html#atl'],
    'epf-calculator.html': ['ctc-to-in-hand-salary-calculator.html#ctc', 'ppf-calculator.html#ppf', 'gratuity-calculator-india.html#gty', 'nps-calculator.html#nps'],
    'ctc-to-in-hand-salary-calculator.html': ['income-tax-calculator-india.html#itx', 'hra-calculator.html#hra', 'gratuity-calculator-india.html#gty', 'epf-calculator.html#epf'],
    'hra-calculator.html': ['income-tax-calculator-india.html#itx', 'gratuity-calculator-india.html#gty', 'ppf-calculator.html#ppf', 'ctc-to-in-hand-salary-calculator.html#ctc'],
    'sukanya-samriddhi-yojana-calculator.html': ['ppf-calculator.html#ppf', 'fd-calculator.html#fdc', 'rd-calculator.html#rdc'],
    'ppf-calculator.html': ['sukanya-samriddhi-yojana-calculator.html#ssy', 'fd-calculator.html#fdc', 'income-tax-calculator-india.html#itx', 'epf-calculator.html#epf', 'nps-calculator.html#nps', 'atal-pension-yojana-calculator.html#atl', 'nsc-calculator.html#nsc', 'kvp-calculator.html#kvp'],
    'rd-calculator.html': ['fd-calculator.html#fdc', 'sip-calculator.html#sip', 'compound-interest-calculator.html#ci', 'ppf-calculator.html#ppf', 'sukanya-samriddhi-yojana-calculator.html#ssy', 'post-office-mis-calculator.html#pom'],
    'fd-calculator.html': ['rd-calculator.html#rdc', 'compound-interest-calculator.html#ci', 'income-tax-calculator-india.html#itx', 'ppf-calculator.html#ppf', 'post-office-mis-calculator.html#pom', 'scss-calculator.html#scs'],
    'gratuity-calculator-india.html': ['income-tax-calculator-india.html#itx', 'emi-calculator.html#emi', 'end-of-service-calculator.html#eos', 'hra-calculator.html#hra', 'ctc-to-in-hand-salary-calculator.html#ctc', 'epf-calculator.html#epf'],
    'morocco-income-tax-calculator.html': ['net-salary-calculator.html#np', 'jordan-income-tax-calculator.html#jot', 'egypt-income-tax-calculator.html#egt'],
    'jordan-income-tax-calculator.html': ['egypt-income-tax-calculator.html#egt', 'net-salary-calculator.html#np', 'income-tax-calculator-india.html#itx', 'morocco-income-tax-calculator.html#mir'],
    'income-tax-calculator-india.html': ['gst-calculator.html#gst', 'emi-calculator.html#emi', 'sip-calculator.html#sip', 'net-salary-calculator.html#np', 'gratuity-calculator-india.html#gty', 'ppf-calculator.html#ppf', 'hra-calculator.html#hra', 'ctc-to-in-hand-salary-calculator.html#ctc'],
    'emi-calculator.html': ['loan-calculator.html#loan', 'mortgage-payoff-calculator.html#mpo', 'car-loan-calculator.html#al', 'sip-calculator.html#sip', 'fd-calculator.html#fdc'],
    'gst-calculator.html': ['vat-calculator.html#vat', 'sip-calculator.html#sip', 'percentage-calculator.html#pct', 'finance-calculators.html#if', 'income-tax-calculator-india.html#itx'],
    'crypto-calculators.html': ['sip-calculator.html#sip'],
    'sip-calculator.html': ['compound-interest-calculator.html#ci', 'finance-calculators.html#if', 'finance-calculators.html#fv', '401k-calculator.html#fok', 'rd-calculator.html#rdc', 'nps-calculator.html#nps', 'swp-calculator.html#swp', 'lakh-to-crore-converter.html#lkc'],
    'saudi-electricity-bill-calculator.html': ['energy-calculators.html#ec', 'ac-btu-calculator.html#btu', 'vat-calculator.html#vat', 'ev-charging-cost-calculator.html#evc', 'saudi-social-security-calculator.html#ssa'],
    'attic-insulation-calculator.html': ['roof-pitch-calculator.html#rpt', 'ac-btu-calculator.html#btu', 'drywall-calculator.html#dwl', 'square-footage-calculator.html#sqf'],
    'grout-calculator.html': ['plaster-tile-calculator.html#plaster', 'construction-calculators.html#tiles', 'square-footage-calculator.html#sqf', 'construction-calculators.html#fl'],
    'siding-calculator.html': ['square-footage-calculator.html#sqf', 'construction-calculators.html#paint', 'construction-calculators.html#rc', 'drywall-calculator.html#dwl'],
    'sod-calculator.html': ['mulch-soil-calculator.html#mlc', 'square-footage-calculator.html#sqf', 'fence-calculator.html#fnc', 'deck-calculator.html#dck'],
    'carpet-calculator.html': ['square-footage-calculator.html#sqf', 'construction-calculators.html#fl', 'plaster-tile-calculator.html#plaster', 'drywall-calculator.html#dwl'],
    'asphalt-calculator.html': ['gravel-calculator.html#grv', 'concrete-mix-calculator.html#concrete-mix', 'cubic-yard-calculator.html#cyd', 'square-footage-calculator.html#sqf'],
    'drywall-calculator.html': ['square-footage-calculator.html#sqf', 'plaster-tile-calculator.html#plaster', 'construction-calculators.html#paint', 'construction-calculators.html#area'],
    'army-body-fat-calculator.html': ['waist-to-height-ratio-calculator.html#wht', 'lean-body-mass-calculator.html#lbm', 'bmi-calculator.html#bmi', 'kg-to-lbs-converter.html#ucv', 'body-fat-calculator.html#bfc'],
    'wire-gauge-calculator.html': ['voltage-drop-calculator.html#vdr', 'amps-watts-converter.html#awc', 'resistor-color-code-calculator.html#rcc'],
    'loan-comparison-calculator.html': ['loan-calculator.html#loan', 'personal-loan-calculator.html#pln', 'debt-snowball-calculator.html#dsn', 'debt-consolidation-calculator.html#dcs'],
    'debt-snowball-calculator.html': ['debt-consolidation-calculator.html#dcs', 'debt-to-income-ratio-calculator.html#ted', 'personal-loan-calculator.html#pln', 'loan-calculator.html#loan'],
    'spain-unemployment-benefit-calculator.html': ['spain-severance-pay-calculator.html#isv', 'days-between-dates-calculator.html#diff', 'dni-letter-calculator.html#dni', 'net-salary-calculator.html#np'],
    'germany-holiday-entitlement-calculator.html': ['germany-maternity-leave-calculator.html#msc', 'business-days-calculator.html#bdc', 'overtime-calculator.html#overtime', 'vacation-pay-calculator.html#vpy'],
    'germany-maternity-leave-calculator.html': ['due-date-calculator.html#hd', 'pregnancy-week-calculator.html#pwk', 'days-between-dates-calculator.html#diff', 'russia-sick-pay-calculator.html#skp', 'germany-holiday-entitlement-calculator.html#ula'],
    'russia-sick-pay-calculator.html': ['vacation-pay-calculator.html#vpy', 'days-between-dates-calculator.html#diff', 'salary-increase-calculator.html#sri', 'spain-severance-pay-calculator.html#isv'],
    'spain-severance-pay-calculator.html': ['france-severance-pay-calculator.html#ilc', 'days-between-dates-calculator.html#diff', 'salary-increase-calculator.html#sri', 'dni-letter-calculator.html#dni', 'spain-unemployment-benefit-calculator.html#upr'],
    'france-severance-pay-calculator.html': ['salary-increase-calculator.html#sri', 'hourly-to-salary-calculator.html#hourly', 'debt-to-income-ratio-calculator.html#ted', 'end-of-service-calculator.html#eos', 'spain-severance-pay-calculator.html#isv'],
    'brazil-termination-pay-calculator.html': ['brazil-vacation-pay-calculator.html#frs', 'thirteenth-salary-calculator.html#dct', 'overtime-calculator.html#overtime', 'end-of-service-calculator.html#eos'],
    'salary-deduction-limit-calculator.html': ['debt-to-income-ratio-calculator.html#ted', 'loan-calculator.html#loan', 'end-of-service-calculator.html#eos', 'net-salary-calculator.html#np'],
    'brazil-vacation-pay-calculator.html': ['thirteenth-salary-calculator.html#dct', 'overtime-calculator.html#overtime', 'hourly-to-salary-calculator.html#hourly', 'vacation-pay-calculator.html#vpy', 'brazil-termination-pay-calculator.html#rsc'],
    'vacation-pay-calculator.html': ['net-salary-calculator.html#np', 'overtime-calculator.html#overtime', 'thirteenth-salary-calculator.html#dct', 'days-between-dates-calculator.html#diff', 'russia-sick-pay-calculator.html#skp'],
    'debt-to-income-ratio-calculator.html': ['mortgage-calculator.html#hm', 'loan-calculator.html#loan', 'rent-affordability-calculator.html#rna', 'debt-consolidation-calculator.html#dcs', 'salary-deduction-limit-calculator.html#sdl', 'france-severance-pay-calculator.html#ilc', 'article-debt-to-income-ratio-guide.html'],
    'thirteenth-salary-calculator.html': ['overtime-calculator.html#overtime', 'salary-increase-calculator.html#sri', 'net-salary-calculator.html#np', 'hourly-to-salary-calculator.html#hourly', 'vacation-pay-calculator.html#vpy', 'brazil-vacation-pay-calculator.html#frs', 'brazil-termination-pay-calculator.html#rsc'],
    'dni-letter-calculator.html': ['vat-calculator.html#vat', 'percentage-calculator.html#pct', 'discount-calculator.html#dc', 'everyday-calculators.html#tax', 'spain-severance-pay-calculator.html#isv'],
    'density-calculator.html': ['molarity-calculator.html#mol', 'molecular-weight-calculator.html#mw', 'kg-to-lbs-converter.html#ucv', 'liters-to-gallons-converter.html#ucv'],
    'grade-average-calculator.html': ['gpa-calculator.html#uni-gpa', 'weighted-percentage-calculator.html#weighted', 'percentage-calculator.html#pct', 'education-calculators.html#gp', 'cgpa-to-percentage-calculator.html#cgp', 'marks-percentage-calculator.html#mkp'],
    'dividend-yield-calculator.html': ['stock-average-calculator.html#stk', 'compound-interest-calculator.html#ci', 'cagr-calculator.html#cgr', 'bond-yield-calculator.html#bdy'],
    'wallpaper-calculator.html': ['construction-calculators.html#paint', 'construction-calculators.html#tiles', 'square-footage-calculator.html#sqf', 'construction-calculators.html#area'],
    'paver-calculator.html': ['gravel-calculator.html#grv', 'square-footage-calculator.html#sqf', 'cubic-yard-calculator.html#cyd', 'construction-calculators.html#area'],
    'pool-volume-calculator.html': ['water-tank-calculator.html#wtk', 'cubic-yard-calculator.html#cyd', 'liters-to-gallons-converter.html#ucv', 'construction-calculators.html#volume'],
    'roof-pitch-calculator.html': ['construction-calculators.html#rc', 'deck-calculator.html#dck', 'math-calculators.html#pyth', 'square-footage-calculator.html#sqf', 'siding-calculator.html#sdg', 'attic-insulation-calculator.html#ins'],
    'blood-pressure-calculator.html': ['health-calculators.html#thr', 'bmi-calculator.html#bmi', 'a1c-calculator.html#a1c', 'egfr-calculator.html#egf'],
    'ev-charging-cost-calculator.html': ['energy-calculators.html#ec', 'fuel-economy-converter.html#fec', 'car-loan-calculator.html#al', 'energy-converter.html#enc', 'saudi-electricity-bill-calculator.html#seb'],
    'mortgage-points-calculator.html': ['closing-cost-calculator.html#ccs', 'refinance-calculator.html#rfi', 'mortgage-calculator.html#hm', 'mortgage-payoff-calculator.html#mpo'],
    'cat-age-calculator.html': ['dog-age-calculator.html#dga', 'age-calculator.html#age', 'birthday-calculator.html#bth', 'days-between-dates-calculator.html#diff'],
    'business-days-calculator.html': ['days-between-dates-calculator.html#diff', 'day-counter.html#dcn', 'week-number-calculator.html#wk', 'countdown-calculator.html#cdn'],
    'fraction-calculator.html': ['decimal-to-fraction-converter.html#dtf', 'percentage-calculator.html#pct', 'long-division-calculator.html#ldv', 'math-calculators.html#mf', 'lcm-gcf-calculator.html#lcg', 'ai-math-solver.html#aims'],
    'rent-affordability-calculator.html': ['rent-vs-buy-calculator.html#rvb', 'budget-calculator.html#bgt', 'mortgage-calculators.html#mtAfford', 'finance-calculators.html#dti'],
    'auto-lease-calculator.html': ['car-loan-calculator.html#al', 'finance-calculators.html#loan', 'mileage-reimbursement-calculator.html#mlg', 'personal-loan-calculator.html#pln'],
    'wind-chill-calculator.html': ['heat-index-calculator.html#hix', 'celsius-to-fahrenheit-converter.html#ucv', 'kmh-to-mph-converter.html#ucv', 'tech-calculators.html#dew'],
    'fuel-economy-converter.html': ['travel-calculators.html#mg', 'liters-to-gallons-converter.html#ucv', 'km-to-miles-converter.html#ucv', 'travel-calculators.html#tf', 'ev-charging-cost-calculator.html#evc', 'egypt-fuel-price-calculator.html#efp'],
    'energy-converter.html': ['amps-watts-converter.html#awc', 'calorie-calculator.html#calories', 'pressure-converter.html#prs', 'converters.html#conv'],
    'bandwidth-converter.html': ['data-storage-converter.html#dsc', 'tech-calculators.html#dl', 'binary-hex-calculator.html#bhx', 'pressure-converter.html#prs'],
    'birthday-calculator.html': ['age-calculator.html#age', 'day-of-the-week-calculator.html#dow', 'countdown-calculator.html#cdn', 'day-counter.html#dcn'],
    'trig-calculator.html': ['pythagorean-theorem-calculator.html#pyt', 'math-calculators.html#tri', 'circle-calculator.html#cir', 'scientific-calculator.html#scientific'],
    'torque-converter.html': ['pressure-converter.html#prs', 'horsepower-calculator.html#hpw', 'converters.html#conv', 'amps-watts-converter.html#awc'],
    'pressure-converter.html': ['torque-converter.html#trq', 'horsepower-calculator.html#hpw', 'converters.html#conv', 'bandwidth-converter.html#bwc', 'energy-converter.html#enc'],
    'carb-calculator.html': ['macro-calculator.html#ms', 'calorie-calculator.html#calories', 'protein-calculator.html#prt', 'health-calculators.html#tdee'],
    'social-security-calculator.html': ['401k-calculator.html#fok', 'rmd-calculator.html#rmd', 'roth-ira-calculator.html#rth', 'finance-calculators.html#ci'],
    'closing-cost-calculator.html': ['mortgage-calculator.html#hm', 'down-payment-calculator.html#dpm', 'refinance-calculator.html#rfi', 'mortgage-calculators.html#mtAfford', 'mortgage-points-calculator.html#mpt'],
    'board-foot-calculator.html': ['deck-calculator.html#dck', 'square-footage-calculator.html#sqf', 'construction-calculators.html#volume', 'cm-to-inches-converter.html#ucv'],
    'ppi-calculator.html': ['aspect-ratio-calculator.html#asr', 'data-storage-converter.html#dsc', 'cm-to-inches-converter.html#ucv', 'hex-to-rgb-converter.html#hxc'],
    'aspect-ratio-calculator.html': ['ppi-calculator.html#ppi', 'hex-to-rgb-converter.html#hxc', 'math-calculators.html#ra', 'data-storage-converter.html#dsc'],
    'data-storage-converter.html': ['number-base-converter.html#nb', 'binary-hex-calculator.html#bhx', 'unix-timestamp-converter.html#unx', 'ppi-calculator.html#ppi', 'bandwidth-converter.html#bwc'],
    'hex-to-rgb-converter.html': ['color-contrast-checker.html#ccr', 'number-base-converter.html#nb', 'binary-hex-calculator.html#bhx', 'aspect-ratio-calculator.html#asr'],
    'steps-to-distance-calculator.html': ['pace-calculator.html#pac', 'calorie-calculator.html#calories', 'km-to-miles-converter.html#ucv', 'health-calculators.html#thr'],
    'stock-average-calculator.html': ['capital-gains-tax-calculator.html#cgt', 'cagr-calculator.html#cgr', 'profit-loss.html#roi', 'compound-interest-calculator.html#ci', 'dividend-yield-calculator.html#dvy'],
    'apy-calculator.html': ['cd-calculator.html#cdc', 'compound-interest-calculator.html#ci', 'cagr-calculator.html#cgr', 'finance-calculators.html#sav', 'article-apr-vs-apy-guide.html'],
    'cagr-calculator.html': ['compound-interest-calculator.html#ci', 'stock-average-calculator.html#stk', 'apy-calculator.html#apy', 'profit-loss.html#roi', 'article-cagr-annualized-return-guide.html'],
    'color-contrast-checker.html': ['binary-hex-calculator.html#bhx', 'number-base-converter.html#nb', 'password-generator.html#pw', 'unix-timestamp-converter.html#unx', 'hex-to-rgb-converter.html#hxc'],
    'unix-timestamp-converter.html': ['time-zone-converter.html#tz', 'day-of-the-week-calculator.html#dow', 'base64-encoder-decoder.html#b64', 'number-base-converter.html#nb'],
    'pace-calculator.html': ['km-to-miles-converter.html#ucv', 'calorie-calculator.html#calories', 'time-calculator.html#dur', 'health-calculators.html#thr', 'steps-to-distance-calculator.html#stp'],
    'waist-to-height-ratio-calculator.html': ['waist-to-hip-ratio-calculator.html#whr', 'bmi-calculator.html#bmi', 'a1c-calculator.html#a1c', 'health-calculators.html#bf', 'army-body-fat-calculator.html#abf', 'ideal-weight-calculator.html#iwc', 'body-fat-calculator.html#bfc'],
    'waist-to-hip-ratio-calculator.html': ['waist-to-height-ratio-calculator.html#wht', 'bmi-calculator.html#bmi', 'lean-body-mass-calculator.html#lbm', 'health-calculators.html#bf'],
    'a1c-calculator.html': ['bmi-calculator.html#bmi', 'egfr-calculator.html#egf', 'waist-to-height-ratio-calculator.html#wht', 'health-calculators.html#bmr', 'blood-pressure-calculator.html#bpc'],
    'mileage-reimbursement-calculator.html': ['travel-calculators.html#tf', 'travel-calculators.html#mg', 'km-to-miles-converter.html#ucv', 'federal-income-tax-calculator.html#fit'],
    'hsa-calculator.html': ['401k-calculator.html#fok', 'federal-income-tax-calculator.html#fit', 'budget-calculator.html#bgt', 'finance-calculators.html#sav'],
    'rmd-calculator.html': ['401k-calculator.html#fok', 'roth-ira-calculator.html#rth', 'federal-income-tax-calculator.html#fit', 'finance-calculators.html#ci'],
    'wedding-budget-calculator.html': ['budget-calculator.html#bgt', 'countdown-calculator.html#cdn', 'finance-calculators.html#sav', 'discount-calculator.html#dc'],
    'height-calculator.html': ['cm-to-feet-converter.html#ucv', 'bmi-calculator.html#bmi', 'age-calculator.html#age', 'calorie-calculator.html#calories'],
    'countdown-calculator.html': ['days-between-dates-calculator.html#diff', 'date-calculators.html#add', 'ramadan-countdown.html#ramadan', 'age-calculator.html#age'],
    'dog-age-calculator.html': ['age-calculator.html#age', 'days-between-dates-calculator.html#diff', 'date-calculators.html#add', 'countdown-calculator.html#cdn', 'cat-age-calculator.html#cag'],
    'cooking-measurement-converter.html': ['grams-to-ounces-converter.html#ucv', 'liters-to-gallons-converter.html#ucv', 'kg-to-lbs-converter.html#ucv', 'converters.html#conv'],
    'cubic-yard-calculator.html': ['gravel-calculator.html#grv', 'mulch-soil-calculator.html#mlc', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#volume', 'asphalt-calculator.html#hma'],
    'deck-calculator.html': ['fence-calculator.html#fnc', 'square-footage-calculator.html#sqf', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#area', 'board-foot-calculator.html#bft', 'roof-pitch-calculator.html#rpt'],
    'fence-calculator.html': ['deck-calculator.html#dck', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#paint', 'square-footage-calculator.html#sqf'],
    'capital-gains-tax-calculator.html': ['federal-income-tax-calculator.html#fit', 'roth-ira-calculator.html#rth', 'compound-interest-calculator.html#ci', 'net-worth-calculator.html#nwt', 'stock-average-calculator.html#stk'],
    'heloc-calculator.html': ['mortgage-calculators.html#mtLtv', 'refinance-calculator.html#rfi', 'loan-calculator.html#loan', 'personal-loan-calculator.html#pln'],
    'personal-loan-calculator.html': ['loan-calculator.html#loan', 'finance-calculators.html#apr', 'debt-consolidation-calculator.html#dcs', 'finance-calculators.html#dti'],
    'square-footage-calculator.html': ['square-meters-to-square-feet-converter.html#ucv', 'construction-calculators.html#fl', 'construction-calculators.html#area', 'gravel-calculator.html#grv', 'wallpaper-calculator.html#wlp', 'paver-calculator.html#pvr', 'drywall-calculator.html#dwl', 'carpet-calculator.html#cpt'],
    'calorie-deficit-calculator.html': ['calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'health-calculators.html#cb', 'protein-calculator.html#prt'],
    'credit-utilization-calculator.html': ['finance-calculators.html#cc', 'finance-calculators.html#dti', 'budget-calculator.html#bgt', 'debt-consolidation-calculator.html#dcs'],
    'budget-calculator.html': ['emergency-fund-calculator.html#efc', 'finance-calculators.html#sav', 'net-worth-calculator.html#nwt', 'credit-utilization-calculator.html#cru', 'wedding-budget-calculator.html#wed'],
    'emergency-fund-calculator.html': ['budget-calculator.html#bgt', 'finance-calculators.html#sav', 'net-worth-calculator.html#nwt', 'cd-calculator.html#cdc', 'article-emergency-fund-guide.html'],
    'net-worth-calculator.html': ['emergency-fund-calculator.html#efc', 'budget-calculator.html#bgt', 'finance-calculators.html#dti', 'roth-ira-calculator.html#rth'],
    'cd-calculator.html': ['compound-interest-calculator.html#ci', 'finance-calculators.html#sav', 'finance-calculators.html#if', 'bond-yield-calculator.html#bdy', 'apy-calculator.html#apy'],
    'roth-ira-calculator.html': ['401k-calculator.html#fok', 'federal-income-tax-calculator.html#fit', 'compound-interest-calculator.html#ci', 'net-worth-calculator.html#nwt', 'rmd-calculator.html#rmd'],
    '401k-calculator.html': ['roth-ira-calculator.html#rth', 'federal-income-tax-calculator.html#fit', 'compound-interest-calculator.html#ci', 'finance-calculators.html#rt', 'rmd-calculator.html#rmd', 'hsa-calculator.html#hsa', 'social-security-calculator.html#ssb'],
    'federal-income-tax-calculator.html': ['net-salary-calculator.html#np', '401k-calculator.html#fok', 'roth-ira-calculator.html#rth', 'finance-calculators.html#dti', 'capital-gains-tax-calculator.html#cgt'],
    'confidence-interval-calculator.html': ['p-value-calculator.html#pvl', 'descriptive-statistics-calculator.html#dst', 'statistics-calculators.html#stStd', 'statistics-calculators.html#z'],
    'slope-calculator.html': ['pythagorean-theorem-calculator.html#pyt', 'linear-equation-solver.html#les', 'math-calculators.html#quad', 'percentage-calculator.html#pct'],
    'pythagorean-theorem-calculator.html': ['square-root-calculator.html#sqr', 'slope-calculator.html#slo', 'circle-calculator.html#cir', 'surface-area-calculator.html#sfa', 'trig-calculator.html#trg'],
    'exponent-calculator.html': ['square-root-calculator.html#sqr', 'scientific-notation-calculator.html#xpn', 'log-calculator.html#lg', 'big-number-calculator.html#bn'],
    'square-root-calculator.html': ['exponent-calculator.html#exn', 'pythagorean-theorem-calculator.html#pyt', 'scientific-calculator.html#scientific', 'prime-factorization-calculator.html#pf'],
    'feddan-converter.html': ['land-area-calculator.html#land-coords', 'converters.html#conv', 'construction-calculators.html#area', 'surface-area-calculator.html#sfa', 'egypt-building-reconciliation-calculator.html#ebr'],
    'horsepower-calculator.html': ['amps-watts-converter.html#awc', 'energy-calculators.html#ec', 'energy-calculators.html#ek', 'converters.html#conv', 'torque-converter.html#trq', 'pressure-converter.html#prs'],
    'mulch-soil-calculator.html': ['gravel-calculator.html#grv', 'construction-calculators.html#volume', 'construction-calculators.html#area', 'land-area-calculator.html#land-coords', 'sod-calculator.html#sod'],
    'gravel-calculator.html': ['mulch-soil-calculator.html#mlc', 'construction-calculators.html#volume', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#area', 'cubic-yard-calculator.html#cyd', 'paver-calculator.html#pvr', 'asphalt-calculator.html#hma'],
    'egfr-calculator.html': ['bmi-calculator.html#bmi', 'lean-body-mass-calculator.html#lbm', 'health-calculators.html#bmr', 'health-calculators.html#hw'],
    'pregnancy-week-calculator.html': ['due-date-calculator.html#hd', 'conception-date-calculator.html#cnc', 'pregnancy-weight-gain-calculator.html#gwt', 'ovulation-calculator.html#ov', 'germany-maternity-leave-calculator.html#msc'],
    'conception-date-calculator.html': ['due-date-calculator.html#hd', 'ovulation-calculator.html#ov', 'pregnancy-week-calculator.html#pwk', 'pregnancy-weight-gain-calculator.html#gwt'],
    'lean-body-mass-calculator.html': ['bmi-calculator.html#bmi', 'health-calculators.html#bf', 'protein-calculator.html#prt', 'health-calculators.html#bmr', 'army-body-fat-calculator.html#abf', 'ideal-weight-calculator.html#iwc', 'bmr-calculator.html#bmx', 'body-fat-calculator.html#bfc'],
    'egypt-income-tax-calculator.html': ['net-salary-calculator.html#np', 'zakat-calculator.html#zakat', 'salary-increase-calculator.html#sri', 'end-of-service-calculator.html#eos', 'income-tax-calculator-india.html#itx', 'jordan-income-tax-calculator.html#jot', 'morocco-income-tax-calculator.html#mir', 'egypt-fuel-price-calculator.html#efp'],
    'annuity-payout-calculator.html': ['compound-interest-calculator.html#ci', 'finance-calculators.html#rt', 'bond-yield-calculator.html#bdy', 'loan-calculator.html#loan', 'swp-calculator.html#swp'],
    'bond-yield-calculator.html': ['compound-interest-calculator.html#ci', 'interest-rate-calculator.html#irc', 'annuity-payout-calculator.html#anp', 'finance-calculators.html#sav'],
    'down-payment-calculator.html': ['mortgage-calculator.html#hm', 'mortgage-calculators.html#mtAfford', 'mortgage-calculators.html#mtLtv', 'rental-yield-calculator.html#ryl', 'closing-cost-calculator.html#ccs'],
    'rental-yield-calculator.html': ['mortgage-calculator.html#hm', 'down-payment-calculator.html#dpm', 'rent-vs-buy-calculator.html#rvb', 'mortgage-calculators.html#mtAfford'],
    'descriptive-statistics-calculator.html': ['statistics-calculators.html#stStd', 'statistics-calculators.html#z', 'p-value-calculator.html#pvl', 'statistics-calculators.html#ci', 'confidence-interval-calculator.html#cin'],
    'big-number-calculator.html': ['scientific-notation-calculator.html#xpn', 'prime-factorization-calculator.html#pf', 'scientific-calculator.html#scientific', 'math-calculators.html#gcl', 'lakh-to-crore-converter.html#lkc'],
    'matrix-calculator.html': ['linear-equation-solver.html#les', 'decimal-to-fraction-converter.html#dtf', 'math-calculators.html#mat', 'scientific-calculator.html#scientific'],
    'inheritance-calculator.html': ['zakat-calculator.html#zakat', 'gold-calculator.html#value', 'percentage-calculator.html#pct', 'hijri-date-converter.html#toHijri'],
    'article-unit-conversion-guide.html': ['cm-to-inches-converter.html#ucv', 'kg-to-lbs-converter.html#ucv', 'celsius-to-fahrenheit-converter.html#ucv'],
    'kmh-to-mph-converter.html': ['km-to-miles-converter.html#ucv', 'celsius-to-fahrenheit-converter.html#ucv', 'converters.html#conv'],
    'liters-to-gallons-converter.html': ['grams-to-ounces-converter.html#ucv', 'km-to-miles-converter.html#ucv', 'converters.html#conv', 'fuel-economy-converter.html#fec'],
    'square-meters-to-square-feet-converter.html': ['feet-to-meters-converter.html#ucv', 'cm-to-feet-converter.html#ucv', 'converters.html#conv', 'feddan-converter.html#fdn', 'square-footage-calculator.html#sqf'],
    'celsius-to-fahrenheit-converter.html': ['kg-to-lbs-converter.html#ucv', 'kmh-to-mph-converter.html#ucv', 'converters.html#conv'],
    'grams-to-ounces-converter.html': ['kg-to-lbs-converter.html#ucv', 'liters-to-gallons-converter.html#ucv', 'converters.html#conv'],
    'kg-to-lbs-converter.html': ['grams-to-ounces-converter.html#ucv', 'cm-to-feet-converter.html#ucv', 'converters.html#conv'],
    'km-to-miles-converter.html': ['kmh-to-mph-converter.html#ucv', 'feet-to-meters-converter.html#ucv', 'converters.html#conv'],
    'feet-to-meters-converter.html': ['cm-to-feet-converter.html#ucv', 'km-to-miles-converter.html#ucv', 'converters.html#conv'],
    'cm-to-feet-converter.html': ['cm-to-inches-converter.html#ucv', 'feet-to-meters-converter.html#ucv', 'converters.html#conv'],
    'cm-to-inches-converter.html': ['cm-to-feet-converter.html#ucv', 'feet-to-meters-converter.html#ucv', 'converters.html#conv'],
    'circle-calculator.html': ['surface-area-calculator.html#sfa', 'construction-calculators.html#area', 'math-calculators.html#pyth', 'scientific-calculator.html#scientific'],
    'significant-figures-calculator.html': ['rounding-calculator.html#rnd', 'scientific-notation-calculator.html#xpn', 'percent-error-calculator.html#pce', 'scientific-calculator.html#scientific'],
    'salary-to-hourly-calculator.html': ['hourly-to-salary-calculator.html#hourly', 'overtime-calculator.html#overtime', 'net-salary-calculator.html#np', 'salary-increase-calculator.html#sri', 'labor-calculators.html#contractor'],
    'interest-rate-calculator.html': ['finance-calculators.html#apr', 'loan-calculator.html#loan', 'car-loan-calculator.html#al', 'finance-calculators.html#lp', 'compound-interest-calculator.html#ci', 'simple-interest-calculator.html#sic'],
    'salary-increase-calculator.html': ['net-salary-calculator.html#np', 'hourly-to-salary-calculator.html#hourly', 'percentage-calculator.html#pct', 'finance-calculators.html#if'],
    'military-time-converter.html': ['time-calculator.html#dur', 'time-zone-converter.html#tz', 'everyday-calculators.html#tc', 'everyday-calculators.html#tcard'],
    'decimal-to-fraction-converter.html': ['math-calculators.html#mf', 'percentage-calculator.html#pct', 'rounding-calculator.html#rnd', 'linear-equation-solver.html#les', 'fraction-calculator.html#frc'],
    'linear-equation-solver.html': ['math-calculators.html#mat', 'math-calculators.html#quad', 'decimal-to-fraction-converter.html#dtf', 'scientific-calculator.html#scientific', 'matrix-calculator.html#mtx', 'ai-math-solver.html#aims'],
    'amps-watts-converter.html': ['voltage-drop-calculator.html#vdr', 'tech-calculators.html#ohm', 'energy-calculators.html#e3', 'energy-calculators.html#ec', 'ac-btu-calculator.html#btu', 'energy-converter.html#enc'],
    'water-tank-calculator.html': ['construction-calculators.html#volume', 'concrete-mix-calculator.html#concrete-mix', 'converters.html', 'cut-fill-calculator.html#cut-fill', 'pool-volume-calculator.html#plv'],
    'day-of-the-week-calculator.html': ['week-number-calculator.html#wk', 'days-between-dates-calculator.html#diff', 'day-counter.html#dcn', 'hijri-date-converter.html#toHijri', 'age-calculator.html#age'],
    'debt-consolidation-calculator.html': ['finance-calculators.html#cc', 'finance-calculators.html#dti', 'loan-calculator.html#loan', 'finance-calculators.html#apr', 'article-credit-card-payoff-guide.html', 'debt-snowball-calculator.html#dsn'],
    'mortgage-payoff-calculator.html': ['mortgage-calculator.html#hm', 'refinance-calculator.html#rfi', 'finance-calculators.html#am', 'rent-vs-buy-calculator.html#rvb', 'article-mortgage-payment-guide.html'],
    'refinance-calculator.html': ['mortgage-calculator.html#hm', 'mortgage-payoff-calculator.html#mpo', 'finance-calculators.html#am', 'finance-calculators.html#apr', 'article-mortgage-payment-guide.html', 'mortgage-points-calculator.html#mpt'],
    'tire-size-calculator.html': ['travel-calculators.html#ts', 'travel-calculators.html#tf', 'car-loan-calculator.html#al', 'converters.html#conv'],
    'molecular-weight-calculator.html': ['molarity-calculator.html#mol', 'molarity-calculator.html#dil', 'scientific-notation-calculator.html#xpn', 'percent-error-calculator.html#pce'],
    'molarity-calculator.html': ['molecular-weight-calculator.html#mw', 'scientific-notation-calculator.html#xpn', 'percentage-calculator.html#pct', 'half-life-calculator.html#hlf', 'density-calculator.html#dns'],
    'voltage-drop-calculator.html': ['tech-calculators.html#ohm', 'resistor-color-code-calculator.html#rcc', 'energy-calculators.html#ec', 'ac-btu-calculator.html#btu', 'amps-watts-converter.html#awc', 'wire-gauge-calculator.html#awg'],
    'resistor-color-code-calculator.html': ['tech-calculators.html#ohm', 'voltage-drop-calculator.html#vdr', 'scientific-notation-calculator.html#xpn', 'number-base-converter.html#nb'],
    'heat-index-calculator.html': ['calorie-calculator.html#calories', 'ac-btu-calculator.html#btu', 'tech-calculators.html#dew', 'sleep-calculator.html#sleep', 'wind-chill-calculator.html#wch'],
    'p-value-calculator.html': ['statistics-calculators.html#z', 'statistics-calculators.html#ci', 'statistics-calculators.html#ss', 'statistics-calculators.html#stStd', 'article-standard-deviation-guide.html', 'descriptive-statistics-calculator.html#dst', 'confidence-interval-calculator.html#cin'],
    'surface-area-calculator.html': ['math-calculators.html#sp', 'construction-calculators.html#volume', 'construction-calculators.html#paint', 'land-area-calculator.html#land-coords', 'circle-calculator.html#cir'],
    'number-sequence-calculator.html': ['compound-interest-calculator.html#ci', 'scientific-calculator.html#scientific', 'math-calculators.html#mean', 'log-calculator.html#lg'],
    'long-division-calculator.html': ['prime-factorization-calculator.html#pf', 'rounding-calculator.html#rnd', 'math-calculators.html#mf', 'percentage-calculator.html#pct'],
    'binary-hex-calculator.html': ['number-base-converter.html#nb', 'base64-encoder-decoder.html#b64', 'ip-subnet-calculator.html#ip', 'scientific-calculator.html#scientific'],
    'day-counter.html': ['days-between-dates-calculator.html#diff', 'date-calculators.html#add', 'week-number-calculator.html#wk', 'age-calculator.html#age', 'article-date-age-calculation-guide.html', 'business-days-calculator.html#bdc'],
    'url-encoder-decoder.html': ['base64-encoder-decoder.html#b64', 'ip-subnet-calculator.html#ip', 'number-base-converter.html#nb', 'tech-calculators.html#dl'],
    'base64-encoder-decoder.html': ['url-encoder-decoder.html#uen', 'number-base-converter.html#nb', 'password-generator.html#pw', 'tech-calculators.html#dl'],
    'shoe-size-converter.html': ['converters.html#conv', 'currency-converter.html#fx', 'article-unit-conversion-guide.html', 'cm-to-inches-converter.html#ucv'],
    'rent-vs-buy-calculator.html': ['mortgage-calculator.html#hm', 'loan-calculator.html#loan', 'compound-interest-calculator.html#ci', 'mortgage-calculators.html#mtAfford', 'rent-affordability-calculator.html#rna'],
    'pregnancy-weight-gain-calculator.html': ['due-date-calculator.html#hd', 'ovulation-calculator.html#ov', 'bmi-calculator.html#bmi', 'calorie-calculator.html#calories'],
    'protein-calculator.html': ['macro-calculator.html#ms', 'calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'health-calculators.html#hw'],
    'dice-roller.html': ['random-number-generator.html#rng', 'statistics-calculators.html#stMean', 'percentage-calculator.html#pct', 'password-generator.html#pw'],
    'scientific-notation-calculator.html': ['rounding-calculator.html#rnd', 'log-calculator.html#lg', 'scientific-calculator.html#scientific', 'number-base-converter.html#nb', 'significant-figures-calculator.html#sgf', 'big-number-calculator.html#bn'],
    'rounding-calculator.html': ['scientific-notation-calculator.html#xpn', 'percent-error-calculator.html#pce', 'percentage-calculator.html#pct', 'scientific-calculator.html#scientific', 'long-division-calculator.html#ldv', 'significant-figures-calculator.html#sgf'],
    'half-life-calculator.html': ['log-calculator.html#lg', 'scientific-notation-calculator.html#xpn', 'scientific-calculator.html#scientific', 'compound-interest-calculator.html#ci'],
    'percent-error-calculator.html': ['percentage-calculator.html#pct', 'rounding-calculator.html#rnd', 'statistics-calculators.html#stMean', 'scientific-notation-calculator.html#xpn'],
    'energy-calculators.html': ['ac-btu-calculator.html#btu', 'voltage-drop-calculator.html#vdr', 'amps-watts-converter.html#awc', 'ev-charging-cost-calculator.html#evc', 'wire-gauge-calculator.html#awg', 'saudi-electricity-bill-calculator.html#seb'],
    'ac-btu-calculator.html': ['energy-calculators.html#ec', 'construction-calculators.html#area', 'converters.html#conv', 'energy-calculators.html#ek', 'saudi-electricity-bill-calculator.html#seb'],
    'period-calculator.html': ['ovulation-calculator.html#ov', 'due-date-calculator.html#hd', 'days-between-dates-calculator.html#diff', 'calorie-calculator.html#calories'],
    'car-loan-calculator.html': ['loan-calculator.html#loan', 'finance-calculators.html#am', 'finance-calculators.html#apr', 'travel-calculators.html#tf', 'interest-rate-calculator.html#irc', 'auto-lease-calculator.html#lse'],
    'ip-subnet-calculator.html': ['number-base-converter.html#nb', 'tech-calculators.html#dl', 'password-generator.html#pw', 'log-calculator.html#lg', 'url-encoder-decoder.html#uen'],
    'time-zone-converter.html': ['time-calculator.html#dur', 'date-calculators.html#diff', 'travel-calculators.html#tt', 'week-number-calculator.html#wk', 'military-time-converter.html#mtc'],
    'log-calculator.html': ['scientific-calculator.html#scientific', 'math-calculators.html#mx', 'number-base-converter.html#nb', 'finance-calculators.html#r72', 'scientific-notation-calculator.html#xpn'],
    'tech-calculators.html': ['ip-subnet-calculator.html#ip', 'number-base-converter.html#nb', 'password-generator.html#pw', 'base64-encoder-decoder.html#b64', 'url-encoder-decoder.html#uen', 'resistor-color-code-calculator.html#rcc', 'voltage-drop-calculator.html#vdr', 'amps-watts-converter.html#awc', 'unix-timestamp-converter.html#unx', 'color-contrast-checker.html#ccr', 'hex-to-rgb-converter.html#hxc', 'data-storage-converter.html#dsc', 'aspect-ratio-calculator.html#asr', 'ppi-calculator.html#ppi', 'bandwidth-converter.html#bwc', 'wind-chill-calculator.html#wch'],
    'sleep-calculator.html': ['calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'health-calculators.html#hw', 'age-calculator.html#age'],
    'password-generator.html': ['random-number-generator.html#rng', 'number-base-converter.html#nb', 'tech-calculators.html#dl', 'base64-encoder-decoder.html#b64'],
    'roman-numeral-converter.html': ['number-base-converter.html#nb', 'prime-factorization-calculator.html#pf', 'scientific-calculator.html#scientific'],
    'number-base-converter.html': ['roman-numeral-converter.html#rom', 'password-generator.html#pw', 'scientific-calculator.html#scientific', 'base64-encoder-decoder.html#b64', 'binary-hex-calculator.html#bhx', 'lakh-to-crore-converter.html#lkc'],
    'prime-factorization-calculator.html': ['math-calculators.html#gcl', 'math-calculators.html#mf', 'roman-numeral-converter.html#rom', 'percentage-calculator.html#pct', 'big-number-calculator.html#bn', 'math-calculators.html#mr', 'long-division-calculator.html#ldv', 'lcm-gcf-calculator.html#lcg'],
    'time-calculator.html': ['time-zone-converter.html#tz', 'everyday-calculators.html#tc', 'hourly-to-salary-calculator.html#hourly', 'overtime-calculator.html#overtime', 'week-number-calculator.html#wk', 'military-time-converter.html#mtc'],
    'week-number-calculator.html': ['days-between-dates-calculator.html#diff', 'time-calculator.html#dur', 'age-calculator.html#age', 'hijri-date-converter.html#toHijri', 'day-of-the-week-calculator.html#dow'],
    'ovulation-calculator.html': ['period-calculator.html#pd', 'due-date-calculator.html#hd', 'days-between-dates-calculator.html#diff', 'calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'health-calculators.html#hw'],
    'random-number-generator.html': ['math-calculators.html#prob', 'math-calculators.html#perm', 'percentage-calculator.html#pct', 'statistics-calculators.html#stMean', 'dice-roller.html#dice'],
    'land-area-calculator.html': ['surveying-calculator.html#sv-inverse', 'rebar-weight-calculator.html#rebar', 'concrete-mix-calculator.html#concrete-mix', 'brick-calculator.html#bricks', 'construction-calculators.html#area', 'construction-calculators.html#cc', 'converters.html#conv', 'feddan-converter.html#fdn', 'egypt-building-reconciliation-calculator.html#ebr'],
    'rebar-weight-calculator.html': ['concrete-mix-calculator.html#concrete-mix', 'brick-calculator.html#bricks', 'construction-calculators.html#cc', 'land-area-calculator.html#land-coords', 'construction-calculators.html#volume', 'construction-calculators.html#area'],
    'construction-calculators.html': ['concrete-mix-calculator.html#concrete-mix', 'brick-calculator.html#bricks', 'plaster-tile-calculator.html#plaster', 'land-area-calculator.html#land-coords', 'rebar-weight-calculator.html#rebar', 'surveying-calculator.html#sv-inverse', 'cut-fill-calculator.html#cut-fill', 'water-tank-calculator.html#wtk', 'circle-calculator.html#cir', 'gravel-calculator.html#grv', 'mulch-soil-calculator.html#mlc', 'square-footage-calculator.html#sqf', 'fence-calculator.html#fnc', 'deck-calculator.html#dck', 'cubic-yard-calculator.html#cyd', 'roof-pitch-calculator.html#rpt', 'pool-volume-calculator.html#plv', 'paver-calculator.html#pvr', 'wallpaper-calculator.html#wlp', 'drywall-calculator.html#dwl', 'asphalt-calculator.html#hma', 'carpet-calculator.html#cpt', 'sod-calculator.html#sod', 'siding-calculator.html#sdg', 'grout-calculator.html#grt', 'attic-insulation-calculator.html#ins', 'progress-payment-calculator.html#prg'],
    'surveying-calculator.html': ['land-area-calculator.html#land-coords', 'cut-fill-calculator.html#cut-fill', 'math-calculators.html#pyth', 'construction-calculators.html#area'],
    'cut-fill-calculator.html': ['surveying-calculator.html#sv-inverse', 'land-area-calculator.html#land-coords', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#volume'],
    'brick-calculator.html': ['concrete-mix-calculator.html#concrete-mix', 'plaster-tile-calculator.html#plaster', 'rebar-weight-calculator.html#rebar', 'construction-calculators.html#area', 'progress-payment-calculator.html#prg'],
    'concrete-mix-calculator.html': ['rebar-weight-calculator.html#rebar', 'brick-calculator.html#bricks', 'plaster-tile-calculator.html#plaster', 'construction-calculators.html#volume'],
    'plaster-tile-calculator.html': ['brick-calculator.html#bricks', 'concrete-mix-calculator.html#concrete-mix', 'construction-calculators.html#paint', 'construction-calculators.html#area', 'drywall-calculator.html#dwl', 'grout-calculator.html#grt'],
    'article-construction-guide.html': ['land-area-calculator.html#land-coords', 'rebar-weight-calculator.html#rebar'],
    'travel-calculators.html': ['currency-converter.html#fx', 'tire-size-calculator.html#tire', 'mileage-reimbursement-calculator.html#mlg', 'egypt-fuel-price-calculator.html#efp'],
    'converters.html': ['currency-converter.html#fx', 'land-area-calculator.html#land-coords', 'shoe-size-converter.html#shoe', 'cm-to-inches-converter.html#ucv', 'kg-to-lbs-converter.html#ucv', 'celsius-to-fahrenheit-converter.html#ucv', 'km-to-miles-converter.html#ucv', 'cooking-measurement-converter.html#ckc', 'lakh-to-crore-converter.html#lkc'],
    'accounting-calculator.html': ['vat-calculator.html#vat', 'percentage-calculator.html#pct', 'profit-loss.html#margin', 'scientific-calculator.html#scientific'],
    'finance-calculators.html': ['car-loan-calculator.html#al', 'loan-calculator.html#loan', 'mortgage-calculator.html#hm', 'compound-interest-calculator.html#ci', 'accounting-calculator.html#accounting', 'currency-converter.html#fx', 'rent-vs-buy-calculator.html#rvb', 'debt-consolidation-calculator.html#dcs', 'interest-rate-calculator.html#irc', 'net-worth-calculator.html#nwt', 'emergency-fund-calculator.html#efc', 'budget-calculator.html#bgt', 'credit-utilization-calculator.html#cru', 'dividend-yield-calculator.html#dvy', 'debt-to-income-ratio-calculator.html#ted', 'salary-deduction-limit-calculator.html#sdl', 'debt-snowball-calculator.html#dsn', 'loan-comparison-calculator.html#lcm', 'sip-calculator.html#sip', 'gst-calculator.html#gst', 'emi-calculator.html#emi', 'income-tax-calculator-india.html#itx', 'jordan-income-tax-calculator.html#jot', 'morocco-income-tax-calculator.html#mir', 'gratuity-calculator-india.html#gty', 'fd-calculator.html#fdc', 'rd-calculator.html#rdc', 'ppf-calculator.html#ppf', 'sukanya-samriddhi-yojana-calculator.html#ssy', 'hra-calculator.html#hra', 'ctc-to-in-hand-salary-calculator.html#ctc', 'epf-calculator.html#epf', 'nps-calculator.html#nps', 'atal-pension-yojana-calculator.html#atl', 'post-office-mis-calculator.html#pom', 'scss-calculator.html#scs', 'nsc-calculator.html#nsc', 'kvp-calculator.html#kvp', 'swp-calculator.html#swp', 'simple-interest-calculator.html#sic'],
    'article-compound-interest.html': ['compound-interest-calculator.html#ci'],
    'compound-interest-calculator.html': ['finance-calculators.html#sav', 'finance-calculators.html#r72', 'finance-calculators.html#si', 'finance-calculators.html#rt', 'article-compound-interest.html', '401k-calculator.html#fok', 'roth-ira-calculator.html#rth', 'cd-calculator.html#cdc', 'cagr-calculator.html#cgr', 'apy-calculator.html#apy', 'sip-calculator.html#sip', 'fd-calculator.html#fdc', 'rd-calculator.html#rdc', 'simple-interest-calculator.html#sic'],
    'article-loan-emi-guide.html': ['loan-calculator.html#loan'],
    'loan-calculator.html': ['car-loan-calculator.html#al', 'finance-calculators.html#am', 'finance-calculators.html#apr', 'finance-calculators.html#dti', 'mortgage-calculator.html#hm', 'article-loan-emi-guide.html', 'debt-consolidation-calculator.html#dcs', 'interest-rate-calculator.html#irc', 'personal-loan-calculator.html#pln', 'heloc-calculator.html#hlc', 'loan-comparison-calculator.html#lcm', 'emi-calculator.html#emi'],
    'profit-loss.html': ['accounting-calculator.html#accounting'],
    'gold-calculator.html': ['zakat-calculator.html#zakat', 'inheritance-calculator.html#inh'],
    'health-calculators.html': ['period-calculator.html#pd', 'sleep-calculator.html#sleep', 'calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'ovulation-calculator.html#ov', 'due-date-calculator.html#hd', 'macro-calculator.html#ms', 'article-calorie-guide.html', 'protein-calculator.html#prt', 'pregnancy-weight-gain-calculator.html#gwt', 'heat-index-calculator.html#hix', 'a1c-calculator.html#a1c', 'pace-calculator.html#pac', 'blood-pressure-calculator.html#bpc', 'bmr-calculator.html#bmx', 'body-fat-calculator.html#bfc'],
    'article-bmi-healthy-weight-guide.html': ['bmi-calculator.html#bmi', 'calorie-calculator.html#calories', 'article-calorie-guide.html'],
    'article-calorie-guide.html': ['calorie-calculator.html#calories', 'bmi-calculator.html#bmi'],
    'article-percentage-discount-guide.html': ['discount-calculator.html#dc', 'percentage-calculator.html#pct'],
    'article-date-age-calculation-guide.html': ['days-between-dates-calculator.html#diff', 'age-calculator.html#age'],
    'math-calculators.html': ['log-calculator.html#lg', 'roman-numeral-converter.html#rom', 'prime-factorization-calculator.html#pf', 'percentage-calculator.html#pct', 'random-number-generator.html#rng', 'scientific-calculator.html#scientific', 'percent-error-calculator.html#pce', 'rounding-calculator.html#rnd', 'scientific-notation-calculator.html#xpn', 'half-life-calculator.html#hlf', 'dice-roller.html#dice', 'surface-area-calculator.html#sfa', 'number-sequence-calculator.html#seq', 'long-division-calculator.html#ldv', 'linear-equation-solver.html#les', 'decimal-to-fraction-converter.html#dtf', 'matrix-calculator.html#mtx', 'big-number-calculator.html#bn', 'square-root-calculator.html#sqr', 'pythagorean-theorem-calculator.html#pyt', 'slope-calculator.html#slo', 'exponent-calculator.html#exn', 'fraction-calculator.html#frc', 'lcm-gcf-calculator.html#lcg'],
    'statistics-calculators.html': ['scientific-calculator.html#scientific', 'p-value-calculator.html#pvl', 'descriptive-statistics-calculator.html#dst', 'confidence-interval-calculator.html#cin'],
    'date-calculators.html': ['time-zone-converter.html#tz', 'time-calculator.html#dur', 'week-number-calculator.html#wk', 'days-between-dates-calculator.html#diff', 'age-calculator.html#age', 'hijri-date-converter.html#toHijri', 'hijri-date-converter.html#hijriAge', 'day-counter.html#dcn', 'day-of-the-week-calculator.html#dow', 'military-time-converter.html#mtc'],
    'labor-calculators.html': ['net-salary-calculator.html#np', 'hourly-to-salary-calculator.html#hourly', 'overtime-calculator.html#overtime', 'end-of-service-calculator.html#eos', 'salary-increase-calculator.html#sri', 'thirteenth-salary-calculator.html#dct', 'vacation-pay-calculator.html#vpy', 'brazil-vacation-pay-calculator.html#frs', 'brazil-termination-pay-calculator.html#rsc', 'france-severance-pay-calculator.html#ilc', 'spain-severance-pay-calculator.html#isv', 'russia-sick-pay-calculator.html#skp', 'germany-maternity-leave-calculator.html#msc', 'germany-holiday-entitlement-calculator.html#ula', 'spain-unemployment-benefit-calculator.html#upr', 'uae-gratuity-calculator.html#uag', 'saudi-social-security-calculator.html#ssa'],
    'everyday-calculators.html': ['discount-calculator.html#dc', 'vat-calculator.html#vat', 'bmi-calculator.html#bmi', 'percentage-calculator.html#pct', 'dni-letter-calculator.html#dni', 'gst-calculator.html#gst'],
    'discount-calculator.html': ['percentage-calculator.html#pct', 'vat-calculator.html#vat', 'everyday-calculators.html#tax', 'profit-loss.html#margin', 'article-percentage-discount-guide.html'],
    'education-calculators.html': ['gpa-calculator.html#uni-gpa', 'weighted-percentage-calculator.html#weighted', 'molarity-calculator.html#mol', 'molecular-weight-calculator.html#mw', 'grade-average-calculator.html#gav', 'density-calculator.html#dns', 'cgpa-to-percentage-calculator.html#cgp', 'marks-percentage-calculator.html#mkp'],
    'gpa-calculator.html': ['education-calculators.html#gp', 'education-calculators.html#gr', 'weighted-percentage-calculator.html#weighted', 'percentage-calculator.html#pct', 'article-gpa-guide.html', 'grade-average-calculator.html#gav', 'cgpa-to-percentage-calculator.html#cgp'],
    'article-gpa-guide.html': ['gpa-calculator.html#uni-gpa'],
    'vat-calculator.html': ['accounting-calculator.html#accounting', 'everyday-calculators.html#tax', 'discount-calculator.html#dc', 'profit-loss.html#margin', 'gst-calculator.html#gst', 'progress-payment-calculator.html#prg'],
    'zakat-calculator.html': ['zakat-al-fitr-calculator.html#zakat-fitr', 'gold-calculator.html#value', 'hijri-date-converter.html#toHijri', 'finance-calculators.html#sav', 'inheritance-calculator.html#inh'],
    'zakat-al-fitr-calculator.html': ['ramadan-countdown.html#ramadan', 'zakat-calculator.html#zakat', 'hijri-date-converter.html#toHijri', 'ramadan-countdown.html#ramadan-dates', 'inheritance-calculator.html#inh'],
    'ramadan-countdown.html': ['zakat-al-fitr-calculator.html#zakat-fitr', 'zakat-al-fitr-calculator.html#fidya', 'hijri-date-converter.html#toHijri', 'zakat-calculator.html#zakat'],
    'end-of-service-calculator.html': ['net-salary-calculator.html#np', 'hourly-to-salary-calculator.html#hourly', 'days-between-dates-calculator.html#diff', 'gratuity-calculator-india.html#gty', 'uae-gratuity-calculator.html#uag', 'saudi-social-security-calculator.html#ssa'],
    'hijri-date-converter.html': ['ramadan-countdown.html#ramadan', 'date-calculators.html#age', 'days-between-dates-calculator.html#diff', 'zakat-calculator.html#zakat'],
    'weighted-percentage-calculator.html': ['gpa-calculator.html#uni-gpa', 'education-calculators.html#gp', 'education-calculators.html#gr', 'percentage-calculator.html#pct', 'grade-average-calculator.html#gav'],
    'calorie-calculator.html': ['bmi-calculator.html#bmi', 'macro-calculator.html#ms', 'health-calculators.html#cb', 'article-calorie-guide.html', 'calorie-deficit-calculator.html#cdf', 'bmr-calculator.html#bmx'],
    'mortgage-calculator.html': ['mortgage-calculators.html#mtAfford', 'loan-calculator.html#loan', 'mortgage-calculators.html#mtTax', 'finance-calculators.html#dti', 'article-mortgage-payment-guide.html', 'rent-vs-buy-calculator.html#rvb', 'refinance-calculator.html#rfi', 'mortgage-payoff-calculator.html#mpo', 'down-payment-calculator.html#dpm', 'rental-yield-calculator.html#ryl', 'closing-cost-calculator.html#ccs', 'debt-to-income-ratio-calculator.html#ted'],
    'mortgage-calculators.html': ['mortgage-calculator.html#hm', 'loan-calculator.html#loan', 'finance-calculators.html#dti', 'article-mortgage-payment-guide.html', 'rent-vs-buy-calculator.html#rvb', 'refinance-calculator.html#rfi', 'mortgage-payoff-calculator.html#mpo', 'emi-calculator.html#emi'],
    'macro-calculator.html': ['calorie-calculator.html#calories', 'health-calculators.html#bmr', 'bmi-calculator.html#bmi', 'health-calculators.html#hw', 'article-calorie-guide.html', 'protein-calculator.html#prt', 'carb-calculator.html#crb'],
    'due-date-calculator.html': ['ovulation-calculator.html#ov', 'days-between-dates-calculator.html#diff', 'calorie-calculator.html#calories', 'bmi-calculator.html#bmi', 'hijri-date-converter.html#toHijri', 'article-health-metrics.html', 'pregnancy-weight-gain-calculator.html#gwt', 'pregnancy-week-calculator.html#pwk', 'conception-date-calculator.html#cnc'],
    'bmi-calculator.html': ['calorie-calculator.html#calories', 'health-calculators.html#bf', 'health-calculators.html#hw', 'article-bmi-healthy-weight-guide.html', 'kg-to-lbs-converter.html#ucv', 'cm-to-feet-converter.html#ucv', 'waist-to-hip-ratio-calculator.html#whr', 'waist-to-height-ratio-calculator.html#wht', 'ideal-weight-calculator.html#iwc'],
    'percentage-calculator.html': ['discount-calculator.html#dc', 'vat-calculator.html#vat', 'weighted-percentage-calculator.html#weighted', 'scientific-calculator.html#scientific', 'cgpa-to-percentage-calculator.html#cgp', 'marks-percentage-calculator.html#mkp'],
    'scientific-calculator.html': ['percentage-calculator.html#pct', 'math-calculators.html#quad', 'math-calculators.html#pyth', 'statistics-calculators.html#stStd', 'ai-math-solver.html#aims'],
    'age-calculator.html': ['days-between-dates-calculator.html#diff', 'date-calculators.html#add', 'hijri-date-converter.html#hijriAge', 'article-date-age-calculation-guide.html', 'dog-age-calculator.html#dga', 'height-calculator.html#hgt', 'birthday-calculator.html#bth'],
    'currency-converter.html': ['vat-calculator.html#vat', 'discount-calculator.html#dc', 'loan-calculator.html#loan', 'converters.html#conv'],
    'net-salary-calculator.html': ['end-of-service-calculator.html#eos', 'overtime-calculator.html#overtime', 'hourly-to-salary-calculator.html#hourly', 'labor-calculators.html#contractor', 'article-pay-time-clock-guide.html', 'salary-increase-calculator.html#sri', 'egypt-income-tax-calculator.html#egt', 'federal-income-tax-calculator.html#fit'],
    'overtime-calculator.html': ['hourly-to-salary-calculator.html#hourly', 'net-salary-calculator.html#np', 'labor-calculators.html#contractor', 'end-of-service-calculator.html#eos', 'article-pay-time-clock-guide.html', 'salary-to-hourly-calculator.html#sth', 'thirteenth-salary-calculator.html#dct', 'uae-gratuity-calculator.html#uag'],
    'hourly-to-salary-calculator.html': ['overtime-calculator.html#overtime', 'net-salary-calculator.html#np', 'labor-calculators.html#contractor', 'end-of-service-calculator.html#eos', 'article-pay-time-clock-guide.html', 'salary-to-hourly-calculator.html#sth'],
    'days-between-dates-calculator.html': ['date-calculators.html#add', 'age-calculator.html#age', 'hijri-date-converter.html#toHijri', 'ramadan-countdown.html#ramadan', 'article-date-age-calculation-guide.html', 'day-counter.html#dcn', 'countdown-calculator.html#cdn', 'business-days-calculator.html#bdc']
  };
  const plain = v => { const d = document.createElement('span'); d.innerHTML = v || ''; return d.textContent || ''; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function t(key, fallback){
    if(!window.I18N) return fallback;
    const d = I18N[document.documentElement.lang] || {}, en = I18N.en || {};
    const v = d[key] !== undefined ? d[key] : en[key];
    return v !== undefined ? plain(v) : fallback;
  }

  function picks(){
    const tools = Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : [];
    const byHref = h => tools.find(x => x.href === h);
    const fileOf = x => x.href.split('#')[0];
    const out = [];
    const add = x => { if(x && fileOf(x) !== page && !out.includes(x)) out.push(x); };
    (EXTRA[page] || []).map(byHref).forEach(add);
    // category hubs list every dedicated page of their category (new pages appear automatically)
    const isHub = /-calculators\.html$/.test(page) || ['converters.html', 'profit-loss.html', 'gold-calculator.html'].includes(page);
    const own = isHub && tools.find(x => fileOf(x) === page);
    if(own){
      const seen = new Set(out.map(fileOf));
      tools.forEach(x => { const f = fileOf(x); if(x.category === own.category && f !== page && !seen.has(f) && !/^article-/.test(f)){ seen.add(f); add(x); } });
    }
    const home = ARTICLE_PAGE[page];
    if(home){
      tools.filter(x => fileOf(x) === home).slice(0, 4).forEach(add);   // tools this guide talks about
    } else {
      const guide = Object.keys(ARTICLE_PAGE).find(a => ARTICLE_PAGE[a] === page);
      if(guide) add(byHref(guide));                                      // the guide for this category
    }
    POPULAR.map(byHref).forEach(x => { if(out.length < 8) add(x); });
    return out.slice(0, own ? 120 : 8);   // hubs: every dedicated page of the category
  }

  let section = null;
  function render(){
    const list = picks();
    if(!list.length) return;
    if(!section) section = document.querySelector('section.related-section');   // static copy pre-rendered by qa/static_related.js
    if(!section){
      section = document.createElement('section');
      section.className = 'related-section';
      const footer = document.querySelector('footer');
      (footer && footer.parentNode) ? footer.parentNode.insertBefore(section, footer) : document.body.appendChild(section);
    }
    const open = t('relOpen', 'Open calculator');
    section.innerHTML =
      '<h2 class="section rel-title">' + esc(t('relTitle', 'Related Calculators')) + '</h2>' +
      '<p class="lead rel-sub">' + esc(t('relSub', 'Explore more tools from this category and beyond.')) + '</p>' +
      '<div class="grid cards4 rel-grid">' + list.map(x =>
        '<a class="card cat-rel" href="' + esc(window.numeraToolHref ? numeraToolHref(x) : x.href) + '">' +
          '<h3 class="rel-name">' + esc(t(x.key, x.title)) + '</h3>' +
          '<span class="more">' + esc(x.category === 'navArticles' ? t('navArticles', 'Guides') : open) + ' →</span>' +
        '</a>').join('') + '</div>';
  }

  document.addEventListener('numera:languagechange', render);
  if(window.I18N && I18N.en) render();
})();
