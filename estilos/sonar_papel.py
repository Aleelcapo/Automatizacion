"""Sonido de un video a partir de una lista corta de golpes. Cada pista vive en pistas/<nombre>.py y define:
CONST (tabla de cortes), ACORDES [(seg, [midi])], PULSOS, AIRE [(tipo, [(seg, nivel)])] y golpes(s, z). uso: python3 sonar.py bari"""
import sys, os, re, runpy; os.chdir("/home/user/Automatizacion/trincheras"); sys.path.insert(0, "."); import sonido_base as s, numpy as np
n = sys.argv[1]; P = runpy.run_path(f"pistas/{n}.py"); src = f"src/{P['FILE']}.tsx"; C = s.cortes(src, P["CONST"]); z = lambda i: C[i - 1]
s.iniciar(C[-1]); s.poner(f"voces/{n}.mp3")
film = open(src).read().rsplit("makeFilm([", 1)[1]
for i, tr in enumerate(re.findall(r"\{C:|\b(portal|out|fd)\(", film)):
    if i and i + 1 < len(C) + 1: (s.paso if tr in ("portal", "out") else s.suave)(C[i])
for tipo, curva in P.get("AIRE", []):
    curva = curva + [(C[-1], curva[-1][1])]
    if tipo == "mar": s.mar(curva)
    elif tipo == "viento": s.capa(180, 900, .09, curva, .5); s.capa(900, 2600, .025, curva, .9)
    elif tipo == "lluvia": s.capa(1500, 8000, .045, curva, .3)
    elif tipo == "frente": s.capa(40, 160, .12, curva, 1.3)
    elif tipo == "gente": s.capa(250, 1100, .045, curva, 3)
    elif tipo == "fuego": s.capa(300, 3500, .05, curva, 5)
    elif tipo == "motor": s.capa(55, 220, .13, curva, 11)
P["golpes"](s, z)
js = open(f"../estilos/lib/{n}.js").read()
for c, k in re.findall(r"\[([\d.]+),'(sube|lado|iris|puerta)'\]", js):  # ruido de hoja en cada cambio de escena
    c = float(c); s.cloth(c - .24, .52, .08); s.fx.add(s.crunch(.2), c, .05)
for c in map(float, re.search(r"CORTES=\[([^\]]*)\]", js)[1].split(",")[1:-1]): s.suave(c) if min(abs(c - x) for x in C) > .3 else None
s.musica(C, P["ACORDES"], P.get("SEM", 7), .4, P.get("PULSOS", []))
s.mezclar(f"../estilos/out/mezcla_{n}.wav", C)
