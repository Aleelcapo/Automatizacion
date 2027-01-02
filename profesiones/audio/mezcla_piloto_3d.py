"""Sonido del piloto en 3D: la mezcla original (con las voces de la serie) más los cortes de cámara y cada acción nueva. Los tiempos de acá abajo son los de la primera versión; re() los pasa a los nuevos."""
import json, pathlib, subprocess, types
D0 = pathlib.Path(__file__).parent; s = (D0 / "mezcla.py").read_text(); exec(s[:s.index("# ---------- mezcla: música")])
V0 = dict(a=(3.302, 5.349), b=(11.129, 12.521), c=(24.751, 27.085), d=(39.968, 44.999), e=(47.248, 48.05), f=(51.841, 53.638), g=(56.878, 58.559), h=(64.43, 66.706), i=(80.976, 82.467))
xa = [0.] + [x for k in "abcdefghi" for x in V0[k]] + [86.276]; xb = [0.] + [x for k in "abcdefghi" for x in dial[k]] + [FIN]; re_ = lambda x: float(np.interp(x, xa, xb))
def golpef(f=520): q = T(1.1); return sum(np.sin(2 * np.pi * f * h * q) * np.exp(-q * (4 + h * 2.2)) / h ** .6 for h in (1, 2.31, 3.74, 5.2)) * env(len(q), .002, .1) * .4
for i, x in enumerate((3, 5.62, 8.95, 12.72, 16.4, 19.95, 24.62, 27.2, 30.55, 36.2, 38.12, 42.75, 45.2, 47.12, 48.3, 51.7, 53.78, 56.78, 58.65, 62.78, 64.3, 66.82, 70.3, 71.5, 77.85, 80.75, 82.55)): put(fx, whoosh(.42), re_(x) - .2, .28, .3 if i % 2 else -.3)
put(fx, whoosh(1.5, False), re_(13.3), .26); put(fx, golpef(900), re_(22.5), .07); put(fx, golpef(300), re_(31.6), .14); put(fx, golpef(1200), re_(36.5), .06); [put(fx, golpef(700 + 120 * i), re_(43 + i * .5), .05, -.4 + .2 * i) for i in range(4)]
[put(fx, click(), re_(x), .22) for x in np.arange(45.5, 46.9, .11)]; put(fx, whoosh(1.3, False), re_(62.9), .34); put(fx, whoosh(1.6), re_(67.1), .18); put(fx, golpef(980), re_(70.5), .06); [put(fx, sirena_, re_(82.6), .05, p) for sirena_, p in ((np.sin(2 * np.pi * np.cumsum(760 + 180 * np.sin(2 * np.pi * 1.3 * T(2.4))) / SR) * env(int(2.4 * SR), .4, .8), .4),)]
# mismo nivel que el resto de la serie: voz -19,5, música -29,8, efectos -28 cuando alguien habla
V = voz + per; e = np.sqrt(np.convolve(V[::48] ** 2, np.ones(120) / 120, "same")); act = np.convolve((e > .012).astype(float), np.ones(180) / 180, "same").repeat(48)[:N]; act = np.pad(act, (0, N - len(act)))
mu *= (1 - .50 * act)[:, None]; fx *= (1 - .38 * act)[:, None]; niv = lambda x: np.sqrt(np.mean(x[act > .9] ** 2)) + 1e-9; mu *= niv(V) * 10 ** (-10.3 / 20) / niv(mu); fx *= niv(V) * 10 ** (-8.5 / 20) / niv(fx)
def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
en_ = np.sqrt(suave((fx[::48] ** 2).mean(1), 50)) + 1e-6; habla = np.minimum(1, act[::48] * 1.6); tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(suave(np.minimum(1, tope / en_) ** .85, 70), 1); fx *= np.interp(np.arange(N), np.arange(len(g)) * 48, g)[:, None]
fin = np.minimum(1, (FIN - np.arange(N) / SR) / .5)[:, None]; mix = V[:, None] + (mu + fx) * fin; mix *= .9 / np.abs(mix).max()
db = lambda x: 20 * np.log10(niv(x)); print("voz %.1f, música %.1f, efectos %.1f dB | duración %.2f" % (db(V), db(mu), db(fx), FIN), dial)
wavfile.write(D / "piloto_3d_mezcla.wav", SR, (mix * 32767).astype(np.int16)); json.dump({"duracion": round(FIN, 3), "narrador": mapa, "dialogos": dial}, open(D / "piloto_tiempos.json", "w"), indent=1)
