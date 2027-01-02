"""Sonido del cirujano en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("cirujano", globals())
cortes(P, (3.7, 5.75, 8.55, 15.18, 19.0, 21.05, 27.65, 32.08, 35.18, 37.52, 40.1, 43.1, 44.8, 49.22, 51.05, 53.45, 54.8, 56.0, 61.42))
put(fx, squelch(), 1.62, .34); put(fx, boom(.8), 1.64, .30); put(fx, chorro(1.1), 1.66, .26); put(fx, metal(), .25, .10)
[put(fx, latido(), x, .30) for x in (.15, .75)]; [put(fx, gota(f), x, .16, p) for x, f, p in ((2.5, 520, -.4), (2.85, 430, .4), (3.2, 610, 0))]
put(fx, whoosh(.45), 14.05, .30, -.4); put(fx, whoosh(.45), 14.72, .30, .4); put(fx, squelch(), 15.86, .22)
for x in (25.35, 26.65): put(fx, whoosh(.5), x - .2, .28)
put(fx, whoosh_agua(.9), 28.5, .22); put(fx, squelch(), 33.0, .16); put(fx, squelch(), 34.5, .16); put(fx, squelch(), 36.68, .14); put(fx, squelch(), 37.05, .14)
put(fx, squelch(), 46.72, .30); put(fx, squelch(), 48.25, .26); put(fx, whoosh(.35), 47.4, .22)
put(fx, whoosh_agua(1.2), 53.5, .34); put(fx, burbujas(1.2, 30, (160, 500)), 53.6, .2); put(fx, whoosh(.5), 59.1, .24); put(fx, whoosh(1.6), 61.8, .24)
cierra(P)
