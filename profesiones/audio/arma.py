"""Arma la voz completa de un video: recorta la lectura del narrador, saca los silencios y pone cada personaje. uso: arma.py [video ...] → entregas/voces/<video>.mp3
   pista(video) devuelve la Pista lista para agregarle música y efectos. Pausas lo más cortas posible sin bajar de 62 s (TikTok pide más de un minuto)."""
import sys, ubica as U; from lib import *
def pista(v, minimo=62., cola=1.6):
    q = U.ubica(v)
    if v == "minero":  # la grabación termina en «Salieron todos»: el cierre va con la voz imitada
        n = rms(load(D / "voz/entero/minero.mp3"), -19); s = lambda x: np.zeros(int(x * SR)); f1, f2 = (rms(load(D / f"voz/minero_fin{i}.wav"), -19) for i in (1, 2)); t = len(n) / SR
        wavfile.write("/tmp/_m.wav", SR, (np.clip(np.concatenate([n, s(.7), f1, s(.35), f2, s(.1)]), -1, 1) * 32767).astype(np.int16)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_m.wav", "-b:a", "192k", str(D / "voz/minero_narrador.mp3")], check=True); q.append([["d"], round(t + .06, 3), round(t + .62, 3)])
    ef = {k: radio for k, _, _, e in U.PJ[v] if e == "radio"}; aire = 1.
    while True:
        P = Pista(v, {}, ef, cola, q, aire)
        if P.FIN >= minimo or aire > 2.4: break
        aire += .1
    P.aire = aire; return P
if __name__ == "__main__":
    out = D.parent / "entregas/voces"; out.mkdir(exist_ok=True)
    for v in sys.argv[1:] or U.PJ:
        P = pista(v); V = P.voz + P.per; wavfile.write("/tmp/_v.wav", SR, (np.clip(V, -1, 1) * 32767).astype(np.int16)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_v.wav", "-af", "loudnorm=I=-15:TP=-1.5:LRA=8,aresample=48000", "-b:a", "160k", str(out / f"{v}.mp3")], check=True)
        json.dump({"duracion": round(P.FIN, 3), "narrador": P.mapa, "dialogos": P.dial}, open(D / f"{v}_tiempos.json", "w"), indent=1); print(f"{v:14} {P.orig:.1f} → {P.FIN:.1f} s, pausas x{P.aire:.1f}", P.dial, flush=True)
