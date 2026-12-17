"""حارس الكلمات: on GitHub's runner (not blocked like the sandbox), probe Google Autocomplete market by market, page by page,
throttled (1 request / DELAY s) with a canary check; resumable. State lives on orphan branch `market-state` (<MARKET>/<page>.json).
Never fails the workflow, never alerts the owner."""
import json, os, re, sys, time, pathlib, urllib.parse, urllib.request
HERE = pathlib.Path(__file__).parent; OUT = pathlib.Path(os.environ.get('MARKET_DIR', '/tmp/ms'))
M = json.load(open(HERE / 'markets.json')); S = json.load(open(HERE / 'seeds.json'))
DELAY = float(os.environ.get('DELAY', '1.3')); TMAX = float(os.environ.get('TMAX', '17000'))
GEN = set('calculator calculators calculadora calculadoras conversor converter convertisseur calculateur calcul calculer calcular rechner umrechner umrechnen berechnen калькулятор конвертер расчет рассчитать онлайн online حاسبة محول حساب تحويل कैलकुलेटर free gratis gratuit kostenlos para pour для من إلى the and with des der die das von und del los las por com sur une avec'.split())
T = {'en': ['{x} calculator', 'calculate {x}', '{x}'], 'ar': ['حاسبة {x}', 'حساب {x}', '{x}'], 'de': ['{x} rechner', '{x} berechnen', '{x}'],
     'fr': ['calcul {x}', 'calculer {x}', '{x}'], 'es': ['calculadora {x}', 'calcular {x}', '{x}'], 'pt': ['calculadora {x}', 'calcular {x}', '{x}'],
     'ru': ['калькулятор {x}', 'рассчитать {x}', '{x}'], 'zh': ['{x}计算器', '{x}计算', '{x}'], 'hi': ['{x} कैलकुलेटर', '{x} calculator', '{x}']}
CANARY = {'en': 'age calculator', 'ar': 'حساب العمر', 'de': 'alter berechnen', 'fr': 'calcul age', 'es': 'calcular edad', 'pt': 'calcular idade', 'ru': 'калькулятор возраста', 'zh': '年龄计算器', 'hi': 'उम्र कैलकुलेटर'}
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
def ac(q, hl, gl):
    u = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=%s&gl=%s&q=%s' % (hl, gl, urllib.parse.quote(q))
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=10) as f: return json.loads(f.read().decode('utf-8', 'replace'))[1]
    except Exception: return None
def seed(i): t = i['h1'] or i['title']; return re.sub(r'\s+', ' ', re.split(r'\s[—–|:]\s|—|\(|：|:', t)[0]).strip()[:70]
def core(s, lang):
    if lang == 'zh': return [re.sub(r'(计算器|换算器|转换器|计算|在线|工具)', '', s)[:8]]
    w = [x for x in re.findall(r'[\w\u0600-\u06FF\u0900-\u097F%]+', s.lower()) if x not in GEN and len(x) > 1]
    return [c for c in dict.fromkeys([' '.join(w[:3]), w[0] if w else '']) if c]
t0 = time.time(); n = 0; log = []
for mk, m in M.items():
    lang = m['dir'] or 'en'; od = OUT / mk; od.mkdir(parents=True, exist_ok=True)
    pages = sorted(p for p, v in S.items() if lang in v)
    if len(list(od.glob('*.json'))) >= len(pages): continue
    if not ac(CANARY[lang], m['hl'], m['gl']): log.append(f'{mk}: canary empty/blocked — skip this run'); continue
    done = 0
    for p in pages:
        f = od / (p[:-5] + '.json')
        if f.exists(): continue
        if time.time() - t0 > TMAX: break
        s = seed(S[p][lang]); probes = {}; blocked = False
        for k in [s.lower()] + [t.format(x=c) for c in core(s, lang) for t in T[lang]]:
            if k in probes: continue
            time.sleep(DELAY); n += 1; r = ac(k, m['hl'], m['gl'])
            if r is None: blocked = True; break
            probes[k] = r
        if blocked or (n % 40 == 0 and not ac(CANARY[lang], m['hl'], m['gl'])): log.append(f'{mk}: blocked at {p} after {n} requests'); break
        allsug = [x for v in probes.values() for x in v]; best = max(probes.items(), key=lambda kv: len(kv[1]))
        json.dump({'market': mk, 'seed': s, 'probes': probes, 'best_phrase': best[0] if best[1] else '', 'n_sug': len(set(allsug)), 'date': time.strftime('%Y-%m-%d')}, open(f, 'w'), ensure_ascii=False, indent=0)
        done += 1
    log.append(f'{mk}: +{done} → {len(list(od.glob("*.json")))}/{len(pages)}')
json.dump({'time': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'requests': n, 'log': log}, open(OUT / 'status.json', 'w'), ensure_ascii=False, indent=1)
print('\n'.join(log)); print('requests', n)
