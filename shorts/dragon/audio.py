"""Música de fondo y efectos sintetizados (sin samples externos) -> fondo.wav"""
import numpy as np, wave
SR = 44100; D = 61.0; n = int(SR * D); t = np.arange(n) / SR
rng = np.random.default_rng(7)
def lp(x, a):  # filtro paso bajo de un polo
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def env(t0, att, dec):
    e = np.zeros(n); i0 = int(t0 * SR); ia = int(att * SR); idd = int(dec * SR)
    seg = np.concatenate([np.linspace(0, 1, max(ia, 1)), np.exp(-np.linspace(0, 6, idd))])
    e[i0:i0 + len(seg)] = seg[:n - i0]; return e
# dron grave en re menor con batido lento
drone = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .07 * t) * 2) * a for f, a in [(36.7, .5), (73.4, .3), (110.0, .12), (146.8, .06), (55.0, .1)])
drone *= .55 + .45 * np.sin(2 * np.pi * t / 8) ** 2
# pulso tipo latido que acelera
pulse = np.zeros(n); bt = 0.0
while bt < D - 1:
    for k, d in ((0, 0), (1, .22)):
        i0 = int((bt + d) * SR); L = int(.25 * SR)
        if i0 + L < n: pulse[i0:i0 + L] += np.sin(2 * np.pi * 50 * np.arange(L) / SR) * np.exp(-np.arange(L) / SR * 18) * (1 - .35 * k)
    bt += lerp if False else max(.62, 1.2 - bt / 60 * .5)
# notas altas tipo campana
bell = np.zeros(n)
for k, tt in enumerate(np.arange(0.3, D - 2, 2.6)):
    f = [587.3, 698.5, 880.0, 523.3, 659.3][k % 5]; i0 = int(tt * SR); L = int(2.5 * SR)
    if i0 + L < n: bell[i0:i0 + L] += np.sin(2 * np.pi * f * np.arange(L) / SR) * np.exp(-np.arange(L) / SR * 2.2) * .5
music = drone * .5 + pulse * .55 + bell * .12
# efectos: whoosh en cada corte, golpes en momentos clave
cuts = [2.5, 9.0, 13.3, 16.8, 20.4, 27.2, 28.6, 33.5, 39.8, 43.4, 51.8, 57.0]
noise = lp(rng.standard_normal(n), .08)
sfx = np.zeros(n)
for c in cuts:
    e = env(c - .35, .35, .4); sfx += noise * e * 1.6
for c, g in [(41.85, 1.0), (16.8, .6), (57.0, .8), (58.6, 1.0)]:   # golpe grave
    i0 = int(c * SR); L = int(1.5 * SR); k = np.arange(L) / SR
    if i0 + L < n: sfx[i0:i0 + L] += np.sin(2 * np.pi * (70 * np.exp(-k * 3) + 30) * k) * np.exp(-k * 3) * g * 1.4
# fuego: ruido rugoso
fe = env(41.8, .1, 1.6) * 1.2; sfx += lp(rng.standard_normal(n), .25) * fe * .9
out = music * .22 + sfx * .35
fade = np.ones(n); fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR)); fade[:int(.3 * SR)] = np.linspace(0, 1, int(.3 * SR))
out = np.tanh(out * fade * 1.2) * .9
w = wave.open('fondo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close(); print('ok')
