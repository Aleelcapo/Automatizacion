"""Pista completa del apicultor. uso: python3 mezcla_apicultor.py"""
from lib import *; from arma import pista
P = pista("apicultor"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, 1), (8.6, 1), (8.8, .1), (17.1, .1), (17.3, 1.), (26.6, .8), (26.8, .1), (31.2, .1), (31.4, .8), (33.4, .8), (33.6, .1), (36.6, .1), (36.8, .8), (47.6, .8), (47.8, .05), (56.9, .05), (57.1, .8), (FIN, 1)])
en = nivel([(0, .6), (8.6, .9), (8.8, 0), (17.1, 0), (17.3, 1.), (19.3, .15), (19.6, 0), (59.3, 0), (59.6, .5), (FIN, .5)]); v = R.standard_normal(N)
zum = sum(lp(((t * f * (1 + .02 * np.sin(2 * np.pi * r * t))) % 1) - .5, 1800) * (.6 + .4 * np.sin(2 * np.pi * r * 2.3 * t + r)) for f, r in ((205, .31), (232, .47), (251, .23)))
fx += (zum * en * .010 + bp(v, 300, 1200) * (.6 + .4 * np.sin(2 * np.pi * .13 * t)) * g * .017)[:, None]
def abeja(d, f0=215, f1=250): q = T(d); f = np.linspace(f0, f1, len(q)) * (1 + .03 * np.sin(2 * np.pi * 6 * q)); return lp((np.cumsum(f) / SR % 1) - .5, 3200)
def ahogo(d=.8): return bp(noise(d), 1200, 3600) * np.sin(np.pi * T(d) / d) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 27 * T(d)))
def sirena(d): q = T(d); f = 760 + 260 * np.sin(2 * np.pi * .7 * q); return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR), 1700) * np.minimum(1, q / d * 1.8)
put(fx, abeja(.9, 190, 300) * np.linspace(.4, 1, int(.9 * SR)), 0, .5); put(fx, squelch(), .84, .5); put(fx, boom(2., 100), .87, .85); put(fx, chime((2093,)), .87, .05); [put(fx, ahogo(), x, .3) for x in (2.9, 3.8, 6.6, 8.0)]
put(fx, whoosh(.8), 8.6, .32); [put(fx, latido(), x, .4) for x in np.concatenate([np.arange(9, 13, .55), np.arange(13.1, 17, .75)])]; put(fx, bp(noise(1.2), 300, 1100) * env(int(1.2 * SR), .8, .2), 13., .16); put(fx, boom(), 13.9, .45); put(fx, apagado(1.4), 14.4, .1); put(fx, boom(), 16., .36)
[put(fx, bp(noise(.16), 300, 1800) * env(int(.16 * SR), .01, .08), x, .4) for x in np.arange(17.4, 19.3, .4)]; put(fx, click(), 20.45, .7); put(fx, chime((1046, 1568)), 20.6, .07); put(fx, whoosh(.4), 22.6, .4); put(fx, clunk(), 22.95, .8); put(fx, click(), 22.97, .8); put(fx, siseo(.8), 23., .07); put(fx, boom(), 22.97, .5)
put(fx, whoosh(.8), 26.6, .3); put(fx, chime((784, 1046, 1318)), 27.6, .08); put(fx, respira()[:int(.9 * SR)], 27.6, .3); [put(fx, latido(), x, .3) for x in np.arange(28.5, 30, .6)]; put(fx, apagado(1.2), 30.4, .08)
[put(fx, np.sin(2 * np.pi * f * T(.1)) * env(int(.1 * SR), .005, .03), x, .07) for f, x in ((941, 31.9), (852, 32.1), (697, 32.3))]; put(fx, squelch(), 33.5, .2); put(fx, squelch(), 36.55, .2); put(fx, chime((784, 1046)), 37.2, .05); put(fx, clunk(), 40.8, .4); put(fx, boom(), 40.8, .35)
put(fx, boom(), 42., .45); [put(fx, click(), x, .24) for x in (43.2, 43.35, 43.5)]; [put(fx, latido(), x, .4) for x in np.arange(47.9, 51.5, .8)]; put(fx, boom(), 50., .5); put(fx, ahogo(), 50.4, .22); put(fx, boom(2.), 54.6, .45); put(fx, sirena(2.2), 56.3, .09); put(fx, clunk(), 58.2, .25); put(fx, respira()[:int(.9 * SR)], 58.3, .35); put(fx, chime((784, 1046)), 58.5, .06); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 100; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(.9, 8.6, A, B, (1., 1.3), 1.1, 1, 1200); P.bloque(8.7, 17.1, A, B, (.8, 1.), .8, 1, 950); P.bloque(17.2, 26.6, A, B, (1.1, 1.5), 1.3, 2, 1300); P.bloque(26.7, 41.7, Hh, B, (1., 1.1), .9, 1, 1400); P.bloque(41.8, 47.6, A, B, (.8, 1.1), .8, 1, 1000); P.bloque(47.7, 56.9, A, B, (.8, 1.), .7, 1, 950); P.bloque(57, FIN - 1.7, Hh, B, (1.1, 1.1), .9, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 27.4, 0), (76, 28.6, .2), (79, 57.4, -.2), (77, 58.4, 0), (72, 59.6, .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
