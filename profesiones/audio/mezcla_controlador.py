"""Pista completa del controlador aéreo. uso: python3 mezcla_controlador.py"""
from lib import *; from arma import pista
P = pista("controlador"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
sala = nivel([(0, 0), (1.7, 0), (1.8, .5), (10.9, .5), (11, .1), (13.5, .3), (17.4, .5), (23, .3), (29.3, .2), (29.5, 0), (33, 0), (33.1, .4), (40.7, .3), (40.9, 0), (57.4, 0), (57.6, .3), (63, .1), (FIN, 0)])
jet = nivel([(0, .9), (1.6, 2.), (1.75, 0), (10.9, 0), (11.1, 1.), (13.4, .9), (13.6, .1), (29.3, .1), (29.5, .8), (33, .8), (33.1, .05), (40.7, .05), (40.9, .7), (47, .8), (47.2, .3), (51.7, .4), (52, 0), (62.9, 0), (63.1, .4), (FIN, .3)])
q = R.standard_normal(N); fx += ((lp(q, 420) * 2.4 + bp(q, 700, 2400) * .4 + np.sin(2 * np.pi * 212 * t) * .05) * jet * .05)[:, None]
fx += ((lp(R.standard_normal(N), 160) * 2.4 + np.sin(2 * np.pi * 100 * t) * .10 + np.sin(2 * np.pi * 200 * t) * .05) * sala * .05)[:, None]
def bip(f=1320, d=.09): return np.sin(2 * np.pi * f * T(d)) * env(int(d * SR), .004, .03)
def tcas(n=2): return np.concatenate([np.concatenate([np.sin(2 * np.pi * np.cumsum(700 + 900 * T(.28) / .28) / SR) * env(int(.28 * SR), .01, .04), np.zeros(int(.07 * SR))]) for _ in range(n)])
put(fx, whoosh(1.5), .3, .9); put(fx, boom(1.6, 120), 1.72, .6)
for a, b in ((1.8, 4), (8.7, 10.9), (17.4, 20), (39.2, 40.7), (57.6, 63)): [put(fx, bip(), x, .05) for x in np.arange(a, b, 1.12)]
[put(fx, alarma(2), x, .06) for x in (2.95, 3.5, 8.9, 10., 17.7, 18.9)]; put(fx, boom(), 2.95, .4); put(fx, whoosh(.7), 10.8, .3); put(fx, boom(), 11.9, .24)
put(fx, whoosh(.6), 13.3, .24); put(fx, chime((784, 1046)), 15.5, .06); put(fx, whoosh(1.), 15.5, .2); put(fx, clunk(), 19., .4); put(fx, squelch(), 20.05, .12); put(fx, squelch(), 23., .10)
[put(fx, bip(1760, .06), x, .05) for x in np.arange(24.6, 27.2, .24)]; [put(fx, bip(2200, .06), x + .12, .04) for x in np.arange(24.6, 27.2, .24)]
put(fx, tcas(1), 27.5, .12); put(fx, whoosh(.8), 27.5, .24); put(fx, tcas(1)[::-1], 28.4, .12); put(fx, whoosh(.8), 28.4, .24)
put(fx, tcas(3), 30., .12); put(fx, squelch(), 31.3, .12); put(fx, squelch(), 33., .12); put(fx, boom(), 33.85, .3); put(fx, tcas(2), 35.3, .09); put(fx, chime((784, 1046)), 36.9, .06)
[put(fx, clunk(), x, .4) for x in (39.55, 40.45)]; put(fx, boom(), 39.3, .45); put(fx, boom(2.), 40.9, .36); put(fx, tcas(5), 45.1, .11); [put(fx, latido(), x, .36) for x in np.arange(47.2, 51.6, .62)]; put(fx, whoosh(1.2), 47.3, .26); put(fx, whoosh(1.2), 48.9, .26); put(fx, apagado(3.4), 51.2, .10); put(fx, boom(2.4, 90), 51.75, .6)
put(fx, bp(noise(5.4), 200, 900) * env(int(5.4 * SR), 1., 1.), 52, .02); put(fx, chime((784, 1046)), 58.9, .06); put(fx, whoosh(1.4), 60.6, .3); put(fx, chime((1046, 1318)), 62., .05); put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 92; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 8.6, A, B, (1., 1.2), 1.1, 1, 1200); P.bloque(8.65, 17.3, A, B, (.8, 1.1), .9, 1, 1200); P.bloque(17.4, 29.3, A, B, (.9, 1.2), 1.1, 2, 1200); P.bloque(29.4, 39.1, A, B, (1., 1.2), 1., 1, 1200); P.bloque(39.2, 51.6, A, B, (.8, 1.5), 1., 1, 1100); P.bloque(52, 57.4, A, B * 1.3, (.7, .8), .2, 0, 800); P.bloque(57.5, FIN - 1.7, Hh, B, (.9, 1.1), .7, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((69, 52.2, 0), (64, 53.6, .2), (65, 55, -.2), (60, 56.2, 0), (72, 61.2, .1), (76, 62.1, .2), (72, 63.3, -.2))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
