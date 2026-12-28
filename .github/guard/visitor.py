#!/usr/bin/env python3
"""Calcrely guard — VISITOR check (added 21 Dec). Pre-publish full-site sweep: opens EVERY page (8 langs + hi) like a phone visitor and records
JS errors, missing local files, sideways scrolling, broken images, H1 count and visible junk text
(undefined / NaN / None / [object / {n} / raw i18n keys). Usage: python3 visitor.py [base_url] [--json out.json]
Output: qa/sweep/out.jsonl (one line per page) + qa/sweep/summary.txt"""
import asyncio, json, os, re, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
if JSON_OUT in ARGS: ARGS.remove(JSON_OUT)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8099/').rstrip('/') + '/'
LANGS = ['en', 'ar', 'de', 'fr', 'es', 'pt', 'ru', 'zh', 'hi']
ONLY = set(os.environ.get('VISITOR_ONLY', '').split(',')) - {''}   # test hook: check only these paths
SKIP = {'404.html', 'yandex_e0898de5818435b4.html'}
OUT = '/tmp/visitor_'
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
LOC = {'en': 'en-US', 'ar': 'ar-SA', 'de': 'de-DE', 'fr': 'fr-FR', 'es': 'es-ES', 'pt': 'pt-BR', 'ru': 'ru-RU', 'zh': 'zh-CN', 'hi': 'hi-IN'}

JS = r'''() => {
  const vw = innerWidth, out = {};
  out.over = document.documentElement.scrollWidth - vw;
  if (out.over > 1) {
    const w = [];
    document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect();
      if (r.right > vw + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed') w.push((e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '')).slice(0, 60) + ' r=' + Math.round(r.right)); });
    out.wide = w.slice(0, 4);
  }
  out.h1 = document.querySelectorAll('h1').length;
  out.badimg = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map(i => i.getAttribute('src')).slice(0, 3);
  const t = document.body ? document.body.innerText : '';
  const junk = [];
  const en = (document.documentElement.lang || 'en').slice(0, 2) === 'en';
  const BAD = new Set(['undefined', 'NaN', 'null', '[object Object]', 'Infinity', '-Infinity'].concat(en ? [] : ['None']));
  document.querySelectorAll('body *').forEach(e => {
    if (e.children.length || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return;
    const x = (e.textContent || '').trim();
    if (BAD.has(x) || /\d\s*NaN|NaN\s*(?:%|[A-Za-z€$£¥₹])|\{n\}|\{cur\}|\{c\}|\[object /.test(x)) junk.push(e.tagName + ': ' + x.slice(0, 60));
  });
  const rx = [/\b(?:nav|calc|cur|fx|loan)[A-Z][A-Za-z]{2,}\b/, /\bh[A-Z][a-z]+[A-Z][A-Za-z]+\b/, /\b[a-z]{2,}(?:PageTitle|Title|Desc|Label|Aria|H1)\b/];
  rx.forEach(r => { const m = t.match(r); if (m) { const i = t.indexOf(m[0]); junk.push('KEY: ' + t.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, ' ')); } });
  out.junk = junk;
  return out;
}'''

async def worker(ctx, queue, fh, stats):
    pg = await ctx.new_page()
    errs, bad = [], []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' and (m.location or {}).get('url', BASE).startswith(BASE) and 'Failed to load resource' not in m.text else None)
    pg.on('response', lambda r: bad.append(f'{r.status} {r.url[len(BASE)-1:]}') if r.url.startswith(BASE) and r.status >= 400 else None)
    while queue:
        path = queue.pop()
        errs.clear(); bad.clear()
        rec = {'p': path}
        for attempt in range(3):   # 28 Dec: GitHub Pages may answer a fast sweep with 429 -> wait and retry, not a site problem
            errs.clear(); bad.clear(); rec = {'p': path}
            try:
                await pg.goto(BASE + path, wait_until='load', timeout=30000)
                await pg.wait_for_timeout(350)
                rec.update(await pg.evaluate(JS))
            except Exception as e:
                rec['fail'] = str(e)[:200]
            if not any(b.startswith('429 ') for b in bad):
                break
            await asyncio.sleep(20 * (attempt + 1))
        rec['errs'] = list(dict.fromkeys(errs))[:5]; rec['bad'] = list(dict.fromkeys(bad))[:5]
        problem = rec.get('fail') or rec['errs'] or rec['bad'] or rec.get('over', 0) > 1 or rec.get('badimg') or rec.get('junk') or rec.get('h1') != 1
        rec['ok'] = not problem
        stats['n'] += 1; stats['bad'] += 0 if rec['ok'] else 1
        fh.write(json.dumps(rec, ensure_ascii=False) + '\n'); fh.flush()
    await pg.close()

async def main():
    t0 = time.time()
    fh = open(OUT + 'out.jsonl', 'w', encoding='utf-8'); stats = {'n': 0, 'bad': 0}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for l in LANGS:
            d = ROOT if l == 'en' else ROOT + l + '/'
            files = sorted(f for f in os.listdir(d) if f.endswith('.html') and f not in SKIP)
            queue = [q for q in [('' if l == 'en' else l + '/') + f for f in files] if not ONLY or q in ONLY][::-1]
            if not queue: continue
            ctx = await b.new_context(viewport={'width': int(os.environ.get('VW', 390)), 'height': 800}, user_agent=UA, locale=LOC[l], service_workers='block')
            await asyncio.gather(*[worker(ctx, queue, fh, stats) for _ in range(4)])
            await ctx.close()
            print(l, 'done', stats, round(time.time() - t0), 's', flush=True)
        await b.close()
    fh.close()
    rows = [json.loads(x) for x in open(OUT + 'out.jsonl', encoding='utf-8')]
    badrows = [r for r in rows if not r['ok']]
    with open(OUT + 'summary.txt', 'w', encoding='utf-8') as s:
        s.write(f'pages {len(rows)} problems {len(badrows)}\n')
        for r in badrows: s.write(json.dumps(r, ensure_ascii=False) + '\n')
    print('VISITOR:', len(rows), 'pages,', len(badrows), 'with problems')
    fails = []
    groups = {'js_error': [], 'missing_file': [], 'sideways': [], 'junk_text': [], 'h1': [], 'page_failed': [], 'bad_image': []}
    for r in badrows:
        if r.get('fail'): groups['page_failed'].append(r['p'] + ': ' + r['fail'][:80])
        if r.get('errs'): groups['js_error'].append(r['p'] + ': ' + r['errs'][0][:100])
        if r.get('bad'): groups['missing_file'].append(r['p'] + ': ' + r['bad'][0])
        if r.get('over', 0) > 1: groups['sideways'].append(r['p'] + ' (+' + str(r['over']) + 'px ' + ', '.join(r.get('wide', [])[:1]) + ')')
        if r.get('junk'): groups['junk_text'].append(r['p'] + ': ' + r['junk'][0][:80])
        if r.get('badimg'): groups['bad_image'].append(r['p'] + ': ' + r['badimg'][0])
        if 'h1' in r and r['h1'] != 1: groups['h1'].append(r['p'] + ': ' + str(r['h1']) + ' H1')
    sev = {'js_error': 'high', 'missing_file': 'high', 'sideways': 'high', 'junk_text': 'high', 'h1': 'medium', 'page_failed': 'high', 'bad_image': 'medium'}
    for k, v in groups.items():
        if v: fails.append({'severity': sev[k], 'code': 'visitor_' + k, 'message': f'{len(v)} pages, e.g. ' + '; '.join(v[:4])})
    if JSON_OUT:
        json.dump({'passed': len(rows) - len(badrows), 'fails': fails}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)

asyncio.run(main())
