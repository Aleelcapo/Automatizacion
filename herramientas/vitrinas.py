#!/usr/bin/env python3
"""Short vertical "Elegí rápido: 1 o 2" con dos vitrinas tapadas.

Escena: dos vitrinas de joyería con un paño de terciopelo encima. Cuenta regresiva,
zoom a la vitrina 1, se tira del paño, aparece la planta con un dato; lo mismo con
la 2, y cierre con las dos a la vista.

Uso:
  python3 herramientas/vitrinas.py herramientas/edl/plantas_1.json
  python3 herramientas/vitrinas.py herramientas/edl/plantas_1.json --stills 2,9.5,12   # PNGs de prueba

Sale en entregas/: <out>.mp4, <out>.srt y <out>.txt (guion).
Sprites de planta: los nombres "tomate" y "frutilla" se dibujan por código; cualquier
otro valor se toma como ruta a un PNG con fondo transparente (maceta abajo al centro).
"""
import sys, os, json, math, asyncio, subprocess, wave, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import edge_tts

W, H, FPS, SR = 1080, 1920, 30, 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
F_BLACK = '/usr/share/fonts/opentype/inter/Inter-Black.otf'

CASE_X = (285, 795)
CASE_TOP, CASE_BOT = 790, 1228
POT_Y = 1205            # y (mundo) del fondo de la maceta
LABEL_Y = 712           # y (mundo) del cartel con el nombre
FOCUS_Y, FOCUS_Z = 1040, 2.0
WIDE = (540.0, 960.0, 1.0)
YELLOW = (255, 214, 0)
WHITE = (255, 255, 255)
INK = (18, 10, 24)
OUT = (40, 26, 20)


# ---------------------------------------------------------------- utilidades
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def io3(x):
    x = clamp(x)
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2


def out_back(x, s=1.9):
    x = clamp(x)
    return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2


_fonts = {}


def font(size):
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(F_BLACK, size)
    return _fonts[size]


def to_sprite(im):
    """PIL RGBA -> float32 premultiplicado."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:4]
    return a


def blit(frame, spr, cx, cy, s=1.0, alpha=1.0):
    if alpha <= 0.003 or s <= 0.01:
        return
    if abs(s - 1) > 1e-3:
        h0, w0 = spr.shape[:2]
        spr = cv2.resize(spr, (max(1, int(w0 * s)), max(1, int(h0 * s))),
                         interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR)
    h, w = spr.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb:
        return
    sp = spr[ya - y0:yb - y0, xa - x0:xb - x0]
    a = sp[..., 3:4] * alpha
    reg = frame[ya:yb, xa:xb]
    reg *= (1 - a)
    reg += sp[..., :3] * alpha


def over(frame, layer_u8):
    """Compone una capa RGBA premultiplicada uint8 de tamaño completo."""
    a = layer_u8[..., 3:4].astype(np.float32) / 255
    frame *= (1 - a)
    frame += layer_u8[..., :3].astype(np.float32) / 255


def mips_from(prem_f32, k_src, ks):
    out = []
    for k in ks:
        f = k / k_src
        im = prem_f32 if abs(f - 1) < 1e-6 else cv2.resize(
            prem_f32, (int(prem_f32.shape[1] * f), int(prem_f32.shape[0] * f)), interpolation=cv2.INTER_AREA)
        out.append((k, np.clip(im * 255 + .5, 0, 255).astype(np.uint8)))
    return sorted(out)


def warp(mips, cam, aw=(0., 0.), a1=(0., 0.), s=1.0, rot=0.0):
    """Lleva una capa (en unidades de mundo * k) a pantalla según la cámara."""
    cx, cy, z = cam
    k, img = mips[-1]
    for kk, im in mips:
        if z * s / kk <= 1.05:
            k, img = kk, im
            break
    sc = z * s / k
    c, sn = math.cos(rot), math.sin(rot)
    A = np.array([[sc * c, -sc * sn], [sc * sn, sc * c]])
    ax, ay = a1[0] * k, a1[1] * k
    tx = z * (aw[0] - cx) + W / 2 - (A[0, 0] * ax + A[0, 1] * ay)
    ty = z * (aw[1] - cy) + H / 2 - (A[1, 0] * ax + A[1, 1] * ay)
    M = np.array([[A[0, 0], A[0, 1], tx], [A[1, 0], A[1, 1], ty]], np.float64)
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)


def to_screen(cam, x, y):
    cx, cy, z = cam
    return (x - cx) * z + W / 2, (y - cy) * z + H / 2


# ---------------------------------------------------------------- voz
def read_wav(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


async def _tts(text, voice, rate, mp3):
    com = edge_tts.Communicate(text, voice, rate=rate, proxy=os.environ.get('HTTPS_PROXY'),
                               boundary='WordBoundary')
    words = []
    with open(mp3, 'wb') as fh:
        async for ch in com.stream():
            if ch['type'] == 'audio':
                fh.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                words.append((ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7, ch['text']))
    return words


def tts(text, voice, rate, base):
    js, wav, mp3 = base + '.json', base + '.wav', base + '.mp3'
    key = json.dumps([text, voice, rate])
    if os.path.exists(js) and os.path.exists(wav) and json.load(open(js))['key'] == key:
        return read_wav(wav), json.load(open(js))['words']
    for _ in range(6):
        try:
            words = asyncio.run(_tts(text, voice, rate, mp3))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', str(SR), wav], check=True)
            if words:
                break
        except Exception as e:  # red inestable: reintentar
            print('tts retry', e)
    else:
        raise SystemExit('TTS falló: ' + text)
    json.dump(dict(key=key, words=words), open(js, 'w'), ensure_ascii=False)
    return read_wav(wav), words


class Line:
    def __init__(self, text, cfg, cache, name, captions=True):
        self.text, self.captions, self.t0 = text, captions, 0.0
        self.audio, self.words = tts(text, cfg['voice'], cfg.get('rate', '+0%'), os.path.join(cache, name))
        self.speech = self.words[-1][1] if self.words else len(self.audio) / SR

    def tokens(self):
        toks = self.text.split()
        if len(self.words) == len(toks):
            return [(self.t0 + a, self.t0 + b, tk) for (a, b, _), tk in zip(self.words, toks)]
        start = self.words[0][0] if self.words else 0.05
        span, tot, c, out = self.speech - start, sum(len(x) for x in toks), start, []
        for tk in toks:
            d = span * len(tk) / tot
            out.append((self.t0 + c, self.t0 + c + d, tk))
            c += d
        return out


def make_chunks(tokens, maxc=22):
    out, cur = [], []
    for tk in tokens:
        cur.append(tk)
        if len(' '.join(x[2] for x in cur)) >= maxc or tk[2][-1] in '.!?,:…':
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


# ---------------------------------------------------------------- escenario fijo
def build_static():
    rnd = random.Random(3)
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    bg = np.array([36, 16, 64], np.float32) * (1 - y) + np.array([18, 11, 40], np.float32) * y
    bg = np.repeat(bg, W, axis=1)
    fl = np.linspace(0, 1, H - 1560, dtype=np.float32)[:, None, None]
    bg[1560:] = np.array([40, 27, 66], np.float32) * (1 - fl) + np.array([12, 8, 26], np.float32) * fl
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    glow = np.exp(-(((xx - 540) / 700) ** 2 + ((yy - 1000) / 800) ** 2))
    bg += glow[..., None] * np.array([46, 22, 70], np.float32)
    # bokeh de joyería
    bok = np.zeros((H, W, 3), np.float32)
    for _ in range(34):
        c = rnd.choice([(255, 200, 110), (200, 140, 255), (255, 160, 200)])
        cv2.circle(bok, (rnd.randint(0, W), rnd.randint(0, 1500)), rnd.randint(14, 50),
                   tuple(v * rnd.uniform(.08, .22) for v in c), -1, cv2.LINE_AA)
    bg += cv2.GaussianBlur(bok, (0, 0), 7)
    # conos de luz
    for cx in CASE_X:
        m = np.zeros((H, W), np.float32)
        cv2.fillPoly(m, [np.array([[cx - 30, -40], [cx + 30, -40], [cx + 250, 1560], [cx - 250, 1560]], np.int32)], 1.0)
        m = cv2.GaussianBlur(m, (0, 0), 28) * (0.12 + 0.45 * y[..., 0])
        bg += m[..., None] * np.array([255, 236, 200], np.float32) * 0.3
        e = np.zeros((H, W), np.float32)
        cv2.ellipse(e, (cx, 1580), (300, 55), 0, 0, 360, 1.0, -1)
        bg += cv2.GaussianBlur(e, (0, 0), 25)[..., None] * np.array([255, 230, 190], np.float32) * 0.22
    k = 3
    big = cv2.resize(np.clip(bg, 0, 255).astype(np.uint8), (W * k, H * k), interpolation=cv2.INTER_CUBIC)
    img = Image.fromarray(big)  # RGB: así ImageDraw mezcla los rellenos con alpha
    d = ImageDraw.Draw(img, 'RGBA')
    glass = Image.new('RGBA', img.size, (0, 0, 0, 0))

    class _G:  # dibuja cada pieza en su capa y la compone (PIL no mezcla bien sobre transparente)
        def __getattr__(self, name):
            def f(*a, **kw):
                lay = Image.new('RGBA', glass.size, (0, 0, 0, 0))
                getattr(ImageDraw.Draw(lay), name)(*a, **kw)
                glass.alpha_composite(lay)
            return f
    g = _G()

    def R(x0, y0, x1, y1):
        return [x0 * k, y0 * k, x1 * k, y1 * k]

    def P(pts):
        return [(x * k, y * k) for x, y in pts]

    for i, cx in enumerate(CASE_X):
        # pedestal
        d.rectangle(R(cx - 165, 1250, cx + 165, 1545), fill=(30, 23, 48))
        d.rectangle(R(cx - 165, 1250, cx - 132, 1545), fill=(46, 36, 70))
        d.rectangle(R(cx + 136, 1250, cx + 165, 1545), fill=(21, 16, 34))
        d.rectangle(R(cx - 145, 1276, cx + 145, 1520), outline=(205, 165, 78), width=3 * k)
        d.rectangle(R(cx - 190, 1228, cx + 190, 1262), fill=(64, 50, 94))
        d.line(P([(cx - 190, 1229), (cx + 190, 1229)]), fill=(236, 200, 120), width=4 * k)
        d.line(P([(cx - 190, 1261), (cx + 190, 1261)]), fill=(150, 115, 50), width=3 * k)
        d.rectangle(R(cx - 182, 1540, cx + 182, 1566), fill=(54, 42, 80))
        d.line(P([(cx - 182, 1541), (cx + 182, 1541)]), fill=(205, 165, 78), width=3 * k)
        by = 1335
        d.ellipse(R(cx - 58, by - 58, cx + 58, by + 58), fill=(168, 122, 44))
        d.ellipse(R(cx - 50, by - 50, cx + 50, by + 50), fill=(238, 198, 100))
        d.ellipse(R(cx - 38, by - 46, cx + 18, by - 22), fill=(255, 240, 180, 110))
        d.text((cx * k, (by + 2) * k), str(i + 1), font=font(80 * k), fill=(56, 32, 8), anchor='mm')
        # interior de la vitrina
        d.rectangle(R(cx - 180, 790, cx + 180, 1228), fill=(255, 255, 255, 10))
        d.rectangle(R(cx - 148, 812, cx + 148, 1192), fill=(255, 255, 255, 9),
                    outline=(255, 255, 255, 34), width=int(1.5 * k))
        d.line(P([(cx - 180, 790), (cx - 148, 812)]), fill=(255, 255, 255, 34), width=int(1.5 * k))
        d.line(P([(cx + 180, 790), (cx + 148, 812)]), fill=(255, 255, 255, 34), width=int(1.5 * k))
        d.polygon(P([(cx - 148, 1192), (cx + 148, 1192), (cx + 180, 1226), (cx - 180, 1226)]), fill=(78, 60, 112))
        d.rectangle(R(cx - 150, 793, cx + 150, 801), fill=(255, 240, 200, 150))
        # vidrio frontal y marco dorado (va por encima de la planta)
        g.rectangle(R(cx - 180, 790, cx + 180, 1228), fill=(220, 235, 255, 16))
        g.polygon(P([(cx - 100, 794), (cx - 55, 794), (cx - 178, 994), (cx - 178, 920)]), fill=(255, 255, 255, 44))
        g.polygon(P([(cx - 20, 794), (cx, 794), (cx - 178, 1084), (cx - 178, 1052)]), fill=(255, 255, 255, 24))
        g.polygon(P([(cx + 178, 1120), (cx + 178, 1170), (cx + 150, 1226), (cx + 128, 1226)]), fill=(255, 255, 255, 30))
        g.line(P([(cx + 168, 800), (cx + 168, 1220)]), fill=(255, 255, 255, 64), width=2 * k)
        for sx in (-1, 1):
            g.rectangle(R(cx + sx * 179 - 5, 785, cx + sx * 179 + 5, 1232), fill=(196, 152, 62))
            g.line(P([(cx + sx * 179 - 2, 790), (cx + sx * 179 - 2, 1228)]), fill=(255, 226, 150), width=k)
        g.rectangle(R(cx - 176, 758, cx + 176, 772), fill=(150, 112, 40))
        g.rectangle(R(cx - 192, 770, cx + 192, 794), fill=(204, 160, 68))
        g.line(P([(cx - 192, 772), (cx + 192, 772)]), fill=(255, 226, 150), width=3 * k)
        g.rectangle(R(cx - 190, 1221, cx + 190, 1234), fill=(204, 160, 68))
        g.line(P([(cx - 190, 1222), (cx + 190, 1222)]), fill=(255, 226, 150), width=2 * k)
    bgm = mips_from(np.asarray(img.convert('RGB')).astype(np.float32) / 255, k, (1.5, 3))
    bgm = [(kk, np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])) for kk, im in bgm]
    glm = mips_from(to_sprite(glass), k, (1.5, 3))
    return bgm, glm


# ---------------------------------------------------------------- plantas (dibujadas)
SPR_W, SPR_H, SPR_AX, SPR_AY = 360, 400, 180, 390   # caja local; ancla = fondo de la maceta
F = 6                                              # sobremuestreo al dibujar


def _pt(x, y):
    return ((x + SPR_AX) * F, (y + SPR_AY) * F)


def _leaf(x, y, L, wd, ang, serr=0.0, round_=0.85, n=30):
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    r, l = [], []
    for i in range(n + 1):
        t = i / n
        hw = wd / 2 * math.sin(math.pi * t) ** round_ * (1 - 0.25 * t)
        if serr:
            hw *= 1 - serr * ((t * 9) % 1)
        for side, lst in ((1, r), (-1, l)):
            px, py = t * L, side * hw
            lst.append((x + px * ca - py * sa, y + px * sa + py * ca))
    return r + l[::-1]


def _poly(d, pts, fill, w=2.6):
    d.polygon([_pt(*p) for p in pts], fill=fill, outline=OUT, width=int(w * F))


def _line(d, pts, fill, w):
    d.line([_pt(*p) for p in pts], fill=OUT, width=int((w + 5) * F), joint='curve')
    d.line([_pt(*p) for p in pts], fill=fill, width=int(w * F), joint='curve')


def _circle(d, x, y, r, fill, w=2.6):
    d.ellipse([*_pt(x - r, y - r), *_pt(x + r, y + r)], fill=fill, outline=OUT, width=int(w * F))


def _pot(d, body, rim, shade):
    _poly(d, [(-75, -92), (75, -92), (58, 0), (-58, 0)], body)
    d.polygon([_pt(*p) for p in [(28, -92), (73, -92), (57, -2), (22, -2)]], fill=shade)
    d.polygon([_pt(*p) for p in [(-62, -92), (-46, -92), (-38, -2), (-50, -2)]], fill=tuple(min(255, c + 30) for c in body))
    _poly(d, [(-75, -92), (75, -92), (58, 0), (-58, 0)], None)
    _poly(d, [(-86, -120), (86, -120), (86, -92), (-86, -92)], rim)
    d.ellipse([*_pt(-78, -128), *_pt(78, -110)], fill=(82, 52, 34), outline=OUT, width=int(2.4 * F))


def _midrib(d, x, y, L, ang, col):
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    d.line([_pt(x, y), _pt(x + L * .8 * ca, y + L * .8 * sa)], fill=col, width=int(2.2 * F))


def draw_tomate(d):
    _pot(d, (200, 100, 55), (216, 118, 68), (172, 80, 42))
    _line(d, [(44, -118), (44, -362)], (176, 134, 84), 8)
    _line(d, [(0, -116), (-6, -170), (4, -230), (-4, -290), (2, -348)], (74, 140, 50), 10)
    for y in (-180, -250, -320):
        d.line([_pt(36, y), _pt(52, y + 6)], fill=(232, 210, 150), width=int(3 * F))
    leaves = [(-4, -150, 96, 36, 196), (2, -168, 92, 34, -18), (-3, -212, 104, 38, 192), (4, -232, 98, 36, -26),
              (-4, -272, 92, 34, 204), (3, -292, 88, 32, -34), (0, -336, 74, 28, 238), (2, -342, 70, 26, -62),
              (-2, -190, 60, 24, 150), (3, -262, 56, 22, 30)]
    for x, y, L, wd, a in leaves:
        _poly(d, _leaf(x, y, L, wd, a, serr=.18), (78, 170, 66))
        _midrib(d, x, y, L, a, (52, 122, 46))
    for x, y, r, col in [(-56, -205, 30, (228, 48, 38)), (58, -198, 28, (228, 48, 38)),
                         (-48, -262, 26, (240, 128, 40)), (34, -300, 22, (228, 48, 38)),
                         (-24, -160, 22, (150, 200, 70))]:
        _circle(d, x, y, r, col)
        d.ellipse([*_pt(x - r * .55, y - r * .7), *_pt(x - r * .05, y - r * .3)], fill=(255, 255, 255, 150))
        star = []
        for j in range(10):
            rr = r * (.5 if j % 2 == 0 else .18)
            a = -math.pi / 2 + j * math.pi / 5
            star.append((x + rr * math.cos(a), y - r * .82 + rr * .6 * math.sin(a)))
        _poly(d, star, (64, 140, 52), 1.6)


def _berry(d, x, y, s, ang, col=(226, 40, 52), seed=(255, 220, 90)):
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))

    def T(px, py):
        return (x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s)

    pts = []
    for i in range(48):
        t = 2 * math.pi * i / 48
        cy = math.cos(t)
        pts.append(T(26 * math.sin(t) * (0.72 + 0.3 * cy), -30 * cy + 6))
    _poly(d, pts, col)
    for row in range(5):
        v = -18 + row * 9.5
        half = 18 * (1 - (row / 5) ** 1.4) - 2
        nseed = max(1, 4 - row // 2)
        for j in range(nseed):
            u = -half + (2 * half) * (j + .5 * (row % 2)) / max(1, nseed)
            px, py = T(u, v)
            d.ellipse([*_pt(px - 1.8 * s, py - 2.6 * s), *_pt(px + 1.8 * s, py + 2.6 * s)], fill=seed)
    hx, hy = T(-10, -16)
    d.ellipse([*_pt(hx - 5 * s, hy - 6 * s), *_pt(hx + 3 * s, hy + 2 * s)], fill=(255, 255, 255, 140))
    for j in range(5):
        a = math.radians(-90 + (j - 2) * 34 + ang)
        tx, ty = T(0, -26)
        _poly(d, _leaf(tx, ty, 22 * s, 11 * s, math.degrees(a) - 180 * 0 + 0, round_=.6), (70, 150, 60), 1.6)


def draw_frutilla(d):
    tips = [(-112, -250), (-58, -312), (6, -332), (70, -304), (118, -244), (-126, -182), (128, -176)]
    for tx, ty in tips:
        mx, my = tx * .45, (ty - 120) * .5 - 20
        _line(d, [(0, -122), (mx, my), (tx, ty)], (96, 156, 62), 6)
    for i, (tx, ty) in enumerate(tips):
        ang = math.degrees(math.atan2(ty + 122, tx))
        col = (62, 152, 62) if i % 2 == 0 else (50, 132, 54)
        for da in (-48, 48, 0):
            _poly(d, _leaf(tx, ty, 54, 44, ang + da, serr=.12, round_=.6), col)
            _midrib(d, tx, ty, 54, ang + da, (40, 110, 44))
    for fx, fy in [(-112, -224), (118, -288), (-20, -280)]:
        for j in range(5):
            a = j * 2 * math.pi / 5 - math.pi / 2
            _circle(d, fx + 13 * math.cos(a), fy + 13 * math.sin(a), 11, (252, 252, 246), 1.8)
        _circle(d, fx, fy, 8, (250, 204, 40), 1.6)
    _pot(d, (54, 140, 150), (70, 160, 168), (38, 112, 122))
    for sx, sy, ex, ey in [(-10, -126, -92, -84), (12, -126, 98, -66), (4, -128, 44, -158)]:
        d.line([_pt(sx, sy), _pt((sx + ex) / 2, min(sy, ey) - 26), _pt(ex, ey - 28)],
               fill=(96, 156, 62), width=int(4 * F), joint='curve')
    _berry(d, -92, -84, 1.25, 12)
    _berry(d, 98, -66, 1.35, -14)
    _berry(d, 44, -158, 1.0, -6, col=(214, 232, 170), seed=(170, 200, 120))
    _berry(d, -50, -186, 1.1, 8)


def build_plant(name):
    if name in ('tomate', 'frutilla'):
        im = Image.new('RGBA', (SPR_W * F, SPR_H * F), (0, 0, 0, 0))
        d = ImageDraw.Draw(im, 'RGBA')
        {'tomate': draw_tomate, 'frutilla': draw_frutilla}[name](d)
        k_src = F
    else:  # PNG propio: se escala para ocupar la caja de la vitrina
        src = Image.open(os.path.join(ROOT, name)).convert('RGBA')
        src = src.crop(src.getbbox())
        sc = min((SPR_W - 20) * F / src.width, (SPR_H - 20) * F / src.height)
        src = src.resize((int(src.width * sc), int(src.height * sc)), Image.LANCZOS)
        im = Image.new('RGBA', (SPR_W * F, SPR_H * F), (0, 0, 0, 0))
        im.alpha_composite(src, ((SPR_W * F - src.width) // 2, SPR_AY * F - src.height))
        k_src = F
    return mips_from(to_sprite(im), k_src, (1.5, 3))


# ---------------------------------------------------------------- paño de terciopelo
NU, NV = 24, 16


def draw_cloth(frame, cam, cx, dirx, t, pp, shiver):
    u = np.linspace(0, 1, NU + 1)[None, :]
    v = np.linspace(0, 1, NV + 1)[:, None]
    a = 2 * u - 1
    ytop = 748 + 34 * np.abs(a) ** 4
    ybot = 1250 + 7 * np.sin(u * math.pi * 5 + .7)
    Yr = ytop + v * (ybot - ytop)
    Xr = cx + a * (192 + 14 * v) + 5 * np.sin(u * math.pi * 7 + 1.3) * v ** 1.5
    X = Xr + 1.2 * np.sin(t * 2.2 + u * 6) * v + shiver * 4 * np.sin(t * 47 + v * 6 + u * 3) * v
    Y = Yr + shiver * 2 * np.sin(t * 41 + u * 7) * v
    g = np.zeros_like(X)
    if pp > 0:
        dlift = 1800 * pp ** 2.1 - 14 * math.sin(math.pi * min(pp / .16, 1))
        Yl = Yr - dlift
        g = np.clip((CASE_TOP + 10 - Yl) / 110, 0, 1)
        g = g * g * (3 - 2 * g)
        Xg = cx + dirx * 20 + a * (55 + 40 * v)
        X = X + (Xg - X) * g + dirx * dlift * .42 * (1 - .45 * v)
        fl = np.sin(t * 28 + v * 7.5 + u * 3.5) * min(60., 76 * pp ** 1.1) * v * g
        X = X + fl
        Y = Yl + .3 * fl
    cxm, cym, z = cam
    SX, SY = (X - cxm) * z + W / 2, (Y - cym) * z + H / 2
    x0, y0 = max(0, int(SX.min()) - 2), max(0, int(SY.min()) - 2)
    x1, y1 = min(W, int(SX.max()) + 3), min(H, int(SY.max()) + 3)
    if x0 >= x1 or y0 >= y1:
        return
    ss = 2
    im = Image.new('RGBA', ((x1 - x0) * ss, (y1 - y0) * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    fold = .5 + .5 * np.cos(u * math.pi * 12 + .6 + (X - Xr) * .012 + g * 3)
    fold = .5 + (fold - .5) * np.clip(v * 2.2 + g, 0, 1)
    shade = .5 + .5 * fold + (1 - v) * .1
    base = np.array([158, 20, 46], np.float32)
    gold = np.array([222, 176, 76], np.float32)
    px, py = (SX - x0) * ss, (SY - y0) * ss
    for j in range(NV):
        col_base = gold if j >= NV - 1 else base
        for i in range(NU):
            s = (shade[j, i] + shade[j, i + 1] + shade[j + 1, i] + shade[j + 1, i + 1]) / 4
            f = (fold[j, i] + fold[j + 1, i + 1]) / 2
            c = col_base * s + np.array([255, 120, 150]) * .22 * f ** 6
            c = tuple(int(min(255, q)) for q in c) + (255,)
            d.polygon([(px[j, i], py[j, i]), (px[j, i + 1], py[j, i + 1]),
                       (px[j + 1, i + 1], py[j + 1, i + 1]), (px[j + 1, i], py[j + 1, i])], fill=c)
    spr = cv2.resize(to_sprite(im), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
    a_ = spr[..., 3:4]
    reg = frame[y0:y1, x0:x1]
    reg *= (1 - a_)
    reg += spr[..., :3]


# ---------------------------------------------------------------- textos
def text_sprite(lines, gap=-14):
    ims = []
    for txt, size, color, stroke in lines:
        f = font(size)
        l, t_, r, b = f.getbbox(txt, stroke_width=stroke)
        im = Image.new('RGBA', (r - l + 40, b - t_ + 40), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((20 - l, 20 - t_), txt, font=f, fill=color, stroke_width=stroke, stroke_fill=INK)
        ims.append(im)
    w = max(i.width for i in ims)
    h = sum(i.height for i in ims) + gap * (len(ims) - 1)
    out = Image.new('RGBA', (w, h + 12), (0, 0, 0, 0))
    y = 0
    for im in ims:
        out.alpha_composite(im, ((w - im.width) // 2, y))
        y += im.height + gap
    sh = np.asarray(out)[..., 3].astype(np.float32)
    sh = cv2.GaussianBlur(np.roll(sh, 10, axis=0), (0, 0), 6) * .55
    shadow = Image.fromarray(np.dstack([np.zeros_like(sh)] * 3 + [sh]).astype(np.uint8), 'RGBA')
    shadow.alpha_composite(out)
    return to_sprite(shadow)


def count_sprite(n):
    im = Image.new('RGBA', (260, 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([10, 10, 250, 250], fill=(176, 128, 46))
    d.ellipse([22, 22, 238, 238], fill=(40, 22, 60))
    d.text((130, 136), str(n), font=font(150), fill=WHITE, anchor='mm', stroke_width=6, stroke_fill=INK)
    return to_sprite(im)


def label_sprite(num, text):
    f = font(84)
    tw = int(f.getlength(text))
    wd, ht = tw + 210, 150
    im = Image.new('RGBA', (wd + 20, ht + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([10, 22, wd + 10, ht + 22], radius=70, fill=(0, 0, 0, 110))
    d.rounded_rectangle([10, 10, wd + 10, ht + 10], radius=70, fill=(28, 124, 66), outline=WHITE, width=7)
    d.ellipse([28, 28, 142, 142], fill=(238, 198, 100), outline=(255, 240, 190), width=4)
    d.text((85, 87), str(num), font=font(76), fill=(56, 32, 8), anchor='mm')
    d.text((165, 85), text, font=f, fill=WHITE, anchor='lm')
    return to_sprite(im)


_cap_cache = {}


def caption_sprite(words, cur, size=70, maxw=930):
    key = (tuple(words), cur)
    if key in _cap_cache:
        return _cap_cache[key]
    f, stroke = font(size), 9
    sp = f.getlength(' ')
    lines, lw = [[]], 0
    for i, wd in enumerate(words):
        wl = f.getlength(wd)
        if lines[-1] and lw + sp + wl > maxw:
            lines.append([])
            lw = 0
        lw += (sp if lines[-1] else 0) + wl
        lines[-1].append((i, wd, wl))
    lh = int(size * 1.2)
    im = Image.new('RGBA', (maxw + 60, lh * len(lines) + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for li, line in enumerate(lines):
        tot = sum(x[2] for x in line) + sp * (len(line) - 1)
        x = (im.width - tot) / 2
        for i, wd, wl in line:
            d.text((x, 20 + li * lh), wd, font=f, fill=YELLOW if i == cur else WHITE,
                   stroke_width=stroke, stroke_fill=INK)
            x += wl + sp
    _cap_cache[key] = to_sprite(im)
    return _cap_cache[key]


# ---------------------------------------------------------------- efectos de luz
def add_rays(frame, sx, sy, radius, ang, alpha):
    if alpha <= .01:
        return
    buf = np.zeros((H, W), np.uint8)
    n = 14
    for i in range(n):
        a0 = ang + i * 2 * math.pi / n
        a1 = a0 + math.pi / n * .55
        pts = np.array([[sx, sy], [sx + radius * math.cos(a0), sy + radius * math.sin(a0)],
                        [sx + radius * math.cos(a1), sy + radius * math.sin(a1)]], np.int32)
        cv2.fillPoly(buf, [pts], 255, cv2.LINE_AA)
    yy, xx = np.ogrid[0:H, 0:W]
    fall = np.clip(1 - np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2) / radius, 0, 1).astype(np.float32)
    m = cv2.GaussianBlur(buf, (0, 0), 4).astype(np.float32) / 255 * fall * alpha
    frame += m[..., None] * np.array([1., .9, .62], np.float32) * .5


def add_sparkles(frame, cam, parts, age):
    for (wx, wy, vx, vy, life, size, col) in parts:
        if age > life:
            continue
        p = age / life
        x, y = wx + vx * age, wy + vy * age + 120 * age * age
        sx, sy = to_screen(cam, x, y)
        r = size * cam[2] / 2 * (1 - p) * (0.6 + 0.4 * math.sin(age * 30 + size))
        if r < 1:
            continue
        pts = []
        for j in range(8):
            rr = r if j % 2 == 0 else r * .28
            a = j * math.pi / 4
            pts.append([sx + rr * math.cos(a), sy + rr * math.sin(a)])
        ix0, iy0 = int(sx - r - 2), int(sy - r - 2)
        ix1, iy1 = int(sx + r + 3), int(sy + r + 3)
        if ix1 <= 0 or iy1 <= 0 or ix0 >= W or iy0 >= H:
            continue
        ix0, iy0, ix1, iy1 = max(0, ix0), max(0, iy0), min(W, ix1), min(H, iy1)
        m = np.zeros((iy1 - iy0, ix1 - ix0), np.uint8)
        cv2.fillPoly(m, [(np.array(pts) - [ix0, iy0]).astype(np.int32)], 255, cv2.LINE_AA)
        frame[iy0:iy1, ix0:ix1] += (m.astype(np.float32) / 255 * (1 - p * .5))[..., None] * np.array(col, np.float32)


# ---------------------------------------------------------------- sonido
rng = np.random.default_rng(11)


def snd_tick(freq=1900):
    t = np.arange(int(.08 * SR)) / SR
    return (np.sin(2 * np.pi * freq * t) * np.exp(-t / .014) + .5 * np.sin(2 * np.pi * freq * 1.5 * t) * np.exp(-t / .008)) * .55


def onepole(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def snd_whoosh(dur=.75):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    a = .02 + .3 * np.sin(np.pi * t) ** 2
    y = onepole(rng.standard_normal(n), a)
    y *= np.sin(np.pi * t) ** 2
    return y / np.abs(y).max() * .55


def snd_roll(dur):
    out = np.zeros(int(dur * SR) + SR // 10)
    step = 1 / 19
    k = 0
    while k * step < dur:
        i = int(k * step * SR)
        n = int(.05 * SR)
        tt = np.arange(n) / SR
        nz = rng.standard_normal(n)
        nz = nz - np.convolve(nz, np.ones(6) / 6, 'same')
        amp = .12 + .45 * (k * step / dur) ** 1.5
        out[i:i + n] += (nz * np.exp(-tt / .016) + .6 * np.sin(2 * np.pi * 95 * tt) * np.exp(-tt / .03)) * amp
        k += 1
    return out


def snd_chime():
    out = np.zeros(int(1.6 * SR))
    for j, f in enumerate([1318.5, 1661.2, 1975.5, 2637.0]):
        i = int(j * .065 * SR)
        t = np.arange(len(out) - i) / SR
        out[i:] += (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .12)) * np.exp(-t / .45) * .16
    t = np.arange(int(.25 * SR)) / SR
    out[:len(t)] += np.sin(2 * np.pi * (120 - 60 * t / .25) * t) * np.exp(-t / .07) * .5  # golpe grave
    return out


def snd_boom():
    t = np.arange(int(.6 * SR)) / SR
    return np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t / .18) * .7


def music(total):
    bpm = 112
    beat = 60 / bpm
    out = np.zeros(int(total * SR) + SR)
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    pat = [0, 1, 2, 1, 0, 2, 1, 2]

    def hz(m):
        return 440 * 2 ** ((m - 69) / 12)

    def pluck(f, dur, tau, amp):
        t = np.arange(int(dur * SR)) / SR
        s = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)
        return s * np.exp(-t / tau) * np.minimum(1, t / .004) * amp

    bar = 0
    while bar * 4 * beat < total:
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        for e, idx in enumerate(pat):
            i = int((t0 + e * beat / 2) * SR)
            s = pluck(hz(ch[idx] + 12), .5, .16, .22)
            out[i:i + len(s)] += s[:len(out) - i]
        for b in (0, 2):
            i = int((t0 + b * beat) * SR)
            s = pluck(hz(ch[0] - 24), .6, .28, .5)
            out[i:i + len(s)] += s[:len(out) - i]
        for e in range(8):
            if e % 2:
                i = int((t0 + e * beat / 2) * SR)
                n = int(.03 * SR)
                nz = rng.standard_normal(n)
                nz = (nz - np.convolve(nz, np.ones(4) / 4, 'same')) * np.exp(-np.arange(n) / SR / .008) * .08
                out[i:i + n] += nz[:len(out) - i]
        bar += 1
    return out


# ---------------------------------------------------------------- armado
def srt_time(t):
    ms = int(round(t * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def main():
    cfg_path = sys.argv[1]
    stills = None
    if '--stills' in sys.argv:
        stills = [float(x) for x in sys.argv[sys.argv.index('--stills') + 1].split(',')]
    cfg = json.load(open(cfg_path))
    out = cfg['out']
    cache = os.path.join(HERE, 'out', out)
    os.makedirs(cache, exist_ok=True)
    dest = os.path.join(ROOT, 'entregas')

    # --- voces y línea de tiempo
    hook = Line(cfg['hook'], cfg, cache, 'hook', captions=False)
    ask = Line(cfg['ask'], cfg, cache, 'ask')
    hook.t0 = .35
    ask.t0 = hook.t0 + hook.speech + .15
    count_t0 = ask.t0 + ask.speech + .1
    t = count_t0 + 3.0
    title_out = t
    keys = [(0., (540., 960., 1.22)), (1.3, WIDE), (t, WIDE)]
    lines = [hook, ask]
    segs = []
    for i, p in enumerate(cfg['plants']):
        cx = CASE_X[i]
        intro = Line(p['intro'], cfg, cache, f'p{i}_intro')
        rev = Line(p['reveal'], cfg, cache, f'p{i}_reveal')
        fact = Line(p['fact'], cfg, cache, f'p{i}_fact')
        move1 = t + .85
        keys.append((move1, (float(cx), float(FOCUS_Y), FOCUS_Z)))
        intro.t0 = t + .5
        pull0 = max(intro.t0 + intro.speech + .3, move1 + .3)
        reveal = pull0 + .38
        rev.t0 = reveal + .12
        fact.t0 = rev.t0 + rev.speech + .2
        end = fact.t0 + fact.speech + .45
        keys.append((end, (float(cx), float(FOCUS_Y), FOCUS_Z * 1.04)))
        rr = random.Random(i + 5)
        parts = []
        for _ in range(46):
            a = rr.uniform(0, 2 * math.pi)
            sp = rr.uniform(120, 460)
            parts.append((cx + rr.uniform(-30, 30), POT_Y - 190 + rr.uniform(-30, 30), sp * math.cos(a),
                           sp * math.sin(a) - 80, rr.uniform(.6, 1.3), rr.uniform(10, 26),
                           rr.choice([(1, .9, .55), (1, 1, 1), (1, .8, .4)])))
        segs.append(dict(cx=cx, dirx=-1 if i == 0 else 1, intro=intro, pull0=pull0, reveal=reveal,
                         end=end, leave=end, parts=parts, sprite=build_plant(p['sprite']),
                         label=label_sprite(i + 1, p['label'])))
        lines += [intro, rev, fact]
        print(f'planta {i+1}: zoom {t:.1f}s, paño {pull0:.1f}s, revela {reveal:.1f}s, fin {end:.1f}s')
        t = end
    outro = Line(cfg['outro'], cfg, cache, 'outro', captions=False)
    keys.append((t + .9, WIDE))
    outro.t0 = t + .55
    total = outro.t0 + outro.speech + 1.5
    keys.append((total, (540., 960., 1.035)))
    lines.append(outro)
    outro_t = outro.t0
    print(f'duración {total:.1f}s')

    def cam_at(tt):
        for (ta, ca), (tb, cb) in zip(keys, keys[1:]):
            if tt <= tb:
                p = io3((tt - ta) / max(1e-6, tb - ta))
                return (ca[0] + (cb[0] - ca[0]) * p, ca[1] + (cb[1] - ca[1]) * p,
                        math.exp(math.log(ca[2]) + (math.log(cb[2]) - math.log(ca[2])) * p))
        return keys[-1][1]

    # --- subtítulos
    caps = []
    for ln in lines:
        if ln.captions:
            caps += make_chunks(ln.tokens())
    cap_iv = []
    for j, ch in enumerate(caps):
        a = ch[0][0] - .05
        b = ch[-1][1] + .35
        if j + 1 < len(caps):
            b = min(b, caps[j + 1][0][0] - .05)
        cap_iv.append((a, b, ch))

    # --- sprites
    print('armando escenario…')
    bg_m, gl_m = build_static()
    rapido = text_sprite([(cfg['title_top'], 150, YELLOW, 14)])
    sub = text_sprite([(s, 78, WHITE if j == 0 else (150, 240, 120), 10) for j, s in enumerate(cfg['title_lines'])])
    o_top = text_sprite([(cfg['outro_top'], 116, YELLOW, 13)])
    o_sub = text_sprite([(s, 84, WHITE, 10) for s in cfg['outro_lines']])
    counts = [count_sprite(n) for n in (3, 2, 1)]

    def render(tt):
        cam = cam_at(tt)
        fr = warp(bg_m, cam)[..., :3].astype(np.float32) / 255
        for s in segs:
            if tt >= s['reveal'] and tt < s['leave'] + .6:
                ra = smooth((tt - s['reveal']) / .25) * (1 - .55 * smooth((tt - s['reveal'] - .6) / 1.)) \
                     * (1 - smooth((tt - s['leave']) / .5))
                sx, sy = to_screen(cam, s['cx'], POT_Y - 180)
                add_rays(fr, sx, sy, 330 * cam[2], tt * .35, ra)
        for s in segs:
            if tt >= s['pull0']:
                pop = .9 + .1 * out_back((tt - s['pull0']) / .6)
                pop += .05 * math.exp(-(max(0, tt - s['reveal'])) * 5) * math.sin(max(0, tt - s['reveal']) * 16)
                rot = .025 * math.sin(tt * 2.1 + s['cx'])
                over(fr, warp(s['sprite'], cam, aw=(s['cx'], POT_Y), a1=(SPR_AX, SPR_AY), s=pop, rot=rot))
        over(fr, warp(gl_m, cam))
        for s in segs:
            pp = clamp((tt - s['pull0']) / .85) if tt >= s['pull0'] else 0
            if pp < 1:
                sh = smooth((tt - s['intro'].t0) / max(.1, s['pull0'] - s['intro'].t0)) if tt < s['pull0'] else 0
                draw_cloth(fr, cam, s['cx'], s['dirx'], tt, pp, sh if tt >= s['intro'].t0 else 0)
        for s in segs:
            if tt >= s['reveal']:
                add_sparkles(fr, cam, s['parts'], tt - s['reveal'])
        for i, s in enumerate(segs):
            if tt >= s['reveal'] + .1:
                sc = out_back((tt - s['reveal'] - .1) / .35) * (.55 + .45 * clamp(cam[2] - 1))
                sx, sy = to_screen(cam, s['cx'], LABEL_Y)
                blit(fr, s['label'], sx, sy, sc)
        # títulos
        fo = 1 - smooth((tt - title_out) / .35)
        if fo > 0:
            blit(fr, rapido, W / 2, 250, out_back((tt - .1) / .35) * (1 + .03 * math.sin(tt * 8)), fo)
            al = smooth((tt - .45) / .25) * fo
            blit(fr, sub, W / 2, 440 + 30 * (1 - al), 1, al)
        for n in range(3):
            c0 = count_t0 + n
            if c0 <= tt < c0 + 1:
                blit(fr, counts[n], W / 2, 640, .48 + .32 * out_back((tt - c0) / .3), 1 - smooth((tt - c0 - .82) / .18))
        if tt >= outro_t:
            blit(fr, o_top, W / 2, 300, out_back((tt - outro_t) / .35) * (1 + .025 * math.sin(tt * 7)))
            al = smooth((tt - outro_t - .3) / .25)
            blit(fr, o_sub, W / 2, 450 + 30 * (1 - al), 1, al)
        for a, b, ch in cap_iv:
            if a <= tt < b:
                cur = max([j for j, w in enumerate(ch) if w[0] <= tt] or [0])
                blit(fr, caption_sprite([w[2] for w in ch], cur), W / 2, 1745, .92 + .08 * smooth((tt - a) / .1))
                break
        for s in segs:
            if s['reveal'] <= tt < s['reveal'] + .14:
                fr += (1 - fr) * .3 * (1 - (tt - s['reveal']) / .14)
        fr *= smooth(tt / .3)
        return np.clip(fr * 255 + .5, 0, 255).astype(np.uint8)

    if stills is not None:
        sd = os.path.join(cache, 'stills')
        os.makedirs(sd, exist_ok=True)
        for tt in stills:
            cv2.imwrite(os.path.join(sd, f'{tt:05.2f}.png'), cv2.cvtColor(render(tt), cv2.COLOR_RGB2BGR))
        print('stills en', sd)
        return

    # --- audio
    n = int(total * SR) + SR
    voice = np.zeros(n)
    sfx = np.zeros(n)

    def put(buf, sig, t0, g=1.0):
        i = int(t0 * SR)
        m = min(len(sig), n - i)
        buf[i:i + m] += sig[:m] * g

    for ln in lines:
        put(voice, ln.audio, ln.t0)
    put(sfx, snd_boom(), .05, .8)
    for k in range(3):
        put(sfx, snd_tick(1900 if k < 2 else 2500), count_t0 + k)
    for s in segs:
        put(sfx, snd_roll(s['pull0'] - s['intro'].t0), s['intro'].t0, .7)
        put(sfx, snd_whoosh(), s['pull0'] - .05)
        put(sfx, snd_chime(), s['reveal'])
    mus = music(total)[:n]
    blk = SR // 100
    env = np.abs(voice[:len(voice) // blk * blk]).reshape(-1, blk).max(1)
    env = np.convolve(env, np.ones(25) / 25, 'same')
    duck = 1 - .5 * np.clip(env / .05, 0, 1)
    tt_b = np.arange(len(duck)) / 100
    for s in segs:
        a, b = s['intro'].t0, s['reveal']
        duck *= 1 - .85 * np.clip(np.minimum((tt_b - a) / .2, (b - tt_b) / .05), 0, 1)
    duck = np.interp(np.arange(n) / SR, tt_b, duck)
    mix = voice + sfx * .8 + mus * .5 * duck
    raw = os.path.join(cache, 'mix.wav')
    with wave.open(raw, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix / max(1, np.abs(mix).max() * 1.05), -1, 1) * 32767).astype(np.int16).tobytes())

    # --- video
    os.makedirs(dest, exist_ok=True)
    mp4 = os.path.join(dest, out + '.mp4')
    nframes = int(round(total * FPS))
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                           '-r', str(FPS), '-i', '-', '-i', raw,
                           '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4],
                          stdin=subprocess.PIPE)
    for f in range(nframes):
        ff.stdin.write(render(f / FPS).tobytes())
        if f % 60 == 0:
            print(f'frame {f}/{nframes}', flush=True)
    ff.stdin.close()
    ff.wait()

    # --- srt y guion
    with open(os.path.join(dest, out + '.srt'), 'w') as fh:
        for j, (a, b, ch) in enumerate(cap_iv):
            fh.write(f'{j + 1}\n{srt_time(max(0, a))} --> {srt_time(b)}\n{" ".join(w[2] for w in ch)}\n\n')
    with open(os.path.join(dest, out + '.txt'), 'w') as fh:
        fh.write(f'{out}  ({total:.0f} s, voz {cfg["voice"]})\n\n')
        for ln in lines:
            fh.write(f'[{ln.t0:5.1f}s] {ln.text}\n')
    print('listo:', mp4)


if __name__ == '__main__':
    main()
