"""Auto Shorts (31 Dec 2026): keeps every YouTube channel (ar/en/de) supplied with Shorts by itself.
For each long video that is already LIVE on YouTube (id from social-state posted.json) and has a voice-only file,
cut its chapters into vertical Shorts (<=58 s, cut points snapped to real pauses, slow zoom so the picture never
freezes), run the same quality gate as the long videos (make.qa), upload, and queue them with a description that
links the full video. Runs daily (shorts-auto.yml); tops each language up to KEEP future Shorts.
Usage: python3 shorts.py posted.json [--dry]"""
import os, re, sys, json, subprocess, urllib.request
from datetime import datetime, timedelta, timezone
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import make
QUEUE = os.path.join(ROOT, '.github', 'social', 'queue.json'); MADE = os.path.join(HERE, 'shorts_made.json')
REPO = os.environ.get('REPO', 'mrbenz897-netizen/numera'); RID = 501147258
B = f'https://github.com/{REPO}/releases/download/pro-videos/'
KSA = timezone(timedelta(hours=3)); KEEP = int(os.environ.get("SX_KEEP", 6)); PER_RUN = int(os.environ.get("SX_PER_RUN", 3))
FD = os.path.join(HERE, 'fonts'); FF = make.ff()
END = {'ar': ['الفيديو الكامل', 'على قناتنا'], 'en': ['Full video', 'on our channel'], 'de': ['Ganzes Video', 'auf unserem Kanal']}
SKIP = re.compile(r'(البداية|المقدمة|الملخص|دورك|نصايح|Intro|Recap|Your turn|Einleitung|Zusammenfassung|Du bist dran|Jetzt du|Tipps|tips)', re.I)
T = {
 'ar': ("{hook}\n\nهذا مقطع من فيديو: {lt}\n▶️ شاهد الفيديو الكامل بالأرقام على قناتنا:\nhttps://www.youtube.com/watch?v={vid}\n\n🧮 احسبها بنفسك مجانًا:\n{link}\n\nمثال توضيحي للتوعية.\n\nوش رأيك؟ 👇\n\n#calcrely #السعودية #shorts"),
 'en': ("{hook}\n\nClip from: {lt}\n▶️ Watch the full video with all the numbers on our channel:\nhttps://www.youtube.com/watch?v={vid}\n\n🧮 Try it yourself, free:\n{link}\n\nIllustrative example, not financial advice.\n\nWhat would you do? 👇\n\n#calcrely #personalfinance #shorts"),
 'de': ("{hook}\n\nAusschnitt aus: {lt}\n▶️ Das ganze Video mit allen Zahlen auf unserem Kanal:\nhttps://www.youtube.com/watch?v={vid}\n\n🧮 Selbst rechnen, kostenlos:\n{link}\n\nBeispielrechnung, keine Finanzberatung.\n\nWas meinst du? 👇\n\n#calcrely #finanzen #shorts")}

def F(lang, s): return ImageFont.truetype(os.path.join(FD, 'Tajawal-ExtraBold.ttf' if lang == 'ar' else 'Poppins-ExtraBold.ttf'), s)
def KW(lang): return dict(direction='rtl', language='ar') if lang == 'ar' else {}
def wrap(d, t, f, mw, kw):
    out, cur = [], ''
    for w in t.split():
        nx = (cur + ' ' + w).strip()
        if d.textlength(nx, font=f, **kw) <= mw or not cur: cur = nx
        else: out.append(cur); cur = w
    return out + [cur]
def overlay(path, hook, lang, top=True):
    kw = KW(lang); im = Image.new('RGBA', (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if top:
        f = F(lang, 78 if lang == 'ar' else 68); L = wrap(d, hook, f, 960, kw)[:3]; h = 60 + 100 * len(L)
        d.rounded_rectangle([40, 230, 1040, 230 + h], 40, fill=(255, 255, 255, 245))
        for k, s in enumerate(L): d.text((540 - d.textlength(s, font=f, **kw) / 2, 255 + k * 100), s, font=f, fill=(20, 20, 30), **kw)
        d.rounded_rectangle([340, 1560, 740, 1640], 30, fill=(250, 204, 21, 255))
        f2 = F(lang, 44); t = 'calcrely.com'; d.text((540 - d.textlength(t, font=f2) / 2, 1575), t, font=f2, fill=(30, 20, 0))
    else:
        f = F(lang, 66 if lang == 'ar' else 60); d.rounded_rectangle([60, 1340, 1020, 1540], 40, fill=(250, 204, 21, 255))
        for k, s in enumerate(END[lang]): d.text((540 - d.textlength(s, font=f, **kw) / 2, 1360 + k * 86), s, font=f, fill=(30, 20, 0), **kw)
    im.save(path)

def mids(src, d):
    err = subprocess.run([FF, '-i', src, '-af', f'silencedetect=n=-40dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', err)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    return [(a + b) / 2 for a, b in zip(st, en)]
def snap(src, s, e):
    m1 = mids(src, 0.15); m2 = mids(src, 0.35)
    cs = [m for m in m1 if s - 1.6 <= m <= s + 1.0]; s2 = min(cs, key=lambda m: abs(m - s)) if cs else s
    ce = [m for m in m1 if e - 6 <= m <= min(e + 1.0, s2 + 58)]
    if ce: e2 = min(ce, key=lambda m: abs(m - e))
    else:
        c2 = [m for m in m2 if s2 + 20 <= m <= s2 + 58]; e2 = max(c2) if c2 else min(e, s2 + 58)
    return s2, e2

def chapters(desc):
    out = []
    for l in desc.split('\n'):
        m = re.match(r'^(\d+):(\d\d) (.+)$', l.strip())
        if m: out.append((int(m.group(1)) * 60 + int(m.group(2)), m.group(3).strip()))
    return out

def short_title(t):
    t = re.sub(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]', '', t)
    t = re.split(r'[:：(\[]', t)[0].strip()
    m = re.search(r'[?؟]', t)
    if m: t = t[:m.end()]
    w = t.split()
    return ' '.join(w[:9]).strip()


def gh(url, data=None, mime=None, method=None):
    h = {'Authorization': 'token ' + os.environ['GH_TOKEN'], 'Accept': 'application/vnd.github+json'}
    if mime: h['Content-Type'] = mime
    return urllib.request.urlopen(urllib.request.Request(url, data, h, method=method), timeout=900)

def exists(url):
    try: urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=60); return True
    except Exception: return False

SLOTS = {'ar': ['12:45', '20:15'], 'en': ['10:00', '20:00'], 'de': ['10:00', '20:00']}
def next_slot(lang, after):
    d = datetime.strptime(after[:10], '%Y-%m-%d')
    for k in range(60):
        day = (d + timedelta(days=k)).strftime('%Y-%m-%d')
        for hm in SLOTS[lang]:
            if f'{day} {hm}' > after: return f'{day} {hm}'

def main(posted_path, dry):
    q = json.load(open(QUEUE, encoding='utf-8')); posted = json.load(open(posted_path))
    made = json.load(open(MADE)) if os.path.exists(MADE) else {}
    now = datetime.now(KSA).strftime('%Y-%m-%d %H:%M'); ids = {x['id'] for x in q}
    future = {}
    for x in q:
        if x['id'] not in posted and not x.get('youtube_long') and 'youtube' in x.get('platforms', []) and x.get('video') and not x.get('hold'):
            future[x['lang']] = future.get(x['lang'], 0) + 1
    print('future shorts per language:', future)
    last = {}
    for x in q:   # latest Short already scheduled per language: new ones go after it, one per free slot
        if not x.get('youtube_long') and 'youtube' in x.get('platforms', []) and x.get('video') and x['at'] > now:
            last[x['lang']] = max(last.get(x['lang'], now), x['at'])
    longs = [x for x in q if x.get('youtube_long') and (posted.get(x['id'], {}).get('youtube') or {}).get('ok')]
    longs.sort(key=lambda x: x['at'], reverse=True)   # newest first
    os.makedirs('/tmp/sx', exist_ok=True); added = 0
    for lang in ('ar', 'en', 'de'):
        need = min(PER_RUN, max(0, KEEP - future.get(lang, 0)))
        for L in [x for x in longs if x['lang'] == lang]:
            if need <= 0: break
            ref = posted[L['id']]['youtube']['ref']; m = re.search(r'v=([\w-]{11})', ref)
            if not m: continue
            vid = m.group(1); src_url = B + L['id'] + '-v2.mp4'
            if not exists(src_url):
                src_url = L['video']
            used = set(made.get(L['id'], []))
            ch = chapters(L.get('youtube_description', ''))
            cand = []
            for k, (t0, lab) in enumerate(ch):
                t1 = ch[k + 1][0] if k + 1 < len(ch) else None
                if t1 is None or SKIP.search(lab) or str(t0) in used or t1 - t0 < 22: continue
                cand.append((t0, t1, lab))
            if not cand: continue
            src = f'/tmp/sx/{L["id"]}.mp4'
            if not os.path.exists(src): urllib.request.urlretrieve(src_url, src)
            for t0, t1, lab in cand:
                if need <= 0: break
                s, e = snap(src, t0, t1); du = round(e - s, 2)
                if du < 20: continue
                hook = short_title(L['title']); lab2 = re.sub(r'^\d+\s*·\s*', '', lab)
                if lab2 and lab2.lower() not in hook.lower(): hook = f'{hook}: {lab2}' if lang != 'ar' else f'{hook} | {lab2}'
                sid = f'{lang}-sx-{L["id"][:10].replace("-", "")}-{t0}'
                if sid in ids: continue
                o1, o2, out = f'/tmp/sx/{sid}_t.png', f'/tmp/sx/{sid}_e.png', f'/tmp/sx/{sid}.mp4'
                overlay(o1, hook, lang); overlay(o2, hook, lang, False)
                fc = ('[0:v]split=2[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:2,eq=brightness=-0.18[bg];'
                      f"[b]scale=w='trunc(1080*(1+0.10*t/{du})/2)*2':h=-2:eval=frame[fg];[bg][fg]overlay=x=(W-w)/2:y=(H-h)/2+120:eval=frame[v1];"
                      f"[v1][1:v]overlay=0:0[v2];[v2][2:v]overlay=0:0:enable='gte(t,{du - 4})'[v]")
                subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{s:.2f}', '-t', f'{du:.2f}', '-i', src, '-i', o1, '-i', o2, '-filter_complex', fc,
                                '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                                '-af', f'afade=t=in:d=0.15,afade=t=out:st={du - 0.4:.2f}:d=0.4,loudnorm=I=-14:TP=-1.5', '-movflags', '+faststart', out], check=True)
                bad = make.qa(out, du)
                made.setdefault(L['id'], []).append(str(t0))
                if bad:
                    print('QUALITY CHECK FAILED, skipped', sid, bad); continue
                if not dry:
                    gh(f'https://uploads.github.com/repos/{REPO}/releases/{RID}/assets?name={sid}.mp4', open(out, 'rb').read(), 'video/mp4')
                last[lang] = next_slot(lang, last.get(lang, now))
                item = {'id': sid, 'at': last[lang], 'lang': lang, 'video': B + sid + '.mp4', 'title': hook, 'caption': hook,
                        'youtube_title': (hook + ' #shorts')[:100],
                        'youtube_description': T[lang].format(hook=hook, lt=L['title'], vid=vid, link=L['link']),
                        'youtube_tags': L.get('youtube_tags', [])[:8], 'link': L['link'], 'hashtags': ['#calcrely'],
                        'platforms': ['youtube'], 'related_long': vid, 'ai': True}
                q.append(item); ids.add(sid); need -= 1; added += 1
                print('SHORT', sid, du, 's ->', vid, '|', hook, flush=True)
    if not dry:
        json.dump(q, open(QUEUE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        json.dump(made, open(MADE, 'w'), ensure_ascii=False, indent=1)
    print('added', added)

if __name__ == '__main__':
    main(sys.argv[1], '--dry' in sys.argv)
