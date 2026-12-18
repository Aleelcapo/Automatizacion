"""Pista de efectos de sonido extra que acompañan lo que pasa en pantalla.

Uso: python3 herramientas/efectos.py armadillo
Lee guiones/<id>_efectos.json: lista de [efecto, palabra, n, desfase_seg, ganancia]
(o [efecto, "@segundos", ...] para un tiempo fijo) y escribe public/<id>/efectos.wav.
Todo sintetizado.
"""
import sys, os, json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica import SR, ROOT, t_, env, lowpass, pop, thud, whoosh, write_wav, strip  # noqa: E402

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


FX = dict(paso=paso, pasos=pasos_rapidos, carton=carton, olfateo=olfateo, bufido=bufido, lamida=lamida, crujido=crujido, clank=clank, chispas=chispas,
          viento=viento, castaneo=castaneo, clic=clic, calido=zumbido_calido, frenada=frenada, temblor=temblor, pop=pop, thud=thud, whoosh=whoosh)


# ---------- tanda 31-38 (oso hormiguero, puercoespín) ----------
def ruedas(d=2.4):
    """Jaula con rueditas rodando sobre el pasto/piso."""
    t = t_(d)
    n = ruido(d)
    y = lowpass(n, 260) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t))
    for k in range(int(d / 0.21)):
        c = ruido(0.02) * np.exp(-t_(0.02) * 200)
        i = int(k * 0.21 * SR)
        y[i:i + len(c)] += 0.25 * c[: len(y) - i]
    return 0.9 * y * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def tijera():
    """Dos cortes de tijera (garras)."""
    y = np.zeros(int(0.45 * SR))
    for k, f in enumerate((3200, 2700)):
        d = 0.09
        t = t_(d)
        n = ruido(d)
        c = (n - lowpass(n, 2500)) * np.exp(-t * 35) * 0.5 + 0.25 * np.sin(2 * np.pi * f * t) * np.exp(-t * 50)
        i = int(k * 0.2 * SR)
        y[i:i + len(c)] += c
    return y


def lenguetazos(d=1.6, cada=0.4):
    """Lengua que entra y sale rápido (2,5 veces por segundo)."""
    y = np.zeros(int(d * SR))
    for k in range(int(d / cada)):
        s = lamida()
        i = int(k * cada * SR)
        y[i:i + len(s)] += s[: len(y) - i] * (1 if k % 2 == 0 else 0.8)
    return y


def conteo(d=1.2):
    """Clics del contador que se aceleran."""
    y = np.zeros(int(d * SR))
    tt = 0.0
    k = 0
    while tt < d - 0.05:
        c = clic() * 0.5
        i = int(tt * SR)
        y[i:i + len(c)] += c[: len(y) - i]
        tt += max(0.03, 0.14 * (1 - tt / d))
        k += 1
    return y


def tictac(d=2.4):
    y = np.zeros(int(d * SR))
    for k in range(int(d / 0.5)):
        dd = 0.04
        t = t_(dd)
        f = 1900 if k % 2 == 0 else 1500
        c = 0.35 * np.sin(2 * np.pi * f * t) * np.exp(-t * 120) + 0.15 * ruido(dd) * np.exp(-t * 300)
        i = int(k * 0.5 * SR)
        y[i:i + len(c)] += c
    return y


def gruñido(d=1.1):
    t = t_(d)
    f = 85 + 12 * np.sin(2 * np.pi * 3 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.sign(s) * np.abs(s) ** 0.5
    n = lowpass(ruido(d), 700)
    return 0.32 * (s * 0.7 + n * 0.8) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.3)


def sonajero(d=1.0):
    """Púas huecas que chocan: sonajero/maracas."""
    y = np.zeros(int(d * SR))
    for k in range(int(d * 70)):
        tt = rng.uniform(0, d - 0.03)
        dd = 0.018
        t = t_(dd)
        n = ruido(dd)
        c = (n - lowpass(n, 3000)) * np.exp(-t * 260) * 0.45 + 0.12 * np.sin(2 * np.pi * rng.uniform(1800, 3200) * t) * np.exp(-t * 200)
        i = int(tt * SR)
        y[i:i + len(c)] += c * (0.5 + 0.5 * np.sin(np.pi * tt / d))
    return y


def maracas(d=2.0):
    """Sacudidas rítmicas de la cola (ch-ch-ch)."""
    y = np.zeros(int(d * SR))
    for k in range(int(d / 0.14)):
        s = sonajero(0.1) * 1.4
        i = int(k * 0.14 * SR)
        y[i:i + len(s)] += s[: len(y) - i]
    return y


def gemido():
    """Perro que se pincha: ¡auch! agudo."""
    d = 0.55
    t = t_(d)
    f = 1100 + 500 * np.exp(-t * 8) - 300 * (t / d)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return 0.22 * s * np.minimum(1, t / 0.015) * np.exp(-t * 3.5) * (1 + 0.2 * np.sin(2 * np.pi * 30 * t))


def ladrido():
    d = 0.3
    t = t_(d)
    f = 420 * np.exp(-t * 3) + 200
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    n = lowpass(ruido(d), 2200)
    y = (0.6 * np.sign(s) * np.abs(s) ** 0.6 + 0.5 * n) * np.minimum(1, t / 0.01) * np.exp(-t * 14)
    return 0.4 * y


def raspa():
    """Plato que se arrastra por el piso."""
    d = 0.45
    t = t_(d)
    n = ruido(d)
    return 0.35 * (lowpass(n, 1600) - lowpass(n, 400)) * np.sin(np.pi * t / d) * (0.7 + 0.3 * np.sin(2 * np.pi * 40 * t))


def error():
    """Zumbido de 'no' (tacha roja)."""
    d = 0.35
    t = t_(d)
    s = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 157 * t)) * 0.5
    return 0.12 * lowpass(s, 1800) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.05)


def roer(d=1.5):
    """Dientes que roen un hueso: crujidos seguidos."""
    y = np.zeros(int(d * SR))
    for k in range(int(d / 0.12)):
        s = crujido() * 0.6
        i = int(k * 0.12 * SR)
        y[i:i + len(s)] += s[: len(y) - i]
    return y


def brillo():
    """Destello suave (algo que se repara o crece)."""
    d = 0.9
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - k * 0.08) * 6) * (t > k * 0.08) for k, f in enumerate((1568, 2093, 2637, 3136)))
    return 0.07 * y


def crack_():
    from musica import crack
    return crack() * 0.7


FX.update(ruedas=ruedas, tijera=tijera, lenguetazos=lenguetazos, conteo=conteo, tictac=tictac, gruñido=gruñido, sonajero=sonajero, maracas=maracas, gemido=gemido, ladrido=ladrido,
          raspa=raspa, error=error, roer=roer, brillo=brillo, crack=crack_)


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
