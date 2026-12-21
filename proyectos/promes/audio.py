"""Música original sintetizada + efectos + mezcla con la voz (ducking)."""
import json, wave, numpy as np

SR = 48000
ev = json.load(open('audio/events.json'))
END = ev['end']
N = int(SR * END)
rs = np.random.default_rng(7)
t_all = np.arange(N) / SR


def readwav(p):
    with wave.open(p) as f:
        a = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    return a


def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05):
    e = np.ones(n, np.float32); na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = max(1, min(na, n)); e[:na] = np.linspace(0, 1, na)
    nd = max(1, min(nd, n - na)); e[na:na + nd] = np.linspace(1, s, nd); e[na + nd:] = s
    if nr and s > 0: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lp(x, cutoff):
    # filtro paso bajo de un polo (aplicado 2 veces)
    a = np.exp(-2 * np.pi * cutoff / SR)
    from scipy.signal import lfilter
    y = lfilter([1 - a], [1, -a], x); return lfilter([1 - a], [1, -a], y).astype(np.float32)


def hp(x, cutoff):
    return (x - lp(x, cutoff)).astype(np.float32)


def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j0 = max(0, -i); i = max(0, i); n = min(len(x) - j0, len(buf) - i)
    buf[i:i + n] += x[j0:j0 + n] * g


def note(f):  # midi -> Hz
    return 440 * 2 ** ((f - 69) / 12)

# ---------------- música (A menor, 92 BPM, trap oscuro) ----------------
BPM = 92; beat = 60 / BPM; bar = 4 * beat
mus = np.zeros(N, np.float32)
prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (50, [50, 53, 57]), (52, [52, 56, 59])]  # Am F Dm E


def kick():
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 50 + 120 * np.exp(-tt * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-tt * 7)).astype(np.float32)


def clap():
    n = int(0.25 * SR); x = rs.standard_normal(n).astype(np.float32)
    x = hp(lp(x, 4000), 900); tt = np.arange(n) / SR
    e = np.exp(-tt * 25) + 0.6 * np.exp(-(tt - 0.012).clip(0) * 30) * (tt > 0.012)
    return x * e * 0.6


def hat(o=False):
    n = int((0.18 if o else 0.05) * SR); x = hp(rs.standard_normal(n).astype(np.float32), 7000)
    return x * np.exp(-np.arange(n) / SR * (14 if o else 70)) * 0.35


def bass808(f, dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * tt + 0.8 * np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 1.2)
    return np.tanh(x * 1.6).astype(np.float32) * 0.55 * env_adsr(n, 0.003, dur, 1.0, 0.05)


def pad(fs, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in fs:
        for d in (-0.12, 0.0, 0.11):
            fr = note(f + d)
            x += (2 * ((tt * fr) % 1) - 1) * 0.07
    x = lp(x, 1100)
    return x * env_adsr(n, 0.6, 0.1, 1.0, 0.6)


def bell(f, dur=0.9):
    n = int(dur * SR); tt = np.arange(n) / SR; fr = note(f)
    x = np.sin(2 * np.pi * fr * tt + 1.5 * np.exp(-tt * 6) * np.sin(2 * np.pi * fr * 3.5 * tt))
    return (x * np.exp(-tt * 4) * 0.22).astype(np.float32)

K, CL, H, HO = kick(), clap(), hat(), hat(True)
nbars = int(END / bar) + 2
mel = [76, 72, 74, 71]
for b in range(nbars):
    t0 = b * bar; root, ch = prog[b % 4]
    place(mus, pad(ch, bar + 0.6), t0, 0.9)
    intro = b < 1  # primer compás sin batería completa
    for k in [0, 1.5, 2.75] if not intro else [0]:
        place(mus, K, t0 + k * beat, 0.9)
    place(mus, bass808(note(root - 24), 1.4 * beat), t0, 1.0)
    place(mus, bass808(note(root - 24), 1.0 * beat), t0 + 2.5 * beat, 0.8)
    if not intro:
        for k in (1, 3): place(mus, CL, t0 + k * beat, 0.8)
        for i in range(8):
            place(mus, H, t0 + i * beat / 2, 0.8 if i % 2 == 0 else 0.5)
        if b % 2 == 1:  # redoble de hats
            for i in range(6): place(mus, H, t0 + 3 * beat + i * beat / 6, 0.45)
        place(mus, HO, t0 + 3.5 * beat, 0.5)
    place(mus, bell(mel[b % 4]), t0 + 0.5 * beat, 0.9)
    place(mus, bell(mel[b % 4] - 5), t0 + 2.0 * beat, 0.6)
# final: la música se abre y cae en el último corte
mus *= np.clip((END - t_all) / 1.2, 0, 1)

# ---------------- efectos ----------------
sfx = np.zeros(N, np.float32)


def whoosh(dur=0.35, up=True):
    n = int(dur * SR); x = rs.standard_normal(n).astype(np.float32); tt = np.linspace(0, 1, n)
    from scipy.signal import lfilter
    y = np.zeros(n, np.float32); bands = 24
    for i in range(bands):
        s, e = i * n // bands, (i + 1) * n // bands
        c = (400 + 5000 * (tt[s] if up else 1 - tt[s]))
        y[s:e] = hp(lp(x[s:e], c * 1.5), c * 0.5)
    return y * np.sin(np.pi * tt) ** 1.5 * 0.5


def boom():
    n = int(1.2 * SR); tt = np.arange(n) / SR
    f = 35 + 80 * np.exp(-tt * 12)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.5)
    nz = lp(rs.standard_normal(n).astype(np.float32), 1800) * np.exp(-tt * 9) * 0.8
    return np.tanh((x + nz) * 1.4).astype(np.float32) * 0.8


def stamp():
    n = int(0.5 * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 14) + lp(rs.standard_normal(n).astype(np.float32), 2500) * np.exp(-tt * 30)
    return np.tanh(x * 1.5).astype(np.float32) * 0.8


def pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (900 - 3000 * tt) * tt) * np.exp(-tt * 40) * 0.4).astype(np.float32)


def tick():
    n = int(0.03 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 200) * 0.25).astype(np.float32)


def gavel():
    n = int(0.4 * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 700 * tt) + 0.6 * np.sin(2 * np.pi * 1130 * tt)) * np.exp(-tt * 35)
    x += lp(rs.standard_normal(n).astype(np.float32), 3000) * np.exp(-tt * 80)
    x += 0.4 * np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 18)
    return x.astype(np.float32) * 0.9


def crowd(dur, level=1.0, cheer=False):
    n = int(dur * SR); x = rs.standard_normal(n).astype(np.float32)
    x = hp(lp(x, 2500), 250); tt = np.arange(n) / SR
    mod = 1 + 0.25 * np.sin(2 * np.pi * 0.7 * tt) + 0.15 * np.sin(2 * np.pi * 1.9 * tt)
    e = np.clip(tt / 0.25, 0, 1) * np.clip((dur - tt) / 0.25, 0, 1)
    if cheer: e = e * (0.6 + 0.6 * np.exp(-tt * 1.2))
    return x * mod * e * 0.22 * level


def buzz(dur=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 150 * tt)) * (np.sin(2 * np.pi * 12 * tt) > -0.2)
    return lp(x.astype(np.float32), 900) * 0.18 * env_adsr(n, 0.01, dur, 1, 0.05)


def siren(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 700 + 300 * np.sign(np.sin(2 * np.pi * 1.4 * tt))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return (lp(x.astype(np.float32), 2500) * 0.12 * np.clip(tt / 0.3, 0, 1) * np.clip((dur - tt) / 0.3, 0, 1)).astype(np.float32)


def horn(dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in (73, 110, 146.8):
        x += (2 * ((tt * f) % 1) - 1)
    return lp(x, 600) * 0.12 * env_adsr(n, 0.15, dur, 1, 0.4)


def jet(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = lp(rs.standard_normal(n).astype(np.float32), 900)
    return x * np.sin(np.pi * tt / dur) ** 2 * 0.35


def typing(dur):
    out = np.zeros(int(dur * SR), np.float32); t = 0
    while t < dur - 0.05:
        place(out, tick() * (0.6 + 0.6 * rs.random()), t, 0.9); t += 0.05 + 0.09 * rs.random()
    return out

# cortes -> whoosh suave
for i, s in enumerate(ev['shots'][1:], 1):
    place(sfx, whoosh(0.32), s['a'] - 0.2, 0.55)
# ambientes por escenario
for s in ev['shots']:
    d = s['b'] - s['a']
    if s['env'] == 'stadium': place(sfx, crowd(d + 0.2, 1.0, True), s['a'])
    if s['env'] == 'port': place(sfx, crowd(d, 0.3), s['a'])
    if s['env'] == 'party': place(sfx, crowd(d, 0.35), s['a'])
    if s['env'] == 'dataroom': place(sfx, typing(d), s['a'], 0.8)
envs = [s['env'] for s in ev['shots']]
sh = ev['shots']
for s in sh:
    if s['env'] == 'dubai':
        place(sfx, siren(s['b'] - s['a']), s['a'], 1.0); break
dub = [s for s in sh if s['env'] == 'dubai']
if len(dub) > 1: place(sfx, jet(dub[1]['b'] - dub[1]['a']), dub[1]['a'], 1.0)
ports = [s for s in sh if s['env'] == 'port']
place(sfx, horn(), ports[0]['a'] + 0.2, 1.0)
studios = [s for s in sh if s['env'] == 'studio']
place(sfx, buzz(0.6), studios[0]['a'] + 0.3, 1.0)
place(sfx, buzz(0.6), studios[-1]['a'] + 0.3, 1.0)
# gráficos
for g in ev['G']:
    t = g['t0'] + 2 / 30
    if g['k'] == 'stamp': place(sfx, stamp(), t, 1.0); place(sfx, boom(), t, 0.5)
    elif g['k'] == 'burst': place(sfx, boom(), t, 1.0)
    elif g['k'] == 'flash': place(sfx, whoosh(0.4, True), t - 0.3, 0.6)
    elif g['k'] == 'counter':
        for k in range(14): place(sfx, tick(), t + k * 0.05, 0.8)
        place(sfx, pop(), t + 0.7, 0.9)
    elif g['k'] == 'chip':
        place(sfx, pop(), t, 0.8)
        if g.get('text') in ('18 MESES', '6 AÑOS'): place(sfx, gavel(), t, 1.2)
        if g.get('gold'): place(sfx, boom(), t, 0.35)

# ---------------- mezcla ----------------
voz = readwav('voz/voz.wav')
voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
# ducking: envolvente de la voz
envv = np.abs(voz); envv = lp(envv, 6); envv = envv / (envv.max() + 1e-9)
duck = 1 - 0.62 * np.clip(envv * 4, 0, 1)
mix = voz * 1.0 + mus * 0.33 * duck + sfx * 0.55 * (1 - 0.3 * np.clip(envv * 4, 0, 1))
# normalización aproximada a -14 LUFS (pico/rms simple) y limitador suave
rms = np.sqrt(np.mean(mix[voz != 0] ** 2) if np.any(voz) else np.mean(mix ** 2))
mix = mix * (0.2 / rms)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = np.clip(mix, -0.98, 0.98)
st = np.stack([mix, mix], 1)
with wave.open('audio/mix.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', END)
