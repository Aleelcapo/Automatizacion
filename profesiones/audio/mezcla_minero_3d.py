"""Sonido del minero en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("minero", globals())
cortes(P, (3.3, 8.45, 13.6, 15.65, 18.6, 22.65, 26.65, 28.65, 32.4, 34.8, 43.15, 52.5, 55.1, 61.2))
[put(fx, clunk(), i * .32, .16, (-.3, .3)[i % 2]) for i in range(5)]; put(fx, boom(1.2), 2.05, .5); [put(fx, clunk(), q, .14) for q in np.arange(3.5, 6.6, .42)]
put(fx, whoosh(1.6), 11.6, .3); put(fx, golpef(620), 24.0, .05); put(fx, golpef(520), 41.85, .09); put(fx, golpef(900), 48.55, .12); put(fx, whoosh(.5), 48.7, .22); put(fx, golpef(740), 54.5, .07)
put(fx, whoosh(1.8), 55.2, .25); [put(fx, clunk(), q, .12) for q in np.arange(61.3, 62.7, .46)]; put(fx, whoosh(2.2, False), 62.9, .26)
cierra(P)
