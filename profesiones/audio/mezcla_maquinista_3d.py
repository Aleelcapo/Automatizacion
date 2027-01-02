"""Sonido del maquinista en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("maquinista", globals())
cortes(P, (3.35, 7.95, 15.5, 17.7, 20.25, 24.5, 27.3, 28.55, 30.65, 37.6, 41.0, 46.75, 52.65, 56.7))
put(fx, lp(noise(1.6), 300) * np.linspace(0, 1, int(1.6 * SR)) ** 2 * 3, .1, .5); put(fx, whoosh(.5), 1.45, .4)
[put(fx, whoosh(.4), x, .18, p) for x, p in ((6.6, .5), (6.75, -.5))]; put(fx, whoosh(2.6), 12., .16); put(fx, golpef(700), 16.9, .12); put(fx, golpef(440), 8.75, .14)
[put(fx, clunk() * .6, 38.15 + i * .345 / 2 * 1, .11) for i in range(13)]; [put(fx, clunk() * .6, 43.7 + i * .172, .10) for i in range(17)]
put(fx, whoosh(.5), 41.3, .18); put(fx, whoosh(.5), 43.45, .2); [put(fx, golpef(900 + 170 * i), 49.05 + i * .11, .07, (-.5, .5)[i % 2]) for i in range(6)]; [put(fx, golpef(760 + 210 * i), 55.3 + i * .12, .09, (-.5, .5)[i % 2]) for i in range(7)]
put(fx, siseo(1.2) * np.exp(-T(1.2) * 1.6), 57.0, .10); put(fx, whoosh(1.6), 58.1, .16)
cierra(P)
