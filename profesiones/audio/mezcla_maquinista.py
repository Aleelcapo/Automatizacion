"""Pista completa del maquinista. uso: python3 mezcla_maquinista.py"""
from lib import *; from arma import pista
P = pista("maquinista"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, .8), (1.6, 1.5), (1.75, .3), (3.2, .3), (3.3, .8), (6, .8), (6.2, .35), (15.4, .35), (15.6, .9), (28.4, .9), (30.6, .8), (30.75, .3), (46.7, .4), (46.8, .8), (48.3, .5), (54, .8), (55.1, 1.5), (56.6, .6), (57.9, .1), (58.1, .12), (FIN, .1)])
rit = np.maximum(0, np.sin(2 * np.pi * np.cumsum(nivel([(0, 3.6), (16, 3.6), (56, 1.2), (FIN, .5)])) / SR)) ** 6
fx += ((lp(R.standard_normal(N), 150) * 4 + bp(R.standard_normal(N), 180, 700) * .4 * (.3 + rit)) * g * .06)[:, None]
def tren(d): q = T(d); e = np.minimum(1, q / .06) * np.minimum(1, (d - q) / .25); return sum(np.sign(np.sin(2 * np.pi * f * q)) * .25 + np.sin(2 * np.pi * f * 2 * q) * .15 for f in (311, 370, 415, 494)) * e * .35
def chilla(d): q = T(d); return (np.sin(2 * np.pi * np.cumsum(2900 + 260 * np.sin(2 * np.pi * 5 * q) + 90 * noise(d).cumsum() / 90) / SR) * .3 + bp(noise(d), 2400, 6200) * .5) * env(len(q), .15, .4)
def campana(n): q = T(.36); b = (np.sin(2 * np.pi * 880 * q) + .5 * np.sin(2 * np.pi * 2093 * q)) * np.exp(-q * 9); return np.tile(b, n)
put(fx, lp(tren(1.8), 2600), .0, .5); put(fx, whoosh(1.4), .6, .5); put(fx, boom(), 1.7, .4); put(fx, campana(4), 1.75, .10); put(fx, boom(), 3.3, .3); put(fx, whoosh(.6), 5.95, .24)
put(fx, clunk(), 8.75, .5); put(fx, chilla(.7), 8.8, .12); put(fx, whoosh(.6), 9.25, .24); r = T(2.8); put(fx, np.sin(2 * np.pi * np.cumsum(180 + 60 * r) / SR) * env(len(r), .1, .1) * .3, 11.8, .10); put(fx, boom(), 14.6, .36)
put(fx, clunk(), 16.95, .7); put(fx, siseo(1.4) * np.exp(-T(1.4) * 1.5), 16.95, .22); put(fx, boom(1.), 16.95, .4); put(fx, lp(tren(2.4), 2400), 18.0, .34); put(fx, lp(tren(1.6), 1500), 20.35, .13); put(fx, squelch(), 20.9, .10); put(fx, squelch(), 24.25, .10)
put(fx, chilla(3.), 24.4, .20); put(fx, chilla(1.4), 27.2, .10); put(fx, lp(tren(1.2), 900), 28.9, .14); [put(fx, latido(), q, .36) for q in np.arange(28.6, 35, .7)]
def arr(d=1.): q = T(d); return (np.sin(2 * np.pi * 92 * q) + .5 * np.sin(2 * np.pi * 184 * q)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * q))) * env(len(q), .02, .06) * .6 + bp(noise(d), 300, 1400) * .15
for q, d in ((31.8, .8), (33.9, .9)): put(fx, click(), q, .5); put(fx, arr(d), q + .05, .20)
put(fx, lp(tren(1.4), 700), 32.8, .14); put(fx, whoosh(.6), 34.9, .26); put(fx, boom(), 35.2, .36); put(fx, campana(5), 35.3, .06); put(fx, clunk(), 37.8, .4); put(fx, whoosh(.8), 39.6, .2); put(fx, whoosh(.9), 43.4, .26); put(fx, chime((784, 1046)), 44.3, .06)
put(fx, lp(tren(1.5), 1800), 46.8, .24); [put(fx, clunk(), q, .14) for q in np.arange(46.9, 48.3, .2)]; put(fx, boom(1.8, 130), 48.95, .7); put(fx, bp(noise(1.2), 900, 5000) * np.exp(-T(1.2) * 4), 48.95, .3); put(fx, chime((784, 1046)), 51., .06)
put(fx, clunk(), 53.6, .5); [put(fx, clunk(), q, .16) for q in np.arange(54.1, 55, .2)]; put(fx, lp(tren(1.1), 2600), 54.1, .4); put(fx, boom(2.4, 150), 55.15, 1.); put(fx, bp(noise(1.6), 700, 6000) * np.exp(-T(1.6) * 3), 55.15, .55); [put(fx, chime((q, q * 1.5)), 55.3 + i * .13, .03, .4) for i, q in enumerate((2400, 3100, 1900, 2700))]; put(fx, siseo(1.6) * np.exp(-T(1.6)), 56.4, .12)
put(fx, campana(10), 58.1, .05); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 96; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 6.1, A, B, (1.1, 1.1), 1., 1, 1200); P.bloque(6.1, 15.5, A, B, (.8, 1.1), .9, 1, 1200); P.bloque(15.5, 28.5, A, B, (1.1, 1.4), 1.2, 2, 1300); P.bloque(28.5, 35, A, B, (.7, .9), .4, 0, 950); P.bloque(35.1, 46.7, A, B, (.9, 1.2), 1., 1, 1200); P.bloque(46.8, 55.1, A, B, (1.1, 1.6), 1.2, 2, 1300); P.bloque(56.7, FIN - 1.7, Hh, B, (.9, 1.1), .6, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 56.8, 0), (76, 57.6, .2), (69, 59., -.2), (72, 60., .2))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
