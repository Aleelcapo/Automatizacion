"""Pista completa del anestesista. uso: python3 mezcla_anestesista.py"""
from lib import *; from arma import pista
P = pista("anestesista"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
def nivel(q): return np.interp(t, [a for a, _ in q], [b for _, b in q])
SAT = [(0, 93), (1.6, 90), (5.7, 86), (11.4, 81), (17, 74), (25, 66), (31, 58), (40, 47), (41.6, 45), (44.4, 52), (46.3, 52), (50.95, 38), (51.2, 82), (52.3, 92), (57, 97)]
CORTE = [(7.6, 20.4), (28.1, 44.4), (53.3, 57.5)]
fx += (lp(R.standard_normal(N), 300) * .022 + np.sin(2 * np.pi * 120 * t) * .0016)[:, None]
# pulso del monitor: el tono baja con el oxígeno, como en un quirófano
x = .2
while x < FIN - .4:
    s = np.interp(x, [a for a, _ in SAT], [b for _, b in SAT]); d = any(a < x < b for a, b in CORTE); f = 880 * 2 ** ((s - 97) / 40)
    put(fx, np.sin(2 * np.pi * f * T(.11)) * env(int(.11 * SR), .004, .04), x, .022 if d else .05); x += np.interp(s, [45, 97], [.46, .86])
def bolsa(): return np.concatenate([bp(noise(.4), 350, 1900) * np.sin(np.pi * T(.4) / .4), bp(noise(.5), 700, 2800) * np.sin(np.pi * T(.5) / .5) * .4])
[put(fx, bolsa(), x, .4) for x in (0, 1.2, 2.5, 3.8)]; put(fx, boom(2., 100), .05, .7); [put(fx, alarma(2), x, .035) for x in (1.7, 3.4, 5., 20.6, 25.6, 44.6, 46.6)]
put(fx, whoosh(.8), 7.4, .32); put(fx, respira()[:int(.9 * SR)], 8.2, .16); put(fx, apagado(1.4), 9., .06); put(fx, boom(), 10.1, .3)
put(fx, whoosh(.5), 11.8, .24); [put(fx, clunk(), x, .5) for x in (12.9, 13.4, 13.9)]; put(fx, boom(), 12.95, .45); [put(fx, bolsa(), x, .35) for x in (14.5, 15.6)]; put(fx, boom(), 15.7, .4); [put(fx, latido(), x, .42) for x in np.arange(17.1, 20.3, .7)]; put(fx, apagado(2.), 18.2, .08)
put(fx, boom(), 23., .3); [put(fx, bp(noise(.16), 300, 1700) * env(int(.16 * SR), .01, .08), x, .35) for x in (25.7, 25.95, 26.2, 26.45)]; put(fx, clunk(), 28.6, .4); put(fx, clunk(), 29.1, .4); put(fx, chime((784, 1046)), 29.8, .07); put(fx, whoosh(.6), 30.6, .3)
put(fx, click(), 32, .3); put(fx, chime((1046, 1318)), 34.4, .06); put(fx, bp(noise(.6), 1800, 6000) * env(int(.6 * SR), .1, .3), 35.8, .12); put(fx, squelch(), 36.3, .35); put(fx, whoosh(.6), 37.1, .2); put(fx, squelch(), 38.9, .3); put(fx, click(), 39.8, .6); put(fx, siseo(1.4), 40.3, .1); put(fx, chime((784, 1046, 1318)), 40.6, .08)
put(fx, boom(), 41.7, .45); [put(fx, clunk(), x, .5) for x in (42.2, 43.35, 44.3)]; [put(fx, bolsa(), x, .26) for x in (46.6, 48., 49.4)]; [put(fx, latido(), x, .42) for x in np.arange(47.8, 51, .75)]; put(fx, chime((784, 1046, 1318)), 52.2, .09); put(fx, whoosh(1.6), 53.3, .22)
[put(fx, click(), x, .09) for x in np.arange(53.5, 55.6, .07)]; put(fx, boom(), 55., .26); [put(fx, bolsa(), x, .14) for x in (57.8, 59.4)]; put(fx, boom(2.), FIN - 1.7, .32)
B = 60 / 96; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; Hh = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 7.5, A, B, (1., 1.2), 1., 1, 1100); P.bloque(7.6, 20.3, A, B, (.8, 1.1), .9, 1, 1000); P.bloque(20.4, 28, A, B, (1., 1.3), 1.1, 1, 1200); P.bloque(28.1, 40.2, A, B, (1.1, 1.6), 1.3, 2, 1300); P.bloque(40.3, 41.5, Hh, B, (1.2, 1.2), 1., 1, 1500); P.bloque(41.6, 51, A, B, (.8, 1.1), .9, 1, 950); P.bloque(51.1, FIN - 1.7, Hh, B, (1.1, 1.1), .9, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((72, 51.6, 0), (76, 52.4, .2), (79, 53.4, -.2), (77, 57.6, 0), (72, 59, .1))]; put(mu, pad((29, 45, 53, 57, 60, 65), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
