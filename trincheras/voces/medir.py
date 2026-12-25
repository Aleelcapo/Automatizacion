"""python medir.py voz.mp3 -> voz.json: tramos sin silencio y palabras con su tiempo ya cortado"""
import sys, json, subprocess, numpy as np; sys.path.insert(0, '.')
from silencios import tramos, nuevo
from faster_whisper import WhisperModel
f = sys.argv[1]; ks = tramos(f); a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
cut = np.concatenate([a[int(x*16000):int(y*16000)] for x, y in ks])
W = [[round(float(w.start),2), round(float(w.end),2), w.word.strip()] for s in WhisperModel("small", compute_type="int8", cpu_threads=2).transcribe(cut, language="es", word_timestamps=True)[0] for w in s.words]
json.dump({"tramos": [[float(x), float(y)] for x, y in ks], "dur": len(cut)/16000, "palabras": W}, open(f[:-4]+".json","w"), ensure_ascii=False)
print(f, len(a)/16000, "->", len(cut)/16000); print(" ".join(f"{w[0]}·{w[2]}" for w in W))
