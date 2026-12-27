"""Sonidos y armado de pista compartidos por la serie."""
import json, pathlib, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
D = pathlib.Path(__file__).parent; SR = 48000; R = np.random.default_rng(7)
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def bp(x, lo, hi, n=2): return sosfilt(butter(n, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def lp(x, f, n=2): return sosfilt(butter(n, f, fs=SR, output="sos"), x)
def hp(x, f, n=2): return sosfilt(butter(n, f, "highpass", fs=SR, output="sos"), x)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a=.01, r=.05): return np.minimum(1, np.minimum(np.arange(n) / (a * SR + 1), np.arange(n)[::-1] / (r * SR + 1)))
def rms(x, db): y = x[np.abs(x) > .01]; return x * 10 ** (db / 20) / np.sqrt(np.mean(y ** 2))

def apagado(d=3.4): t = T(d); f = 95 + 1500 * np.exp(-t * 1.15); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * k) / k for k in (1, 2.01, 3.02)) * .3 + lp(noise(d), 700) * 2.2 * np.exp(-t * 1.3); return y * np.exp(-t * .85) * env(len(t), .02, .4)
def chime(f=(960, 770)): return np.concatenate([(np.sin(2 * np.pi * q * T(.3)) + .3 * np.sin(4 * np.pi * q * T(.3))) * np.exp(-T(.3) * 5) * env(int(.3 * SR), .004, .03) for q in f])
def alarma(n=3): p = np.concatenate([np.sin(2 * np.pi * 1150 * T(.09)) * env(int(.09 * SR), .004, .01), np.zeros(int(.09 * SR))]); return np.tile(p, n)
def whoosh(d=.8, up=True): t = T(d); w = np.sin(np.pi * (t / d) ** (1.7 if up else .6)) ** 2; x = noise(d); return (bp(x, 250, 1300) * w + bp(x, 1300, 5000) * w ** 3 * .7) * 1.4
def boom(d=1.6, f0=95): t = T(d); return np.sin(2 * np.pi * np.cumsum(34 + (f0 - 34) * np.exp(-t * 14)) / SR) * np.exp(-t * 3.2) + lp(noise(d), 220) * np.exp(-t * 11) * 1.5
def click(): return bp(noise(.05), 1200, 6000) * np.exp(-T(.05) * 130) * 2.5
def clunk(): t = T(.5); return (np.sin(2 * np.pi * 118 * t) + .6 * np.sin(2 * np.pi * 287 * t) + .3 * np.sin(2 * np.pi * 641 * t)) * np.exp(-t * 15) + bp(noise(.5), 500, 3000) * np.exp(-t * 45)
def helice(d): t = T(d); f = 14 + 46 * (1 - np.exp(-t * 1.3)); ph = 2 * np.pi * np.cumsum(f) / SR; return (bp(noise(d), 180, 1500) * (.35 + .65 * np.maximum(0, np.sin(ph)) ** 2) * 1.5 + np.sin(ph * 7) * .16 + np.sin(ph * 14.03) * .07) * env(len(t), .4, .9)
def arranque(d=1.5): t = T(d); f = 90 + 230 * np.sin(np.pi * np.minimum(1, t / d) ** .8); ph = 2 * np.pi * np.cumsum(f) / SR; x = (np.sin(ph) + .5 * np.sin(2.02 * ph)) * .5 * np.sin(np.pi * t / d); return x + sum(np.roll(np.pad(click(), (0, len(t) - int(.05 * SR))), int((.1 + k * .13) * SR)) * .5 for k in range(6))
def squelch(): return bp(noise(.16), 700, 3400) * env(int(.16 * SR), .003, .03) * .8
def temblor(d): t = T(d); return lp(noise(d), 140) * 5 * (.5 + .5 * np.sin(2 * np.pi * 11 * t) ** 2) * env(len(t), .3, .25)
def ruedas(): t = T(.5); return bp(noise(.5), 1500, 4200) * np.exp(-t * 9) * 1.4 + np.sin(2 * np.pi * np.cumsum(1500 - 900 * t) / SR) * np.exp(-t * 10) * .25
def tictac(d): x = np.zeros(int(d * SR)); [x.__setitem__(slice(int(s * SR), int(s * SR) + int(.05 * SR)), click() * (.8 if i % 2 else 1)) for i, s in enumerate(np.arange(0, d - .06, .5))]; return x
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
def pad(ms, d, br=900): t = T(d); y = sum(np.sin(2 * np.pi * nt(m) * q * t + R.uniform(0, 6)) / (h ** 1.25) for m in ms for h in (1, 2, 3, 4) for q in (h * .9975, h * 1.0025)); return lp(y, br) * env(len(t), min(.9, d / 3), min(1.1, d / 3)) / len(ms)
def pulso(m, g=1): t = T(.26); return lp(sum(np.sin(2 * np.pi * nt(m) * h * t) / h for h in range(1, 9)), 1100) * np.exp(-t * 13) * env(len(t), .004, .03) * g
def tambor(): t = T(.7); return np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-t * 26)) / SR) * np.exp(-t * 6.5) + lp(noise(.7), 500) * np.exp(-t * 32) * .8
def nota(m, d=2.6): t = T(d); return sum(np.sin(2 * np.pi * nt(m) * h * (1 + .0004 * h * h) * t) * np.exp(-t * (1.5 + h * .8)) / h ** 1.4 for h in range(1, 6)) * env(len(t), .005, .3)

def whoosh_agua(d=1.): t = T(d); return lp(noise(d), 480) * np.sin(np.pi * t / d) ** 2 * 3
def burbujas(d, dens=14, f0=(260, 900)):
    x = np.zeros(int(d * SR))
    for s in np.sort(R.uniform(0, max(.01, d - .2), int(d * dens))):
        n = R.uniform(.03, .11); q = T(n); f = R.uniform(*f0); y = np.sin(2 * np.pi * np.cumsum(f * (1 + q / n * R.uniform(.4, 1.1))) / SR) * np.exp(-q * 3 / n) * env(len(q), .003, .01) * R.uniform(.3, 1); i = int(s * SR); x[i:i + len(y)] += y
    return x
def respira(): return np.concatenate([bp(noise(.9), 900, 3800) * np.sin(np.pi * T(.9) / .9) ** .7 * .5, np.zeros(int(.15 * SR)), burbujas(1.1, 38, (180, 620)) * .8 + lp(noise(1.1), 500) * np.sin(np.pi * T(1.1) / 1.1) * .5])
def siseo(d): return hp(noise(d), 2600) * env(int(d * SR), .03, .12)
def gas(d): x = hp(noise(d), 4000) * .25; c = R.uniform(0, 1, len(x)) > .9988; return (x + np.convolve(c * R.uniform(.5, 1, len(x)), np.exp(-T(.004) * 1500) * np.sin(2 * np.pi * 5200 * T(.004)), "same") * 2) * np.exp(-T(d) * 1.1) * env(len(x), .01, .2)
def splash(d=1.8): t = T(d); return bp(noise(d), 300, 6000) * np.exp(-t * 3) * env(len(t), .01, .3) * 1.6 + lp(noise(d), 180) * np.exp(-t * 5) * 4
def latido(): t = T(.7); g = lambda s, a: a * np.sin(2 * np.pi * np.cumsum(42 + 40 * np.exp(-np.maximum(0, t - s) * 30)) / SR) * np.exp(-np.maximum(0, t - s) * 15) * (t >= s); return g(0, 1) + g(.22, .7)
def olas(n): t = np.arange(n) / SR; return bp(R.standard_normal(n), 250, 2600) * (.35 + .65 * np.sin(2 * np.pi * .16 * t) ** 2) + lp(R.standard_normal(n), 200) * 1.2
def suena(x, d): return np.convolve(x[::480], np.ones(int(d * 100)) / int(d * 100), "same").repeat(480)[:len(x)]
class Pista:
    """Corta los silencios del narrador, inserta los diálogos y mezcla. dlg: {clave: instante original}; quita: [[claves, desde, hasta]] tramos leídos por el narrador que se reemplazan por esos diálogos (en vez de dlg); aire: escala de las pausas; efecto: {clave: función}."""
    def __init__(self, nombre, dlg, efecto={}, cola=1.5, quita=None, aire=1.):
        self.nombre = nombre; SRC = D / f"voz/{nombre}_narrador.mp3"; SRC = SRC if SRC.exists() else D / f"voz/entero/{nombre}.mp3"; nar = load(SRC); self.orig = DUR = len(nar) / SR
        log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(SRC), "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"], capture_output=True, text=True).stderr
        sil = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", log)), map(float, re.findall(r"silence_end: ([\d.]+)", log)))); at = {min(range(len(sil)), key=lambda i: abs(sil[i][0] - v)): k for k, v in dlg.items()}
        assert len(at) == len(dlg) and all(abs(sil[i][0] - dlg[k]) < .35 for i, k in at.items()), {k: sil[i] for i, k in at.items()}
        at = {i: [k] for i, k in at.items()}
        if quita:
            for ks, a, b in quita: sil = [q for q in sil if q[1] <= a or q[0] >= b] + [(a, b)]
            sil.sort(); at = {sil.index((a, b)): ks for ks, a, b in quita}
        nar = rms(hp(nar, 70), -19); voz = np.zeros(int(150 * SR)); per = np.zeros_like(voz); self.mapa = []; self.dial = {}; o = .25; prev = 0.
        def pega(dst, x, t): i = int(t * SR); dst[i:i + len(x)] += x
        for i, (a, b) in enumerate(sil + [(DUR, DUR)]):
            a2 = min(a + .05, DUR); b2 = max(b - .04, a2); s = nar[int(prev * SR):int(a2 * SR)].copy()
            if len(s): pega(voz, s * env(len(s), .008, .02), o); self.mapa.append([round(prev, 3), round(a2, 3), round(o, 3)]); o += a2 - prev
            if i in at:
              for k in at[i]:
                x = rms(load(D / f"voz/{nombre}_{k}.wav"), -19); x = efecto.get(k, lambda q: q)(x); o += .16
                self.dial[k] = [round(o, 3), round(o + len(x) / SR, 3)]; pega(per, x * env(len(x), .005, .02), o); o += len(x) / SR + .2
            elif i < len(sil): o += aire * (.09 if b - a < .3 else (.15 if b - a < .45 else .22))
            prev = b2
        self.FIN = o + cola; self.N = N = int(self.FIN * SR); self.voz, per = voz[:N], per[:N]
        ir = bp(noise(.22) * np.exp(-T(.22) * 26), 250, 4500); ir /= np.sqrt((ir ** 2).sum()); self.per = per + fftconvolve(per, ir)[:N] * .16; self.fx = np.zeros((N, 2)); self.mu = np.zeros((N, 2))
    def en(self, t):
        for a, b, q in self.mapa:
            if t <= b: return q + max(0, t - a)
        return self.FIN
    def put(self, dst, x, t, g=1., pan=0.):
        if t < 0: x = x[int(-t * SR):]; t = 0
        i = int(t * SR); x = x[: max(0, self.N - i)]
        for c, s in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))): dst[i:i + len(x), c] += x * g * s * 1.414
    def bloque(self, t0, t1, ac, B, nivel, pul, tam, br):
        c = 0; s = t0; mu = self.mu
        while s < t1 - .2:
            d = min(8 * B, t1 - s); a = ac[c % len(ac)]; n = nivel[0] + (nivel[1] - nivel[0]) * (s - t0) / max(1, t1 - t0)
            for p in (-.25, .25): self.put(mu, pad(a, d + .5, br), s, .13 * n, p)
            self.put(mu, pad((a[0] - 12 if a[0] > 40 else a[0],), d + .3, 260), s, .16 * n)
            for k in range(int(d / (B / 2))):
                q = s + k * B / 2
                if pul: self.put(mu, pulso([a[1], a[3], a[2], a[4], a[3], a[2], a[4], a[2]][k % 8], 1 if k % 4 == 0 else .7), q, .13 * n * pul, .35 * (-1) ** k)
                if tam and k % 8 in ((0, 3) if tam == 1 else (0, 3, 6)): self.put(mu, tambor(), q, .30 * n)
            s += 8 * B; c += 1
    def cierra(self):
        N, t = self.N, np.arange(self.N) / SR; ir = np.stack([bp(noise(1.8), 200, 5000) * np.exp(-T(1.8) * 3.4) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); mu = self.mu + np.stack([fftconvolve(self.mu[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * .28
        V = self.voz + self.per; e = np.sqrt(np.convolve(V[::48] ** 2, np.ones(120) / 120, "same")); act = np.convolve((e > .012).astype(float), np.ones(180) / 180, "same").repeat(48)[:N]; act = np.pad(act, (0, N - len(act)))
        db = lambda x: 20 * np.log10(np.sqrt(np.mean(x[act > .9] ** 2)) + 1e-9); mu *= (1 - .5 * act)[:, None]; fx = self.fx * (1 - .38 * act)[:, None]
        mu *= 10 ** ((db(V) - 10.3 - db(mu)) / 20); fx *= 10 ** ((db(V) - 8.5 - db(fx)) / 20)  # niveles fijos respecto de la voz
        fin = np.minimum(1, (self.FIN - t) / .5)[:, None]; mix = V[:, None] + (mu + fx) * fin; mix = np.tanh(mix / np.abs(mix).max() * 1.2) * .85
        wavfile.write(D / f"{self.nombre}_mezcla.wav", SR, (mix * 32767).astype(np.int16)); json.dump({"duracion": round(self.FIN, 3), "narrador": self.mapa, "dialogos": self.dial}, open(D / f"{self.nombre}_tiempos.json", "w"), indent=1)
        print("voz %.1f, música %.1f, efectos %.1f dB | duración %.2f (original %.2f)" % (db(V), db(mu), db(fx), self.FIN, self.orig), self.dial)
def radio(x): x = rms(np.tanh(bp(x, 300, 3900) * 2.2), -18); return x + bp(noise(len(x) / SR + .01)[:len(x)], 900, 3000) * .008
