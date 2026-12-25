"""Genera la voz por párrafo con OpenAI TTS (el proxy agrega la credencial). uso: python3 voz.py <guion.txt> <carpeta> <voz> [n párrafos]"""
import json, sys, urllib.request, pathlib
from concurrent.futures import ThreadPoolExecutor
guion, out, voz = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3]
P = [p.strip() for p in open(guion, encoding="utf8").read().split("\n\n") if p.strip()][: int(sys.argv[4]) if len(sys.argv) > 4 else None]
INS = "Narrador de documental histórico. Español rioplatense de Argentina, natural y sin exagerar el acento. Voz masculina grave, sobria y cercana, con tensión contenida. Ritmo tranquilo pero firme, pausas breves en los puntos. Nada publicitario ni teatral."
out.mkdir(parents=True, exist_ok=True)
def uno(a):
    i, t = a
    r = urllib.request.Request("https://api.openai.com/v1/audio/speech", json.dumps({"model": "gpt-4o-mini-tts", "voice": voz, "input": t, "instructions": INS, "response_format": "wav"}).encode(), {"Content-Type": "application/json", "Authorization": "Bearer sk-dummy"})
    (out / f"{i:02d}.wav").write_bytes(urllib.request.urlopen(r, timeout=90).read())
with ThreadPoolExecutor(4) as e: list(e.map(uno, enumerate(P, 1)))
