"""Voz sin silencios + efectos + música, todo sintetizado (sin muestras de terceros).
uso: python3 sonido.py <salida.wav>   Los tiempos siguen a src/plan.ts."""
import sys, subprocess, numpy as np
from silencios import tramos
SR = 48000; DUR = 79.5; N = int(SR * DUR); R = np.random.default_rng(14)
# tramos de la voz que se conservan (segundos del original): entre frases quedan ~0,2 s
KEEP = [(.12, 3.34), (3.96, 6.19), (6.62, 10.30), (10.73, 14.86), (15.27, 17.07), (17.32, 20.16)]
S2, S3, S4 = 3.2, 9.15, 13.25; E1 = 18.5  # E1: fin del arranque
S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18 = 17.9, 20.25, 24.05, 27.85, 31.4, 35.7, 40.1, 44.3, 49.95, 52.15, 58.8, 63.45, 67.1, 72.0
VOZ2 = 18.0  # dónde empieza la segunda grabación

T = lambda d: np.arange(int(d * SR)) / SR
def band(x, lo, hi, o=3):
    f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1e-3
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (lo / f) ** (2 * o)) / np.sqrt(1 + (f / hi) ** (2 * o)), len(x))
noise = lambda d: R.standard_normal(int(d * SR))
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def chirp(a, b, d, k=1.0): t = T(d); return np.sin(2 * np.pi * np.cumsum(a + (b - a) * (t / d) ** k) / SR)
def ad(d, a, dec): t = T(d); return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / dec)
class Bus:
    def __init__(s): s.x = np.zeros((2, N))
    def add(s, y, t, g=1.0, pan=0.0):
        i = int(t * SR); y = y[max(0, -i):]; i = max(i, 0); y = y[: max(0, N - i)]
        s.x[0, i:i + len(y)] += y * g * np.cos((pan + 1) * np.pi / 4) * 1.414; s.x[1, i:i + len(y)] += y * g * np.sin((pan + 1) * np.pi / 4) * 1.414
def reverb(x, d=2.2, lo=180, hi=4200):
    out = []
    for c in x:
        ir = band(noise(d) * np.exp(-T(d) * 6.9 / d), lo, hi); ir /= np.sqrt((ir ** 2).sum()); n = 1 << int(np.ceil(np.log2(N + len(ir))))
        out.append(np.fft.irfft(np.fft.rfft(c, n) * np.fft.rfft(ir, n), n)[:N])
    return np.array(out)
def curve(pts): return np.interp(np.arange(N) / SR, *zip(*pts))

# ---------- voz ----------
voice = np.zeros(N)
def poner(f, keep, t0):
    raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float); parts = []
    for a, b in keep:
        p = raw[int(a * SR):int(b * SR)].copy(); f_ = int(.025 * SR); p[:f_] *= np.linspace(0, 1, f_); p[-f_:] *= np.linspace(1, 0, f_); parts.append(p)
    v = np.concatenate(parts); v *= .16 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); i = int(t0 * SR); voice[i:i + len(v)] += v[: N - i]
poner("voz_intro.mp3", KEEP, 0); poner("voz_resto.mp3", tramos("voz_resto.mp3"), VOZ2)

# ---------- efectos ----------
fx, wet = Bus(), Bus()
def bubble(f, d): return chirp(f, f * R.uniform(1.5, 2.6), d) * ad(d, .004, d / 3.2)
def bubbles(bus, t0, t1, n, f0, f1, g):
    for t in R.uniform(t0, t1, n): bus.add(bubble(R.uniform(f0, f1), R.uniform(.03, .1)), t, g * R.uniform(.3, 1), R.uniform(-.5, .5))
def whoosh(d, bright=1.0):
    t = T(d); out = 0
    for i, (lo, hi) in enumerate([(120, 350), (350, 900), (900, 2200), (2200, 5200)]): out = out + band(noise(d), lo, hi) * np.exp(-((t - d * (.42 + i * .07)) / (d * (.2 - i * .02))) ** 2) * [2.2, 1.8, 1.3 * bright, .8 * bright][i]
    return norm(out)
def boom(f0, f1, d): return chirp(f0, f1, d, .5) * ad(d, .006, d / 4) + .25 * band(noise(d), 30, 160) * ad(d, .01, d / 6) * 3
def shell(): d = 3.0; return norm(band(noise(d), 24, 120) * ad(d, .03, .6) + .3 * band(noise(d), 60, 380) * ad(d, .015, .25))
def tick(f=2200): return (np.sin(2 * np.pi * f * T(.05)) + .5 * np.sin(2 * np.pi * f * 1.52 * T(.05))) * np.exp(-T(.05) / .006)

# lluvia: capa continua + gotas sueltas; en el mundo interior se escucha apagada
scene = curve([(0, 0), (.25, 1), (S3 - .3, 1), (S3 + .3, .12), (S4 - .3, .12), (S4 + .3, .4), (S5, .4), (S5 + .4, .08), (S8 - .3, .08), (S8 + .3, 1), (S9 - .3, 1), (S9 + .3, .07), (S12 - .3, .07), (S12 + .3, .28), (S13, .28), (S14, .07), (S15 - .3, .07), (S15 + .3, .42), (S17 - .3, .42), (S17 + .3, .04), (S18 - .3, .04), (S18 + .4, 1), (DUR, 1)])
for ch in (0, 1):
    fx.x[ch] += (norm(band(noise(DUR), 900, 8000, 2)) * .13 + norm(band(noise(DUR), 200, 1100, 2)) * .07) * (1 + .18 * np.sin(np.arange(N) / SR * 1.1 + ch)) * scene
for t in R.uniform(0, DUR - .1, 1800):
    f = R.uniform(1300, 4200); fx.add(chirp(f, f * .75, .025) * np.exp(-T(.025) / .006), t, R.uniform(.004, .022) * scene[int(t * SR)], R.uniform(-.9, .9))
wind = norm(band(noise(DUR), 90, 420)); fx.x += wind * .05 * scene * (1 + .6 * np.sin(np.arange(N) / SR * .8))
# plano 1: la bota tira, se despega y vuelve a caer
suck = norm(band(noise(.85), 180, 1500) * np.abs(band(noise(.85), 3, 16))) * np.linspace(.15, 1, int(.85 * SR)) ** 2
fx.add(suck, .15, .16); bubbles(fx, .3, 1.05, 34, 110, 330, .1)
fx.add(chirp(75, 380, .11, 2) * ad(.11, .01, .05), .98, .34); fx.add(norm(band(noise(.3), 300, 3500)) * ad(.3, .004, .06), 1.0, .2); bubbles(fx, 1.05, 1.9, 30, 400, 1100, .035)
fx.add(boom(85, 45, .5), 2.2, .34); fx.add(norm(band(noise(.8), 450, 6500)) * ad(.8, .008, .15), 2.2, .3); bubbles(fx, 2.25, 2.95, 40, 300, 1300, .05)
# artillería lejana
for t, g, p in [(3.75, .20, -.5), (6.0, .13, .6), (8.35, .24, .2), (10.2, .13, .5), (12.3, .16, -.3)]: wet.add(shell(), t, g, p)
# transiciones
fx.add(whoosh(.9, .7), S2 - .5, .15, -.1)
for s in (S3, S4): fx.add(whoosh(1.15), s - .62, .24); fx.add(boom(70, 34, 1.3), s + .02, .3); wet.add(whoosh(.8), s - .4, .1, .2)
# plano 2: "pasan días": tictac mientras cae y vuelve la luz
for i in range(12): fx.add(tick(1500 if i % 2 else 1900), S2 + 2.6 + i * .208, .06 * np.sin((i + .5) / 12 * np.pi) + .02, -.25 if i % 2 else .25)
for i in (0, 1): fx.add(whoosh(1.1, .3), S2 + 2.6 + i * 1.25, .06)
# plano 3: flechas, contador y golpe en "veinte mil"
for i in range(3): fx.add(whoosh(.7, 1.2), S3 + .28 + i * .12, .07, .7 - i * .2); fx.add(whoosh(.7, .8), S3 + .52 + i * .12, .05, -.7 + i * .2)
for u in 1 - (1 - np.linspace(0, 1, 18)) ** .45: fx.add(tick(2600), S3 + 1.15 + u * .9, .045, .1)
fx.add(boom(62, 36, 1.6), S3 + 1.9, .34); wet.add(tick(880), S3 + 1.9, .10)
# plano 4: termómetro que baja, agua que sube, latido
g = chirp(660, 300, 1.5) * np.sin(np.pi * T(1.5) / 1.5) ** 1.2 * (1 + .3 * np.sin(2 * np.pi * 7 * T(1.5))); wet.add(g, S4 + .25, .035, .35)
bubbles(fx, S4 + 2.7, S4 + 4.6, 95, 170, 620, .06); fx.add(norm(band(noise(2.0), 140, 900)) * np.sin(np.pi * T(2.0) / 2) ** 1.5, S4 + 2.7, .1)
for i in range(3):
    for dt, a in ((0, 1), (.17, .7)): fx.add(chirp(68, 42, .22) * ad(.22, .006, .06), S4 + 3.35 + i * .72 + dt, .4 * a)

# ---------- efectos de los planos 5 a 18 ----------
def heart(t, a=1.0):
    for dt, g_ in ((0, 1), (.17, .7)): fx.add(chirp(68, 42, .22) * ad(.22, .006, .06), t + dt, .36 * a * g_)
def knock(t, g_): fx.add(chirp(210, 165, .16) * ad(.16, .002, .035) + .5 * norm(band(noise(.16), 350, 1400)) * ad(.16, .001, .015), t, g_); wet.add(chirp(190, 150, .12) * ad(.12, .002, .03), t, g_ * .4)
def cloth(t, d, g_): fx.add(norm(band(noise(d), 700, 5000) * (.4 + np.abs(band(noise(d), 3, 14)) * 60)) * np.sin(np.pi * T(d) / d) ** .8, t, g_)
def zap(t, d, g_): fx.add(norm(band(np.sign(np.sin(2 * np.pi * 95 * T(d))) * (np.abs(band(noise(d), 8, 40)) * 40), 500, 4500)) * np.sin(np.pi * T(d) / d), t, g_, R.uniform(-.5, .5))
for s_ in (S5, S6, S7, S8, S9, S10, S11, S12, S14, S15, S17, S18): fx.add(whoosh(1.15), s_ - .62, .2); fx.add(boom(70, 34, 1.2), s_ + .02, .24); wet.add(whoosh(.8), s_ - .4, .08, R.uniform(-.4, .4))
for s_ in (S13, S16): fx.add(whoosh(.8, .6), s_ - .45, .13)
wet.add(chirp(240, 1500, 1.35) * np.sin(np.pi * T(1.35) / 1.35) * .5 + band(noise(1.35), 2500, 6000) * np.sin(np.pi * T(1.35) / 1.35) * .2, S5 + .35, .055)   # barrido
for dt in (.2, .85, 1.6, 2.5, 3.5): heart(S6 + dt, 1 - dt * .14)                                                        # el pulso se frena
fx.add(norm(band(noise(1.8), 90, 420) * np.abs(band(noise(1.8), 5, 18))) * np.sin(np.pi * T(1.8) / 1.8), S6 + .1, .12)
for t in S6 + 1.6 + R.beta(2, 1.4, 60) * 2.1: fx.add(tick(R.uniform(3200, 7000)), t, R.uniform(.006, .03), R.uniform(-.8, .8))   # escarcha
for i, dt in enumerate((.1, .4, .68, .98, 1.35, 1.85)): zap(S7 + dt, .16, .085 * (1 - i * .15))                         # nervio que se apaga
knock(S7 + 2.78, .42); knock(S7 + 3.12, .34)
fx.add(norm(band(noise(.4), 1800, 7000)) * np.sin(np.pi * T(.4) / .4), S8 + 1.43, .11); wet.add(shell(), S8 + 2.3, .2, .4)      # tachado
for dt, d in ((.35, .7), (1.0, .8), (1.85, .7), (2.5, .5)): fx.add(norm(band(np.sign(np.sin(np.cumsum(2 * np.pi * (55 + 40 * np.abs(band(noise(d), 1, 6)) * 20) / SR))), 260, 1500)) * np.sin(np.pi * T(d) / d) ** 1.3, S9 + dt, .05, -.2)   # cuero que cruje
for i in range(5): heart(S9 + 1.0 + i * .52, 1 - i * .17)
wet.add(sum(np.sin(2 * np.pi * f * T(3.6)) for f in (110, 116.5, 164)) * np.sin(np.pi * T(3.6) / 3.6), S10 + .5, .03); fx.add(norm(band(noise(.7), 900, 3000)) * np.sin(np.pi * T(.7) / .7), S10 + 3.4, .05); fx.add(boom(58, 34, 1.2), S10 + 3.75, .3)
fx.add(whoosh(1.3, .5), S11 + 1.9, .2); fx.add(boom(80, 38, 1.4), S11 + 2.72, .36); fx.add(norm(band(noise(1.7), 120, 900)) * np.minimum(T(1.7) / .3, 1) * np.exp(-T(1.7) / .9), S11 + 2.65, .15)
for i in range(4): heart(S11 + 2.8 + i * .37); zap(S11 + 2.9 + i * .33, .14, .07)
for dt in (1.62, 2.42): wet.add(sum(chirp(f, f * 1.02, .7) for f in (1175, 1245, 1760)) * ad(.7, .01, .14), S12 + dt, .045); cloth(S12 + dt - .2, .4, .07)          # roce que duele
for i in range(6): zap(S12 + 3.8 + i * .29, .12, .03)
cloth(S13 + .1, 1.1, .12); cloth(S13 + 1.0, .4, .06)
for i, dt in enumerate((2.85, 3.15, 3.45)): fx.add(chirp(520 + i * 90, 760 + i * 130, .09) * ad(.09, .004, .03), S14 + dt, .14, -.4 + i * .4); wet.add(tick(1300 + i * 200), S14 + dt, .07)
cloth(S14 + 1.0, .7, .08)
for dt in (4.75, 5.55): cloth(S14 + dt - .3, .6, .13)
for i in range(9): fx.add(tick(1500 if i % 2 else 1900), S14 + 4.5 + i * .19, .05, .3)
bubbles(fx, S14, S15, 14, 700, 1500, .03)
for i in range(11): cloth(S15 + .05 + i * .436, .4, .085 if i % 2 else .11)                                               # frotar
for i in range(7):
    d = .22; fx.add(norm(band(noise(d), 2200, 7500) * (.3 + np.abs(band(noise(d), 12, 40)) * 25)), S16 + .15 + i * .235, .05, -.2 + .05 * i)              # pluma
fx.add(boom(110, 48, .7), S16 + 2.45, .5); knock(S16 + 2.45, .4)
wet.add(chirp(620, 190, .85) * np.sin(np.pi * T(.85) / .85), S17 + .05, .05)
for u in np.linspace(0, 1, 46) ** .6: fx.add(tick(R.uniform(2200, 3200)), S17 + 1.2 + u * 2.8, .02 + .03 * u, R.uniform(-.6, .6))
fx.add(whoosh(1.4), S17 + 2.8, .12); fx.add(boom(60, 32, 1.9), S17 + 4.0, .4)
wet.add(shell(), S18 + .25, .28, -.5); wet.add(shell(), S18 + 1.25, .15, .6)
bubbles(fx, S18 + .9, S18 + 5.3, 210, 150, 560, .036); fx.add(norm(band(noise(5.0), 130, 850)) * np.sin(np.pi * T(5.0) / 5) ** 1.2, S18 + .6, .06)

# ---------- música: re menor, oscura y lenta ----------
mu = Bus(); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(f, d, cents): t = T(d); return sum(((f * 2 ** (c / 1200) * t + R.random()) % 1) * 2 - 1 for c in cents) / len(cents)
def pad(notes, t, d, g, hi=700):
    e = np.interp(T(d), [0, min(1.1, d * .35), d - 1.0, d], [0, 1, 1, 0])
    for i, m in enumerate(notes): mu.add(band(saw(hz(m), d, (-9, -3, 4, 10)), 60, hi, 2) * e, t, g / len(notes), [-.5, .5, 0, -.2][i % 4])
def pluck(m, t, g): d = .5; mu.add(band(saw(hz(m), d, (-5, 5)), 40, 900, 2) * ad(d, .008, .11), t, g)
def piano(m, t, g, pan=0):
    d = 3.2; t_ = T(d); y = sum(np.sin(2 * np.pi * hz(m) * k * np.sqrt(1 + 4e-4 * k * k) * t_) * np.exp(-t_ * (.9 + .55 * k)) / k ** 1.05 for k in range(1, 9)) * np.minimum(t_ / .006, 1); mu.add(y, t, g, pan)
pad([26, 38, 45], 0, S13 + 1, .34, 260); pad([26, 38, 45], S16, DUR - S16 + 1, .34, 260)                       # pedal de re
pad([50, 53, 57], 2.6, 4.4, .32, 1100); pad([46, 50, 53], 6.2, 3.8, .34, 1100)
pad([43, 50, 55, 58], S3 - .1, 4.9, .38, 1100); pad([45, 52, 57, 61], S4 - .1, 6.2, .42, 1300)
b = .3                                                         # pulso de cuerdas graves desde el mapa
for i in range(int((E1 - S3) / b)): pluck([31, 31, 31, 34][i // 4 % 4] if S3 + i * b < S4 - .05 else 33, S3 + i * b, (.17 if i % 4 == 0 else .10) * (1 + .5 * i * b / 9))
for m, t, p in [(69, .05, -.2), (65, 1.6, .2), (74, 3.22, -.2), (69, 5.4, .25), (65, 7.2, -.1), (62, S3, .2), (58, 11.1, -.2), (64, S4, .2), (61, 15.0, -.2), (57, 17.4, .1)]: piano(m, t, .12, p)
rise = norm(band(noise(1.6), 500, 5000)) * (T(1.6) / 1.6) ** 3; mu.add(rise, S5 - 1.7, .05)

# desarrollo: oscuro en el cuerpo, cálido con las medias, tensión en la cifra, final en re menor
for t, d, n_, g_, hi in [(S5 - .1, 2.8, [50, 53, 57], .32, 1100), (S6, 4.4, [46, 50, 53, 58], .34, 1100), (S7, 4.3, [43, 50, 55], .34, 1000), (S8, 4.0, [50, 53, 57], .3, 1000), (S9, 4.7, [46, 50, 55, 58], .38, 1200), (S10, 4.8, [45, 51, 57], .38, 1000), (S11, 4.7, [45, 52, 57, 61], .42, 1500), (S12, 3.6, [50, 53, 57, 62], .34, 1100), (S12 + 2.9, 3.4, [46, 50, 53], .34, 900),
    (S13 - .2, 3.2, [41, 53, 57, 60], .44, 1600), (S14 + .3, 3.6, [48, 52, 55, 60], .38, 1500), (S14 + 3.4, 3.9, [41, 53, 57, 60], .38, 1500), (S15, 2.9, [46, 53, 58, 62], .38, 1400), (S15 + 2.3, 3.0, [41, 53, 57, 60], .36, 1400), (S16, 4.2, [43, 50, 55, 58], .36, 1100), (S17, 5.2, [45, 52, 57, 61], .42, 1500), (S18 - .1, 4.6, [50, 53, 57], .34, 1000), (S18 + 3.3, 4.6, [38, 50, 53, 57, 62], .42, 1100)]: pad(n_, t, d, g_, hi)
def pulso(t0, t1, notas, g_, crece=0.):
    n = int((t1 - t0) / b)
    for i in range(n): pluck(notas[int(i / n * len(notas))], t0 + i * b, (g_ if i % 4 == 0 else g_ * .6) * (1 + crece * i / n))
pulso(S5, S8, [38, 34, 34, 31], .17); pulso(S9, S11 + 2.6, [34, 34, 33, 33], .18, .6); pulso(S11 + 2.7, S12, [33], .3)
pulso(S14, S16, [36, 41, 34, 41], .11); pulso(S16, S17, [31], .15); pulso(S17, S18, [33], .17, 1.0)
for m, t, p in [(69, S5 + .1, -.2), (65, S6 + .2, .2), (62, S6 + 2.4, -.2), (67, S7 + .3, .2), (58, S7 + 2.8, 0), (69, S8 + .2, -.2), (65, S8 + 2.0, .2), (70, S9 + .1, 0), (63, S10 + .4, -.2), (57, S10 + 3.75, .2), (69, S11 + .1, .1), (74, S12 + .2, -.2), (72, S12 + 1.1, .2), (69, S12 + 2.0, -.1), (65, S12 + 3.0, .2), (62, S12 + 4.4, 0),
    (72, S13 + .1, -.2), (77, S13 + .8, .2), (76, S13 + 1.6, 0), (72, S14 + .5, -.2), (67, S14 + 1.9, .2), (69, S14 + 3.5, 0), (72, S14 + 4.6, .2), (74, S15 + .2, -.2), (70, S15 + 1.2, .2), (69, S15 + 2.4, 0), (72, S15 + 3.4, .2), (67, S16 + .1, -.2), (62, S16 + 2.45, .1), (64, S17 + .1, .2), (61, S17 + 1.2, -.2), (57, S17 + 4.0, 0),
    (69, S18 + .1, -.2), (65, S18 + 1.7, .2), (64, S18 + 2.7, -.1), (62, S18 + 3.9, 0), (50, S18 + 3.9, 0), (57, S18 + 5.3, .2)]: piano(m, t, .12, p)

# ---------- mezcla ----------
music = mu.x + .55 * reverb(mu.x, 2.8); effects = fx.x + .18 * reverb(fx.x, 1.2) + wet.x * .6 + .9 * reverb(wet.x, 3.0, 40, 3000)
e = np.abs(voice); k = int(.02 * SR); e = np.convolve(e, np.ones(k) / k, "same"); duck = np.clip(e / .05, 0, 1); k = int(.16 * SR); duck = np.convolve(duck, np.hanning(k) / np.hanning(k).sum(), "same")
music *= .85 * (1 - .5 * duck); effects *= .95 * (1 - .42 * duck)
end = curve([(0, 1), (DUR - 1.6, 1), (DUR, 0)]); st = np.vstack([voice, voice])
mix = np.tanh((st + music + effects) * end * 1.05)
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); on = duck > .5
print("RMS con voz: voz", db(voice[on]), "| música", db(music[:, on]), "| efectos", db(effects[:, on]))
cel = lambda x: np.array([band(c, 300, 9000) for c in np.atleast_2d(x)])  # lo que reproduce un celular
print("Solo lo audible en celular: voz", db(cel(voice)[:, on]), "| música", db(cel(music)[:, on]), "| efectos", db(cel(effects)[:, on]))
def save(x, p): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", p], input=x.T.astype(np.float32).tobytes(), check=True)
save(mix, sys.argv[1])
for n_, a in zip(range(5, 19), (S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18)):
    m_ = np.zeros(N, bool); m_[int(a * SR):int((a + 2.2) * SR)] = 1; print(n_, "voz", db(voice[m_ & on]) if (m_ & on).any() else "-", "música", db(music[:, m_]), "efectos", db(effects[:, m_]))
