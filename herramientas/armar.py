#!/usr/bin/env python3
"""Arma el video final con clips hechos con IA + voz, etiquetas, subtítulos y música.

1) python3 herramientas/plantas3d/preparar.py herramientas/edl/tomate_pieza.json   (voz + audio)
2) python3 herramientas/armar.py herramientas/edl/tomate_tomas.json --guia         (guía de tomas .md)
3) Poné los clips en entregas/clips/<out>/<id>.mp4  (ej. raiz.mp4, tallo.mp4)
4) python3 herramientas/armar.py herramientas/edl/tomate_tomas.json               (video final)
   ... --hasta 15   arma solo el comienzo (las tomas que empiezan antes del segundo 15)

Si falta un clip, en su lugar va una placa con la descripción (sirve de maqueta).
Si un clip es más corto que su parte de la voz, se ralentiza un poco y se congela el último cuadro.
"""
import sys, os, json, subprocess, textwrap
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from vitrinas import text_sprite, caption_sprite, blit, make_chunks, font, smooth, out_back, W, H, FPS, WHITE  # noqa


def guia(cfg, guion, tl, dest):
    B = {b['id']: b for b in tl['beats']}
    L = [f"# Guía de tomas: {guion['out']}\n",
         'Cada toma es un clip de video. Generalo con tu herramienta de IA (Veo, Kling, Runway, Hailuo…) '
         'en **vertical 9:16** y guardalo como `entregas/clips/' + guion['out'] + '/<archivo>`.\n',
         '## Cómo escribir cada instrucción\n',
         'Pegá siempre: **estilo elegido + referencia + toma**, en ese orden. Las instrucciones van en inglés porque '
         'estas herramientas lo entienden mejor.\n',
         '**Para que la planta se vea igual en todas las tomas:** generá primero una imagen de referencia de la planta '
         '(estilo + referencia) y usá la opción *imagen a video* partiendo de esa imagen o de una variante.\n',
         '**No pidas texto en el video:** las etiquetas ("Raíz", "Tallo"…) y los subtítulos los agrego yo.\n',
         '## Estilos (elegí uno y usalo en todas las tomas)\n']
    for k, e in cfg['estilos'].items():
        L.append(f"**{e['nombre']}** (`{k}`)\n\n```\n{e['prompt']}\n```\n")
    L.append(f"**Referencia (va en todas):**\n\n```\n{cfg['referencia']}\n```\n")
    est = cfg.get('estilo')
    if est:  # estilo elegido: instrucción completa lista para pegar
        e = cfg['estilos'][est]
        L = L[:3] + [f"Estilo elegido: **{e['nombre']}**. Cada instrucción ya trae el estilo y la referencia: copiá el bloque entero.\n",
                     '**Para que todo se vea igual:** generá primero las dos imágenes de referencia (paso 0). En cada toma se indica '
                     'desde cuál partir con *imagen a video*. Las tomas sin referencia (corte de la tierra, macro) van de texto a video.\n',
                     '**No pidas texto en el video:** las etiquetas ("Raíz", "Tallo"…) y los subtítulos los agrego yo.\n',
                     '## Paso 0: imágenes de referencia\n']
        for r in cfg['imagenes_referencia'].values():
            L.append(f"**{r['nombre']}**\n\n```\n{e['prompt']} {cfg['referencia']} {r['en']}\n```\n")
    L.append('## Tomas\n')
    for i, s in enumerate(cfg['tomas'], 1):
        d = B[s['beats'][-1]]['t1'] - B[s['beats'][0]]['t0']
        voz = ' '.join(next(b['text'] for b in guion['beats'] if b['id'] == x) for x in s['beats'])
        L.append(f"### {i}. `{s['id']}.mp4`: {d:.1f} s\n")
        full = f"{cfg['estilos'][est]['prompt']} {cfg['referencia']} {s['en']}" if est else s['en']
        ref = ''
        if est:
            r = cfg['imagenes_referencia'].get(s.get('ref') or '')
            ref = f"**Partir de:** {r['nombre']} (imagen a video)\n\n" if r else '**Partir de:** solo texto (texto a video)\n\n'
        L.append(f"**Qué se ve:** {s['es']}\n\n**Voz:** _{voz}_\n\n{ref}```\n{full}\n```\n")
    open(dest, 'w').write('\n'.join(L))
    print('guía:', dest)


def placeholder(i, s, d):
    im = Image.new('RGB', (W, H))
    g = np.linspace(0, 1, H)[:, None, None]
    im = Image.fromarray((np.array([28, 60, 40]) * (1 - g) + np.array([10, 22, 16]) * g).repeat(W, 1).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    dr.text((W / 2, 560), f'TOMA {i}', font=font(90), fill=(255, 214, 0), anchor='mm')
    dr.text((W / 2, 680), f'{s["id"]}.mp4  ·  {d:.1f} s', font=font(54), fill=WHITE, anchor='mm')
    y = 820
    for ln in textwrap.wrap(s['es'], 30):
        dr.text((W / 2, y), ln, font=font(50), fill=(200, 230, 205), anchor='mm')
        y += 66
    return np.asarray(im)


def clip_frames(path, d):
    n = int(round(d * FPS))
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))
    f = max(.6, min(1., dur / d))  # ralentiza hasta 40 % si hace falta
    vf = (f'setpts={1 / f:.4f}*PTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},'
          f'tpad=stop_mode=clone:stop_duration={d:.3f}')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', vf, '-an', '-frames:v', str(n),
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    if len(fr) < n:
        fr = np.concatenate([fr, np.repeat(fr[-1:], n - len(fr), 0)])
    return fr


def main():
    cfg = json.load(open(sys.argv[1]))
    guion = json.load(open(os.path.join(ROOT, cfg['guion'])))
    cache = os.path.join(HERE, 'out', guion['out'])
    tl = json.load(open(os.path.join(cache, 'timeline.json')))
    dest = os.path.join(ROOT, 'entregas')
    if '--guia' in sys.argv:
        return guia(cfg, guion, tl, os.path.join(dest, guion['out'].replace('_borrador', '') + '_guia_tomas.md'))
    B = {b['id']: b for b in tl['beats']}
    clips = os.path.join(dest, 'clips', guion['out'])
    os.makedirs(clips, exist_ok=True)

    caps = []
    for b in tl['beats']:
        caps += make_chunks([tuple(w) for w in b['words']])
    cap_iv = []
    for j, ch in enumerate(caps):
        a, e = ch[0][0] - .05, ch[-1][1] + .35
        if j + 1 < len(caps):
            e = min(e, caps[j + 1][0][0] - .05)
        cap_iv.append((a, e, ch))
    labels = [(b['t0'], b['t1'] + .3, text_sprite([(b['label'], 96, WHITE, 12)])) for b in tl['beats'] if b.get('label')]

    tomas = cfg['tomas']
    sufijo = ''
    if '--hasta' in sys.argv:  # solo el comienzo: hasta la toma que contiene ese segundo
        lim = float(sys.argv[sys.argv.index('--hasta') + 1])
        tomas = [s for s in tomas if B[s['beats'][0]]['t0'] < lim or s is tomas[0]]
        sufijo = f'_primeros{int(lim)}s'
    fin = B[tomas[-1]['beats'][-1]]['t1']
    mp4 = os.path.join(dest, guion['out'].replace('_borrador', '') + sufijo + '.mp4')
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                           '-i', '-', '-i', os.path.join(cache, 'audio.wav'), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11',
                           '-ar', '48000', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '160k', '-t', f'{fin:.3f}', '-movflags', '+faststart', mp4], stdin=subprocess.PIPE)
    frame_no, faltan = 0, []
    for i, s in enumerate(tomas, 1):
        t0 = 0 if i == 1 else B[s['beats'][0]]['t0']
        t1 = B[s['beats'][-1]]['t1']
        n = int(round(t1 * FPS)) - frame_no
        p = os.path.join(clips, s['id'] + '.mp4')
        if os.path.exists(p):
            frames = clip_frames(p, n / FPS)
        else:
            faltan.append(s['id'])
            frames = np.repeat(placeholder(i, s, t1 - t0)[None], 1, 0)
        for k in range(n):
            fr = frames[min(k, len(frames) - 1)].astype(np.float32) / 255
            t = (frame_no + k) / FPS
            for a, e, spr in labels:
                if a <= t < e:
                    blit(fr, spr, W / 2, 250, out_back((t - a) / .3) * (1 - smooth((t - e + .25) / .25)))
            for a, e, ch in cap_iv:
                if a <= t < e:
                    cur = max([j for j, w in enumerate(ch) if w[0] <= t] or [0])
                    blit(fr, caption_sprite([w[2] for w in ch], cur), W / 2, 1560)
                    break
            ff.stdin.write((np.clip(fr, 0, 1) * 255 + .5).astype(np.uint8).tobytes())
        frame_no += n
        print(f'toma {i:2d} {s["id"]:8s} {"ok" if s["id"] not in faltan else "FALTA (placa)"}', flush=True)
    ff.stdin.close()
    ff.wait()
    print('listo:', mp4, '| faltan:', ', '.join(faltan) or 'ninguno')


if __name__ == '__main__':
    main()
