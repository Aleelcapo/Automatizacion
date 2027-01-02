"""Sonido del apicultor en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("apicultor", globals())
cortes(P, (1.5, 4.75, 5.5, 8.65, 17.2, 19.45, 21.7, 24.25, 26.7, 30.0, 31.4, 33.55, 36.7, 38.85, 41.8, 44.85, 47.7, 51.6, 57.0, 59.4))
put(fx, abeja(.5, 200, 280) * np.linspace(1, .2, int(.5 * SR)), 1.06, .3); put(fx, whoosh(.4), 4.8, .16); put(fx, whoosh(.5), 20.4, .2); put(fx, golpef(1500), 21.2, .06)
put(fx, whoosh(1.2), 30.05, .2); put(fx, golpef(700), 31.75, .08); put(fx, whoosh(.5), 38.9, .2); put(fx, golpef(900), 42.1, .07); put(fx, whoosh(.5), 46.2, .18)
put(fx, whoosh(1.6), 53.6, .24); put(fx, abeja(1.2, 190, 240) * np.linspace(.2, 1, int(1.2 * SR)), 59.6, .1)
cierra(P)
