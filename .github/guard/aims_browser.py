"""Guard: AI Math Solver page in a real phone browser, 8 languages (21 Dec 2026).
Every example button must give a checked answer; a loan sentence must open the loan calculator filled in (smart fill); ?q= must solve; the homepage strip must lead to an answer;
a printed photo must be read into the box (en); no JavaScript errors; nothing wider than the phone.
usage: python3 aims_browser.py BASE --json out.json"""
import sys, json, os, re
from urllib.parse import quote
from playwright.sync_api import sync_playwright
BASE = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
L = ['en', 'ar', 'de', 'fr', 'es', 'pt', 'ru', 'zh']; IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'aims_ocr.png')
fails = []; passed = 0
FILL_Q = {'en': 'loan of $200,000 at 6.5% for 30 years', 'ar': 'قرض ٢٠٠ ألف بفائدة ٦٫٥٪ لمدة ٣٠ سنة', 'de': 'Kredit 200.000 € zu 6,5 % für 30 Jahre',
          'fr': 'prêt de 200 000 € à 6,5 % sur 30 ans', 'es': 'préstamo de 200.000 al 6,5% a 30 años', 'pt': 'empréstimo de 200 mil a 6,5% por 30 anos',
          'ru': 'кредит 200 тыс под 6,5% на 30 лет', 'zh': '贷款20万 利率6.5% 30年'}
def bad(code, msg): fails.append({'severity': 'critical', 'code': code, 'message': msg[:300]})
def pre(l): return BASE + ('' if l == 'en' else l + '/')
DONE = '() => !document.getElementById("aimsOut").hidden && !document.getElementById("aimsGo").disabled'
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        for l in L:
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
            try:
                pg.goto(pre(l) + 'ai-math-solver.html', wait_until='load', timeout=60000)
                exs = pg.eval_on_selector_all('[data-ex]', 'e => e.map(x => x.getAttribute("data-ex"))')
                if len(exs) < 8: bad('aims_page', f'{l}/ai-math-solver.html: only {len(exs)} example buttons')
                for ex in exs:
                    pg.click(f'[data-ex="{ex}"]'); pg.wait_for_function(DONE, timeout=40000)
                    if pg.query_selector('#aimsOut .aims-err') or not pg.query_selector('#aimsOut .aims-ans li') or not pg.query_selector('#aimsOut .aims-ok'):
                        bad('aims_example', f'{l}: example «{ex}» did not give a checked answer: {pg.inner_text("#aimsOut")[:120]}')
                    else: passed += 1
                if pg.evaluate('document.documentElement.scrollWidth') > 392: bad('visitor_sideways', f'{l}/ai-math-solver.html wider than a phone')
                pg.goto(pre(l) + 'ai-math-solver.html?q=7x-3%3D4x%2B12', wait_until='load'); pg.wait_for_selector('#aimsOut .aims-ans li', timeout=40000)
                if 'x = 5' not in pg.inner_text('#aimsOut .aims-ans').replace('\u2009', ' '): bad('aims_wrong', f'{l}: ?q=7x-3=4x+12 did not give x = 5')
                else: passed += 1
                if l == 'en' and os.path.exists(IMG):
                    pg.set_input_files('#aimsFile', IMG)
                    pg.wait_for_function('() => /\\b(ok|bad)\\b/.test(document.getElementById("aimsSt").className)', timeout=180000)
                    v = pg.input_value('#aimsQ').replace(' ', '')
                    if '2x+5=17' not in v: bad('aims_photo', f'photo reader read «{v}» instead of 2x + 5 = 17')
                    else: passed += 1
                # smart fill (22 Dec): a loan sentence in the page language → card → the real loan calculator, numbers typed, owner-confirmed 1,264.14
                pg.goto(pre(l) + 'ai-math-solver.html?q=' + quote(FILL_Q[l]), wait_until='load'); pg.wait_for_selector('#aimsOut .aims-fill-go', timeout=40000)
                pg.click('#aimsOut .aims-fill-go'); pg.wait_for_url(re.compile(r'loan-calculator\.html'), timeout=30000); pg.wait_for_timeout(900)
                vals = pg.evaluate('() => ["loanAmount","loanRate","loanTerm"].map(i => document.getElementById(i).value)')
                res = re.sub(r'\D', '', pg.inner_text('#loan .result'))
                if vals != ['200000', '6.5', '30'] or '126414' not in res: bad('aims_fill', f'{l}: «{FILL_Q[l]}» opened the loan calculator with {vals}, result {res[:30]}')
                else: passed += 1
                pg.goto(pre(l), wait_until='load')
                if not pg.query_selector('form.aims-home input[name=q]'): bad('aims_home', f'{l}: homepage AI solver box missing')
                else:
                    pg.fill('#aimsHomeQ', '2x+3=11'); pg.click('form.aims-home button'); pg.wait_for_selector('#aimsOut .aims-ans li', timeout=40000)
                    if 'x = 4' not in pg.inner_text('#aimsOut .aims-ans'): bad('aims_home', f'{l}: homepage box did not lead to x = 4')
                    else: passed += 1
            except Exception as e:
                bad('aims_page', f'{l}/ai-math-solver.html: {str(e).splitlines()[0]}')
            if errs: bad('visitor_js_error', f'{l}/ai-math-solver.html: {errs[0]}')
            pg.close()
        b.close()
except Exception as e:
    bad('test_crash', f'aims_browser: {e}')
res = {'passed': passed, 'fails': fails}
if OUT: json.dump(res, open(OUT, 'w'))
print(f'AIMS BROWSER: {passed} passed, {len(fails)} failed'); [print('FAIL', f['code'], f['message']) for f in fails]
sys.exit(1 if fails else 0)
