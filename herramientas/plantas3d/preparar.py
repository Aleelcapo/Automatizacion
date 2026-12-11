"""Voces + línea de tiempo + audio para un video 3D "pieza por pieza".

Uso: python3 herramientas/plantas3d/preparar.py herramientas/edl/tomate_pieza.json
Escribe herramientas/out/<out>/timeline.json y audio.wav (los usa render.js).
"""
import sys, os, json, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from vitrinas import tts, music, snd_tick, snd_whoosh, snd_chime, SR  # noqa: E402


def snd_pop():
    t = np.arange(int(.12 * SR)) / SR
    return np.sin(2 * np.pi * (300 + 900 * t / .12) * t) * np.exp(-t / .04) * .5


def snd_buzz(dur):
    t = np.arange(int(dur * SR)) / SR
    f = 190 + 12 * np.sin(2 * np.pi * 3 * t)
    ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sign(np.sin(ph)) * .5 + np.sin(2 * ph) * .3
    env = np.minimum(1, t / .3) * np.minimum(1, (dur - t) / .3)
    return s * env * .12


def main():
    cfg = json.load(open(sys.argv[1]))
    cache = os.path.join(os.path.dirname(HERE), 'out', cfg['out'])
    os.makedirs(cache, exist_ok=True)
    t = .4
    beats = []
    for b in cfg['beats']:
        audio, words = tts(b['text'], cfg['voice'], cfg.get('rate', '+0%'), os.path.join(cache, 'v_' + b['id']))
        speech = words[-1][1] if words else len(audio) / SR
        toks = b['text'].split()
        if len(words) == len(toks):
            ws = [[t + a, t + c, tk] for (a, c, _), tk in zip(words, toks)]
        else:
            ws, c0, tot = [], words[0][0] if words else 0, sum(map(len, toks))
            for tk in toks:
                d = (speech - c0) * len(tk) / tot
                ws.append([t + c0, t + c0 + d, tk])
                c0 += d
        gap = .75 if b.get('label') else .3
        beats.append(dict(id=b['id'], t0=t, t1=t + speech + gap, label=b.get('label'), words=ws, audio=audio))
        t += speech + gap
    total = t + 1.2
    beats[-1]['t1'] = total
    json.dump(dict(total=total, beats=[{k: v for k, v in b.items() if k != 'audio'} for b in beats]),
              open(os.path.join(cache, 'timeline.json'), 'w'), ensure_ascii=False)

    n = int(total * SR) + SR
    voice, sfx = np.zeros(n), np.zeros(n)

    def put(buf, sig, t0, g=1.):
        i = int(t0 * SR)
        m = min(len(sig), n - i)
        buf[i:i + m] += sig[:m] * g

    B = {b['id']: b for b in beats}
    for b in beats:
        put(voice, b['audio'], b['t0'])
        if b['label']:
            put(sfx, snd_pop(), b['t0'] + .05)
    put(sfx, snd_buzz(5.0), B['flores']['t0'] + 1.6)
    put(sfx, snd_whoosh(.8), B['fruto']['t0'] + 3.0)
    put(sfx, snd_whoosh(.6), B['tallo']['t0'] + .3, .6)
    put(sfx, snd_chime(), B['final']['t0'] + .2, .8)
    for k in range(4):
        put(sfx, snd_tick(2400), B['espiral']['t0'] + .6 + k * .45, .35)
    mus = music(total)[:n]
    blk = SR // 100
    env = np.abs(voice[:len(voice) // blk * blk]).reshape(-1, blk).max(1)
    env = np.convolve(env, np.ones(25) / 25, 'same')
    duck = np.interp(np.arange(n) / SR, np.arange(len(env)) / 100, 1 - .55 * np.clip(env / .05, 0, 1))
    mix = voice + sfx * .8 + mus * .35 * duck
    with wave.open(os.path.join(cache, 'audio.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix / (np.abs(mix).max() * 1.05), -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{len(beats)} partes, {total:.1f} s ->', cache)


if __name__ == '__main__':
    main()
