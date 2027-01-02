"""Sonido del controlador en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("controlador", globals())
cortes(P, (1.72, 4.15, 8.7, 11.0, 13.5, 17.5, 20.2, 23.05, 27.3, 29.5, 34.75, 39.2, 43.15, 47.05, 60.4))
put(fx, whoosh(1.2), .9, .5); put(fx, golpef(880), 2.95, .09); put(fx, whoosh(1.6), 11.2, .22); put(fx, clunk(), 18.68, .3); put(fx, golpef(1200), 18.7, .05)
[put(fx, golpef(1400 + 200 * (i % 2)), 24.4 + i * .45, .03, (-.6, .6)[i % 2]) for i in range(6)]; put(fx, golpef(1100), 30.0, .08); [put(fx, clunk(), q, .2) for q in (39.5, 40.4)]
put(fx, golpef(1100), 45.2, .08); put(fx, whoosh(1.4), 48.9, .2); [put(fx, golpef(1500 + 90 * (i % 5)), 52 + i * .19, .012, (-.5, .5)[i % 2]) for i in range(8)]; put(fx, whoosh(1.4, False), 61.2, .34)
cierra(P)
