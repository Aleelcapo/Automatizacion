"""Sonido de las versiones 3D. base(nombre) corre la mezcla anterior sin cerrarla; cierra() agrega el compresor y la guarda como <nombre>_3d."""
import pathlib
from lib import *
def gota(f=700): q = T(.16); return np.sin(2 * np.pi * np.cumsum(f * (1 + 5 * q)) / SR) * np.exp(-q * 26)
def llamarada(d=1.4): q = T(d); return (lp(noise(d), 700) * 2.6 + bp(noise(d), 700, 2600) * .5) * np.minimum(1, q / .09) * np.exp(-q * 2.4)
def golpef(f=520): q = T(1.1); return sum(np.sin(2 * np.pi * f * h * q) * np.exp(-q * (4 + h * 2.2)) / h ** .6 for h in (1, 2.31, 3.74, 5.2)) * env(len(q), .002, .1) * .4
def base(x, g):
    s = (pathlib.Path(__file__).parent / f"mezcla_{x}.py").read_text(); exec(s[:s.rindex("P.cierra()")], g); g["P"].nombre = x + "_3d"
def cortes(P, l, v=.30):
    for i, x in enumerate(l): P.put(P.fx, whoosh(.42), x - .2, v, .3 if i % 2 else -.3)
def cierra(P):
    def suave(x, ms): n = int(ms / 1000 * SR / 48); return np.convolve(np.pad(x, (n, n), "edge"), np.ones(n) / n, "same")[n:-n]
    V = P.voz + P.per; habla = np.minimum(1, suave((np.sqrt(suave(V[::48] ** 2, 60)) > .015).astype(float), 160) * 1.6)
    en = np.sqrt(suave((P.fx[::48] ** 2).mean(1), 50)) + 1e-6; tope = 10 ** ((-10 - 8 * habla) / 20); g = np.minimum(1, tope / en) ** .85; g = np.minimum(suave(g, 70), 1)
    P.fx *= np.interp(np.arange(P.N), np.arange(len(g)) * 48, g)[:, None]; P.cierra()
