"""Pista completa del piloto: narrador sin huecos + diálogos + efectos y música sintetizados acá. uso: python3 mezcla.py
Salida: piloto_mezcla.wav, piloto_voces.wav y piloto_tiempos.json (para sincronizar la animación)."""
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

# ---------- narrador: se acortan las pausas ----------
SRC = D / "voz/piloto_narrador.mp3"; nar = load(SRC); DUR = len(nar) / SR
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(SRC), "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"], capture_output=True, text=True).stderr
sil = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", log)), map(float, re.findall(r"silence_end: ([\d.]+)", log))))
DLG = {"a": 2.95, "b": 9.18, "c": 22.51, "d": 36.64, "e": 38.85, "f": 42.68, "g": 46.12, "h": 53.03, "i": 68.95}  # instante del original donde entra cada frase
dlg_at = {}
for k, v in DLG.items(): dlg_at[min(range(len(sil)), key=lambda i: abs(sil[i][0] - v))] = k
assert len(dlg_at) == len(DLG)
nar = rms(hp(nar, 70), -19); voz = np.zeros(int(130 * SR)); per = np.zeros_like(voz); mapa = []; dial = {}; o = .25; prev = 0.
def pega(dst, x, t, g=1.): i = int(t * SR); x = x[: len(dst) - i]; dst[i:i + len(x)] += x * g
for i, (a, b) in enumerate(sil + [(DUR, DUR)]):
    a2 = min(a + .05, DUR); b2 = max(b - .04, a2); s = nar[int(prev * SR):int(a2 * SR)].copy()
    pega(voz, s * env(len(s), .008, .02), o); mapa.append([round(prev, 3), round(a2, 3), round(o, 3)]); o += a2 - prev
    if i in dlg_at:
        k = dlg_at[i]; x = rms(load(D / f"voz/piloto_{k}.wav"), -19); o += .16
        if k == "d": x = rms(np.tanh(bp(x, 300, 3900, 2) * 2.2), -18); x += bp(noise(len(x) / SR)[:len(x)], 900, 3000) * .008 * env(len(x), .01, .03)  # radio
        elif k == "b": x = x * .8
        dial[k] = [round(o, 3), round(o + len(x) / SR, 3)]; pega(per, x * env(len(x), .005, .02), o); o += len(x) / SR + .2
    elif i < len(sil): o += .09 if b - a < .3 else (.15 if b - a < .45 else .22)
    prev = b2
FIN = o + 1.5; N = int(FIN * SR); voz, per = voz[:N], per[:N]
def en(t):  # tiempo del audio original -> tiempo nuevo
    for a, b, q in mapa:
        if t <= b: return q + max(0, t - a)
    return FIN
# sala corta para los personajes
ir = noise(.22) * np.exp(-T(.22) * 26); ir = bp(ir, 250, 4500); ir /= np.sqrt((ir ** 2).sum()); per = per + fftconvolve(per, ir)[:N] * .16

fx = np.zeros((N, 2)); mu = np.zeros((N, 2))
def put(dst, x, t, g=1., pan=0.):
    if t < 0: x = x[int(-t * SR):]; t = 0
    i = int(t * SR); x = x[: max(0, N - i)]
    for c, s in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))): dst[i:i + len(x), c] += x * g * s * 1.414
# ---------- efectos ----------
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
t = np.arange(N) / SR
v = lp(R.standard_normal((N,)), 420) * 1.6 + bp(R.standard_normal(N), 500, 2200) * .28; v2 = np.roll(v, 7919); mov = .75 + .25 * np.sin(2 * np.pi * .11 * t) * np.sin(2 * np.pi * .043 * t + 1)
tierra = en(66.9); caida = (en(48.3), dial["h"][0] - .1); amb = np.ones(N); amb[(t > caida[0]) & (t < caida[1])] = 1.9; amb[t > tierra] = .3
amb = np.convolve(amb[::480], np.ones(60) / 60, "same").repeat(480)[:N]; amb = np.pad(amb, (0, N - len(amb)), mode="edge"); fx += np.stack([v, v2], 1) * (mov * amb * .075)[:, None]
put(fx, apagado(), .1, .30); put(fx, boom(), .05, .4)
A = dial["a"][0]; put(fx, alarma(4), A - .35, .10, .3); put(fx, chime(), dial["a"][1] - .1, .13, -.3)
put(fx, whoosh(.9), en(3.75) - .5, .28); put(fx, chime((620, 494)), en(9.2) - 1.2, .06, .4)
put(fx, whoosh(.8), en(12.94) - .5, .28, -.3)
put(fx, tictac(en(17.5) - en(16.2) + .3), en(16.2), .22, .2)
put(fx, click(), en(18.9), .3); put(fx, click(), dial["c"][1] + .03, .3, .2)
put(fx, apagado(1.6), en(24.7), .14); [put(fx, clunk(), en(25.3) + k * .16, .10, p) for k, p in enumerate((-.5, 0, .5))]
put(fx, clunk(), en(27.9), .36); put(fx, whoosh(.7, False), en(28.0), .25); put(fx, helice(en(34.5) - en(28.2) + .5), en(28.2), .22, -.15)
put(fx, chime((520, 780)), en(33.4), .10)
put(fx, squelch(), dial["d"][0] - .17, .16); put(fx, squelch(), dial["d"][1] + .01, .16)
put(fx, arranque(), en(37.6), .17); put(fx, apagado(.9), dial["e"][0] - .05, .10); put(fx, chime(), dial["e"][1] - .05, .10, -.3)
put(fx, whoosh(.9), en(40.3) - .4, .28); put(fx, boom(), en(42.0), .30)
put(fx, whoosh(1.), en(44.04) - .5, .26); put(fx, alarma(5), dial["g"][0] - .1, .09, .3)
put(fx, temblor(caida[1] - caida[0]), caida[0], .30); put(fx, alarma(int((en(52.0) - en(49.7)) / .18)), en(49.7), .055, -.2); put(fx, whoosh(1.1, False), en(52.6), .4); put(fx, boom(1.8), dial["h"][0] - .45, .30)
put(fx, whoosh(1.4), en(55.4) - .2, .24, -.5); put(fx, whoosh(1.2), en(56.2), .22, .5)
put(fx, boom(), en(57.8), .32); put(fx, whoosh(1.), en(59.3) - .6, .28)
put(fx, ruedas(), tierra - .55, .32, -.2); put(fx, ruedas(), tierra - .25, .36, .2); put(fx, boom(), tierra - .3, .36); put(fx, bp(noise(2.2), 200, 1500) * np.exp(-T(2.2) * 1.7) * env(int(2.2 * SR), .1, .3), tierra - .2, .24)
put(fx, whoosh(.9), en(69.2) - .5, .22); put(fx, boom(2.), FIN - 1.45, .34)
# ---------- música: suspenso en re menor a 100 ppm ----------
nt = lambda m: 440 * 2 ** ((m - 69) / 12); B = .6
def pad(ms, d, br=900): t = T(d); y = sum(np.sin(2 * np.pi * nt(m) * q * t + R.uniform(0, 6)) / (h ** 1.25) for m in ms for h in (1, 2, 3, 4) for q in (h * .9975, h * 1.0025)); return lp(y, br) * env(len(t), min(.9, d / 3), min(1.1, d / 3)) / len(ms)
def pulso(m, g=1): t = T(.26); return lp(sum(np.sin(2 * np.pi * nt(m) * h * t) / h for h in range(1, 9)), 1100) * np.exp(-t * 13) * env(len(t), .004, .03) * g
def tambor(): t = T(.7); return np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-t * 26)) / SR) * np.exp(-t * 6.5) + lp(noise(.7), 500) * np.exp(-t * 32) * .8
def nota(m, d=2.6): t = T(d); return sum(np.sin(2 * np.pi * nt(m) * h * (1 + .0004 * h * h) * t) * np.exp(-t * (1.5 + h * .8)) / h ** 1.4 for h in range(1, 6)) * env(len(t), .005, .3)
AC = [(38, 50, 57, 62, 65), (34, 50, 58, 62, 65), (43, 50, 55, 58, 62), (45, 49, 57, 61, 64)]; ALI = [(41, 53, 57, 60, 65), (36, 52, 55, 60, 64), (38, 50, 57, 62, 65), (34, 50, 58, 62, 65)]
baja, sube = caida[1], en(59.34)  # corte seco en "caemos"; vuelve con esperanza en "En 2001"
def bloque(t0, t1, ac, nivel, pul, tam, br):
    c = 0; s = t0
    while s < t1 - .2:
        d = min(8 * B, t1 - s); a = ac[c % 4]; x = (s - t0) / max(1, t1 - t0); n = nivel[0] + (nivel[1] - nivel[0]) * x
        put(mu, pad(a, d + .5, br), s, .13 * n, -.25); put(mu, pad(a, d + .5, br), s, .13 * n, .25); put(mu, pad((a[0] - 12 if a[0] > 40 else a[0],), d + .3, 260), s, .16 * n)
        for k in range(int(d / (B / 2))):
            q = s + k * B / 2
            if pul: put(mu, pulso([a[1], a[2], a[1], a[3], a[1], a[2], a[4], a[3]][k % 8], 1 if k % 4 == 0 else .7), q, .13 * n * pul, .35 * (-1) ** k)
            if tam and k % 8 in ((0, 3) if tam == 1 else (0, 3, 6)): put(mu, tambor(), q, .30 * n)
        s += 8 * B; c += 1
bloque(0, en(17.8), AC, (.75, .95), .7, 0, 800); bloque(en(17.8), en(35.0), AC, (.9, 1.05), 1, 1, 1000); bloque(en(35.0), baja, AC, (1.05, 1.4), 1.2, 2, 1400)
riser = T(3.); put(mu, bp(noise(3.), 500, 3500) * (riser / 3) ** 2.5 * .5 + np.sin(2 * np.pi * np.cumsum(180 + 420 * (riser / 3) ** 2) / SR) * (riser / 3) ** 2 * .18, baja - 3., .4)
put(mu, pad((38, 45), sube - baja - .5, 400), baja + .6, .16)
bloque(sube, FIN - 1.45, ALI, (.9, 1.25), .75, 1, 1500); [put(mu, nota(m), sube + i * 4 * B, .10, .2) for i, m in enumerate((77, 76, 74, 77, 79, 81)) if sube + i * 4 * B < FIN - 2]
put(mu, pad((38, 50, 57, 62, 65), 2.4, 1100), FIN - 1.45, .22)
ir = np.stack([bp(noise(1.8), 200, 5000) * np.exp(-T(1.8) * 3.4) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); mu = mu + np.stack([fftconvolve(mu[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * .28
# ---------- mezcla: música y efectos bajan solos cuando alguien habla ----------
V = voz + per; e = np.sqrt(np.convolve(V[::48] ** 2, np.ones(120) / 120, "same")); act = np.convolve((e > .012).astype(float), np.ones(180) / 180, "same").repeat(48)[:N]; act = np.pad(act, (0, N - len(act)))
mu *= .34 * (1 - .50 * act)[:, None]; fx *= 1.5 * (1 - .38 * act)[:, None]
fin = np.minimum(1, (FIN - t) / .5)[:, None]; mix = V[:, None] * 1. + mu * fin + fx * fin
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x[act > .9] ** 2)) + 1e-9); print("con voz activa: voz %.1f, música %.1f, efectos %.1f dB" % (db(V), db(mu), db(fx)))
mix = mix / np.abs(mix).max() * .9
wavfile.write(D / "piloto_mezcla.wav", SR, (mix * 32767).astype(np.int16)); wavfile.write(D / "piloto_voces.wav", SR, (V / np.abs(V).max() * .9 * 32767).astype(np.int16))
json.dump({"duracion": round(FIN, 3), "narrador": mapa, "dialogos": dial}, open(D / "piloto_tiempos.json", "w"), indent=1); print("duración %.2f s (original %.2f)" % (FIN, DUR), dial)
