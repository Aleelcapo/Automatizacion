"""Sintetiza la música de fondo y los efectos de sonido de un video.

Uso: python3 herramientas/musica.py atun
Lee src/data/<id>.json y public/<id>/voz.wav; escribe public/<id>/musica.wav
(música con ducking bajo la voz + whoosh en cada escena + efectos en palabras clave).
Todo es sintetizado: sin licencias ni descargas.
"""
import sys, os, json, wave
import numpy as np

SR = 48000
SFX_GANANCIA = 0.35   # efectos suaves, por debajo de la voz (~-9 dB)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)


def read_wav(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def write_wav(path, a):
    a = np.clip(a, -1, 1)
    with wave.open(path, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype(np.int16).T.copy().tobytes() if a.ndim == 2 else
                      (np.repeat(a[:, None], 2, 1) * 32767).astype(np.int16).tobytes())


def t_(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cutoff):
    # filtro de un polo, cutoff puede ser array (barrido)
    a = np.exp(-2 * np.pi * np.asarray(cutoff) / SR) * np.ones(len(x))
    y = np.zeros_like(x); prev = 0.0
    for i in range(len(x)):
        prev = (1 - a[i]) * x[i] + a[i] * prev
        y[i] = prev
    return y


def mix(L, R, s, i, gl, gr=None):
    gr = gl if gr is None else gr
    n = len(L)
    if i >= n:
        return
    e = min(n, i + len(s))
    L[i:e] += gl * s[:e - i]; R[i:e] += gr * s[:e - i]


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def note(f, d, kind='saw'):
    t = t_(d)
    if kind == 'sine':
        return np.sin(2 * np.pi * f * t)
    if kind == 'tri':
        return 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
    return 2 * ((f * t) % 1) - 1


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- música ----------
def music(dur, bpm=100):
    beat = 60 / bpm
    n = int(dur * SR)
    L = np.zeros(n); R = np.zeros(n)
    # Am - F - C - G (cada acorde 1 compás de 4 tiempos)
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bass = [45, 41, 48, 43]
    bar = 4 * beat
    nb = int(dur / bar) + 1
    for b in range(nb):
        t0 = b * bar
        ch = prog[b % 4]
        i0 = int(t0 * SR)
        # pad: sierras desafinadas filtradas
        pad = sum(note(mtof(m) * d, bar) for m in ch for d in (0.996, 1.004)) / 6
        pad = lowpass(pad, 900) * np.minimum(1, t_(bar) / 0.4) * np.minimum(1, (bar - t_(bar)) / 0.3)
        mix(L, R, pad, i0, 0.10)
        # bajo
        for k in range(4):
            tb = t0 + k * beat
            s = note(mtof(bass[b % 4]), beat * 0.9, 'tri') * env(int(beat * 0.9 * SR), 0.01, 0.35)
            mix(L, R, s, int(tb * SR), 0.16)
        # arpegio en corcheas
        arp = ch + [ch[0] + 12, ch[1] + 12, ch[2], ch[1] + 12, ch[0] + 12]
        for k in range(8):
            tb = t0 + k * beat / 2
            m = arp[k % len(arp)] + 12
            s = (note(mtof(m), 0.3, 'tri') * 0.7 + note(mtof(m) * 2, 0.3, 'sine') * 0.3) * env(int(0.3 * SR), 0.003, 0.09)
            pan = 0.5 + 0.35 * np.sin(k)
            mix(L, R, s, int(tb * SR), 0.07 * (1 - pan), 0.07 * pan)
        # bombo suave y hi-hat
        for k in range(4):
            tb = t0 + k * beat
            kd = 0.25
            tk = t_(kd)
            kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 12)
            mix(L, R, kick, int(tb * SR), 0.22)
            hh = rng.standard_normal(int(0.05 * SR)); hh = (hh - lowpass(hh, 7000)) * env(len(hh), 0.001, 0.015)
            mix(L, R, hh, int((tb + beat / 2) * SR), 0.05)
    return np.stack([L, R])


# ---------- efectos ----------
def whoosh(d=0.45):
    x = rng.standard_normal(int(d * SR))
    t = t_(d)
    cut = 300 + 5000 * np.sin(np.pi * t / d) ** 2
    y = lowpass(x, cut) * np.sin(np.pi * t / d) ** 2
    return 0.35 * y / (np.abs(y).max() + 1e-9)


def coin():
    d = 0.7; t = t_(d)
    y = 0
    for f, a in ((1975, 1), (2637, 0.8), (3951, 0.4)):
        y = y + a * np.sin(2 * np.pi * f * t)
    y2 = np.sin(2 * np.pi * 2637 * t) * (t > 0.07)
    y = (y * np.exp(-t * 9) + 0.8 * y2 * np.exp(-np.maximum(0, t - 0.07) * 7)) / 3
    return 0.45 * y


def pop():
    d = 0.12; t = t_(d)
    y = np.sin(2 * np.pi * (300 + 900 * t / d) * t) * np.exp(-t * 40)
    return 0.4 * y


def thud():
    d = 0.5; t = t_(d)
    y = np.sin(2 * np.pi * (40 + 80 * np.exp(-t * 20)) * t) * np.exp(-t * 8)
    return 0.7 * y


def splash():
    d = 0.8; t = t_(d)
    x = rng.standard_normal(len(t))
    y = lowpass(x, 2500 * np.exp(-t * 2) + 400) * np.exp(-t * 5)
    return 0.6 * y / (np.abs(y).max() + 1e-9)


def thunder():
    d = 2.2; t = t_(d)
    x = rng.standard_normal(len(t))
    y = lowpass(x, 180 + 1500 * np.exp(-t * 6)) * (np.minimum(1, t / 0.02) * np.exp(-t * 1.6))
    return 0.9 * y / (np.abs(y).max() + 1e-9)


def drop():
    d = 0.7; t = t_(d)
    f = 600 * np.exp(-t * 3)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)
    return 0.35 * y


def reel():
    d = 1.4; t = t_(d)
    clicks = (np.sin(2 * np.pi * (18 + 10 * t) * t) > 0.95).astype(float)
    x = rng.standard_normal(len(t)) * clicks
    y = (x - lowpass(x, 3000)) * np.minimum(1, (d - t) / 0.3)
    return 0.4 * y / (np.abs(y).max() + 1e-9)


def gavel():
    d = 0.4; t = t_(d)
    y = (np.sin(2 * np.pi * 180 * t) + 0.6 * np.sin(2 * np.pi * 410 * t)) * np.exp(-t * 25)
    y += 0.4 * rng.standard_normal(len(t)) * np.exp(-t * 80)
    return 0.6 * y


def stamp():
    return 0.9 * thud() + np.concatenate([gavel(), np.zeros(len(thud()) - len(gavel()))]) * 0.5


def abismo():
    """Golpe grave de profundidad + burbujas: para presentar al megalodón."""
    d = 2.0; t = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 5)) / SR) * np.exp(-t * 1.8)
    boom = boom + 0.5 * np.sin(2 * np.pi * np.cumsum(57 + 90 * np.exp(-t * 5)) / SR) * np.exp(-t * 2.2)
    rum = lowpass(rng.standard_normal(len(t)), 220) * np.exp(-t * 2.5)
    rum = rum / (np.abs(rum).max() + 1e-9)
    burb = np.zeros(len(t))
    for k in range(14):
        t0 = 0.05 + rng.random() * 0.9
        dd = 0.05 + rng.random() * 0.05
        tt = t_(dd)
        f0 = 300 + rng.random() * 500
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.5 * tt / dd)) / SR) * np.sin(np.pi * tt / dd)
        i = int(t0 * SR)
        burb[i:i + len(b)] += b[:len(burb) - i] * (0.6 - t0 * 0.4)
    y = 0.9 * boom + 0.35 * rum + 0.18 * burb
    y *= np.minimum(1, t / 0.008)
    return 0.85 * y / (np.abs(y).max() + 1e-9)


def crack():
    """Quiebre de loza: golpe seco, crujido y pedacitos que caen."""
    d = 1.2; t = t_(d)
    golpe = np.sin(2 * np.pi * (70 + 120 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
    crujido = rng.standard_normal(len(t)) * np.exp(-t * 18)
    crujido = crujido - lowpass(crujido, 1500)
    trozos = np.zeros(len(t))
    for k in range(10):
        t0 = 0.08 + rng.random() * 0.8
        f = 1800 + rng.random() * 2500
        tt = t_(0.08)
        c = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 60)
        i = int(t0 * SR)
        trozos[i:i + len(c)] += c[:len(trozos) - i] * (0.5 - t0 * 0.3)
    y = 0.8 * golpe + 0.6 * crujido + 0.35 * trozos
    return 0.8 * y / (np.abs(y).max() + 1e-9)


def _armonicos(f, n_arm=14, brillo=0.75):
    """Tono rico en armónicos con frecuencia variable (array f)."""
    fase = 2 * np.pi * np.cumsum(f) / SR
    y = np.zeros(len(f))
    for k in range(1, n_arm + 1):
        y += (brillo ** k) * np.sin(k * fase) * (1 if k % 2 else 0.8)
    return y


def rebuzno():
    """Rebuzno del pingüino de Humboldt: notas cortas y un grito largo nasal, como un burrito."""
    trozos = [(0.11, 520, 560, 0.55), (0.06, 0, 0, 0), (0.11, 540, 580, 0.6), (0.06, 0, 0, 0), (0.12, 560, 600, 0.65),
              (0.07, 0, 0, 0), (0.5, 470, 760, 1.0), (0.05, 0, 0, 0), (0.22, 900, 820, 0.45), (0.04, 0, 0, 0), (0.42, 700, 430, 0.9)]
    partes = []
    for d, f0, f1, a in trozos:
        t = t_(d)
        if a == 0:
            partes.append(np.zeros(len(t)))
            continue
        u = t / d
        f = f0 + (f1 - f0) * u + 18 * np.sin(2 * np.pi * 7 * t)
        y = _armonicos(f)
        y *= 1 + 0.35 * np.sin(2 * np.pi * 34 * t)  # aspereza
        y = y - lowpass(y, 350)  # nasal: sin graves
        y = lowpass(y, 3200)
        e = np.minimum(1, t / 0.015) * np.minimum(1, (d - t) / 0.03)
        partes.append(a * y * e)
    y = np.concatenate(partes)
    return 0.8 * y / (np.abs(y).max() + 1e-9)


def estornudo():
    """Estornudito: inspiración corta y un 'chís' agudo con gotitas."""
    d1 = 0.28; t1 = t_(d1)
    aire = lowpass(rng.standard_normal(len(t1)), 900 + 2500 * t1 / d1) * (t1 / d1) ** 2
    voz = _armonicos(700 + 500 * t1 / d1, 6, 0.6) * (t1 / d1) ** 2 * 0.25
    d2 = 0.32; t2 = t_(d2)
    x = rng.standard_normal(len(t2))
    chis = (x - lowpass(x, 2800)) * np.minimum(1, t2 / 0.004) * np.exp(-t2 * 11)
    gotas = np.zeros(len(t2))
    for k in range(6):
        i = int((0.05 + rng.random() * 0.22) * SR)
        tt = t_(0.03)
        g = np.sin(2 * np.pi * (1400 + rng.random() * 1200) * tt) * np.exp(-tt * 120)
        gotas[i:i + len(g)] += g[:len(gotas) - i] * 0.4
    a = aire / (np.abs(aire).max() + 1e-9) * 0.35 + voz
    b = chis / (np.abs(chis).max() + 1e-9) + gotas
    y = np.concatenate([a, b])
    return 0.7 * y / (np.abs(y).max() + 1e-9)


def toctoc():
    """Golpecitos desde adentro de una tapa: tres toques sordos."""
    d = 0.9; t = t_(d)
    y = np.zeros(len(t))
    for k, t0 in enumerate((0.0, 0.22, 0.38)):
        i = int(t0 * SR)
        tt = t_(0.18)
        g = (np.sin(2 * np.pi * 190 * tt) + 0.5 * np.sin(2 * np.pi * 430 * tt)) * np.exp(-tt * 32)
        g += 0.25 * lowpass(rng.standard_normal(len(tt)), 1500) * np.exp(-tt * 70)
        y[i:i + len(g)] += g * (1 - 0.15 * k)
    return 0.7 * y / (np.abs(y).max() + 1e-9)


def plumas():
    """Soplido suave de plumas que se sueltan."""
    d = 0.9; t = t_(d)
    x = rng.standard_normal(len(t))
    y = lowpass(x, 1200 + 2500 * np.sin(np.pi * t / d)) * np.sin(np.pi * t / d) ** 1.5
    return 0.45 * y / (np.abs(y).max() + 1e-9)


def chillido():
    """Chillido áspero de lechuza de campanario: soplido agudo que baja."""
    d = 1.3; t = t_(d)
    x = rng.standard_normal(len(t))
    banda = x - lowpass(x, 1800)
    banda = lowpass(banda, 5200)
    env_ = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.35) * 3.5)
    tono = np.sin(2 * np.pi * np.cumsum(3200 - 1100 * t / d) / SR) * 0.25
    y = (banda / (np.abs(banda).max() + 1e-9) + tono) * env_
    return 0.7 * y / (np.abs(y).max() + 1e-9)


def chirrido():
    """Chirridos agudos de nutria: tres pitidos cortos que suben."""
    d = 0.9; t = t_(d)
    y = np.zeros(len(t))
    for k, (t0, f0) in enumerate(((0.0, 1500), (0.22, 1800), (0.42, 2100))):
        tt = t_(0.16)
        f = f0 + 900 * tt / 0.16
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.16) ** 0.7
        c += 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.sin(np.pi * tt / 0.16)
        i = int(t0 * SR)
        y[i:i + len(c)] += c[:len(y) - i]
    return 0.5 * y / (np.abs(y).max() + 1e-9)


def graznido():
    """Graznido del flamenco: bocinazos nasales como de ganso, de a dos."""
    trozos = [(0.16, 620, 700, 0.9), (0.05, 0, 0, 0), (0.22, 560, 640, 1.0), (0.12, 0, 0, 0), (0.15, 660, 720, 0.8), (0.05, 0, 0, 0), (0.3, 600, 520, 0.95)]
    partes = []
    for d, f0, f1, a in trozos:
        t = t_(d)
        if a == 0:
            partes.append(np.zeros(len(t)))
            continue
        f = f0 + (f1 - f0) * t / d + 10 * np.sin(2 * np.pi * 9 * t)
        y = _armonicos(f, 16, 0.82)
        y = y - lowpass(y, 500)
        y = lowpass(y, 2600)
        y *= 1 + 0.25 * np.sin(2 * np.pi * 45 * t)
        e = np.minimum(1, t / 0.012) * np.minimum(1, (d - t) / 0.04)
        partes.append(a * y * e)
    y = np.concatenate(partes)
    return 0.8 * y / (np.abs(y).max() + 1e-9)


def burbujeo():
    """Pico que filtra en el agua: chapoteo con burbujitas rápidas."""
    d = 1.3; t = t_(d)
    y = lowpass(rng.standard_normal(len(t)), 700) * 0.4
    for k in range(26):
        t0 = rng.random() * (d - 0.1)
        dd = 0.03 + rng.random() * 0.04
        tt = t_(dd)
        f0 = 250 + rng.random() * 500
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 3 * tt / dd)) / SR) * np.sin(np.pi * tt / dd)
        i = int(t0 * SR)
        y[i:i + len(b)] += b[:len(y) - i] * 0.7
    y *= np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.25)
    return 0.6 * y / (np.abs(y).max() + 1e-9)


def clic():
    """Traba: clic mecánico doble."""
    d = 0.3; t = t_(d)
    y = np.zeros(len(t))
    for t0, f in ((0.0, 3200), (0.07, 2400)):
        i = int(t0 * SR)
        tt = t_(0.05)
        c = (np.sin(2 * np.pi * f * tt) + 0.6 * rng.standard_normal(len(tt))) * np.exp(-tt * 150)
        y[i:i + len(c)] += c
    return 0.6 * y / (np.abs(y).max() + 1e-9)


SFX = dict(graznido=graznido, burbujeo=burbujeo, clic=clic, rebuzno=rebuzno, estornudo=estornudo, toctoc=toctoc, plumas=plumas, abismo=abismo, crack=crack, chillido=chillido, chirrido=chirrido, coin=coin, pop=pop, thud=thud, splash=splash, thunder=thunder, drop=drop, reel=reel,
           gavel=gavel, stamp=stamp)


def strip(x):
    return x.lower().strip('¿?¡!,.…:;"')


def main(gid):
    data = json.load(open(os.path.join(ROOT, 'src', 'data', gid + '.json')))
    voice = read_wav(os.path.join(ROOT, 'public', gid, 'voz.wav'))
    dur = data['duration']
    n = int(dur * SR)
    mus = music(dur)[:, :n]
    # ducking: baja la música cuando hay voz
    e = np.abs(voice[:n])
    win = int(0.15 * SR)
    e = np.convolve(e, np.ones(win) / win, 'same')
    duck = 1 - 0.55 * np.clip(e / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(win) / win, 'same')
    if len(duck) < n:
        duck = np.pad(duck, (0, n - len(duck)), constant_values=1)
    mus *= duck[None, :n]
    # entrada y salida
    fade = np.minimum(1, np.arange(n) / (0.8 * SR)) * np.minimum(1, (n - np.arange(n)) / (1.5 * SR))
    mus *= fade[None]
    out = mus * 0.38

    def add(sig, at):
        i = int(at * SR)
        if i >= n:
            return
        e = min(n, i + len(sig))
        out[:, i:e] += sig[None, :e - i]

    for k, b in enumerate(data['beats']):
        if k > 0:
            pass  # whoosh entre escenas desactivado (muy fuerte)
        for kind, word, *resto in b.get('sfx', []):
            nth = resto[0] if resto else 1
            hits = [w for w in b['words'] if strip(w['w']) == strip(word) or strip(word) in [strip(x) for x in w.get('a', [])]]
            w = hits[nth - 1] if len(hits) >= nth else (hits[-1] if hits else None)
            if w:
                add(SFX[kind]() * SFX_GANANCIA, w['t'])
            else:
                print('palabra no encontrada para sfx:', kind, word)
    out = np.tanh(out * 1.1) / 1.1
    write_wav(os.path.join(ROOT, 'public', gid, 'musica.wav'), out)
    print('musica.wav', out.shape[1] / SR, 's, pico', np.abs(out).max())


if __name__ == '__main__':
    main(sys.argv[1])
