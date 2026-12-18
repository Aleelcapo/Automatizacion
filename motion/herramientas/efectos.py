"""Pista de efectos de sonido extra que acompañan lo que pasa en pantalla.

Uso: python3 herramientas/efectos.py armadillo
Lee guiones/<id>_efectos.json: lista de [efecto, palabra, n, desfase_seg, ganancia]
(o [efecto, "@segundos", ...] para un tiempo fijo) y escribe public/<id>/efectos.wav.
Todo sintetizado.
"""
import sys, os, json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica import SR, ROOT, t_, env, lowpass, pop, thud, whoosh, write_wav, strip, crack, splash  # noqa: E402

rng = np.random.default_rng(23)


def ruido(d):
    return rng.standard_normal(int(d * SR))


def paso():
    d = 0.12
    t = t_(d)
    return 0.5 * lowpass(ruido(d), 900) * np.exp(-t * 45) + 0.3 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40)


def pasos_rapidos(d=1.2, cada=0.16):
    y = np.zeros(int(d * SR))
    for k in range(int(d / cada)):
        s = paso()
        i = int(k * cada * SR)
        y[i:i + len(s)] += s[: len(y) - i] * (0.8 if k % 2 else 1)
    return y


def carton():
    d = 0.3
    t = t_(d)
    return 0.6 * lowpass(ruido(d), 1400) * np.exp(-t * 22) + 0.4 * np.sin(2 * np.pi * 120 * t) * np.exp(-t * 18)


def olfateo():
    """Tres inspiraciones cortas por la nariz."""
    y = np.zeros(int(0.75 * SR))
    for k in range(3):
        d = 0.13
        t = t_(d)
        n = ruido(d)
        s = (n - lowpass(n, 2500)) * np.sin(np.pi * t / d) ** 2
        i = int(k * 0.22 * SR)
        y[i:i + len(s)] += 0.5 * s
    return y


def bufido():
    d = 0.35
    t = t_(d)
    n = ruido(d)
    return 0.55 * (lowpass(n, 1800) - lowpass(n, 300)) * np.minimum(1, t / 0.02) * np.exp(-t * 9)


def lamida():
    d = 0.25
    t = t_(d)
    f = 600 + 1400 * (t / d)
    return 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 35 * t)))


def crujido():
    d = 0.4
    y = np.zeros(int(d * SR))
    for k in range(9):
        i = int(rng.uniform(0, d - 0.02) * SR)
        c = ruido(0.012) * np.exp(-t_(0.012) * 400)
        y[i:i + len(c)] += 0.5 * c
    return y


def clank():
    d = 0.6
    t = t_(d)
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((620, 1, 9), (1540, 0.6, 12), (2870, 0.35, 16)))
    return 0.35 * y + 0.4 * ruido(d) * np.exp(-t * 90)


def chispas():
    """Estrellitas del golpe."""
    d = 0.7
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - k * 0.09) * 10) * (t > k * 0.09) for k, f in enumerate((2349, 2793, 3136)))
    return 0.12 * y


def viento(d=6.0):
    t = t_(d)
    n = ruido(d)
    corte = 500 + 400 * np.sin(2 * np.pi * 0.35 * t) + 250 * np.sin(2 * np.pi * 0.9 * t)
    y = lowpass(n, corte) - lowpass(n, 150)
    return 0.6 * y * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 1.0)


def castaneo(d=2.0):
    y = np.zeros(int(d * SR))
    for k in range(int(d / 0.07)):
        c = ruido(0.01) * np.exp(-t_(0.01) * 600)
        i = int(k * 0.07 * SR)
        y[i:i + len(c)] += 0.35 * c * (0.6 + 0.4 * rng.random())
    return y * np.minimum(1, t_(d) / 0.2)[: len(y)]


def clic():
    d = 0.05
    t = t_(d)
    return 0.5 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 160) + 0.3 * ruido(d) * np.exp(-t * 300)


def zumbido_calido(d=2.5):
    t = t_(d)
    y = np.sin(2 * np.pi * 110 * t) + 0.5 * np.sin(2 * np.pi * 220 * t) + 0.2 * np.sin(2 * np.pi * 330 * t)
    return 0.08 * y * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6)


def frenada():
    d = 0.55
    t = t_(d)
    f = 1800 - 900 * t / d
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.7 + 0.3 * np.sin(2 * np.pi * 47 * t))
    return 0.22 * s * np.minimum(1, t / 0.02) * np.exp(-t * 3) + 0.3 * lowpass(ruido(d), 2500) * np.exp(-t * 6)


def temblor(d=1.5):
    t = t_(d)
    return 0.06 * np.sin(2 * np.pi * 330 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def trino(d=0.9):
    """Canto de rana dardo: zumbido de pulsos agudos y rápidos."""
    t = t_(d)
    pulsos = (np.sin(2 * np.pi * 16 * t) > 0.2).astype(float)
    pulsos = lowpass(pulsos, 120)
    y = np.sin(2 * np.pi * 2900 * t + 0.6 * np.sin(2 * np.pi * 16 * t)) + 0.4 * np.sin(2 * np.pi * 5800 * t)
    return 0.14 * y * pulsos * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.12)


def chillido():
    """Llamado de mono capuchino: chillidos cortos que suben y bajan."""
    y = np.zeros(int(0.9 * SR))
    for k, (f0, f1) in enumerate(((900, 1700), (1100, 2100), (1500, 900))):
        d = 0.2
        t = t_(d)
        f = f0 + (f1 - f0) * t / d
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** 1.5
        i = int(k * 0.25 * SR)
        y[i:i + len(s)] += 0.16 * s
    return y


def grito():
    """Grito largo de mono estresado."""
    d = 0.8
    t = t_(d)
    f = 1300 + 500 * np.sin(np.pi * t / d) + 60 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) + 0.15 * ruido(d)
    return 0.15 * y * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.15)


def vidrio():
    """Plato o frasco que se rompe: golpe, crujido y pedacitos agudos."""
    d = 1.0
    t = t_(d)
    y = 0.6 * crack()[: len(t)]
    for k in range(8):
        f = 3000 + rng.random() * 3500
        t0 = 0.02 + rng.random() * 0.5
        c = np.sin(2 * np.pi * f * t_(0.25)) * np.exp(-t_(0.25) * 25)
        i = int(t0 * SR)
        y[i:i + len(c)] += 0.12 * c[: len(y) - i]
    return y


def nuez():
    """Piedra que golpea y parte una nuez."""
    y = thud()[: int(0.5 * SR)] * 0.8
    c = crujido()
    y[int(0.02 * SR):int(0.02 * SR) + len(c)] += 1.2 * c[: len(y) - int(0.02 * SR)]
    return y


def cierre(d=0.5):
    """Cierre que se abre (dientes rápidos)."""
    y = np.zeros(int(d * SR))
    for k in range(int(d / 0.012)):
        c = ruido(0.006) * np.exp(-t_(0.006) * 900)
        i = int(k * 0.012 * SR)
        y[i:i + len(c)] += 0.3 * c * (0.5 + 0.5 * k / (d / 0.012))
    return y


def frasco():
    """Tapa de frasco que gira y se suelta."""
    y = np.zeros(int(0.6 * SR))
    for k in range(4):
        c = clic()
        i = int(k * 0.08 * SR)
        y[i:i + len(c)] += 0.6 * c
    p = pop()
    i = int(0.36 * SR)
    y[i:i + len(p)] += 1.2 * p
    return y


FX = dict(trino=trino, chillido=chillido, grito=grito, vidrio=vidrio, nuez=nuez, cierre=cierre, frasco=frasco, crack=crack, splash=splash, paso=paso, pasos=pasos_rapidos, carton=carton, olfateo=olfateo, bufido=bufido, lamida=lamida, crujido=crujido, clank=clank, chispas=chispas,
          viento=viento, castaneo=castaneo, clic=clic, calido=zumbido_calido, frenada=frenada, temblor=temblor, pop=pop, thud=thud, whoosh=whoosh)


def main(gid):
    data = json.load(open(os.path.join(ROOT, 'src', 'data', gid + '.json')))
    cues = json.load(open(os.path.join(ROOT, 'guiones', gid + '_efectos.json')))
    dur = data['duration'] + 4.0
    pal = [w for b in data['beats'] for w in b['words']]
    n = int(dur * SR)
    out = np.zeros(n)
    for c in cues:
        fx, cuando = c[0], c[1]
        nth = c[2] if len(c) > 2 else 1
        off = c[3] if len(c) > 3 else 0.0
        g = c[4] if len(c) > 4 else 1.0
        if cuando.startswith('@'):
            at = float(cuando[1:])
        else:
            hits = [w for w in pal if strip(w['w']) == strip(cuando)]
            if not hits:
                print('palabra no encontrada:', cuando)
                continue
            at = hits[min(nth, len(hits)) - 1]['t']
        s = FX[fx]() * g
        i = int((at + off) * SR)
        e = min(n, i + len(s))
        if 0 <= i < n:
            out[i:e] += s[: e - i]
    out = np.tanh(out * 1.2) / 1.2
    write_wav(os.path.join(ROOT, 'public', gid, 'efectos.wav'), np.stack([out, out]))
    print('efectos.wav', round(dur, 2), 's, pico', round(float(np.abs(out).max()), 3), len(cues), 'efectos')


if __name__ == '__main__':
    main(sys.argv[1])
