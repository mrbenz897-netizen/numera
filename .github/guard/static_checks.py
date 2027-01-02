"""Calcrely guard: offline checks on a checkout of the site (no network).

Usage: python3 static_checks.py <site_dir> [--json out.json]
Exit code 0 = all passed, 1 = at least one failure.
Every failure has a severity: critical / high / medium.
"""
import glob, json, os, re, subprocess, sys
import xml.etree.ElementTree as ET

SITE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.')
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
HERE = os.path.dirname(os.path.abspath(__file__))
LANGS = ['ar', 'de', 'fr', 'es', 'zh', 'pt', 'ru']
fails, passed = [], 0


def check(ok, sev, code, msg):
    global passed
    if ok:
        passed += 1
    else:
        fails.append({'severity': sev, 'code': code, 'message': msg})
        print('FAIL', sev, code, msg)


def read(p):
    with open(p, encoding='utf-8', errors='replace') as f:
        return f.read()


# 1) Required files
check(os.path.isfile(os.path.join(SITE, 'index.html')), 'critical', 'missing_home', 'index.html is missing')
cname = read(os.path.join(SITE, 'CNAME')).strip() if os.path.isfile(os.path.join(SITE, 'CNAME')) else ''
check(cname == 'calcrely.com', 'critical', 'cname', f'CNAME must be calcrely.com (found {cname!r})')
robots = read(os.path.join(SITE, 'robots.txt')) if os.path.isfile(os.path.join(SITE, 'robots.txt')) else ''
check('Sitemap: https://calcrely.com/sitemap.xml' in robots, 'high', 'robots', 'robots.txt missing or without Sitemap line')
check(not re.search(r'(?im)^\s*Disallow:\s*/\s*$', robots), 'critical', 'robots_block', 'robots.txt blocks the whole site')
check(os.path.isfile(os.path.join(SITE, '404.html')), 'medium', 'no404', '404.html missing')

# 2) Every HTML page: lang, title, canonical, no noindex (except 404)
pages = sorted(glob.glob(os.path.join(SITE, '*.html')) + [p for l in LANGS + ['hi'] for p in glob.glob(os.path.join(SITE, l, '*.html'))])   # hi: India pages only
pages = [p for p in pages if not os.path.basename(p).startswith(('yandex_', 'google'))]
check(len(pages) >= 400, 'critical', 'page_count', f'only {len(pages)} HTML pages found (expected 400+)')
for p in pages:
    rel = os.path.relpath(p, SITE)
    s = read(p)
    name = os.path.basename(p)
    check(bool(re.search(r'<html\b[^>]*\blang="[a-z]{2}"', s)), 'high', 'lang', f'{rel}: no <html lang>')
    t = re.search(r'<title>([^<]*)</title>', s)
    check(bool(t and t.group(1).strip()), 'high', 'title', f'{rel}: empty or missing <title>')
    if name != '404.html':
        check('rel="canonical"' in s, 'high', 'canonical', f'{rel}: no canonical')
        check('noindex' not in s.lower(), 'critical', 'noindex', f'{rel}: page is set to noindex')
    check(s.rstrip().lower().endswith('</html>'), 'high', 'truncated', f'{rel}: file looks truncated (no closing </html>)')
    # 20 Dec owner audit: homepage showed 'None' headings and raw i18n keys ('navFinance') as labels
    bad = re.findall(r'data-i18n="\w+"[^>]*>(?:None|undefined|null)<|data-i18n="(\w+)">\1<|>nav[A-Z]\w*<', s)
    check(not bad, 'high', 'raw_label', f'{rel}: {len(bad)} label(s) show None or a raw translation key')

# 3) Sitemap: valid, big enough, every URL has a file
try:
    root = ET.parse(os.path.join(SITE, 'sitemap.xml')).getroot()
    locs = [u.find('{*}loc').text.strip() for u in root]
    check(len(locs) >= 500, 'critical', 'sitemap_size', f'sitemap has only {len(locs)} URLs (expected 500+)')
    check(len(locs) == len(set(locs)), 'medium', 'sitemap_dupes', 'sitemap has duplicate URLs')
    for u in locs:
        path = u.replace('https://calcrely.com/', '')
        f = os.path.join(SITE, path + ('index.html' if path.endswith('/') or path == '' else ''))
        check(os.path.isfile(f), 'high', 'sitemap_file', f'sitemap URL has no file: {u}')
    # every indexable page must be in the sitemap (20 Dec: 22 hi pages were missing for weeks)
    locset = set(locs)
    for pg in pages:
        rel = os.path.relpath(pg, SITE).replace(os.sep, '/')
        base = os.path.basename(rel)
        if base == '404.html' or base.startswith(('google', 'yandex')): continue
        u = 'https://calcrely.com/' + (rel[:-10] if rel.endswith('index.html') else rel)
        check(u in locset, 'high', 'sitemap_missing', f'page not in sitemap.xml: {rel}')
except Exception as e:
    check(False, 'critical', 'sitemap_parse', f'sitemap.xml cannot be read: {e}')

# 4) Internal links and #anchors
ids = {}
def idset(p):
    if p not in ids:
        ids[p] = set(re.findall(r'\sid="([^"]+)"', read(p)))
    return ids[p]
bad_links = []
nlinks = 0
for f in pages:
    s = re.sub(r'<script type="application/ld\+json">[\s\S]*?</script>', '', read(f))
    base = '/' + os.path.relpath(os.path.dirname(f), SITE).replace('.', '')
    for m in re.finditer(r'\s(?:href|src)="([^"]+)"', s):
        u = m.group(1)
        if re.match(r'(https?:|mailto:|data:|tel:|javascript:)', u):
            if u.startswith('https://calcrely.com/'):
                u = '/' + u[len('https://calcrely.com/'):]
            else:
                continue
        nlinks += 1
        path, _, anchor = u.partition('#')
        path = path.split('?', 1)[0]           # query strings (e.g. ?notrack=1) do not change the target file
        if not path:
            target = f
        else:
            full = (path if path.startswith('/') else os.path.normpath(os.path.join(base, path))).replace('//', '/')
            target = SITE + full
            if full.endswith('/'):
                target += 'index.html'
            if os.path.isdir(target):
                target += '/index.html'
        if not os.path.exists(target):
            bad_links.append(f'{os.path.relpath(f, SITE)} -> {u}')
            continue
        anchor = anchor.split('/', 1)[0]
        if anchor and target.endswith('.html') and anchor not in idset(target) and anchor != 'main':
            bad_links.append(f'{os.path.relpath(f, SITE)} -> {u} (anchor)')
check(not bad_links, 'high', 'links', f'{len(bad_links)} broken internal links, e.g. ' + '; '.join(bad_links[:5]))
print(f'links checked: {nlinks}')

# 5) JavaScript syntax
for js in sorted(glob.glob(os.path.join(SITE, '*.js'))):
    r = subprocess.run(['node', '--check', js], capture_output=True, text=True)
    check(r.returncode == 0, 'critical', 'js_syntax', f'{os.path.basename(js)}: {r.stderr.strip()[:200]}')

# 5b) Split calculator bundles (js/calc-core.js + js/calc/*.js) must parse and be rebuilt from the current calculators.js
for js in sorted(glob.glob(os.path.join(SITE, 'js', '*.js')) + glob.glob(os.path.join(SITE, 'js', 'calc', '*.js'))):
    r = subprocess.run(['node', '--check', js], capture_output=True, text=True)
    check(r.returncode == 0, 'critical', 'js_syntax', f'{os.path.relpath(js, SITE)}: {r.stderr.strip()[:200]}')
_jb = os.path.join(SITE, '.github', 'seo', 'jsbuild', 'build.py')
if os.path.exists(_jb):
    r = subprocess.run([sys.executable, _jb, '--check'], capture_output=True, text=True)
    check(r.returncode == 0, 'critical', 'js_bundles_stale',
          'js/ bundles are out of date with calculators.js - run python3 .github/seo/jsbuild/build.py: ' + (r.stdout + r.stderr).strip()[-300:])

_ss = os.path.join(SITE, '.github', 'seo', 'split_search_data.py')
if os.path.exists(_ss):
    r = subprocess.run([sys.executable, _ss, '--check'], capture_output=True, text=True)
    check(r.returncode == 0, 'high', 'search_split_stale', 'search-data.js / search-names.js: ' + (r.stdout + r.stderr).strip()[-300:])

# 6) Zakat engine unit tests (59 known answers)
r = subprocess.run(['node', os.path.join(HERE, 'zakat_unit.js'), os.path.join(SITE, 'calculators.js')], capture_output=True, text=True)
m = re.search(r'UNIT: (\d+) passed, (\d+) failed', r.stdout)
check(bool(m) and m.group(2) == '0' and int(m.group(1)) >= 59, 'critical', 'zakat_unit',
      'zakat engine tests: ' + (m.group(0) if m else 'engine did not load: ' + (r.stderr.strip().splitlines() or ['?'])[-1][:200]))

# 7) No credentials in published files
pat = re.compile(rb'(?:github_pat_[A-Za-z0-9_]{25,}|ghp_[A-Za-z0-9]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[0-9A-Z]{16})')
for dp, dn, fn in os.walk(SITE):
    dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
    for n in fn:
        p = os.path.join(dp, n)
        if os.path.getsize(p) < 3_000_000:
            with open(p, 'rb') as fh:
                if pat.search(fh.read()):
                    check(False, 'critical', 'secret', f'possible credential in {os.path.relpath(p, SITE)}')

# 8) Broken HTML structure (added 2026-12-07 after the ar finance '</b:' bug slipped through):
#    every page body (scripts/styles removed) must have balanced tags, and no translation
#    string in i18n-*.js may contain a malformed tag like '</b:'.
import html.parser
_VOID = {'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr',
         'path','circle','rect','line','polyline','polygon','ellipse','use','stop'}
class _Tags(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.st = []; self.err = []
    def handle_starttag(self, t, a):
        if t not in _VOID: self.st.append((t, self.getpos()[0]))
    def handle_endtag(self, t):
        if t in _VOID: return
        if self.st and self.st[-1][0] == t: self.st.pop(); return
        if t in [x[0] for x in self.st]:
            while self.st[-1][0] != t:
                self.err.append(f'unclosed <{self.st[-1][0]}> line {self.st[-1][1]}'); self.st.pop()
            self.st.pop()
        else:
            self.err.append(f'stray </{t}> line {self.getpos()[0]}')
bad_html = []
for p in pages:
    s = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>', '', read(p))
    tp = _Tags(); tp.feed(s); tp.close()
    e = tp.err + [f'unclosed <{t}> line {l}' for t, l in tp.st]
    if re.search(r'</[a-z]+[^a-z0-9>\s]', s): e.append('malformed closing tag')
    if e: bad_html.append(f'{os.path.relpath(p, SITE)}: ' + ', '.join(e[:3]))
check(not bad_html, 'high', 'html_structure', f'{len(bad_html)} pages with broken HTML, e.g. ' + '; '.join(bad_html[:5]))
bad_i18n = []
for js in sorted(glob.glob(os.path.join(SITE, 'i18n-*.js'))):
    for k, v in re.findall(r'(\w+):"((?:[^"\\]|\\.)*)"', read(js)):
        if re.search(r'</[a-z]+[^a-z0-9>\s]|<[a-z]+[^a-z0-9>\s/="\']', v):
            bad_i18n.append(f'{os.path.basename(js)} {k}')
check(not bad_i18n, 'high', 'i18n_html', f'{len(bad_i18n)} translation strings with malformed HTML, e.g. ' + ', '.join(bad_i18n[:5]))

# 9) Currency converter (spec step 6): ExchangeRate-API attribution + disclaimer on every language page,
#    never offered as a widget (their terms forbid redistribution), valid local ECB snapshot.
fxp = [os.path.join(SITE, 'currency-converter.html')] + [os.path.join(SITE, l, 'currency-converter.html') for l in LANGS]
for p in fxp:
    if not os.path.isfile(p):
        check(False, 'high', 'fx_page', f'{os.path.relpath(p, SITE)} missing'); continue
    t = read(p)
    check(t.count('<a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>') >= 2, 'high', 'fx_attribution', f'{os.path.relpath(p, SITE)}: ExchangeRate-API attribution link missing')
    check('class="ymyl"' in t and 'id="fxMore"' in t and 'ecb.europa.eu' in t, 'high', 'fx_disclaimer', f'{os.path.relpath(p, SITE)}: disclaimer / ECB source / More button missing')
w = read(os.path.join(SITE, 'widgets.html')) if os.path.isfile(os.path.join(SITE, 'widgets.html')) else ''
check('embed=fx' not in w and 'currency-converter' not in w, 'high', 'fx_widget', 'currency converter must not be offered as a widget')
try:
    fxj = json.load(open(os.path.join(SITE, 'fx-rates.json')))
    check(fxj['rates']['USD'] > 0 and len(fxj['rates']) >= 25 and re.match(r'\d{4}-\d\d-\d\d$', fxj['date']), 'high', 'fx_rates', 'fx-rates.json invalid')
except Exception as e:
    check(False, 'high', 'fx_rates', f'fx-rates.json unreadable: {e}')

print(f'STATIC: {passed} passed, {len(fails)} failed')
if OUT:
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'passed': passed, 'fails': fails}, f, ensure_ascii=False, indent=1)
sys.exit(1 if fails else 0)
