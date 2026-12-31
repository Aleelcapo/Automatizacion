"""Sonido del marinero en 3D: la mezcla de la muestra más los vuelos de cámara."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_marinero_vida.py").read_text(); i = src.rindex("P.cierra()")
exec(src[:i]); P.nombre = "marinero_3d"
put(fx, whoosh(.45), 5.92, .42); put(fx, whoosh(.6, False), 10.92, .45); put(fx, rompe(1.), 12.5, .3, -.3); put(fx, whoosh(.8), 15.8, .3, .3)
# compresor: los golpes fuertes no tapan la voz y los detalles suaves se siguen oyendo
def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
V = P.voz + P.per; habla = np.minimum(1, suave((np.sqrt(suave(V[::48] ** 2, 60)) > .015).astype(float), 160) * 1.6)
en = np.sqrt(suave((P.fx[::48] ** 2).mean(1), 50)) + 1e-6; tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(1, tope / en) ** .85; g = np.minimum(suave(g, 70), 1)
g = np.interp(np.arange(P.N), np.arange(len(g)) * 48, g); P.fx *= g[:, None]
if __name__ == "__main__": P.cierra()
