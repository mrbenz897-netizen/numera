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


def voice_over(texts, lang, base):
    """One clip per scene, joined with short gaps -> mp3 + exact scene times."""
    parts, times, t = [], [], 0.0
    for i, tx in enumerate(texts):
        p = f'{base}_{i:02d}.mp3'
        for attempt in range(3):
            try:
                asyncio.run(tts(tx, topics.VOICE[lang], p))
                break
            except Exception as e:  # network hiccup
                if attempt == 2:
                    raise
                print('tts retry', e)
        d = duration(p)
        parts.append(p)
        times.append([t, t + d + GAP])
        t += d + GAP
    inputs, filt = [], ''
    for i, p in enumerate(parts):
        inputs += ['-i', p]
        filt += f'[{i}:a]aresample=24000,apad=pad_dur={GAP}[a{i}];'
    filt += ''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[out]'
    out = base + '.mp3'
    subprocess.run([ff(), '-y', '-loglevel', 'error', *inputs, '-filter_complex', filt, '-map', '[out]',
                    '-c:a', 'libmp3lame', '-b:a', '160k', out], check=True)
    times[-1][1] = duration(out)
    json.dump(times, open(base + '.times.json', 'w'))
    return out


def load_json(p, d):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else d


def next_slot(queue, lang, now):
    days = [datetime.strptime(it['at'], '%Y-%m-%d %H:%M').date() for it in queue
            if it.get('lang') == lang and 'youtube' in it.get('platforms', [])]
    first = (now + timedelta(days=1)).date()
    last = max(days) if days else first - timedelta(days=1)
    d = max(first, last + timedelta(days=1))
    return f'{d:%Y-%m-%d} {topics.HOUR[lang]}'


def future_count(queue, lang, now):
    n = now.strftime('%Y-%m-%d %H:%M')
    return sum(1 for it in queue if it.get('lang') == lang and 'youtube' in it.get('platforms', []) and it['at'] > n)


def pick(lang, made):
    order = topics.ORDER[lang]
    for vi in range(10):                       # round-robin: topic A v0, topic B v0, ... then v1
        for key in order:
            t = topics.T[(lang, key)]
            if vi < len(t['variants']) and f'auto-{lang}-{key}-{vi:02d}' not in made:
                return t, vi
    return None, None


def make(t, vi, lang):
    v = t['variants'][vi]
    slug = f'auto-{lang}-{t["key"]}-{vi:02d}'
    sdir = os.path.join(WORK, 'specs')
    os.makedirs(sdir, exist_ok=True)
    os.makedirs(os.path.join(WORK, 'audio'), exist_ok=True)
    scenes = t['scenes'](v)
    loc, tz = topics.LOCALE[lang]
    end = (topics.END_EN(t['tool'], t['follow']) if t.get('follow') else topics.END_EN(t['tool'])) if lang == 'en' \
        else topics.END_DE(t['tool'])
    spec = {'slug': slug, 'url': t['url'], 'card': t['card'], 'title': topics.HEAD[(lang, t['key'])](v),
            'tool': t['tool'], 'end_lines': end, 'locale': loc, 'tz': tz,
            'segments': [dict(s, text='.') for s in scenes]}
    sp = os.path.join(sdir, slug + '.json')
    json.dump(spec, open(sp, 'w'), ensure_ascii=False, indent=1)
    subprocess.run([sys.executable, os.path.join(HERE, 'capture.py'), sp], check=True)
    cap = json.load(open(os.path.join(WORK, 'build', slug, 'capture.json'), encoding='utf-8'))
    if cap['errors']:
        raise RuntimeError(f'{slug}: page errors {cap["errors"]}')

    def R(i, fid):
        val = cap['segments'][i]['read'].get(fid, '')
        if not val or val in ('—', '-', 'NaN'):
            raise RuntimeError(f'{slug}: empty result {fid} in scene {i}')
        return val
    w = t['words'](v, R, lang)
    if len(w['texts']) != len(scenes):
        raise RuntimeError('scene/text count mismatch')
    for tx in w['texts'] + [w['title']]:
        if re.search(r'\bnan\b|\binf\b|None|NaN', tx):
            raise RuntimeError(f'bad text: {tx}')
    for s, tx in zip(spec['segments'], w['texts']):
        s['text'] = tx
    json.dump(spec, open(sp, 'w'), ensure_ascii=False, indent=1)
    audio = voice_over(w['texts'], lang, os.path.join(WORK, 'audio', slug))
    subprocess.run([sys.executable, os.path.join(HERE, 'render.py'), sp, audio], check=True)
    mp4 = os.path.join(WORK, 'videos', slug + '.mp4')
    d = duration(mp4)
    if not (12 <= d <= 59) or os.path.getsize(mp4) < 300_000:
        raise RuntimeError(f'{slug}: bad video {d:.1f}s {os.path.getsize(mp4)} bytes')
    print(f'{slug}: {d:.1f}s  {w["title"]}')
    return slug, mp4, w, d


def upload(path, name):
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
                                 data=data, method='POST', headers=dict(h, **{'Content-Type': 'video/mp4'}))
    r = json.load(urllib.request.urlopen(req, timeout=300))
    if r.get('size') != len(data):
        raise RuntimeError('upload size mismatch')
    return f'https://github.com/{REPO}/releases/download/branding/{name}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--langs', default='en,de')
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
            link = topics.LINK[lang] + t['url']
            at = next_slot(queue, lang, now)
            item = {'id': slug, 'at': at, 'lang': lang, 'video': url, 'title': w['title'][:100],
                    'youtube_description': w['desc'] + '\n\n' + topics.CTA[lang] + '\n' + link + '\n\n' + ' '.join(w['tags']),
                    'link': link, 'hashtags': w['tags'], 'platforms': ['youtube'], 'ai': True}
            queue.append(item)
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
