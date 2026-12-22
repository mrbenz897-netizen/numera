"""Guard: "Copy result" and "Reset" buttons on EVERY calculator (spec step 3).
For each calculator with a result box:
  1. remember the field values + result rows right after load,
  2. change every visible field (numbers, dates, selects, checkboxes),
  3. click Reset -> every field and every result row must be back to the remembered state,
  4. click Copy result -> clipboard must contain the title, every visible result value and the link to the calculator.
Keypad calculators (accounting, scientific) must NOT get these buttons (they have their own AC / clear keys).
usage: python3 buttons.py [base] [--langs en,ar] [--json out.json]
"""
import asyncio, glob, json, os, re, sys
from playwright.async_api import async_playwright

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
LANGS_ARG = sys.argv[sys.argv.index('--langs') + 1] if '--langs' in sys.argv else 'en,ar'
for x in (JSON_OUT, LANGS_ARG):
    if x in ARGS: ARGS.remove(x)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8111/').rstrip('/') + '/'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LANGS = ['' if l == 'en' else l + '/' for l in LANGS_ARG.split(',')]
NO_BUTTONS = {'accounting', 'scientific', 'aims'}   # aims = AI math solver: own copy buttons + Clear, no result rows (calculators.js adds no copy/reset there)

PAGES = []
for f in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
    s = open(f, encoding='utf-8').read()
    ids = re.findall(r'<div class="calc" id="([^"]+)"', s)
    if ids and 'name="robots" content="noindex' not in s:
        PAGES.append((os.path.basename(f), ids))

STATE = '''(id) => { const c = document.getElementById(id);
  const f = [...c.querySelectorAll('input[id], select[id], textarea[id]')].filter(e => !e.closest('.cr-share,.ac-tape') && e.type !== 'button' && e.type !== 'file');
  const vis = e => !!e.getClientRects().length;
  return {fields: f.map(e => e.id + '=' + ((e.type === 'checkbox' || e.type === 'radio') ? e.checked : e.value)),
          rows: [...c.querySelectorAll('.result .rrow')].filter(vis).map(r => r.textContent.replace(/\\s+/g, ' ').replace(/\\d\\d:\\d\\d:\\d\\d/g, 'hh:mm:ss').trim()),   /* live countdown clocks tick */
          vals: [...c.querySelectorAll('.result .rrow')].filter(vis).map(r => { const k = [...r.children].filter(vis); return (k.length > 1 ? k[k.length - 1] : r).textContent.replace(/\\s+/g, ' ').trim(); }).filter(v => v && v !== '—' && v !== '-'),
          title: (c.querySelector('.calc-head h2, h2') || {}).textContent,
          hasCres: !!c.querySelector('.cr-share [data-cr="cres"]'), hasReset: !!c.querySelector('.cr-share [data-cr="reset"]')}; }'''

MUTATE = '''(id) => { const c = document.getElementById(id); let n = 0;
  const f = [...c.querySelectorAll('input[id], select[id], textarea[id]')].filter(e => !e.closest('.cr-share,.ac-tape') && e.type !== 'button' && e.type !== 'file' && !e.disabled && !e.readOnly && e.getClientRects().length);
  const fire = e => { e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); n++; };
  for (const e of f) {
    if (e.type === 'checkbox') { e.checked = !e.checked; fire(e); }
    else if (e.type === 'radio') { if (!e.checked) { e.checked = true; fire(e); } }
    else if (e.tagName === 'SELECT') { if (e.options.length > 1) { e.selectedIndex = (e.selectedIndex + 1) % e.options.length; fire(e); } }
    else if (e.type === 'date') { e.value = '2021-03-15'; fire(e); }
    else if (e.type === 'time') { e.value = '07:45'; fire(e); }
    else { const v = parseFloat(e.value); e.value = isNaN(v) ? '7' : String(Math.round((v * 2 + 3) * 100) / 100); fire(e); }
  }
  return n; }'''


async def main():
    results, errs = [], []
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx = await br.new_context(permissions=['clipboard-read', 'clipboard-write'])
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("window.prompt = () => null;")
        await pg.route(re.compile(r'^https?://(?!127\.0\.0\.1|localhost|calcrely\.com)'), lambda r: r.abort())
        for lang in LANGS:
            for page, ids in PAGES:
                if lang and not os.path.exists(os.path.join(ROOT, lang.strip('/'), page)):
                    continue
                url = BASE + lang + page
                r = await pg.goto(url, wait_until='load')
                if not r or r.status not in (200, 304):
                    print('skip (not published in this language):', url, r and r.status)
                    continue                      # page not published in this language (e.g. English/Arabic-only pages)
                await pg.wait_for_timeout(40)
                for cid in ids:
                    tag = f'{lang or "en/"}{page}#{cid}'
                    if not await pg.evaluate('id => !!document.getElementById(id)', cid):
                        continue                  # block exists only in some languages (e.g. en-only #nwa on net worth)
                    def rec(ok, detail=''):
                        results.append({'calc': tag, 'status': 'ok' if ok else 'FAIL', 'detail': detail})
                    s0 = await pg.evaluate(STATE, cid)
                    if cid in NO_BUTTONS:
                        rec(not s0['hasCres'] and not s0['hasReset'], 'keypad calculator must not get copy/reset buttons')
                        continue
                    if not (s0['hasCres'] and s0['hasReset']):
                        rec(False, 'copy-result / reset button missing'); continue
                    # copy result (default values)
                    await pg.evaluate("() => navigator.clipboard.writeText('')")
                    await pg.click(f'.cr-share[data-crfor="{cid}"] [data-cr="cres"]')
                    await pg.wait_for_timeout(35)
                    clip = await pg.evaluate("() => navigator.clipboard.readText()")
                    miss = [v for v in s0['vals'] if v not in clip]
                    title = (s0['title'] or '').strip()
                    ok = bool(clip) and title in clip and not miss and ('#' + cid) in clip
                    rec(ok, 'copy result: ' + ('' if ok else f'missing {miss[:3]} / title {title in clip} / link {("#" + cid) in clip} | clip {clip[:160]!r}'))
                    # change everything, then reset
                    n = await pg.evaluate(MUTATE, cid)
                    await pg.wait_for_timeout(30)
                    s1 = await pg.evaluate(STATE, cid)
                    await pg.click(f'.cr-share[data-crfor="{cid}"] [data-cr="reset"]')
                    await pg.wait_for_timeout(35)
                    s2 = await pg.evaluate(STATE, cid)
                    fdiff = [a + ' -> ' + b for a, b in zip(s0['fields'], s2['fields']) if a != b]
                    ok = s2['fields'] == s0['fields'] and s2['rows'] == s0['rows']
                    changed = s1['rows'] != s0['rows'] or s1['fields'] != s0['fields']
                    rec(ok, f'reset (changed {n} fields, result changed {s1["rows"] != s0["rows"]}): ' + ('' if ok else f'fields {fdiff[:3]} rows {[x for x in zip(s0["rows"], s2["rows"]) if x[0] != x[1]][:2]}'))
                    if not changed:
                        rec(False, 'test could not change anything (no editable field?)')
        await br.close()
    fails = [r for r in results if r['status'] != 'ok']
    for r in fails:
        print('FAIL', r['calc'], '|', r['detail'][:300])
    print(f'BUTTONS: {len(results) - len(fails)} passed, {len(fails)} failed; calculators {len({r["calc"] for r in results})}; JS errors {len(errs)}')
    for e in errs[:5]:
        print('JS', e[:200])
    if JSON_OUT:
        gf = [{'severity': 'high', 'code': 'button_broken', 'message': f"{r['calc']}: {r['detail'][:200]}"} for r in fails]
        gf += [{'severity': 'critical', 'code': 'js_error', 'message': 'copy/reset run: ' + e[:200]} for e in errs[:3]]
        json.dump({'passed': len(results) - len(fails), 'fails': gf}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
