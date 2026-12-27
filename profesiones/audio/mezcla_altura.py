"""Pista completa del trabajador de altura. uso: python3 mezcla_altura.py"""
from lib import *; from arma import pista
P = pista("altura"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, 1.3), (11.1, 1.), (11.3, .1), (15.4, .1), (15.6, 1.1), (20, 1.), (20.2, .5), (24.8, .5), (25, 1.), (31.2, 1.), (31.4, .1), (37.9, .1), (38.1, .5), (45.6, .5), (45.8, 1.2), (50, 1.2), (50.2, .1), (54.6, .1), (54.8, .6), (FIN, .8)])
v = R.standard_normal(N); fx += (bp(v, 240, 900) * (.55 + .45 * np.sin(2 * np.pi * .17 * t) * np.sin(2 * np.pi * .06 * t + 1)) * g * .045 + lp(v, 160) * nivel([(0, .4), (20, .4), (20.2, 1.2), (24.8, 1.2), (25, .4), (38, .3), (38.2, 1.2), (45.6, 1.2), (45.8, .3), (FIN, .4)]) * .05)[:, None]
def cruje(d=.7): q = T(d); return sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.sin(2 * np.pi * 1.3 * q))) / SR) * a for f, a in ((310, .5), (463, .4), (718, .25))) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 17 * q))) * np.sin(np.pi * q / d) ** 2
def metal(): q = T(.9); return sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * d) for f, a, d in ((620, 1, 7), (1480, .6, 10), (2350, .4, 14), (3900, .2, 22)))
put(fx, whoosh(1.1), .15, .9); put(fx, clunk(), 1.14, .8); put(fx, boom(), 1.15, .9); put(fx, metal(), 1.15, .22); [put(fx, cruje(), x, .1) for x in (1.8, 2.7, 3.7, 4.8, 5.9, 6.9)]
put(fx, boom(), 9.35, .4); [put(fx, latido(), x, s) for x, s in ((11.5, .4), (12.3, .4), (13.1, .38), (13.95, .34), (14.9, .3), (16., .32), (17.2, .26), (18.6, .2))]; put(fx, siseo(1.6), 13.3, .05); put(fx, apagado(2.), 15.9, .08); put(fx, boom(2.), 19.2, .6)
put(fx, squelch(), 21.4, .3); put(fx, squelch(), 24.7, .24); put(fx, alarma(3), 23.7, .05); [put(fx, cruje(), x, .09) for x in (25.1, 26.5, 28.9, 30.6)]
[put(fx, latido(), x, .42) for x in np.arange(31.5, 35.9, .62)]; [put(fx, bp(noise(.22), 200, 700) * env(int(.22 * SR), .04, .1), x, .5) for x in np.arange(31.6, 35.8, .45)]; put(fx, chime((784, 1046)), 34., .06)
[put(fx, click(), x, .2) for x in np.arange(36.1, 38, .1)]; put(fx, metal(), 36., .1); put(fx, chime((784, 1046)), 38.5, .05); put(fx, boom(), 41.8, .4); put(fx, clunk(), 45.8, .5); put(fx, boom(), 45.8, .55); [put(fx, cruje(), x, .1) for x in (46.6, 47.8, 49.)]
[put(fx, clunk(), x, .24) for x in (50.75, 51.35, 51.95, 52.55)]; put(fx, boom(), 53.1, .36); [put(fx, click(), x, .16) for x in np.arange(54.8, 56.8, .12)]; put(fx, clunk(), 56.9, .6); put(fx, boom(), 56.92, .3); put(fx, chime((784, 1046)), 57.1, .07); put(fx, cruje(), 58.4, .07); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 98; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(1.2, 9.2, A, B, (1., 1.3), 1.1, 1, 1200); P.bloque(9.3, 20, A, B, (.8, 1.), .7, 1, 950); P.bloque(20.1, 31.2, A, B, (1., 1.3), 1.2, 2, 1200); P.bloque(31.3, 41.5, Hh, B, (1., 1.2), 1., 1, 1400); P.bloque(41.6, 50, A, B, (.8, 1.1), .8, 1, 1000); P.bloque(50.1, 54.6, A, B, (1., 1.4), 1.1, 2, 1300); P.bloque(54.7, FIN - 1.7, Hh, B, (1.1, 1.1), .9, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 55, 0), (76, 56, .2), (79, 57, -.2), (77, 58, 0), (72, 59.2, .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
