# Sound for the first 20 s of "El Maracanazo": synthetic voice (gain only) + an original festive score
# (batucada + brass fanfare, a Rio bossa sketch for the aerial, the band's "victory song" at the end) + SFX
# (crowd roar, flash whoosh, scoreboard flips, newspaper spin). Music bed -10 LU under the voice, SFX -6 dB standard,
# master -15 LUFS, true peak <= -1.2 dBTP, exactly 618 frames at 30 fps.
import os, json
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, st, dbg, rng, pan, place, fades, lp, hp, bp, make_ir, convolve_st, integrated, momentary_max, true_peak, read_wav, write_wav, colored, smooth_noise, phase
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FPS, TOTAL = 30, 618
DUR = TOTAL / FPS; N = ns(DUR); fr = lambda f: f / FPS; F = I.m2f
R = rng(1950)
def _r(): return rng(int(R.integers(1 << 30)))
WORDS = json.load(open(os.path.join(ROOT, "voice", "words_20s.json")))
FLASH = fr(85)

tr = {}
def add(name, x, t, p=0.0, g=1.0):
    if name not in tr: tr[name] = np.zeros((2, N))
    place(tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

Q = 0.5  # quarter at 120 bpm
def batucada(t0, t1, vel=0.6):
    """surdo on 2 (big) and 1 (small), caixa sixteenths, tamborim syncopation"""
    t = t0; k = 0
    while t < t1:
        bar = k % 4
        add("surdo", I.timpani(F(36 if bar % 2 else 31), vel * 0.8, _r(), dur=0.6), t, -0.1)
        for s in range(4):
            add("caixa", I.snare(vel * (0.55 if s == 0 else 0.3), _r(), dur=0.12, snappy=1.2), t + s * Q / 4, 0.15)
        if bar in (0, 2): add("tamb", I.brush(vel * 0.6, _r(), dur=0.1), t + Q * 0.75, 0.4)
        t += Q; k += 1

FAN = [(0, 1, 67), (1, 0.5, 72), (1.5, 0.5, 72), (2, 1, 76), (3, 0.5, 74), (3.5, 0.5, 72), (4, 1.5, 79), (6, 2, 76)]
def fanfare(t0, vel=0.7, tr_=0):
    for (b, d, m) in FAN:
        for j, iv in enumerate((0, -4, -7)):
            add("brass", I.brass(F(m + iv + tr_), d * Q * 0.92, vel * (1 if j == 0 else 0.6), _r(), "horn", scoop=-14), t0 + b * Q + 0.003 * j, 0.25 - 0.2 * j)
        add("tuba", I.brass(F(m - 24 + tr_), d * Q * 0.6, vel * 0.7, _r(), "tuba"), t0 + b * Q, -0.1)

# ---- hook: batucada + crowd-fanfare, cut on the flash with a hit
batucada(0.0, FLASH - 0.05, 0.65)
fanfare(0.25, 0.55)
cut = np.ones(N); cut[ns(FLASH - 0.02):] = 0
for k in tr: tr[k] *= cut[None, :]
for m in [48, 60, 64, 67, 72]: add("stab", I.brass(F(m), 0.25, 0.8, _r(), "stab"), FLASH, (m - 62) / 20)
add("cym", I.cymbal(0.45, _r(), dur=1.4), FLASH)
# ---- aerial Rio: bossa sketch (plucked guitar comping + vibes melody), 85 -> 298
bos = [[48, 55, 59, 64], [50, 57, 60, 65], [43, 53, 59, 62], [48, 55, 59, 64]]
t = FLASH + 0.25; k = 0
while t < fr(296):
    c = bos[(k // 2) % 4]
    add("pluck", I.pluck(F(c[0] - 12), 0.6, _r(), dur=0.9), t, -0.05)
    for off in (0.25, 0.75, 1.25):
        for mm in c[1:]: add("pluck", I.pluck(F(mm), 0.25, _r(), dur=0.35, bright=0.55), t + off * Q * 2 / 2, 0.2)
    t += 2 * Q; k += 1
for i, (tt, m) in enumerate([(3.4, 76), (3.9, 79), (4.4, 81), (5.6, 79), (6.6, 76), (7.4, 74), (8.0, 72)]):
    add("vibes", I.vibes(F(m), 0.45, _r(), dur=1.2, damp=0.8), tt, -0.25)
# ---- players + scoreboard 298 -> 467: light march, stabs on the score flips
batucada(fr(298), fr(467), 0.45)
for tt in (fr(384), fr(423)):
    for m in [55, 60, 64, 67]: add("stab", I.brass(F(m), 0.18, 0.7, _r(), "stab"), tt, (m - 60) / 20)
add("glock", I.glock(F(84), 0.5, _r(), dur=1.0), fr(342))
# ---- newspaper: drum roll into a hit on "campeón"
for tt, v in I.snare_roll(fr(470), fr(509), 0.15, 0.7, _r()): add("caixa", I.snare(v, _r(), dur=0.12, buzz=True), tt)
for m in [48, 60, 64, 67, 72]: add("stab", I.brass(F(m), 0.3, 0.85, _r(), "stab"), fr(509), (m - 62) / 20)
add("cym", I.cymbal(0.4, _r(), dur=1.2), fr(509))
# ---- the band rehearses the victory song (diegetic, a bit brassier), 529 -> end
fanfare(fr(531), 0.75, 0)
batucada(fr(531), DUR, 0.5)
end = np.ones(N); a = ns(DUR - 0.25); end[a:] = np.linspace(1, 0, N - a)
TARGET = {"surdo": -3, "caixa": -8, "tamb": -12, "brass": 0, "tuba": -4, "stab": -2, "cym": -12, "pluck": -3, "vibes": -2, "glock": -5}
hall = make_ir(1.1, 7, pre=0.015, hf=1.5)
dry = np.zeros((2, N)); wet = np.zeros((2, N))
for k, x in tr.items():
    if not np.any(x): continue
    x = x * dbg(-20 + TARGET.get(k, -6) - integrated(x)); dry += x; wet += 0.18 * x
music = hp(dry + 0.6 * convolve_st(wet.mean(0), hall), 30, 2) * end[None, :]

# ---- SFX
sfx = np.zeros((2, N))
def ev(t, x, lvl_lu, Lv, p=0.0, kind="event"):
    if isinstance(x, tuple): x = x[0]
    x = np.asarray(x, float); x = pan(x, p) if x.ndim == 1 else x
    cur = momentary_max(x) if kind == "event" else integrated(x)
    place(sfx, x * dbg(Lv + lvl_lu - 6.0 + 6.0 - cur - 6.0), t)   # bridge balance written as lvl, then -6 dB standard

v, sr = read_wav(os.path.join(ROOT, "voice", "voice_20s.wav")); vm = v.mean(0) if v.ndim == 2 else v
voice = np.zeros(N); voice[: min(N, len(vm))] = vm[:N]; voice = st(voice); Lv = integrated(voice)
roar = G.applause(FLASH + 0.3, _r(), people=60)
babble = G.babble(FLASH + 0.3, _r(), 140, 1.1, rate=5.0, active=0.9)
ev(0.0, fades(np.asarray(roar if not isinstance(roar, tuple) else roar[0]), 0.05, 0.25), -10, Lv, 0, "bed")
ev(0.0, fades(np.asarray(babble if not isinstance(babble, tuple) else babble[0]), 0.05, 0.25), -14, Lv, 0, "bed")
ev(FLASH - 0.12, G.whoosh(0.5, _r(), peak=0.3), -12, Lv)
ev(FLASH, G.breeze(fr(298) - FLASH, _r(), 1.0, gust=0.25), -20, Lv, 0, "bed")
ev(fr(232), G.applause(fr(298) - fr(232), _r(), people=80), -16, Lv, 0, "bed")
ev(fr(298), G.applause(fr(467) - fr(298), _r(), people=80), -19, Lv, 0, "bed")
for tt in (fr(382), fr(421)):
    for j in range(5): ev(tt + j * 0.035, G.clink(_r(), f0=900 + 140 * j, dur=0.05), -16, Lv, 0.2)
ev(fr(468), G.whoosh(0.85, _r(), peak=0.55, f_lo=500, f_hi=3000), -12, Lv)
ev(fr(529), G.applause(DUR - fr(529), _r(), people=50), -21, Lv, 0, "bed")
sfx = hp(sfx, 25, 2)

def duck_curve(depth=-3.0):
    ctrl = 1000; nc = int(DUR * ctrl) + 2; va = np.zeros(nc)
    for w in WORDS: va[max(0, int((w["s"] - 0.08) * ctrl)): int((w["e"] + 0.12) * ctrl)] = 1
    env = np.zeros(nc); e = 0.0; ka, kr = 1 - np.exp(-1 / 70), 1 - np.exp(-1 / 450)
    for i in range(nc): e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth * env)
music *= dbg(duck_curve())[None, :]
music *= dbg(Lv - 10.0 - integrated(music))
mix = voice + music + sfx
g = dbg(-15.0 - integrated(mix)); voice, music, sfx, mix = voice * g, music * g, sfx * g, mix * g
pk = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max()
if pk > dbg(-1.2):
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0); n = mix.shape[1]
    pkk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, dbg(-1.2) / np.maximum(pkk, 1e-12)); gr = ndimage.minimum_filter1d(gr, 289, mode="nearest"); gr = ndimage.uniform_filter1d(gr, 289, mode="nearest")
    mix *= np.minimum(gr, 1.0)[None, :]
write_wav(os.path.join(ROOT, "mix_20s.wav"), mix)
print(f"mix {integrated(mix):.1f} LUFS, TP {true_peak(mix):.1f} dBTP | voice {integrated(voice):.1f} music {integrated(music):.1f} sfx {integrated(sfx):.1f}, {N / SR:.3f} s")
