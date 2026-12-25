"""Música original sintetizada + efectos + mezcla con la voz (ducking) para "La muerte súbita".
Salida: audio/mix.wav (48 kHz estéreo, largo exacto del video)."""
import json, wave, os, numpy as np
from scipy.signal import lfilter

SR = 48000
END = 2002 / 30
N = int(SR * END)
rs = np.random.default_rng(11)
os.makedirs('audio', exist_ok=True)


def readwav(p):
    with wave.open(p) as f:
        sr, ch = f.getframerate(), f.getnchannels()
        a = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    if ch == 2: a = a.reshape(-1, 2).mean(1)
    if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a).astype(np.float32)
    return a


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = lfilter([1 - a], [1, -a], x); return lfilter([1 - a], [1, -a], y).astype(np.float32)


def hp(x, fc): return (x - lp(x, fc)).astype(np.float32)


def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j0 = max(0, -i); i = max(0, i); n = min(len(x) - j0, len(buf) - i)
    buf[i:i + n] += x[j0:j0 + n] * g


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def seg(a, b):  # envolvente 0/1 con rampas de 0.3 s
    t = np.arange(N) / SR
    return np.clip(np.minimum((t - a) / 0.3 + 1, (b - t) / 0.3 + 1), 0, 1).astype(np.float32)


# ---------------- instrumentos ----------------
def piano(m, dur=1.8, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** (k - 1)) * np.exp(-t * (2.2 + k * 0.9)) for k in range(1, 6))
    att = np.minimum(1, t / 0.004)
    return (x * att * v * 0.35).astype(np.float32)


def pad(ms, dur, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for m in ms:
        for d in (-0.08, 0.08):
            f = hz(m) * 2 ** (d / 12); x += (2 * ((f * t) % 1) - 1).astype(np.float32)
    x = lp(x, 1200) / (len(ms) * 2)
    e = np.minimum(1, np.minimum(t / 0.8, (dur - t) / 0.8)).clip(0)
    return (x * e * v * 0.5).astype(np.float32)


def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR; f = 48 + 110 * np.exp(-t * 32)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)).astype(np.float32)


def snare():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return (hp(rs.standard_normal(n).astype(np.float32), 1500) * np.exp(-t * 16) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.4).astype(np.float32)


def hat():
    n = int(0.06 * SR); t = np.arange(n) / SR
    return (hp(rs.standard_normal(n).astype(np.float32), 7000) * np.exp(-t * 70) * 0.35).astype(np.float32)


def boom(dur=2.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = 38 + 60 * np.exp(-t * 6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + lp(rs.standard_normal(n).astype(np.float32), 300) * np.exp(-t * 3) * 0.6).astype(np.float32)


def heartbeat():
    n = int(0.6 * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for off, g in ((0, 1.0), (0.22, 0.7)):
        tt = np.clip(t - off, 0, None); x += (np.sin(2 * np.pi * (45 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18) * (t >= off) * g).astype(np.float32)
    return lp(x, 400)


def beep(f=1000, dur=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t / 0.004, (dur - t) / 0.01)) * 0.3).astype(np.float32)


def whoosh(dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR; x = rs.standard_normal(n).astype(np.float32)
    x = hp(lp(x, 2500), 300); e = np.sin(np.pi * t / dur) ** 2
    return (x * e * 0.5).astype(np.float32)


def ball_kick():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 120 * t) * np.exp(-t * 40) + hp(rs.standard_normal(n).astype(np.float32), 800) * np.exp(-t * 60) * 0.7).astype(np.float32)


def whistle(dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t / 0.02, (dur - t) / 0.05))
    return (x * 0.22).astype(np.float32)


def crowd_bed():  # murmullo continuo de estadio
    x = rs.standard_normal(N).astype(np.float32)
    x = lp(hp(x, 250), 1800)
    mod = 1 + 0.25 * lp(rs.standard_normal(N).astype(np.float32), 0.6) * 40
    return (x * mod * 0.12).astype(np.float32)


def roar(dur=3.5):
    n = int(dur * SR); t = np.arange(n) / SR
    x = lp(hp(rs.standard_normal(n).astype(np.float32), 300), 3000)
    e = np.minimum(1, t / 0.15) * np.exp(-np.clip(t - 0.8, 0, None) * 1.1)
    return (x * e * 0.9).astype(np.float32)


# ---------------- música ----------------
mus = np.zeros(N, np.float32)
BPM = 84; beat = 60 / BPM; bar = 4 * beat
prog = [(50, [62, 65, 69]), (46, [58, 62, 65]), (53, [60, 65, 69]), (48, [60, 64, 67])]  # Dm Bb F C
prog_sad = [(50, [62, 65, 69]), (46, [58, 62, 65]), (41, [57, 60, 65]), (45, [57, 61, 64])]  # Dm Bb F A

# A) 0–22.8 épico: pads + bajo + batería
t0 = 0.0; i = 0
while t0 < 22.8:
    root, ch = prog[i % 4]
    place(mus, pad(ch, bar + 0.6, 0.9), t0); place(mus, pad([root - 12], bar, 0.8), t0)
    for b in range(4):
        tb = t0 + b * beat
        if tb >= 22.8: break
        place(mus, kick(), tb, 0.8 if b in (0, 2) else 0.0)
        if b in (1, 3): place(mus, snare(), tb, 0.45)
        for h in range(2): place(mus, hat(), tb + h * beat / 2, 0.5)
        place(mus, piano(ch[b % 3] + 12, 0.9, 0.45), tb)
    t0 += bar; i += 1
place(mus, boom(), 13.4, 0.9)  # golazo
# B) 22.8–28.5 tensión: pulso grave
t0 = 22.8
while t0 < 28.4:
    place(mus, kick(), t0, 0.35); place(mus, pad([50, 51], 0.7, 0.4), t0); t0 += beat
place(mus, pad([50, 53, 56], 5.6, 0.5), 22.8)
# C) 28.5 caída: boom + silencio
place(mus, boom(3.5), 28.5, 1.0)
# D) 31.3–36.4 alivio
place(mus, pad([62, 65, 69], 2.6, 0.6), 31.3); place(mus, pad([60, 65, 69], 2.6, 0.6), 33.8)
for k, m in enumerate([74, 72, 69, 72, 74, 77]): place(mus, piano(m, 1.5, 0.45), 31.4 + k * 0.85)
# E) 36.5–50 tristeza: piano lento
t0 = 39.1; i = 0
while t0 < 50.0:
    root, ch = prog_sad[i % 4]
    place(mus, pad(ch, 2 * beat * 2 + 0.6, 0.55), t0)
    place(mus, piano(root, 3.0, 0.7), t0)
    for k, m in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]): place(mus, piano(m, 2.0, 0.42), t0 + k * beat)
    t0 += 4 * beat; i += 1
place(mus, boom(3), 43.3, 0.6)  # "muere"
# F) 50.1–61.6 cálido / esperanza
t0 = 50.1; i = 0
warm = [(50, [62, 65, 69]), (53, [60, 65, 69]), (48, [60, 64, 67]), (46, [58, 62, 65])]
while t0 < 61.6:
    root, ch = warm[i % 4]
    place(mus, pad(ch, bar + 0.6, 0.7), t0); place(mus, pad([root - 12], bar, 0.6), t0)
    for b in range(4):
        place(mus, piano(ch[b % 3] + 12, 1.4, 0.45), t0 + b * beat)
        if i >= 2: place(mus, kick(), t0 + b * beat, 0.35 if b in (0, 2) else 0)
    t0 += bar; i += 1
# G) 61.6–fin: final con todo y cierre
place(mus, pad([62, 65, 69, 74], 5.2, 0.9), 61.6); place(mus, pad([38], 5.2, 0.8), 61.6)
for k, m in enumerate([74, 77, 81, 79, 77, 74]): place(mus, piano(m, 2.2, 0.5), 61.7 + k * 0.7)
place(mus, boom(3), 64.7, 0.8)
place(mus, piano(50, 3.0, 0.8), 64.7); place(mus, piano(62, 3.0, 0.6), 64.7)

# ---------------- efectos ----------------
sfx = np.zeros(N, np.float32)
stadium = [(0, 22.8, 1.0), (22.8, 36.5, 0.8), (50.1, 52.7, 0.6), (55.4, 57.6, 0.6), (61.6, END, 0.7)]
bed = crowd_bed()
amb = np.zeros(N, np.float32)
for a, b, g in stadium: amb += seg(a, b) * g
amb *= np.where((np.arange(N) / SR > 28.6) & (np.arange(N) / SR < 33.1), 0.35, 1.0).astype(np.float32)  # silencio tenso tras la caída
sfx += bed * amb
for t in (2.35, 13.55, 56.02): place(sfx, ball_kick(), t, 0.9)
for t, g in ((2.72, 0.8), (15.58, 1.0), (16.4, 0.6), (19.7, 0.6), (35.3, 0.55), (64.9, 0.5)): place(sfx, roar(), t, g)
place(sfx, whistle(), 22.95, 0.9)
place(sfx, lp(rs.standard_normal(int(1.2 * SR)).astype(np.float32), 900) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3) * 0.5, 30.4)  # murmullo de susto
for k in range(4): place(sfx, heartbeat(), 36.6 + k * 0.62, 0.9 - k * 0.12)
place(sfx, beep(1000, 0.6), 38.45, 0.9)
fl = beep(1000, 0.65)
for k in range(12): place(sfx, beep(1000, 0.1), 39.15 + k * 0.51, 0.5)  # monitor 118 bpm
tb = 45.9
while tb < 50.0:
    place(sfx, beep(900, 0.08), tb, 0.45); tb += 0.35 + 0.6 * abs(np.sin(tb * 3.1))
for k in range(6): place(sfx, heartbeat(), 46.0 + k * 0.7, 0.5)
cuts = [4.4, 6.55, 8.5, 11.4, 13.4, 14.7, 16.3, 19.6, 21.4, 22.8, 27.1, 28.5, 31.2, 33.1, 35.2, 36.5, 39.1, 41.5, 45.8, 50.2, 52.7, 55.4, 57.6, 61.6]
for c in cuts: place(sfx, whoosh(), c - 0.22, 0.35)

# ---------------- mezcla ----------------
voz = readwav('voz/voz.wav')
v = np.zeros(N, np.float32); v[:min(N, len(voz))] = voz[:N]
venv = lp(np.abs(v), 6) * 6
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25 + 1e-6), 0, 1)
mus = mus / (np.abs(mus).max() + 1e-6) * 0.45 * duck
sfx = sfx / (np.abs(sfx).max() + 1e-6) * 0.5 * (1 - 0.3 * (duck < 0.9))
fade = np.minimum(1, np.minimum(np.arange(N) / (0.3 * SR), (N - np.arange(N)) / (0.8 * SR))).astype(np.float32)
L = (v * 1.0 + mus * 0.98 + sfx * 1.02) * fade
R = (v * 1.0 + mus * 1.02 + sfx * 0.98) * fade
peak = max(np.abs(L).max(), np.abs(R).max()); L /= peak / 0.95; R /= peak / 0.95
out = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open('audio/mix.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(out.tobytes())
print('ok', N / SR)
