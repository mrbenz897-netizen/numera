#!/usr/bin/env python3
"""Calcrely guard — consistency checks (added 21 Dec after the owner's visitor audit).
Catches the error TYPES that the older checks missed:
  raw keys / None / placeholders in visible text, tile count != category list, total count claim,
  structured-data or hreflang URLs that point to a missing page (hi breadcrumb -> /hi/ 404),
  the same name twice in one category list, Arabic-Indic digits mixed into Arabic pages,
  ^ written instead of a real exponent, breadcrumbs / category lists missing, names in the wrong script.
usage: python3 consistency.py [site_dir] [--json out.json]"""
import json, os, re, sys, glob

ROOT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.'
ROOT = os.path.abspath(ROOT) + '/'
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
LANGS = ['en', 'ar', 'de', 'fr', 'es', 'pt', 'ru', 'zh', 'hi']
HUBS = ['finance-calculators.html', 'mortgage-calculators.html', 'labor-calculators.html', 'profit-loss.html',
        'marketing-calculators.html', 'crypto-calculators.html', 'gold-calculator.html', 'health-calculators.html',
        'math-calculators.html', 'statistics-calculators.html', 'education-calculators.html', 'everyday-calculators.html',
        'converters.html', 'date-calculators.html', 'travel-calculators.html', 'construction-calculators.html',
        'energy-calculators.html', 'tech-calculators.html', 'ai-calculators.html']
NOCRUMB = {'index.html', '404.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html',
           'faq.html', 'guides.html', 'how-we-verify.html', 'widgets.html', 'yandex_e0898de5818435b4.html'}
SCRIPT = {'ar': r'[\u0600-\u06FF]', 'zh': r'[\u4e00-\u9fff]', 'ru': r'[\u0400-\u04FF]', 'hi': r'[\u0900-\u097F]'}
fails, passed = [], 0

def fail(sev, code, msg):
    fails.append({'severity': sev, 'code': code, 'message': msg})

def ok():
    global passed
    passed += 1

def visible(s):
    s = re.sub(r'<(script|style|head|svg|code|kbd|textarea|noscript)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', ' ', s, flags=re.S)
    s = re.sub(r'<(div|span|template)\b[^>]*\shidden\b[^>]*>.*?</\1>', ' ', s, flags=re.S)   # hidden text templates
    return s

def ldir(l):
    return ROOT if l == 'en' else ROOT + l + '/'

def i18n_val(l, key):
    try: src = open(ROOT + f'i18n-{l}.js', encoding='utf-8').read()
    except OSError: return None
    m = re.search(r'(?:^|[\n,{ ])' + key + r':("(?:[^"\\]|\\.)*")', src)
    return json.loads(m.group(1)) if m else None

pages = {}
for l in LANGS:
    d = ldir(l)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        if f.endswith('.html'):
            pages[(l, f)] = open(d + f, encoding='utf-8').read()

def local_exists(url):
    m = re.match(r'https://calcrely\.com/(.*)$', url)
    if not m: return True
    path = m.group(1).split('#')[0].split('?')[0]
    if path == '' or path.endswith('/'): path += 'index.html'
    return os.path.isfile(ROOT + path)

# 1) visible junk + 5) digits + 6) caret + 8) scripts + 3) urls + 7) structure
junk_rx = re.compile(r'>\s*(None|undefined|NaN|null|\[object Object\])\s*<|>\s*nav[A-Z]\w*\s*<|\{n\}|\{cur\}|\{c\}')  # run on tag-stripped text
bad_urls, junk, digits, carets, scripts, nocrumb, norelall = [], [], [], [], [], [], []
arwords = []
mixed = []
dupw = []
# the same word twice in a row in visible text («des courants courants») — found by the owner's suite 22 Dec.
# Grammatical doubles are allowed: fr «vous vous / nous nous», de «die die / der der / das das / Sie sie», en «that that / had had».
DUP_RX = re.compile(r'(?<![\w-])([A-Za-z\u00C0-\u024F\u0400-\u04FF]{3,})[ \u00a0]+\1(?![\w-])')   # same text node only
DUP_OK = {'vous', 'nous', 'die', 'der', 'das', 'den', 'dem', 'that', 'had'}
# a stray letter of another alphabet glued inside a word («travailleز», «روستруд») — found by the owner's suite 21 Dec.
# Allowed: Arabic و / ال / ـ directly before a Latin abbreviation (وAPY، بالـBtu) and Arabic punctuation (، ؛ ؟).
_AR, _CY, _LA = r'\u0621-\u063F\u0641-\u064A', r'\u0400-\u04FF', r'A-Za-z\u00C0-\u024F'
MIXED_RX = re.compile(rf'[{_LA}][{_AR}]|(?<![و])(?<!ال)(?<!\u0640)(?<=[{_AR}])[{_LA}]|[{_AR}][{_CY}]|[{_CY}][{_AR}]')
# Arabic wrong words found by the owner's suite (21 Dec): «حواسيب» = computers (we mean «حاسبات» calculators; «الحواسيب» stays
# for real computers on the Unix page), «معدل التصادم» = collision rate (hash rate is «معدل التجزئة»)
AR_WRONG = re.compile(r'(?<![\u0621-\u064A])ب?حواسيب(?![\u0621-\u064A])|معدل التصادم')
_ar_js = open(ROOT + 'i18n-ar.js', encoding='utf-8').read() if os.path.isfile(ROOT + 'i18n-ar.js') else ''
_m = AR_WRONG.search(_ar_js)
if _m: arwords.append(f'i18n-ar.js: «{_m.group(0)}»')
for (l, f), s in pages.items():
    rel = ('' if l == 'en' else l + '/') + f
    if f in ('yandex_e0898de5818435b4.html',): continue
    v = visible(s)
    vv = re.sub(r'<option\b[^>]*>\s*None\s*</option>', '', v) if l == 'en' else v   # English "None" option is a real word
    vv = re.sub(r'<[^>]+>', lambda t: '<>' , vv)                                      # attributes are not visible
    m = junk_rx.search(vv.replace('<>', '<x>'))
    if m: junk.append(f'{rel}: «{m.group(0)[:40]}»')
    else: ok()
    if l == 'ar':
        t = re.sub(r'<[^>]+>', ' ', v)
        if re.search(r'[٠-٩]', t): digits.append(rel)
        else: ok()
        hd = ' '.join(a or b for a, b in re.findall(r'<title>([^<]*)</title>|<meta (?:name|property)="(?:description|og:title|og:description)" content="([^"]*)"', s[:20000]))
        mw = AR_WRONG.search(t + ' ' + hd)
        if mw: arwords.append(f'{rel}: «{mw.group(0)}»')
        else: ok()
    tm = re.sub(r'<[^>]+>', ' ', v)
    md = next((m for m in DUP_RX.finditer(re.sub(r'<[^>]+>', '\x00', v)) if m.group(1).lower() not in DUP_OK), None)
    if md: dupw.append(f'{rel}: «{md.group(0)}»')
    else: ok()
    mm = MIXED_RX.search(tm)
    if mm: mixed.append(f'{rel}: «{re.search(r"[^\s]*$", tm[:mm.start() + 1]).group(0) + re.match(r"[^\s]*", tm[mm.start() + 1:]).group(0)}»')
    else: ok()
    if 'scientific-calculator' not in f:
        t = re.sub(r'<[^>]+>', ' ', v)
        mc = re.search(r'[\w)]\^[\w(−-]', t)
        if mc: carets.append(f'{rel}: «{t[max(0, mc.start() - 15):mc.end() + 5].strip()}»')
        else: ok()
    urls = re.findall(r'"(?:item|url|@id)":"(https://calcrely\.com/[^"]*)"', s)
    urls += re.findall(r'<link rel="(?:canonical|alternate)"[^>]*href="(https://calcrely\.com/[^"]*)"', s)
    urls += re.findall(r'<meta property="og:url" content="(https://calcrely\.com/[^"]*)"', s)
    missing = sorted({u for u in urls if not local_exists(u)})
    if missing: bad_urls.append(f'{rel} -> {missing[0]}')
    else: ok()
    if 'noindex' in s[:5000] and 'name="robots"' in s[:5000]: continue
    if f not in NOCRUMB:
        if '<!--crumbs:start-->' not in s: nocrumb.append(rel)
        else: ok()
        if f not in HUBS and not f.startswith('article-') and '<!--relall:start-->' not in s: norelall.append(rel)
    if l in SCRIPT:
        names = re.findall(r'<li><a[^>]*>([^<]+)</a></li>', (re.search(r'<!--cathub:start-->(.*?)<!--cathub:end-->', s, re.S) or [None, ''])[1])
        c = re.search(r'<!--crumbs:start-->(.*?)<!--crumbs:end-->', s, re.S)
        if c: names += re.findall(r'>([^<>]+)</(?:a|span)>', c.group(1))
        # related-calculator cards (23 Dec audit): every card must show the name in the page language
        names += [n for h, n in re.findall(r'<a class="card cat-rel" href="([^"]+)"><h3 class="rel-name">([^<]+)</h3>', s)]   # 24 Dec: every card, also cards to English-only tools (hi shows a Hindi name + «अंग्रेज़ी में»)
        wrong = [n for n in names if n.strip() not in ('›', '‹') and not re.search(SCRIPT[l], n)]
        if wrong: scripts.append(f'{rel}: «{wrong[0][:40]}»')
        else: ok()

def report(lst, sev, code, what):
    if lst: fail(sev, code, f'{len(lst)} {what}, e.g. ' + '; '.join(lst[:4]))

report(junk, 'high', 'raw_text', 'pages show None / undefined / NaN / an internal key / an unfilled {n} placeholder')
report(bad_urls, 'high', 'struct_url', 'pages point Google (breadcrumb / canonical / hreflang / og:url) to a page that does not exist')
report(digits, 'medium', 'mixed_digits', 'Arabic pages mix Arabic-Indic digits (٠-٩) with 0-9')
report(dupw, 'medium', 'double_word', 'pages repeat the same word twice in a row')
report(mixed, 'medium', 'mixed_script_word', 'pages have a word with a stray letter from another alphabet inside it')
report(arwords, 'medium', 'ar_wrong_word', 'Arabic pages use a wrong word («حواسيب» = computers instead of «حاسبات»; «معدل التصادم» instead of «معدل التجزئة»)')
report(carets, 'medium', 'caret_power', 'pages write a power with ^ instead of a real exponent')
report(scripts, 'high', 'wrong_script', 'pages list tool names that are not in the page language')
report(nocrumb, 'high', 'no_crumbs', 'pages have no breadcrumb (Home › Category › Tool)')
report(norelall, 'medium', 'no_seeall', 'tool pages have no «all calculators in this category» link')

# 2) counts: home tile == category list == heading; total claim; 4) duplicate names in one list
cnt_bad, dup_bad, total_bad = [], [], []
for l in LANGS:
    if (l, 'index.html') not in pages: continue
    if l == 'hi': continue   # hi/ is a partial language (India pages only): its home lists those pages, no category hubs
    home = pages[(l, 'index.html')]
    total = 0
    for hub in HUBS:
        s = pages.get((l, hub))
        if s is None: cnt_bad.append(f'{l}/{hub} missing'); continue
        m = re.search(r'<!--cathub:start-->(.*?)<!--cathub:end-->', s, re.S)
        if not m: cnt_bad.append(f'{l}/{hub}: no list of its calculators'); continue
        names = re.findall(r'<li><a[^>]*>([^<]+)</a></li>', m.group(1))
        n = len(names); total += n
        head = re.search(r'<h2 id="chH">(.*?)</h2>', m.group(1))
        if not head or not re.search(r'(?<!\d)' + str(n) + r'(?!\d)', head.group(1)):
            cnt_bad.append(f'{l}/{hub}: heading says «{head.group(1) if head else "?"}» but lists {n}')
        tile = re.search(r'<a class="directory-card [^"]*" href="' + re.escape(hub) + r'">.*?<small>(\d*)', home, re.S)
        if tile and tile.group(1) and int(tile.group(1)) != n:
            cnt_bad.append(f'{l}: home tile {hub} says {tile.group(1)}, category page lists {n}')
        else: ok()
        low = [x.strip().lower() for x in names]
        d = sorted({x for x in low if low.count(x) > 1})
        if d: dup_bad.append(f'{l}/{hub}: «{d[0]}» twice')
        else: ok()
    claim = i18n_val(l if l != 'hi' else 'en', 'hManyTools') or ''
    mm = re.search(r'\d+', claim)
    if mm and total and not (0 <= total - int(mm.group(0)) < 10):
        total_bad.append(f'{l}: says «{claim}» but the category pages list {total}')
    else: ok()
    # 22 Dec: ar home meta description said «أكثر من 370» while the lists had 353 -> every count claim in the home <head>
    # (title, description, og/twitter, JSON-LD) must obey the same rule as the visible claim.
    head_html = home.split('</head>')[0]
    for mc in re.finditer(r'(?<![\d.,])(\d{3})\s*\+?\s*(?:多款|款)?\s*(?:حاسب|calculat|Rechner|калькулятор|计算器|कैलकुलेटर|tools|outils|herramientas|ferramentas)', head_html):
        if total and not (0 <= total - int(mc.group(1)) < 10):
            total_bad.append(f'{l}: home <head> says «{mc.group(0)}» but the category pages list {total}')
        else: ok()
report(cnt_bad, 'high', 'count_mismatch', 'category counts disagree (home tile / category heading / list)')
report(dup_bad, 'high', 'dup_name', 'category lists show the same name twice')
report(total_bad, 'high', 'total_claim', 'total-calculators claim does not match the lists')

# 22 Dec: double-escaped HTML entities (&amp;amp; etc.) across all 9 languages, and unlocalized .toFixed / raw 10^ in calculators.js
dbl_ent = []
ENT_RX = re.compile(r'&amp;(?:amp|lt|gt|nbsp|quot|apos|times|divide|minus|mdash|ndash|#\d+|#x[0-9a-fA-F]+);')
for (l, f), s in sorted(pages.items()):
    if f in ('html-entity-encoder.html', 'tech-calculators.html'): continue
    rel = f if l == 'en' else f'{l}/{f}'
    m = ENT_RX.search(re.sub(r'<(script|style|code|kbd|textarea)\b.*?</\1>', ' ', s, flags=re.S | re.I))
    if m: dbl_ent.append(f'{rel}: {m.group(0)}')
    else: ok()
report(dbl_ent, 'high', 'double_entity', 'pages show a double-escaped HTML entity like &amp;amp;')

js_fmt = []
cjs_path = ROOT + 'calculators.js'
if os.path.isfile(cjs_path):
    cjs = open(cjs_path, encoding='utf-8').read()
    for ln, line in enumerate(cjs.splitlines(), 1):
        if "10^" in line and ('replace(' in line or 'setT(' in line):
            js_fmt.append(f'calculators.js:{ln}: raw 10^ exponent')
        for m in re.finditer(r'setT\([^;]+?\.toFixed\(', line):
            seg = m.group(0)
            if not any(fn in seg for fn in ('uxN(', 'nwNum(', 'num(', 'fnM(', 'Number(', '+')):
                js_fmt.append(f'calculators.js:{ln}: raw toFixed in setT ({seg[:50]})')
    if not js_fmt: ok()
report(js_fmt, 'high', 'js_locale_format', 'calculators.js formats displayed numbers with raw English toFixed or 10^ instead of locale formatter')

print(f'CONSISTENCY: {passed} passed, {len(fails)} failed')
for x in fails: print('FAIL', x['severity'], x['code'], x['message'][:400])
if JSON_OUT:
    json.dump({'passed': passed, 'fails': fails}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
sys.exit(1 if fails else 0)
