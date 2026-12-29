"""Subtítulos chicos blancos, 1 o 2 palabras, pegados a la voz.
uso: python3 subtitulos.py <palabras.json> <video.mp4> <salida.mp4>   palabras: [[inicio, fin, texto], ...]"""
import json, os, subprocess, sys
W = json.load(open(sys.argv[1])); FPS = 30; END = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", sys.argv[2]], capture_output=True, text=True).stdout)
words = []
for a, b, t in W:
    if t.startswith(".000"): words[-1][1] = b; words[-1][2] += t
    else: words.append([a, b, t])
ch = []
for a, b, t in words:
    c = ch[-1] if ch else None
    if c and c[3] < 2 and c[2][-1] not in ".,?:" and a - c[1] < .3 and len(c[2] + t) < 17: c[1] = b; c[2] += " " + t; c[3] += 1
    else: ch.append([a, b, t, 1])
os.makedirs("out/subs", exist_ok=True)
html = """<style>@font-face{font-family:I;font-weight:700;src:url(file://%s/node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2)}body{margin:0;background:transparent}
div{width:1080px;height:120px;line-height:120px;text-align:center;font:700 50px/120px I;color:#fff;letter-spacing:-.5px;text-shadow:0 2px 5px rgba(0,0,0,.85),0 0 4px rgba(0,0,0,.7),0 0 10px rgba(0,0,0,.45);-webkit-text-stroke:%spx #111;paint-order:stroke fill}</style>""" % (os.getcwd(), os.environ.get("BORDE", "0")) + "".join(f"<div>{c[2]}</div>" for c in ch) + "<div></div>"
open("out/subs/s.html", "w").write(html)
subprocess.run(["node", "-e", """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:800}});await p.goto('file://'+process.cwd()+'/out/subs/s.html');await p.evaluate(()=>document.fonts.ready);if(!await p.evaluate(()=>document.fonts.check('700 50px I')))throw 'fuente';const n=await p.$$('div');for(let i=0;i<n.length;i++)await n[i].screenshot({path:`out/subs/${i}.png`,omitBackground:true});await b.close()})()"""], check=True)
# lista de imágenes: cada grupo queda hasta el siguiente si la pausa es corta
fr = lambda t: round(t * FPS); L = []; pos = 0; vac = len(ch)
for i, c in enumerate(ch):
    a = fr(c[0]); nx = ch[i + 1][0] if i + 1 < len(ch) else END; e = fr(nx if nx - c[1] < .6 else c[1] + .25)
    if a > pos: L.append((vac, a - pos))
    a = max(a, pos); L.append((i, e - a)); pos = e
L.append((vac, fr(END) - pos))
os.makedirs("out/subs/f", exist_ok=True); n = 0
for f in os.listdir("out/subs/f"): os.remove("out/subs/f/" + f)
for i, k in L:
    for _ in range(k): os.symlink(f"../{i}.png", f"out/subs/f/{n:05d}.png"); n += 1
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[2], "-framerate", "30", "-i", "out/subs/f/%05d.png", "-filter_complex", "[0:v][1:v]overlay=0:1262:format=auto,format=yuv420p[v]", "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "9M", "-bufsize", "18M", "-c:a", "copy", "-movflags", "+faststart", sys.argv[3]], check=True)
print(n, len(ch), " | ".join(c[2] for c in ch))
