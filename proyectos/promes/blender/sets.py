"""Escenarios. Coordenadas Blender: x derecha, y hacia el fondo, z arriba. Los personajes miran a -y."""
import bpy, math, random
from kit import *

R = random.Random(3)

def stadium(variant='night'):
    snow = variant == 'snow'
    g = mat('grass', (1, 1, 1) if not snow else (1.2, 1.25, 1.3), 0.85, image='grass.png', scale=(6, 6, 6))
    plane((140, 100), (0, 20, 0), g, name='pitch')
    if snow:
        sn = mat('snow', (0.85, 0.88, 0.95), 0.7)
        for i in range(40):
            sph(R.uniform(0.3, 1.2), (R.uniform(-30, 30), R.uniform(14, 40), -0.25), sn)
    # líneas del campo
    lm = mat('lines', (0.95, 0.95, 0.95), 0.6)
    plane((0.12, 60), (0, 20, 0.005), lm, rot=(0, 0, 90)); plane((40, 0.12), (0, 12, 0.005), lm)
    # carteles LED
    ads = emit_mat('ads', 'ads.png', strength=2.2, scale=(3, 1, 1))
    wall((48, 1.1), (0, 16, 0.55), ads, '-y'); wall((30, 1.1), (-16, 6, 0.55), ads, '+x'); wall((30, 1.1), (16, 6, 0.55), ads, '-x')
    wall((48, 1.1), (0, -14, 0.55), ads, '+y')
    # gradas con público
    cr = mat('crowd', (1, 1, 1) if not snow else (0.9, 0.95, 1.0), 0.9, image='crowd.png', scale=(4, 2, 1))
    for (loc, rot, w) in [((0, 30, 9), (62, 0, 0), 70), ((-30, 8, 9), (62, 0, -90), 60), ((30, 8, 9), (62, 0, 90), 60), ((0, -26, 9), (62, 0, 180), 70)]:
        plane((w, 22), loc, cr, rot)
    roof = mat('roof', (0.05, 0.05, 0.06), 0.7)
    for (loc, sz) in [((0, 36, 21), (80, 12, 0.6)), ((-36, 8, 21), (12, 70, 0.6)), ((36, 8, 21), (12, 70, 0.6)), ((0, -32, 21), (80, 12, 0.6))]:
        box(sz, loc, roof)
    # focos
    fm = emit_mat('flood', color=(1, 0.97, 0.9), strength=25)
    for x, y in [(-28, 32), (28, 32), (-28, -26), (28, -26)]:
        box((5, 0.4, 2.5), (x, y, 24), fm)
    if snow:
        world((0.5, 0.55, 0.65), 0.6, sky=((0.75, 0.78, 0.85), (0.35, 0.42, 0.55)))
        light('SUN', (5, -5, 20), (0, 0, 0), 3.5, (0.95, 0.97, 1.0), 3)
        light('AREA', (-4, -6, 4), (0, 0, 1.2), 400, (0.9, 0.95, 1), 4)
    else:
        world((0.004, 0.006, 0.02), 1.0, sky=((0.03, 0.04, 0.09), (0.002, 0.003, 0.012)))
        light('SUN', (8, 20, 20), (0, 0, 0), 2.2, (0.85, 0.9, 1.0), 2)
        light('SPOT', (-10, -12, 16), (0, 0, 1), 9000, (1, 0.93, 0.8), 0.6, 30)
        light('AREA', (3, -5, 3), (0, 0, 1.3), 500, (1, 0.85, 0.7), 3)
        light('AREA', (-3, 4, 3), (0, 0, 1.4), 600, (0.5, 0.6, 1.0), 2)
    # confeti
    cols = [(1, 0.82, 0.1), (1, 1, 1), (0.9, 0.1, 0.1), (1, 0.45, 0.05)]
    conf = []
    for ci, c in enumerate(cols):
        vs, fs = [], []
        for i in range(90):
            x, y, z = R.uniform(-3, 3), R.uniform(-3, 3), R.uniform(0, 6); a = R.uniform(0, 6.28); s = 0.035
            n = len(vs); vs += [(x + math.cos(a) * s, y + math.sin(a) * s, z), (x - math.sin(a) * s, y + math.cos(a) * s, z + s), (x - math.cos(a) * s, y - math.sin(a) * s, z), (x + math.sin(a) * s, y - math.cos(a) * s, z - s)]
            fs.append((n, n + 1, n + 2, n + 3))
        conf.append(mesh_from(f'conf{ci}', vs, fs, mat(f'conf{ci}', c, 0.4, emit=0.6, ecolor=c)))
    for o in conf: o.hide_render = True
    return dict(conf=conf)

def cell():
    c = mat('concrete', (0.75, 0.75, 0.78), 0.9, image='concrete.png', scale=0.6, box=True)
    box((5, 5, 0.2), (0, 0, -0.1), c); box((0.2, 5, 3.2), (-2.5, 0, 1.6), c); box((0.2, 5, 3.2), (2.5, 0, 1.6), c)
    box((5, 0.2, 3.2), (0, 2.0, 1.6), c); box((5, 5, 0.2), (0, 0, 3.2), c)
    # ventana alta con barrotes
    box((1.0, 0.3, 0.6), (-0.6, 2.0, 2.45), mat('void', (0, 0, 0)))
    wall((1.0, 0.6), (-0.6, 2.2, 2.45), emit_mat('sky_cold', color=(0.6, 0.75, 1.0), strength=6), '-y')
    bar = mat('bars', (0.12, 0.12, 0.13), 0.35, 0.9)
    for i in range(5): cyl(0.018, 0.6, (-1.0 + i * 0.2, 1.88, 2.45), bar)
    # puerta de barrotes (lateral izquierda, en primer plano)
    for i in range(9): cyl(0.025, 3.0, (-2.35, -1.6 + i * 0.22, 1.5), bar)
    box((0.06, 2.0, 0.06), (-2.35, -0.72, 2.2), bar); box((0.06, 2.0, 0.06), (-2.35, -0.72, 0.6), bar)
    # banco/cama
    box((2.0, 0.8, 0.45), (0.4, 1.45, 0.225), mat('bench', (0.35, 0.33, 0.3), 0.8))
    box((1.9, 0.7, 0.08), (0.4, 1.45, 0.49), mat('mattress', (0.25, 0.3, 0.35), 0.9))
    world((0.01, 0.012, 0.02), 1.0)
    light('AREA', (-0.6, 2.6, 2.5), (0.3, 0.8, 0.6), 220, (0.6, 0.72, 1.0), 0.8)
    light('POINT', (1.2, 0.3, 3.0), None, 60, (1.0, 0.7, 0.4), 0.2)
    light('AREA', (1.5, -2.5, 2.0), (0.4, 1.4, 0.9), 70, (0.8, 0.85, 1.0), 2)
    return {}

def street():
    cob = mat('cobble', (0.45, 0.42, 0.4), 0.8, image='concrete.png', scale=2.0, box=True)
    box((40, 30, 0.2), (0, 5, -0.1), cob)
    water = mat('canal', (0.03, 0.08, 0.1), 0.05, 0.0)
    plane((40, 3), (0, 9.5, -0.3), water)
    for i, x in enumerate(range(-14, 16, 4)):
        f = mat(f'fac{i % 4}', image=f'facade{i % 4}.png', rough=0.85)
        h = 9 + (i * 7 % 4)
        box((4, 3, h), (x, 13, h / 2), mat('brickdark', (0.25, 0.12, 0.08), 0.9))
        wall((3.96, h), (x, 11.49, h / 2), f, '-y')
        # gablete
        mesh_from(f'gab{i}', [(x - 2, 11.48, h), (x + 2, 11.48, h), (x, 11.48, h + 1.6)], [(0, 1, 2)], mat('brickdark', (0.25, 0.12, 0.08), 0.9))
    # bolardos y bicis simplificadas
    pm = mat('post', (0.15, 0.05, 0.05), 0.5)
    for x in range(-8, 9, 2): cyl(0.06, 0.8, (x, 8.2, 0.4), pm)
    world(sky=((0.75, 0.82, 0.95), (0.3, 0.5, 0.85)))
    light('SUN', (5, -8, 10), (0, 0, 0), 4.0, (1, 0.9, 0.75), 2)
    light('AREA', (-4, -5, 3), (0, 2, 1), 300, (0.8, 0.9, 1), 4)
    return {}

def training():
    g = mat('grass', (1, 1, 1), 0.85, image='grass.png', scale=(6, 6, 6))
    plane((120, 100), (0, 30, 0), g)
    wm = mat('white', (0.95, 0.95, 0.95), 0.4)
    # portería
    for x in (-3.66, 3.66): cyl(0.06, 2.44, (x, 14, 1.22), wm)
    cyl(0.06, 7.32, (0, 14, 2.44), wm, rot=(0, 90, 0))
    net = mat('net', (0.9, 0.9, 0.9), 0.8, alpha=0.25)
    wall((7.3, 2.4), (0, 15.2, 1.2), net, '-y')
    # conos
    cm = mat('cone', (1, 0.35, 0.02), 0.5)
    for i in range(6): cyl(0.12, 0.3, (-4 + i * 1.6, 4 + (i % 2) * 1.5, 0.15), cm, r2=0.02)
    # valla y árboles
    fence = mat('fence', (0.08, 0.2, 0.1), 0.7)
    wall((80, 3), (0, 26, 1.5), fence, '-y')
    tm = mat('tree', (0.1, 0.3, 0.1), 0.9)
    for i in range(18): sph(R.uniform(2.5, 4), (-40 + i * 5 + R.uniform(-1, 1), 30 + R.uniform(0, 4), R.uniform(3, 5)), tm, seg=12)
    # edificio de la cantera
    box((16, 6, 5), (-14, 22, 2.5), mat('acad', (0.85, 0.85, 0.85), 0.6))
    wall((14, 1.2), (-14, 18.9, 4.0), emit_mat('acadsign', color=(0.8, 0.05, 0.08), strength=1.5), '-y')
    world(sky=((0.8, 0.86, 0.95), (0.35, 0.55, 0.9)))
    light('SUN', (6, -6, 10), (0, 0, 0), 4.0, (1, 0.92, 0.8), 2)
    light('AREA', (-4, -6, 3), (0, 0, 1), 300, (0.8, 0.9, 1), 4)
    return {}

def studio():
    wp = mat('wallp', (1, 1, 1), 0.7, image='wall_promes.png', scale=(1, 1, 1))
    wall((10, 5), (0, 2.5, 2.5), wp, '-y')
    plane((14, 10), (0, 0, 0), mat('studiofloor', (0.06, 0.05, 0.05), 0.25, 0.2))
    world((0.01, 0.005, 0.005), 1.0)
    light('AREA', (2.2, -2.5, 3.0), (0, 0, 1.5), 450, (1, 0.85, 0.65), 1.5)
    light('AREA', (-2.5, 1.5, 2.6), (0, 0, 1.6), 500, (0.4, 0.5, 1.0), 1.0)
    light('AREA', (-2.0, -2.5, 1.6), (0, 0, 1.4), 120, (1, 1, 1), 2.5)
    light('SPOT', (0, -1, 4.5), (0, 2.5, 2.0), 800, (1, 0.6, 0.4), 0.3, 60)
    return {}

def port():
    asphalt = mat('asphalt', (0.2, 0.2, 0.22), 0.8, image='concrete.png', scale=1.0, box=True)
    box((200, 200, 0.2), (0, 20, -0.1), asphalt)
    plane((400, 200), (0, -70, -0.6), mat('sea', (0.01, 0.02, 0.04), 0.08))
    cmats = [mat(n, image=n + '.png', rough=0.6, scale=(0.15, 0.15, 0.4), box=True) for n in ('cont_red', 'cont_blue', 'cont_green', 'cont_orange')]
    for row in range(6):
        for col in range(10):
            hgt = R.randint(1, 4)
            for k in range(hgt):
                if row == 0 and col in (4, 5) and k == 0: continue
                box((6.0, 2.4, 2.55), (-30 + col * 6.3, 17 + row * 3.0, 1.3 + k * 2.6), cmats[(row * 3 + col + k) % 4])
    # contenedor abierto con la carga
    oc = mat('cont_open', (0.55, 0.12, 0.08), 0.6)
    box((6, 0.1, 2.6), (1.5, 9.3, 1.3), oc); box((0.1, 2.5, 2.6), (-1.5, 8.1, 1.3), oc); box((0.1, 2.5, 2.6), (4.5, 8.1, 1.3), oc); box((6, 2.5, 0.1), (1.5, 8.1, 2.6), oc)
    salt = mat('salt', image='salt.png', rough=0.9)
    for i in range(14):
        box((0.6, 0.4, 0.25), (-0.8 + (i % 4) * 0.65 + 2.0, 7.4 + (i // 4) * 0.45, 0.15 + (i % 3) * 0.26), salt, rot=(0, 0, R.uniform(-8, 8)), bevel=0.04)
    brick = mat('brick', (0.08, 0.07, 0.05), 0.5, 0.1)
    bricks = []
    for i in range(10):
        bricks.append(box((0.3, 0.2, 0.08), (0.7 + (i % 5) * 0.32, 6.6 + (i // 5) * 0.24, 0.06), brick, rot=(0, 0, R.uniform(-10, 10)), bevel=0.02))
    # grúas
    cr = mat('crane', (0.75, 0.15, 0.05), 0.6, 0.3)
    for x in (-22, 4, 30):
        for dx in (-3, 3):
            box((0.6, 0.6, 32), (x + dx, 34, 16), cr)
        box((1.2, 60, 1.6), (x, 24, 32), cr); box((7, 1, 1), (x, 34, 30), cr)
    # farolas de sodio
    lm = emit_mat('sodium', color=(1, 0.55, 0.15), strength=30)
    for x, y in [(-12, 4), (12, 3), (20, 5), (-26, 6)]:
        cyl(0.12, 10, (x, y, 5), mat('pole', (0.2, 0.2, 0.2), 0.5, 0.6)); box((1.2, 0.5, 0.2), (x, y - 0.4, 10), lm)
        light('SPOT', (x, y - 0.4, 9.8), (x, y - 3, 0), 9000, (1, 0.55, 0.18), 0.4, 80)
    world((0.004, 0.006, 0.015), 1.0, sky=((0.05, 0.05, 0.09), (0.004, 0.006, 0.02)))
    light('SUN', (-10, -20, 30), (0, 0, 0), 1.3, (0.5, 0.6, 1.0), 2)
    light('AREA', (20, -15, 20), (0, 20, 0), 30000, (1, 0.6, 0.3), 25)
    flash = light('SPOT', (2.9, 7.2, 1.5), (1.6, 7.8, 0.3), 300, (1, 1, 0.95), 0.05, 22, name='flash')
    fill = light('AREA', (5, 3, 2.5), (2, 8, 0.6), 250, (1, 0.7, 0.4), 3)
    return dict(bricks=bricks, flash=flash)

def party():
    g = mat('lawn', (0.6, 0.8, 0.6), 0.85, image='grass.png', scale=(4, 4, 4))
    plane((40, 30), (0, 5, 0), g)
    f = mat('fac2', image='facade2.png', rough=0.85)
    box((14, 3, 8), (0, 8.5, 4), mat('brickdark', (0.25, 0.12, 0.08), 0.9)); wall((14, 8), (0, 6.99, 4), f, '-y')
    # mesa
    box((2.4, 1.0, 0.05), (-2.5, 3.0, 0.75), mat('cloth', (0.9, 0.9, 0.85), 0.8))
    for dx in (-1.1, 1.1):
        for dy in (-0.4, 0.4): cyl(0.03, 0.75, (-2.5 + dx, 3.0 + dy, 0.375), mat('leg', (0.2, 0.15, 0.1), 0.6))
    for i in range(5): cyl(0.04, 0.2, (-3.3 + i * 0.4, 3.0, 0.88), mat('bottle', (0.1, 0.35, 0.12), 0.1, alpha=0.9))
    # guirnalda de luces
    bulb = emit_mat('bulb', color=(1, 0.75, 0.35), strength=18)
    for j in range(3):
        for i in range(24):
            x = -7 + i * 0.6; z = 3.4 - 0.5 * math.sin(i / 23 * math.pi) + 0.15 * j
            sph(0.05, (x, 2.0 + j * 2.2, z), bulb, seg=8)
    world((0.004, 0.005, 0.015), 1.0, sky=((0.03, 0.03, 0.08), (0.003, 0.004, 0.015)))
    light('AREA', (0, 0, 4), (0, 1.5, 1), 400, (1, 0.7, 0.4), 6)
    light('AREA', (3, -3, 2.5), (0, 1.2, 1.3), 260, (1, 0.85, 0.65), 2)
    light('AREA', (-3, 3, 2.5), (0, 1.2, 1.4), 250, (0.5, 0.55, 1.0), 2)
    return {}

def dataroom():
    plane((12, 12), (0, 0, 0), mat('carpet', (0.05, 0.06, 0.08), 0.9))
    wall((10, 4), (0, 2.2, 2), mat('darkwall', (0.03, 0.035, 0.05), 0.8), '-y')
    screens = {}
    names = ['mon_noise', 'mon_map', 'mon_noise', 'mon_chats', 'mon_noise', 'mon_map']
    for i, n in enumerate(names):
        x = -2.4 + (i % 3) * 2.4; z = 1.3 + (i // 3) * 1.5
        box((2.2, 0.08, 1.36), (x, 2.12, z), mat('bezel', (0.02, 0.02, 0.02), 0.4))
        wall((2.1, 1.26), (x, 2.07, z), emit_mat('em_' + n, n + '.png', strength=2.0), '-y')
    hero = wall((2.1, 1.26), (0, 2.06, 2.8), emit_mat('em_hero', 'mon_chats.png', color=(1, 1, 1), strength=3.0), '-y', name='hero')
    hero.hide_render = True
    box((3.0, 1.0, 0.06), (0, 0.4, 0.76), mat('desk', (0.15, 0.15, 0.17), 0.5))
    box((0.6, 0.04, 0.38), (0, 0.75, 1.0), mat('bezel', (0.02, 0.02, 0.02)))
    wall((0.56, 0.34), (0, 0.72, 1.0), emit_mat('em_mon_chats', 'mon_chats.png', strength=2.0), '-y')
    box((0.5, 0.5, 0.45), (0, -0.25, 0.25), mat('chair', (0.05, 0.05, 0.05), 0.6))
    world((0.002, 0.003, 0.006), 1.0)
    light('AREA', (0, 1.0, 2.6), (0, -0.5, 1.0), 120, (0.4, 1.0, 0.65), 3)
    light('AREA', (2.5, -2.5, 2.5), (0, 0.5, 1.2), 160, (0.6, 0.7, 1.0), 2)
    return dict(hero=hero)

def court():
    wd = mat('wood', image='wood.png', rough=0.5, scale=0.5, box=True)
    plane((16, 16), (0, 0, 0), mat('courtfloor', (0.22, 0.12, 0.06), 0.4))
    box((14, 0.3, 6), (0, 5.5, 3), wd); box((0.3, 14, 6), (-6, 0, 3), wd); box((0.3, 14, 6), (6, 0, 3), wd)
    # estrado del juez
    box((4.5, 1.2, 1.6), (0, 3.6, 0.8), wd); box((5, 2.6, 0.5), (0, 4.4, 0.25), wd)
    box((4.7, 1.3, 0.08), (0, 3.6, 1.64), mat('benchtop', (0.12, 0.06, 0.03), 0.3))
    # escudo/balanza
    gold = mat('gold', (1.0, 0.72, 0.2), 0.25, 1.0)
    cyl(0.6, 0.05, (0, 5.33, 4.0), gold, rot=(90, 0, 0), verts=48)
    cyl(0.5, 0.06, (0, 5.3, 4.0), mat('emblem', (0.1, 0.12, 0.3), 0.4), rot=(90, 0, 0), verts=48)
    # mesas de fiscalía y banquillo
    box((2.2, 0.8, 0.8), (3.6, 0.2, 0.4), wd); box((2.2, 0.8, 0.8), (-3.6, 0.2, 0.4), wd)
    box((1.6, 0.08, 1.0), (0, -0.45, 0.5), wd)
    gavel_h = cyl(0.04, 0.16, (0, 0, 0), wd, rot=(0, 90, 0), name='gavel'); cyl(0.012, 0.25, (0, -0.12, 0), wd, rot=(90, 0, 0)).parent = gavel_h
    world((0.02, 0.012, 0.008), 1.0)
    light('AREA', (0, -2, 5), (0, 3, 1.5), 700, (1, 0.85, 0.65), 4)
    light('AREA', (-4, -3, 3), (0, 1, 1.4), 200, (0.7, 0.8, 1.0), 3)
    light('AREA', (-1.2, 1.8, 2.4), (0, -0.95, 1.5), 180, (1, 0.9, 0.8), 1.2)
    light('SPOT', (0, 1.5, 5.5), (0, 3.8, 2.2), 900, (1, 0.9, 0.75), 0.5, 45)
    return dict(gavel=gavel_h)

def dubai():
    road = mat('road', (0.08, 0.08, 0.09), 0.5, image='concrete.png', scale=1.0, box=True)
    box((200, 200, 0.2), (0, 40, -0.1), road)
    lane = mat('lane', (0.9, 0.85, 0.6), 0.6)
    for i in range(12): plane((0.15, 2.0), (-2.2, -6 + i * 4, 0.005), lane)
    win = emit_mat('win', 'windows.png', strength=1.6, scale=(0.6, 1.0, 1))
    body = mat('tower', (0.04, 0.05, 0.08), 0.3, 0.6)
    for i in range(16):
        x = -60 + i * 8 + R.uniform(-2, 2); y = 70 + R.uniform(0, 30); h = R.uniform(25, 80); w = R.uniform(5, 9)
        box((w, w, h), (x, y, h / 2), body)
        wall((w * 0.9, h * 0.95), (x, y - w / 2 - 0.05, h / 2), win, '-y')
    # torre altísima
    for k, (w, h) in enumerate([(10, 90), (7, 140), (4, 190), (1.5, 240)]):
        box((w, w, h), (10, 110, h / 2), body); wall((w * 0.9, h * 0.97), (10, 110 - w / 2 - 0.05, h / 2), win, '-y')
    # coche de policía
    car = bpy.data.objects.new('car', None); bpy.context.scene.collection.objects.link(car)
    cb = mat('carbody', (0.9, 0.9, 0.92), 0.25, 0.3)
    parts = [box((1.9, 4.4, 0.7), (0, 0, 0.6), cb, bevel=0.12), box((1.7, 2.2, 0.55), (0, 0.2, 1.2), mat('glass', (0.02, 0.03, 0.04), 0.05), bevel=0.1),
             box((1.92, 4.0, 0.18), (0, 0, 0.6), mat('stripe', (0.05, 0.45, 0.2), 0.4)),
             box((0.5, 0.25, 0.12), (-0.3, 0.2, 1.55), emit_mat('lbr', color=(1, 0.05, 0.05), strength=40)),
             box((0.5, 0.25, 0.12), (0.3, 0.2, 1.55), emit_mat('lbb', color=(0.1, 0.2, 1), strength=40))]
    for x in (-0.95, 0.95):
        for y in (-1.4, 1.4): parts.append(cyl(0.33, 0.25, (x, y, 0.33), mat('tyre', (0.02, 0.02, 0.02), 0.8), rot=(0, 90, 0)))
    for p in parts: p.parent = car
    red = light('POINT', (-3.8, -3, 1.9), None, 300, (1, 0.05, 0.05), 0.2, name='sirenR')
    blue = light('POINT', (-3.2, -3, 1.9), None, 300, (0.1, 0.2, 1), 0.2, name='sirenB')
    # avión
    plane_o = bpy.data.objects.new('plane', None); bpy.context.scene.collection.objects.link(plane_o)
    pm = mat('planebody', (0.85, 0.85, 0.88), 0.4, 0.3)
    pp = [cyl(1.2, 14, (0, 0, 0), pm, rot=(0, 90, 0)), box((3, 16, 0.25), (0.5, 0, 0), pm), box((1.6, 5, 0.2), (-6.2, 0, 0.3), pm), box((1.6, 0.2, 2.6), (-6.2, 0, 1.4), pm),
          sph(0.25, (0.6, 8, 0), emit_mat('navR', color=(1, 0, 0), strength=60)), sph(0.25, (0.6, -8, 0), emit_mat('navG', color=(0, 1, 0), strength=60))]
    for p in pp: p.parent = plane_o
    plane_o.hide_render = True
    for p in pp: p.hide_render = True
    world((0.01, 0.01, 0.03), 1.0, sky=((0.12, 0.06, 0.1), (0.01, 0.015, 0.05)))
    light('AREA', (3, -4, 5), (0, 0, 1), 500, (1, 0.8, 0.6), 4)
    light('AREA', (-4, 2, 3), (0, 0, 1.4), 300, (0.4, 0.5, 1.0), 3)
    light('SPOT', (4, -2, 8), (0, 0, 0), 4000, (1, 0.75, 0.45), 1, 50)
    return dict(car=car, red=red, blue=blue, plane=plane_o, plane_parts=pp)

SETS = dict(stadium=stadium, cell=cell, street=street, training=training, studio=studio, port=port, party=party, dataroom=dataroom, court=court, dubai=dubai)
