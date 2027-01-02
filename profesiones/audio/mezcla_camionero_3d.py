"""Sonido del camionero en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("camionero", globals())
cortes(P, (1.72, 3.98, 7.55, 13.8, 15.7, 22.3, 25.05, 27.1, 31.3, 39.3, 42.5, 46.0, 48.4, 50.35, 55.0))
put(fx, whoosh(.9), 1.0, .5); [put(fx, golpef(240), q, .12) for q in (5.15, 5.6, 6.0)]; put(fx, llamarada(1.6), 11.4, .16); put(fx, golpef(330), 12.6, .12)
put(fx, clunk(), 18.9, .3); put(fx, golpef(620), 18.95, .10); put(fx, whoosh(2.2), 20.0, .26); put(fx, golpef(520), 22.55, .16); put(fx, bocina(.7), 26.3, .2)
put(fx, whoosh(.6), 32.3, .2); put(fx, whoosh(2.), 37.2, .16); [put(fx, golpef(900 + 130 * i), 43.7 + i * .16, .05, (-.5, .5)[i % 2]) for i in range(9)]; put(fx, grava(1.5), 43.7, .3); put(fx, whoosh(.8), 47.9, .4)
put(fx, whoosh(.9), 53.9, .4); put(fx, siseo(1.1) * np.exp(-T(1.1) * 2), 56.6, .12); [put(fx, golpef(700 + 90 * i), 57.2 + i * .5, .025, (-.4, .4)[i % 2]) for i in range(4)]
cierra(P)
