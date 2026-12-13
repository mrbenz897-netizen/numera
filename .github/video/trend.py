"""Trend-style Shorts renderer (no plain screen recording).

Fast cuts, a big shock hook in the first second, numbers that count up, A-vs-B cards,
the REAL calculator as proof, word-by-word karaoke captions, a beat + whoosh/pop sounds,
progress bar, and an end card with Like / Share / Follow + a comment question.
Works for en / de / ar (Arabic shaped with raqm, right-to-left).

render(beats, clips, lang, cap, out_mp4, music_style)
  beats : [{'say': str, 'show': {...}}]   show kinds: hook, num, vs, proof, end
  clips : [{'wav': np.float32 mono 44.1k, 'words': [(start, end, text)]}]  one per beat
  cap   : capture.json dict (screenshots + boxes) for the proof scene
"""
import math, os, re, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, SR = 1080, 1920, 30, 44100
GAP = 0.22
FB = os.path.join(HERE, 'fonts', 'Tajawal-ExtraBold.ttf')
FM = os.path.join(HERE, 'fonts', 'Tajawal-Bold.ttf')
YEL, WHITE, GREEN, RED, INK = (255, 214, 0), (255, 255, 255), (60, 230, 120), (255, 75, 75), (12, 18, 40)
PALETTES = [((20, 24, 70), (110, 30, 160)), ((10, 60, 90), (20, 140, 140)), ((80, 15, 40), (190, 50, 70)),
            ((15, 35, 90), (40, 110, 220)), ((40, 20, 80), (230, 90, 40))]
_fc = {}


def font(size, bold=True):
    k = (size, bold)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FB if bold else FM, size, layout_engine=ImageFont.Layout.RAQM)
    return _fc[k]


def is_ar(s):
    return bool(re.search(r'[\u0600-\u06ff]', s))


def tw(d, s, f):
    return d.textlength(s, font=f, direction='rtl' if is_ar(s) else 'ltr', language='ar' if is_ar(s) else None)


def text_c(d, xc, y, s, f, fill, stroke=6, sfill=(0, 0, 0)):
    w = tw(d, s, f)
    d.text((xc - w / 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill,
           direction='rtl' if is_ar(s) else 'ltr', language='ar' if is_ar(s) else None)


def fit(d, s, size, maxw, bold=True):
    while size > 30 and tw(d, s, font(size, bold)) > maxw:
        size -= 4
    return font(size, bold)


def wrap(d, s, f, maxw):
    out, cur = [], ''
    for w in s.split():
        t = (cur + ' ' + w).strip()
        if tw(d, t, f) <= maxw or not cur:
            cur = t
        else:
            out.append(cur); cur = w
    return out + ([cur] if cur else [])


def gradient(c1, c2):
    y = np.linspace(0, 1, H)[:, None, None]
    x = np.linspace(0, 1, W)[None, :, None]
    t = np.clip(0.75 * y + 0.25 * x, 0, 1)
    a = np.array(c1)[None, None, :] * (1 - t) + np.array(c2)[None, None, :] * t
    img = Image.fromarray(a.astype(np.uint8), 'RGB')
    d = ImageDraw.Draw(img, 'RGBA')
    for k in range(-H, W + H, 140):          # soft diagonal stripes
        d.polygon([(k, 0), (k + 60, 0), (k + 60 - H, H), (k - H, H)], fill=(255, 255, 255, 10))
    d.ellipse([W - 420, -260, W + 260, 420], fill=(255, 255, 255, 18))
    d.ellipse([-300, H - 520, 380, H + 160], fill=(255, 255, 255, 14))
    return img


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def count_text(s, k, lang):
    """Show the first number in s at fraction k of its value (count-up), keeping its format."""
    m = re.search(r'\d[\d.,]*\d|\d', s)
    if not m or k >= 1:
        return s
    raw = m.group(0)
    dec_sep = ',' if lang == 'de' else '.'
    th_sep = '.' if lang == 'de' else ','
    body = raw.replace(th_sep, '')
    dec = len(body.split(dec_sep)[1]) if dec_sep in body else 0
    try:
        v = float(body.replace(dec_sep, '.'))
    except ValueError:
        return s
    x = v * k
    t = f'{x:,.{dec}f}'
    if lang == 'de':
        t = t.replace(',', 'X').replace('.', ',').replace('X', '.')
    if th_sep not in raw:
        t = t.replace(th_sep, '')
    return s[:m.start()] + t + s[m.end():]


def card(d, box, fill, outline=None, width=0, r=38):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def scene_layer(show, t, dur, lang, cap, shots):
    """Content for one beat at local time t -> RGBA 1080x1100 layer."""
    L = Image.new('RGBA', (W, 1100), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    kind = show['kind']
    if kind == 'hook':
        lines = show['lines']
        y = 550 - len(lines) * 85
        for i, s in enumerate(lines):
            f = fit(d, s, 128 if i == 0 else 112, 980)
            k = ease_out((t - 0.12 * i) / 0.25)
            if k <= 0:
                continue
            text_c(d, W / 2, y + i * 175 + (1 - k) * 60, s, f, YEL if i == len(lines) - 1 else WHITE, stroke=9)
    elif kind == 'num':
        f = fit(d, show['label'], 70, 960)
        for i, s in enumerate(wrap(d, show['label'], f, 960)):
            text_c(d, W / 2, 230 + i * 92, s, f, WHITE, stroke=5)
        k = ease_out(t / 0.7)
        val = count_text(show['value'], k, lang)
        fv = fit(d, show['value'], 190, 1000)
        card(d, (40, 470, W - 40, 760), (0, 0, 0, 110), outline=YEL + (255,), width=8)
        text_c(d, W / 2, 520, val, fv, {'green': GREEN, 'red': RED}.get(show.get('color'), YEL), stroke=8)
        if show.get('sub'):
            fs = fit(d, show['sub'], 56, 960, bold=False)
            for i, s in enumerate(wrap(d, show['sub'], fs, 960)):
                text_c(d, W / 2, 810 + i * 70, s, fs, WHITE, stroke=4)
    elif kind == 'vs':
        rows = [show['a'], show['b']]
        for i, (lab, val) in enumerate(rows):
            t0 = 0 if i == 0 else dur * 0.42
            k = ease_out((t - t0) / 0.3)
            if k <= 0:
                continue
            y = 120 + i * 470 + (1 - k) * 80
            good = show.get('good') == 'ab'[i]
            bad = show.get('good') and not good
            col = GREEN if good else (RED if bad and i == 1 else WHITE)
            card(d, (50, y, W - 50, y + 400), (0, 0, 0, 120), outline=(col if i == 1 or good else (255, 255, 255)) + (255,), width=8)
            fl = fit(d, lab, 66, 940)
            text_c(d, W / 2, y + 40, lab, fl, WHITE, stroke=4)
            fv = fit(d, val, 150, 960)
            text_c(d, W / 2, y + 170, count_text(val, ease_out((t - t0) / 0.6), lang), fv, col if i == 1 or good else YEL, stroke=7)
        if t > dur * 0.42:
            fvs = font(80)
            text_c(d, W / 2, 492, 'VS' if lang != 'ar' else 'ضد', fvs, YEL, stroke=8)
    elif kind == 'proof':
        seg = cap['segments'][show['shot']]
        img = shots.get(seg['shot'])
        if img is None:
            img = Image.open(seg['shot']).convert('RGB')
            sc = 900 / img.width
            img = img.resize((900, round(img.height * sc)), Image.LANCZOS)
            shots[seg['shot']] = img
        css = img.width / seg['boxes']['__card'][2]
        bx = seg['boxes'][show['focus']]
        fy = (bx[1] + bx[3] / 2) * css
        vh = 820
        top = int(max(0, min(img.height - vh, fy - vh / 2)))
        crop = img.crop((0, top, 900, min(img.height, top + vh)))
        k = ease_out(t / 0.35)
        y0 = 210 + int((1 - k) * 500)
        m = Image.new('L', crop.size, 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, crop.width - 1, crop.height - 1], radius=36, fill=255)
        L.paste(crop, (90, y0), m)
        r = [90 + bx[0] * css - 10, y0 + bx[1] * css - top - 10, 90 + (bx[0] + bx[2]) * css + 10, y0 + (bx[1] + bx[3]) * css - top + 10]
        if t > 0.35:
            pulse = 0.5 + 0.5 * math.sin((t - 0.35) * 9)
            d.rounded_rectangle(r, radius=22, outline=RED + (255,), width=int(8 + 5 * pulse))
        lab = show['label']
        fl = fit(d, lab, 64, 900)
        lw = tw(d, lab, fl)
        card(d, (W / 2 - lw / 2 - 40, 60, W / 2 + lw / 2 + 40, 170), GREEN + (255,), r=55)
        text_c(d, W / 2, 78, lab, fl, INK, stroke=0)
    elif kind == 'end':
        fq = font(78)
        lines = wrap(d, show['question'], fq, 960)
        for i, s in enumerate(lines):
            text_c(d, W / 2, 40 + i * 98, s, fq, YEL, stroke=7)
        y = 120 + len(lines) * 98
        icons = show['icons']             # [(label, kind)]
        for i, (lab, ik) in enumerate(icons):
            k = ease_out((t - 0.25 - 0.25 * i) / 0.3)
            if k <= 0:
                continue
            cx = W / 2 + (i - 1) * 320
            cy = y + 150
            rr = 95 * (0.6 + 0.4 * k) * (1 + 0.08 * math.sin(t * 7 + i))
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(RED if ik == 'like' else (40, 140, 255) if ik == 'share' else GREEN) + (255,))
            if ik == 'like':
                s = rr * 0.42
                d.ellipse([cx - s * 1.05, cy - s * 0.85, cx + s * 0.05, cy + s * 0.2], fill=WHITE)
                d.ellipse([cx - s * 0.05, cy - s * 0.85, cx + s * 1.05, cy + s * 0.2], fill=WHITE)
                d.polygon([(cx - s * 1.0, cy - s * 0.2), (cx + s * 1.0, cy - s * 0.2), (cx, cy + s * 1.05)], fill=WHITE)
            elif ik == 'share':
                s = rr * 0.45
                d.polygon([(cx + s, cy - s * 0.1), (cx + s * 0.05, cy - s * 0.95), (cx + s * 0.05, cy + s * 0.75)], fill=WHITE)
                d.line([(cx + s * 0.1, cy - s * 0.1), (cx - s * 0.6, cy + s * 0.15), (cx - s * 0.85, cy + s * 0.9)], fill=WHITE, width=int(s * 0.42), joint='curve')
            else:
                s = rr * 0.45
                d.rectangle([cx - s, cy - s * 0.17, cx + s, cy + s * 0.17], fill=WHITE)
                d.rectangle([cx - s * 0.17, cy - s, cx + s * 0.17, cy + s], fill=WHITE)
            text_c(d, cx, cy + 115, lab, font(52), WHITE, stroke=5)
        y += 400
        k = ease_out((t - 0.9) / 0.3)
        if k > 0:
            fs = font(96)
            s = 'calcrely.com'
            w = tw(d, s, fs)
            card(d, (W / 2 - w / 2 - 50, y, W / 2 + w / 2 + 50, y + 150), YEL + (255,), r=50)
            text_c(d, W / 2, y + 22, s, fs, INK, stroke=0)
            text_c(d, W / 2, y + 185, show['search'], fit(d, show['search'], 58, 980), WHITE, stroke=5)
    return L


def captions(d, words, t):
    """Karaoke: chunk of up to 4 words around now; spoken word yellow + bigger."""
    if not words:
        return
    idx = max([i for i, w in enumerate(words) if w[0] <= t] or [0])
    if t > words[-1][1] + 0.4:
        return
    c0 = (idx // 4) * 4
    chunk = words[c0:c0 + 4]
    f = font(74)
    fb = font(84)
    rtl = any(is_ar(w[2]) for w in chunk)
    items = [(w[2], fb if c0 + i == idx else f, YEL if c0 + i == idx else WHITE) for i, w in enumerate(chunk)]
    sp = 22
    widths = [tw(d, s, ff) for s, ff, _ in items]
    total = sum(widths) + sp * (len(items) - 1)
    if total > 1000:                     # two lines
        half = (len(items) + 1) // 2
        rows = [list(zip(items[:half], widths[:half])), list(zip(items[half:], widths[half:]))]
    else:
        rows = [list(zip(items, widths))]
    y = 1500 if len(rows) == 1 else 1450
    for row in rows:
        tot = sum(w for _, w in row) + sp * (len(row) - 1)
        x = W / 2 + tot / 2 if rtl else W / 2 - tot / 2
        for (s, ff, col), w in row:
            xx = x - w if rtl else x
            d.text((xx, y + (0 if ff is fb else 8)), s, font=ff, fill=col, stroke_width=8, stroke_fill=(0, 0, 0),
                   direction='rtl' if is_ar(s) else 'ltr', language='ar' if is_ar(s) else None)
            x = x - w - sp if rtl else x + w + sp
        y += 110


def sfx(kind):
    n = int((0.35 if kind == 'whoosh' else 0.12) * SR)
    t = np.arange(n) / SR
    if kind == 'whoosh':
        rng = np.random.default_rng(1)
        x = rng.normal(0, 1, n).astype(np.float32)
        x = np.convolve(x, np.ones(9) / 9, 'same')
        env = np.sin(np.pi * t / t[-1]) ** 2
        return (x * env * 0.5).astype(np.float32)
    f = 880 * np.exp(-t * 6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.6).astype(np.float32)


def render(beats, clips, lang, cap, out_mp4, music_style='upbeat', ffmpeg='ffmpeg', seed=0):
    import music
    starts, t = [], 0.25
    for c in clips:
        starts.append(t)
        t += len(c['wav']) / SR + GAP
    total = t + 0.8                                   # small tail on the end card
    if beats[-1]['show']['kind'] == 'end':
        total = max(total, starts[-1] + 3.5)
    voice = np.zeros(int(total * SR) + SR, np.float32)
    words = []
    for s, c in zip(starts, clips):
        a = int(s * SR)
        voice[a:a + len(c['wav'])] += c['wav']
        words.append([(s + w0, s + w1, tx) for w0, w1, tx in c['words']])
    fx = np.zeros_like(voice)
    for i, s in enumerate(starts):
        e = sfx('whoosh' if i else 'pop')
        a = max(0, int((s - 0.12) * SR))
        fx[a:a + len(e)] += e[:len(fx) - a]
        if beats[i]['show']['kind'] in ('num', 'vs', 'proof'):
            p = sfx('pop')
            b = int((s + (0.65 if beats[i]['show']['kind'] == 'num' else 0.35)) * SR)
            fx[b:b + len(p)] += p[:max(0, len(fx) - b)] * 0.7
    bed = music.make(music_style, total)
    bed = np.pad(bed, (0, max(0, len(voice) - len(bed))))[:len(voice)]
    env = np.convolve((np.abs(voice) > 0.02).astype(np.float32), np.ones(SR // 5) / (SR // 5), 'same')
    mix = voice / max(1e-6, np.abs(voice).max()) * 0.92 + fx * 0.35 + bed * (0.16 - 0.08 * np.clip(env * 3, 0, 1))
    mix = np.clip(mix[:int((total + 0.5) * SR)], -1, 1)
    wav = out_mp4[:-4] + '.wav'
    subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav],
                   input=mix.astype(np.float32).tobytes(), check=True)

    bgs = [gradient(*PALETTES[(seed + i) % len(PALETTES)]) for i in range(len(beats))]
    chip = Image.new('RGBA', (W, 200), (0, 0, 0, 0))
    dc = ImageDraw.Draw(chip)
    fcs = font(46)
    wc = tw(dc, 'calcrely.com', fcs)
    card(dc, (W / 2 - wc / 2 - 30, 70, W / 2 + wc / 2 + 30, 140), YEL + (255,), r=35)
    text_c(dc, W / 2, 80, 'calcrely.com', fcs, INK, stroke=0)
    proc = subprocess.Popen([ffmpeg, '-y', '-loglevel', 'warning', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                             '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
                             '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', f'{total:.2f}', '-movflags', '+faststart', out_mp4],
                            stdin=subprocess.PIPE)
    shots = {}
    nfr = int(total * FPS)
    for fi in range(nfr):
        t = fi / FPS
        i = max([k for k, s in enumerate(starts) if s - 0.12 <= t] or [0])
        end_i = starts[i + 1] - 0.12 if i + 1 < len(starts) else total
        lt = t - starts[i]
        frame = bgs[i].copy()
        lay = scene_layer(beats[i]['show'], max(0.0, lt), end_i - starts[i], lang, cap, shots)
        k = ease_out((lt + 0.12) / 0.22)
        if k < 1:                                      # punch-in
            s = 1.12 - 0.12 * k
            lay = lay.resize((int(W * s), int(1100 * s)))
            frame.paste(lay, (int((W - lay.width) / 2), int(330 - (lay.height - 1100) / 2)), lay)
        else:
            frame.paste(lay, (0, 330), lay)
        frame.paste(chip, (0, 0), chip)
        d = ImageDraw.Draw(frame)
        d.rectangle([0, 0, W, 14], fill=(0, 0, 0))
        d.rectangle([0, 0, int(W * t / total), 14], fill=YEL)
        if beats[i]['show']['kind'] != 'end':
            captions(d, words[i], t)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    proc.wait()
    os.remove(wav)
    if proc.returncode:
        raise RuntimeError('ffmpeg failed')
    return total
