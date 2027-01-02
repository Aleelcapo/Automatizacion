"""Sonido del trabajador de altura en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("altura", globals())
cortes(P, (2.9, 5.4, 7.55, 11.2, 15.5, 20.15, 24.9, 27.6, 31.3, 33.7, 36.0, 38.05, 41.6, 45.75, 50.05, 54.65))
put(fx, bp(noise(1.1), 300, 1800) * np.linspace(.1, 1, int(1.1 * SR)) ** 2, 0.1, .22); put(fx, golpef(210), 1.15, .22); put(fx, golpef(300), 9.7, .09); put(fx, whoosh(.9), 16.5, .2)
put(fx, whoosh(.5), 31.6, .2); [put(fx, clunk(), q, .22) for q in (31.95, 32.35, 32.6)]; put(fx, golpef(880), 32.7, .07); [put(fx, golpef(1000 + 120 * i), 50.8 + i * .5, .06) for i in range(4)]
put(fx, golpef(260), 53.1, .1); put(fx, golpef(740), 57.0, .08); put(fx, whoosh(1.8, False), 58.1, .3)
cierra(P)
