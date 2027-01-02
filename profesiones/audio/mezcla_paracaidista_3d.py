"""Sonido del paracaidista en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("paracaidista", globals())
cortes(P, (1.72, 3.98, 6.85, 9.65, 14.7, 17.15, 22.15, 25.7, 27.3, 31.7, 39.8, 43.65, 46.2, 48.65, 53.3, 55.2))
put(fx, tela(.9, 16), .75, .5); put(fx, golpef(300), 1.36, .16); [put(fx, whoosh(.6), 11.6 + i * 1.0, .20, (-.6, .6)[i % 2]) for i in range(3)]; put(fx, whoosh(.4), 12.6, .24)
put(fx, clunk(), 24.4, .24); put(fx, golpef(880), 24.45, .12); put(fx, tela(.8, 18), 24.8, .4); put(fx, clunk(), 29.8, .24); put(fx, golpef(980), 29.85, .12); put(fx, tela(.9, 16), 30.3, .45)
put(fx, whoosh(.7), 35.0, .32); put(fx, boom(), 35.3, .16); put(fx, tela(.9, 16), 40.25, .42); [put(fx, tela(.3, 20), q, .26, p) for q, p in ((43.8, .5), (44.2, -.5), (44.6, .5), (45.0, -.5), (45.4, .5), (45.8, -.5))]
put(fx, tela(.8, 18), 51.95, .38); put(fx, tela(1.0, 15), 53.5, .5); put(fx, golpef(260), 54.3, .12)
cierra(P)
