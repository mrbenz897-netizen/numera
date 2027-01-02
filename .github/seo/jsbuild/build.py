#!/usr/bin/env python3
"""Calcrely JS splitter (2 Jan 2027).

calculators.js stays the single SOURCE (edit only that file; the zakat unit tests load it directly).
This script cuts it into
  js/calc-core.js          code every page needs (menu, copy/reset/share, shared helpers) - cached across pages
  js/calc/<page>.js        only the calculators that exist on that page (same file for all languages)
and points every page's <script> tags at them, with ?v=<content hash> so browsers never mix versions.

How a piece of code is assigned (all top-level statements of calculators.js, parsed with acorn):
  - declarations (function / const / let with no side effects) are included only when some included code uses them;
  - statements with side effects (listeners, IIFEs ...) are included on a page when the element ids they mention
    (directly, or through the functions they call) exist on that page; statements that mention no page-specific id,
    and the few generic ones listed in GLOBAL, go to the core;
  - functions called by name from strings (window[name] dispatch, data-recalc) follow the ids they use;
  - code used by most pages is moved into the core so it is downloaded once.

Run after ANY change to calculators.js or to calculator ids in the HTML:
    python3 .github/seo/jsbuild/build.py          (rewrites js/ and the script tags)
    python3 .github/seo/jsbuild/build.py --check  (exit 1 if js/ or the pages are out of date; used by the guard)
"""
import collections, glob, hashlib, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CHECK = '--check' in sys.argv
LANGS = ['ar', 'de', 'fr', 'es', 'zh', 'pt', 'ru', 'hi']
CORE_SHARE = 0.25          # code needed by >= 25 % of the pages goes into the core
# side-effect statements that act on every calculator page even though they name a few ids
GLOBAL = [r"addEventListener\('(input|change)', updateAllCalculators\)", r"localizePriceDefaults\(\); updateAllCalculators\(\)",
          r"^const siteMenuButton|^if\(siteMenuButton", r"crHistRender", r"addEventListener\('DOMContentLoaded', crInit\)",
          r"crSnap\(\); crRestore\(\)", r"'hashchange'.*crRestore\(\)", r"classList\.contains\('cr-embed'\)"]
SCRIPT_RX = re.compile(r'<script defer src="/?(?:calculators\.js|js/calc-core\.js[^"]*)"></script>(?:<script defer src="/js/calc/[^"]+"></script>)?')


def analyse():
    fd, tmp = tempfile.mkstemp(suffix='.json'); os.close(fd)
    subprocess.run(['node', os.path.join(HERE, 'analyze.js'), os.path.join(SITE, 'calculators.js'), tmp], check=True,
                   env=dict(os.environ, QUIET='1'))
    u = json.load(open(tmp)); os.remove(tmp)
    return u['units']


def main():
    src = open(os.path.join(SITE, 'calculators.js'), encoding='utf-8').read()
    units = analyse()
    pages = [f for f in glob.glob(SITE + '/*.html') + glob.glob(SITE + '/*/*.html')
             if os.path.dirname(f) == SITE or os.path.basename(os.path.dirname(f)) in LANGS]
    html = {}
    for f in pages:
        s = open(f, encoding='utf-8').read()
        if SCRIPT_RX.search(s): html[os.path.relpath(f, SITE)] = s
    ID = re.compile(r'\bid="([^"]+)"')
    page_ids = {p: set(ID.findall(s)) for p, s in html.items()}
    cnt = collections.Counter(i for v in page_ids.values() for i in v)
    common = {i for i, c in cnt.items() if c >= 0.3 * len(page_ids)}      # header / footer / search ids
    page_ids = {p: v - common for p, v in page_ids.items()}
    all_ids = set().union(*page_ids.values())
    TOK = re.compile(r'[A-Za-z_$][\w$-]*')
    decl_by = collections.defaultdict(list)
    for u in units:
        for n in u['decl']: decl_by[n].append(u['i'])
    for u in units:
        toks = set()
        for s in u['strs']:
            if s.startswith('/') and s.rfind('/') > 0:
                pat = s[1:s.rfind('/')]
                if len(pat) > 2:
                    try:
                        rx = re.compile(pat); toks |= {i for i in all_ids if rx.search(i)}
                    except re.error: pass
            toks |= set(TOK.findall(s))
        u['ids'] = toks & all_ids
        u['soft'] = sorted({t for t in toks if t in decl_by} - set(u['refs']))
    other = ''
    for f in ['i18n.js', 'search.js', 'home.js', 'related.js', 'analytics.js', 'guides.js', 'solver/ui.js', 'solver/fill.js', 'solver/core.js']:
        p = os.path.join(SITE, f)
        if os.path.exists(p): other += open(p, encoding='utf-8').read()
    other_names = set(re.findall(r'[A-Za-z_$][\w$]*', other)) & set(decl_by)

    def closure(seed):
        inc = set(seed); stack = list(seed)
        while stack:
            for r in units[stack.pop()]['refs']:
                for j in decl_by.get(r, ()):
                    if j not in inc: inc.add(j); stack.append(j)
        return inc
    memo = {}
    def cids(i):
        if i not in memo: memo[i] = set().union(*[units[j]['ids'] for j in closure([i])])
        return memo[i]
    glob_rx = [re.compile(g, re.M) for g in GLOBAL]
    core_seed, cond, matched = [], [], collections.Counter()
    for u in units:
        if u['pure']: continue
        g = [k for k, rx in enumerate(glob_rx) if rx.search(u['text'])]
        for k in g: matched[k] += 1
        if u['ids'] and not g: cond.append((u['i'], u['ids']))
        elif g or not cids(u['i']): core_seed.append(u['i'])
        else: cond.append((u['i'], cids(u['i'])))
    missing = [GLOBAL[k] for k in range(len(GLOBAL)) if not matched[k]]
    if missing: sys.exit('GLOBAL patterns match nothing (calculators.js changed?): ' + '; '.join(missing))
    for j in sorted({j for u in units for n in u['soft'] for j in decl_by[n]}):
        (cond.append((j, cids(j))) if cids(j) else core_seed.append(j))
    core_seed += [j for n in other_names for j in decl_by[n]]
    core = closure(core_seed)
    per_base = collections.defaultdict(set)
    for p, ids in page_ids.items():
        seed = [i for i, need in cond if need & ids]
        names = set(TOK.findall(' '.join(re.findall(r'data-[\w-]+="([^"]*)"', html[p])))) & set(decl_by)
        seed += [j for n in names for j in decl_by[n]]
        per_base[os.path.basename(p)[:-5]] |= closure(set(seed)) - core
    freq = collections.Counter(i for v in per_base.values() for i in v)
    core = closure(core | {i for i, c in freq.items() if c >= CORE_SHARE * len(per_base)})
    per_base = {b: v - core for b, v in per_base.items()}

    head = ('/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */\n')
    def body(sel): return head + '\n'.join(units[i]['text'] for i in sorted(sel)) + '\n'
    files = {'js/calc-core.js': body(core)}
    for b, sel in per_base.items():
        if sel: files['js/calc/%s.js' % b] = body(sel)
    ver = {k: hashlib.sha256(v.encode()).hexdigest()[:10] for k, v in files.items()}
    new_html = {}
    for p, s in html.items():
        b = os.path.basename(p)[:-5]
        tag = '<script defer src="/js/calc-core.js?v=%s"></script>' % ver['js/calc-core.js']
        if 'js/calc/%s.js' % b in files: tag += '<script defer src="/js/calc/%s.js?v=%s"></script>' % (b, ver['js/calc/%s.js' % b])
        new_html[p] = SCRIPT_RX.sub(tag, s, count=1)
    manifest = {'source_sha256': hashlib.sha256(src.encode()).hexdigest(), 'core_chars': len(files['js/calc-core.js']),
                'files': ver}
    files['js/calc-manifest.json'] = json.dumps(manifest, indent=1, sort_keys=True) + '\n'

    stale = [k for k, v in files.items() if not os.path.exists(os.path.join(SITE, k)) or open(os.path.join(SITE, k), encoding='utf-8').read() != v]
    extra = [os.path.relpath(f, SITE) for f in glob.glob(os.path.join(SITE, 'js/calc/*.js')) if os.path.relpath(f, SITE) not in files]
    bad_pages = [p for p in html if new_html[p] != html[p]]
    if CHECK:
        problems = stale + extra + bad_pages
        print('jsbuild check: %d stale files, %d extra files, %d pages with old script tags' % (len(stale), len(extra), len(bad_pages)))
        for x in problems[:10]: print('  ', x)
        sys.exit(1 if problems else 0)
    os.makedirs(os.path.join(SITE, 'js/calc'), exist_ok=True)
    for k in stale:
        with open(os.path.join(SITE, k), 'w', encoding='utf-8') as w: w.write(files[k])
    for k in extra: os.remove(os.path.join(SITE, k))
    for p in bad_pages:
        with open(os.path.join(SITE, p), 'w', encoding='utf-8') as w: w.write(new_html[p])
    sizes = sorted(len(files[k]) for k in files if k.startswith('js/calc/'))
    print('core %d chars, %d page files (median %d, max %d), %d pages updated, source %d chars'
          % (len(files['js/calc-core.js']), len(sizes), sizes[len(sizes) // 2] if sizes else 0, sizes[-1] if sizes else 0, len(bad_pages), len(src)))


if __name__ == '__main__':
    main()
