#!/usr/bin/env python3
"""Calcrely sitemap generator.

The hreflang links of every page (<link rel="alternate" hreflang=...> in its <head>) are the
single source of truth, so the sitemap can never disagree with the pages.

Writes:
  sitemap.xml            all URLs (kept because the guard, indexwatch and robots.txt use it)
  sitemap-<lang>.xml     one file per language (en = root pages, ar/ de/ ... hi/ = folders)
  sitemap_index.xml      points to the per-language files

lastmod is kept from the current sitemap.xml; a page that is new (or passed with --touch) gets today.
Run from the repo root:  python3 .github/seo/gen_sitemap.py [--touch page.html ...] [--check]
--check only reports problems (non-reciprocal hreflang, missing files) and exits 1 if any.
"""
import datetime, glob, os, re, sys
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

SITE = 'https://calcrely.com/'
LANGS = ['en', 'ar', 'de', 'fr', 'es', 'zh', 'pt', 'ru', 'hi']
SKIP_BASE = ('404.html',)
ALT = re.compile(r'<link rel="alternate" hreflang="([a-zA-Z-]+)" href="([^"]+)"\s*/?>')
NOINDEX = re.compile(r'<meta name="robots" content="[^"]*noindex', re.I)
CANON = re.compile(r'<link rel="canonical" href="([^"]+)"')


def url_of(rel):
    return SITE + (rel[:-10] if rel.endswith('index.html') else rel)


def file_of(url):
    p = url[len(SITE):]
    return p + 'index.html' if p == '' or p.endswith('/') else p


def lang_of(url):
    m = re.match(r'([a-z]{2})/', url[len(SITE):])
    return m.group(1) if m and m.group(1) in LANGS else 'en'


def pages():
    out = []
    for f in sorted(glob.glob('*.html') + glob.glob('*/*.html')):
        top = f.split('/')[0]
        if '/' in f and top not in LANGS: continue
        b = os.path.basename(f)
        if b in SKIP_BASE or b.startswith(('google', 'yandex')): continue
        head = open(f, encoding='utf-8').read().split('</head>')[0]
        if NOINDEX.search(head): continue
        c = CANON.search(head)
        if c and c.group(1) != url_of(f): continue   # duplicate page pointing elsewhere
        out.append((f, head))
    return out


def main():
    args = sys.argv[1:]
    check_only = '--check' in args
    touch = set(a for a in args if a.endswith('.html'))
    today = datetime.date.today().isoformat()
    old = {}
    if os.path.exists('sitemap.xml'):
        for u in ET.parse('sitemap.xml').getroot():
            loc = u.find('{*}loc').text.strip()
            lm = u.find('{*}lastmod')
            pr = u.find('{*}priority')
            old[loc] = (lm.text.strip() if lm is not None else today, pr.text.strip() if pr is not None else None)

    entries, alts = [], {}
    for f, head in pages():
        u = url_of(f)
        a = [(l, h) for l, h in ALT.findall(head)]
        alts[u] = dict(a)
        entries.append((f, u, a))
    urls = set(u for _, u, _ in entries)

    problems = []
    for f, u, a in entries:
        for l, h in a:
            if l == 'x-default': continue
            if h not in alts:
                problems.append(f'{f}: hreflang {l} -> {h} is not an indexable page')
            elif alts[h] and alts[h].get(lang_of(u)) != u:
                problems.append(f'{f}: {h} does not link back (hreflang {lang_of(u)})')
        if a and alts[u].get(lang_of(u)) != u:
            problems.append(f'{f}: no self hreflang')
    if check_only:
        print('\n'.join(problems[:50]) or 'sitemap check: 0 problems')
        print(f'{len(entries)} pages, {len(problems)} problems')
        sys.exit(1 if problems else 0)
    if problems:
        print('refusing to write, hreflang problems:\n' + '\n'.join(problems[:50]))
        sys.exit(1)

    def block(f, u, a):
        lm, pr = old.get(u, (today, None))
        if f in touch or u not in old: lm = today
        if pr is None: pr = '1.0' if u[len(SITE):] in ('',) or re.fullmatch(r'[a-z]{2}/', u[len(SITE):]) else '0.8'
        links = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{escape(h)}"/>' for l, h in a)
        return f'  <url><loc>{escape(u)}</loc><lastmod>{lm}</lastmod>{links}<changefreq>weekly</changefreq><priority>{pr}</priority></url>\n'

    headx = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
             'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n')
    blocks = {u: block(f, u, a) for f, u, a in entries}
    # full sitemap keeps the old order; new URLs go at the end
    order = [u for u in old if u in blocks] + sorted(u for u in blocks if u not in old)
    with open('sitemap.xml', 'w', encoding='utf-8') as w:
        w.write(headx + ''.join(blocks[u] for u in order) + '</urlset>\n')
    idx = ['<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n']
    for l in LANGS:
        mine = [u for u in order if lang_of(u) == l]
        if not mine: continue
        with open(f'sitemap-{l}.xml', 'w', encoding='utf-8') as w:
            w.write(headx + ''.join(blocks[u] for u in mine) + '</urlset>\n')
        lm = max(blocks[u].split('<lastmod>')[1][:10] for u in mine)
        idx.append(f'  <sitemap><loc>{SITE}sitemap-{l}.xml</loc><lastmod>{lm}</lastmod></sitemap>\n')
    idx.append('</sitemapindex>\n')
    with open('sitemap_index.xml', 'w', encoding='utf-8') as w:
        w.write(''.join(idx))
    gone = [u for u in old if u not in blocks]
    print(f'sitemap.xml: {len(order)} URLs ({len(order) - len(old) + len(gone)} new, {len(gone)} removed)')
    if gone: print('removed:', *gone[:20], sep='\n  ')


if __name__ == '__main__':
    main()
