"""Law/rate watch (owner request 16 Dec 2026): weekly, re-open every official source cited in the pages' "Sources and review" boxes.
1) FACTS: for rate/law sources, key figures that must still appear (watch_facts.json) -> missing = the law/rate probably changed.
2) HASH: every other source -> page text changed since the baseline = needs a human look (low priority).
3) DATES: known change dates (budget day, quarterly rates, tariffs) -> review due.
4) APPEAR: strings whose appearance means a new year/rate was published.
Writes report.json + report.md; never fails the workflow. Owner alerts: .github/guard/sources_alert.py (run by the daily guard) opens/updates one Issue."""
import re, json, glob, hashlib, html, os, sys, datetime, concurrent.futures as cf, urllib.request, ssl
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
W = os.environ.get('WATCH_DIR') or os.path.join(ROOT, '.github/watch'); os.makedirs(W, exist_ok=True)
FF = os.path.join(ROOT, '.github/watch/watch_facts.json'); FACTS = json.load(open(FF, encoding='utf-8')) if os.path.exists(FF) else {}
BASE_F = os.path.join(W, 'baseline.json'); BASE = json.load(open(BASE_F)) if os.path.exists(BASE_F) else {}
CTX = ssl.create_default_context(); CTX.check_hostname = False; CTX.verify_mode = ssl.CERT_NONE
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en,ar;q=0.8'}
LAWP = set(FACTS.get('law_pages', []))   # statutory calculators: text changes on their sources are alerted to the owner
def sources():
    U = {}
    for f in glob.glob(os.path.join(ROOT, '*.html')):
        s = open(f, encoding='utf-8').read()
        m = re.search(r'class="trust-box".*?</(?:section|aside|div)>\s*</(?:section|aside|div)>', s, re.S) or re.search(r'class="trust-box".{0,20000}', s, re.S)
        if not m: continue
        for u in re.findall(r'href="(https?://[^"]+)"', m.group(0)): U.setdefault(html.unescape(u), set()).add(os.path.basename(f))
    return U
def text(raw):
    if raw[:5] == b'%PDF-':
        try:
            from pypdf import PdfReader; import io
            return ' '.join((p.extract_text() or '') for p in PdfReader(io.BytesIO(raw)).pages[:60])
        except Exception: return ''
    s = raw.decode('utf-8', 'ignore')
    s = re.sub(r'(?is)<(script|style|noscript|svg|head)[^>]*>.*?</\1>', ' ', s); s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()
def get(u):
    for url in (u, 'http://web.archive.org/web/2026id_/' + u):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40, context=CTX)
            raw = r.read(15_000_000)
            if raw[:2] == b'\x1f\x8b':           # archive.org sometimes sends gzip without decoding it (SSA pages were hashed as garbage)
                import gzip; raw = gzip.decompress(raw)
            t = text(raw)
            if len(t) > 200: return t, url != u
        except Exception: pass
    return None, False
def norm(t):   # drop volatile bits (dates, times, counters) before hashing
    t = re.sub(r'\d{1,2}[:.]\d{2}(:\d{2})?', ' ', t.lower()); t = re.sub(r'\b(19|20)\d{2}[-/]\d{1,2}[-/]\d{1,2}\b', ' ', t)
    return re.sub(r'\s+', ' ', t)
def main():
    U = sources(); today = datetime.date.today().isoformat(); rep = {'date': today, 'facts': [], 'appeared': [], 'changed': [], 'unreachable': [], 'due': []}
    with cf.ThreadPoolExecutor(12) as ex: R = dict(zip(U, ex.map(get, U)))
    for u, (t, via) in R.items():
        pages = sorted(U[u])[:6]
        if t is None: rep['unreachable'].append({'url': u, 'pages': pages}); continue
        f = FACTS.get('urls', {}).get(u)
        if f:
            miss = [m for m in f['must'] if m.lower() not in t.lower()]
            for _ in range(3):          # some official sites sometimes serve a shell page: confirm before reporting
                if not miss: break
                t2, via2 = get(u)
                if t2:
                    m2 = [m for m in f['must'] if m.lower() not in t2.lower()]
                    if len(m2) < len(miss): miss, t, via = m2, t2, via2
            if miss and len(miss) == len(f['must']) and len(t) < 3000:   # shell/blocked page, not a real change
                rep['unreachable'].append({'url': u, 'pages': pages, 'shell': True}); continue
            if miss: rep['facts'].append({'url': u, 'pages': f.get('pages', pages), 'missing': miss, 'why': f.get('why', ''), 'archive': via})
            new = [a for a in f.get('appear', []) if a.lower() in t.lower()]
            if new: rep['appeared'].append({'url': u, 'pages': f.get('pages', pages), 'found': new, 'why': f.get('why', '')})
        H = lambda x: hashlib.sha256(norm(x).encode()).hexdigest()[:16]
        h = H(t); e = BASE.get(u) or {}; e = e if isinstance(e, dict) else {'h': e}; old = e.get('h')
        if old and old != h and not via and not e.get('noisy'):
            t2, via2 = get(u); t3, via3 = get(u)
            h2 = H(t2) if t2 and not via2 else old; h3 = H(t3) if t3 and not via3 else old
            if old in (h2, h3): h = old                        # flaky: the old text came back
            elif h2 != h3 or h2 != h: e['noisy'] = 1           # changes every few seconds (counters, tokens): ignore hash, keep the link check
            else:
                e['streak'] = e.get('streak', 0) + 1
                if e['streak'] >= 3: e['noisy'] = 1            # changes on every run: a living page, not a law change
                else: rep['changed'].append({'url': u, 'pages': pages, 'law': bool(LAWP & set(U[u]))})
        elif old == h: e['streak'] = 0
        if not via: e['h'] = h; BASE[u] = e
    for d in FACTS.get('dates', []):
        if d['from'] <= today and not d.get('done'): rep['due'].append(d)
    json.dump(BASE, open(BASE_F, 'w'), indent=0, sort_keys=True)
    json.dump(rep, open(os.path.join(W, 'report.json'), 'w'), ensure_ascii=False, indent=1)
    md = [f"# Law/rate watch {today}", f"sources checked {len(U)} | key figure missing {len(rep['facts'])} | text changed {len(rep['changed'])} | unreachable {len(rep['unreachable'])} | review due {len(rep['due'])}"]
    md += ['## KEY FIGURE MISSING (likely change)'] + [f"- {x['url']} missing {x['missing']} -> {', '.join(x['pages'])} ({x['why']})" for x in rep['facts']]
    md += ['## NEW RATE / YEAR PUBLISHED'] + [f"- {x['url']} now shows {x['found']} -> {', '.join(x['pages'])} ({x['why']})" for x in rep['appeared']]
    md += ['## REVIEW DUE'] + [f"- {x['from']}: {x['what']} -> {', '.join(x['pages'])}" for x in rep['due']]
    md += ['## TEXT CHANGED'] + [f"- {x['url']} -> {', '.join(x['pages'])}" for x in rep['changed']]
    md += ['## UNREACHABLE'] + [f"- {x['url']}" for x in rep['unreachable']]
    open(os.path.join(W, 'report.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n'); print(md[1])
if __name__ == '__main__': main()
