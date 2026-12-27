"""Pista completa del minero. uso: python3 mezcla_minero.py"""
from lib import *; from arma import pista
P = pista("minero"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
cueva = nivel([(0, .4), (11.3, .5), (11.5, .15), (13.5, .5), (36.4, .5), (36.6, .15), (43, .15), (43.2, .5), (46.1, .1), (57, .1), (59.7, .1), (60, .05), (62.6, .05), (62.9, .3), (FIN, .3)])
fx += ((lp(R.standard_normal(N), 110) * 4 + bp(R.standard_normal(N), 180, 420) * .5) * cueva * .05)[:, None]
def eco(x, g=.45, d=.23): y = np.zeros(len(x) + int(1.4 * SR)); [y.__setitem__(slice(int(i * d * SR), int(i * d * SR) + len(x)), y[int(i * d * SR):int(i * d * SR) + len(x)] + (lp(x, 2600 / (i + 1)) if i else x) * g ** i) for i in range(5)]; return y
def rocas(d, dens=16):
    x = temblor(d) * 1.2
    for s in R.uniform(0, d - .3, int(d * dens)): n = int(.22 * SR); i = int(s * SR); x[i:i + n] += (lp(noise(.22), R.uniform(300, 1500)) * np.exp(-T(.22) * 26) * R.uniform(1, 4))[:len(x) - i]
    return x
def gota(): q = T(.16); return np.sin(2 * np.pi * np.cumsum(900 + 1500 * q / .16) / SR) * np.exp(-q * 34)
def taladro(d): q = T(d); return (bp(noise(d), 300, 2600) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 17 * q))) + np.sin(2 * np.pi * 74 * q) * .5) * env(len(q), .3, .05)
put(fx, rocas(1.9), 0, .85); put(fx, boom(2.4, 120), 1.55, 1.1); put(fx, rocas(1.5, 9), 1.8, .5); put(fx, rocas(3.6, 5), 3.3, .3); put(fx, lp(noise(1.8), 700) * env(int(1.8 * SR), .2, .9), 6.7, .4)
[put(fx, click(), x, .5) for x in (7.45, 7.75, 8.55, 8.8)]; put(fx, boom(2.), 7.8, .36); put(fx, boom(), 10., .4); put(fx, whoosh(1.4), 11.2, .34)
[put(fx, eco(gota()), x, .07) for x in (9., 10.7, 14.9, 18.7, 29.2, 31.4, 43.6, 44.9, 45.7, 64.2)]; [put(fx, eco(click()), x, .4) for x in (14.1, 14.5, 14.9)]
[put(fx, clunk(), x, .3) for x in (19., 19.5, 20.45, 21.1, 22.)]; [put(fx, clunk(), x, .24) for x in (22.9, 23.15, 23.4)]; put(fx, chime((784, 1046)), 24., .05); [put(fx, eco(click()), x, .6) for x in (27.15, 27.75)]
[put(fx, bp(noise(.22), 900, 3200) * env(int(.22 * SR), .05, .1), x, .10) for x in np.arange(28.8, 32.2, .63)]; put(fx, boom(), 32.5, .4); [put(fx, clunk(), x, .3) for x in np.arange(32.9, 34.5, .2)]
put(fx, boom(2.), 36.6, .3); put(fx, whoosh(1.8), 39.8, .3); put(fx, boom(), 41.7, .4); [put(fx, tictac(1.8), 43.2, .3)]; [put(fx, latido(), x, .26) for x in (45., 45.8)]
put(fx, taladro(1.75), 46., .34); put(fx, boom(1.8, 130), 47.7, .8); put(fx, rocas(.8, 14), 47.7, .4); put(fx, chime((784, 1046)), 49.6, .07); put(fx, chime((1046, 1318)), 51.6, .05)
put(fx, taladro(1.6), 52.8, .14); put(fx, arranque(2.), 55.1, .12); put(fx, bp(noise(2.7), 200, 900) * env(int(2.7 * SR), .3, .4), 57.1, .10); [put(fx, clunk(), x, .16) for x in np.arange(57.3, 59.6, .46)]
ap = sum(np.pad(bp(noise(.03), 900, 4200) * np.exp(-T(.03) * 160) * R.uniform(.4, 1), (int(x * SR), int(1.6 * SR) - int(x * SR)))[:int(1.63 * SR) - 2] for x in R.uniform(0, 1.5, 130)); put(fx, ap * env(len(ap), .1, .7), 59.8, .5); put(fx, whoosh(1.4), 61.3, .16); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 88; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 6.7, A, B, (1.1, 1.3), 1.1, 1, 1200); P.bloque(8.5, 18.5, A, B, (.7, 1.), .7, 1, 1000); P.bloque(18.6, 32.3, A, B, (.9, 1.1), 1., 1, 1200); P.bloque(32.4, 43, A, B, (.8, 1.), .8, 1, 1000); P.bloque(43.1, 46, A, B * 1.3, (.6, .7), .2, 0, 700); P.bloque(48.4, 59.7, Hh, B, (.9, 1.3), 1., 1, 1500); P.bloque(59.8, FIN - 1.7, Hh, B, (1.2, .9), .7, 1, 1800)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 49.6, 0), (76, 50.6, .2), (79, 51.6, -.2), (77, 59.9, 0), (79, 60.7, .2), (84, 61.7, 0), (76, 63.4, -.2), (72, 65., .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
