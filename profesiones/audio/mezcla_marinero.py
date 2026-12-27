"""Pista completa del marinero. uso: python3 mezcla_marinero.py"""
from lib import *; from arma import pista
P = pista("marinero"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, 1.2), (3, 1.), (6, 1.), (6.3, .25), (7.9, .25), (8.1, 1.), (24.3, .9), (24.5, .3), (27.5, .3), (27.7, .25), (32.7, .25), (32.9, 1.5), (35.6, 1.5), (35.8, .15), (44.8, .15), (45, .9), (49, 1.), (49.2, 1.5), (52.7, 1.4), (57.2, .8), (FIN, .7)])
fx += ((olas(N) * .7 + bp(R.standard_normal(N), 500, 1500) * .35 * (.5 + .5 * np.sin(2 * np.pi * .23 * t))) * g * .045)[:, None]
m = nivel([(0, .5), (6.2, .6), (8, .4), (14, .3), (24.4, .7), (27.6, .5), (32.7, .2), (35.7, 0), (45, .3), (49.1, .1), (52.8, .5), (57, .3), (FIN, .2)]); ph = 2 * np.pi * np.cumsum(38 + 6 * np.sin(2 * np.pi * .1 * t)) / SR
fx += (sum(np.sin(ph * h + h) / h for h in range(1, 7)) * m * .012)[:, None]
def campana(): q = T(1.8); return (np.sin(2 * np.pi * 830 * q) + .6 * np.sin(2 * np.pi * 1980 * q) + .3 * np.sin(2 * np.pi * 3300 * q)) * np.exp(-q * 3.4)
def sirena(d): q = T(d); return lp(sum(np.sign(np.sin(2 * np.pi * u * q)) * .3 for u in (110, 138.6)), 900) * env(len(q), .1, .4)
def jadeo(): return np.concatenate([bp(noise(.22), 900, 3400) * np.sin(np.pi * T(.22) / .22) * .7, np.zeros(int(.06 * SR)), bp(noise(.26), 500, 2000) * np.sin(np.pi * T(.26) / .26) * .6])
put(fx, whoosh(1.), 0, .5); put(fx, splash(2.2), .98, .9); put(fx, boom(), 1., .6); put(fx, burbujas(1.2, 18), 1.3, .2); [put(fx, campana(), x, .07) for x in (3., 3.5, 14.2, 14.7, 15.2)]
put(fx, sirena(1.6), 6.2, .16); put(fx, whoosh(.7), 6., .3); [put(fx, latido(), x, .26) for x in np.arange(11.2, 13.9, .7)]; put(fx, apagado(2.), 12.4, .05)
put(fx, whoosh(.8), 15.9, .45); put(fx, splash(1.), 16.85, .2); put(fx, boom(), 19.5, .3); put(fx, chime((784, 1046)), 19.7, .06); put(fx, whoosh(.5), 20.9, .24)
put(fx, sirena(1.4), 26.5, .1); [put(fx, clunk(), x, .16) for x in np.arange(26, 27.5, .22)]; put(fx, whoosh(.9), 28., .22); put(fx, chime((784, 1046)), 28.6, .06); put(fx, whoosh(1.6), 30.6, .2)
[put(fx, splash(1.), x, .26) for x in (33.1, 34., 34.9)]; [put(fx, jadeo(), x, .34) for x in np.arange(33., 39.2, .62)]; put(fx, siseo(1.4), 35.8, .06); [put(fx, tictac(1.4), x, .24) for x in (37., 39.7, 42.2)]
put(fx, boom(), 39.6, .3); [put(fx, latido(), x, .34) for x in (42.2, 43.1, 44.1)]; put(fx, boom(), 42.4, .3); put(fx, boom(), 45.1, .42); put(fx, clunk(), 48.2, .4); put(fx, boom(), 48.25, .45)
put(fx, splash(1.8), 49.1, .5); [put(fx, splash(.9), x, .2) for x in (50.2, 51.2, 52.1)]; put(fx, sirena(1.8), 52.8, .3); put(fx, clunk(), 53.95, .45); put(fx, chime((784, 1046)), 54.1, .06)
put(fx, splash(1.6), 55.8, .4); put(fx, burbujas(1., 20, (400, 1300)), 56.4, .12); put(fx, campana(), 57.6, .04); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 96; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 6.1, A, B, (1.1, 1.3), 1.1, 1, 1200); P.bloque(6.2, 14, A, B, (.8, 1.1), .9, 1, 1200); P.bloque(14.1, 24.4, A, B, (.9, 1.2), 1., 1, 1200); P.bloque(24.4, 32.8, A, B, (1., 1.4), 1.2, 2, 1300); P.bloque(32.9, 44.9, A, B, (.8, .9), .6, 0, 850); P.bloque(45, 52.7, A, B, (.9, 1.4), 1., 1, 1200); P.bloque(52.8, FIN - 1.7, Hh, B, (1., 1.1), .8, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 53.1, 0), (76, 54.2, .2), (79, 55.8, -.2), (77, 57., 0), (72, 58.4, .2), (69, 59.8, -.2))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
