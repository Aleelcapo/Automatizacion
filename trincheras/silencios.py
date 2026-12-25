"""Calcula qué tramos de una voz conservar: todo silencio > 0,25 s se reduce a ~0,2 s. uso: python3 silencios.py voz.mp3 [seg originales a convertir...]"""
import re, subprocess, sys
def tramos(f, m=.1):
    e = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=-36dB:0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
    d = float(re.search(r"Duration: \d+:(\d+):([\d.]+)", e).group(1)) * 60 + float(re.search(r"Duration: \d+:(\d+):([\d.]+)", e).group(2))
    s = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", e)), map(float, re.findall(r"silence_end: ([\d.]+)", e)))); out = []; a = 0.
    for x, y in s:
        if y >= d - .05: d = min(d, x + m); break
        if x < .05: a = max(0, y - m); continue
        out.append((round(a, 3), round(x + m, 3))); a = y - m
    return out + [(round(a, 3), round(d, 3))]
def nuevo(t, ks):
    n = 0.
    for a, b in ks:
        if t < a: return n
        if t <= b: return n + t - a
        n += b - a
    return n
if __name__ == "__main__":
    k = tramos(sys.argv[1]); print(k, "total", round(sum(b - a for a, b in k), 2)); print({t: round(nuevo(float(t), k), 2) for t in sys.argv[2:]})
