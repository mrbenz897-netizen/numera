"""Calcrely guard: browser smoke test with known answers.

Usage: python3 smoke.py <base_url> [--json out.json]
Opens real pages in headless Chromium, types inputs, compares outputs with hand-computed values,
and checks the main pages in all 8 languages load without JavaScript errors.
"""
import asyncio, json, re, sys
from playwright.async_api import async_playwright

BASE = sys.argv[1].rstrip('/') + '/'
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
LANGS = ['en', 'ar', 'de', 'fr', 'es', 'zh', 'pt', 'ru']
# (page, {input: value}, {output_id: expected substring or 're:regex'}, note)
V = [
 ('health-calculators.html', {'bfWeight': 80, 'bfHeight': 180, 'bfAge': 40, 'bfSex': 'm'}, {'bfPct': '22.6%', 'bfCat': 'Normal'}, 'Deurenberg men: 1.2*24.69+0.23*40-16.2=22.6? see calc'),
 ('health-calculators.html', {'bcDrinks': 4, 'bcWeight': 70, 'bcHours': 1, 'bcSex': 'm'}, {'bcLevel': '0.103%', 'bcStatus': 'Above'}, 'Widmark 56/(70000*.68)*100-.015'),
 ('health-calculators.html', {'tdeeWeight': 60, 'tdeeHeight': 165, 'tdeeAge': 30, 'tdeeGender': 'female', 'tdeeActivity': '1.55'}, {'tdeeValue': '2,046 kcal'}, 'Mifflin female *1.55'),
 ('crypto-calculators.html', {'crHash': 200, 'crNetHash': 1000, 'crReward': 3.125, 'crPrice': 90000, 'crPower': 3500, 'crCost': 0.06}, {'crMiningDaily': '$8.10', 'crMiningNet': '$3.06'}, '200/1e9*144*3.125*90000'),
 ('statistics-calculators.html', {'corrX': '1 2 3 4 5', 'corrY': '2 4 5 4 5'}, {'corrR': '0.775', 'corrNote': 'Strong correlation'}, 'pearson'),
 ('statistics-calculators.html', {'stModeValue': '1 2 2 3 3 3'}, {'stModeResult': '3'}, 'mode'),
 ('education-calculators.html', {'snCurrent': 70, 'snCurTotal': 100, 'snTarget': 80, 'snTgtTotal': 100}, {'snScore': '90.0 / 100', 'snPct': '90.0%'}, '0.8*200-70=90'),
 ('labor-calculators.html', {'pcSalary': 52000, 'pcPeriods': '26', 'pcDeduction': 20}, {'pcGross': '$2,000.00', 'pcNet': '$1,600.00'}, 'biweekly'),
 ('finance-calculators.html', {'ccBalance': 5000, 'ccApr': 24, 'ccPayment': 50}, {'ccMonths': 'Never'}, 'payment below interest'),
 ('math-calculators.html', {'matA': 4, 'matB': 7, 'matC': 2, 'matD': 6}, {'matDet': '10.00', 'matInv': '[ 0.600, -0.700 ; -0.200, 0.400 ]'}, 'inverse'),
 ('math-calculators.html', {'permN': 5, 'permR': 2}, {'permResult': '20', 'permComb': '10'}, 'nPr nCr'),
 ('math-calculators.html', {'permN': 3, 'permR': 5}, {'permResult': '—'}, 'r>n'),
 ('finance-calculators.html', {'rtAge': 30, 'rtTarget': 60, 'rtMonthly': 100, 'rtRate': 0}, {'retFV': '$36,000.00'}, 'zero rate'),
 ('tech-calculators.html', {'spDistance': 100, 'spTime': 2}, {'spResult': '50.00 km/h'}, 'speed'),
 ('tech-calculators.html', {'dSpeed': 60, 'dTime': 1.5}, {'distResult': '90.00 km'}, 'distance'),
 ('finance-calculators.html', {'scSal1': 50000, 'scSal2': 60000}, {'scBetter': 'Salary 2'}, 'key->text'),
 ('labor-calculators.html', {'crTarget': 120000, 'crDays': 220, 'crExpenses': 20}, {'crDaily': '$654.55', 'crHourly': '$81.82', 'crMonthly': '$12,000.00'}, '144000/220; *220/12'),
 ('education-calculators.html', {'gpaGrade1': 'A', 'gpaGrade2': 'B', 'gpaGrade3': 'C', 'gpaGrade4': '', 'gpaGrade5': 'F', 'gpaGrade6': ''}, {'gpaResult': '2.25'}, '(4+3+2+0)/4'),
 ('energy-calculators.html', {'soSize': 3, 'soCost': 15000, 'soPrice': 0.15, 'soUsage': 6000}, {'soSavings': '$585.00/yr', 'soPayback': '25.6 years', 'soTotal': '$14,625.00'}, '3*1300*0.15'),
 ('finance-calculators.html', {'dtiIncome': 5000, 'dtiDebts': 2000}, {'dtiStatus': 'High'}, 'dti 40%? -> High'),
 ('finance-calculators.html', {'amPrincipal': 200000, 'amRate': 5, 'amTerm': 30}, {'amPayment': '$1,073.64'}, 'term in years x12'),
 ('finance-calculators.html', {'slPrincipal': 30000, 'slRate': 5, 'slTerm': 10}, {'slPayment': '$318.20'}, 'student loan'),
 ('finance-calculators.html', {'aprInterest': 2000, 'aprBalance': 20000, 'aprTerm': 5}, {'aprResult': '3.93%'}, 'N-ratio'),
 ('health-calculators.html', {'pcDistance': 10, 'pcPace': 5}, {'pcTime': '50:00', 'pcSpeed': '12.0 km/h'}, 'pace'),
 ('health-calculators.html', {'hdLmp': '2026-01-01'}, {'hdResult': '2026-10-08'}, 'Naegele +280'),
 ('math-calculators.html', {'raA1': 3, 'raA2': 6, 'raB1': 10}, {'raB2': '20.00'}, 'ratio'),
 ('construction-calculators.html', {'stHeight': 3000, 'stRiser': 180, 'stTread': 250}, {'stSteps': '17', 'stRun': '4,000 mm'}, 'stairs'),
 ('construction-calculators.html', {'ccLength': 5, 'ccWidth': 4, 'ccDepth': 10}, {'ccVolume': '2.00', 'ccBags': '109'}, 'concrete cm/100'),
 ('construction-calculators.html', {'tileArea': 30, 'tileSize': 30, 'tileWaste': 10}, {'tileResult': '334', 'tileResult2': '367'}, 'tiles ceil'),
 ('everyday-calculators.html', {'upPrice1': 10, 'upWeight1': 2, 'upPrice2': 15, 'upWeight2': 3}, {'upBetter': 'Same'}, 'tie'),
 ('gold-calculator.html', {'guPrice': 3110.34768}, {'guGram': '$100.00', 'guPenny': '$155.52', 'guTola': '$1,166.38'}, 'dwt 1.55517 g'),
 ('tech-calculators.html', {'densMass': 10, 'densVol': 2}, {'densResult': '5.000 kg/m³'}, 'density units'),
 ('tech-calculators.html', {'wcTemp': 10, 'wcWind': 15}, {'wcResult': '-7 °F'}, 'NWS'),
 ('tech-calculators.html', {'wcTemp': 10, 'wcWind': 2}, {'wcResult': '10 °F'}, 'calm wind'),
 ('tech-calculators.html', {'dewTemp': 25, 'dewHum': 60}, {'dewResult': '17 °C'}, 'magnus'),
 ('tech-calculators.html', {'dewTemp': 25, 'dewHum': 0}, {'dewResult': '—'}, 'rh 0 guard'),
 ('education-calculators.html', {'snCurrent': 50, 'snCurTotal': 100, 'snTarget': 90, 'snTgtTotal': 100}, {'snPct': 'not achievable'}, '>100%'),
 ('education-calculators.html', {'snCurrent': 95, 'snCurTotal': 100, 'snTarget': 40, 'snTgtTotal': 100}, {'snPct': 'already reached'}, 'done'),
 ('date-calculators.html', {'ageBirth': '1995-06-15'}, {'ageDays': r're:^\d{1,3}(,\d{3})+ days$'}, 'formatted days'),
 ('date-calculators.html', {'addDate': '2026-11-26', 'addDays': 30}, {'addResult': '2026-12-26'}, 'add'),
 ('date-calculators.html', {'addDate': '2026-03-01', 'addDays': -1}, {'addResult': '2026-02-28'}, 'subtract'),
 ('date-calculators.html', {'diffFrom': '2026-03-01', 'diffTo': '2026-04-01'}, {'diffDays': '31 days'}, 'diff across DST'),
 ('days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-01-02'}, {'diffDays': '1 day'}, 'singular day'),
 ('ar/days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-12-31'}, {'diffDays': '364 يومًا'}, 'ar plural 11-99'),
 ('ar/days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-01-04'}, {'diffDays': '3 أيام'}, 'ar plural 3-10'),
 ('ru/days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-01-22'}, {'diffDays': '21 день'}, 'ru plural 21'),
 ('ru/days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-12-31'}, {'diffDays': '364 дня'}, 'ru plural 364'),
 ('travel-calculators.html', {'ttDist': 100, 'ttSpeed': 60}, {'ttResult': '1 h 40 min'}, 'tt'),
 ('travel-calculators.html', {'ttDist': 299.99, 'ttSpeed': 100}, {'ttResult': '3 h 0 min'}, 'no 60 min'),
 ('converters.html', {'cvCategory': 'data', 'cvValue': 1, 'cvFrom': 'gb', 'cvTo': 'mb'}, {'cvResult': '1,000'}, 'decimal GB'),
]

V += [
 ('zakat-calculator.html', {}, {'zkDue': '581.72'}, 'default example 20000 + 50 g 21K - 2000'),
 ('vat-calculator.html', {'vtMode': 'add', 'vtAmount': 1000, 'vtRate': 15}, {'vtGross': '1,150.00', 'vtTax': '150.00'}, 'VAT add 15%'),
 ('vat-calculator.html', {'vtMode': 'remove', 'vtAmount': 119, 'vtRate': 19}, {'vtNet': '100.00'}, 'VAT remove 19%'),
 ('end-of-service-calculator.html', {}, {'eosDue': '45,000.00'}, 'default 10000 SAR, 7 years'),
 ('energy-calculators.html', {'ecPower': 1500, 'ecHours': 3, 'ecDays': 30, 'ecPrice': 0.373}, {'ecKwh': '135.00', 'ecCost': '50.36'}, 'electricity'),
 ('mortgage-calculators.html', {'mtPrincipal': 300000, 'mtRate': 6.5, 'mtYears': 30}, {'mtMonthly': '1,896.20'}, 'mortgage'),
 ('percentage-calculator.html', {'pq1a': 15, 'pq1b': 200}, {'pq1r': '30'}, '15% of 200'),
]
# Pages checked in every language: must load, no JS errors, key result present (digits only, any script).
# Zakat: non-USD languages start without a sample metal price on purpose (no silent prices), so we type them.
LANG_PAGES = [('index.html', {}, None, None),
              ('zakat-calculator.html', {'zkGoldPrice': 120.43, 'zkSilverPrice': 1.6}, 'zkDue', '58172'),
              ('vat-calculator.html', {'vtMode': 'add', 'vtAmount': 1000, 'vtRate': 15}, 'vtGross', '115000'),
              ('end-of-service-calculator.html', {}, 'eosDue', '4500000'),
              ('currency-converter.html', {'fxAmt': 100, 'fxFrom': 'USD', 'fxTo': 'SAR'}, 'fxOut', '37500'),
              ('overtime-calculator.html', {}, 'otGross', '121000'),
              ('due-date-calculator.html', {'hdLmp': '2026-01-01'}, 'hdResult', '20261008'),
              ('macro-calculator.html', {'msKcal': 2000, 'msP': 25, 'msF': 30}, 'msGC', '225'),
              ('mortgage-calculator.html', {}, 'hmTotal', '257262'),
              ('net-salary-calculator.html', {}, 'npNet', '1228125')]   # spec step 6 (fixed SAR peg)
GET = '''(ids) => Object.fromEntries(ids.map(i => [i, (document.getElementById(i)||{}).textContent]))'''
SET = '''([id, v]) => { const e = document.getElementById(id); if(!e) return 'MISSING ' + id; e.value = v;
  e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); return 'ok'; }'''
DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')
fails, passed = [], 0


def check(ok, sev, code, msg):
    global passed
    if ok:
        passed += 1
    else:
        fails.append({'severity': sev, 'code': code, 'message': msg}); print('FAIL', sev, code, msg)


async def goto(pg, url):
    for attempt in range(3):
        try:
            r = await pg.goto(url, wait_until='networkidle', timeout=45000)
            await pg.wait_for_timeout(350)
            return r
        except Exception as e:
            if attempt == 2:
                raise
            await pg.wait_for_timeout(3000)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context()
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        cur = None
        for page, ins, outs, note in V:
            try:
                if page != cur or not ins:
                    r = await goto(pg, BASE + page); cur = page
                    check(r is not None and r.status == 200, 'critical', 'http', f'{page}: HTTP {r.status if r else "none"}')
                for k, v in ins.items():
                    res = await pg.evaluate(SET, [k, str(v)])
                    check(res == 'ok', 'high', 'missing_input', f'{page}: {res}')
                await pg.wait_for_timeout(60)
                got = await pg.evaluate(GET, list(outs))
                for oid, exp in outs.items():
                    g = (got.get(oid) or '').strip()
                    ok = re.search(exp[3:], g) if exp.startswith('re:') else (exp in g)
                    check(bool(ok), 'high', 'wrong_result', f'{page} {oid}: got {g!r}, expected {exp!r} ({note})')
            except Exception as e:
                check(False, 'critical', 'page_failed', f'{page}: {str(e)[:200]}')
        check(not errs, 'critical', 'js_error', 'JavaScript errors (en): ' + ' | '.join(errs[:3]))
        for lang in LANGS:
            errs.clear()
            for page, ins, oid, digits in LANG_PAGES:
                url = BASE + ('' if lang == 'en' else lang + '/') + ('' if page == 'index.html' else page)
                try:
                    r = await goto(pg, url)
                    check(r is not None and r.status == 200, 'critical', 'http', f'{url}: HTTP {r.status if r else "none"}')
                    title = (await pg.title()).strip()
                    check(bool(title), 'high', 'title', f'{url}: empty title')
                    html_lang = await pg.evaluate('document.documentElement.lang')
                    check(html_lang.startswith(lang), 'high', 'lang', f'{url}: html lang {html_lang!r}')
                    for k, v in ins.items():
                        res = await pg.evaluate(SET, [k, str(v)])
                        check(res == 'ok', 'high', 'missing_input', f'{url}: {res}')
                    await pg.wait_for_timeout(60)
                    if oid:
                        g = ((await pg.evaluate(GET, [oid])).get(oid) or '').translate(DIG)
                        d = re.sub(r'[^0-9]', '', g)
                        check(bool(d) and (digits is None or digits in d), 'high', 'wrong_result',
                              f'{url} {oid}: got {g!r}' + (f', expected digits {digits}' if digits else ''))
                except Exception as e:
                    check(False, 'critical', 'page_failed', f'{url}: {str(e)[:200]}')
            check(not errs, 'critical', 'js_error', f'JavaScript errors ({lang}): ' + ' | '.join(errs[:3]))
        await b.close()
    print(f'SMOKE: {passed} passed, {len(fails)} failed')
    if OUT:
        with open(OUT, 'w', encoding='utf-8') as f:
            json.dump({'passed': passed, 'fails': fails}, f, ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)

asyncio.run(main())
