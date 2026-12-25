"""Sonido de «La sangre de 1917». uso: python3 sonido_sangre.py salida.wav"""
import sys, sonido_base as s; from sonido_base import *
C = cortes("src/Sangre.tsx", "SANGRE_CUTS"); fx, wet, mu = s.iniciar(C[-1]); s.poner("voces/sangre.mp3"); s_ = [0] + C
# ambiente: puesto médico (viento y guerra lejana) solo en las escenas
sc = [(0, 0), (.3, 1), (12.7, 1), (13, .1), (29.9, .1), (30.4, .8), (33.1, .8), (33.6, .08), (56.4, .08), (57, .8), (69.4, .8), (69.9, .05), (72.9, .05), (73.4, .7), (C[-1], .7)]
s.capa(90, 420, .06, sc); s.capa(500, 3000, .018, sc, 1.7)
for t, g, p in [(.9, .2, -.5), (5.6, .22, .5), (8.6, .14, -.4), (31.2, .14, .5), (58.6, .13, -.5), (62.2, .4, .3), (63.95, .32, -.4), (66.2, .18, .5), (74, .14, -.3)]: wet.add(s.shell(), t, g, p)
for c in (C[3], C[4], C[5], C[6], C[7], C[8], C[9], C[10], C[11], C[12], C[13], C[14], C[17], C[18], C[19]): s.paso(c)
for c in (C[1], C[2], C[15], C[16]): s.suave(c)
# 1 caja
fx.add(s.norm(s.band(s.noise(.8), 200, 1600) * np.abs(s.band(s.noise(.8), 5, 30))) * np.sin(np.pi * s.T(.8) / .8), 2.0, .2); s.knock(1.95, .3); s.knock(2.85, .35)
for t in (2.75, 2.95, 3.2, 3.6): s.vidrio(t, .05, R.uniform(1700, 2600))
# 2-3 herido: pulso lento, respiración
for t in (5.2, 6.4, 7.6, 8.8, 10, 11.2, 12.2): s.heart(t, .7)
for t in (5.4, 8.2, 11): fx.add(s.band(s.noise(1.5), 400, 2200) * np.sin(np.pi * s.T(1.5) / 1.5) ** 2, t, .05)
for i in range(6): s.bubbles(fx, 7.7 + i * .45, 7.8 + i * .45, 1, 500, 900, .09)
# 4 corazón: mismos latidos que el dibujo (fase 1.3t + .42t²)
for k in range(1, 6): q = k - .75; t = (-1.3 + np.sqrt(1.69 + 1.68 * q)) / .84; s.heart(C[3] + t, 1.25) if t < 2.4 else None; wet.add(s.tick(1000), C[3] + t, .06)
# 5-6 vasos que se cierran, órganos que se apagan
fx.add(s.norm(s.band(s.noise(1.9), 90, 420) * np.abs(s.band(s.noise(1.9), 5, 18))) * np.sin(np.pi * s.T(1.9) / 1.9), C[4] + .6, .14)
for i in range(9): s.heart(C[4] + .2 + i * .52, .8)
for i, t in enumerate((3.3, 4.05)): wet.add(s.chirp(620 + i * 160, 640 + i * 160, .5) * s.ad(.5, .01, .14), C[4] + t, .06)
for i in range(4): s.heart(C[5] + .2 + i * (.7 + i * .12), 1 - i * .22)
wet.add(s.chirp(420, 120, 1.8) * np.sin(np.pi * s.T(1.8) / 1.8), C[5] + 1.5, .06)
# 7 transfusión, 8 coágulo
s.bubbles(fx, C[6] + .1, C[6] + 1.5, 30, 300, 800, .06); s.vidrio(C[6] + .1)
fx.add(s.norm(s.band(s.noise(1.8), 100, 700)) * np.sin(np.pi * s.T(1.8) / 1.8), C[7] + .1, .07)
for i in range(30): s.pluma(C[7] + 1.9 + i * .055, .12, .012 + .001 * i)
for i in range(12): fx.add(s.tick(1500 if i % 2 else 1900), C[7] + 2.6 + i * .16, .05, .3)
s.fx.add(s.boom(80, 40, .9), C[7] + 3.7, .28)
# 9 donante
s.cloth(C[8] + .2, .6, .07); s.bubbles(fx, C[8] + .4, C[8] + 2.9, 26, 260, 620, .045)
for i in range(4): s.heart(C[8] + .3 + i * .75, .7)
# 10 mapa: tres médicos; acercamiento a Buenos Aires
for i, t in enumerate((1.9, 2.5, 3.1)): wet.add(s.chirp(660 + i * 120, 680 + i * 120, .7) * s.ad(.7, .006, .2), C[9] + t, .09, (.5, -.3, -.6)[i]); fx.add(s.boom(90, 50, .4), C[9] + t, .14)
fx.add(s.whoosh(1.3), C[9] + 4.5, .16); fx.add(s.boom(62, 36, 1.4), C[9] + 5.85, .28)
# 11 citrato, 12 glucosa y semanas
for i in range(26): s.vidrio(C[10] + .5 + i * .05 + R.uniform(0, .04), .014, R.uniform(2600, 4600))
s.bubbles(fx, C[10] + 1.2, C[10] + 3.4, 40, 300, 900, .045)
for i in range(16): s.vidrio(C[11] + .7 + i * .07, .02, 1300 + i * 70)
for i in range(28): fx.add(s.tick(1700 + i * 30), C[11] + 2.6 + i * .05, .06, -.4 + i * .03)
wet.add(s.chirp(880, 890, 1.0) * s.ad(1.0, .01, .3), C[11] + 4.0, .06)
# 13 viaje al frente, 14 tipo cero
fx.add(s.norm(s.band(s.noise(1.5), 90, 500) * (.5 + np.abs(s.band(s.noise(1.5), 6, 14)) * 40)) * np.sin(np.pi * s.T(1.5) / 1.5), C[12] + 2.6, .13); s.knock(C[12] + 4.1, .3)
for i in range(4): t = C[13] + 1.75 + i * .28; s.bubbles(fx, t, t + .5, 7, 300, 700, .05); wet.add(s.chirp(520 + i * 90, 540 + i * 90, .4) * s.ad(.4, .006, .12), t + .45, .07, -.6 + i * .4)
# 15 guardar en la caja
s.cloth(C[14] + .3, .7, .09); s.knock(C[14] + 1.55, .2); s.vidrio(C[14] + 1.6, .09)
for i in range(4): s.vidrio(C[14] + 2.05 + i * .3, .07, 1800 + i * 200); s.knock(C[14] + 2.05 + i * .3, .13)
for i in range(18): s.vidrio(C[14] + 3.65 + R.uniform(0, .8), .03, R.uniform(2800, 5000))
s.cloth(C[14] + 4.3, .75, .13)
# 16-18 Cambrai, los que sobreviven
fx.add(s.boom(50, 26, 2.0), C[15] + .5, .4); s.bubbles(fx, C[15] + .6, C[15] + 3.2, 26, 280, 640, .045)
for i in range(4): s.heart(C[15] + .4 + i * .85, .6)
fx.add(s.boom(66, 36, 1.0), C[16] + .7, .2)
for i in range(5): s.heart(C[17] + .1 + i * .55, .7 + i * .12)
fx.add(s.band(s.noise(1.6), 400, 2400) * np.sin(np.pi * s.T(1.6) / 1.6) ** 2, C[17] + .6, .06)
# 19 estantes, 20 final
for i in range(22): s.vidrio(C[18] + .25 + i * .09, .03, 1700 + (i * 377) % 1500)
wet.add(s.chirp(700, 720, 1.2) * s.ad(1.2, .02, .35), C[18] + 2, .06)
for i in range(14): wet.add(s.tick(3100 + i * 40), C[19] + .2 + i * .1, .05, R.uniform(-.5, .5))
for i in range(12): s.vidrio(C[19] + 2.2 + i * .07, .05, 1500 + i * 90)
fx.add(s.boom(58, 32, 2.0), C[19] + 3.9, .32)

# música: sol menor grave → si bemol mayor cuando aparece la solución
p = s.pad; p([31, 43], 0, 33.8, .32, 260); p([34, 46], 33.4, 28.6, .28, 280); p([31, 43], 61.6, 6, .32, 260); p([34, 46], 67.2, 12.3, .3, 280)
for t, d, n, g, hi in [(0, 5.2, [55, 58, 62], .34, 1100), (4.6, 4.2, [51, 55, 58], .34, 1000), (8.2, 5.1, [48, 55, 60, 63], .34, 1000), (12.8, 2.9, [50, 54, 57], .4, 1200), (15.1, 5.8, [55, 58, 62], .36, 1100), (20.4, 4.2, [51, 54, 57], .4, 1000), (24.1, 2.2, [58, 62, 65], .36, 1400), (25.8, 5, [48, 51, 57], .4, 1000), (30.2, 3.7, [50, 54, 57, 60], .36, 1100),
    (33.3, 4.2, [58, 62, 65], .4, 1500), (37.2, 3.4, [55, 58, 62, 65], .4, 1500), (40, 4.2, [51, 58, 63, 67], .4, 1600), (43.6, 5, [53, 57, 60, 65], .4, 1600), (48, 5, [55, 58, 62], .38, 1300), (52.6, 4.5, [51, 58, 63], .4, 1500), (56.7, 5.6, [53, 60, 65, 69], .4, 1600), (61.8, 4, [50, 54, 57], .42, 1200), (65.3, 2.8, [48, 51, 55], .36, 1000), (67.3, 3, [51, 58, 63, 67], .46, 1700), (69.6, 4.1, [58, 62, 65, 70], .44, 1700), (73, 3, [55, 58, 62], .38, 1200), (75.4, 5, [46, 58, 62, 65, 70], .5, 1600)]: p(n, t, d, g, hi)
s.pulso(4.7, 15.2, [31, 27, 24, 26], .14, .5); s.pulso(15.2, 25.8, [31, 31, 27, 26], .17, .3); s.pulso(25.9, 30.3, [24, 26], .18, .6); s.pulso(33.4, 48, [34, 31, 27, 29], .13); s.pulso(48, 61.8, [31, 27, 34, 29], .16); s.pulso(61.9, 67.3, [26, 24], .2, .3); s.pulso(69.7, 73.1, [34], .13)
for m, t, q in [(74, .1, -.2), (70, 1.9, .2), (67, 3.2, 0), (75, 4.8, -.2), (70, 6.9, .2), (67, 9.2, 0), (63, 11, .2), (62, 12.9, -.1), (74, 15.4, .2), (70, 18.4, -.2), (67, 20.6, .2), (63, 22.4, 0), (70, 24.3, -.2), (74, 25, .2), (72, 26, 0), (63, 28.9, -.2), (69, 30.6, .2), (66, 32.3, 0), (77, 33.5, -.2), (74, 35.3, .2), (70, 36.2, -.1), (79, 38.4, .2), (77, 39.2, -.2), (75, 40.3, .1), (79, 42.4, -.2), (77, 43.8, .2), (72, 46.9, 0), (74, 48.2, -.2), (70, 50.7, .2), (79, 52.8, 0), (75, 54.4, .2), (77, 56.9, -.2), (81, 59.4, .2), (74, 62, 0), (69, 63.9, -.2), (63, 65.4, .2), (67, 67.4, -.2), (75, 68.2, .2), (79, 68.9, 0), (77, 69.8, -.2), (82, 71.4, .2), (74, 73.3, 0), (70, 74.6, -.1), (77, 75.5, .2), (74, 76.4, -.2), (70, 77.1, 0), (58, 77.1, 0)]: s.piano(m, t, .12, q)
s.mezclar(sys.argv[1], C)
