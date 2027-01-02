"""Sonido del guardaparques en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("guardaparques", globals())
cortes(P, (2.4, 5.2, 13.4, 15.1, 18.6, 23.5, 26.15, 28.35, 33.7, 36.2, 39.15, 44.9, 49.1))
put(fx, whoosh(1.4), 3.6, .2); put(fx, golpef(600), 7.4, .07); [put(fx, golpef(v), q, .08) for q, v in ((9.4, 420), (10.5, 360), (11.1, 980))]; put(fx, golpef(1700), 19.75, .07); put(fx, whoosh(.5), 20.3, .2)
put(fx, whoosh(.5), 25.1, .14); put(fx, golpef(300), 34.45, .12); [put(fx, click(), q, .12) for q in np.arange(37.6, 39.1, .11)]; put(fx, golpef(220), 41.4, .16); put(fx, whoosh(.5), 42.0, .26)
put(fx, whoosh(.4), 46.2, .22); [put(fx, golpef(900 + 140 * (i % 4)), 53.4 + i * .42, .035, (-.5, .5)[i % 2]) for i in range(9)]; put(fx, golpef(740), 54.2, .08)
cierra(P)
