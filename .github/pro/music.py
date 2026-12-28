# موسيقى خلفية مولّدة بالكود (بدون حقوق): calm هادية / drama توتر / comedy خفيفة مرحة
import numpy as np
def _note(f, dur, sr, kind='pad'):
    t = np.arange(int(dur * sr)) / sr
    if kind == 'pad':
        w = sum(np.sin(2 * np.pi * f * h * t + h) / h ** 1.6 for h in (1, 2, 3)); env = np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.9)
    elif kind == 'pluck':
        w = sum(np.sin(2 * np.pi * f * h * t) / h ** 1.2 for h in (1, 2, 3, 4)); env = np.exp(-t * 7) * np.minimum(1, t / 0.005)
    elif kind == 'bell':
        w = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t); env = np.exp(-t * 2.2) * np.minimum(1, t / 0.01)
    else:  # sub
        w = np.sin(2 * np.pi * f * t); env = np.exp(-t * 9) * np.minimum(1, t / 0.004)
    return (w * env).astype(np.float32)
def _add(buf, x, at, sr, g):
    i = int(at * sr); buf[i:i + len(x)] += x[:max(0, len(buf) - i)] * g
F = lambda m: 440 * 2 ** ((m - 69) / 12)
def make(style, dur, sr=44100):
    buf = np.zeros(int((dur + 2) * sr), np.float32)
    if style == 'calm':      # Am F C G، بطيء، باد + جرس خفيف
        prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; bar = 3.2
        for k in range(int(dur / bar) + 1):
            for m in prog[k % 4]: _add(buf, _note(F(m), bar + 1, sr, 'pad'), k * bar, sr, 0.18)
            for j, m in enumerate([prog[k % 4][2] + 12, prog[k % 4][1] + 12]): _add(buf, _note(F(m), 2.5, sr, 'bell'), k * bar + j * 1.6, sr, 0.10)
    elif style == 'drama':   # درون منخفض + نبضة قلب
        prog = [[45, 52], [41, 48], [43, 50], [40, 47]]; bar = 4.0
        for k in range(int(dur / bar) + 1):
            for m in prog[k % 4]: _add(buf, _note(F(m), bar + 1, sr, 'pad'), k * bar, sr, 0.22)
            for b in (0, 0.28, 2.0, 2.28): _add(buf, _note(55, 0.35, sr, 'sub'), k * bar + b, sr, 0.5 if b in (0, 2.0) else 0.3)
    elif style == 'comedy':  # بزيكاتو مرح C F G C، 112 bpm
        beat = 60 / 112; prog = [48, 53, 55, 48]; pat = [0, 4, 7, 12, 7, 4, 0, 7]
        for k in range(int(dur / (beat * 8)) + 1):
            root = prog[k % 4]
            for j, iv in enumerate(pat): _add(buf, _note(F(root + 12 + iv), 0.4, sr, 'pluck'), (k * 8 + j) * beat, sr, 0.16)
            for j in (0, 4): _add(buf, _note(F(root - 12), 0.5, sr, 'pluck'), (k * 8 + j) * beat, sr, 0.22)
    elif style == 'upbeat':  # إيقاع خفيف عصري 100 bpm: كيك ناعم + كلاب + باص + بلَك
        beat = 60 / 100; prog = [57, 53, 48, 55]; rng = np.random.default_rng(3)
        for k in range(int(dur / (beat * 4)) + 1):
            root = prog[k % 4]
            for j in range(4):
                t0 = (k * 4 + j) * beat
                _add(buf, _note(60, 0.25, sr, 'sub'), t0, sr, 0.55)
                if j in (1, 3):
                    n = rng.normal(0, 1, int(0.12 * sr)).astype(np.float32) * np.exp(-np.arange(int(0.12 * sr)) / sr * 35)
                    _add(buf, n, t0, sr, 0.10)
                _add(buf, _note(F(root - 12), beat * 0.9, sr, 'pluck'), t0, sr, 0.20)
                for h, iv in enumerate((0, 7)): _add(buf, _note(F(root + 12 + iv + (4 if k % 2 else 3)), 0.3, sr, 'pluck'), t0 + beat / 2 + h * 0.01, sr, 0.08)
    buf = buf[:int(dur * sr)]; fade = int(1.5 * sr); buf[-fade:] *= np.linspace(1, 0, fade); buf[:int(.5 * sr)] *= np.linspace(0, 1, int(.5 * sr))
    return buf / max(1e-6, np.abs(buf).max())
