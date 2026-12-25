"""Voces provisorias de los personajes con Piper (local, libre). uso: python3 voces.py <carpeta con los .onnx> <piloto|buzo> [claves a rehacer]
Modelos es_MX-ald-medium y es_MX-claude-high: huggingface.co/rhasspy/piper-voices"""
import pathlib, subprocess, sys
OUT, M = pathlib.Path(__file__).parent / "voz", pathlib.Path(sys.argv[1])
ALD, CLA = "es_MX-ald-medium", "es_MX-claude-high"
# clave: (modelo, velocidad (menor = más rápido), tono, texto)
GUIONES = {"piloto": {"a": (CLA, .86, 1.0, "¡Capitán, perdimos los dos motores!"), "b": (CLA, 1.08, 1.12, "¿Por qué no se oye nada?"),
     "c": (ALD, .95, .9, "Velocidad de planeo. Mantenla ahí."), "d": (ALD, 1.0, .9, "Méidey. Méidey. Méidey. ¡Perdimos los dos motores!"),
     "e": (CLA, .88, 1.0, "¡No encienden!"), "f": (ALD, 1.0, .9, "Esa es nuestra pista."),
     "g": (CLA, .8, 1.03, "¡No llegamos! ¡Levanta la nariz!"), "h": (ALD, 1.0, .9, "Si la levanto, el avión se cae."), "i": (ALD, 1.08, .9, "Ya estamos en tierra.")},
 "buzo": {"a": (ALD, .95, 1.02, "¡El chaleco se infla solo! ¡Estoy subiendo!"), "b": (CLA, .84, 1.0, "¡Vienes muy rápido! ¡Frena!"), "c": (CLA, .88, 1.0, "¡Suelta el aire! ¡Sigue respirando!"),
     "d": (ALD, 1.08, 1.02, "Estoy bien. Todo está bien."), "e": (ALD, 1.08, 1.02, "¡No puedo mover las piernas!"), "f": (CLA, .84, 1.0, "¡No bajes! ¡Oxígeno, ya!"), "g": (ALD, 1.05, 1.02, "Ya puedo mover las piernas.")}}
V = sys.argv[2]; L = GUIONES[V]
for k, (m, v, p, t) in L.items():
    if sys.argv[3:] and k not in sys.argv[3:]: continue
    subprocess.run([sys.executable, "-m", "piper", "-m", str(M / f"{m}.onnx"), "--length-scale", str(v), "-f", "/tmp/_v.wav"], input=t.encode(), check=True, stderr=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_v.wav", "-af", f"asetrate={int(22050*p)},aresample=48000,atempo={1/p:.4f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", str(OUT / f"{V}_{k}.wav")], check=True)
