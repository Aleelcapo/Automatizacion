"""Pista completa del rescatista de avalanchas. uso: python3 mezcla_rescatista.py"""
from lib import *; from arma import pista
P = pista("rescatista"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
g = nivel([(0, .6), (2.3, 1.3), (7.2, 1.), (7.4, .15), (17.2, .15), (17.4, 1.), (25, .9), (25.3, .15), (28.3, .15), (28.5, .8), (34.9, .9), (35.1, .2), (45.2, .2), (45.5, 1.1), (49.7, 1.1), (49.9, .1), (52.1, .1), (52.3, .8), (58.8, .5), (FIN, .8)])
v = R.standard_normal(N); fx += ((bp(v, 260, 900) * (.55 + .45 * np.sin(2 * np.pi * .19 * t) * np.sin(2 * np.pi * .07 * t + 1)) + bp(v, 900, 1500) * .3 * (.5 + .5 * np.sin(2 * np.pi * .31 * t))) * g * .05)[:, None]
def alud(d): q = T(d); return (lp(noise(d), 130) * 6 + bp(noise(d), 150, 1500) * 1.6 * (.7 + .3 * np.sin(2 * np.pi * 9 * q))) * np.sin(np.pi * np.minimum(1, q / d) ** .8) ** .8
def bip(f, d=.07): return np.sin(2 * np.pi * f * T(d)) * env(int(d * SR), .003, .02)
def palada(): return np.concatenate([bp(noise(.16), 700, 3600) * env(int(.16 * SR), .01, .06) * 1.4, np.zeros(int(.1 * SR)), lp(noise(.24), 900) * env(int(.24 * SR), .02, .16) * 1.6])
def nieve(): return bp(noise(.2), 900, 3800) * env(int(.2 * SR), .02, .1) * (1 + (R.uniform(0, 1, int(.2 * SR)) > .97) * 3)
put(fx, alud(3.4), 0, 1.); put(fx, boom(2.4, 110), 1.6, 1.); put(fx, apagado(2.), 2.2, .08); put(fx, whoosh(.9), 7., .3); put(fx, respira()[:int(.9 * SR)], 7.8, .2); [put(fx, latido(), x, .34) for x in np.arange(7.6, 9.3, .75)]
put(fx, tictac(7.4), 9.5, .26); put(fx, chime((784, 1046)), 11.2, .06); put(fx, boom(2.), 15.6, .6); [put(fx, clunk(), 15.6 + i * .06, .2) for i in range(6)]; put(fx, boom(), 17.8, .24)
put(fx, lp(noise(2.), 160) * env(int(2. * SR), .6, .9) * 3, 19., .2); put(fx, whoosh(.4), 22.1, .3); put(fx, palada(), 22.35, .4); put(fx, click(), 24.4, .5); [put(fx, bip(1200), x, .07) for x in (24.6, 25.0)]
[put(fx, bip(980, .16), x, .05) for x in np.arange(25.4, 28.3, .55)]; x = 28.5
while x < 32.6: q = np.interp(x, [28.5, 29.8, 31.2, 31.6, 32.1], [.5, .38, .3, .2, .09]); put(fx, bip(np.interp(x, [28.5, 32.2], [1100, 1900])), x, .08); x += q
[put(fx, nieve(), x, .22) for x in np.arange(28.5, 32.4, .46)]; put(fx, np.sin(2 * np.pi * 1900 * T(.5)) * env(int(.5 * SR), .01, .1), 32.6, .06)
put(fx, palada(), 35.4, .4); put(fx, bp(noise(.9), 500, 2400) * env(int(.9 * SR), .05, .1), 35.7, .16); put(fx, boom(), 36.6, .6); put(fx, chime((784, 1046)), 38.3, .06); put(fx, boom(), 40.1, .4); [put(fx, palada(), x, .34) for x in np.arange(41.6, 45.2, .5)]; put(fx, chime((784, 1046)), 44., .05)
put(fx, boom(), 45.5, .42); [put(fx, nieve(), x, .22) for x in np.arange(45.5, 49.6, .4)]; [put(fx, latido(), x, .36) for x in (50., 50.9, 51.7)]; put(fx, boom(2.), 51.2, .4)
[put(fx, palada(), x, .5) for x in np.arange(52.3, 55, .42)]; [put(fx, nieve(), x, .4) for x in (55.1, 55.4, 56.4, 56.8, 57.)]; put(fx, boom(), 55.5, .4); put(fx, respira()[:int(.95 * SR)], 57.5, .55); put(fx, chime((784, 1046)), 58.1, .06); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 100; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(2.3, 9.3, A, B, (.8, 1.1), .9, 1, 1000); P.bloque(9.4, 17.2, A, B, (.8, 1.2), .9, 1, 1100); P.bloque(17.3, 28.3, A, B, (.9, 1.2), 1., 1, 1200); P.bloque(28.4, 45.3, A, B, (1., 1.4), 1.2, 2, 1300); P.bloque(45.4, 52.1, A, B, (.8, 1.), .7, 1, 1000); P.bloque(52.2, 56.9, A, B, (1.1, 1.6), 1.3, 2, 1300); P.bloque(57.7, FIN - 1.7, Hh, B, (1.1, 1.), .6, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 57.8, 0), (76, 58.5, .2), (79, 59.2, -.2), (72, 60.6, .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
