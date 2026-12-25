"""Pista completa del buzo. uso: python3 mezcla_buzo.py"""
from lib import *
P = Pista("buzo", {"a": 3.1, "b": 9.65, "c": 20.4, "d": 36.5, "e": 49.1, "f": 56.4, "g": 70.4}, {k: radio for k in "abc"}); en, put, fx, mu, dial, N, FIN = P.en, P.put, P.fx, P.mu, P.dial, P.N, P.FIN
t = np.arange(N) / SR; fuera = en(34.75); err = (en(50.7), en(56.4)); cam = en(58.7)
agua = lp(R.standard_normal(N), 160) * 3.2 + bp(R.standard_normal(N), 160, 520) * .5; mar = olas(N); zumb = (np.sin(2 * np.pi * 58 * t) + .5 * np.sin(2 * np.pi * 116.4 * t)) * .5 + bp(R.standard_normal(N), 200, 900) * .3
bajo = suena(((t < fuera) | ((t > err[0]) & (t < err[1]))).astype(float), .3)[:N]; adentro = suena((t > cam).astype(float), .5)[:N]; f = lambda x: np.pad(x, (0, N - len(x)), mode="edge"); bajo, adentro = f(bajo), f(adentro)
fx += (agua * bajo * .07 + mar * np.clip(1 - bajo - adentro, 0, 1) * .05 + zumb * adentro * .035)[:, None]
# subida: chaleco que se infla, respiración y computadora que avisa
put(fx, boom(), .05, .4); put(fx, siseo(2.6), .1, .16, .3); put(fx, burbujas(4, 30), .1, .22); put(fx, siseo(dial["a"][1] - dial["a"][0]), dial["a"][0], .07, .3)
for q in (en(4.9), en(8.0), en(14.2), en(21.2), en(24.9)): put(fx, respira(), q, .24, -.2)
for q in np.arange(en(8.2), en(20.0), 1.15): put(fx, alarma(2), q, .05, .5)
for q, g in ((en(3.8), .3), (en(10.5), .24), (en(21.1), .28), (en(24.7), .26)): put(fx, whoosh_agua(1.3), q - .5, g)
x = T(en(18.3) - en(13.5)); put(fx, np.sin(2 * np.pi * np.cumsum(70 + 26 * x) / SR) * (x / x[-1]) ** 1.5 * env(len(x), .1, .06), en(13.5), .22); put(fx, boom(), en(17.72), .36)
put(fx, siseo(1.1), en(21.4), .22, .3); put(fx, burbujas(2.6, 60), en(21.4), .34)
for q in np.arange(en(26.4), en(31.4), .82): put(fx, latido(), q, .34)
put(fx, click(), en(32.0), .8); put(fx, siseo(.35), en(32.02), .4); put(fx, gas(2.6), en(32.2), .6); put(fx, burbujas(2.2, 90, (500, 1700)), en(32.7), .30)
# superficie
put(fx, splash(), fuera - .1, .42); put(fx, whoosh(.8), en(37.2) - .4, .2); put(fx, boom(1.8), en(37.9), .34); put(fx, tictac(en(43.4) - en(39.3)), en(39.3), .2, .2)
z = T(.9); put(fx, sum(np.sin(2 * np.pi * h * z + R.uniform(0, 6)) for h in (2093, 2217, 2349, 3136)) * np.abs(np.sin(2 * np.pi * 13 * z)) * env(len(z), .2, .4) * .2, en(44.6), .20); put(fx, clunk(), en(46.2), .22); put(fx, boom(), en(47.8), .34); [put(fx, latido(), q, .3) for q in np.arange(en(48.0), dial["e"][1], .75)]
# el error: vuelve a hundirse
put(fx, splash(1.4), err[0], .3); put(fx, burbujas(err[1] - err[0], 26), err[0], .24); put(fx, whoosh_agua(1.6), en(52.8), .3); put(fx, boom(2.), en(55.9), .4); put(fx, alarma(5), dial["f"][0] - .2, .06, .3)
# oxígeno y cámara
put(fx, siseo(1.2), en(57.9), .2); put(fx, clunk(), en(58.95), .5); put(fx, clunk(), en(59.2), .4); put(fx, siseo(2.6) * np.linspace(1, .3, int(2.6 * SR)), en(59.5), .14); put(fx, burbujas(2.8, 26, (600, 2000)) * np.linspace(1, 0, int(2.8 * SR)), en(60.3), .2)
put(fx, whoosh(.8), en(64.28) - .5, .22); put(fx, chime((784, 1046)), en(68.0), .08); put(fx, whoosh(.9), en(71.0) - .5, .22); put(fx, boom(2.), FIN - 1.45, .34)
# música: la menor, 92 ppm
B = 60 / 92; A = [(45, 52, 57, 60, 64), (41, 53, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]; H = [(41, 53, 57, 60, 65), (43, 50, 55, 59, 62), (45, 52, 57, 60, 64), (48, 52, 55, 60, 64)]
corte = dial["f"][0] - .1; sube = en(63.5)
P.bloque(0, en(26.3), A, B, (1.05, 1.2), 1.1, 2, 1100); P.bloque(en(26.3), fuera, A, B, (.9, 1.2), .8, 0, 900); P.bloque(fuera, en(44.5), A, B, (.7, .8), .45, 0, 700); P.bloque(en(44.5), corte, A, B, (1., 1.45), 1.1, 2, 1300)
r = T(3.); put(mu, bp(noise(3.), 500, 3500) * (r / 3) ** 2.5 * .5, corte - 3., .4); put(mu, pad((45, 52, 57), sube - corte - .5, 500), corte + .6, .18)
P.bloque(sube, FIN - 1.45, H, B, (.95, 1.25), .8, 1, 1500); [put(mu, nota(m), sube + i * 4 * B, .10, .2) for i, m in enumerate((72, 74, 76, 79, 77)) if sube + i * 4 * B < FIN - 2]; put(mu, pad((45, 52, 57, 60, 64), 2.4, 1100), FIN - 1.45, .22)
P.cierra()
