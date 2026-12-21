"""Texturas 2D para los escenarios (PIL) -> tex/*.png"""
import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex'); os.makedirs(T, exist_ok=True)
FB = os.path.join(HERE, '..', 'src', 'fonts', 'Poppins-Black.ttf'); FE = os.path.join(HERE, '..', 'src', 'fonts', 'Poppins-ExtraBold.ttf')
F = lambda s, b=True: ImageFont.truetype(FB if b else FE, s)
R = random.Random(7)

def textwall(name, words, bg, cols, W=2048, H=1024, size=64, glow=False):
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    y, row = 20, 0
    while y < H:
        x = -R.randint(0, 200) if row % 2 else -60
        while x < W:
            w = words[R.randrange(len(words))]; c = cols[R.randrange(len(cols))]; f = F(size if R.random() < .7 else int(size * .6))
            d.text((x, y), w, font=f, fill=c); x += d.textlength(w, font=f) + 60
        y += int(size * 1.6); row += 1
    if glow:
        g = im.filter(ImageFilter.GaussianBlur(10)); im = Image.blend(im, g, 0.0); im = Image.composite(im, g, im.convert('L').point(lambda v: 255 if v > 90 else 0))
    im.save(os.path.join(T, name + '.png'))

textwall('wall_promes', ['QUINCY PROMES', 'AJAX', 'AMSTERDAM', 'SPARTAK', 'ORANJE', '11', 'EREDIVISIE'], (70, 8, 10), [(255, 255, 255), (255, 210, 31), (240, 240, 240)], size=58)
textwall('wall_dark', ['FANTASMA', 'SKY ECC', '????', 'CIFRADO', 'ENCRYPTED', '#'], (8, 10, 16), [(60, 255, 140), (40, 200, 110), (130, 140, 150)], size=60)
textwall('ads', ['AMSTERDAM', 'AJAX', 'EREDIVISIE', 'ORANJE', 'FOOTBALL', 'SPARTAK', 'MOSCÚ'], (10, 12, 30), [(255, 255, 255), (255, 120, 20), (255, 210, 31)], W=2048, H=128, size=80)

# público: puntos de colores sobre gradas oscuras
im = Image.new('RGB', (1024, 512), (20, 18, 22)); d = ImageDraw.Draw(im)
pal = [(200, 30, 35), (240, 240, 240), (240, 120, 20), (30, 30, 35), (220, 190, 160), (120, 80, 60), (60, 40, 30), (255, 210, 31)]
for yy in range(0, 512, 9):
    for xx in range(0, 1024, 7):
        c = pal[R.randrange(len(pal))] if R.random() < .85 else (15, 15, 18)
        d.ellipse((xx + R.randint(-1, 1), yy + R.randint(-1, 1), xx + 5, yy + 6), fill=c)
im.save(os.path.join(T, 'crowd.png'))

# fachada de Ámsterdam
def facade(name, base):
    im = Image.new('RGB', (512, 1024), base); d = ImageDraw.Draw(im)
    for yy in range(0, 1024, 14):
        off = 0 if (yy // 14) % 2 else 14
        for xx in range(-14, 512, 28): d.rectangle((xx + off, yy, xx + off + 26, yy + 12), fill=tuple(max(0, min(255, c + R.randint(-18, 12))) for c in base))
    for r in range(4):
        for c in range(3):
            x0, y0 = 50 + c * 150, 130 + r * 220
            d.rectangle((x0 - 8, y0 - 8, x0 + 108, y0 + 168), fill=(240, 236, 225))
            lit = R.random() < .5
            d.rectangle((x0, y0, x0 + 100, y0 + 160), fill=(255, 205, 120) if lit else (40, 55, 70))
            d.line((x0 + 50, y0, x0 + 50, y0 + 160), fill=(240, 236, 225), width=6); d.line((x0, y0 + 70, x0 + 100, y0 + 70), fill=(240, 236, 225), width=6)
    d.rectangle((180, 880, 330, 1024), fill=(30, 40, 35))
    im.save(os.path.join(T, name + '.png'))
for i, b in enumerate([(120, 50, 35), (90, 40, 30), (140, 70, 45), (70, 35, 28)]): facade(f'facade{i}', b)

# césped con franjas
im = Image.new('RGB', (1024, 1024)); d = ImageDraw.Draw(im)
for i in range(16): d.rectangle((0, i * 64, 1024, i * 64 + 64), fill=(48, 120, 40) if i % 2 else (58, 138, 48))
im = im.filter(ImageFilter.GaussianBlur(1)); px = im.load()
for _ in range(60000):
    x, y = R.randrange(1024), R.randrange(1024); r, g, b = px[x, y]; k = R.randint(-14, 14); px[x, y] = (r + k, g + k, b + k)
im.save(os.path.join(T, 'grass.png'))

# pantallas de móvil
def phone_star():
    im = Image.new('RGB', (360, 760), (250, 250, 252)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 360, 70), fill=(255, 255, 255)); d.text((20, 18), 'promes', font=F(30), fill=(20, 20, 20))
    g = Image.new('RGB', (360, 360)); gd = ImageDraw.Draw(g)
    for y in range(360): gd.line((0, y, 360, y), fill=(int(200 - y * .3), int(30 + y * .05), int(40 + y * .2)))
    gd.ellipse((110, 60, 250, 200), fill=(70, 40, 30)); gd.rectangle((80, 200, 280, 360), fill=(245, 245, 245)); gd.rectangle((160, 200, 200, 360), fill=(200, 20, 30))
    im.paste(g, (0, 80)); d.text((20, 455), '1,2 M me gusta · 18 K', font=F(28, False), fill=(20, 20, 20))
    d.text((20, 500), 'promes  ¡Otra victoria!', font=F(26, False), fill=(20, 20, 20))
    for i in range(3): d.rounded_rectangle((20, 560 + i * 60, 340, 600 + i * 60), 10, fill=(235, 235, 240))
    d.text((120, 690), '2,1 M seguidores', font=F(24), fill=(200, 140, 0))
    im.save(os.path.join(T, 'phone_star.png'))
def phone_ghost():
    im = Image.new('RGB', (360, 760), (10, 14, 12)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 360, 80), fill=(20, 30, 24)); d.text((20, 20), 'FANTASMA', font=F(30), fill=(70, 255, 140))
    msgs = [('#4kX9…', 0), ('carga lista', 1), ('sal x 32', 0), ('1350', 1), ('Amberes', 0), ('...', 1), ('OK', 0)]
    y = 110
    for t, side in msgs:
        w = d.textlength(t, font=F(26, False)) + 30; x = 330 - w if side else 30
        d.rounded_rectangle((x, y, x + w, y + 56), 14, fill=(30, 90, 55) if side else (40, 46, 44)); d.text((x + 15, y + 10), t, font=F(26, False), fill=(220, 255, 230)); y += 80
    im.save(os.path.join(T, 'phone_ghost.png'))
phone_star(); phone_ghost()

# monitor de la policía (chats descifrados)
def monitor(name, title, lines, col):
    im = Image.new('RGB', (800, 480), (6, 10, 14)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 800, 50), fill=(20, 40, 60)); d.text((16, 8), title, font=F(30), fill=(255, 255, 255))
    for i, l in enumerate(lines): d.text((20, 70 + i * 44), l, font=F(28, False), fill=col if i % 3 else (255, 210, 31))
    im.save(os.path.join(T, name + '.png'))
monitor('mon_chats', 'SKY ECC · DESCIFRADO', ['> FANTASMA: carga en Amberes', '> ???: cuántos?', '> FANTASMA: 1350', '> ???: sal ok', '> FANTASMA: ...', '> [2020-01-…]', '> descifrando…', '> 100%'], (90, 255, 150))
monitor('mon_map', 'PUERTO DE AMBERES', ['contenedor MSKU-48…', 'origen: Brasil', 'carga: sal', 'peso: 1.350 kg', '', 'ESTADO: INTERVENIDO'], (120, 200, 255))
monitor('mon_noise', 'CIFRADO', ['x9#@!kq..', '##$%&/(=)', 'Lk8**^^__', '01011011..', 'a#f!!9@@', '????????'], (80, 140, 120))

# skyline Dubái (ventanas)
im = Image.new('RGB', (256, 1024), (14, 18, 34)); d = ImageDraw.Draw(im)
for y in range(8, 1024, 16):
    for x in range(8, 256, 14):
        if R.random() < .55: d.rectangle((x, y, x + 8, y + 9), fill=R.choice([(255, 210, 140), (255, 235, 200), (180, 210, 255)]))
im.save(os.path.join(T, 'windows.png'))

# contenedor (costillas)
for nm, c in [('cont_red', (150, 35, 25)), ('cont_blue', (25, 60, 120)), ('cont_green', (30, 95, 60)), ('cont_orange', (190, 90, 20))]:
    im = Image.new('RGB', (512, 256), c); d = ImageDraw.Draw(im)
    for x in range(0, 512, 16): d.rectangle((x, 0, x + 6, 256), fill=tuple(int(v * .7) for v in c))
    d.rectangle((0, 0, 512, 10), fill=tuple(int(v * .5) for v in c)); d.rectangle((0, 246, 512, 256), fill=tuple(int(v * .5) for v in c))
    im.save(os.path.join(T, nm + '.png'))

# madera de tribunal
im = Image.new('RGB', (512, 512), (90, 52, 28)); d = ImageDraw.Draw(im)
for y in range(0, 512, 2): d.line((0, y, 512, y + R.randint(-2, 2)), fill=(90 + R.randint(-15, 10), 52 + R.randint(-10, 8), 28 + R.randint(-6, 6)))
for x in range(0, 512, 128): d.rectangle((x, 0, x + 4, 512), fill=(50, 28, 14))
im.save(os.path.join(T, 'wood.png'))

# saco de sal
im = Image.new('RGB', (256, 256), (225, 220, 205)); d = ImageDraw.Draw(im)
for y in range(0, 256, 4): d.line((0, y, 256, y), fill=(210, 205, 190))
d.text((40, 100), 'SALT', font=F(54), fill=(40, 70, 150)); im.save(os.path.join(T, 'salt.png'))
# pared de hormigón
im = Image.new('RGB', (512, 512), (110, 108, 104)); px = im.load()
for _ in range(90000):
    x, y = R.randrange(512), R.randrange(512); k = R.randint(-20, 20); r, g, b = px[x, y]; px[x, y] = (r + k, g + k, b + k)
im = im.filter(ImageFilter.GaussianBlur(1.2)); im.save(os.path.join(T, 'concrete.png'))
print('ok')
