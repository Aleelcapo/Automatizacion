"""Pista completa del guardaparques. uso: python3 mezcla_guardaparques.py"""
from lib import *; from arma import pista
P = pista("guardaparques"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
MON = [(0, 1), (7.2, 1), (7.4, .1), (13.3, .1), (13.5, 1), (41.2, 1), (41.4, .1), (49, .1), (49.2, 1), (51.7, 1), (51.9, .05), (57.4, .05), (57.6, .8), (FIN, .8)]
g = nivel(MON); v = R.standard_normal(N)
gr = np.sin(2 * np.pi * 4300 * t) * np.maximum(0, np.sin(2 * np.pi * 21 * t)) * (np.sin(2 * np.pi * .8 * t) > -.2); gr2 = np.sin(2 * np.pi * 3650 * t) * np.maximum(0, np.sin(2 * np.pi * 15 * t + 1)) * (np.sin(2 * np.pi * .57 * t + 2) > .1)
fx += ((lp(gr, 6000) * .5 + lp(gr2, 6000) * .4) * .011 * g + bp(v, 260, 1000) * (.6 + .4 * np.sin(2 * np.pi * .13 * t)) * g * .022)[:, None]
def cascabel(d): q = T(d); return bp(noise(d), 3200, 8500) * (np.maximum(0, np.sin(2 * np.pi * 52 * q)) ** 2) * env(len(q), .08, .2)
def hojas(d=.3): return bp(noise(d), 900, 4500) * env(int(d * SR), .02, .16) * (1 + (R.uniform(0, 1, int(d * SR)) > .98) * 3)
def helice(d): q = T(d); return lp(noise(d), 260) * (np.maximum(0, np.sin(2 * np.pi * 11 * q)) ** 3) * 6 + bp(noise(d), 300, 1400) * .25
put(fx, cascabel(.9), 0, .5); put(fx, whoosh(.3), .72, .9); put(fx, squelch(), .88, .7); put(fx, boom(2., 100), .9, .9); put(fx, hojas(.5), 1.2, .5); put(fx, cascabel(1.2), 1.4, .18); put(fx, respira()[:int(.8 * SR)], 2.5, .2)
put(fx, whoosh(.8), 7.2, .35); [put(fx, latido(), x, .4) for x in np.arange(7.6, 15, .72)]; put(fx, burbujas(2., 26, (200, 600)), 7.6, .14); [put(fx, boom(), x, .3) for x in (9.4, 10.5, 11.1)]; put(fx, siseo(1.4), 11.1, .05)
[put(fx, hojas(), x, .3) for x in np.arange(15.4, 18.3, .42)]; put(fx, cascabel(1.6), 16.4, .22); put(fx, whoosh(.3), 17.2, .3); put(fx, click(), 19.2, .4); put(fx, chime((1568, 2093)), 19.7, .05); put(fx, click(), 20.1, .5); put(fx, clunk(), 20.6, .2); put(fx, boom(), 21.7, .3)
put(fx, hojas(), 25.6, .3); put(fx, hojas(), 25.95, .3); put(fx, chime((784, 1046)), 26.6, .05); put(fx, click(), 29.96, .7); put(fx, clunk(), 30.02, .25); put(fx, cascabel(1.8), 33.9, .2); put(fx, boom(), 34.4, .42); put(fx, clunk(), 34.42, .4)
put(fx, boom(), 36.4, .4); [put(fx, click(), x, .16) for x in np.arange(36.8, 39.1, .083)]; put(fx, bp(noise(.7), 3000, 7000) * env(int(.7 * SR), .02, .5), 39.4, .1); put(fx, boom(2.), 41.38, .65); put(fx, squelch(), 42., .4); put(fx, squelch(), 42.5, .4); put(fx, apagado(1.4), 43.6, .07)
[put(fx, clunk(), x, .2) for x in (45.25, 45.4, 45.55)]; put(fx, siseo(.8), 45.3, .06); put(fx, bp(noise(.6), 300, 1300) * env(int(.6 * SR), .2, .1), 46.1, .35); put(fx, boom(2.), 47.8, .5); [put(fx, latido(), x, .4) for x in (47., 47.9, 48.7)]
put(fx, whoosh(.8), 51.7, .3); put(fx, chime((784, 1046)), 52.5, .08); put(fx, burbujas(3., 20, (500, 1400)), 52.2, .07); put(fx, chime((1046, 1318)), 54.2, .06); put(fx, helice(FIN - 56.6) * np.linspace(.2, 1, int((FIN - 56.6) * SR))[:len(T(FIN - 56.6))], 56.6, .24); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 94; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(.9, 7.2, A, B, (1., 1.3), 1., 1, 1200); P.bloque(7.3, 13.3, A, B, (.8, 1.1), .8, 1, 950); P.bloque(13.4, 36.1, A, B, (1., 1.3), 1.1, 1, 1200); P.bloque(36.2, 41.2, A, B, (.9, 1.2), .8, 2, 1200); P.bloque(41.4, 49, A, B, (.8, .9), .7, 1, 900); P.bloque(49.1, 57.4, Hh, B, (.9, 1.1), .9, 1, 1400); P.bloque(57.5, FIN - 1.7, Hh, B, (1.1, 1.), .7, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 52.4, 0), (76, 53.4, .2), (79, 54.4, -.2), (77, 57.8, 0), (72, 59.4, .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
