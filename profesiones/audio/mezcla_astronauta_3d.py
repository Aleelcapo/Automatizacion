"""Sonido del astronauta en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_astronauta.py").read_text(); i = src.rindex("P.cierra()")
exec(src[:i]); P.nombre = "astronauta_3d"
# latigazos: dentro del casco o en el agua suenan sordos, afuera suenan a aire
for x in (2.72, 8.84, 14.95, 29.46, 31.42, 35.96, 38.04, 58.0): put(fx, whoosh_agua(.5), x - .22, .40, .3 if int(x) % 2 else -.3)
for x in (4.2, 5.02, 6.62, 19.08, 20.34, 23.08, 24.82, 26.0, 27.55, 34.04, 41.38, 44.22, 46.52, 51.02, 55.5, 60.34): put(fx, whoosh(.42), x - .2, .32, .3 if int(x) % 2 else -.3)
put(fx, whoosh(1.5), 1.0, .34); [put(fx, gota(f), x, .22, p) for x, f, p in ((2.95, 700, .3), (3.3, 560, -.3), (3.75, 820, .2), (6.95, 480, -.4), (7.5, 640, .4))]
put(fx, whoosh_agua(.9), 6.66, .45); put(fx, burbujas(1.6, 22, (140, 420)), 7.0, .24)
for x, f in ((11.35, 420), (12.72, 520), (13.97, 640), (15.55, 760)): put(fx, gota(f), x, .34)
put(fx, burbujas(2., 120, (260, 1300)), 16.95, .34); [put(fx, clunk(), x, .12) for x in (17.1, 17.35)]
put(fx, clunk(), 23.3, .34); [put(fx, clunk(), x, .1, p) for x, p in ((23.95, .3), (24.18, -.3), (24.4, .3))]
put(fx, whoosh(1.1), 24.85, .34); put(fx, boom(1.4), 24.9, .28)
for x, p in ((28.0, .3), (28.65, -.3), (29.2, .3)): put(fx, clunk(), x, .2, p)
[put(fx, whoosh_agua(.55), x, .38, p) for x, p in ((29.95, -.5), (30.3, .5), (30.65, -.4), (31.0, .3))]; put(fx, burbujas(1.1, 90, (400, 1500)), 30.1, .2)
for x in (32.0, 32.6, 33.3): put(fx, clunk(), x, .16, .3 if int(x * 10) % 2 else -.3)
put(fx, clunk(), 37.95, .36); put(fx, burbujas(1.2, 26, (500, 1500)), 40.1, .2); put(fx, squelch(), 40.15, .16); put(fx, whoosh(.3), 42.9, .24)
put(fx, whoosh(2.0), 44.4, .2); put(fx, clunk(), 45.58, .3); put(fx, boom(.9), 45.58, .26)
put(fx, whoosh(.35), 54.1, .3); put(fx, whoosh(.4), 54.62, .18)
put(fx, clunk(), 55.75, .24); put(fx, aire(.9, 700), 55.9, .34); [put(fx, gota(f), x, .16, p) for x, f, p in ((56.5, 900, .4), (57.1, 760, -.4))]
put(fx, whoosh(.18), 58.95, .2); [put(fx, latido(), x, v) for x, v in ((58.2, .32), (58.85, .34), (59.5, .38), (60.1, .42))]
put(fx, whoosh(2.2), 60.4, .36)
# compresor: los golpes fuertes no tapan la voz
def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
V = P.voz + P.per; habla = np.minimum(1, suave((np.sqrt(suave(V[::48] ** 2, 60)) > .015).astype(float), 160) * 1.6)
en_ = np.sqrt(suave((P.fx[::48] ** 2).mean(1), 50)) + 1e-6; tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(1, tope / en_) ** .85; g = np.minimum(suave(g, 70), 1)
g = np.interp(np.arange(P.N), np.arange(len(g)) * 48, g); P.fx *= g[:, None]
if __name__ == "__main__": P.cierra()
