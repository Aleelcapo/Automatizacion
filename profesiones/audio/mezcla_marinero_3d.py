"""Sonido del marinero en 3D: la mezcla de la muestra más los vuelos de cámara."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_marinero_vida.py").read_text(); i = src.rindex("P.cierra()")
exec(src[:i]); P.nombre = "marinero_3d"
put(fx, whoosh(.45), 5.92, .42); put(fx, whoosh(.6, False), 10.92, .45); put(fx, rompe(1.), 12.5, .3, -.3); put(fx, whoosh(.8), 15.8, .3, .3)
# segunda parte: un soplo por cada salto de cámara y los sonidos de cada acción nueva
for x, v in ((17.02, .4), (18.88, .3), (20.74, .4), (22.98, .4), (24.2, .5), (27.6, .5), (29.6, .5), (32.72, .55), (35.4, .3), (39.15, .28), (41.78, .26), (44.8, .5), (48.9, .45), (51.05, .4), (52.64, .5), (54.75, .45), (55.62, .3), (57.1, .4)): put(fx, whoosh(.42), x, v, .3 if int(x) % 2 else -.3)
put(fx, whoosh(.3), 19.22, .45); put(fx, rompe(1.), 23.38, .6, .3); put(fx, trueno(1.8), 23.44, .3); put(fx, boom(), 26.05, .3); put(fx, trueno(1.6), 26.92, .2, -.3); put(fx, clunk(), 27.35, .25, .3)
put(fx, chime((784, 1046)), 27.85, .05); put(fx, rompe(1.), 34., .45); [put(fx, tictac(1.2), x, .2) for x in (36.7,)]; put(fx, splash(.8), 41.2, .28); [put(fx, latido(), x, v) for x, v in ((42.9, .3), (43.6, .22), (44.4, .14))]
put(fx, trueno(1.4), 44.99, .22); put(fx, clunk(), 45.5, .25); put(fx, clunk(), 48.24, .4); put(fx, whoosh(.3), 48.0, .4); put(fx, boom(), 51.5, .28); put(fx, clunk(), 53.95, .3); put(fx, boom(), 53.97, .26); put(fx, splash(.7), 55.1, .25)
put(fx, splash(1.2), 55.76, .5); put(fx, clunk(), 56.74, .3); put(fx, boom(), 58., .22); put(fx, boom(), 60.42, .34); put(fx, trueno(1.6), 60.52, .2)
# compresor: los golpes fuertes no tapan la voz y los detalles suaves se siguen oyendo
def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
V = P.voz + P.per; habla = np.minimum(1, suave((np.sqrt(suave(V[::48] ** 2, 60)) > .015).astype(float), 160) * 1.6)
en = np.sqrt(suave((P.fx[::48] ** 2).mean(1), 50)) + 1e-6; tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(1, tope / en) ** .85; g = np.minimum(suave(g, 70), 1)
g = np.interp(np.arange(P.N), np.arange(len(g)) * 48, g); P.fx *= g[:, None]
if __name__ == "__main__": P.cierra()
