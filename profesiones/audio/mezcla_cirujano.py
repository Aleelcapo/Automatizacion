"""Pista completa del cirujano (segundos de la pista final). uso: une.py cirujano ... y después python3 mezcla_cirujano.py"""
from lib import *
F = json.load(open(D / "cirujano_frases.json")); P = Pista("cirujano", {"a": F["01"], "b": F["05"], "c": F["11"], "d": F["12"], "e": F["13"]}, cola=1.9); put, fx, mu, dial, N, FIN = P.put, P.fx, P.mu, P.dial, P.N, P.FIN
t = np.arange(N) / SR; quir = [(3.65, 5.75), (19., 21.05), (23.8, 27.65), (43.1, 44.8), (49.2, 51.05), (56., 57.2), (61.4, FIN)]
sala = suena(sum(((t >= a) & (t < b)).astype(float) for a, b in quir), .3)[:N]; sala = np.pad(sala, (0, N - len(sala)), mode="edge")
fx += (bp(R.standard_normal(N), 120, 700) * .35 * (.35 + .65 * sala) * .05)[:, None]
def bip(f=988, d=.11): q = T(d); return (np.sin(2 * np.pi * f * q) + .25 * np.sin(4 * np.pi * f * q)) * env(len(q), .004, .03)
def metal(): q = T(.5); return sum(np.sin(2 * np.pi * h * q) * np.exp(-q * k) for h, k in ((2350, 14), (3710, 19), (5230, 26))) * .5 + hp(noise(.5), 3000) * np.exp(-q * 90) * .8
def clic(): q = T(.09); return hp(noise(.09), 1800) * np.exp(-q * 75) + np.sin(2 * np.pi * 1500 * q) * np.exp(-q * 60) * .6
def chorro(d): q = T(d); return (bp(noise(d), 180, 1500) * (.55 + .45 * np.sin(2 * np.pi * 1.2 * q) ** 2) + lp(noise(d), 160) * 2) * env(len(q), .05, .3)
# monitor: el pulso se acelera y después se calma
q = 3.7
while q < FIN - .6:
    ritmo = 128 if q < 27 else (112 if q < 50 else 82); g = .10 if any(a <= q < b for a, b in quir) else .032; put(fx, bip(988 if q > 50 else 880), q, g, .35); q += 60 / ritmo
for a, b in ((3.75, 5.7), (43.1, 44.7)): [put(fx, bip(620, .2), x, .07, .4) for x in np.arange(a, b, .42)]
# el corte y la sangre
put(fx, boom(), .05, .42); put(fx, whoosh(.8), .2, .2); put(fx, hp(noise(.5), 3500) * env(int(.5 * SR), .1, .3), 1.8, .2); put(fx, boom(), 2.3, .42); put(fx, chorro(1.6), 2.3, .22)
put(fx, chorro(3.), 5.7, .24); put(fx, whoosh_agua(1.6), 6.3, .34); [put(fx, latido(), x, .34) for x in np.arange(5.9, 8.3, .55)]
[put(fx, clunk(), 8.65 + i * .22, .15, (-.5, 0, .5, -.25, .25)[i]) for i in range(5)]; put(fx, burbujas(2., 24, (160, 420)), 10.7, .3)
# la bandeja y el dedo
put(fx, whoosh(.7), 12.45, .22); put(fx, metal(), 12.95, .14); put(fx, boom(1.), 13.9, .22); put(fx, boom(1.), 14.65, .22); put(fx, whoosh(.6), 15.2, .26); put(fx, lp(noise(.25), 500) * np.exp(-T(.25) * 16) * 5, 15.85, .30); put(fx, boom(), 15.88, .36); put(fx, chorro(.75), 15.2, .2)
[put(fx, latido(), x, .32) for x in np.arange(16.6, 18.9, .7)]; put(fx, tictac(2.4), 21.3, .16); [put(fx, latido(), x, .28) for x in np.arange(21.3, 23.6, .8)]; put(fx, chime((784, 1046)), 23.1, .07)
for x in (23.6, 25.7, 26.9): put(fx, whoosh(.6), x, .16)
# aspirar, pinzas, manguera, coser
x = T(3.8); put(fx, (bp(noise(3.8), 700, 3600) * .5 + burbujas(3.8, 34, (240, 800)) * .7) * env(len(x), .25, .3), 28.2, .22, .3)
for a in (32.95, 34.55): put(fx, whoosh(.5), a - .5, .16); put(fx, metal(), a, .16); [put(fx, clic(), a + .05 + i * .07, .3) for i in range(3)]
put(fx, (bp(noise(1.9), 900, 7000)) * np.linspace(1, .0, int(1.9 * SR)) ** .6 * .5, 35.1, .22); [put(fx, clic(), a, .3) for a in (36.65, 37.05)]
put(fx, whoosh(.7), 38.3, .16); [put(fx, clic(), 39.25 + i * .12, .17) for i in range(7)]
# el error
put(fx, boom(2.), 40.15, .4); put(fx, chorro(2.8), 40.1, .22); [put(fx, metal(), a, .15, p) for a, p in ((41.1, -.4), (41.6, .4), (42.2, 0), (42.7, -.3))]
put(fx, hp(noise(.35), 900) * np.exp(-T(.35) * 9), 46.75, .3); put(fx, boom(), 46.8, .4); put(fx, chorro(1.6), 46.8, .24); put(fx, clic(), 48.35, .5)
z = T(.8); put(fx, sum(np.sin(2 * np.pi * h * z + R.uniform(0, 6)) for h in (2093, 2217, 2349)) * np.abs(np.sin(2 * np.pi * 13 * z)) * env(len(z), .03, .4) * .25, 48.4, .2)
# sale bien
for a in (52.0, 52.8): put(fx, clic(), a, .3); put(fx, metal(), a + .05, .12)
put(fx, whoosh_agua(1.4), 53.4, .3); [put(fx, latido(), x, .3) for x in np.arange(53.6, 55.9, .75)]; put(fx, chime((784, 1046)), 55.3, .08); put(fx, metal(), 57.4, .12); put(fx, whoosh(.6), 60.2, .22); put(fx, boom(), 60.75, .3); put(fx, whoosh(.9), 61.0, .22); put(fx, boom(2.), FIN - 1.7, .34)
# música: mi menor, 88 ppm
B = 60 / 88; A = [(40, 52, 55, 59, 64), (36, 52, 55, 60, 64), (45, 52, 57, 60, 64), (47, 54, 57, 63, 66)]; H = [(36, 52, 55, 60, 64), (43, 50, 55, 59, 62), (38, 50, 57, 62, 66), (40, 52, 55, 59, 67)]
P.bloque(0, 15.2, A, B, (1.05, 1.35), 1.1, 2, 1200); put(mu, pad((40, 52, 59), 5.2, 500), 15.5, .2); P.bloque(21.05, 40.1, A, B, (.8, 1.15), .9, 1, 1000); P.bloque(40.1, 49.2, A, B, (1.2, 1.45), 1.15, 2, 1300)
r = T(2.); put(mu, bp(noise(2.), 500, 3500) * (r / 2) ** 2.5 * .5, 47.2, .35); put(mu, pad((40, 52, 59), 1.7, 500), 49.35, .18); P.bloque(51.05, FIN - 1.7, H, B, (.85, 1.25), .8, 1, 1500)
[put(mu, nota(m), 53.5 + i * 4 * B, .10, .2) for i, m in enumerate((71, 74, 76, 79)) if 53.5 + i * 4 * B < FIN - 2]; put(mu, pad((40, 52, 55, 59, 67), 2.6, 1100), FIN - 1.7, .22)
P.cierra()
