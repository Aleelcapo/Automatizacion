"""Sonidos de las piezas nuevas de la serie (adivinanza, avance del próximo animal, ficha).

Uso: python3 herramientas/extras_audio.py armadillo armadillo
     (id de datos, palabra del nombre del animal)
Escribe public/<id>/extra_proximo.wav y public/<id>/extra_ficha.wav, con el largo
del video más la cola, para sonar encima de voz.wav y musica.wav.
"""
import sys, os, json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica import SR, ROOT, t_, env, note, mtof, lowpass, music, pop, stamp, write_wav, strip  # noqa: E402

COLA = 3.8
rng = np.random.default_rng(11)


def misterio():
    """Dos notas que suben y quedan en el aire, como una pregunta."""
    y = np.zeros(int(1.1 * SR))
    for k, (m, d) in enumerate(((69, 0.35), (75, 0.75))):
        s = (note(mtof(m), d, 'tri') * 0.7 + note(mtof(m) * 2.01, d, 'sine') * 0.3) * env(int(d * SR), 0.01, 0.35 if k else 0.15)
        i = int(k * 0.28 * SR)
        y[i:i + len(s)] += s
    return 0.35 * y


def brillo():
    """Destello al revelar el nombre."""
    d = 0.9
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - k * 0.06) * 6) * (t > k * 0.06) for k, f in enumerate((1568, 2093, 2637, 3136)))
    return 0.18 * y


def golpe_puerta():
    d = 0.18
    t = t_(d)
    y = (np.sin(2 * np.pi * 130 * t) + 0.5 * np.sin(2 * np.pi * 260 * t)) * np.exp(-t * 35)
    y += 0.5 * lowpass(rng.standard_normal(len(t)), 1500) * np.exp(-t * 60)
    return 0.8 * y


def sacudida(d=0.5):
    """Algo que se mueve debajo de la manta."""
    x = lowpass(rng.standard_normal(int(d * SR)), 2500)
    t = t_(d)
    am = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * np.sin(np.pi * t / d)
    return 0.4 * x * am


def suspenso(d):
    n = int(d * SR)
    t = t_(d)
    y = sum(note(mtof(m), d, 'saw') for m in (45, 52, 56.5)) / 3
    y = lowpass(y, 700) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.8)
    y += 0.3 * np.sin(2 * np.pi * 55 * t) * np.minimum(1, t / 0.3)
    return 0.22 * y[:n]


def main(gid, nombre):
    data = json.load(open(os.path.join(ROOT, 'src', 'data', gid + '.json')))
    dur = data['duration']
    pal = [w for b in data['beats'] for w in b['words']]
    revela = next(w['t'] for w in pal if strip(w['w']) == strip(nombre))
    n = int((dur + COLA) * SR)

    def pista():
        return np.zeros((2, n))

    def add(o, sig, at, g=1.0):
        i = int(at * SR)
        e = min(n, i + len(sig))
        if i < n:
            o[:, i:e] += g * sig[None, :e - i]

    base = pista()
    add(base, misterio(), 0.6)
    add(base, brillo(), revela - 0.05)

    # avance del próximo animal
    pr = base.copy()
    add(pr, suspenso(COLA), dur)
    for k, at in enumerate((0.15, 0.42, 0.95)):
        add(pr, golpe_puerta(), dur + at, 0.9 if k < 2 else 0.7)
    for at in (1.9, 2.6, 3.2):
        add(pr, sacudida(0.45), dur + at)
    add(pr, misterio(), dur + 1.5, 1.2)

    # ficha
    fi = base.copy()
    m = music(COLA + 0.5)[:, :int(COLA * SR)]
    fade = np.minimum(1, np.arange(m.shape[1]) / (0.3 * SR)) * np.minimum(1, (m.shape[1] - np.arange(m.shape[1])) / (0.8 * SR))
    add(fi, m[0] * fade * 0.3, dur)
    for k in range(2):
        for i in range(5):
            add(fi, pop(), dur + 0.45 + k * 0.35 + i * 0.08, 0.35)
    add(fi, stamp(), dur + 1.2, 0.45)

    for nom, o in (('proximo', pr), ('ficha', fi)):
        o = np.tanh(o * 1.1) / 1.1
        write_wav(os.path.join(ROOT, 'public', gid, f'extra_{nom}.wav'), o)
        print(f'extra_{nom}.wav', o.shape[1] / SR, 's, pico', round(float(np.abs(o).max()), 3))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
