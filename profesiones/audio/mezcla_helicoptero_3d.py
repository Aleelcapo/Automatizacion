"""Sonido del helicóptero en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("helicoptero", globals())
cortes(P, (4.36, 13.22, 15.92, 18.96, 21.65, 22.8, 25.5, 26.8, 30.65, 32.2, 39.07, 40.5, 46.1, 49.2, 51.35, 54.35))
put(fx, llamarada(1.2), .05, .5); [put(fx, golpef(300 + 90 * i), .12 + i * .09, .10, (-.4, .4)[i % 2]) for i in range(4)]
put(fx, whoosh(1.9), 6.9, .22, .3); put(fx, whoosh(.5), 16.35, .2); [put(fx, whoosh(.5), x, .12, p) for x, p in ((23.3, -.4), (23.9, .4), (24.5, -.3), (25.1, .3))]
[put(fx, clunk() * .5, 25.6 + .8 * (i / 9) ** .8, .10) for i in range(9)]; put(fx, whoosh(.8), 41.1, .3); put(fx, temblor(1.4), 41.5, .08); put(fx, clunk(), 50.3, .16); put(fx, whoosh(.9), 56.5, .14)
cierra(P)
