"""Guard: site search (spec step 4) — typo tolerance + suggested calculators, header search on a calculator page
in all 8 languages and the big search box on the home page.
usage: python3 search_check.py [base] [--json out.json]
"""
import asyncio, json, sys
from playwright.async_api import async_playwright

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
if JSON_OUT in ARGS: ARGS.remove(JSON_OUT)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8111/').rstrip('/') + '/'

# (language folder, query, href that must be in the first 3 results)  — '' = no result expected
CASES = [
 ('', 'loan', 'loan-calculator.html#loan'),                     # normal search unchanged
 ('', 'mortage', 'mortgage-calculators.html#mtPay'),
 ('', 'percentge', 'percentage-calculator.html#pct'),
 ('', 'compund interest', 'compound-interest-calculator.html#ci'),
 ('', 'bmi calculater', 'bmi-calculator.html#bmi'),
 ('', 'discout', 'discount-calculator.html#dc'),
 ('', 'calory', 'calorie-calculator.html#calories'),
 ('', 'zzqxw', ''),
 ('ar/', 'زكاه', 'zakat-calculator.html#zakat'),
 ('ar/', 'زكات', 'zakat-calculator.html#zakat'),
 ('ar/', 'مكافئة نهاية الخدمة', 'end-of-service-calculator.html#eos'),
 ('ar/', 'ضريبه القيمه المضافه', 'vat-calculator.html#vat'),
 ('ar/', 'نسبه مئويه', 'percentage-calculator.html#pct'),
 ('de/', 'Hypotek', 'mortgage-calculators.html#mtPay'),
 ('fr/', 'pourcentge', 'percentage-calculator.html#pct'),
 ('es/', 'descuetno', 'discount-calculator.html#dc'),
 ('pt/', 'emprestimo', 'loan-calculator.html#loan'),
 ('ru/', 'ипотечнго', 'mortgage-calculators.html#mtPay'),
 ('', 'hourly salary', 'hourly-to-salary-calculator.html#hourly'),
 ('', 'days betwen dates', 'days-between-dates-calculator.html#diff'),
 ('zh/', '折扣', 'discount-calculator.html#dc'),
]
SUGG = {'': 'percentage-calculator.html', 'ar/': 'end-of-service-calculator.html'}

READ = '''() => [...document.querySelectorAll('#searchResults .sr-item')].map(a => a.getAttribute('href').replace(/^\\/(?:ar|de|fr|es|pt|ru|zh)\\//, '').replace(/^\\//, ''))'''


async def main():
    res, errs = [], []
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={'width': 1280, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        cur = None
        for lang, q, exp in CASES:
            if cur != lang:
                await pg.goto(BASE + lang + 'vat-calculator.html', wait_until='networkidle'); await pg.wait_for_timeout(300); cur = lang
            await pg.fill('#siteSearch', ''); await pg.fill('#siteSearch', q); await pg.wait_for_timeout(250)
            got = await pg.evaluate(READ)
            ok = (exp in got[:3]) if exp else (got == [])
            res.append({'case': f'{lang or "en/"} header "{q}"', 'ok': ok, 'got': got[:4], 'exp': exp})
        for lang, first in SUGG.items():
            # header: empty box -> suggested list
            await pg.goto(BASE + lang + 'vat-calculator.html', wait_until='networkidle'); await pg.wait_for_timeout(300)
            await pg.click('#siteSearch'); await pg.wait_for_timeout(200)
            got = await pg.evaluate(READ); head = await pg.locator('#searchResults .sr-head').count()
            res.append({'case': f'{lang or "en/"} header suggested', 'ok': head == 1 and len(got) == 6 and got[0].startswith(first), 'got': got, 'exp': first})
            # home page big search: suggested + typo
            await pg.goto(BASE + lang + 'index.html', wait_until='networkidle'); await pg.wait_for_timeout(300)
            await pg.click('#searchInput'); await pg.wait_for_timeout(200)
            hg = await pg.evaluate("() => [...document.querySelectorAll('#homeSearchResults a')].map(a => a.getAttribute('href'))")
            res.append({'case': f'{lang or "en/"} home suggested', 'ok': len(hg) == 6 and first in hg[0], 'got': hg, 'exp': first})
            q, exp = ('mortage', 'mortgage-calculators.html') if not lang else ('زكات', 'zakat-calculator.html')
            await pg.fill('#searchInput', q); await pg.wait_for_timeout(200)
            hg = await pg.evaluate("() => [...document.querySelectorAll('#homeSearchResults a')].map(a => a.getAttribute('href'))")
            res.append({'case': f'{lang or "en/"} home "{q}"', 'ok': any(exp in h for h in hg[:3]), 'got': hg[:4], 'exp': exp})
        await br.close()
    fails = [r for r in res if not r['ok']]
    for r in fails:
        print('FAIL', r['case'], '| got', r['got'], '| expected', r['exp'] or 'no result')
    print(f'SEARCH: {len(res) - len(fails)} passed, {len(fails)} failed; JS errors {len(errs)}')
    if JSON_OUT:
        gf = [{'severity': 'high', 'code': 'search_broken', 'message': f"{r['case']}: got {r['got']}, expected {r['exp'] or 'no result'}"} for r in fails]
        gf += [{'severity': 'critical', 'code': 'js_error', 'message': 'search run: ' + e[:200]} for e in errs[:3]]
        json.dump({'passed': len(res) - len(fails), 'fails': gf}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
