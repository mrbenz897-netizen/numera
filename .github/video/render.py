"""Render a vertical TikTok video (1080x1920) from a spec, its captured states and a voiceover.

Usage: python3 render.py specs/<slug>.json [audio.mp3]
Without audio a silent preview is rendered with estimated timing.
Segment timing comes from the pauses in the voiceover (ffmpeg silencedetect), so each
caption and each highlight starts when its sentence starts.
"""
import json, os, re, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1920, 30
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FONT_R = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
NAVY, NAVY2, GOLD, WHITE, RED = (10, 31, 60), (18, 50, 88), (212, 175, 55), (255, 255, 255), (239, 68, 68)
CARD_X, CARD_Y, VIEW_H, CARD_W = 60, 500, 840, 900          # card window on the canvas
CAP_Y = 1372                                   # caption block top
DSF = 3


def font(size, bold=True):
    return ImageFont.truetype(FONT if bold else FONT_R, size)


def audio_duration(path):
    out = subprocess.run([FF, '-i', path], capture_output=True, text=True).stderr
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', out)
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])


def pauses(path):
    out = subprocess.run([FF, '-i', path, '-af', 'silencedetect=noise=-35dB:d=0.22', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    return [((a + b) / 2) for a, b in zip(st, en)]


def segment_times(texts, total, pause_list):
    """Boundaries between segments: pick the voice pause closest to the proportional estimate."""
    w = [len(t) for t in texts]
    est, acc = [], 0
    for x in w[:-1]:
        acc += x
        est.append(total * acc / sum(w))
    bounds, used, last = [], set(), 0
    for e in est:
        cands = [p for p in pause_list if p > last + 0.6 and p not in used]
        if cands:
            best = min(cands, key=lambda p: abs(p - e))
            if abs(best - e) > 2.5:
                best = e
        else:
            best = e
        used.add(best)
        bounds.append(best)
        last = best
    starts = [0.0] + bounds
    ends = bounds + [total]
    return list(zip(starts, ends))


def norm_tokens(text):
    import unicodedata
    out = []
    for w in text.replace('%', ' prozent ').replace('-', ' ').split():
        t = ''.join(ch for ch in w.lower() if ch.isalnum())
        if t:
            out.append(t)
    return out


def word_aligned_times(texts, words, total):
    """Segment boundaries from whisper word timestamps (difflib match of spec words to heard words)."""
    import difflib
    seg_tok = [norm_tokens(t) for t in texts]
    spec = [w for st in seg_tok for w in st]
    heard, htime = [], []
    for w in words:
        for t in norm_tokens(w['w']):
            heard.append(t)
            htime.append((w['s'], w['e']))
    sm = difflib.SequenceMatcher(None, spec, heard, autojunk=False)
    pairs = []
    for a, b, n in sm.get_matching_blocks():
        pairs += [(a + i, b + i) for i in range(n)]
    bounds, k = [], 0
    for st in seg_tok[:-1]:
        k += len(st)
        nxt = [(a, b) for a, b in pairs if a >= k]
        prv = [(a, b) for a, b in pairs if a < k]
        if not nxt or not prv:
            bounds.append(None)
            continue
        a, b = nxt[0]
        j = max(0, b - (a - k))
        pa, pb = prv[-1]
        jp = min(len(htime) - 1, pb + (k - 1 - pa))
        start_next = htime[min(j, len(htime) - 1)][0]
        end_prev = htime[jp][1]
        bounds.append((end_prev + start_next) / 2 if start_next >= end_prev else start_next)
    starts = [0.0] + bounds
    ends = bounds + [total]
    return list(zip(starts, ends)), len(pairs) / max(1, len(spec))


def wrap(draw, text, fnt, maxw):
    words, lines, cur = text.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if draw.textlength(t, font=fnt) <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def caption_chunks(text, maxw=880, fnt=None):
    """Split a sentence group into 2-line caption chunks."""
    d = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    lines = wrap(d, text, fnt, maxw)
    return [' '.join(lines[i:i + 2]) for i in range(0, len(lines), 2)]


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def background():
    bg = Image.new('RGB', (W, H), NAVY)
    top, bot = NAVY, NAVY2
    px = bg.load()
    for y in range(H):
        k = y / H
        c = tuple(int(top[i] * (1 - k) + bot[i] * k) for i in range(3))
        for x in range(W):
            px[x, y] = c
    d = ImageDraw.Draw(bg, 'RGBA')
    d.ellipse([-300, -260, 520, 520], fill=(37, 99, 235, 40))
    d.ellipse([700, 1500, 1500, 2300], fill=(212, 175, 55, 26))
    return bg


def draw_text_center(d, xc, y, text, fnt, fill, stroke=0, sfill=(0, 0, 0)):
    w = d.textlength(text, font=fnt)
    d.text((xc - w / 2, y), text, font=fnt, fill=fill, stroke_width=stroke, stroke_fill=sfill)


def header(bg, title):
    d = ImageDraw.Draw(bg, 'RGBA')
    f_brand = font(40)
    tw = d.textlength('calcrely.com', font=f_brand)
    d.rounded_rectangle([W / 2 - 60 - tw / 2 - 18, 168, W / 2 - 60 + tw / 2 + 18, 226], radius=29, fill=(212, 175, 55, 255))
    draw_text_center(d, W / 2 - 60, 170, 'calcrely.com', f_brand, NAVY)
    for size in (72, 66, 60, 54, 50):
        f_t = font(size)
        lines = [l for line in title.split('\n') for l in wrap(d, line, f_t, 900)]
        if len(lines) <= 2:
            break
    y = 250 if len(lines) == 2 else 290
    for l in lines[:2]:
        draw_text_center(d, W / 2 - 30, y, l, f_t, WHITE)
        y += int(size * 1.25)
    return bg


def end_card(bg, spec, t):
    im = bg.copy()
    d = ImageDraw.Draw(im, 'RGBA')
    a = ease(t / 0.4)
    y0 = 560 + int((1 - a) * 60)
    L = spec.get('end_lines') or ['Kostenlos testen:', 'Suche: ' + spec['tool'], 'Ohne Anmeldung · Auf Deutsch', 'Folge für mehr Rechner-Tricks']
    draw_text_center(d, W / 2 - 30, y0, L[0], font(64), WHITE)
    f_big = font(118)
    tw = d.textlength('calcrely.com', font=f_big)
    d.rounded_rectangle([W / 2 - 30 - tw / 2 - 40, y0 + 120, W / 2 - 30 + tw / 2 + 40, y0 + 300], radius=40, fill=GOLD)
    draw_text_center(d, W / 2 - 30, y0 + 132, 'calcrely.com', f_big, NAVY)
    draw_text_center(d, W / 2 - 30, y0 + 360, L[1], font(56), WHITE)
    draw_text_center(d, W / 2 - 30, y0 + 450, L[2], font(46, False), (200, 214, 235))
    draw_text_center(d, W / 2 - 30, y0 + 610, L[3], font(54), GOLD)
    return im


def main(spec_path, audio=None):
    spec = json.load(open(spec_path, encoding='utf-8'))
    slug = spec['slug']
    root = os.path.dirname(os.path.dirname(os.path.abspath(spec_path)))
    bdir = os.path.join(root, 'build', slug)
    cap = json.load(open(os.path.join(bdir, 'capture.json'), encoding='utf-8'))
    segs = spec['segments']
    texts = [s['text'] for s in segs]
    if audio:
        total = audio_duration(audio) + 0.35
        wj = audio.rsplit('.', 1)[0] + '.words.json'
        tj = audio.rsplit('.', 1)[0] + '.times.json'   # exact segment times (auto guard: one TTS clip per segment)
        if os.path.exists(tj):
            times = [tuple(x) for x in json.load(open(tj))]
        elif os.path.exists(wj):
            times, cover = word_aligned_times(texts, json.load(open(wj, encoding='utf-8')), total - 0.35)
            print('word alignment coverage', round(cover, 2), [round(b, 2) for a, b in times])
            if cover < 0.7 or any(a is None or b is None for a, b in times):
                raise SystemExit('alignment too weak, check the voiceover text')
        else:
            times = segment_times(texts, total - 0.35, pauses(audio))
        times[-1] = (times[-1][0], total)
    else:
        rate = 14.5
        total, times = 0, []
        for t in texts:
            d = len(t) / rate + 0.3
            times.append((total, total + d))
            total += d
    # end card stays at least 3 s
    if segs[-1].get('end') and times[-1][1] - times[-1][0] < 3:
        times[-1] = (times[-1][0], times[-1][0] + 3)
        total = times[-1][1]
    base = header(background(), spec['title'])
    imgs = {}

    def load(p):
        if p not in imgs:
            im = Image.open(p).convert('RGB')
            imgs[p] = im.resize((CARD_W, round(im.height * CARD_W / im.width)), Image.LANCZOS)
        return imgs[p]

    SC = DSF * CARD_W / Image.open(cap['segments'][0]['shot']).width   # css px -> canvas px

    f_cap = font(58)
    chunks = []
    for (a, b), t in zip(times, texts):
        cs = caption_chunks(t, 860, f_cap)
        L = sum(len(c) for c in cs)
        acc = a
        for c in cs:
            dur = (b - a) * len(c) / L
            chunks.append((acc, acc + dur, c))
            acc += dur

    def focus_center(i):
        s = cap['segments'][i]
        ids = segs[i].get('focus', [])
        boxes = [s['boxes'][k] for k in ids if k in s['boxes']]
        ch = s['boxes']['__card'][3] * SC
        if not boxes:
            return VIEW_H / 2, ch
        y1 = min(b[1] for b in boxes) * SC
        y2 = max(b[1] + b[3] for b in boxes) * SC
        return (y1 + y2) / 2, ch

    # self-check: every highlighted box must fit in the visible card window (else it lands on the title)
    for i, sg in enumerate(segs):
        bx = [cap['segments'][i]['boxes'][k] for k in sg.get('focus', []) if k in cap['segments'][i]['boxes']]
        if len(bx) != len(sg.get('focus', [])):
            raise SystemExit(f'scene {i}: focus field missing on page')
        if bx and (max(b[1] + b[3] for b in bx) - min(b[1] for b in bx)) * SC > VIEW_H - 40:
            raise SystemExit(f'scene {i}: highlighted fields too far apart for one view')
    out = os.path.join(root, 'videos')  # 'out' folders are not saved in the workspace
    os.makedirs(out, exist_ok=True)
    silent = os.path.join(bdir, 'video_noaudio.mp4')
    proc = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                             '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
                             '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', silent],
                            stdin=subprocess.PIPE)
    nframes = int(math.ceil(total * FPS))
    prev_cy = None
    cy_from = {}
    for f in range(nframes):
        t = f / FPS
        i = max(k for k, (a, b) in enumerate(times) if a <= t or k == 0)
        a, b = times[i]
        seg = segs[i]
        if seg.get('end'):
            frame = end_card(base, spec, t - a)
        else:
            frame = base.copy()
            s = cap['segments'][i]
            shot = s['shot']
            ty = s['typing']
            if ty:
                tw_end = min(1.3, (b - a) * 0.45)
                if t - a < tw_end:
                    shot = ty[min(len(ty) - 1, int((t - a) / tw_end * (len(ty) + 1)))] if int((t - a) / tw_end * (len(ty) + 1)) < len(ty) else s['shot']
            img = load(shot)
            cy, ch = focus_center(i)
            if i not in cy_from:
                cy_from[i] = prev_cy if prev_cy is not None else cy
            k = ease((t - a) / 0.55)
            cyv = cy_from[i] + (cy - cy_from[i]) * k
            top = int(max(0, min(ch - VIEW_H, cyv - VIEW_H / 2)))
            if f + 1 < nframes and (f + 1) / FPS >= b:
                prev_cy = cyv
            crop = img.crop((0, top, img.width, min(img.height, top + VIEW_H)))
            # shadow + rounded card window
            mask = Image.new('L', crop.size, 0)
            ImageDraw.Draw(mask).rounded_rectangle([0, 0, crop.width - 1, crop.height - 1], radius=34, fill=255)
            sh = Image.new('RGBA', (crop.width + 60, crop.height + 60), (0, 0, 0, 0))
            ImageDraw.Draw(sh).rounded_rectangle([30, 36, crop.width + 30, crop.height + 36], radius=34, fill=(0, 0, 0, 110))
            sh = sh.filter(ImageFilter.GaussianBlur(14))
            frame.paste(sh, (CARD_X - 30, CARD_Y - 30), sh)
            frame.paste(crop, (CARD_X, CARD_Y), mask)
            d = ImageDraw.Draw(frame, 'RGBA')
            pulse = 0.5 + 0.5 * math.sin((t - a) * 2 * math.pi * 1.3)
            for fid in seg.get('focus', []):
                bx = s['boxes'].get(fid)
                if not bx:
                    continue
                x1, y1, bw, bh = [v * SC for v in bx]
                pad = 14
                r = [CARD_X + x1 - pad, CARD_Y + y1 - top - pad, CARD_X + x1 + bw + pad, CARD_Y + y1 - top + bh + pad]
                if r[3] < CARD_Y or r[1] > CARD_Y + VIEW_H:
                    continue
                appear = ease((t - a) / 0.35)
                d.rounded_rectangle(r, radius=26, outline=(239, 68, 68, int(255 * appear)), width=int(7 + 4 * pulse))
        # caption
        d = ImageDraw.Draw(frame, 'RGBA')
        cur = [c for c in chunks if c[0] <= t < c[1]]
        if cur and not seg.get('end'):
            lines = wrap(d, cur[0][2], f_cap, 860)
            y = CAP_Y
            for l in lines[:2]:
                tw = d.textlength(l, font=f_cap)
                d.rounded_rectangle([W / 2 - 40 - tw / 2 - 22, y - 8, W / 2 - 40 + tw / 2 + 22, y + 74], radius=16, fill=(0, 0, 0, 150))
                draw_text_center(d, W / 2 - 40, y, l, f_cap, WHITE)
                y += 88
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    proc.wait()
    final = os.path.join(out, slug + ('.mp4' if audio else '-preview.mp4'))
    if audio:
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', silent, '-i', audio, '-c:v', 'copy', '-c:a', 'aac',
                        '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', final], check=True)
    else:
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', silent, '-c', 'copy', '-movflags', '+faststart', final], check=True)
    json.dump({'times': times, 'total': total}, open(os.path.join(bdir, 'timing.json'), 'w'), indent=1)
    print(final, round(total, 2), 's')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
