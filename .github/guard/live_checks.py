"""Calcrely guard: checks on the LIVE site https://calcrely.com.

Usage: python3 live_checks.py hourly|daily [--json out.json]
hourly: key pages in 8 languages, live JavaScript syntax, zakat engine on the live file.
daily:  hourly + every sitemap URL + certificate and domain expiry warnings.
"""
import concurrent.futures as cf, datetime as dt, json, os, re, socket, ssl, subprocess, sys, tempfile, time
import urllib.request, urllib.error
import xml.etree.ElementTree as ET

MODE = sys.argv[1] if len(sys.argv) > 1 else 'hourly'
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
BASE = 'https://calcrely.com/'
HERE = os.path.dirname(os.path.abspath(__file__))
LANGS = ['', 'ar/', 'de/', 'fr/', 'es/', 'zh/', 'pt/', 'ru/']
KEY = ['', 'zakat-calculator.html', 'vat-calculator.html', 'end-of-service-calculator.html',
       'finance-calculators.html', 'percentage-calculator.html', 'gold-calculator.html', 'privacy.html']
JS = ['calculators.js', 'js/calc-core.js', 'js/calc/zakat-calculator.js', 'i18n.js', 'analytics.js', 'search.js', 'search-data.js', 'related.js']
fails, warnings, passed = [], [], 0
UA = 'CalcrelyGuard/1.0 (+https://github.com/mrbenz897-netizen/numera)'


def check(ok, sev, code, msg):
    global passed
    if ok:
        passed += 1
    else:
        fails.append({'severity': sev, 'code': code, 'message': msg}); print('FAIL', sev, code, msg)


def get(url, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url + ('&' if '?' in url else '?') + 'guard=' + str(int(time.time())),
                                         headers={'User-Agent': UA, 'Cache-Control': 'no-cache'})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            last = (e.code, b'')
            if e.code == 404:
                return last
        except Exception as e:
            last = (0, str(e).encode())
        time.sleep(4 * (i + 1))
    return last


# 1) Key pages in every language
for lang in LANGS:
    for page in KEY:
        url = BASE + lang + page
        st, body = get(url)
        sev = 'critical' if page == '' else 'high'
        check(st == 200, sev, 'http', f'{url}: HTTP {st}')
        if st == 200:
            s = body.decode('utf-8', 'replace')
            check(s.rstrip().lower().endswith('</html>'), sev, 'truncated', f'{url}: page looks truncated')
            t = re.search(r'<title>([^<]*)</title>', s)
            check(bool(t and t.group(1).strip()), 'high', 'title', f'{url}: empty title')

# 2) Live JavaScript: syntax + zakat engine on the exact file visitors download
tmp = tempfile.mkdtemp()
for name in JS:
    st, body = get(BASE + name)
    check(st == 200, 'critical', 'js_http', f'{name}: HTTP {st}')
    if st == 200:
        p = os.path.join(tmp, name.replace('/', '_'))
        with open(p, 'wb') as f:
            f.write(body)
        r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
        check(r.returncode == 0, 'critical', 'js_syntax', f'live {name}: {r.stderr.strip()[:200]}')
if os.path.isfile(os.path.join(tmp, 'calculators.js')):
    r = subprocess.run(['node', os.path.join(HERE, 'zakat_unit.js'), os.path.join(tmp, 'calculators.js')], capture_output=True, text=True)
    m = re.search(r'UNIT: (\d+) passed, (\d+) failed', r.stdout)
    check(bool(m) and m.group(2) == '0', 'critical', 'zakat_unit',
          'live zakat engine: ' + (m.group(0) if m else (r.stdout[-200:] + r.stderr[-200:]).strip()))

# 2b) the split bundles visitors actually run (core + zakat page file) must pass the same engine tests
_core, _zk = os.path.join(tmp, 'js_calc-core.js'), os.path.join(tmp, 'js_calc_zakat-calculator.js')
if os.path.isfile(_core) and os.path.isfile(_zk):
    _cat = os.path.join(tmp, 'zakat-bundle.js')
    with open(_cat, 'wb') as f:
        f.write(open(_core, 'rb').read() + b'\n' + open(_zk, 'rb').read())
    r = subprocess.run(['node', os.path.join(HERE, 'zakat_unit.js'), _cat], capture_output=True, text=True)
    m = re.search(r'UNIT: (\d+) passed, (\d+) failed', r.stdout)
    check(bool(m) and m.group(2) == '0', 'critical', 'zakat_unit_bundle',
          'live zakat engine (split bundles): ' + (m.group(0) if m else (r.stdout[-200:] + r.stderr[-200:]).strip()))

# 3) robots.txt must not block the site
st, body = get(BASE + 'robots.txt')
check(st == 200 and not re.search(rb'(?im)^\s*Disallow:\s*/\s*$', body), 'critical', 'robots', f'robots.txt HTTP {st} or blocks the whole site')

# 3b) Currency converter rates file (spec step 6): must be valid; stale ECB rates are a heads-up only (never a rollback)
st, body = get(BASE + 'fx-rates.json')
try:
    fx = json.loads(body) if st == 200 else None
    fx_ok = bool(fx and fx['rates']['USD'] > 0 and len(fx['rates']) >= 25)
except Exception:
    fx, fx_ok = None, False
check(fx_ok, 'high', 'fx_rates', f'fx-rates.json: HTTP {st} or invalid')
if fx_ok:
    age = (dt.date.today() - dt.date.fromisoformat(fx['date'])).days
    if age > 6:
        warnings.append({'severity': 'medium', 'code': 'fx_stale', 'message': f'Currency converter: ECB rates are {age} days old ({fx["date"]}); the daily rates workflow may have stopped.'})

if MODE == 'daily':
    # 4) Every sitemap URL
    st, body = get(BASE + 'sitemap.xml')
    check(st == 200, 'critical', 'sitemap_http', f'sitemap.xml: HTTP {st}')
    if st == 200:
        try:
            locs = [u.find('{*}loc').text.strip() for u in ET.fromstring(body)]
        except Exception as e:
            locs = []
            check(False, 'critical', 'sitemap_parse', f'sitemap.xml unreadable: {e}')
        check(len(locs) >= 500, 'critical', 'sitemap_size', f'live sitemap has only {len(locs)} URLs')
        def head(u):
            return u, get(u, tries=2)[0]
        with cf.ThreadPoolExecutor(8) as ex:
            bad = [f'{u} ({s})' for u, s in ex.map(head, locs) if s != 200]
        check(not bad, 'high', 'sitemap_urls', f'{len(bad)} of {len(locs)} sitemap URLs fail, e.g. ' + '; '.join(bad[:5]))
    # 4b) No duplicate copies of the site on other addresses (heads-up only, never a rollback)
    class _NoRedir(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    _op = urllib.request.build_opener(_NoRedir)
    def _peek(u):
        try:
            r = _op.open(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=30)
            return r.status, '', r.read(4000).decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            return e.code, e.headers.get('Location', '') or '', ''
        except Exception as e:
            return 0, '', str(e)
    dup = []
    # must redirect permanently to calcrely.com
    for u in ['http://calcrely.com/', 'http://www.calcrely.com/', 'https://www.calcrely.com/',
              'https://mrbenz897-netizen.github.io/numera/']:
        st, loc, _ = _peek(u)
        if st and not (st in (301, 308) and loc.startswith(('https://calcrely.com', 'http://calcrely.com'))):
            dup.append(f'{u} -> HTTP {st} {loc}'.strip())
    # old hosting copies must stay offline (or redirect to calcrely.com)
    for u in ['https://gregarious-licorice-1c0157.netlify.app/', 'https://gregarious-licorice-1c0157.netlify.app/sitemap.xml']:
        st, loc, body = _peek(u)
        if st == 200 or (st in (301, 302, 307, 308) and 'calcrely.com' not in loc):
            dup.append(f'{u} -> HTTP {st} (old Netlify copy is online again)')
    if dup:
        warnings.append({'severity': 'medium', 'code': 'duplicate_copy',
                         'message': 'Duplicate copy of the site reachable: ' + '; '.join(dup)})
    else:
        passed += 1
    # 5) Advance warnings (no rollback, just a heads-up)
    try:
        ctx = ssl.create_default_context()
        with socket.create_connection(('calcrely.com', 443), timeout=20) as sock:
            with ctx.wrap_socket(sock, server_hostname='calcrely.com') as ss:
                end = dt.datetime.strptime(ss.getpeercert()['notAfter'], '%b %d %H:%M:%S %Y %Z')
        days = (end - dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)).days
        if days < 21:
            warnings.append({'severity': 'medium', 'code': 'ssl_expiry', 'message': f'HTTPS certificate expires in {days} days ({end:%Y-%m-%d}); GitHub normally renews it automatically.'})
    except Exception as e:
        fails.append({'severity': 'critical', 'code': 'ssl', 'message': f'HTTPS certificate problem: {e}'})
    try:
        st, body = get('https://rdap.verisign.com/com/v1/domain/calcrely.com')
        ev = {e['eventAction']: e['eventDate'] for e in json.loads(body)['events']}
        end = dt.datetime.fromisoformat(ev['expiration'].replace('Z', '+00:00')).replace(tzinfo=None)
        days = (end - dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)).days
        if days < 45:
            warnings.append({'severity': 'high' if days < 15 else 'medium', 'code': 'domain_expiry',
                             'message': f'Domain calcrely.com expires in {days} days ({end:%Y-%m-%d}). Check auto-renew in Cloudflare.'})
    except Exception as e:
        print('domain expiry check skipped:', e)

print(f'LIVE ({MODE}): {passed} passed, {len(fails)} failed, {len(warnings)} warnings')
if OUT:
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'passed': passed, 'fails': fails, 'warnings': warnings}, f, ensure_ascii=False, indent=1)
sys.exit(1 if fails else 0)
