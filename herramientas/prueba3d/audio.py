# Mezcla: voz + colchón musical sintetizado + whooshes en cortes + golpes graves.
import numpy as np, subprocess, wave
SR = 48000; DUR = 12.6; N = int(SR * DUR); OFF = 0.4
def load(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
rng = np.random.default_rng(1); t = np.arange(N) / SR
voz = np.zeros(N); v = load('voz.wav'); i0 = int(OFF * SR); voz[i0:i0 + len(v)] = v[:N - i0]
# música: acordes suaves (Am - F - C - G) con pulsos de sintetizador
mus = np.zeros(N); chords = [[57,60,64],[53,57,60],[48,55,60],[55,59,62]]
beat = 60 / 96
for k, ch in enumerate(chords * 3):
    a = k * beat * 4; b = a + beat * 4
    if a > DUR: break
    seg = (t >= a) & (t < b); tt = t[seg] - a
    env = np.minimum(1, tt / 0.4) * np.minimum(1, (b - a - tt) / 0.3 + 0.0)
    for n in ch:
        fq = 440 * 2 ** ((n - 69) / 12)
        mus[seg] += 0.05 * env * (np.sin(2*np.pi*fq*tt) + 0.3*np.sin(2*np.pi*fq*2.003*tt))
    for p in range(8):  # arpegio corchea
        pa = a + p * beat / 2; ps = (t >= pa) & (t < pa + 0.3); pt = t[ps] - pa
        fq = 440 * 2 ** ((ch[p % 3] + 12 - 69) / 12)
        mus[ps] += 0.035 * np.exp(-pt * 9) * np.sin(2*np.pi*fq*pt)
# bajo + pulso tipo kick suave
for k in range(int(DUR / beat)):
    a = k * beat; s = (t >= a) & (t < a + 0.35); tt = t[s] - a
    mus[s] += 0.16 * np.exp(-tt * 14) * np.sin(2*np.pi*(55 + 60*np.exp(-tt*30))*tt)
# fade final
mus *= np.clip((DUR - t) / 1.0, 0, 1)
# ducking bajo la voz
envv = np.convolve(np.abs(voz), np.ones(2400)/2400, 'same'); duck = 1 - 0.55 * np.clip(envv / 0.05, 0, 1)
mus *= duck
sfx = np.zeros(N)
def whoosh(at, d=0.45, g=0.25):
    s = int((at - 0.25) * SR); n = int(d * SR); x = rng.standard_normal(n)
    from numpy.fft import rfft, irfft
    tt = np.arange(n)/n; env = np.sin(np.pi*tt)**2
    # barrido de filtro simple: suavizado variable
    y = np.zeros(n); acc = 0
    for i in range(n):
        a = 0.02 + 0.25 * env[i]; acc += a * (x[i] - acc); y[i] = acc
    sfx[s:s+n] += g * env * y / (np.abs(y).max() + 1e-9)
def thud(at, g=0.5, f0=70):
    s = int(at * SR); n = int(0.5 * SR); tt = np.arange(n)/SR
    sfx[s:s+n] += g * np.exp(-tt*9) * np.sin(2*np.pi*(f0 + 90*np.exp(-tt*25))*tt)
    sfx[s:s+int(0.03*SR)] += g*0.3*rng.standard_normal(int(0.03*SR))*np.exp(-np.arange(int(0.03*SR))/400)
for c in (3.25, 7.3, 9.05): whoosh(c)
thud(2.62, 0.35); thud(8.45, 0.45, 60); thud(9.95, 0.55, 55)
mix = voz * 1.0 + mus * 1.4 + sfx * 0.5
mix = np.tanh(mix * 1.1) / np.tanh(1.1) * 0.9 / max(1e-9, np.abs(np.tanh(mix*1.1)/np.tanh(1.1)).max())
w = wave.open('mezcla.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
