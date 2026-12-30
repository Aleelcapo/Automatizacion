"""Video de pregunta: python build.py vino.json SALIDA [--stills]. Usa <nombre>.html para los dibujos."""
import sys, os, json, math, wave, subprocess
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from render import tts, read_wav, trim_silence, align_words, build_cues, srt_time, SR
cfgp, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
E = json.load(open(cfgp)); name = E['out']; tmp = os.path.join(out, name + '_tmp'); os.makedirs(tmp, exist_ok=True)
t = 0.15; parts = []; W = []; beats = []; raw = []
for i, b in enumerate(E['beats']):
    w, wav = tts(b, E['voice'], E['rate'], f'{tmp}/b{i}')
    a, off = trim_silence(read_wav(wav)); parts.append((t, a)); beats.append(t if i else 0)
    al = [(t + s - off, t + e - off, k) for s, e, k in align_words(b, w)]; raw.append(al); W += al
    t += len(a) / SR + E['gap']
end = t + 1.2
def when(i, word):  # segundo, dentro de la escena i, en que se dice la palabra
    return next(s for s, e, k in raw[i] if word in k) - beats[i]
cues = []; k = 0
for s, e, txt in build_cues(W):
    n = 0; ws = []
    while k < len(W) and len(' '.join(q[2] for q in ws)) < len(txt): ws.append(W[k]); k += 1
    cues.append([s, e, ws])
D = dict(beats=beats, end=end, cues=cues, q0=when(0, '¿Es'), q1=when(1, 'Caso'), q2=when(2, 'favorito'), q5=when(5, 'unos'))
json.dump(D, open(f'{tmp}/data.json', 'w'))
# audio: voz + base musical y golpes de transición sintetizados
N = int(end * SR); voice = np.zeros(N); mus = np.zeros(N)
for s, a in parts: i = int(s * SR); voice[i:i + len(a)] += a[:N - i]
def note(at, f, dur, amp):
    i = int(at * SR); n = min(int(dur * SR), N - i)
    if n <= 0: return
    q = np.arange(n) / SR
    mus[i:i + n] += amp * np.minimum(1, q / .005) * np.exp(-q * 5 / dur) * (np.sin(2 * np.pi * f * q) + .3 * np.sin(4 * np.pi * f * q))
ch = [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [261.6, 329.6, 392, 523.3], [196, 246.9, 293.7, 392]]
step = .27
for j in range(int(end / step)):
    c = ch[j // 8 % 4]; note(j * step, c[[0, 2, 1, 3, 2, 1, 3, 2][j % 8]], .5, .03)
    if j % 4 == 0: note(j * step, c[0] / 2, .7, .05)
for b in beats[1:]: note(b, 660, .25, .09); note(b + .07, 990, .3, .08)
voice *= .12 / np.sqrt(np.mean(voice[np.abs(voice) > .01] ** 2))
f = np.minimum(1, (end - np.arange(N) / SR) / .8)
mix = (voice + mus * f)
with wave.open(f'{tmp}/a.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
with open(f'{out}/{name}.srt', 'w') as h:
    for i, (s, e, ws) in enumerate(cues, 1): h.write(f"{i}\n{srt_time(s)} --> {srt_time(e)}\n{' '.join(q[2] for q in ws)}\n\n")
open(f'{out}/{name}.txt', 'w').write(E['title'] + '\n\n' + '\n\n'.join(E['beats']) + '\n' + ('\nFuentes:\n' + '\n'.join(E['sources']) + '\n' if E.get('sources') else ''))
subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frames.js'), cfgp.replace('.json', '.html'), tmp, f'{out}/{name}.mp4'] + sys.argv[3:], check=True)
print(round(end, 2), 's')
