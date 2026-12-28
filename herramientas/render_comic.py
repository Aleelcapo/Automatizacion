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

FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
MIN_ASPECT = 0.80   # las viñetas chatas se muestran sobre fondo difuminado


def lerp(a, b, p):
    return a + (b - a) * p


def panel(pages, s):
    im = cv2.imread(os.path.join(pages, f"{s['p']}.jpg"))
    fx, fy = im.shape[1] / 1000, im.shape[0] / 1420
    x0, y0, x1, y1 = s['b']
    m = 4
    im = im[int((y0 + m) * fy):int((y1 - m) * fy), int((x0 + m) * fx):int((x1 - m) * fx)]
    im = cv2.resize(im, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    return cv2.bilateralFilter(im, 7, 35, 5)      # suaviza la trama de impresión


def frame(im, bg, s, p):
    h, w = im.shape[:2]
    full = w / h < 0.72
    asp = W / H if full else min(max(MIN_ASPECT, 0), w / h)
    z = lerp(1.0, 1.10, p) if s['i'] % 2 == 0 else lerp(1.10, 1.0, p)
    ch = min(h, w / asp) / z
    cw = ch * asp
    cx = lerp(s.get('cx', .5), s.get('cx2', s.get('cx', .5)), p) * w
    x0 = min(max(cx - cw / 2, 0), w - cw)
    y0 = min(max(s.get('cy', .5) * h - ch / 2, 0), h - ch)
    k = W / cw
    fh = min(H, int(round(ch * k)))
    fg = cv2.warpAffine(im, np.float32([[k, 0, -x0 * k], [0, k, -y0 * k]]), (W, fh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    if fh >= H:
        return fg
    out = bg.copy()
    y = (H - fh) // 2
    out[y:y + fh] = fg
    out[y - 6:y] = 15
    out[y + fh:y + fh + 6] = 15
    return out


def caption(words, hot):
    """RGBA de un grupo de 2-3 palabras; la palabra activa va en amarillo."""
    f = ImageFont.truetype(FONT, 92)
    ws = [w.upper().strip(',.:;…') for w in words]
    lines, cur = [], []
    for i, w in enumerate(ws):
        if cur and f.getlength(' '.join(ws[j] for j in cur + [i])) > 940:
            lines.append(cur); cur = []
        cur.append(i)
    lines.append(cur)
    im = Image.new('RGBA', (W, 108 * len(lines) + 40))
    d = ImageDraw.Draw(im)
    for n, l in enumerate(lines):
        x = (W - f.getlength(' '.join(ws[j] for j in l))) / 2
        for j in l:
            d.text((x, 12 + n * 108), ws[j], font=f, fill=(255, 226, 40) if j == hot else (255, 255, 255),
                   stroke_width=9, stroke_fill=(0, 0, 0))
            x += f.getlength(ws[j] + ' ')
    a = np.array(im)
    return a[..., 2::-1].astype(np.float32), a[..., 3:].astype(np.float32) / 255


def job(a):
    s, pages, groups, tmp = a
    im = panel(pages, s)
    sm = cv2.resize(im, (270, 480))
    bg = (cv2.resize(cv2.GaussianBlur(sm, (0, 0), 14), (W, H)) * 0.5).astype(np.uint8)
    out = f"{tmp}/s{s['i']:03d}.mp4"
    n = s['f1'] - s['f0']
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    cache = {}
    for k in range(n):
        img = frame(im, bg, s, k / max(1, n - 1))
        t = (s['f0'] + k) / FPS
        for gi, g in enumerate(groups):
            if g['s'] <= t < g['e']:
                hot = max([j for j, w in enumerate(g['w']) if w[0] <= t] or [0])
                if (gi, hot) not in cache:
                    cache[gi, hot] = caption([w[2] for w in g['w']], hot)
                c, al = cache[gi, hot]
                y = 1290 - c.shape[0] // 2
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
                bg = (cv2.resize(cv2.GaussianBlur(cv2.resize(im, (270, 480)), (0, 0), 14), (W, H)) * .5).astype(np.uint8)
                pr = [cv2.resize(frame(im, bg, s, p), (135, 240), interpolation=cv2.INTER_AREA) for p in (0, 1)]
                rows.append(np.hstack(pr + [np.zeros((240, 8, 3), np.uint8)]))
        while len(rows) % 7: rows.append(np.zeros_like(rows[0]))
        cv2.imwrite(os.path.join(outdir, name + '_sheet.jpg'), np.vstack([np.hstack(rows[i:i + 7]) for i in range(0, len(rows), 7)]))
        return
    t, parts, words, starts = 0.12, [], [], []
    for i, b in enumerate(E['beats']):
        w, wav = tts(b['text'], E['voice'], E['rate'], f'{tmp}/b{i:02d}')
        a, off = trim_silence(read_wav(wav))
        parts.append((t, a)); starts.append(t)
        words += [(max(0, t + s - off), t + e - off, x) for s, e, x in align_words(b['text'], w)]
        t += len(a) / SR + 0.16
    total = t + 0.5; nf = int(total * FPS); starts[0] = 0
    for i, b in enumerate(E['beats']):
        end = starts[i + 1] if i + 1 < len(starts) else nf / FPS
        ws = [s.get('w', 1) for s in b['shots']]; acc = starts[i]
        for s, x in zip(b['shots'], ws):
            d = (end - starts[i]) * x / sum(ws)
            s.update(i=len(shots), f0=round(acc * FPS), f1=round((acc + d) * FPS)); acc += d; shots.append(s)
    # subtítulos: grupos de hasta 3 palabras
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or w[2][-1] in ',.:?!' or sum(len(x[2]) for x in cur) > 15:
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    groups = [dict(w=g, s=g[0][0], e=min(g[-1][1] + .3, groups[i + 1][0][0] if i + 1 < len(groups) else 1e9)) for i, g in enumerate(groups)]
    # audio: voz + colchón grave + golpe suave en cada bloque (todo sintetizado)
    n = int(nf / FPS * SR); voice = np.zeros(n, np.float32); T = np.arange(n) / SR
    for st, a in parts:
        i0 = int(st * SR); a = a[:n - i0]; voice[i0:i0 + len(a)] += a
    voice *= 0.9 / np.abs(voice).max()
    bed = sum(np.sin(2 * np.pi * f * T + ph) * (0.6 + 0.4 * np.sin(2 * np.pi * r * T)) for f, ph, r in
              [(55, 0, .11), (82.4, 1, .07), (110, 2, .13), (130.8, .5, .09)]) * 0.016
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
                    '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', final], check=True)
    with open(os.path.join(outdir, name + '.srt'), 'w') as f:
        for i, (s, e, x) in enumerate(build_cues(words), 1): f.write(f'{i}\n{srt_time(s)} --> {srt_time(e)}\n{x}\n\n')
    with open(os.path.join(outdir, name + '.txt'), 'w') as f:
        f.write(E['title'] + '\n\n' + '\n\n'.join(b['text'] for b in E['beats']) + '\n\nFuente: ' + E['fuente'] + '\n')
    print(final, round(nf / FPS, 1), 's', len(shots), 'planos')


if __name__ == '__main__':
    main(*sys.argv[1:4], '--sheet' in sys.argv)
