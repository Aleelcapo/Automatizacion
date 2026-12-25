"""Pasa los tiempos y la apertura de boca de cada frase a src/<video>/datos.ts. uso: python3 datos.py <video> (después de la mezcla)"""
import json, pathlib, subprocess, sys, numpy as np
V = sys.argv[1]
D = pathlib.Path(__file__).parent; J = json.load(open(D / f"{V}_tiempos.json")); B = {}
for k, (a, b) in J["dialogos"].items():
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(D / f"voz/{V}_{k}.wav"), "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    e = np.array([np.sqrt(np.mean(x[i:i + 1200] ** 2)) for i in range(0, len(x), 800)]); e = np.clip(e / np.percentile(e, 92), 0, 1) ** .8
    B[k] = [round(float(v), 2) for v in np.convolve(np.pad(e, 1), [.2, .6, .2], "valid")]
(D.parent / f"src/{V}/datos.ts").write_text(f"// generado por audio/datos.py\nexport const FIN = {J['duracion']};\nexport const DLG: Record<string, [number, number]> = {json.dumps(J['dialogos'])};\nexport const BOCA: Record<string, number[]> = {json.dumps(B)};\n")
