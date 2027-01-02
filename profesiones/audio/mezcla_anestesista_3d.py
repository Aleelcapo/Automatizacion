"""Sonido del anestesista en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("anestesista", globals())
cortes(P, (1.6, 4.9, 7.6, 11.4, 17.0, 20.4, 25.55, 28.1, 30.8, 35.45, 41.55, 44.45, 46.3, 51.15, 53.3, 57.55))
put(fx, golpef(900), 5.75, .07); put(fx, whoosh(.5), 14.4, .2); put(fx, whoosh(.4), 22.55, .18); put(fx, whoosh(.4), 24.65, .18); put(fx, whoosh(.7), 25.7, .2)
[put(fx, golpef(v), q, .12) for q, v in ((28.55, 300), (29.05, 300))]; put(fx, whoosh(.5), 29.55, .28); put(fx, golpef(520), 29.95, .12); put(fx, whoosh(.5), 31.1, .2); put(fx, golpef(1200), 34.15, .06)
put(fx, golpef(1500), 38.3, .05); put(fx, whoosh(.4), 38.6, .2); put(fx, whoosh(.4), 40.1, .18); put(fx, whoosh(.4), 44.6, .16); put(fx, golpef(620), 55.0, .08)
cierra(P)
