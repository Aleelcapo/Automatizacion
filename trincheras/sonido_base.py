"""Herramientas de sonido: voz, efectos y música sintetizados (sin muestras de terceros). Se inicia con iniciar(duración)."""
import json, subprocess, numpy as np
SR = 48000; R = np.random.default_rng(14); N = 0
def iniciar(dur):
    global DUR, N, fx, wet, mu, voice
    DUR = dur; N = int(SR * dur); fx, wet, mu = Bus(), Bus(), Bus(); voice = np.zeros(N); return fx, wet, mu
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

def poner(f, t0=0.):
    keep = json.load(open(f[:-4] + '.json'))['tramos']
    raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float); parts = []
    for a, b in keep:
        p = raw[int(a * SR):int(b * SR)].copy(); f_ = int(.025 * SR); p[:f_] *= np.linspace(0, 1, f_); p[-f_:] *= np.linspace(1, 0, f_); parts.append(p)
    v = np.concatenate(parts); v *= .16 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); i = int(t0 * SR); voice[i:i + len(v)] += v[: N - i]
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

def blip(f, d): return chirp(f, f * 1.5, d) * ad(d, .002, d / 3)
def crunch(d): return norm(band(noise(d), 300, 2600) * ad(d, .01, d / 3))
def heart(t, a=1.0):
    for dt, g_ in ((0, 1), (.17, .7)): fx.add(chirp(68, 42, .22) * ad(.22, .006, .06), t + dt, .36 * a * g_)
def knock(t, g_): fx.add(chirp(210, 165, .16) * ad(.16, .002, .035) + .5 * norm(band(noise(.16), 350, 1400)) * ad(.16, .001, .015), t, g_); wet.add(chirp(190, 150, .12) * ad(.12, .002, .03), t, g_ * .4)
def cloth(t, d, g_): fx.add(norm(band(noise(d), 700, 5000) * (.4 + np.abs(band(noise(d), 3, 14)) * 60)) * np.sin(np.pi * T(d) / d) ** .8, t, g_)
def zap(t, d, g_): fx.add(norm(band(np.sign(np.sin(2 * np.pi * 95 * T(d))) * (np.abs(band(noise(d), 8, 40)) * 40), 500, 4500)) * np.sin(np.pi * T(d) / d), t, g_, R.uniform(-.5, .5))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(f, d, cents): t = T(d); return sum(((f * 2 ** (c / 1200) * t + R.random()) % 1) * 2 - 1 for c in cents) / len(cents)
def pad(notes, t, d, g, hi=700):
    e = np.interp(T(d), [0, min(1.1, d * .35), d - 1.0, d], [0, 1, 1, 0])
    for i, m in enumerate(notes): mu.add(band(saw(hz(m), d, (-9, -3, 4, 10)), 60, hi, 2) * e, t, g / len(notes), [-.5, .5, 0, -.2][i % 4])
def pluck(m, t, g): d = .5; mu.add(band(saw(hz(m), d, (-5, 5)), 40, 900, 2) * ad(d, .008, .11), t, g)
def piano(m, t, g, pan=0):
    d = 3.2; t_ = T(d); y = sum(np.sin(2 * np.pi * hz(m) * k * np.sqrt(1 + 4e-4 * k * k) * t_) * np.exp(-t_ * (.9 + .55 * k)) / k ** 1.05 for k in range(1, 9)) * np.minimum(t_ / .006, 1); mu.add(y, t, g, pan)
b = .3
def pulso(t0, t1, notas, g_, crece=0.):
    n = int((t1 - t0) / b)
    for i in range(n): pluck(notas[int(i / n * len(notas))], t0 + i * b, (g_ if i % 4 == 0 else g_ * .6) * (1 + crece * i / n))

def paso(t, g_=.24): fx.add(whoosh(1.15), t - .62, g_ * .85); fx.add(boom(70, 34, 1.2), t + .02, g_); wet.add(whoosh(.8), t - .4, .08, R.uniform(-.4, .4))
def suave(t): fx.add(whoosh(.8, .6), t - .45, .13)
def pluma(t, d=.22, g_=.05): fx.add(norm(band(noise(d), 2200, 7500) * (.3 + np.abs(band(noise(d), 12, 40)) * 25)), t, g_)
def vidrio(t, g_=.09, f=2100): wet.add(sum(np.sin(2 * np.pi * f * k * T(.7)) * np.exp(-T(.7) / (.16 / k)) for k in (1, 1.52, 2.31)), t, g_, R.uniform(-.4, .4)); fx.add(tick(f * 1.3), t, g_)
def capa(lo, hi, g_, sc, vel=.8):
    c = curve(sc)
    for ch in (0, 1): fx.x[ch] += norm(band(noise(DUR), lo, hi, 2)) * g_ * (1 + .4 * np.sin(np.arange(N) / SR * vel + ch * 1.3)) * c
def motor(t, d, g_, pan0=-.8, pan1=.8):
    f = np.interp(T(d), [0, d], [96, 82]); ph = 2 * np.pi * np.cumsum(f) / SR; y = band(np.tanh(3 * np.sin(ph)) + .7 * np.sign(np.sin(ph * 1.013)) + .5 * np.sin(ph * 3.02), 60, 1800) * (1 + .25 * np.sin(ph / 8)) * np.sin(np.pi * T(d) / d) ** 1.2; y = norm(y); w = np.linspace(pan0, pan1, len(y)); i = int(t * SR); y = y[:N - i]; w = w[:N - i]
    fx.x[0, i:i + len(y)] += y * g_ * np.cos((w + 1) * np.pi / 4) * 1.414; fx.x[1, i:i + len(y)] += y * g_ * np.sin((w + 1) * np.pi / 4) * 1.414
def tono(t, d, notas, g_): wet.add(sum(np.sin(2 * np.pi * f * T(d)) for f in notas) * np.sin(np.pi * T(d) / d), t, g_)
def mezclar(salida, cortes):
    music = mu.x + .55 * reverb(mu.x, 2.8); effects = fx.x + .18 * reverb(fx.x, 1.2) + wet.x * .6 + .9 * reverb(wet.x, 3.0, 40, 3000)
    e = np.abs(voice); k = int(.02 * SR); e = np.convolve(e, np.ones(k) / k, "same"); duck = np.clip(e / .05, 0, 1); k = int(.16 * SR); duck = np.convolve(duck, np.hanning(k) / np.hanning(k).sum(), "same")
    music *= .85 * (1 - .5 * duck); effects *= .95 * (1 - .42 * duck)
    end = curve([(0, 1), (DUR - 1.6, 1), (DUR, 0)]); st = np.vstack([voice, voice])
    mix = np.tanh((st + music + effects) * end * 1.05)
    db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); on = duck > .5; cel = lambda x: np.array([band(c, 300, 9000) for c in np.atleast_2d(x)])
    print("RMS con voz: voz", db(voice[on]), "| música", db(music[:, on]), "| efectos", db(effects[:, on])); print("En celular: voz", db(cel(voice)[:, on]), "| música", db(cel(music)[:, on]), "| efectos", db(cel(effects)[:, on]))
    for i, (a, b_) in enumerate(zip(cortes, cortes[1:])): x = slice(int(a * SR), int(b_ * SR)); print(i + 1, "voz", db(voice[x]), "música", db(music[:, x]), "efectos", db(effects[:, x]), end=" | ")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", salida], input=mix.T.astype(np.float32).tobytes(), check=True)
def cortes(f, nombre):
    import re; return [float(x) for x in re.search(nombre + r" = \[([^\]]+)\]", open(f).read()).group(1).split(",")]

def musica(C, prog, sem=7, g=.4, pulsos=(), hi=1200, motivo=.12, bajo=.32):
    """Colchón + piano sobre una progresión. prog: [(segundo, [notas midi]), ...]; el bajo es la nota más grave una octava abajo."""
    r = np.random.default_rng(sem); P_ = prog + [(C[-1], None)]
    for (t, n), (t2, _) in zip(P_, P_[1:]):
        d = t2 - t + 1.0; pad(n, t - .2 if t else 0, min(d, DUR - t), g, hi); pad([n[0] - 24, n[0] - 12], max(0, t - .1), min(d, DUR - t), bajo, 260)
        x = t + .1; k = 0
        while x < t2 - .5: piano(int(r.choice(n[1:])) + (12 if r.random() < .75 else 24), x, motivo * (1 if k == 0 else .8), r.uniform(-.3, .3)); x += float(r.choice([1.2, 1.5, 1.8, 2.1])); k += 1
    for a, b_, nn, gg, cr in pulsos: pulso(a, b_, nn, gg, cr)
def latidos(t0, t1, por_min, a=.9, fin=None):
    t = t0
    while t < t1: heart(t, a); t += 60 / (por_min if fin is None else np.interp(t, [t0, t1], [por_min, fin]))
def respiro(t, d=1.2, g_=.06): fx.add(band(noise(d), 400, 2400) * np.sin(np.pi * T(d) / d) ** 2, t, g_)
def mar(sc, g_=.1): capa(90, 700, g_, sc, .9); capa(700, 3600, g_ * .28, sc, 1.5)
def explosion(t, g_=.6, pan=0): g_ *= .42; wet.add(shell(), t, g_, pan); fx.add(boom(70, 24, 2.2), t, g_ * .8, pan); fx.add(norm(band(noise(1.4), 200, 3000)) * ad(1.4, .004, .22), t, g_ * .4, pan)
def silbido(t, d=.5, g_=.05): fx.add(chirp(1500, 500, d) * np.sin(np.pi * T(d) / d), t, g_)
def golpe(t, g_=.4): fx.add(boom(95, 42, .8), t, g_); knock(t, g_ * .7)
def pop_(t, f=700, g_=.07): wet.add(chirp(f, f * 1.04, .4) * ad(.4, .006, .12), t, g_, R.uniform(-.4, .4))
def sirena(t, d, g_=.04): y = np.sin(2 * np.pi * np.cumsum(430 + 170 * np.sin(2 * np.pi * T(d) / 3.2)) / SR); wet.add(band(np.tanh(2 * y), 300, 2500) * np.sin(np.pi * T(d) / d) ** .5, t, g_)
def baja(t, d=1.5, a=460, b_=140, g_=.06): wet.add(chirp(a, b_, d) * np.sin(np.pi * T(d) / d), t, g_)
