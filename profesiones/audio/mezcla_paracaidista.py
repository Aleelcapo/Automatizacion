"""Pista completa del paracaidista. uso: python3 mezcla_paracaidista.py"""
from lib import *; from arma import pista
P = pista("paracaidista"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, 1.6), (1.6, 1.3), (4, 1.), (6.8, 1.1), (9.6, 1.4), (11.2, 1.5), (11.4, .3), (14.6, .3), (14.8, 1.2), (17.1, 1.4), (17.3, .7), (20.4, .7), (20.6, .25), (25.6, .3), (25.7, 2.), (27.2, 2.), (27.4, .3), (31.6, .3), (31.8, .12), (34.4, .15), (39.7, .3), (39.9, 1.), (41, .4), (43.6, .4), (43.7, 1.1), (48.5, 1.1), (48.7, .4), (53.2, .8), (53.4, 1.8), (54.3, 1.2), (54.7, .15), (FIN, .12)])
vv = R.standard_normal(N); fx += ((bp(vv, 300, 1800) * (.65 + .35 * np.sin(2 * np.pi * .8 * t) * np.sin(2 * np.pi * .31 * t)) + lp(vv, 200) * 2.2) * g * .055)[:, None]
def tela(d, f=11): q = T(d); return bp(noise(d), 200, 2200) * np.maximum(0, np.sin(2 * np.pi * np.cumsum(f + 3 * np.sin(q * 7)) / SR)) ** 4 * env(len(q), .05, .1) * 1.8
def abre(): return np.concatenate([siseo(.18) * .5, bp(noise(.7), 120, 2600) * np.exp(-T(.7) * 6) * 2.4])
for a, d, v in ((0, 1.7, .5), (1.7, 2.3, .6), (4, 2.8, .22), (6.85, 2.7, .4), (43.6, 2.6, .55), (46.2, 2.4, .22), (48.6, 3.8, .16), (39.8, 3.6, .2)): put(fx, tela(d), a, v)
put(fx, whoosh(1.2), 0, .5); put(fx, abre(), 1.6, .45); put(fx, boom(), 2.7, .5); [put(fx, latido(), q, .3) for q in np.arange(4.1, 6.8, .62)]
[put(fx, whoosh(d), q, v) for q, d, v in ((9.7, .8, .25), (10.4, .6, .3), (10.95, .45, .34), (11.1, .5, .26), (14.7, .7, .3), (15.4, .7, .3), (16.1, .7, .3), (20.3, .6, .2), (34.2, .6, .24))]
for i, q in enumerate(np.arange(11.9, 14.4, .28)): put(fx, click(), q, .3)
put(fx, boom(), 13.0, .34); put(fx, lp(noise(1.), 300) * np.sin(np.pi * T(1.)) * 2, 16.2, .3)
[put(fx, alarma(1), q, .06) for q in (18.2, 18.8, 19.4, 20.)]; put(fx, chime((784, 1046)), 20.8, .06)
put(fx, clunk(), 24.4, .7); put(fx, siseo(.5), 24.5, .24); put(fx, whoosh(.8), 24.6, .5); put(fx, boom(), 25.66, .5); put(fx, whoosh(1.4), 25.8, .5)
put(fx, clunk(), 28.9, .7); put(fx, siseo(.6), 29.1, .22); put(fx, abre(), 29.9, .8); put(fx, boom(), 30.05, .5); put(fx, chime((784, 1046)), 30.6, .06)
put(fx, squelch(), 31.6, .10); put(fx, squelch(), 34.2, .10); put(fx, boom(), 35.3, .45); [put(fx, alarma(2), q, .05) for q in (35.4, 36.3, 37.9, 38.8)]
put(fx, clunk(), 40., .6); put(fx, abre(), 40.2, .7); put(fx, chime((784, 1046)), 41.0, .05); put(fx, boom(), 43.7, .4)
[put(fx, latido(), q, .34) for q in np.arange(46.2, 52.8, .56)]; [put(fx, alarma(2), q, .06) for q in (49.4, 50.4, 51.2, 51.8, 52.3)]; put(fx, boom(2., 130), 52.9, .9)
put(fx, whoosh(.9), 53.2, .5); put(fx, clunk(), 53.6, .5); put(fx, abre(), 54.1, .9); put(fx, boom(), 54.3, .5); put(fx, respira()[:int(.9 * SR)], 55.7, .3); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 104; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 6.8, A, B, (1.1, 1.3), 1.1, 1, 1200); P.bloque(6.85, 17.1, A, B, (.8, 1.4), 1., 1, 1200); P.bloque(17.1, 25.6, A, B, (.9, 1.3), 1., 1, 1200); P.bloque(27.3, 34.3, A, B, (1.1, 1.4), 1.2, 2, 1300); P.bloque(34.4, 43.6, A, B, (.9, 1.2), 1., 1, 1200); P.bloque(43.6, 53.2, A, B, (1., 1.6), 1.2, 2, 1300); P.bloque(55.2, FIN - 1.7, Hh, B * 1.2, (.8, 1.1), .5, 0, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 55.3, 0), (76, 56.2, .2), (79, 57., -.2), (77, 58.2, 0), (72, 59.4, .2))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
