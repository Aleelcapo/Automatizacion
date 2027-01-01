"""Sonido del buzo en 3D: la mezcla anterior más los cortes de cámara y cada acción nueva."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_buzo.py").read_text(); i = src.rindex("P.cierra()")
exec(src[:i]); P.nombre = "buzo_3d"
# latigazos de cámara: bajo el agua suenan sordos, afuera suenan a aire
for x in (3.4, 6.2, 7.75, 14.16, 16.95, 26.45, 30.0, 31.42, 43.08, 59.28): put(fx, whoosh_agua(.5), x - .22, .42, .3 if int(x) % 2 else -.3)
for x in (12.08, 23.86, 34.22, 37.42, 40.0, 44.42, 49.45, 53.84, 61.82, 63.98, 65.72, 67.03, 70.22, 71.02, 77.14, 78.34): put(fx, whoosh(.42), x - .2, .34, .3 if int(x) % 2 else -.3)
# arranque del fondo, arena y subida
put(fx, lp(noise(1.6), 900) * np.exp(-T(1.6) * 2.2), .04, .5); put(fx, burbujas(2.6, 50, (220, 900)), .5, .22); put(fx, whoosh_agua(1.5), 10.45, .55); put(fx, burbujas(1.7, 70), 10.45, .3, .3)
put(fx, click(), 12.1, .3); put(fx, click(), 23.88, .3)  # la radio
for x in (17.3, 18.4, 19.4, 20.1, 20.5): put(fx, latido(), x, .26)
put(fx, squelch(), 20.87, .55); put(fx, boom(1.2), 20.88, .3); put(fx, burbujas(1.1, 110), 20.9, .36)
put(fx, chime((784, 1046)), 22.75, .05); put(fx, siseo(1.4), 26.75, .2); put(fx, burbujas(1.5, 110), 26.8, .32); put(fx, whoosh_agua(1.1), 28.0, .4)
put(fx, whoosh_agua(1.3), 30.2, .45); [put(fx, chime((1568,))[:int(.2 * SR)], x, .025, p) for x, p in ((32.1, -.4), (32.5, .3), (32.9, -.1), (33.2, .4), (33.5, -.3), (33.8, .2))]
put(fx, clunk(), 36.68, .22); put(fx, burbujas(1.1, 90, (400, 1500)), 37.45, .32); put(fx, splash(1.5), 38.93, .4)
put(fx, whoosh(.7), 46.9, .3); put(fx, whoosh(1.3), 47.3, .22); put(fx, temblor(1.0), 49.55, .10); [put(fx, latido(), x, .3) for x in (50.85, 51.5, 52.15)]
put(fx, clunk(), 54.0, .14); put(fx, clunk(), 54.42, .14); put(fx, clunk(), 54.84, .14)  # se golpea las piernas
put(fx, splash(1.6), 55.5, .45); put(fx, burbujas(1.4, 90), 55.55, .3); [put(fx, latido(), x, v) for x, v in ((59.5, .34), (60.3, .26), (61.2, .16))]
put(fx, clunk(), 61.98, .34); put(fx, whoosh(.3), 62.9, .3); put(fx, click(), 64.6, .45); put(fx, siseo(.9), 64.62, .2)
put(fx, clunk(), 66.52, .7); put(fx, boom(1.3), 66.53, .34); put(fx, clunk(), 66.78, .3); put(fx, siseo(1.2), 66.6, .14)
put(fx, burbujas(1.8, 40, (700, 2400)) * np.linspace(1, .2, int(1.8 * SR)), 67.5, .2)
for i in range(11): put(fx, ruedas()[:int(.16 * SR)], 73.8 + i * .15, .07, (i % 3 - 1) * .4)
put(fx, chime((784, 988, 1175)), 75.5, .05); [put(fx, clunk(), x, .07, .2) for x in (77.3, 77.58, 77.86)]
# último golpe: la caída al agua, cortada en seco
put(fx, whoosh(.75), 80.95, .55); z = splash(.5); put(fx, z, 81.42, .55)
# compresor: los golpes fuertes no tapan la voz
def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
V = P.voz + P.per; habla = np.minimum(1, suave((np.sqrt(suave(V[::48] ** 2, 60)) > .015).astype(float), 160) * 1.6)
en_ = np.sqrt(suave((P.fx[::48] ** 2).mean(1), 50)) + 1e-6; tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(1, tope / en_) ** .85; g = np.minimum(suave(g, 70), 1)
g = np.interp(np.arange(P.N), np.arange(len(g)) * 48, g); P.fx *= g[:, None]
if __name__ == "__main__": P.cierra()
