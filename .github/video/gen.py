"""Auto video guard: makes new calculator Shorts by itself and puts them in the social queue.

For each language it keeps BUFFER future YouTube videos queued. Each new video:
  1. picks the next unused (topic, variant) from topics.py,
  2. opens the real page on calcrely.com and types the inputs (capture.py), reading the results,
  3. writes the narration from the numbers the page showed (so voice == screen),
  4. voices every scene with edge-tts (free Microsoft neural voices), exact scene timing,
  5. renders the 1080x1920 video (render.py), checks it,
  6. uploads it to the release `branding` and appends a queue item (posted by social-publish).
Usage: python3 gen.py [--langs en,de] [--buffer 6] [--max 3] [--dry]
Env: GH_TOKEN (release upload), REPO (owner/name).
"""
import argparse, asyncio, json, os, subprocess, sys, re, shutil, urllib.request
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import topics  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
QUEUE = os.path.join(ROOT, '.github', 'social', 'queue.json')
MADE = os.path.join(HERE, 'made.json')
WORK = os.environ.get('VIDEO_WORK', '/tmp/autovid')
KSA = timezone(timedelta(hours=3))
RELEASE_ID = os.environ.get('RELEASE_ID', '465039929')
REPO = os.environ.get('REPO', 'mrbenz897-netizen/numera')
GAP = 0.35


def ff():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def duration(path):
    err = subprocess.run([ff(), '-i', path], capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


async def tts(text, voice, path):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate='+6%').save(path)


def tts_clip(text, lang, base):
    """edge-tts with word timings -> (float32 mono 44.1k, [(start, end, word)])."""
    import edge_tts
    import numpy as np

    async def go():
        c = edge_tts.Communicate(text, topics.VOICE[lang], rate='+8%', boundary='WordBoundary')
        audio, words = bytearray(), []
        async for ch in c.stream():
            if ch['type'] == 'audio':
                audio += ch['data']
            elif ch['type'] == 'WordBoundary':
                words.append((ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7, ch['text']))
        return bytes(audio), words
    for attempt in range(3):
        try:
            mp3, words = asyncio.run(go())
            if mp3 and words:
                break
        except Exception as e:  # network hiccup
            print('tts retry', e)
    else:
        raise RuntimeError('tts failed')
    open(base + '.mp3', 'wb').write(mp3)
    raw = subprocess.run([ff(), '-loglevel', 'error', '-i', base + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy(), words


def load_json(p, d):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else d


def next_slot(queue, lang, now):
    """Posting times come from PLAN in publish.py; 'at' only orders the pool (new trend videos go first)."""
    return f'{now:%Y-%m-%d %H:%M}'


def future_count(queue, lang, now):
    n = now.strftime('%Y-%m-%d %H:%M')
    return sum(1 for it in queue if it.get('lang') == lang and 'youtube' in it.get('platforms', []) and it['at'] > n)


_TRENDS = {}


def trending(lang):
    """Today's Google Trends searches for the country of this language (lower case titles)."""
    if lang not in _TRENDS:
        try:
            x = urllib.request.urlopen(f'https://trends.google.com/trending/rss?geo={topics.GEO[lang]}', timeout=20).read().decode()
            _TRENDS[lang] = [t.lower() for t in re.findall(r'<title>([^<]+)</title>', x)[1:]]
        except Exception as e:
            print('trends unavailable', e)
            _TRENDS[lang] = []
    return _TRENDS[lang]


def pick(lang, made):
    """Next topic: today's trending searches first, then the season, then the normal rotation."""
    def free(key):
        t = topics.T[(lang, key)]
        for vi in range(len(t['variants'])):
            if f'auto-{lang}-{key}-{vi:02d}' not in made:
                return t, vi
        return None, None
    tr = ' | '.join(trending(lang))
    hot = [k for k in topics.ORDER[lang] if any(re.search(r'(?<!\w)' + re.escape(w) + r'(?!\w)', tr) for w in topics.T[(lang, k)].get('kw', []))]
    season = topics.SEASON.get(datetime.now(KSA).month, {}).get(lang, [])
    last = [k.split('-')[2] for k in list(made)[-2:] if k.startswith(f'auto-{lang}-')]
    for key in hot + season:
        if key not in last:                  # no same topic twice in a row
            t, vi = free(key)
            if t:
                print(lang, 'picked', key, '(trending)' if key in hot else '(season)')
                return t, vi
    counts = {k: sum(1 for m in made if m.startswith(f'auto-{lang}-{k}-')) for k in topics.ORDER[lang]}
    for key in sorted(topics.ORDER[lang], key=lambda k: (counts[k], k in last)):
        t, vi = free(key)
        if t:
            return t, vi
    return None, None


def make(t, vi, lang):
    import trend
    v = t['variants'][vi]
    slug = f'auto-{lang}-{t["key"]}-{vi:02d}'
    for d in ('specs', 'audio', 'videos'):
        os.makedirs(os.path.join(WORK, d), exist_ok=True)
    loc, tz = topics.LOCALE[lang]
    spec = {'slug': slug, 'url': t['url'], 'card': t['card'], 'locale': loc, 'tz': tz, 'segments': t['scenes'](v)}
    sp = os.path.join(WORK, 'specs', slug + '.json')
    json.dump(spec, open(sp, 'w'), ensure_ascii=False, indent=1)
    subprocess.run([sys.executable, os.path.join(HERE, 'capture.py'), sp], check=True)
    cap = json.load(open(os.path.join(WORK, 'build', slug, 'capture.json'), encoding='utf-8'))
    if cap['errors']:
        raise RuntimeError(f'{slug}: page errors {cap["errors"]}')

    def R(i, fid):
        val = cap['segments'][i]['read'].get(fid, '')
        if not val or val.strip() in ('—', '-', 'NaN', '0'):
            raise RuntimeError(f'{slug}: empty result {fid} in scene {i}: {val!r}')
        return val
    w = t['beats'](v, R, lang)
    for b in w['beats']:
        for tx in [b['say'], json.dumps(b['show'], ensure_ascii=False), w['title']]:
            if re.search(r'\bnan\b|\binf\b|None|NaN', tx):
                raise RuntimeError(f'bad text: {tx}')
        if b['show']['kind'] == 'proof':
            bx = cap['segments'][b['show']['shot']]['boxes']
            if b['show']['focus'] not in bx:
                raise RuntimeError(f'proof box {b["show"]["focus"]} missing')
    clips = []
    for i, b in enumerate(w['beats']):
        wav, words = tts_clip(b['say'], lang, os.path.join(WORK, 'audio', f'{slug}_{i:02d}'))
        clips.append({'wav': wav, 'words': words})
    mp4 = os.path.join(WORK, 'videos', slug + '.mp4')
    trend.render(w['beats'], clips, lang, cap, mp4, t.get('music', 'upbeat'), ff(), seed=vi)
    d = duration(mp4)
    if not (12 <= d <= 59) or os.path.getsize(mp4) < 300_000:
        raise RuntimeError(f'{slug}: bad video {d:.1f}s {os.path.getsize(mp4)} bytes')
    print(f'{slug}: {d:.1f}s  {w["title"]}')
    return slug, mp4, w, d


def upload(path, name, ctype='video/mp4'):
    tok = os.environ['GH_TOKEN']
    h = {'Authorization': 'Bearer ' + tok, 'Accept': 'application/vnd.github+json'}
    # remove an older asset with the same name (re-run)
    req = urllib.request.Request(f'https://api.github.com/repos/{REPO}/releases/{RELEASE_ID}/assets?per_page=100', headers=h)
    for page in range(1, 20):
        req = urllib.request.Request(f'https://api.github.com/repos/{REPO}/releases/{RELEASE_ID}/assets?per_page=100&page={page}', headers=h)
        assets = json.load(urllib.request.urlopen(req))
        for a in assets:
            if a['name'] == name:
                urllib.request.urlopen(urllib.request.Request(a['url'], method='DELETE', headers=h))
        if len(assets) < 100:
            break
    data = open(path, 'rb').read()
    req = urllib.request.Request(f'https://uploads.github.com/repos/{REPO}/releases/{RELEASE_ID}/assets?name={name}',
                                 data=data, method='POST', headers=dict(h, **{'Content-Type': ctype}))
    r = json.load(urllib.request.urlopen(req, timeout=300))
    if r.get('size') != len(data):
        raise RuntimeError('upload size mismatch')
    return f'https://github.com/{REPO}/releases/download/branding/{name}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--langs', default='ar,en,de')
    ap.add_argument('--buffer', type=int, default=6)
    ap.add_argument('--max', type=int, default=3)
    ap.add_argument('--dry', action='store_true', help='make the videos, no upload / queue change')
    ap.add_argument('--only', default='', help='lang:key:variant (test one)')
    a = ap.parse_args()
    queue = load_json(QUEUE, [])
    made = load_json(MADE, {})
    now = datetime.now(KSA)
    done, failed = [], []
    for lang in a.langs.split(','):
        need = max(0, a.buffer - future_count(queue, lang, now))
        if a.only:
            need = 1 if a.only.startswith(lang + ':') else 0
        print(f'{lang}: {future_count(queue, lang, now)} queued ahead, making {min(need, a.max)}')
        tries = 0
        while need > 0 and len([x for x in done if x[0] == lang]) < a.max and tries < a.max + 2:
            tries += 1
            if a.only:
                _, key, vi = a.only.split(':')
                t, vi = topics.T[(lang, key)], int(vi)
            else:
                t, vi = pick(lang, made)
            if t is None:
                print(lang, 'topic bank used up - add variants in topics.py')
                break
            sid = f'auto-{lang}-{t["key"]}-{vi:02d}'
            try:
                slug, mp4, w, d = make(t, vi, lang)
            except Exception as e:
                print('FAILED', sid, e)
                failed.append(sid)
                made[sid] = {'failed': str(e)[:300], 'at': now.isoformat(timespec='minutes')}
                continue
            if a.dry:
                done.append((lang, slug))
                need -= 1
                continue
            url = upload(mp4, slug + '.mp4')
            link = topics.LINK + t['url']
            at = next_slot(queue, lang, now)
            item = {'id': slug, 'at': at, 'lang': lang, 'video': url, 'title': w['title'][:100],
                    'youtube_description': w['desc'] + '\n\n' + topics.CTA[lang] + '\n' + link + '\n\n' + ' '.join(w['tags']),
                    'link': link, 'hashtags': w['tags'], 'platforms': topics.PLATFORMS[lang], 'ai': True}
            queue.append(item)
            if 'facebook' in item['platforms']:  # same trend as an image post (frame with the result) + text
                try:
                    png = mp4[:-4] + '.png'
                    subprocess.run([ff(), '-y', '-loglevel', 'error', '-ss', f'{d * 0.62:.2f}', '-i', mp4, '-frames:v', '1', png], check=True)
                    img = upload(png, slug + '.png', 'image/png')
                    queue.append({'id': slug + '-img', 'at': at, 'lang': lang, 'image': img, 'title': item['title'],
                                  'caption': w['desc'] + '\n\n' + topics.CTA[lang] + ' ' + link, 'link': link,
                                  'hashtags': w['tags'], 'platforms': ['facebook', 'instagram', 'threads'], 'ai': True})
                except Exception as e:  # noqa: BLE001
                    print('image post not made:', str(e)[:200])
            made[sid] = {'at': at, 'sec': round(d, 1)}
            done.append((lang, slug))
            need -= 1
            json.dump(queue, open(QUEUE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            json.dump(made, open(MADE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print('queued', slug, at)
        if a.only:
            break
    if not a.dry:
        json.dump(made, open(MADE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('made:', done, 'failed:', failed)
    if failed and not done:
        sys.exit(1)


if __name__ == '__main__':
    main()
