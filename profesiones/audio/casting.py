"""Genera los diálogos de personajes.json para unas letras. uso: casting.py <modelo> <salida> <tomas> <letras>  (N = cierre del minero)"""
import json, pathlib, subprocess, sys
D = pathlib.Path(__file__).parent; J = json.load(open(D / "personajes.json")); mod, out, n, L = sys.argv[1:5]
for l in L:
    fr = [f"{v}-{k}={t}" for v, q in J.items() for k, w, t, _ in q if w == l] if l != "N" else ["minero-fin1=¿Y tú?", "minero-fin2=¿Podrías esperar diecisiete días sin saber si te buscan?"]
    for i in range(0, len(fr), 6): subprocess.run([sys.executable, str(D / "clona.py"), mod, out, l, n] + fr[i:i + 6], check=True)
