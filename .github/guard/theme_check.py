"""Guard: dark mode (spec step 5).
Static (files in the repo): every page sets the theme in <head> before any stylesheet (no white flash), the three CSS files
carry a complete dark block, the privacy policy lists the 'calcrely-theme' storage key in all 8 languages.
Browser (BASE): device dark -> page dark; the header button / phone-menu row switch the theme and remember it;
embedded calculators stay light; WCAG text contrast of every visible text element on key pages in dark mode
(4.5:1, or 3:1 for large text), en + ar, desktop + phone; no JS errors.
usage: python3 theme_check.py [base] [--json out.json]
"""
import asyncio, glob, json, os, re, sys
from playwright.async_api import async_playwright

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
if JSON_OUT in ARGS: ARGS.remove(JSON_OUT)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8099/').rstrip('/') + '/'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LANGS = ['', 'ar/', 'de/', 'fr/', 'es/', 'pt/', 'ru/', 'zh/']

# pages checked for contrast (en at 1280 px, ar at 390 px, plus all 9 languages incl. hi)
CONTRAST_PAGES = ['index.html', 'vat-calculator.html', 'zakat-calculator.html', 'end-of-service-calculator.html',
                  'finance-calculators.html', 'loan-calculator.html', 'bmi-calculator.html', 'guides.html',
                  'article-vat-calculation-guide.html', 'privacy.html', 'widgets.html', 'accounting-calculator.html',
                  'scientific-calculator.html', 'ai-math-solver.html', '404.html']

CONTRAST_JS = r"""() => {
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const mix = (top, bot) => [0, 1, 2].map(i => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1);
  function bgOf(el) {
    // effective background: blend semi-transparent layers up to the first opaque one; null if an image/gradient is in the way
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
    }
    let base = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) base = mix(layers[i], base);
    return base;
  }
  const out = []; const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.nodeValue.trim()) continue;
    const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    if (el.closest('svg,script,style,noscript,[aria-hidden="true"],.sr-only,option')) continue;
    const r = el.getBoundingClientRect(); if (r.width <= 2 || r.height <= 2) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none') continue;
    let hidden = false, op = 1;
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); op *= +s.opacity; if (s.display === 'none' || s.visibility === 'hidden') { hidden = true; break; } }
    if (hidden || op < 0.99) continue;
    if (el.closest('input:disabled,button:disabled,[disabled]')) continue;
    const fg = parse(cs.color); const bg = bgOf(el); if (!fg || !bg) continue;
    const f = fg[3] < 1 ? mix(fg, bg) : fg;
    const a = L(f), b = L(bg); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const need = (px >= 24 || (bold && px >= 18.66)) ? 3 : 4.5;
    if (ratio < need - 0.01) out.push({ txt: t.nodeValue.trim().slice(0, 40), cls: (el.className && el.className.baseVal === undefined ? el.className : el.tagName) + '', tag: el.tagName, ratio: +ratio.toFixed(2), need, fg: cs.color, bg: 'rgb(' + bg.slice(0, 3).map(Math.round).join(',') + ')' });
  }
  return out;
}"""


def static_checks():
    res = []
    files = [f for f in glob.glob(ROOT + '/*.html') + glob.glob(ROOT + '/*/*.html')
             if not os.path.basename(f).startswith(('yandex_', 'google')) and '/.github/' not in f and '/node_modules/' not in f
             and '/connect/' not in f]  # connect/: noindex sign-in helpers (TikTok OAuth), self-contained, no site theme
    bad = []
    for f in files:
        s = open(f, encoding='utf-8').read()
        i = s.find('<script id="themeInit">')
        css = s.find('rel="stylesheet"'); body = s.find('<body')
        if i < 0 or (css >= 0 and i > css) or (body >= 0 and i > body) or 'calcrely-theme' not in s[i:i + 600]:
            bad.append(os.path.relpath(f, ROOT))
    res.append({'case': f'themeInit in <head> before CSS on all {len(files)} pages', 'ok': not bad and len(files) > 500, 'got': bad[:5], 'exp': 'none missing'})
    for c in ('styles.css', 'home.css', 'guides.css'):
        s = open(os.path.join(ROOT, c), encoding='utf-8').read()
        m = re.search(r'/\*dark:start\*/([\s\S]*?)/\*dark:end\*/', s)
        ok = bool(m) and m.group(1).count('{') == m.group(1).count('}') and m.group(1).count('html[data-theme="dark"]') > 40
        res.append({'case': f'{c} dark block complete', 'ok': ok, 'got': len(m.group(1)) if m else 0, 'exp': 'balanced block with >40 rules'})
    miss = [l or 'en/' for l in LANGS if 'calcrely-theme' not in open(os.path.join(ROOT, l, 'privacy.html'), encoding='utf-8').read()]
    res.append({'case': 'privacy policy lists calcrely-theme (8 languages)', 'ok': not miss, 'got': miss, 'exp': '[]'})
    return res


async def browser_checks():
    res, errs = [], []
    attr = "document.documentElement.getAttribute('data-theme')"
    async with async_playwright() as p:
        br = await p.chromium.launch()
        # 1. device setting is followed on first visit, in every language (incl. Hindi)
        for scheme in ('dark', 'light'):
            ctx = await br.new_context(color_scheme=scheme); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            got = []
            for l in LANGS:
                await pg.goto(BASE + l + 'vat-calculator.html', wait_until='domcontentloaded'); got.append(await pg.evaluate(attr))
            await pg.goto(BASE + 'hi/emi-calculator.html', wait_until='domcontentloaded'); got.append(await pg.evaluate(attr))
            res.append({'case': f'device {scheme} -> page {scheme} (9 languages)', 'ok': got == [scheme] * 9, 'got': got, 'exp': scheme})
            await ctx.close()
        # 2. header button (desktop) + remembered choice
        ctx = await br.new_context(color_scheme='light', viewport={'width': 1280, 'height': 900}); pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for l, page in (('', 'vat-calculator.html'), ('ar/', 'index.html')):
            await pg.goto(BASE + l + page, wait_until='networkidle')
            await pg.evaluate("localStorage.removeItem('calcrely-theme')"); await pg.reload(wait_until='networkidle')
            b = pg.locator('.theme-btn')
            vis = await b.count() == 1 and await b.is_visible()
            if vis: await b.click(); await pg.wait_for_timeout(150)
            after = await pg.evaluate(attr); stored = await pg.evaluate("localStorage.getItem('calcrely-theme')")
            await pg.reload(wait_until='networkidle'); kept = await pg.evaluate(attr)
            ok = vis and after == 'dark' and stored == 'dark' and kept == 'dark' and await b.get_attribute('aria-pressed') == 'true'
            res.append({'case': f'{l or "en/"}{page} header button switches + remembers', 'ok': ok, 'got': [vis, after, stored, kept], 'exp': [True, 'dark', 'dark', 'dark']})
            await pg.evaluate("localStorage.removeItem('calcrely-theme')")
        # 3. embedded calculator stays light, no button
        await pg.evaluate("localStorage.setItem('calcrely-theme','dark')")
        await pg.goto(BASE + 'vat-calculator.html?embed=vat', wait_until='networkidle')
        res.append({'case': 'embed stays light', 'ok': await pg.evaluate(attr) == 'light' and await pg.locator('.theme-btn').count() == 0, 'got': await pg.evaluate(attr), 'exp': 'light'})
        await pg.evaluate("localStorage.removeItem('calcrely-theme')")
        await ctx.close()
        # 4. phone: row inside the menu
        ctx = await br.new_context(color_scheme='light', viewport={'width': 390, 'height': 844}); pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for l, page, tog, menu in (('ar/', 'vat-calculator.html', '.mobile-nav-toggle', '#siteNav'), ('', 'index.html', '#menuToggle', '#primaryNav')):
            await pg.goto(BASE + l + page, wait_until='networkidle')
            await pg.click(tog); await pg.wait_for_timeout(250)
            it = pg.locator(menu + ' .theme-item')
            vis = await it.count() == 1 and await it.is_visible()
            if vis: await it.click(); await pg.wait_for_timeout(150)
            sw = await pg.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
            res.append({'case': f'{l or "en/"}{page} phone menu row switches', 'ok': vis and await pg.evaluate(attr) == 'dark' and not sw, 'got': [vis, await pg.evaluate(attr), 'overflow' if sw else ''], 'exp': [True, 'dark', '']})
            await pg.evaluate("localStorage.removeItem('calcrely-theme')")
        await ctx.close()
        # 5. contrast in BOTH dark mode AND light mode (incl. all 9 languages + hi)
        for scheme in ('dark', 'light'):
            for l, w in (('', 1280), ('ar/', 390)):
                ctx = await br.new_context(color_scheme=scheme, viewport={'width': w, 'height': 900}, reduced_motion='reduce')
                await ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1|localhost|calcrely\.com)'), lambda r: r.abort())
                pg = await ctx.new_page()
                pg.on('pageerror', lambda e: errs.append(str(e)))
                for page in CONTRAST_PAGES:
                    await pg.goto(BASE + l + page, wait_until='load')
                    await pg.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
                    await pg.wait_for_timeout(30)
                    low = await pg.evaluate(CONTRAST_JS)
                    res.append({'case': f'{scheme} contrast {l or "en/"}{page} @{w}', 'ok': not low, 'got': low[:4], 'exp': 'all text >= 4.5:1 (3:1 large)'})
                await ctx.close()
            ctx = await br.new_context(color_scheme=scheme, viewport={'width': 390, 'height': 900}, reduced_motion='reduce')
            await ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1|localhost|calcrely\.com)'), lambda r: r.abort())
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            for lp in ('de/index.html', 'fr/index.html', 'es/index.html', 'pt/index.html', 'ru/index.html', 'zh/index.html', 'hi/emi-calculator.html', 'hi/ppf-calculator.html'):
                await pg.goto(BASE + lp, wait_until='load')
                await pg.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
                await pg.wait_for_timeout(30)
                low = await pg.evaluate(CONTRAST_JS)
                res.append({'case': f'{scheme} contrast {lp} @390', 'ok': not low, 'got': low[:4], 'exp': 'all text >= 4.5:1 (3:1 large)'})
            await ctx.close()
        await br.close()
    return res, errs


async def main():
    res = static_checks()
    b, errs = await browser_checks()
    res += b
    fails = [r for r in res if not r['ok']]
    for r in fails:
        print('FAIL', r['case'], '| got', r['got'], '| expected', r['exp'])
    print(f'THEME: {len(res) - len(fails)} passed, {len(fails)} failed; JS errors {len(errs)}')
    if JSON_OUT:
        gf = [{'severity': 'high', 'code': 'theme_broken', 'message': f"{r['case']}: got {str(r['got'])[:300]}"} for r in fails]
        gf += [{'severity': 'critical', 'code': 'js_error', 'message': 'theme run: ' + e[:200]} for e in errs[:3]]
        json.dump({'passed': len(res) - len(fails), 'fails': gf}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails or errs else 0)

asyncio.run(main())
