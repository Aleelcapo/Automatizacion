"""Busca en voz/entero/<video>.mp3 dónde lee el narrador cada diálogo. ubica(video) → [[claves, desde, hasta], ...] ajustado a los silencios."""
import difflib, json, pathlib, re, subprocess, sys, unicodedata, numpy as np
D = pathlib.Path(__file__).parent; PJ = json.load(open(D / "personajes.json"))
def pal(t): return re.sub(r"[^a-z0-9 ]", "", "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")).split()
def ubica(v, ver=False):
    f = D / f"voz/entero/{v}.mp3"; W = [x for x in json.load(open(f.with_suffix(".json"))) if pal(x[2])]; w = ["".join(pal(x[2])) for x in W]
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f), "-af", "silencedetect=n=-38dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
    S = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", log)), map(float, re.findall(r"silence_end: ([\d.]+)", log)))); out = []; p = 0
    for k, _, t, _ in PJ[v]:
        q = pal(t); best = max(((difflib.SequenceMatcher(None, "".join(q), "".join(w[i:i + n])).ratio() - (i - p) * .0005, i, n) for i in range(p, len(w)) for n in range(max(1, len(q) - 2), len(q) + 3) if i + n <= len(w)))
        if best[0] < .7: print("  FALTA", v, k, t, round(best[0], 2)); continue
        _, i, n = best; p = i + n; a, b = W[i][0], W[i + n - 1][1]
        ini = min(S, key=lambda s: min(abs(s[0] - a), abs(s[1] - a)) - .3 * min(.6, s[1] - s[0])); fin = min((s for s in S if s[0] > ini[1]), key=lambda s: min(abs(s[0] - b), abs(s[1] - b)) - .3 * min(.6, s[1] - s[0]), default=(b, b))
        if abs(ini[1] - a) > .6:  # habló sin pausa: corta en el punto más bajo entre las dos palabras
            x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); d = W[i - 1][1] - .06
            r = [np.sqrt(np.mean(x[int((d + j * .01) * 16000):][:480] ** 2)) for j in range(max(2, int((a + .04 - d) * 100)))]; m = round(d + .015 + .01 * int(np.argmin(r)), 3); ini = (m, m); fin = min((s for s in S if s[0] > a), key=lambda s: min(abs(s[0] - b), abs(s[1] - b)))
        if ver: print(f"  {v:13}{k} {ini[0]:6.2f}-{ini[1]:6.2f} (palabra {a:6.2f}) … {fin[0]:6.2f}-{fin[1]:6.2f} (palabra {b:6.2f}) | {W[i-1][2] if i else ''} [{' '.join(x[2] for x in W[i:i+n])}] {W[i+n][2] if i+n < len(W) else ''}")
        if out and ini[0] < out[-1][2]: out[-1][0].append(k); out[-1][2] = fin[1]
        else: out.append([[k], ini[0], fin[1]])
    return out
if __name__ == "__main__": [ubica(v, True) for v in (sys.argv[1:] or PJ)]
