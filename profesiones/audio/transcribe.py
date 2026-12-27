"""Transcribe con tiempo por palabra. uso: transcribe.py audio.mp3 ... → junto a cada audio, un .json [[inicio, fin, palabra], ...]"""
import json, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
for f in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    w = [[round(x.start, 2), round(x.end, 2), x.word.strip()] for s in m.transcribe(a, language="es", word_timestamps=True)[0] for x in s.words]
    json.dump(w, open(f.rsplit(".", 1)[0] + ".json", "w"), ensure_ascii=False); print("\n##", f.split("/")[-1], "\n" + " ".join(x[2] for x in w), flush=True)
