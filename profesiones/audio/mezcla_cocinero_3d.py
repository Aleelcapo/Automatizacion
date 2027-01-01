"""Sonido del cocinero en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
from tres import *; base("cocinero", globals())
cortes(P, (3.45, 6.2, 8.95, 10.85, 15.7, 17.5, 19.72, 21.75, 25.65, 27.6, 29.68, 32.12, 34.3, 36.9, 41.2, 42.4, 46.75, 50.2, 53.0, 58.0))
put(fx, llamarada(1.1), .1, .4); put(fx, hierve(2.2), 11.0, .14); [put(fx, gota(f), x, .18, p) for x, f, p in ((11.3, 420, -.4), (11.75, 520, .4), (12.2, 380, -.2), (12.65, 600, .3))]
put(fx, llamarada(1.2), 14.1, .5); put(fx, llamarada(1.), 14.7, .4); put(fx, metal(400), 20.1, .10, -.3); put(fx, hp(noise(1.1), 2500) * env(int(1.1 * SR), .3, .3), 24.5, .08)
[put(fx, metal(620), x, .05) for x in (30.7, 30.85, 31.0)]; put(fx, whoosh(.8), 35.0, .24); put(fx, whoosh(.35), 41.22, .26)
[put(fx, gota(f), 42.55 + i * .13, .20, (i % 3 - 1) * .4) for i, f in enumerate((500, 640, 420, 720, 560, 380, 610))]
[put(fx, clunk(), 53.1 + i * .29, .14, (-.3, .3)[i % 2]) for i in range(6)]; put(fx, whoosh(.6), 55.4, .3)
cierra(P)
