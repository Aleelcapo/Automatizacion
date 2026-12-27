"""Pista completa del salvavidas. uso: python3 mezcla_salvavidas.py"""
from lib import *; from arma import pista
P = pista("salvavidas"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
mar = olas(N); bajo = nivel([(0, .8), (.7, .3), (1.2, .8), (3.2, .2), (3.3, 0), (8, 0), (8.1, .4), (10.5, .6), (15, .6), (15.1, 0), (18, .4), (20.3, .5), (21, 1), (21.7, 1), (21.8, 0), (28, .1), (28.1, .9), (31.6, .7), (31.7, .1), (39, .2), (39.6, 1), (40.8, 1), (40.95, 0), (46, .2), (46.8, 1), (48.5, 1), (48.7, 0), (FIN, 0)])
fx += (mar * (1 - bajo) * .045 + lp(R.standard_normal(N), 170) * bajo * .32 + lp(mar, 300) * bajo * .05)[:, None]
def chapoteo(): return splash(.6) * .5 + burbujas(.6, 20, (260, 800)) * .4
def silbato(d=.6): q = T(d); return np.sin(2 * np.pi * np.cumsum(2700 + 130 * np.sign(np.sin(2 * np.pi * 32 * q))) / SR) * env(len(q), .02, .06) * .5
def tos(): q = T(.28); return (bp(noise(.28), 280, 1700) * np.exp(-q * 14) * 2 + lp(noise(.28), 200) * np.exp(-q * 20)) * env(len(q), .004, .04)
put(fx, boom(), .02, .4); put(fx, splash(1.2), .1, .5); put(fx, burbujas(1.1, 40, (160, 520)), .3, .4); [put(fx, chapoteo(), q, .4, p) for q, p in ((1.1, -.3), (2.0, .3), (2.7, 0))]; put(fx, boom(), 3.25, .3)
put(fx, whoosh(.6), 4.8, .24); [put(fx, chapoteo(), q, .55, p) for q, p in ((5.2, -.5), (5.6, .5), (6., -.3), (6.4, .4), (6.75, 0))]; put(fx, tictac(2.4), 5.2, .22); put(fx, boom(.9), 6.9, .4)
[put(fx, burbujas(.7, 26, (170, 460)), q, .34) for q in np.arange(8.4, 15, .92)]; [put(fx, latido(), q, .32) for q in np.arange(10.6, 15, .74)]; put(fx, boom(), 10.45, .24)
put(fx, whoosh(.6), 17.75, .2); [put(fx, latido(), q, .4) for q in np.arange(18.1, 21.7, .66)]; put(fx, tictac(2.6), 18.2, .5); put(fx, whoosh_agua(1.6), 20.4, .5); put(fx, burbujas(1.4, 50, (120, 380)), 20.6, .42)
put(fx, silbato(.5), 21.85, .10, .3); put(fx, silbato(.32), 22.42, .09, .3); put(fx, whoosh(.5), 22.7, .3); put(fx, splash(1.6), 23.05, .6); [put(fx, chapoteo(), q, .42, p) for q, p in ((23.6, -.4), (24., .4), (24.4, -.3), (24.8, .3), (25.6, 0))]
put(fx, whoosh(.9), 25.2, .16); put(fx, chime((784, 1046)), 26.45, .08); put(fx, boom(), 26.4, .26)
put(fx, whoosh_agua(1.), 27.9, .5); [put(fx, burbujas(.8, 44, (150, 480)), q, .4) for q in (28., 29.1, 30.4)]; [put(fx, latido(), q, .42) for q in np.arange(28.1, 31.6, .62)]; [put(fx, chapoteo(), q, .4) for q in (28.6, 29.8, 31.6, 32.3)]
put(fx, boom(1.), 37.2, .4); put(fx, splash(.9), 37.2, .4); put(fx, whoosh_agua(1.8), 38.9, .55); put(fx, burbujas(1.9, 60, (110, 360)), 39., .45); put(fx, boom(2.), 39.9, .4)
put(fx, whoosh(.6), 40.7, .24); put(fx, boom(), 41.1, .34); put(fx, whoosh(.5), 45., .24); put(fx, splash(1.4), 45.25, .6); [put(fx, chapoteo(), q, .45) for q in (45.8, 46.2)]; put(fx, whoosh_agua(2.), 46.5, .55); put(fx, burbujas(2., 60, (110, 360)), 46.6, .45); put(fx, boom(2.), 47.2, .36)
[put(fx, chime((700, 700)), q, .05, .2) for q in (49.35, 50.)]; put(fx, whoosh(.8), 51.05, .34); put(fx, splash(.8), 51.8, .34); put(fx, whoosh(.6), 52.1, .2); put(fx, clunk(), 53.5, .2); put(fx, chapoteo(), 52.8, .36)
put(fx, whoosh_agua(1.4), 54.5, .34); [put(fx, tos(), q, .34) for q in (56.35, 56.75)]; put(fx, bp(noise(1.), 700, 3000) * np.sin(np.pi * T(1.)) ** 1.4, 57.05, .3); put(fx, chime((784, 1046)), 57.1, .07); put(fx, whoosh(1.4), 59., .22); put(fx, boom(2.), FIN - 1.7, .3)
B = 60 / 84; A = [(40, 52, 55, 59, 64), (36, 52, 55, 60, 64), (45, 52, 57, 60, 64), (47, 54, 57, 59, 63)]; H = [(36, 52, 55, 60, 64), (43, 50, 55, 59, 67), (45, 52, 57, 60, 64), (41, 53, 57, 60, 65)]
P.bloque(0, 5, A, B, (1., 1.1), .9, 1, 1100); P.bloque(5, 8, H, B, (.7, .7), .6, 1, 1500); P.bloque(8, 15, A, B, (.7, 1.), .5, 0, 900); P.bloque(15, 18, A, B, (.5, .6), .3, 0, 900); P.bloque(18, 21.7, A, B, (1., 1.4), 1.1, 2, 1100); P.bloque(21.75, 33.8, A, B, (1., 1.2), 1.1, 2, 1300); P.bloque(33.9, 40.8, A, B, (.7, 1.2), .6, 1, 1000); P.bloque(40.9, 48.5, A, B, (.9, 1.3), .9, 1, 1100); P.bloque(48.6, 54.5, H, B, (.9, 1.1), .9, 1, 1500); P.bloque(54.6, FIN - 1.7, H, B, (1., 1.2), .8, 1, 1700)
[put(mu, nota(m), x, .11, p) for m, x, p in ((76, 54.8, -.2), (79, 55.6, .2), (84, 57.1, 0), (79, 59.1, .2), (76, 60.2, -.2))]; put(mu, pad((36, 48, 55, 60, 64, 67), 2.6, 1300), FIN - 1.7, .22)
P.cierra()
