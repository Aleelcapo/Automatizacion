"""Short vertical 9:16 a partir de viñetas de cómic.

Uso: python3 render_comic.py edl/comic1.json CARPETA_PAGINAS CARPETA_SALIDA [--sheet]
Las páginas son NN.jpg. "b" es la viñeta [x0,y0,x1,y1] con la página escalada a 1000x1420.
cx/cx2 = foco horizontal inicial/final. --sheet solo genera una hoja de control.
"""
import sys, os, json, math, subprocess, wave
from multiprocessing import Pool
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from render import tts, read_wav, trim_silence, align_words, build_cues, srt_time, SR, FPS, W, H

FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuentes/Montserrat-Black.ttf')


def lerp(a, b, p):
    return a + (b - a) * p


def panel(pages, s):
    """Recorta la viñeta, borra la trama de puntos y redibuja la tinta con borde nítido."""
    im = cv2.imread(os.path.join(pages, f"{s['p']}.jpg"))
    fx, fy = im.shape[1] / 1000, im.shape[0] / 1420
    x0, y0, x1, y1 = s['b']
    m = 5
    im = im[int((y0 + m) * fy):int((y1 - m) * fy), int((x0 + m) * fx):int((x1 - m) * fx)]
    k = max(2.0, min(6.0, 1500 / im.shape[0]))
    up = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    # tinta = oscuro en TODOS los canales (los puntos de color siempre dejan un canal claro)
    mx = cv2.GaussianBlur(up.max(axis=2), (0, 0), 0.42 * k).astype(np.float32)
    ink = np.clip((mx - 88) / 52, 0, 1); ink = ink * ink * (3 - 2 * ink)
    # color plano: tapa la tinta y promedia la trama
    r = int(1.6 * k) * 2 + 1
    small = cv2.dilate(im, np.ones((3, 3), np.uint8))
    small = cv2.medianBlur(small, 5)
    small = cv2.bilateralFilter(cv2.GaussianBlur(small, (0, 0), 1.3), 11, 38, 7)
    col = cv2.resize(small, (up.shape[1], up.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    h, w = ink.shape
    # contraste, saturación y luz lateral, para un acabado más actual
    g = col.mean(axis=2, keepdims=True)
    col = g + (col - g) * 1.18
    col = (col - 128) * 1.08 + 118
    yy = np.linspace(1.10, 0.72, h, dtype=np.float32)[:, None]
    col *= yy[..., None]
    out = np.clip(col, 0, 255) * ink[..., None] + np.array([22, 12, 14], np.float32) * (1 - ink[..., None])
    return np.clip(out, 0, 255).astype(np.uint8)


def frame(im, s, p):
    """Siempre pantalla completa, con barrido lateral largo como en la referencia."""
    h, w = im.shape[:2]
    p = 0.75 * p + 0.25 * p * p * (3 - 2 * p)
    if 'cx2' in s:
        a, b = s['cx'], s['cx2']
    else:
        b = s.get('cx', .5); a = b + (.42 if b <= .5 else -.42)   # llega al personaje
    ch = min(h, w * H / W) / lerp(1.02, 1.12, p)
    cw = ch * W / H
    half = cw / 2 / w
    a, b = [min(max(v, half), 1 - half) for v in (a, b)]
    x0 = min(max(lerp(a, b, p) * w - cw / 2, 0), w - cw)
    y0 = min(max(s.get('cy', .5) * h - ch / 2, 0), h - ch)
    k = W / cw
    return cv2.warpAffine(im, np.float32([[k, 0, -x0 * k], [0, k, -y0 * k]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def split2(words):
    """Reparte el grupo en dos renglones."""
    if len(words) == 1:
        return [[0]]
    best = min(range(1, len(words)), key=lambda c: abs(len(' '.join(words[:c])) - len(' '.join(words[c:]))))
    return [list(range(best)), list(range(best, len(words)))]


def caption(words, hot):
    """Dos renglones chicos y centrados; el renglón activo va en amarillo y más grande."""
    ws = [w.upper().strip(',.:;…') for w in words]
    lines = split2(ws)
    im = Image.new('RGBA', (W, 150)); d = ImageDraw.Draw(im)
    y = 75 if len(lines) == 2 else 100
    for l in lines:
        on = hot in l
        f = ImageFont.truetype(FONT, 56 if on else 47)
        d.text((W / 2, y - (24 if len(lines) == 2 else 25)), ' '.join(ws[j] for j in l), font=f, anchor='mm',
               fill=(255, 246, 62) if on else (255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0))
        y += 52
    a = np.array(im)
    return a[..., 2::-1].astype(np.float32), a[..., 3:].astype(np.float32) / 255


def squeeze(a, words, keep=0.07, thr=0.012):
    """Acorta los silencios internos de la voz y corrige los tiempos de las palabras."""
    hop = int(.01 * SR); n = len(a) // hop
    q = np.abs(a[:n * hop]).reshape(n, hop).max(axis=1) < thr
    mask = np.ones(len(a), bool); i = 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * .01 > keep + .03: mask[int(i * hop + keep * SR):j * hop] = False
            i = j
        else: i += 1
    pos = np.concatenate([[0], np.cumsum(mask)]) / SR
    f = lambda t: float(pos[min(max(int(t * SR), 0), len(a))])
    return a[mask], [(f(s), f(e), x) for s, e, x in words]


def music(n, start):
    """Base rítmica menor, sintetizada: bajo, arpegio, bombo y platillo."""
    out = np.zeros(n + SR * 2, np.float32); rng = np.random.default_rng(3); st = 60 / 112 / 4
    def add(t, x):
        i = int(t * SR)
        if i < n: out[i:i + len(x)] += x[:len(out) - i]
    x = np.arange(int(.34 * SR)) / SR
    pluck = lambda f: (np.sin(2 * np.pi * f * x) + .4 * np.sin(4 * np.pi * f * x) + .2 * np.sin(6 * np.pi * f * x)) * np.exp(-x * 11)
    kick = np.sin(2 * np.pi * (46 * x + 7 * (1 - np.exp(-x * 22)))) * np.exp(-x * 11)
    hat = np.diff(rng.standard_normal(len(x) + 1)) * np.exp(-x * 75)
    roots = [55, 43.65, 65.41, 49.0]; k = 0; t = start
    while t < n / SR:
        r = roots[(k // 16) % 4]
        semis = [0, 7, 12, 15, 19, 15, 12, 7] if (k // 16) % 4 == 0 else [0, 7, 12, 16, 19, 16, 12, 7]
        add(t, .30 * pluck(r * 4 * 2 ** (semis[k % 8] / 12)))
        if k % 4 == 0: add(t, .75 * kick)
        if k % 8 in (0, 3, 6): add(t, .55 * pluck(r))
        if k % 2: add(t, .05 * hat)
        t += st; k += 1
    return out[:n]


def job(a):
    s, pages, groups, tmp = a
    im = panel(pages, s)
    out = f"{tmp}/s{s['i']:03d}.mp4"
    n = s['f1'] - s['f0']
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    cache = {}
    for k in range(n):
        img = frame(im, s, k / max(1, n - 1))
        t = (s['f0'] + k) / FPS
        for gi, g in enumerate(groups):
            if g['s'] <= t < g['e']:
                hot = max([j for j, w in enumerate(g['w']) if w[0] <= t] or [0])
                if (gi, hot) not in cache:
                    cache[gi, hot] = caption([w[2] for w in g['w']], hot)
                c, al = cache[gi, hot]
                y = 1155 - c.shape[0] // 2
                img[y:y + c.shape[0]] = (img[y:y + c.shape[0]] * (1 - al) + c * al).astype(np.uint8)
                break
        enc.stdin.write(img.tobytes())
    enc.stdin.close()
    assert enc.wait() == 0
    return out


def main(edl, pages, outdir, sheet):
    E = json.load(open(edl)); name = E['out']
    tmp = os.path.join(outdir, name + '_tmp'); os.makedirs(tmp, exist_ok=True)
    shots = []
    if sheet:
        rows = []
        for b in E['beats']:
            for s in b['shots']:
                s['i'] = len(rows); im = panel(pages, s)
                pr = [cv2.resize(frame(im, s, p), (135, 240), interpolation=cv2.INTER_AREA) for p in (0, 1)]
                rows.append(np.hstack(pr + [np.zeros((240, 8, 3), np.uint8)]))
        while len(rows) % 7: rows.append(np.zeros_like(rows[0]))
        cv2.imwrite(os.path.join(outdir, name + '_sheet.jpg'), np.vstack([np.hstack(rows[i:i + 7]) for i in range(0, len(rows), 7)]))
        return
    t, parts, words, starts = 0.12, [], [], []
    for i, b in enumerate(E['beats']):
        w, wav = tts(b['text'], E['voice'], E['rate'], f'{tmp}/b{i:02d}')
        a, off = trim_silence(read_wav(wav))
        a, al = squeeze(a, [(s - off, e - off, x) for s, e, x in align_words(b['text'], w)])
        parts.append((t, a)); starts.append(t)
        words += [(t + s, t + e, x) for s, e, x in al]
        t += len(a) / SR + 0.02
    total = t + 0.5; nf = int(total * FPS); starts[0] = 0
    for i, b in enumerate(E['beats']):
        end = starts[i + 1] if i + 1 < len(starts) else nf / FPS
        ws = [s.get('w', 1) for s in b['shots']]; acc = starts[i]
        for s, x in zip(b['shots'], ws):
            d = (end - starts[i]) * x / sum(ws)
            s.update(i=len(shots), f0=round(acc * FPS), f1=round((acc + d) * FPS)); acc += d; shots.append(s)
    # subtítulos: grupos de hasta 4 palabras en dos renglones
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 4 or w[2][-1] in ',.:?!' or sum(len(x[2]) for x in cur) > 17:
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    groups = [dict(w=g, s=g[0][0], e=min(g[-1][1] + .3, groups[i + 1][0][0] if i + 1 < len(groups) else 1e9)) for i, g in enumerate(groups)]
    # audio: voz + colchón grave + golpe suave en cada bloque (todo sintetizado)
    n = int(nf / FPS * SR); voice = np.zeros(n, np.float32); T = np.arange(n) / SR
    for st, a in parts:
        i0 = int(st * SR); a = a[:n - i0]; voice[i0:i0 + len(a)] += a
    voice *= 0.9 / np.abs(voice).max()
    bed = music(n, starts[1]) * 0.15
    rng = np.random.default_rng(1)
    for st in starts[1:]:
        m = int(.5 * SR); x = np.arange(m) / SR; i0 = int(st * SR); m = min(m, n - i0); x = x[:m]
        bed[i0:i0 + m] += 0.22 * np.sin(2 * np.pi * (48 * x + 5 * (1 - np.exp(-x * 14)))) * np.exp(-x * 9)
        k = int(.22 * SR); wh = np.convolve(rng.standard_normal(k), np.ones(12) / 12, 'same') * np.linspace(0, 1, k) ** 2 * 0.10
        if i0 > k: bed[i0 - k:i0] += wh
    mix = np.clip(voice + bed, -1, 1)
    with wave.open(f'{tmp}/mix.wav', 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
    with Pool(4) as p:
        files = p.map(job, [(s, pages, groups, tmp) for s in shots], chunksize=1)
    open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in files))
    final = os.path.join(outdir, name + '.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-i', f'{tmp}/mix.wav', '-c:v', 'copy',
                    '-af', 'acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-12.5:TP=-1:LRA=5', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', final], check=True)
    with open(os.path.join(outdir, name + '.srt'), 'w') as f:
        for i, (s, e, x) in enumerate(build_cues(words), 1): f.write(f'{i}\n{srt_time(s)} --> {srt_time(e)}\n{x}\n\n')
    with open(os.path.join(outdir, name + '.txt'), 'w') as f:
        f.write(E['title'] + '\n\n' + '\n\n'.join(b['text'] for b in E['beats']) + '\n\nFuente: ' + E['fuente'] + '\n')
    print(final, round(nf / FPS, 1), 's', len(shots), 'planos')


if __name__ == '__main__':
    main(*sys.argv[1:4], '--sheet' in sys.argv)
