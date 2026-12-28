"""Long-video engine 'data story' (19 Dec 2026): 1920x1080 explainer in the style of the top finance explainers
(deep-dive + animated data visuals + real calculator footage + word-synced captions + animated subscribe end screen).
Usage: python3 engine.py <spec.py>   (spec defines LANG, CLIPS, SCENES, THEME, OUT, MUSIC)
"""
import json, os, re, subprocess, sys, math, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import music
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()
D = os.environ.get('PRO_WORK') or os.path.dirname(os.path.abspath(__file__))
W, H, FPS, SR = 1920, 1080, 30, 44100
LEAD, GAP, TAIL = 0.8, 0.45, 5.0

spec = {}
exec(open(sys.argv[1], encoding='utf-8').read(), spec)
LANG = spec['LANG']; RTL = LANG == 'ar'
TH = spec['THEME']; ACC = TH['acc']; ACC2 = TH['acc2']; BG1 = TH['bg1']; BG2 = TH['bg2']
WHITE, MUTED, RED, GREEN = (255, 255, 255), (178, 188, 208), (244, 80, 80), (52, 211, 140)
COL = {'acc': ACC, 'acc2': ACC2, 'red': RED, 'green': GREEN, 'white': WHITE, 'muted': MUTED}

# ------------------------------------------------------------------ fonts
_fc = {}
def F(size, w='Bold'):
    k = (size, w)
    if k not in _fc:
        if RTL:
            m = {'Bold': 'ExtraBold', 'Semi': 'Bold', 'Reg': 'Medium', 'Black': 'ExtraBold'}[w]
            _fc[k] = ImageFont.truetype(f'{HERE}/fonts/Tajawal-{m}.ttf', size, layout_engine=ImageFont.Layout.RAQM)
        else:
            m = {'Bold': 'Bold', 'Semi': 'SemiBold', 'Reg': 'Medium', 'Black': 'ExtraBold'}[w]
            _fc[k] = ImageFont.truetype(f'{HERE}/fonts/Poppins-{m}.ttf', size)
    return _fc[k]
NUMF = lambda s: ImageFont.truetype(f'{HERE}/fonts/Poppins-ExtraBold.ttf', s)
_nf = {}
def NF(s):
    if s not in _nf: _nf[s] = NUMF(s)
    return _nf[s]
KW = {'direction': 'rtl', 'language': 'ar'} if RTL else {}

def tw(d, s, f):
    b = d.textbbox((0, 0), s, font=f, **(KW if f not in _nf.values() else {}))
    return b[2] - b[0]
def text(d, xy, s, f, fill, anchor='mm', num=False):
    d.text(xy, s, font=f, fill=fill, anchor=anchor, **({} if num else KW))
def wrap(d, s, f, maxw):
    out, cur = [], ''
    for w_ in s.split():
        t = (cur + ' ' + w_).strip()
        if cur and tw(d, t, f) > maxw: out.append(cur); cur = w_
        else: cur = t
    if cur: out.append(cur)
    return out

ease = lambda x: 1 - (1 - max(0.0, min(1.0, x))) ** 3
def pop(x):  # overshoot 0..1
    x = max(0.0, min(1.0, x)); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 if x < 1 else 1.0

# ------------------------------------------------------------------ audio + timings
def dec(p):
    raw = subprocess.run([FF, '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def norm(s):
    s = unicodedata.normalize('NFKD', s.lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r'[\u064b-\u065f\u0670ـ]', '', s)
    return re.sub(r'[^\w]', '', s).replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه').replace('ى', 'ي')

CL = []; t = LEAD; audio = []
for i, txt in enumerate(spec['CLIPS']):
    a = dec(os.path.join(D, 'audio', f'{LANG}{i + 1}.mp3'))
    ww = json.load(open(os.path.join(D, 'audio', f'{LANG}{i + 1}.words.json')))
    sw = txt.split(); ns = len(sw)
    if len(ww) < max(3, ns // 3):  # no usable word timings: spread words by length over the clip
        dur_ = len(a) / SR; tot_ = sum(len(x) + 1 for x in sw); acc_ = 0.0; ww = []
        for x in sw: ww.append({'w': x, 's': dur_ * acc_ / tot_}); acc_ += len(x) + 1
    nw = len(ww)
    times = []
    for j, w_ in enumerate(sw):
        k = round(j * (nw - 1) / max(1, ns - 1)); best = None
        for dk in range(0, 7):
            for kk in (k - dk, k + dk):
                if 0 <= kk < nw and norm(ww[kk]['w']) and norm(ww[kk]['w']) == norm(w_): best = kk; break
            if best is not None: break
        tt = ww[best if best is not None else k]['s']
        times.append(tt)
    for j in range(1, ns):  # monotonic
        if times[j] < times[j - 1]: times[j] = times[j - 1]
    CL.append({'t0': t, 'dur': len(a) / SR, 'txt': txt, 'words': sw, 'times': [t + x for x in times]})
    audio.append((t, a)); t += len(a) / SR + GAP
END_SPEECH = t - GAP; TOTAL = END_SPEECH + TAIL; NF_ = int(TOTAL * FPS)

def at(ci, phrase, after=0.0):
    c = CL[ci]; idx = c['txt'].find(phrase)
    if idx < 0: raise SystemExit(f'TRIGGER NOT FOUND clip{ci + 1}: {phrase}')
    j = len(c['txt'][:idx].split())
    return max(after, c['times'][min(j, len(c['times']) - 1)] - 0.15)

# scenes: resolve triggers
SC = []
for s in spec['SCENES']:
    s = dict(s)
    s['t'] = 0.0 if s.get('at') is None else at(s['clip'], s['at'])
    for it in s.get('items', []):
        if isinstance(it, dict) and it.get('at'): it['t'] = at(s['clip'], it['at'])
    SC.append(s)
SC.sort(key=lambda s: s['t'])
for i, s in enumerate(SC): s['t1'] = SC[i + 1]['t'] if i + 1 < len(SC) else TOTAL
CHAP = [(s['t'], s.get('label') or s.get('title')) for s in SC if s['type'] == 'chapter' or (s['type'] in ('list', 'cta') and s.get('label'))]

# captions: phrases of <= 7 words, break after punctuation
CAP = []
for c in CL:
    cur = []
    for w_, tt in zip(c['words'], c['times']):
        cur.append((w_, tt))
        if len(cur) >= 7 or re.search(r'[.,:;?!؟،]$', w_) and len(cur) >= 3:
            CAP.append(cur); cur = []
    if cur: CAP.append(cur)
for i, p in enumerate(CAP):
    p_end = CAP[i + 1][0][1] if i + 1 < len(CAP) else p[-1][1] + 1.5
    CAP[i] = (p, p[0][1], min(p_end, p[-1][1] + 1.6))

# ------------------------------------------------------------------ background (precomputed, drifting)
BW, BH = W + 240, H + 160
def make_bg():
    y = np.linspace(0, 1, BH)[:, None, None]
    g = (np.array(BG1) * (1 - y) + np.array(BG2) * y) * np.ones((1, BW, 1))
    im = Image.fromarray(g.astype(np.uint8))
    blob = Image.new('RGB', (BW, BH), (0, 0, 0)); bd = ImageDraw.Draw(blob)
    for (cx, cy, r, c, k) in [(0.18, 0.25, 420, ACC, 0.22), (0.85, 0.75, 520, ACC2, 0.10), (0.6, 0.1, 300, ACC, 0.18)]:
        bd.ellipse([cx * BW - r, cy * BH - r, cx * BW + r, cy * BH + r], fill=tuple(int(v * k) for v in c))
    blob = blob.filter(ImageFilter.GaussianBlur(160))
    im = Image.fromarray(np.clip(np.asarray(im, np.int16) + np.asarray(blob, np.int16), 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for x in range(0, BW, 80): d.line([(x, 0), (x, BH)], fill=tuple(min(255, v + 9) for v in BG1), width=1)
    for yy in range(0, BH, 80): d.line([(0, yy), (BW, yy)], fill=tuple(min(255, v + 9) for v in BG1), width=1)
    return im
BG = make_bg()
VIG = Image.new('L', (W, H), 0); vd = ImageDraw.Draw(VIG)
vd.ellipse([-300, -250, W + 300, H + 250], fill=255); VIG = VIG.filter(ImageFilter.GaussianBlur(180))
DARK = Image.new('RGB', (W, H), (0, 0, 0))

# ------------------------------------------------------------------ helpers
def money(v, dec=0):
    f = spec['MONEY']
    return f(v, dec)
def card(d, box, fill=(255, 255, 255, 18), outline=None, r=28, wdt=2):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=wdt)
_shots = {}
def shot(name):
    if name not in _shots:
        im = Image.open(os.path.join(D, 'shots', name + '.png')).convert('RGB')
        _shots[name] = im
    return _shots[name]

def mx(x):  # mirror x for RTL layouts
    return W - x if RTL else x

# ------------------------------------------------------------------ scene painters (draw on RGBA layer)
def p_title(L, d, s, lt):
    e = ease(lt / 0.9)
    f = F(92, 'Black'); lines = wrap(d, s['title'], f, 1500)
    y0 = 430 - (len(lines) - 1) * 55 + (1 - e) * 60
    for i, ln in enumerate(lines): text(d, (W / 2, y0 + i * 112), ln, f, WHITE + (int(255 * e),))
    yb = y0 + len(lines) * 112 - 30
    wl = 560 * ease((lt - 0.4) / 0.8); d.rounded_rectangle([W / 2 - wl / 2, yb, W / 2 + wl / 2, yb + 10], 5, fill=ACC + (255,))
    if s.get('sub'): text(d, (W / 2, yb + 80), s['sub'], F(44, 'Semi'), MUTED + (int(255 * ease((lt - 0.7) / 0.6)),))

def p_chapter(L, d, s, lt):
    e = ease(lt / 0.7); n = s['num']
    x = mx(260) + (-1 if not RTL else 1) * (1 - e) * 200
    text(d, (x, 520), f'{n:02d}' if isinstance(n, int) else str(n), NF(300), ACC + (int(70 * e),), anchor='mm', num=True)
    k = s.get('kicker', ''); ta = 'rm' if RTL else 'lm'
    text(d, (mx(470), 440), k, F(46, 'Semi'), ACC + (int(255 * e),), anchor=ta)
    f = F(96, 'Black'); lines = wrap(d, s['title'], f, 1250)
    for i, ln in enumerate(lines): text(d, (mx(470) + (1 if RTL else -1) * (1 - e) * 80, 545 + i * 110), ln, f, WHITE + (int(255 * e),), anchor=ta)

def p_counter(L, d, s, lt):
    e = ease(lt / 0.6); c = COL.get(s.get('color', 'acc'), ACC)
    card(d, [360, 250, 1560, 790], fill=(255, 255, 255, int(16 * e)), outline=c + (int(120 * e),))
    text(d, (W / 2, 340), s['label'], F(54, 'Semi'), MUTED + (int(255 * e),))
    v = s['value'] * ease((lt - 0.2) / 1.1)
    sz = s.get('size', 190); sc = pop((lt - 0.1) / 0.6)
    txt = s['fmt'](v) if 'fmt' in s else money(v, s.get('dec', 0))
    text(d, (W / 2, 530), txt, NF(int(sz * (0.85 + 0.15 * sc))), c + (int(255 * e),), num=True)
    if s.get('sub'): text(d, (W / 2, 700), s['sub'], F(46, 'Reg'), WHITE + (int(230 * ease((lt - 0.9) / 0.5)),))

def p_compare(L, d, s, lt):
    for k, (side, cx) in enumerate([(s['a'], 520), (s['b'], 1400)]):
        if RTL: cx = W - cx
        e = ease((lt - k * 0.5) / 0.6)
        if e <= 0: continue
        c = COL.get(side.get('color', 'acc'), ACC)
        y = (1 - e) * 60
        card(d, [cx - 400, 230 + y, cx + 400, 820 + y], fill=(255, 255, 255, int(16 * e)), outline=c + (int(140 * e),))
        text(d, (cx, 320 + y), side['label'], F(50, 'Semi'), MUTED + (int(255 * e),))
        v = side['value'] * ease((lt - k * 0.5 - 0.2) / 1.0)
        txt = side['fmt'](v) if 'fmt' in side else money(v, side.get('dec', 0))
        fs = 120 if len(txt) <= 9 else 100 if len(txt) <= 12 else 84
        text(d, (cx, 520 + y), txt, NF(fs), c + (int(255 * e),), num=True)
        if side.get('sub'):
            for i, ln in enumerate(wrap(d, side['sub'], F(40, 'Reg'), 700)): text(d, (cx, 680 + y + i * 52), ln, F(40, 'Reg'), WHITE + (int(220 * e),))
    if s.get('vs', True):
        e = ease((lt - 0.4) / 0.5); text(d, (W / 2, 525), s.get('vs_t', 'VS' if not RTL else 'مقابل'), F(54, 'Black'), ACC2 + (int(255 * e),))

def p_shot(L, d, s, lt):
    im = shot(s['img']); e = ease(lt / 0.7)
    maxh, maxw = 680, 1480
    sc0 = min(maxh / im.height, maxw / im.width)
    z = sc0 * (1.0 + 0.06 * min(1, lt / max(1, s['t1'] - s['t'])))
    w_, h_ = int(im.width * z), int(im.height * z)
    fr = im.resize((w_, h_), Image.BILINEAR)
    # browser frame
    fw, fh = min(w_, maxw), min(h_, maxh)
    ox = (w_ - fw) // 2; oy = int((h_ - fh) * s.get('fy', 0.5))
    fr = fr.crop((ox, oy, ox + fw, oy + fh))
    bx = (W - fw) // 2; by = 170 + int((1 - e) * 80) + (700 - fh) // 2
    sh = Image.new('RGBA', (fw + 80, fh + 130), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([40, 40, fw + 40, fh + 90], 22, fill=(0, 0, 0, int(150 * e)))
    sh = sh.filter(ImageFilter.GaussianBlur(24)); L.alpha_composite(sh, (bx - 40, by - 50 + 10))
    d.rounded_rectangle([bx - 2, by - 52, bx + fw + 2, by + fh + 2], 18, fill=(236, 239, 245, int(255 * e)))
    for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]): d.ellipse([bx + 20 + i * 30, by - 34, bx + 36 + i * 30, by - 18], fill=c + (int(255 * e),))
    d.rounded_rectangle([bx + 130, by - 40, bx + fw - 30, by - 12], 14, fill=(255, 255, 255, int(255 * e)))
    text(d, (bx + 150, by - 26), s.get('url', 'calcrely.com'), NF(18), (90, 100, 120, int(255 * e)), anchor='lm', num=True)
    fra = fr.convert('RGBA'); fra.putalpha(int(255 * e)); L.alpha_composite(fra, (bx, by))
    if s.get('cap'):
        e2 = ease((lt - 0.6) / 0.5); f = F(50, 'Black'); wdt = tw(d, s['cap'], f) + 80
        y = by + fh - 70
        d.rounded_rectangle([W / 2 - wdt / 2, y, W / 2 + wdt / 2, y + 86], 43, fill=ACC + (int(245 * e2),))
        text(d, (W / 2, y + 44), s['cap'], f, TH.get('on_acc', (10, 14, 24)) + (int(255 * e2),))

def p_curve(L, d, s, lt):
    e = ease(lt / 0.6); xs, ys = s['x'], s['y']
    x0, x1, y0, y1 = 300, 1620, 790, 260; ymax = s.get('ymax', max(ys))
    for k in range(0, 5):
        yy = y0 - (y0 - y1) * k / 4
        d.line([(x0, yy), (x1, yy)], fill=(255, 255, 255, int(28 * e)), width=2)
        text(d, (x0 - 20, yy), s['yfmt'](ymax * k / 4), NF(26), MUTED + (int(200 * e),), anchor='rm', num=True)
    for xv in s['xt']:
        xx = x0 + (x1 - x0) * (xv - xs[0]) / (xs[-1] - xs[0])
        text(d, (xx, y0 + 34), s['xfmt'](xv), F(30, 'Semi'), MUTED + (int(220 * e),), num=not RTL)
    dur = s.get('draw', 7.0); prog = ease((lt - 0.4) / dur) * (len(xs) - 1)
    n = int(prog); pts = []
    for i in range(n + 1): pts.append((x0 + (x1 - x0) * i / (len(xs) - 1), y0 - (y0 - y1) * ys[i] / ymax))
    if n < len(xs) - 1:
        fr_ = prog - n; ya = ys[n] + (ys[n + 1] - ys[n]) * fr_
        pts.append((x0 + (x1 - x0) * (n + fr_) / (len(xs) - 1), y0 - (y0 - y1) * ya / ymax))
    if len(pts) > 1:
        d.polygon(pts + [(pts[-1][0], y0), (pts[0][0], y0)], fill=ACC + (40,))
        d.line(pts, fill=ACC + (255,), width=8, joint='curve')
        d.ellipse([pts[-1][0] - 12, pts[-1][1] - 12, pts[-1][0] + 12, pts[-1][1] + 12], fill=WHITE + (255,))
    for (xv, lab) in s.get('marks', []):
        i = xs.index(xv)
        if prog >= i:
            ee = ease((prog - i) / 2.0); px = x0 + (x1 - x0) * i / (len(xs) - 1); py = y0 - (y0 - y1) * ys[i] / ymax
            d.ellipse([px - 10, py - 10, px + 10, py + 10], fill=ACC2 + (int(255 * ee),))
            text(d, (px, py - 50), lab, NF(38), WHITE + (int(255 * ee),), num=True)
    if s.get('title'): text(d, (W / 2, 190), s['title'], F(52, 'Black'), WHITE + (int(255 * e),))

def p_list(L, d, s, lt):
    e = ease(lt / 0.5)
    if s.get('title'): text(d, (W / 2, 200), s['title'], F(64, 'Black'), ACC + (int(255 * e),))
    items = s['items']; n = len(items); gap = min(130, 560 / max(1, n - 1)) if n > 1 else 0
    ytop = (600 if s.get('title') else 540) - (n - 1) * gap / 2
    for i, it in enumerate(items):
        lab = it['t_'] if isinstance(it, dict) else it
        t_on = (it['t'] - s['t']) if isinstance(it, dict) and 't' in it else 0.6 + i * 0.9
        ee = ease((lt - t_on) / 0.5)
        if ee <= 0: continue
        y = ytop + i * gap; xo = (1 - ee) * 60
        bx0, bx1 = 330, 1590
        card(d, [bx0 + (-xo if not RTL else xo), y - 50, bx1 + (-xo if not RTL else xo), y + 50], fill=(255, 255, 255, int(18 * ee)), r=24)
        cx = mx(400) + (-xo if not RTL else xo)
        d.ellipse([cx - 30, y - 30, cx + 30, y + 30], fill=ACC + (int(255 * ee),))
        text(d, (cx, y + 2), str(i + 1), NF(34), TH.get('on_acc', (10, 14, 24)) + (int(255 * ee),), num=True)
        f = F(46 if n <= 4 else 42, 'Semi')
        text(d, (mx(460) + (-xo if not RTL else xo), y), lab, f, WHITE + (int(255 * ee),), anchor='rm' if RTL else 'lm')

def p_statement(L, d, s, lt):
    e = ease(lt / 0.7); f = F(s.get('size', 78), 'Black'); lines = wrap(d, s['text'], f, 1450)
    y0 = 520 - (len(lines) - 1) * 50
    d.rounded_rectangle([W / 2 - 60, y0 - 140, W / 2 + 60, y0 - 128], 6, fill=ACC + (int(255 * e),))
    for i, ln in enumerate(lines):
        ee = ease((lt - i * 0.25) / 0.6)
        text(d, (W / 2, y0 + i * 100 + (1 - ee) * 30), ln, f, (ACC if i == s.get('hl', -1) else WHITE) + (int(255 * ee),))
    if s.get('sub'): text(d, (W / 2, y0 + len(lines) * 100 + 40), s['sub'], F(42, 'Reg'), MUTED + (int(255 * ease((lt - 0.8) / 0.5)),))

def p_scale(L, d, s, lt):
    e = ease(lt / 0.6); lo, hi = s['lo'], s['hi']; x0, x1, y = 300, 1620, 560
    if s.get('title'): text(d, (W / 2, 230), s['title'], F(60, 'Black'), WHITE + (int(255 * e),))
    for (a, b, c, lab) in s['zones']:
        xa = x0 + (x1 - x0) * (a - lo) / (hi - lo); xb = x0 + (x1 - x0) * (b - lo) / (hi - lo)
        d.rectangle([xa, y - 34, xb, y + 34], fill=COL[c] + (int(200 * e),))
        for i, ln in enumerate(wrap(d, lab, F(36, 'Semi'), xb - xa - 20)): text(d, ((xa + xb) / 2, y + 130 + i * 46), ln, F(36, 'Semi'), WHITE + (int(255 * e),))
    for v in s['ticks']:
        xv = x0 + (x1 - x0) * (v - lo) / (hi - lo); text(d, (xv, y + 62), str(v), NF(34), MUTED + (int(255 * e),), num=True)
    mv = lo + (s['mark'] - lo) * ease((lt - 0.8) / 1.4); xm = x0 + (x1 - x0) * (mv - lo) / (hi - lo)
    d.polygon([(xm, y - 44), (xm - 26, y - 110), (xm + 26, y - 110)], fill=WHITE + (int(255 * e),))
    text(d, (xm, y - 150), s['mfmt'](mv), NF(54), WHITE + (int(255 * e),), num=True)

def bell_img(sz):
    im = Image.new('RGBA', (sz * 3, sz * 3), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = sz * 1.5
    d.ellipse([c - sz * 0.1, c - sz * 0.78, c + sz * 0.1, c - sz * 0.58], fill=(255, 255, 255, 255))
    d.pieslice([c - sz * 0.42, c - sz * 0.66, c + sz * 0.42, c + sz * 0.18], 180, 360, fill=(255, 255, 255, 255))
    d.polygon([(c - sz * 0.42, c - sz * 0.25), (c + sz * 0.42, c - sz * 0.25), (c + sz * 0.6, c + sz * 0.32), (c - sz * 0.6, c + sz * 0.32)], fill=(255, 255, 255, 255))
    d.rounded_rectangle([c - sz * 0.68, c + sz * 0.28, c + sz * 0.68, c + sz * 0.42], int(sz * 0.07), fill=(255, 255, 255, 255))
    d.ellipse([c - sz * 0.16, c + sz * 0.44, c + sz * 0.16, c + sz * 0.72], fill=(255, 255, 255, 255))
    return im
_BELL = {}
def bell(L, cx, cy, sz, ang, a):
    if sz not in _BELL: _BELL[sz] = bell_img(sz)
    im = _BELL[sz].rotate(math.degrees(ang), resample=Image.BICUBIC, center=(sz * 1.5, sz * 0.8))
    if a < 255:
        arr = np.asarray(im).copy(); arr[..., 3] = (arr[..., 3] * a / 255).astype(np.uint8); im = Image.fromarray(arr)
    L.alpha_composite(im, (int(cx - sz * 1.5), int(cy - sz * 1.5)))
def heart(d, cx, cy, sz, a, c):
    r = sz * 0.3
    d.ellipse([cx - 2 * r, cy - r * 1.4, cx, cy + r * 0.6], fill=c + (a,)); d.ellipse([cx, cy - r * 1.4, cx + 2 * r, cy + r * 0.6], fill=c + (a,))
    d.polygon([(cx - 1.93 * r, cy - r * 0.1), (cx + 1.93 * r, cy - r * 0.1), (cx, cy + r * 2.0)], fill=c + (a,))

def p_cta(L, d, s, lt):
    e = ease(lt / 0.6)
    text(d, (W / 2, 230), s['head'], F(66, 'Black'), WHITE + (int(255 * e),))
    text(d, (W / 2, 315), s['url'], NF(54), ACC + (int(255 * e),), num=True)
    clicked = lt > 3.2
    bw, bh = 560, 120; sc = pop((lt - 0.8) / 0.6) * (0.94 if 3.0 < lt < 3.25 else 1)
    sc = max(sc, 0.05); bw2, bh2 = bw * sc, bh * sc; cx, cy = W / 2 - 180 if not RTL else W / 2 + 180, 520
    d.rounded_rectangle([cx - bw2 / 2, cy - bh2 / 2, cx + bw2 / 2, cy + bh2 / 2], 60, fill=((90, 90, 96) if clicked else (230, 33, 23)) + (int(255 * min(1, max(0, (lt - 0.8) / 0.3))),))
    text(d, (cx, cy + 2), s['subd'] if clicked else s['sub'], F(54, 'Black'), WHITE + (int(255 * min(1, max(0, (lt - 0.9) / 0.3))),))
    bxx = cx + (bw / 2 + 120) * (1 if not RTL else -1)
    ang = math.sin((lt - 3.4) * 14) * 0.45 * math.exp(-(lt - 3.4) * 1.5) if lt > 3.4 else 0
    if lt > 1.2:
        d.ellipse([bxx - 70, cy - 70, bxx + 70, cy + 70], fill=(255, 255, 255, 30)); bell(L, bxx, cy, 52, ang, int(255 * min(1, (lt - 1.2) / 0.4)))
    if 2.2 < lt < 3.6:  # cursor
        k = ease((lt - 2.2) / 0.8); px = cx + 420 * (1 - k); py = cy + 260 * (1 - k)
        d.polygon([(px, py), (px, py + 56), (px + 14, py + 43), (px + 25, py + 66), (px + 35, py + 61), (px + 24, py + 39), (px + 42, py + 39)], fill=(255, 255, 255, 255), outline=(0, 0, 0, 255))
    for k, (lab, kind) in enumerate([(s['like'], 'like'), (s['share'], 'share')]):
        ee = ease((lt - 1.6 - k * 0.4) / 0.5)
        if ee <= 0: continue
        x = W / 2 + (-260 + k * 520) * (1 if not RTL else -1); y = 780
        card(d, [x - 220, y - 60, x + 220, y + 60], fill=(255, 255, 255, int(30 * ee)), r=60)
        ix = x - 140 * (1 if not RTL else -1)
        if kind == 'like': heart(d, ix, y - 4, 60, int(255 * ee), (244, 80, 110))
        else:
            d.polygon([(ix - 26, y + 22), (ix - 26, y - 4), (ix + 6, y - 4), (ix + 6, y - 24), (ix + 34, y + 2), (ix + 6, y + 28), (ix + 6, y + 10), (ix - 12, y + 10), (ix - 12, y + 22)], fill=ACC + (int(255 * ee),))
        text(d, (x + 40 * (1 if not RTL else -1), y), lab, F(46, 'Black'), WHITE + (int(255 * ee),))

PAINT = dict(title=p_title, chapter=p_chapter, counter=p_counter, compare=p_compare, shot=p_shot, curve=p_curve, list=p_list, statement=p_statement, scale=p_scale, cta=p_cta)
for s in SC:
    for it in s.get('items', []):
        if isinstance(it, dict): it['t_'] = it['text']

# ------------------------------------------------------------------ frame
def chrome(d, tt):
    # top progress bar + brand + current chapter
    d.rectangle([0, 0, W * tt / TOTAL, 6], fill=ACC + (255,))
    bx = mx(70); ta = 'rm' if RTL else 'lm'
    d.rounded_rectangle([bx - 14 if not RTL else bx - 14, 52, bx + 14, 80], 6, fill=ACC + (255,))
    text(d, (bx + (-34 if RTL else 34), 66), 'calcrely', NF(34), WHITE + (235,), anchor=ta, num=True)
    cur = None
    for (t0, lab) in CHAP:
        if tt >= t0: cur = lab
    if cur:
        f = F(30, 'Semi'); wdt = tw(d, cur, f) + 50; x = W - 70 if not RTL else 70
        box = [x - wdt, 46, x, 88] if not RTL else [x, 46, x + wdt, 88]
        d.rounded_rectangle(box, 21, fill=(255, 255, 255, 26)); text(d, ((box[0] + box[2]) / 2, 67), cur, f, WHITE + (230,))

def captions(L, d, tt):
    for (p, a, b) in CAP:
        if a <= tt < b: break
    else: return
    f = F(48, 'Semi'); sp = tw(d, ' ', f) if not RTL else 14
    ws = [(w_, tw(d, w_, f)) for w_, _ in p]
    tot = sum(x for _, x in ws) + sp * (len(ws) - 1)
    if tot > 1600: f = F(40, 'Semi'); ws = [(w_, tw(d, w_, f)) for w_, _ in p]; tot = sum(x for _, x in ws) + sp * (len(ws) - 1)
    y = 980; d.rounded_rectangle([W / 2 - tot / 2 - 36, y - 46, W / 2 + tot / 2 + 36, y + 46], 24, fill=(0, 0, 0, 150))
    x = W / 2 + tot / 2 if RTL else W / 2 - tot / 2
    for (w_, wd), (_, t0) in zip(ws, p):
        on = tt >= t0
        cx = x - wd / 2 if RTL else x + wd / 2
        text(d, (cx, y), w_, f, (ACC if on and tt < t0 + 0.6 else WHITE if on else (215, 220, 230)) + (255,))
        x = x - wd - sp if RTL else x + wd + sp

def frame(fi):
    tt = fi / FPS
    ox = int(120 + 110 * math.sin(tt * 0.05)); oy = int(80 + 70 * math.cos(tt * 0.04))
    base = BG.crop((ox, oy, ox + W, oy + H))
    base = Image.composite(base, DARK, VIG).convert('RGBA')
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for s in SC:
        if s['t'] <= tt < s['t1'] + 0.3:
            lt = tt - s['t']
            fade = 1.0 if tt < s['t1'] else 1 - (tt - s['t1']) / 0.3
            if fade < 1:
                L2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d2 = ImageDraw.Draw(L2); PAINT[s['type']](L2, d2, s, lt)
                a = np.asarray(L2).copy(); a[..., 3] = (a[..., 3] * fade).astype(np.uint8); L.alpha_composite(Image.fromarray(a))
            else:
                PAINT[s['type']](L, d, s, lt)
    chrome(d, tt); captions(L, d, tt)
    base.alpha_composite(L)
    return base.convert('RGB')

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == 'still':
        for x in sys.argv[3:]:
            frame(int(float(x) * FPS)).save(os.path.join(D, f'still_{LANG}_{x}.jpg'), quality=85)
        print('scenes', [(s['type'], round(s['t'], 1)) for s in SC]); sys.exit()
    wav = os.path.join(D, f'mix_{LANG}.f32')
    if len(sys.argv) > 2 and sys.argv[2] == 'audio':
        n = int(TOTAL * SR) + SR; mix = np.zeros(n, np.float32)
        for t0, a in audio: i = int(t0 * SR); mix[i:i + len(a)] += a
        del audio
        kk = int(0.4 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(mix) > 0.02, dtype=np.int32)])
        cs = np.pad(cs, (kk, kk), mode='edge')
        duck = ((cs[kk + kk // 2:kk + kk // 2 + n] - cs[kk - kk // 2:kk - kk // 2 + n]) / kk).astype(np.float32); del cs
        np.clip(duck * 3, 0, 1, out=duck); duck *= -0.38; duck += 0.55; duck *= 0.55
        mus = music.make(spec.get('MUSIC', 'calm'), TOTAL + 1, SR)[:n].astype(np.float32)
        mus = np.pad(mus, (0, max(0, n - len(mus))))[:n]
        mix *= 0.95; mus *= duck; mix += mus; del mus, duck
        k = int(2.5 * SR); mix[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
        np.clip(mix, -1, 1, out=mix); mix.tofile(wav)
        print('AUDIO_OK', flush=True); sys.exit()
    if not os.path.exists(wav):
        subprocess.check_call([sys.executable, os.path.join(HERE, 'engine.py'), sys.argv[1], 'audio'])
    del audio; import gc; gc.collect()
    out = os.environ.get('PRO_OUT') or spec['OUT']
    p = subprocess.Popen([FF, '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-threads', '2', '-x264-params', 'rc-lookahead=10', '-pix_fmt', 'yuv420p',
                          '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for fi in range(NF_):
        p.stdin.write(frame(fi).tobytes())
        if fi % 900 == 0: print(f'{LANG} frame {fi}/{NF_}', flush=True)
    p.stdin.close(); p.wait()
    chapters = [(round(t0), lab) for t0, lab in CHAP if t0 > 5]
    json.dump({'total': TOTAL, 'chapters': chapters}, open(out + '.json', 'w'), ensure_ascii=False)
    print('DONE', out, round(TOTAL, 1), 's')
