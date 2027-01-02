/* Node unit tests for the zakat engine, parser and live-price validator in calculator-site/calculators.js */
const fs = require('fs'), vm = require('vm');
const noop = () => {};
const ctx = {console, Math, Number, Date, JSON, Object, Array, String, isFinite, isNaN, parseFloat, Promise, setTimeout, clearTimeout,
  document: {addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: {lang: 'ar'}},
  window: {addEventListener: noop}, location: {hash: '', search: ''}, navigator: {}, localStorage: {getItem: () => null, setItem: noop}};
ctx.window.document = ctx.document; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[2] || 'calculators.js', 'utf8'), ctx);
const {zakatEngine: E, zkParseNumber: P, zkLiveParse: L} = ctx;
let pass = 0, fail = 0; const out = [];
function t(id, name, fn){ try { const r = fn(); if(r === true){ pass++; out.push(`PASS ${id} ${name}`); } else { fail++; out.push(`FAIL ${id} ${name} :: ${r}`); } } catch(e){ fail++; out.push(`FAIL ${id} ${name} :: threw ${e.message}`); } }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) ? true : `got ${JSON.stringify(a)} want ${JSON.stringify(b)}`;
const base = {cash: null, goldG: null, karat: 24, goldPrice: 120.43, jewelG: null, jewelRule: 'include', silverG: null, silverPrice: 1.6, invest: null, recv: null, debts: null, nisabStd: 'gold'};
const run = o => E(Object.assign({}, base, o));
// ---- engine ----
t('U01', 'all empty, prices given -> below, zakat 0', () => { const r = run({}); return eq([r.status, r.netC, r.zakatC, r.nisabC], ['below', 0, 0, 1023655]); });
t('U02', 'all empty, no prices -> needPrice, no NaN', () => { const r = run({goldPrice: null, silverPrice: null}); return eq([r.status, r.nisabC, r.zakatC, r.netC], ['needPrice', null, null, 0]); });
t('U03', 'zero values -> below', () => { const r = run({cash: 0, goldG: 0, debts: 0}); return eq([r.status, r.zakatC], ['below', 0]); });
t('U04', 'cash only above nisab: 20000 -> 500.00', () => { const r = run({cash: 20000}); return eq([r.status, r.zakatC], ['due', 50000]); });
t('U05', '24K 100 g', () => { const r = run({goldG: 100, karat: 24}); return eq([r.pureGoldG, r.goldValueC], [100, 1204300]); });
t('U06', '22K 100 g -> 91.6667 g', () => { const r = run({goldG: 100, karat: 22}); return eq([+r.pureGoldG.toFixed(4), r.goldValueC], [91.6667, 1103942]); });
t('U07', '21K 50 g -> 43.75 g = 5268.81', () => { const r = run({goldG: 50, karat: 21}); return eq([r.pureGoldG, r.goldValueC], [43.75, 526881]); });
t('U08', '18K 100 g -> 75 g = 9032.25', () => { const r = run({goldG: 100, karat: 18}); return eq([r.pureGoldG, r.goldValueC], [75, 903225]); });
t('U09', '14K 24 g -> 14 g', () => { const r = run({goldG: 24, karat: 14}); return eq(r.pureGoldG, 14); });
t('U10', 'default example 20000 + 50 g 21K - 2000 -> 581.72', () => { const r = run({cash: 20000, goldG: 50, karat: 21, debts: 2000}); return eq([r.netC, r.nisabC, r.status, r.zakatC], [2326881, 1023655, 'due', 58172]); });
t('U11', 'jewelry exclude 20 of 50 g 21K: taxable 26.25 g, excluded 17.5 g, subtracted once', () => { const r = run({goldG: 50, jewelG: 20, karat: 21, jewelRule: 'exclude'}); return eq([r.pureGoldG, r.excludedPureG, r.totalPureGoldG, r.goldValueC], [26.25, 17.5, 43.75, zkc(26.25 * 120.43)]); });
function zkc(x){ return ctx.zkCents(x); }
t('U12', 'jewelry include: all gold counted', () => { const r = run({goldG: 50, jewelG: 20, karat: 21, jewelRule: 'include'}); return eq([r.pureGoldG, r.excludedPureG], [43.75, 0]); });
t('U13', 'jewelry > gold -> error, no result', () => { const r = run({goldG: 50, jewelG: 80}); return eq([r.ok, r.status, r.errors[0].field, r.errors[0].code, r.zakatC], [false, 'invalid', 'jewelG', 'jewelGtGold', undefined]); });
t('U14', 'jewelry = gold, exclude -> 0 taxable gold', () => { const r = run({goldG: 50, jewelG: 50, jewelRule: 'exclude', karat: 21}); return eq([r.pureGoldG, r.goldValueC], [0, 0]); });
t('U15', 'silver counted once: 1000 g x 1.6 = 1600', () => { const r = run({silverG: 1000}); return eq([r.silverValueC, r.assetsC], [160000, 160000]); });
t('U16', 'gold nisab 85 x 120.43 = 10236.55', () => eq(run({}).nisabC, 1023655));
t('U17', 'gold21 nisab = 8956.98', () => eq(run({nisabStd: 'gold21'}).nisabC, 895698));
t('U17h', 'Hanafi gold nisab 87.48 g = 10535.22', () => eq(run({nisabStd: 'goldH'}).nisabC, 1053522));
t('U17s', 'Hanafi silver nisab 612.36 g = 979.78', () => eq(run({nisabStd: 'silverH'}).nisabC, 97978));
t('U17b', 'Hanafi gold: 10300 cash is below (majority 85 g would be due)', () => eq([run({cash: 10300, nisabStd: 'goldH'}).status, run({cash: 10300}).status], ['below', 'due']));
t('U17w', 'Hanafi silver without silver price asks for it', () => run({silverPrice: null, nisabStd: 'silverH'}).warnings.some(w => w.code === 'needNisabSilver'));
t('U18', 'silver nisab 595 x 1.6 = 952.00', () => eq(run({nisabStd: 'silver'}).nisabC, 95200));
t('U19', 'EQUAL to nisab (10236.55) -> due, 255.91', () => { const r = run({cash: 10236.55}); return eq([r.status, r.zakatC], ['due', 25591]); });
t('U20', 'one cent below nisab -> below', () => { const r = run({cash: 10236.54}); return eq([r.status, r.zakatC], ['below', 0]); });
t('U21', 'equal silver nisab 952 -> due 23.80', () => { const r = run({cash: 952, nisabStd: 'silver'}); return eq([r.status, r.zakatC], ['due', 2380]); });
t('U22', 'debts reduce net', () => { const r = run({cash: 15000, debts: 5000}); return eq([r.netC, r.status], [1000000, 'below']); });
t('U23', 'debts > assets -> negative net shown, warning, below', () => { const r = run({cash: 1000, debts: 5000}); return eq([r.netC, r.status, r.zakatC, r.warnings.map(w => w.code)], [-400000, 'below', 0, ['netNegative']]); });
t('U24', 'receivables + investments added', () => { const r = run({cash: 5000, recv: 3000, invest: 4000}); return eq([r.assetsC, r.status, r.zakatC], [1200000, 'due', 30000]); });
t('U25', 'negative number passed to engine -> error', () => { const r = run({cash: -5000}); return eq([r.ok, r.errors[0].code], [false, 'negative']); });
t('U26', 'NaN / Infinity passed -> error', () => { const a = run({cash: NaN}), b = run({goldG: Infinity}); return eq([a.ok, a.errors[0].code, b.ok, b.errors[0].code], [false, 'invalid', false, 'invalid']); });
t('U27', 'gold weight without price -> needPrice, never 0', () => { const r = run({goldG: 200, goldPrice: null, nisabStd: 'silver'}); return eq([r.status, r.goldValueC, r.netC, r.warnings[0].code], ['needPrice', null, null, 'needGoldPrice']); });
t('U28', 'silver weight without price -> needPrice', () => { const r = run({silverG: 500, silverPrice: 0}); return eq([r.status, r.silverValueC, r.warnings[0].code], ['needPrice', null, 'needSilverPrice']); });
t('U29', 'decimals: 1234.56 cash + 0.01', () => { const r = run({cash: 1234.56, recv: 0.01}); return eq(r.assetsC, 123457); });
t('U30', 'huge but valid 1e12 -> exact cents', () => { const r = run({cash: 1e12}); return eq([r.netC, r.zakatC], [1e14, 2.5e12]); });
t('U31', 'overflow beyond safe integer -> error', () => { const r = run({goldG: 1e7, goldPrice: 1e9}); return eq([r.ok, r.errors[0].code], [false, 'tooLarge']); });
t('U32', 'invalid karat rejected', () => eq(run({karat: 23}).ok, false));
t('U33', '0.1+0.2 style: 0.1 + 0.2 cash = 0.30 exactly', () => eq(run({cash: 0.1, recv: 0.2}).assetsC, 30));
t('U34', 'rounding half-up of zakat: 10000.20 -> 250.005 -> 250.01', () => eq(run({cash: 10000.2, goldPrice: 1}).zakatC, 25001));
t('U35', 'switching standard does not alter inputs/values', () => { const a = run({cash: 9000, goldG: 10}), b = run({cash: 9000, goldG: 10, nisabStd: 'silver'}); return eq([a.netC === b.netC, a.status, b.status], [true, 'below', 'due']); });
t('U36', 'gold nisab with only silver price -> needPrice (not 0)', () => { const r = run({cash: 50000, goldPrice: null}); return eq([r.status, r.nisabC, r.warnings[0].code], ['needPrice', null, 'needNisabGold']); });
// ---- parser ----
const pv = (s, o) => { const r = P(s, o); return r.ok ? (r.empty ? 'EMPTY' : r.value) : 'E:' + r.code; };
t('P01', 'empty and spaces', () => eq([pv(''), pv('   ')], ['EMPTY', 'EMPTY']));
t('P02', 'Arabic-Indic digits ٥٠٠٠٠', () => eq(pv('٥٠٠٠٠'), 50000));
t('P03', 'Persian digits ۱۲۳', () => eq(pv('۱۲۳'), 123));
t('P04', 'Arabic decimal mark ١٢٫٥', () => eq(pv('١٢٫٥'), 12.5));
t('P05', 'Arabic thousands mark ١٠٬٠٠٠', () => eq(pv('١٠٬٠٠٠'), 10000));
t('P06', 'English 1,500.75 and 1500.75', () => eq([pv('1,500.75'), pv('1500.75')], [1500.75, 1500.75]));
t('P07', 'negative forms', () => eq([pv('-5'), pv('−5'), pv('٫-')], ['E:negative', 'E:negative', 'E:invalid']));
t('P08', 'invalid characters', () => eq([pv('12abc'), pv('abc'), pv('1e5'), pv('$100'), pv('Infinity'), pv('NaN')], ['E:invalid', 'E:invalid', 'E:invalid', 'E:invalid', 'E:invalid', 'E:invalid']));
t('P09', 'ambiguous separators', () => eq([pv('1.2.3'), pv('12,34,567'), pv('1,5000')], ['E:ambiguous', 'E:ambiguous', 'E:ambiguous']));
t('P10', '1,500 in ar/en = 1500; in de = ambiguous', () => eq([pv('1,500'), pv('1,500', {commaDecimal: true})], [1500, 'E:ambiguous']));
t('P11', 'decimal comma 12,5 = 12.5', () => eq([pv('12,5'), pv('12,50', {commaDecimal: true})], [12.5, 12.5]));
t('P12', 'German 1.500,50', () => eq(pv('1.500,50', {commaDecimal: true}), 1500.5));
t('P13', 'too large', () => eq([pv('1' + '0'.repeat(400)), pv('20000000000000', {max: 1e13})], ['E:tooLarge', 'E:tooLarge']));
t('P14', 'leading dot, trailing dot, plus sign', () => eq([pv('.5'), pv('5.'), pv('+7')], [0.5, 5, 7]));
t('P15', 'RTL marks and NBSP ignored', () => eq(pv('\u200F20\u00A0000'), 20000));
// ---- live parser ----
const now = Date.parse('2026-12-03T12:00:00Z');
t('L01', 'valid response SAR', () => { const p = L({price: 4000, updatedAt: '2026-12-03T11:00:00Z'}, {price: 50}, {result: 'success', rates: {SAR: 3.75}, time_last_update_unix: now / 1000 - 3600}, 'SAR', now); return eq([p.gold, p.silver, p.stale], ['482.26', '6.03', false]); });
t('L02', 'price as string garbage -> data error', () => { try { L({price: 'abc'}, {price: 50}, null, 'USD', now); return 'no throw'; } catch(e){ return eq(e.zk, 'data'); } });
t('L03', 'zero/negative price -> data error', () => { try { L({price: 0}, {price: -1}, null, 'USD', now); return 'no throw'; } catch(e){ return eq(e.zk, 'data'); } });
t('L04', 'missing currency in rates -> cur error', () => { try { L({price: 4000}, {price: 50}, {rates: {EUR: 0.9}}, 'XYZ', now); return 'no throw'; } catch(e){ return eq(e.zk, 'cur'); } });
t('L05', 'FX result=error -> data error', () => { try { L({price: 4000}, {price: 50}, {result: 'error'}, 'SAR', now); return 'no throw'; } catch(e){ return eq(e.zk, 'data'); } });
t('L06', 'old timestamp -> stale', () => eq(L({price: 4000, updatedAt: '2026-11-20T00:00:00Z'}, {price: 50}, null, 'USD', now).stale, true));
t('L07', 'missing timestamp -> stale (never pretend it is current)', () => { const p = L({price: 4000}, {price: 50}, null, 'USD', now); return eq([p.stale, p.auTime], [true, null]); });
t('L08', 'absurd price (1e9) rejected', () => { try { L({price: 1e9}, {price: 50}, null, 'USD', now); return 'no throw'; } catch(e){ return eq(e.zk, 'data'); } });
console.log(out.join('\n')); console.log(`\nUNIT: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
