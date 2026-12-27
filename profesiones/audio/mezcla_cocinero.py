"""Pista completa del cocinero. uso: python3 mezcla_cocinero.py"""
from lib import *; from arma import pista
P = pista("cocinero"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
# fuego: rugido grave + crepitar, sigue la historia
fuego = nivel([(0, .5), (.1, 1), (6.1, .8), (6.3, .15), (7.85, .15), (8, 1), (10.8, 1), (13.2, 1.2), (14, 1.6), (15.6, 1.4), (15.8, .8), (19, .5), (25.6, .45), (26, .3), (27.4, 0), (35.4, 0), (35.6, 1), (36.8, .8), (42.4, .7), (44.4, .9), (45, 1.4), (50, 1.5), (52, 2), (53, 1.6), (55.3, 1.3), (56.1, .35), (57.9, .3), (58, 0), (FIN, 0)])
c = R.uniform(0, 1, N) > .99965; crep = np.convolve(c * R.uniform(.3, 1, N), bp(noise(.02), 900, 6500) * np.exp(-T(.02) * 260), "same") * 3
fx += ((lp(R.standard_normal(N), 260) * 2.2 * (.75 + .25 * suena(R.standard_normal(N), .12) * 3) + bp(R.standard_normal(N), 400, 1800) * .22 + crep) * fuego * .055)[:, None]
fx += (bp(R.standard_normal(N), 180, 900) * nivel([(0, .4), (58, .4), (58.2, .7), (FIN, .7)]) * .012)[:, None]
def llamarada(d=1.4): q = T(d); return (lp(noise(d), 700) * 2.6 + bp(noise(d), 700, 2600) * .5) * np.minimum(1, q / .09) * np.exp(-q * 2.4)
def hierve(d): return (burbujas(d, 60, (180, 520)) + hp(noise(d), 3000) * .10) * env(int(d * SR), .2, .2)
def metal(f=520): q = T(1.1); return sum(np.sin(2 * np.pi * f * h * q) * np.exp(-q * (4 + h * 2.2)) / h ** .6 for h in (1, 2.31, 3.74, 5.2)) * env(len(q), .002, .1) * .4
put(fx, llamarada(1.8), .02, .8); put(fx, boom(), .02, .5); put(fx, whoosh(.6), 1.0, .2); put(fx, boom(), 3.45, .3); put(fx, whoosh(.5), 4.1, .24); [put(fx, clunk(), x, .16, .5) for x in (4.6, 5.7)]
put(fx, hierve(1.8), 6.2, .26); put(fx, llamarada(1.5), 7.93, .85); put(fx, boom(), 7.95, .45); put(fx, whoosh(1.4), 9.2, .3); put(fx, whoosh(.6), 10.6, .2); put(fx, burbujas(1.6, 16, (200, 500)), 11.2, .2); put(fx, llamarada(2.), 13.15, .9); put(fx, boom(2.), 14.0, .5)
put(fx, whoosh(.5), 15.8, .16); [put(fx, click(), x, .7) for x in (16.65, 16.85, 17.05)]; put(fx, clunk(), 17.12, .3); put(fx, siseo(.7) * np.exp(-T(.7) * 4), 17.5, .16)
put(fx, metal(430), 20.55, .16, .3); put(fx, whoosh(.6), 20.2, .16); x = T(2.6); put(fx, bp(noise(2.6), 900, 2600) * env(len(x), .4, .3) * (.5 + .5 * np.sin(2 * np.pi * 7 * x) ** 2), 22.9, .10); put(fx, metal(360), 25.92, .34); put(fx, boom(1.), 25.92, .4); put(fx, siseo(1.5) * np.exp(-T(1.5) * 2), 26.0, .22)
put(fx, clunk(), 29.75, .24); put(fx, clunk(), 30.65, .24); put(fx, tictac(2.), 32.2, .5); put(fx, metal(480), 34.5, .18); put(fx, whoosh(.9), 34.6, .22); put(fx, llamarada(1.6), 35.5, .9); put(fx, boom(), 35.55, .45)
put(fx, whoosh(.6), 36.7, .24); put(fx, boom(), 37.05, .34); put(fx, whoosh_agua(1.), 38.7, .34); put(fx, burbujas(1.2, 14, (300, 800)), 39.0, .22); put(fx, boom(.9), 41.22, .4)
put(fx, whoosh_agua(.7), 42.5, .3); put(fx, splash(1.), 43.05, .3); put(fx, burbujas(1.3, 30, (160, 420)), 43.1, .34); r = T(1.); put(fx, np.sin(2 * np.pi * np.cumsum(70 + 160 * r ** 2) / SR) * r ** 2 * env(len(r), .1, .02), 43.42, .3)
put(fx, boom(2.4, 130), 44.42, .8); put(fx, siseo(2.2) * np.exp(-T(2.2) * 1.2), 44.45, .32); put(fx, hierve(2.), 44.6, .3); put(fx, llamarada(2.2), 46.85, 1.); put(fx, boom(2.), 46.85, .5); [put(fx, siseo(.3), q, .16, p) for q, p in ((47.6, -.6), (48., .5), (48.5, -.3), (49., .7), (49.5, -.6))]
put(fx, whoosh(1.), 50.9, .3); put(fx, llamarada(2.4), 51.8, 1.1); put(fx, boom(2.6, 140), 51.8, .8); put(fx, clunk(), 56.05, .6); put(fx, boom(1.2), 56.05, .55); [put(fx, chime((700, 700)), q, .05, .2) for q in (56.95, 57.5)]
put(fx, metal(520), 58.9, .16); put(fx, chime((784, 1046)), 59.5, .06); put(fx, boom(2.), FIN - 1.7, .3)
# música: re menor, 100 ppm; cierre luminoso
B = 60 / 100; A = [(38, 50, 57, 62, 65), (34, 50, 53, 58, 65), (43, 50, 55, 58, 62), (45, 49, 52, 57, 64)]; H = [(34, 50, 53, 58, 65), (41, 53, 57, 60, 65), (36, 52, 55, 60, 64), (38, 50, 57, 62, 65)]
P.bloque(0, 6.2, A, B, (1., 1.1), 1., 1, 1200); P.bloque(6.2, 15.6, A, B, (.9, 1.4), 1., 1, 1200); P.bloque(15.7, 27.5, A, B, (.9, 1.), 1., 1, 1300); P.bloque(27.6, 36.8, A, B, (.6, .9), .5, 0, 1000); P.bloque(36.9, 42.4, A, B, (1., 1.1), .9, 1, 1100); P.bloque(42.4, 53, A, B, (1.1, 1.5), 1.2, 2, 1300); P.bloque(53, 57.9, A, B, (1., .9), .9, 1, 1100); P.bloque(58, FIN - 1.7, H, B, (.9, 1.2), .8, 1, 1700)
[put(mu, nota(m), x, .11, p) for m, x, p in ((74, 58.1, -.2), (77, 58.9, .2), (81, 59.6, 0), (77, 60.3, .2))]; put(mu, pad((34, 46, 53, 58, 62, 65), 2.6, 1300), FIN - 1.7, .22)
P.cierra()
