"""Index watch (owner 20 Dec: indexing is my responsibility - alarms and guards, never wait for him).
Daily: live sitemap = repo sitemap, every sitemap URL opens (200), robots.txt allows crawling and lists the sitemap,
IndexNow key file is live, sampled pages have self canonical and no noindex. Exit 1 on any problem -> qa/health.py shows it."""
import json, random, re, sys, time, urllib.request, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
SITE = 'https://calcrely.com/'
KEY = '455c3232c71da05335fbc0c11dc6b703'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; calcrely-indexwatch/1.0)'}
problems = []
def get(u, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r:
                return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429: return e.code, ''
        except Exception: pass
        time.sleep(2 + 3 * i)
    return 0, ''
repo = [u.find('{*}loc').text.strip() for u in ET.parse('sitemap.xml').getroot()]
st, live_xml = get(SITE + 'sitemap.xml?nocache=%d' % time.time())
live = [u.find('{*}loc').text.strip() for u in ET.fromstring(live_xml)] if st == 200 else []
if st != 200: problems.append(f'live sitemap.xml HTTP {st}')
elif set(live) != set(repo): problems.append(f'live sitemap {len(live)} URLs != repo {len(repo)}')
st, robots = get(SITE + 'robots.txt')
if st != 200 or 'Sitemap: https://calcrely.com/sitemap.xml' not in robots or re.search(r'(?im)^disallow:\s*/\s*$', robots):
    problems.append(f'robots.txt problem (HTTP {st})')
st, k = get(SITE + KEY + '.txt')
if st != 200 or KEY not in k: problems.append('IndexNow key file not live')
with ThreadPoolExecutor(8) as ex:
    codes = list(ex.map(lambda u: (u, get(u)[0]), repo))
bad = [(u, c) for u, c in codes if c != 200]
problems += [f'{c} {u}' for u, c in bad[:50]]
for u in random.sample(repo, min(60, len(repo))):
    c, h = get(u)
    if c != 200: continue
    head = h[:20000].lower()
    if re.search(r'<meta[^>]+noindex', head): problems.append(f'noindex on {u}')
    m = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    if not m or m.group(1) != u: problems.append(f'canonical mismatch {u} -> {m.group(1) if m else None}')
print(json.dumps({'urls': len(repo), 'live_sitemap': len(live), 'bad': len(bad), 'problems': problems}, ensure_ascii=False, indent=1))
sys.exit(1 if problems else 0)
