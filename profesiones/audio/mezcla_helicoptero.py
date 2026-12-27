"""Pista completa del piloto de helicóptero. uso: python3 mezcla_helicoptero.py"""
from lib import *; from arma import pista
P = pista("helicoptero"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
# rotor: golpe de palas cuya velocidad sigue la historia
f = nivel([(0, 11), (.4, 11), (3.4, 9), (13, 7.5), (15.2, 7.2), (18.2, 9.5), (26, 11), (36, 10.8), (39.2, 10.5), (42, 5.5), (45.8, 2.5), (46.1, 11), (49, 11.6), (51, 10), (54.2, 5), (57.5, 1.4), (58.4, 1), (58.5, 10), (FIN, 10)])
g = nivel([(0, 1), (4, .7), (6.6, .7), (6.8, .25), (8.8, .3), (9, .9), (13.2, .7), (19, .6), (21.6, 1), (22.8, .9), (25.6, .3), (26.8, 1), (30.6, .7), (36, .7), (40.5, .8), (46.1, 1), (51.4, 1.1), (54, .8), (57, .15), (58.4, 0), (58.6, .7), (FIN, .6)])
ph = np.cumsum(f) / SR; pul = np.maximum(0, np.sin(2 * np.pi * ph)) ** 3; wh = lp(R.standard_normal(N), 240) * 3 + bp(R.standard_normal(N), 250, 900) * .3
fx += (wh * (.12 + .88 * pul) * g * .10)[:, None]
vi = nivel([(0, .3), (1, .7), (6.6, .5), (9, .8), (13, .8), (21.6, 1.2), (30, 1), (39, 1.2), (46, 1.3), (48.8, .5), (53.9, .1), (58.4, 0), (58.6, .5), (FIN, .5)]); fx += (bp(R.standard_normal(N), 300, 1500) * (.7 + .3 * np.sin(2 * np.pi * .3 * t)) * vi * .03)[:, None]
def bocina(d): q = T(d); return (np.sign(np.sin(2 * np.pi * 420 * q)) * .5 + np.sin(2 * np.pi * 840 * q) * .3) * env(len(q), .01, .03)
put(fx, boom(1.8, 130), .05, .8); put(fx, lp(noise(1.), 1200) * np.exp(-T(1.) * 6) * 3, .06, .7); put(fx, apagado(3.2), .3, .34); [put(fx, bocina(.18), q, .05, .3) for q in np.arange(.9, 4.6, .42)]
put(fx, boom(), 3.45, .3); put(fx, whoosh(.6), 6.5, .24); put(fx, whoosh(1.6), 7., .2, -.4); put(fx, whoosh(.6), 8.75, .24)
[put(fx, bocina(.16), q, .05, .3) for q in np.arange(13.3, 15.6, .4)]; put(fx, clunk(), 14.65, .5); put(fx, boom(.9), 14.65, .3); put(fx, whoosh(1.), 17.2, .24); put(fx, squelch(), 19.0, .06); [put(fx, clunk(), q, .16, .4) for q in (20.8, 21.)]
put(fx, whoosh(1.4, False), 21.7, .36); put(fx, whoosh(1.6), 23.1, .26); put(fx, whoosh(1.2), 25.4, .16); [put(fx, clunk() * .6, q, .12) for q in (25.8, 26.5)]; put(fx, chime((784, 1046)), 28.5, .06); put(fx, chime((660, 880)), 31.1, .06); put(fx, click(), 32.7, .7); put(fx, tictac(3.4), 32.7, .3)
put(fx, whoosh(.6), 35.95, .26); put(fx, boom(), 36.25, .36); put(fx, clunk(), 37.95, .4); [put(fx, bocina(.16), q, .06, .3) for q in np.arange(37.6, 45.8, .36)]; put(fx, boom(), 39.15, .3); put(fx, temblor(1.4), 39.2, .1); put(fx, apagado(4.4), 41.3, .32); put(fx, whoosh(2.6, False), 43.2, .4); [put(fx, latido(), q, .4) for q in np.arange(40.7, 46, .62)]
put(fx, whoosh(1.8), 46.9, .34); put(fx, clunk(), 51.3, .3); put(fx, temblor(2.), 51.8, .12); put(fx, whoosh_agua(2.), 51.8, .3); put(fx, clunk(), 53.9, .6); put(fx, boom(1.2), 53.9, .5); put(fx, apagado(3.), 54.3, .12); put(fx, chime((784, 1046)), 56.9, .06); put(fx, whoosh(1.2), 58.3, .22); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 92; A = [(38, 50, 57, 62, 65), (41, 53, 57, 60, 65), (36, 52, 55, 60, 64), (45, 49, 52, 57, 64)]; H = [(38, 54, 57, 62, 66), (43, 50, 55, 59, 67), (45, 52, 57, 61, 64), (43, 50, 59, 62, 67)]
P.bloque(0, 6.7, A, B, (1., 1.), .8, 1, 1100); P.bloque(6.8, 13.2, H, B, (.7, .8), .6, 0, 1500); P.bloque(13.2, 21.6, A, B, (1., 1.3), 1.1, 2, 1200); P.bloque(21.7, 30.6, H, B, (.9, 1.1), .9, 1, 1500); P.bloque(30.7, 36.1, A, B, (.8, .9), .8, 1, 1200); P.bloque(36.1, 46., A, B, (1., 1.5), 1.1, 2, 1100); P.bloque(46.1, 54.2, H, B, (1., 1.4), 1.1, 2, 1600); P.bloque(54.4, FIN - 1.7, H, B, (.9, 1.2), .7, 1, 1700)
[put(mu, nota(m), x, .11, p) for m, x, p in ((74, 54.6, -.2), (78, 55.6, .2), (81, 57., 0), (78, 59.4, .2), (74, 60.4, -.2))]; put(mu, pad((38, 50, 57, 62, 66, 69), 2.6, 1300), FIN - 1.7, .22)
P.cierra()
