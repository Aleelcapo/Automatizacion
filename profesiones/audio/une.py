"""Une las frases del narrador en voz/<video>_narrador.mp3 y guarda dónde termina cada una. uso: une.py <video> <carpeta de tomas> 01_0 02_0 ..."""
import sys; from lib import *
v, src = sys.argv[1], pathlib.Path(sys.argv[2]); out = [np.zeros(int(.1 * SR))]; fin = {}; o = .1
for k in sys.argv[3:]:
    x = load(src / f"N_{k}.wav"); a = np.flatnonzero(np.abs(x) > .012); x = rms(x[max(0, a[0] - 480):a[-1] + 1400], -19); x = x * env(len(x), .008, .03); o += len(x) / SR; fin[k[:2]] = round(o, 3); out += [x, np.zeros(int(.5 * SR))]; o += .5
wavfile.write("/tmp/_n.wav", SR, (np.clip(np.concatenate(out), -1, 1) * 32767).astype(np.int16)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_n.wav", "-b:a", "192k", str(D / f"voz/{v}_narrador.mp3")], check=True); json.dump(fin, open(D / f"{v}_frases.json", "w")); print(fin)
