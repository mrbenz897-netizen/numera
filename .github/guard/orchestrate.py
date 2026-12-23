"""Calcrely guard orchestrator (runs inside GitHub Actions).

  python3 orchestrate.py gate    -> after a push: decide publish / block / roll back
  python3 orchestrate.py guard   -> hourly/daily live watch: roll back or alert

Environment: GH_TOKEN (the workflow token), GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_REF_NAME,
GITHUB_SERVER_URL, GITHUB_RUN_ID, MODE (hourly|daily), SIMULATE (true|false).
Safety rules:
  * Never rewrites history: a rollback is a NEW commit whose content equals the last good version
    (the .github folder itself is kept, so the guard never deletes itself).
  * Only rolls back if the site changed since the last version that passed every check.
  * Every action is reported in an Arabic GitHub issue (GitHub e-mails the repository owner).
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import report

REPO = os.environ.get('GITHUB_REPOSITORY', 'mrbenz897-netizen/numera')
TOKEN = os.environ.get('GH_TOKEN', '')
RUN_URL = f"{os.environ.get('GITHUB_SERVER_URL', 'https://github.com')}/{REPO}/actions/runs/{os.environ.get('GITHUB_RUN_ID', '')}"
TAG = 'guard-last-good'
HERE = os.path.dirname(os.path.abspath(__file__))
LABEL = 'حارس-الموقع'


def sh(*a, check=True):
    r = subprocess.run(a, capture_output=True, text=True)
    if check and r.returncode:
        raise RuntimeError(f"{' '.join(a)}: {r.stderr.strip()[:300]}")
    return r.stdout.strip()


def api(method, path, body=None):
    req = urllib.request.Request('https://api.github.com/' + path.lstrip('/'), method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json',
                                          'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'calcrely-guard'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            t = r.read()
            return r.status, (json.loads(t) if t else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]


def load(path):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        return {'passed': 0, 'fails': [{'severity': 'critical', 'code': 'test_crash',
                                        'message': f'test did not produce results ({os.path.basename(path)}): {e}'}]}


def run_json(cmd, out):
    subprocess.run(cmd + ['--json', out])
    return load(out)


def last_good():
    r = subprocess.run(['git', 'rev-parse', f'refs/tags/{TAG}^{{commit}}'], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else None


def set_last_good(sha):
    if last_good() == sha:
        return
    sh('git', 'tag', '-f', TAG, sha)
    sh('git', 'push', '-f', 'origin', f'refs/tags/{TAG}')
    print('last good version is now', sha[:7])


def pages_builds_for(sha):
    st, b = api('GET', f'repos/{REPO}/pages/builds?per_page=15')
    return [x for x in b if isinstance(x, dict) and x.get('commit') == sha] if st == 200 and isinstance(b, list) else []


def request_pages_build(sha):
    """Wait until GitHub Pages has built `sha`.

    The push itself normally starts a Pages build. Requesting another one at the same moment makes GitHub
    cancel one of the two, and the API reports the cancelled one as "errored" - that caused a false
    rollback on 4 Dec 2026. So: only request a build if none started, judge ALL builds of this commit
    (any 'built' = success), and request one retry before declaring a real failure.
    """
    time.sleep(30)
    if not pages_builds_for(sha):
        st, _ = api('POST', f'repos/{REPO}/pages/builds')
        print('pages build requested:', st)
    retried_at = None
    for i in range(45):                      # up to ~15 minutes
        time.sleep(20)
        bs = pages_builds_for(sha)
        statuses = [x.get('status') for x in bs]
        print('pages builds for', sha[:7], statuses)
        if 'built' in statuses:
            time.sleep(30)
            return True
        if i >= 3 and bs and all(s == 'errored' for s in statuses):
            if retried_at is None:
                retried_at = len(bs)
                st, _ = api('POST', f'repos/{REPO}/pages/builds')
                print('all builds errored/cancelled - requesting one retry:', st)
            elif len(bs) > retried_at:
                return False
    return False


def deployed_commit():
    st, b = api('GET', f'repos/{REPO}/pages/builds/latest')
    return b.get('commit') if st == 200 and isinstance(b, dict) and b.get('status') == 'built' else None


def rollback(to_sha, bad_sha):
    """New commit on main whose site content equals to_sha (keeps current .github)."""
    sh('git', 'fetch', 'origin', 'main', '--tags', '--force')
    sh('git', 'checkout', '-B', 'main', 'origin/main')
    sh('git', 'read-tree', '-u', '--reset', to_sha)
    sh('git', 'checkout', 'origin/main', '--', '.github')
    sh('git', 'add', '-A')
    if not sh('git', 'status', '--porcelain'):
        return None
    sh('git', '-c', 'user.name=Calcrely Guard', '-c', 'user.email=guard@calcrely.com', 'commit', '-m',
       f'Guard: automatic rollback to {to_sha[:7]} (problem detected after {bad_sha[:7]})')
    sh('git', 'push', 'origin', 'HEAD:main')
    new = sh('git', 'rev-parse', 'HEAD')
    print('rolled back; new main', new[:7])
    return new


def ensure_label():
    api('POST', f'repos/{REPO}/labels', {'name': LABEL, 'color': 'd73a4a', 'description': 'تقارير الحارس الآلي'})


def open_issues(kind=None):
    st, b = api('GET', f'repos/{REPO}/issues?state=open&labels={urllib.request.quote(LABEL)}&per_page=50')
    items = b if st == 200 and isinstance(b, list) else []
    return [i for i in items if kind is None or f'<!-- guard:{kind} -->' in (i.get('body') or '')]


def issue(kind, title, body, dedupe=True):
    ensure_label()
    body = body + f"\n\n@{REPO.split('/')[0]} (تنبيه تلقائي من حارس Calcrely)\n<!-- guard:{kind} -->"
    existing = open_issues(kind) if dedupe else []
    if existing:
        n = existing[0]['number']
        st, _ = api('POST', f'repos/{REPO}/issues/{n}/comments', {'body': body})
        print('commented on issue', n, st)
        return n
    st, b = api('POST', f'repos/{REPO}/issues', {'title': title, 'body': body, 'labels': [LABEL]})
    print('issue created', st, b.get('number') if isinstance(b, dict) else b)
    return b.get('number') if isinstance(b, dict) else None


def close_kind(kind, note):
    for i in open_issues(kind):
        api('POST', f"repos/{REPO}/issues/{i['number']}/comments", {'body': note})
        api('PATCH', f"repos/{REPO}/issues/{i['number']}", {'state': 'closed'})
        print('closed issue', i['number'])


def merged(*results):
    out = {'fails': [], 'warnings': []}
    for r in results:
        out['fails'] += r.get('fails', [])
        out['warnings'] += r.get('warnings', [])
    return out


INDEXNOW_KEY = '455c3232c71da05335fbc0c11dc6b703'
def notify_search_engines(prev, sha):
    """After a verified publish: tell search engines what changed. Owner rule (15 Dec): everything gets sent,
    automatically, without him asking. IndexNow reaches Bing (+Yahoo/DuckDuckGo/Copilot), Yandex, Naver, Seznam, Yep;
    the WebSub ping makes Google re-read feed.xml. Never fails the gate and never opens an issue."""
    try:
        if not prev or prev == sha: return
        subprocess.run(['git', 'fetch', '-q', 'origin', prev], capture_output=True)
        names = subprocess.run(['git', 'diff', '--name-only', prev, sha, '--', '*.html'], capture_output=True, text=True).stdout.split()
        skip = ('404.html', 'tiktok', 'guide/', '.github/')
        urls = []
        for n in names:
            if not os.path.exists(n) or any(n.startswith(x) or n.endswith(x) for x in skip): continue
            urls.append('https://calcrely.com/' + (n[:-10] if n.endswith('index.html') else n))
        # URLs newly added to sitemap.xml count too (20 Dec: a sitemap-only change sent nothing)
        sm = subprocess.run(['git', 'diff', '-U0', prev, sha, '--', 'sitemap.xml'], capture_output=True, text=True).stdout
        urls += [u for l in sm.splitlines() if l.startswith('+') and not l.startswith('+++') for u in re.findall(r'<loc>(https://calcrely\.com/[^<]*)</loc>', l)]
        urls = sorted(set(urls))[:10000]
        if urls:
            body = json.dumps({'host': 'calcrely.com', 'key': INDEXNOW_KEY,
                               'keyLocation': f'https://calcrely.com/{INDEXNOW_KEY}.txt', 'urlList': urls}).encode()
            # shared endpoint + Bing + Yandex directly (owner 20 Dec: Bing/Microsoft and Yandex first, every time)
            for ep in ('https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow', 'https://yandex.com/indexnow'):
                req = urllib.request.Request(ep, data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
                try: print('indexnow:', ep.split('/')[2], len(urls), 'urls ->', urllib.request.urlopen(req, timeout=30).status)
                except Exception as e: print('indexnow:', ep.split('/')[2], 'ERR', str(e)[:80])
        data = urllib.parse.urlencode({'hub.mode': 'publish', 'hub.url': 'https://calcrely.com/feed.xml'}).encode()
        try: print('websub:', urllib.request.urlopen(urllib.request.Request('https://pubsubhubbub.appspot.com/', data=data), timeout=30).status)
        except urllib.error.HTTPError as e: print('websub: HTTP', e.code)
    except Exception as e:
        print('notify skipped:', str(e)[:200])


# ------------------------------------------------------------------ gate (after a push)
def verify_live(sha):
    ok_build = request_pages_build(sha)
    live = run_json(['python3', os.path.join(HERE, 'live_checks.py'), 'hourly'], '/tmp/live_after.json')
    res = merged(live)
    if not ok_build:
        res['fails'].append({'severity': 'critical', 'code': 'pages_build',
                             'message': 'GitHub Pages did not finish building the new version'})
    return res


def roll_and_report(res, bad_sha, good, simulate=False):
    if not good or good == bad_sha:
        issue('outage', ('[تجربة] ' if simulate else '') + 'مشكلة في الموقع ولا توجد نسخة سليمة أقدم للرجوع إليها',
              report.full(res, 'no_rollback', bad_sha, good, RUN_URL, simulate), dedupe=not simulate)
        return
    new = rollback(good, bad_sha)
    fixed = False
    if new:
        after = verify_live(new)
        fixed = not after['fails']
    issue('rollback', ('[تجربة] ' if simulate else '') + 'تم اكتشاف مشكلة وإرجاع الموقع تلقائيًا لآخر نسخة سليمة',
          report.full(res, 'rolled_back' if fixed else 'rollback_failed', bad_sha, good, RUN_URL, simulate), dedupe=False)


def gate():
    branch = os.environ.get('GITHUB_REF_NAME', 'main')
    sha = os.environ.get('GITHUB_SHA') or sh('git', 'rev-parse', 'HEAD')
    # copy-result + reset buttons on every calculator (spec step 3): run here so the workflow file does not need to change;
    # the local test server started by the earlier workflow step is still running.
    btn = run_json(['python3', os.path.join(HERE, 'buttons.py'), 'http://127.0.0.1:8099/', '--langs', 'en,ar,hi'], '/tmp/buttons.json')
    srch = run_json(['python3', os.path.join(HERE, 'search_check.py'), 'http://127.0.0.1:8099/'], '/tmp/search.json')   # spec step 4
    thm = run_json(['python3', os.path.join(HERE, 'theme_check.py'), 'http://127.0.0.1:8099/'], '/tmp/theme.json')     # spec step 5
    # 21 Dec (owner: "how do errors pass the guard?"): two more guards for the error types the visitor audit found
    cons = run_json(['python3', os.path.join(HERE, 'consistency.py'), '.'], '/tmp/consistency.json')   # counts, None/keys, Google URLs, names, digits, ^
    vis = run_json(['python3', os.path.join(HERE, 'visitor.py'), 'http://127.0.0.1:8099/'], '/tmp/visitor.json')   # every page in a phone browser
    aims = run_json(['node', os.path.join(HERE, 'aims_check.js'), '.'], '/tmp/aims.json')   # AI math solver: known answers in 8 languages
    aimb = run_json(['python3', os.path.join(HERE, 'aims_browser.py'), 'http://127.0.0.1:8099/'], '/tmp/aims_browser.json')   # solver page in a real browser
    pre = merged(load('/tmp/static.json'), load('/tmp/smoke.json'), load('/tmp/known.json'), load('/tmp/keypads.json'), btn, srch, thm, cons, vis, aims, aimb)
    good = last_good()
    if branch == 'staging':
        # True pre-publication gate: main (the live site) is touched only if everything passes.
        if pre['fails']:
            issue('gate', 'تم منع نشر تعديل فيه مشكلة — الموقع لم يتأثر', report.full(pre, 'blocked', sha, good, RUN_URL))
            sys.exit(1)
        sh('git', 'fetch', 'origin', 'main')
        if subprocess.run(['git', 'merge-base', '--is-ancestor', 'origin/main', sha]).returncode != 0:
            # main moved after this push (e.g. the daily video bot commits its queue to main). Those main-only
            # commits are already live and were checked by their own run, so merge them in instead of blocking.
            m = subprocess.run(['git', 'merge', '--no-edit', '-q', 'origin/main'], capture_output=True, text=True)
            if m.returncode == 0:
                sha = sh('git', 'rev-parse', 'HEAD')
                print('main moved: merged origin/main ->', sha[:7])
                sh('git', 'fetch', 'origin', 'staging', check=False)
                if subprocess.run(['git', 'merge-base', '--is-ancestor', 'origin/staging', sha]).returncode == 0:
                    sh('git', 'push', 'origin', f'{sha}:refs/heads/staging', check=False)
            else:
                subprocess.run(['git', 'merge', '--abort'])
        if subprocess.run(['git', 'merge-base', '--is-ancestor', 'origin/main', sha]).returncode != 0:
            issue('gate', 'لم يتم النشر: التعديل مبني على نسخة أقدم من الموقع المنشور',
                  report.simple('متوسطة 🟡', 'التعديلات الجديدة مبنية على نسخة أقدم من الموقع المنشور، فلم ننشرها حتى لا تضيع تعديلات أحدث.',
                                'لا يوجد أي خطر: الموقع المنشور لم يتغير.', 'لم يتم النشر. سيتم تجهيز التعديل من جديد.', sha, RUN_URL))
            sys.exit(1)
        sh('git', 'push', 'origin', f'{sha}:refs/heads/main')
        print('published to main', sha[:7])
    elif pre['fails']:
        # Pushed straight to main: the bad version is already going live -> roll back now.
        roll_and_report(pre, sha, good)
        sys.exit(1)
    live = verify_live(sha)
    if live['fails']:
        roll_and_report(live, sha, good)
        sys.exit(1)
    set_last_good(sha)
    notify_search_engines(good, sha)
    close_kind('rollback', '✅ تم نشر نسخة جديدة سليمة بعد هذه المشكلة، وكل الفحوصات نجحت على الموقع المنشور. أغلقنا التقرير تلقائيًا.')
    close_kind('gate', '✅ تم نشر نسخة جديدة سليمة بعد هذا التنبيه، وكل الفحوصات نجحت. أغلقنا التنبيه تلقائيًا.')
    print('published and verified', sha[:7])


def sources_watch():
    """Daily: official-sources alert (sources_alert.py). Never affects the site checks or rollbacks."""
    try:
        import sources_alert
        subprocess.run(['git', 'fetch', '-q', 'origin', 'watch-state'], capture_output=True)
        raw = subprocess.run(['git', 'show', 'FETCH_HEAD:report.json'], capture_output=True, text=True).stdout
        rep = json.loads(raw) if raw.strip() else {'date': '2000-01-01'}
        its = sources_alert.items(rep)
        if not its:
            close_kind('sources', '✅ كل المصادر الرسمية زي ما هي ومفيش مواعيد مراجعة مفتوحة. أغلقنا التنبيه تلقائيًا.')
            print('sources: nothing to alert'); return
        seen = ''
        for i in open_issues('sources'):
            seen += i.get('body') or ''
            st, cs = api('GET', f"repos/{REPO}/issues/{i['number']}/comments?per_page=100")
            if st == 200 and isinstance(cs, list):
                seen += ''.join(c.get('body') or '' for c in cs)
        new = [x for x in its if f'<!-- src:{x[0]} -->' not in seen]
        print(f'sources: {len(its)} open, {len(new)} new')
        if new:
            issue('sources', 'تنبيه المصادر الرسمية: في تغيير محتاج مراجعة', sources_alert.body(new, len(its), RUN_URL))
    except Exception as e:
        print('sources watch skipped:', e)


# ------------------------------------------------------------------ guard (scheduled)
def guard():
    mode = os.environ.get('MODE', 'hourly')
    simulate = os.environ.get('SIMULATE', 'false') == 'true'
    sh('git', 'fetch', 'origin', 'main', '--tags', '--force')
    main_sha = sh('git', 'rev-parse', 'origin/main')
    good = last_good()
    cmds = [run_json(['python3', os.path.join(HERE, 'live_checks.py'), mode], '/tmp/live.json')]
    if mode == 'daily':
        cmds.append(run_json(['python3', os.path.join(HERE, 'smoke.py'), 'https://calcrely.com/'], '/tmp/smoke_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'known.py'), 'https://calcrely.com/', '--langs', 'all'], '/tmp/known_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'keypads.py'), 'https://calcrely.com/'], '/tmp/keypads_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'buttons.py'), 'https://calcrely.com/', '--langs', 'en,ar,hi'], '/tmp/buttons_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'search_check.py'), 'https://calcrely.com/'], '/tmp/search_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'theme_check.py'), 'https://calcrely.com/'], '/tmp/theme_live.json'))
        cmds.append(run_json(['python3', os.path.join(HERE, 'visitor.py'), 'https://calcrely.com/'], '/tmp/visitor_live.json'))   # daily: every live page
        cmds.append(run_json(['node', os.path.join(HERE, 'aims_check.js'), '.'], '/tmp/aims_live.json'))   # daily: AI math solver known answers
        cmds.append(run_json(['python3', os.path.join(HERE, 'aims_browser.py'), 'https://calcrely.com/'], '/tmp/aims_browser_live.json'))
    if mode == 'daily':
        sources_watch()
    res = merged(*cmds)
    if simulate:
        res['fails'].append({'severity': 'critical', 'code': 'simulated',
                             'message': 'Drill: a fake problem was injected on purpose to test the guard'})
    if res['fails'] and not simulate:
        print('problem found; re-checking in 3 minutes to rule out a temporary glitch')
        time.sleep(180)
        again = merged(run_json(['python3', os.path.join(HERE, 'live_checks.py'), 'hourly'], '/tmp/live2.json'))
        if not again['fails'] and all(f['code'] not in ('wrong_result', 'js_error', 'page_failed') for f in res['fails']):
            print('temporary glitch; site is fine now')
            res['fails'] = []
    if res['warnings']:
        for w in res['warnings']:
            issue('advance-' + w['code'], 'تنبيه مسبق: ' + report.code_title(w['code']), report.warning(w, RUN_URL))
    if not res['fails']:
        dep = deployed_commit()
        if dep == main_sha:
            static = run_json(['python3', os.path.join(HERE, 'static_checks.py'), '.'], '/tmp/static_g.json')
            if not static['fails']:
                set_last_good(main_sha)
        close_kind('outage', '✅ الموقع رجع يشتغل طبيعي وكل الفحوصات نجحت. أغلقنا التنبيه تلقائيًا.')
        print('all good')
        return
    if good and main_sha != good:
        roll_and_report(res, main_sha, good, simulate)
    else:
        issue('outage', ('[تجربة] ' if simulate else '') + 'مشكلة في الموقع لم يسببها أي تعديل منا',
              report.full(res, 'external', main_sha, good, RUN_URL, simulate), dedupe=not simulate)
    sys.exit(0 if simulate else 1)

if __name__ == '__main__':
    {'gate': gate, 'guard': guard}[sys.argv[1]]()
