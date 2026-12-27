"""Pista completa del camionero. uso: python3 mezcla_camionero.py"""
from lib import *; from arma import pista
P = pista("camionero"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, 1.6), (1.6, 1.4), (4, .8), (7.4, .8), (7.6, 1.2), (10.9, 1.1), (11.1, .3), (13.7, .4), (13.8, 1.2), (15.6, 1.2), (15.8, .7), (17.7, .6), (17.9, .35), (24.9, .4), (25.1, 1.1), (27, 1.1), (27.2, .55), (31.2, .55), (31.4, 1.), (34.6, 1.), (34.8, .08), (39.2, .08), (39.3, 1.1), (42.5, 1.4), (45.4, .5), (45.9, .0), (46.1, 1.1), (48.4, .7), (50.3, .7), (50.4, 1.3), (54.8, 1.6), (54.95, .1), (FIN, .03)])
f = nivel([(0, 62), (13.8, 78), (19, 78), (19.2, 46), (22, 44), (22.5, 104), (25, 96), (42.5, 88), (45.4, 34), (46, 80), (54.8, 104), (FIN, 40)]); ph = 2 * np.pi * np.cumsum(f) / SR
fx += (((sum(np.sin(ph * h + h) / h for h in range(1, 9)) * .35 * (.75 + .25 * np.sin(ph * .25))) + lp(R.standard_normal(N), 260) * 2.6 + bp(R.standard_normal(N), 700, 2600) * .3) * g * .045)[:, None]
def bocina(d): q = T(d); return lp(sum(np.sign(np.sin(2 * np.pi * u * q)) * .3 for u in (185, 233, 277)), 1900) * env(len(q), .04, .2)
def goma(d): q = T(d); return (bp(noise(d), 900, 2400) * .6 + np.sin(2 * np.pi * np.cumsum(780 + 90 * np.sin(2 * np.pi * 7 * q)) / SR) * .25) * env(len(q), .1, .25)
def grava(d): q = T(d); c = (R.uniform(0, 1, len(q)) > .994) * R.uniform(.3, 1, len(q)); return (np.convolve(c, np.exp(-T(.012) * 420) * np.sin(2 * np.pi * 900 * T(.012)), "same") * 1.6 + bp(noise(d), 200, 1800) * .8 + lp(noise(d), 120) * 3) * env(len(q), .03, .5)
put(fx, goma(1.2), .1, .3); put(fx, whoosh(1.2), .7, .6); put(fx, boom(), 1.7, .4); [put(fx, alarma(2), q, .07) for q in (2.9, 3.4, 14.2, 15.)]
[put(fx, clunk(), q, .6) for q in (5.15, 5.6, 6.0)]; put(fx, boom(), 6.5, .3); put(fx, goma(1.), 9.6, .14); put(fx, whoosh(.6), 10.8, .26)
[put(fx, siseo(d), q, v) for q, d, v in ((11.2, 1.4, .18), (13.1, .5, .16))]; put(fx, bp(noise(2.6), 300, 1100) * env(int(2.6 * SR), .4, .4), 11.2, .12); put(fx, boom(), 12.6, .3); put(fx, goma(1.2), 13.9, .16)
put(fx, clunk(), 16.4, .5); put(fx, boom(), 16.7, .3); put(fx, clunk(), 19.1, .8); put(fx, arranque(1.6), 20.6, .14); put(fx, clunk(), 22.45, .8); put(fx, bp(noise(1.4), 100, 700) * np.maximum(0, np.sin(2 * np.pi * 24 * T(1.4))) * env(int(1.4 * SR)), 23.5, .5)
put(fx, click(), 25.2, .7); [put(fx, click(), q, .3) for q in np.arange(25.4, 27, .31)]; put(fx, bocina(1.), 26.3, .5); put(fx, squelch(), 27.6, .1); put(fx, squelch(), 31., .1); put(fx, bocina(.8), 31.4, .16)
put(fx, chime((784, 1046)), 33.2, .07); put(fx, whoosh(.7), 34.5, .3); put(fx, goma(.8), 39.6, .14); put(fx, goma(.8), 41.2, .18); put(fx, boom(1.8, 120), 42.5, .8); put(fx, grava(1.4), 42.5, .55); put(fx, grava(2.), 43.55, .42); put(fx, siseo(1.), 45.2, .2)
put(fx, whoosh(.9), 47.8, .4); put(fx, boom(), 46.1, .4); put(fx, goma(1.2), 50.6, .2); [put(fx, latido(), q, .34) for q in np.arange(51, 54.6, .6)]; put(fx, goma(1.4), 53.3, .26); put(fx, boom(2.4, 130), 54.9, .9); put(fx, grava(1.4), 54.9, .3); put(fx, siseo(1.6) * np.exp(-T(1.6)), 56.4, .16); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 100; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 7.5, A, B, (1.1, 1.3), 1.1, 1, 1200); P.bloque(7.5, 15.6, A, B, (.8, 1.3), 1., 1, 1200); P.bloque(15.7, 25, A, B, (.8, 1.1), .9, 1, 1200); P.bloque(25, 34.6, A, B, (1., 1.3), 1.1, 2, 1300); P.bloque(34.7, 39.2, Hh, B, (.8, 1.), .7, 1, 1300); P.bloque(39.3, 45.6, A, B, (1.1, 1.6), 1.3, 2, 1300); P.bloque(46.1, 54.8, A, B, (.9, 1.6), 1.1, 2, 1200); P.bloque(56.9, FIN - 1.7, Hh, B * 1.2, (.8, 1.1), .5, 0, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 56.9, 0), (76, 57.7, .2), (69, 58.8, -.2), (72, 60., .2))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
