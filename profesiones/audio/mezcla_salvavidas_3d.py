"""Sonido del salvavidas en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("salvavidas", globals())
cortes(P, (3.25, 8.0, 10.45, 15.02, 21.75, 31.62, 33.85, 45.25, 48.6, 57.95))
[put(fx, splash(.7), x, .28, p) for x, p in ((.05, .2), (1.0, -.2), (2.2, .1), (5.1, .3), (5.6, -.3), (6.2, .3), (6.8, -.3), (32.1, .2), (37.1, 0), (37.9, .2), (38.6, -.2), (45.3, .2), (45.9, 0), (53.1, .2))]
put(fx, whoosh(.4), 6.85, .3); put(fx, clunk(), 7.0, .3); put(fx, whoosh(.45), 3.55, .2); put(fx, whoosh(.9), 25.1, .14); put(fx, whoosh(.5), 32.0, .18)
[put(fx, bp(noise(.5), 1800, 4200) * env(int(.5 * SR), .2, .25), x, .05, p) for x, p in ((15.3, -.5), (41.3, .5), (54.9, -.4), (58.2, .4))]
put(fx, whoosh(.9), 51.1, .2, .4); put(fx, whoosh(2.4), 58.3, .2)
cierra(P)
