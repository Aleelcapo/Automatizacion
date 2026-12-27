"""Pista completa del astronauta (segundos de la pista final). uso: python3 mezcla_astronauta.py"""
from lib import *; from arma import pista
P = pista("astronauta"); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN; t = np.arange(N) / SR
casco = [(0, 2.5), (5, 6.6), (19.1, 20.3), (23.1, 24.85), (26, 27.5), (31.4, 34), (35.9, 38.1), (58, 59.5)]
def zona(z, d=.25): x = suena(sum(((t >= a) & (t < b)).astype(float) for a, b in z), d)[:N]; return np.pad(x, (0, N - len(x)), mode="edge")
zumb = (np.sin(2 * np.pi * 62 * t) + .4 * np.sin(2 * np.pi * 124.3 * t)) * .4 + bp(R.standard_normal(N), 150, 700) * .3; sala = zona([(20.3, 23.1), (55.5, 58)])
fx += (zumb * (.35 + .65 * zona(casco)) * .05 + bp(R.standard_normal(N), 250, 1400) * sala * .02)[:, None]
def aire(d, f): q = T(d); return bp(noise(d), f, f * 3.2) * np.sin(np.pi * q / d) ** 1.4
def respiro(r=1.): return np.concatenate([aire(.62 * r, 900), np.zeros(int(.12 * SR)), aire(.8 * r, 480) * 1.1])
def gota(f=700): q = T(.16); return np.sin(2 * np.pi * np.cumsum(f * (1 + 5 * q)) / SR) * np.exp(-q * 26)
def estatica(d): return bp(noise(d), 700, 3600) * (R.uniform(0, 1, int(d * SR) // 480 + 1).repeat(480)[:int(d * SR)] > .45) * env(int(d * SR), .01, .05)
for a, b in casco:  # respiración cada vez más corta
    q = a + .05; r = .95 if a < 19 else .72
    while q < b - .7: put(fx, respiro(r), q, .30, -.15); q += 1.75 * r
# arranque: el agua ya se mueve
put(fx, boom(), .02, .36); put(fx, burbujas(2.4, 16, (180, 520)), .05, .30); [put(fx, gota(f), x, .3, p) for x, f, p in ((.35, 620, -.4), (.9, 760, .4), (1.45, 540, 0))]; put(fx, whoosh(.7), 2.1, .22); put(fx, whoosh_agua(1.6), 2.5, .4); put(fx, boom(2.), 4.2, .4)
put(fx, squelch(), 5.0, .10); put(fx, whoosh(.6), 6.4, .16); put(fx, burbujas(2., 12, (160, 420)), 6.8, .3); put(fx, whoosh_agua(1.4), 7.7, .3); put(fx, clunk(), 8.45, .2)
# avanza: nuca, orejas, ojos, nariz
for a, g in ((9.0, .28), (10.2, .3), (11.35, .34), (12.75, .38), (14.0, .42), (15.3, .4)): put(fx, whoosh_agua(1.2), a - .3, g); put(fx, burbujas(.9, 26, (200, 600)), a, .22)
r = T(2.); put(fx, np.sin(2 * np.pi * np.cumsum(60 + 34 * r) / SR) * (r / 2) ** 1.5 * env(len(r), .1, .05), 15., .25); put(fx, boom(2.), 17.0, .5); put(fx, burbujas(2., 60, (140, 520)), 17., .42); [put(fx, latido(), q, .36) for q in np.arange(15.1, 19., .66)]
# avisa y control
put(fx, click(), 19.55, .6); [put(fx, alarma(2), q, .06, .3) for q in (19.7, 20.25)]; put(fx, squelch(), 20.3, .12); [put(fx, chime((880, 660)), q, .04, .5) for q in (20.9, 22.1)]; put(fx, squelch(), 23.05, .10)
put(fx, clunk(), 23.75, .3); put(fx, clunk(), 24.25, .24); put(fx, whoosh(.9), 24.6, .24); put(fx, clunk(), 26.62, .4); put(fx, clunk(), 27.05, .3); put(fx, whoosh_agua(1.6), 29.6, .44); put(fx, burbujas(1.6, 60, (200, 800)), 30., .34)
put(fx, boom(), 31.45, .38); put(fx, burbujas(2.6, 14, (140, 420)), 31.4, .3); put(fx, estatica(1.3), 32.5, .13); put(fx, estatica(.5), 33.5, .10)
for q in (34.9, 35.5, 36.15, 36.75, 37.3, 37.8): put(fx, clunk(), q, .2, .3 if int(q * 10) % 2 else -.3)
[put(fx, latido(), q, .3) for q in np.arange(31.6, 37.9, .72)]; put(fx, chime((784, 1046)), 37.5, .08)
# error, 2013, informe
put(fx, whoosh(.6), 37.85, .22); put(fx, boom(), 38.15, .34); put(fx, burbujas(1.6, 18), 39.9, .26); put(fx, squelch(), 41.4, .10); put(fx, boom(2.2), 44.25, .4); put(fx, whoosh(.9), 46.2, .2)
q = T(2.2); put(fx, (lp(noise(2.2), 900) * 1.2 + burbujas(2.2, 50, (260, 900)) * .8) * env(len(q), .1, .3), 48.6, .3); put(fx, whoosh(.5), 50.95, .2); x = T(.7); put(fx, bp(noise(.7), 1800, 5200) * np.abs(np.sin(2 * np.pi * 5 * x)) * env(len(x), .02, .1), 52.9, .16); put(fx, clunk(), 54.45, .5); put(fx, boom(.9), 54.45, .36)
put(fx, clunk(), 55.5, .3); put(fx, siseo(1.1), 55.55, .16); put(fx, chime((784, 1046)), 56.3, .07); put(fx, whoosh(.6), 57.8, .2); put(fx, burbujas(1.4, 16, (160, 460)), 58., .28); put(fx, whoosh(1.2), 59.2, .26); put(fx, boom(2.), FIN - 1.7, .34)
# música: la menor, 80 ppm, flotante
B = 60 / 80; A = [(33, 52, 57, 60, 64), (29, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; H = [(29, 53, 57, 60, 65), (36, 52, 55, 60, 67), (43, 50, 55, 59, 67), (33, 52, 57, 60, 64)]
P.bloque(0, 6.7, A, B, (1., 1.1), .8, 1, 1100); P.bloque(6.7, 11, A, B, (.8, .9), .35, 0, 1300); P.bloque(11, 17., A, B, (1., 1.4), 1.1, 2, 1200); put(mu, pad((33, 45, 52), 2.4, 420), 17., .24); P.bloque(19.1, 31.4, A, B, (.85, 1.1), .9, 1, 1000); P.bloque(31.4, 38, A, B, (1.1, 1.4), 1.1, 2, 1100); P.bloque(38, 44.2, A, B, (1., 1.1), .7, 1, 1000); P.bloque(44.3, 55.4, A, B, (.7, 1.), .5, 0, 1000); P.bloque(55.5, FIN - 1.7, H, B, (1., 1.3), .8, 1, 1600)
[put(mu, nota(m), x, .11, p) for m, x, p in ((76, 6.8, -.3), (72, 7.6, .3), (69, 8.4, 0), (76, 55.7, -.2), (79, 56.6, .2), (81, 57.5, 0), (76, 60.2, 0))]; put(mu, pad((33, 45, 52, 57, 60, 64), 2.6, 1200), FIN - 1.7, .22)
P.cierra()
