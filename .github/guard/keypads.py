"""Deep QA: keypad calculators (scientific + desk/accounting) driven by real button clicks, all 8 languages.
usage: python3 keypads.py [base]
"""
import asyncio, math, re, sys
from playwright.async_api import async_playwright

import json
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
if JSON_OUT in ARGS:
    ARGS.remove(JSON_OUT)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8111/').rstrip('/') + '/'
LANGS = ['', 'ar/', 'de/', 'fr/', 'es/', 'zh/', 'pt/', 'ru/']
DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
# (keys, expected number)  — keys are button labels
SCI = [(['2', '+', '3', '×', '4', '='], 14), (['(', '2', '+', '3', ')', '×', '4', '='], 20),
       (['2', 'xʸ', '1', '0', '='], 1024), (['√', '8', '1', ')', '='], 9), (['5', 'n!', '='], 120),
       (['sin', '3', '0', ')', '='], 0.5), (['1', '0', '0', '÷', '8', '='], 12.5), (['7', '−', '1', '0', '='], -3)]
DESK = [(['1', '0', '0', 'TAX+'], 115), (['1', '1', '5', 'TAX−'], 100), (['2', '0', '0', '×', '1', '5', '%'], 30),
        (['1', '2', '+', '8', '='], 20), (['9', '÷', '4', '='], 2.25), (['5', '0', '−', '8', '0', '='], -30)]


def num(t):
    t = (t or '').translate(DIG).replace('\u2212', '-').replace('\u00a0', '').replace(' ', '')
    t = t.replace('٬', ',').replace('٫', '.')
    m = re.search(r'-?\d[\d.,]*', t)
    if not m:
        return None
    s = m.group(0)
    if ',' in s and '.' in s:
        s = s.replace(',', '') if s.rfind('.') > s.rfind(',') else s.replace('.', '').replace(',', '.')
    elif ',' in s:
        s = s.replace(',', '.') if len(s.split(',')[-1]) != 3 else s.replace(',', '')
    return float(s)


async def press(pg, label):
    btn = pg.locator('.calc button', has_text=re.compile('^' + re.escape(label) + '$')).first
    await btn.click()


async def main():
    fails = passed = 0
    gf = []
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for L in LANGS:
            await pg.goto(BASE + L + 'scientific-calculator.html', wait_until='networkidle'); await pg.wait_for_timeout(300)
            for keys, exp in SCI:
                await press(pg, 'AC')
                for k in keys:
                    await press(pg, k)
                await pg.wait_for_timeout(40)
                shown = await pg.evaluate("document.getElementById('scExpr').value || document.getElementById('scPrev').textContent")
                v = num(shown)
                if v is not None and math.isclose(v, exp, rel_tol=1e-6, abs_tol=1e-9):
                    passed += 1
                else:
                    fails += 1; print('FAIL sci', L or 'en', ''.join(keys), '->', repr(shown), 'expected', exp); gf.append({'severity': 'high', 'code': 'wrong_result', 'message': f"scientific ({L or 'en'}) {' '.join(keys)} -> {shown!r}, expected {exp}"})
            await pg.goto(BASE + L + 'accounting-calculator.html', wait_until='networkidle'); await pg.wait_for_timeout(300)
            await pg.evaluate("(() => { const e = document.getElementById('acRate'); e.value = '15'; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); })()")
            for keys, exp in DESK:
                await press(pg, 'AC')
                for k in keys:
                    await press(pg, k)
                await pg.wait_for_timeout(40)
                shown = await pg.evaluate("document.getElementById('acDisp').textContent")
                v = num(shown)
                if v is not None and math.isclose(v, exp, rel_tol=1e-6, abs_tol=1e-9):
                    passed += 1
                else:
                    fails += 1; print('FAIL desk', L or 'en', ''.join(keys), '->', repr(shown), 'expected', exp); gf.append({'severity': 'high', 'code': 'wrong_result', 'message': f"desk calculator ({L or 'en'}) {' '.join(keys)} -> {shown!r}, expected {exp}"})
        await br.close()
    print(f'KEYPADS: {passed} passed, {fails} failed, JS errors {len(errs)}')
    gf += [{'severity': 'critical', 'code': 'js_error', 'message': 'keypad run: ' + e[:200]} for e in errs[:3]]
    if JSON_OUT:
        json.dump({'passed': passed, 'fails': gf}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
