"""Sonido del rescatista en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("rescatista", globals())
cortes(P, (2.3, 4.0, 9.35, 17.25, 18.75, 21.35, 24.05, 25.15, 28.4, 32.65, 39.3, 45.35, 47.7, 49.75, 52.2, 54.95))
put(fx, lp(noise(2.1), 500) * env(int(2.1 * SR), .8, .3) * 2, 0, .3); put(fx, whoosh(.5), 4.3, .16); put(fx, golpef(700), 9.4, .08); [put(fx, golpef(900), 15.6 + i * .15, .04) for i in range(5)]
put(fx, golpef(1100), 22.4, .07); put(fx, golpef(1500), 26.9, .06); put(fx, whoosh(.5), 32.8, .2); put(fx, golpef(420), 36.6, .14); put(fx, golpef(260), 40.05, .12)
[put(fx, lp(noise(.25), 1400) * env(int(.25 * SR), .01, .2), q, .16) for q in np.arange(52.5, 54.9, .42)]; put(fx, golpef(880), 57.55, .08); put(fx, whoosh(1.4, False), 59., .24)
cierra(P)
