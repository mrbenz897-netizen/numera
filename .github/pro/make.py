"""Pro long-video factory (runs in GitHub Actions, no human needed).

Each job in .github/pro/jobs/<id>.py holds a fully written, fact-checked video: script clips, the calculator
inputs to film, the numbers that MUST appear on the real calculator, the scenes, thumbnail and YouTube text.

  python make.py --plan [--only id1,id2]      -> JSON list of jobs to make now (keeps BUFFER long videos per language)
  python make.py <id> [--work DIR] [--dry]    -> film the live calculator, check numbers, voice, render, check, upload,
                                                 write DIR/<id>/entry.json (queue item)
  python make.py --save DIR                   -> add every entry.json found under DIR to the social queue + made.json

Safety gates (a job is skipped, never posted, if any fails): every expected number must be on the live page;
voice must exist; video length 60..1500 s; audio present and loud enough.
"""
import asyncio, glob, json, os, re, subprocess, sys, time, urllib.request
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
QUEUE = os.path.join(ROOT, '.github', 'social', 'queue.json')
MADE = os.path.join(HERE, 'made.json')
JOBS = os.path.join(HERE, 'jobs')
KSA = timezone(timedelta(hours=3))
REPO = os.environ.get('REPO', 'mrbenz897-netizen/numera')
RID = os.environ.get('RELEASE_ID', '501147258')
TAG = os.environ.get('RELEASE_TAG', 'pro-videos')
BASE_URL = os.environ.get('PRO_BASE', 'https://calcrely.com/')
BUFFER = int(os.environ.get('PRO_BUFFER', '2'))
SLOT = {'ar': '20:30', 'en': '21:30', 'de': '22:30'}


# 1 Jan 2027: the Arabic voices misread colloquial number words (e.g. خمسطعش, ثمنمية) and partial diacritics (التُمن).
# Spoken Arabic numbers must be written as digits; this check stops a job before anything is made.
import re as _re
BAD_AR = _re.compile(r'\S*(?:طعش|اثنعش|ثمنمية|تمنمية|سبعمية|خمسمية|ستمية|تسعمية|أربعمية|ربعمية|ثلاثمية|تلتمية|تلاتمية|ميتين|خمستاشر|حداشر|اتناشر|تلتاشر|ستاشر|سبعتاشر|تمنتاشر|تسعتاشر|اربعتاشر|أربعتاشر)\S*|(?<!\S)[وب]?مية(?!\S)|\S*[\u064E\u064F\u0650\u0651\u0652]\S*|[بلك]ـ\s*\d')
def speech_lint(texts):
    bad = sorted(set(m.group(0) for t in texts for m in BAD_AR.finditer(t)))
    return bad

def load_job(jid):
    d = {'__file__': os.path.join(JOBS, jid + '.py')}
    exec(open(d['__file__'], encoding='utf-8').read(), d)
    d['ID'] = jid
    return d


def all_jobs():
    return sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(JOBS, '*.py')))


def made():
    return json.load(open(MADE)) if os.path.exists(MADE) else {}


def queue():
    return json.load(open(QUEUE, encoding='utf-8'))


def now_ksa():
    return datetime.now(KSA).strftime('%Y-%m-%d %H:%M')


# ------------------------------------------------------------------ plan
def plan(only):
    if only:
        return [j for j in only if os.path.exists(os.path.join(JOBS, j + '.py'))]
    q = queue(); ids = {x['id'] for x in q}; m = made(); now = now_ksa(); out = []
    future = {}
    for x in q:
        if x.get('youtube_long') and x.get('at', '') > now:
            future[x['lang']] = future.get(x['lang'], 0) + 1
    for jid in all_jobs():
        if jid in m or jid in ids:
            continue
        j = load_job(jid); lang = j['LANG']
        at = j.get('META', {}).get('at')
        if at and at <= (datetime.now(KSA) + timedelta(days=3)).strftime('%Y-%m-%d %H:%M'):
            out.append(jid); future[lang] = future.get(lang, 0) + 1; continue
        if not at and future.get(lang, 0) < BUFFER:
            out.append(jid); future[lang] = future.get(lang, 0) + 1
    return out[:6]


# ------------------------------------------------------------------ 1. film the real calculator + check numbers
def clean(s):
    return re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', s).replace('\u00a0', ' ').replace('\u202f', ' ')


async def _capture(job, work):
    from playwright.async_api import async_playwright
    os.makedirs(os.path.join(work, 'shots'), exist_ok=True)
    res, bad = {}, []
    async with async_playwright() as p:
        de = job.get('LANG') == 'de'   # German date fields must show TT.MM.JJJJ (needs browser --lang + env, context locale alone is not enough)
        b = await (p.chromium.launch(args=['--lang=de-DE'], env={**os.environ, 'LANG': 'de_DE.UTF-8', 'LANGUAGE': 'de'}) if de else p.chromium.launch())
        for sh in job['SHOTS']:
            name, url, sel, st = sh['name'], sh['url'], sh['box'], sh['inputs']
            pg = await b.new_page(viewport={'width': 1000, 'height': 1000}, device_scale_factor=1.6,
                                  locale='de-DE' if de else 'en-US')
            for k in range(3):
                try:
                    await pg.goto(BASE_URL + url, wait_until='networkidle', timeout=60000); break
                except Exception as e:
                    print('retry page', url, e); time.sleep(4)
            await pg.wait_for_timeout(800)
            await pg.add_style_tag(content='header{position:static!important}.share-row,.calc-actions,.cta-row,[class*=share],[class*=action-bar],#cookie,.cookie{display:none!important}')
            for k, v in st.items():
                tag = await pg.eval_on_selector('#' + k, 'e=>e.tagName')
                if tag == 'SELECT':
                    await pg.select_option('#' + k, str(v))
                else:
                    await pg.fill('#' + k, str(v))
                await pg.dispatch_event('#' + k, 'input'); await pg.dispatch_event('#' + k, 'change')
            await pg.wait_for_timeout(700)
            el = await pg.query_selector('#' + sel)
            await el.scroll_into_view_if_needed()
            await el.screenshot(path=os.path.join(work, 'shots', name + '.png'))
            txt = clean(await el.inner_text()); res[name] = txt
            for e in sh.get('expect', []):
                if clean(e) not in txt:
                    bad.append(f'{name}: "{e}" not on page')
            await pg.close()
        await b.close()
    json.dump(res, open(os.path.join(work, 'results.json'), 'w'), ensure_ascii=False, indent=1)
    return bad


# ------------------------------------------------------------------ 2. voice (edge-tts neural voices, word timings)
async def _tts(text, voice, rate, pitch, mp3, wj):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
    audio, words = bytearray(), []
    async for ch in c.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            words.append({'w': ch['text'], 's': ch['offset'] / 1e7, 'e': (ch['offset'] + ch['duration']) / 1e7})
    if len(audio) < 20000:
        raise RuntimeError('no audio')
    open(mp3, 'wb').write(bytes(audio))
    json.dump(words, open(wj, 'w'), ensure_ascii=False)
    return len(words)


def voice(job, work):
    os.makedirs(os.path.join(work, 'audio'), exist_ok=True)
    for i, txt in enumerate(job['CLIPS']):
        mp3 = os.path.join(work, 'audio', f"{job['LANG']}{i + 1}.mp3")
        for k in range(4):
            try:
                n = asyncio.run(_tts(txt, job['VOICE'], job.get('RATE', '+0%'), job.get('PITCH', '+0Hz'), mp3, mp3[:-4] + '.words.json'))
                print('voice', os.path.basename(mp3), n, 'words'); break
            except Exception as e:
                print('tts retry', e); time.sleep(6 * (k + 1))
        else:
            raise SystemExit('VOICE FAILED')


# ------------------------------------------------------------------ 3. checks
def ff():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def probe(path):
    err = subprocess.run([ff(), '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, mi, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()
    vol = re.search(r'mean_volume: (-?[\d.]+) dB', err)
    return int(h) * 3600 + int(mi) * 60 + float(s), (float(vol.group(1)) if vol else -99), 'Audio:' in err


def qa(path, dur):
    """Viewer-side checks (31 Dec 2026, after the owner heard bad sound): the video is REFUSED unless
    1) loudness is -16..-12 LUFS (clear, not quiet), 2) there are real silent pauses between sentences
    (no music/noise bed under the voice), 3) no clipping, 4) the picture actually changes (not a frozen slide)."""
    bad = []
    err = subprocess.run([ff(), '-i', path, '-af', 'ebur128=framelog=quiet,astats=metadata=0', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', err); I = float(I[-1]) if I else -99
    if not -16.5 <= I <= -11.5: bad.append(f'loudness {I} LUFS (want -14)')
    pk = re.findall(r'Peak level dB: (-?[\d.]+)', err)
    if pk and float(pk[-1]) > -0.5: bad.append(f'clipping peak {pk[-1]} dB')
    err = subprocess.run([ff(), '-i', path, '-af', 'silencedetect=n=-50dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gaps = len(re.findall('silence_start', err))
    if gaps < max(6, int(dur / 12)): bad.append(f'only {gaps} silent pauses: something plays under the voice')
    import numpy as np
    raw = subprocess.run([ff(), '-v', 'error', '-i', path, '-vf', 'fps=2,scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8)[:len(raw) // (108 * 192) * 108 * 192].reshape(-1, 192, 108).astype(np.int16)
    dd = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)) if len(fr) > 1 else np.zeros(1)
    ch = max((len(x) for x in ''.join('1' if v <= 0.6 else '0' for v in dd).split('0')), default=0) / 2
    if ch > 8: bad.append(f'picture frozen for {ch:.1f}s')
    print(f'QA loudness {I} LUFS, pauses {gaps}, longest still {ch}s', flush=True)
    return bad


# ------------------------------------------------------------------ 4. thumbnail
def thumb(job, out):
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    T = job['THUMB']; W, H = 1280, 720
    bg1, bg2, acc = job['THEME']['bg1'], job['THEME']['bg2'], job['THEME']['acc']
    y = np.linspace(0, 1, H)[:, None, None]
    im = Image.fromarray(((np.array(bg1) * (1 - y) + np.array(bg2) * y) * np.ones((1, W, 1))).astype(np.uint8))
    gl = Image.new('RGB', (W, H)); ImageDraw.Draw(gl).ellipse([700, 80, 1350, 730], fill=tuple(int(v * .35) for v in acc))
    gl = gl.filter(ImageFilter.GaussianBlur(120))
    im = Image.fromarray(np.clip(np.asarray(im, np.int16) + np.asarray(gl, np.int16), 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im); rtl = job['LANG'] == 'ar'

    def font(kind, size):
        if kind == 'ar':
            return ImageFont.truetype(f'{HERE}/fonts/Tajawal-ExtraBold.ttf', size, layout_engine=ImageFont.Layout.RAQM)
        return ImageFont.truetype(f'{HERE}/fonts/Poppins-{"ExtraBold" if kind == "num" else "ExtraBold"}.ttf', size)
    for ln in T['lines']:
        kind = ln.get('font', 'ar' if rtl else 'en'); f = font(kind, ln['size'])
        kw = {'direction': 'rtl'} if kind == 'ar' else {}
        if rtl:
            d.text((W - 60, ln['y']), ln['t'], font=f, fill=tuple(ln['color']), anchor='ra', **kw)
        else:
            d.text((60, ln['y']), ln['t'], font=f, fill=tuple(ln['color']), anchor='la', **kw)
    if T.get('badge'):
        b = T['badge']; kind = 'ar' if rtl else 'en'; f = font(kind, b.get('size', 46))
        kw = {'direction': 'rtl'} if rtl else {}
        tw = d.textbbox((0, 0), b['t'], font=f, **kw); tw = tw[2] - tw[0] + 70
        x0 = W - 60 - tw if rtl else 60
        d.rounded_rectangle([x0, 580, x0 + tw, 670], 22, fill=tuple(b['fill']))
        d.text((x0 + tw / 2, 625), b['t'], font=f, fill=tuple(b['color']), anchor='mm', **kw)
    im.save(out, quality=92)


# ------------------------------------------------------------------ 5. upload + queue entry
SUF = os.environ.get('PRO_SUFFIX', '').strip()


def gh(url, data=None, mime=None, method=None):
    h = {'Authorization': 'token ' + os.environ['GH_TOKEN'], 'Accept': 'application/vnd.github+json'}
    if mime:
        h['Content-Type'] = mime
    return urllib.request.urlopen(urllib.request.Request(url, data, h, method=method), timeout=900)


def assets():
    s, pg = set(), 1
    while True:
        r = json.load(gh(f'https://api.github.com/repos/{REPO}/releases/{RID}/assets?per_page=100&page={pg}'))
        s |= {a['name'] for a in r}
        if len(r) < 100:
            return s
        pg += 1


def upload(path, name, mime, have):
    if name in have:
        return
    for k in range(3):
        try:
            gh(f'https://uploads.github.com/repos/{REPO}/releases/{RID}/assets?name={name}', open(path, 'rb').read(), mime); return
        except Exception as e:
            print('upload retry', name, e); time.sleep(8)
    raise SystemExit('UPLOAD FAILED ' + name)


def mmss(t):
    t = int(t); return f'{t // 60}:{t % 60:02d}'


def make(jid, work, dry):
    job = load_job(jid); work = os.path.join(work, jid); os.makedirs(work, exist_ok=True)
    if job.get('LANG') == 'ar':
        bad = speech_lint(job['CLIPS'])
        if bad: raise SystemExit(f'SPEECH LINT: write these as digits / without diacritics: {bad}')
    print('== job', jid, job['LANG'], job['VOICE'])
    bad = asyncio.run(_capture(job, work))
    if bad:
        print('NUMBERS CHECK FAILED - not making this video:\n  ' + '\n  '.join(bad)); sys.exit(3)
    print('numbers check OK (', sum(len(s.get('expect', [])) for s in job['SHOTS']), 'values )')
    voice(job, work)
    out = os.path.join(work, jid + '.mp4'); env = dict(os.environ, PRO_WORK=work, PRO_OUT=out)
    subprocess.check_call([sys.executable, os.path.join(HERE, 'engine.py'), job['__file__']], env=env)
    dur, vol, has_a = probe(out)
    print(f'video {dur:.1f}s mean {vol} dB audio={has_a}')
    if not (60 <= dur <= 1500) or not has_a or vol < -32:
        print('VIDEO CHECK FAILED'); sys.exit(4)
    bad = qa(out, dur)
    if bad:
        print('QUALITY CHECK FAILED - not uploading:\n  ' + '\n  '.join(bad)); sys.exit(5)
    th = os.path.join(work, jid + '-thumb.jpg'); thumb(job, th)
    info = json.load(open(out + '.json')); M = job['META']
    ch = sorted([(0, M['chap_first'])] + [(t, l) for t, l in info['chapters']]); lines = []
    for t, l in ch:
        if lines and t - lines[-1][0] < 11:
            continue
        lines.append((t, l))
    desc = M['desc'].replace('{CH}', '\n'.join(f'{mmss(t)} {l}' for t, l in lines))
    base = f'https://github.com/{REPO}/releases/download/{TAG}/'
    entry = {'id': jid, 'at': M.get('at', ''), 'lang': job['LANG'], 'video': base + jid + SUF + '.mp4', 'youtube_long': True,
             'title': M['title'], 'youtube_description': desc, 'youtube_tags': M['tags'], 'youtube_thumbnail': base + jid + '-thumb.jpg',
             'link': M['link'], 'hashtags': M['hashtags'], 'platforms': ['youtube'], 'ai': True}
    if not dry:
        have = assets(); upload(out, jid + SUF + '.mp4', 'video/mp4', have); upload(th, jid + '-thumb.jpg', 'image/jpeg', have)
    json.dump(entry, open(os.path.join(work, 'entry.json'), 'w'), ensure_ascii=False, indent=1)
    print('DONE', jid, 'dry' if dry else 'uploaded')


def next_slot(q, lang):
    taken = {x['at'][:10] for x in q if x.get('lang') == lang and 'youtube' in x.get('platforms', []) and x.get('youtube_long')}
    d = datetime.now(KSA)
    if d.strftime('%H:%M') > '17:00':
        d += timedelta(days=1)
    while d.strftime('%Y-%m-%d') in taken:
        d += timedelta(days=1)
    return d.strftime('%Y-%m-%d') + ' ' + SLOT[lang]


def save(dirp):
    q = queue(); ids = {x['id'] for x in q}; m = made(); n = 0
    for p in sorted(glob.glob(os.path.join(dirp, '**', 'entry.json'), recursive=True)):
        e = json.load(open(p, encoding='utf-8'))
        if e['id'] in ids:
            continue
        if not e.get('at') or e['at'] <= now_ksa():
            e['at'] = next_slot(q, e['lang'])
        q.append(e); ids.add(e['id']); m[e['id']] = now_ksa(); n += 1
        print('queued', e['id'], e['at'])
    json.dump(q, open(QUEUE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(m, open(MADE, 'w'), indent=1)
    print('added', n)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--plan':
        only = a[a.index('--only') + 1].split(',') if '--only' in a and a.index('--only') + 1 < len(a) and a[a.index('--only') + 1] else []
        print(json.dumps(plan([x.strip() for x in only if x.strip()])))
    elif a and a[0] == '--save':
        save(a[1])
    else:
        work = a[a.index('--work') + 1] if '--work' in a else '/tmp/pro'
        make(a[0], work, '--dry' in a)
