"""Sonido de la muestra "vida" del marinero: la mezcla original más los efectos de los planos nuevos."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_marinero.py").read_text()
# fuera los efectos de los primeros 17 s, que iban con los planos viejos
a, b = src.index("put(fx, whoosh(1.), 0, .5)"), src.index("put(fx, boom(), 19.5")
exec(src[:a] + src[b:].replace("P.cierra()", ""))
P.nombre = "marinero_vida"
def trueno(d=2.6): q = T(d); return lp(noise(d), 260) * 6 * np.exp(-q * 1.7) * (.5 + .5 * np.sin(2 * np.pi * 3.1 * q + 1) ** 2) * env(len(q), .01, .4) + bp(noise(d), 600, 5000) * np.exp(-q * 16) * 1.2
def rompe(d=1.5): q = T(d); return bp(noise(d), 200, 5200) * np.minimum(1, q / .12) * np.exp(-np.maximum(0, q - .12) * 2.4) * 1.8 + lp(noise(d), 160) * np.exp(-q * 3) * 6
def crece(d): q = T(d) / d; return lp(noise(d), 420) * q ** 2.2 * 5 + bp(noise(d), 500, 2600) * q ** 3 * .9
def hondo(d): q = T(d); return lp(noise(d), 230) * 4 * env(len(q), .03, .12) + np.sin(2 * np.pi * 46 * q) * .35 * env(len(q), .05, .15)
def helices(d): q = T(d); return lp(noise(d), 500) * 3 * (.25 + .75 * np.maximum(0, np.sin(2 * np.pi * 9 * q)) ** 3) * env(len(q), .08, .1)
def aire(): return bp(noise(.42), 700, 4200) * np.sin(np.pi * (T(.42) / .42) ** .6) * .9
ll = hp(noise(17.4), 2400) * env(int(17.4 * SR), .05, .5); tt = np.arange(len(ll)) / SR; put(fx, ll * np.where((tt > 2.05) & (tt < 3.02), .05, 1), 0, .035)
put(fx, trueno(), .05, .32); put(fx, crece(.62), 0, .5); put(fx, rompe(), .6, .75); put(fx, boom(), .62, .7)
put(fx, whoosh(.9), 1.15, .55); put(fx, splash(1.2), 2.03, .9); put(fx, boom(), 2.05, .8)
put(fx, hondo(.98), 2.06, .6); put(fx, burbujas(.95, 34, (180, 700)), 2.08, .42); put(fx, helices(.9), 2.1, .22, .4)
put(fx, splash(1.1), 3.02, .75); put(fx, aire(), 3.08, .75); put(fx, trueno(1.8), 3.26, .22, .4)
[put(fx, latido(), x, .5) for x in (3.7, 4.12)]; put(fx, trueno(1.2), 3.82, .16, -.4)
put(fx, whoosh(.45), 4.45, .4); put(fx, campana(), 4.95, .06, .4); put(fx, campana(), 5.4, .06, .4); put(fx, rompe(1.), 5.35, .26, -.4); put(fx, trueno(1.8), 5.52, .2, .3)
put(fx, sirena(1.6), 6.2, .22); put(fx, helices(1.8) * np.linspace(1, .2, int(1.8 * SR)), 6.15, .3); [put(fx, splash(.8), x, .16, p) for x, p in ((6.7, -.4), (7.5, .3))]
put(fx, whoosh(2.4), 8.1, .5); [put(fx, latido(), x, .3) for x in (8.2, 8.9)]; put(fx, boom(), 9.55, .34); put(fx, chime((520, 392)), 9.58, .05)
put(fx, clunk(), 11.2, .22, .5); put(fx, tictac(2.0), 11.25, .3); [put(fx, latido(), x, .34) for x in (12.5, 13.25, 13.8)]; put(fx, boom(2.), 13.2, .42)
put(fx, whoosh(.4), 14.02, .35); put(fx, trueno(2.), 14.46, .34); put(fx, boom(), 14.42, .4)
put(fx, whoosh(.45, False), 15.35, .22); put(fx, whoosh(.7), 15.76, .75); put(fx, splash(1.), 16.6, .7, .2); put(fx, boom(), 16.62, .35)
P.cierra()
