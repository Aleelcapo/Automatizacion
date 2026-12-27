"""Elige la mejor toma de cada diálogo (la que mejor se entiende) → voz/<video>_<clave>.wav. uso: elige.py <carpeta de tomas> [video ...]"""
import shutil, wave; from faster_whisper import WhisperModel; from ubica import *
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2); src = pathlib.Path(sys.argv[1])
def oye(f):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-af", "apad=pad_dur=0.5", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); return " ".join(x.text for x in m.transcribe(a, language="es", beam_size=3)[0])
def mejor(L, k, t, dst):
    T = sorted(src.glob(f"{L}_{k}_*.wav")); d = [w.getnframes() / w.getframerate() for w in (wave.open(str(f)) for f in T)]; md = float(np.median(d)); R = []
    for f, s in zip(T, d): o = oye(f); R.append((round(difflib.SequenceMatcher(None, "".join(pal(t)), "".join(pal(o))).ratio(), 2) - .1 * abs(s / md - 1), f, s, o))
    r = max(R, key=lambda q: q[0]); shutil.copy(r[1], dst); print(f"{'OJO ' if r[0] < .9 else '    '}{k:16}{L} {r[0]:.2f} {r[2]:.1f}s toma {r[1].stem[-1]} |{r[3]}", flush=True)
for v in sys.argv[2:] or PJ:
    for k, L, t, _ in PJ[v]: mejor(L, f"{v}-{k}", t, D / f"voz/{v}_{k}.wav")
    if v == "minero": [mejor("N", f"minero-fin{i}", t, D / f"voz/minero_fin{i}.wav") for i, t in ((1, "¿Y tú?"), (2, "¿Podrías esperar diecisiete días sin saber si te buscan?"))]
