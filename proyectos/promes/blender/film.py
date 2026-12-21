"""Película completa en Blender, plano a plano.
uso: blender -b --python film.py -- <shot|a-b|all> <out_dir> [stills] [samples]
Cada plano se construye en una escena nueva y se renderiza con Cycles a 576x1024."""
import bpy, sys, os, json, math, time, unicodedata, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
argv = sys.argv[sys.argv.index('--') + 1:]
SEL, OUT = argv[0], argv[1]; STILLS = 'stills' in argv[2:]
SAMPLES = int(next((a for a in argv[2:] if a.isdigit()), '10'))
import addon_utils; addon_utils.enable('bl_ext.user_default.mpfb')
from kit import *
import kit
from sets import SETS
import cast
from cast import build
from look import setup_outline_compositor

FPS = 30
EV = json.load(open(os.path.join(HERE, 'events.json')))
TM = json.load(open(os.path.join(HERE, '..', 'timing.json')))
def norm(s): return re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def W(bid, txt, n=0):
    b = next(x for x in TM['beats'] if x['id'] == bid); k = 0
    for x in b['w']:
        if norm(x[2]) == norm(txt):
            if k == n: return x[0]
            k += 1
    raise KeyError(bid + txt)
KICKS = EV['kicks']

# ---------------------------------------------------------------- planos
def cam(p0, l0, p1, l1, fov0=40, fov1=None, roll=0.0):
    return lambda u, c: (lv(p0, p1, sstep(u)), lv(l0, l1, sstep(u)), lerp(fov0, fov1 if fov1 is not None else fov0 * 0.94, sstep(u)), roll)

def promes(kind, kit_='ajax'): return Actor(build('promes', kind, kit_))

class S:  # contenedor de estado por plano
    pass

def place_phone(ph, hand, camera_pos, up=0.03):
    ph.location = hand + Vector((0, -0.03, up))
    d = (Vector(camera_pos) - ph.location).normalized()
    ph.rotation_euler = (Vector((0, -1, 0))).rotation_difference(d).to_euler()

SHOTS = []
def shot(env, cam_fn, setup, frame, env_kw=None, dof=None):
    SHOTS.append(dict(env=env, cam=cam_fn, setup=setup, frame=frame, env_kw=env_kw or {}, dof=dof))

# 0 · estadio de noche: Promes avanza con la selección
def s0(c): c.p = promes('kit', 'oranje')
def f0(c, t, u, gt):
    y = lerp(6, -1.2, ease(u * 1.1)); c.p.at(0, y)
    bob = c.p.run(t, 0.55, 0.6); arms = {'upperarm01.L': (0, 0, 125), 'upperarm01.R': (0, 0, -125), 'lowerarm01.L': (0, 0, -15), 'lowerarm01.R': (0, 0, 15), 'neck01': (-10, 0, 0)}
    from look import pose as P_; P_(c.p.rig, arms)
shot('stadium', cam((0.6, -5.2, 0.55), (0, 0, 1.0), (0.3, -4.0, 0.7), (0, 0, 1.15), 42, 36, -0.04), s0, f0, {'variant': 'night'})

# 1 · celda
def s1(c): c.p = promes('prison'); c.p.at(0.4, 1.4, 0, z=-0.36)
def f1(c, t, u, gt): c.p.pose('sit_sad', t)
shot('cell', cam((2.0, -1.6, 1.4), (0.35, 1.3, 0.8), (1.6, -1.0, 1.3), (0.35, 1.3, 0.8), 42, 36), s1, f1)

# 2 · Ámsterdam: el niño hace toques
def s2(c): c.k = Actor(build('kid', 'kit', 'youth', who='promesKid')); c.k.at(-0.5, -2.2, 20); c.b = ball()
def f2(c, t, u, gt):
    ph = (t * 3.5) % math.pi; kk = abs(math.sin(t * 3.5))
    leg = {'upperleg01.R': (-35 * (1 - kk), 0, 0), 'lowerleg01.R': (25 * (1 - kk), 0, 0), 'neck01': (22, 0, 0), 'head': (10, 0, 0)}
    d = dict(kit.P['stand']); d.update(leg); d.update({'upperarm01.L': (0, 0, -30), 'upperarm01.R': (0, 0, 30)})
    c.k.pose(d, t, breathe=0.3)
    c.b.location = (-0.5 - 0.12 + 0.05, -2.2 - 0.35, 0.35 + 0.75 * kk)
    c.b.rotation_euler = (t * 6, 0, 0)
shot('street', cam((1.8, -6.6, 1.0), (-0.4, -1.6, 1.0), (1.2, -5.4, 0.9), (-0.4, -1.9, 0.9), 44, 40), s2, f2)

# 3 · entrenamiento: el niño corre hacia cámara
def s3(c): c.k = Actor(build('kid', 'kit', 'youth', who='promesKid')); c.b = ball()
def f3(c, t, u, gt):
    y = lerp(4, -2.5, u); bob = c.k.run(t, 0.95); c.k.at(0, y, z=bob)
    c.b.location = (0.1, y - 0.6, 0.11); c.b.rotation_euler = (-t * 12, 0, 0)
shot('training', cam((2.2, -5.5, 0.8), (0, 0, 0.9), (1.4, -5.8, 0.8), (0, -2.0, 0.8), 40, 36), s3, f3)

# 4 · lo echan
def s4(c):
    c.co = Actor(build('coach', 'coach')); c.co.at(0.6, 0.4, -55)
    c.k = Actor(build('kid', 'kit', 'youth', who='promesKid')); c.k.at(-0.5, -0.5, 34); c.b = ball((-1.3, -1.0, 0.11))
def f4(c, t, u, gt):
    c.co.pose('point', t, talk=0.8 if (t % 1.4) < 1.0 else 0); c.k.pose('sad', t)
shot('training', cam((-0.3, -5.6, 1.3), (0.05, 0, 1.05), (-0.4, -4.9, 1.2), (0.0, -0.1, 1.05), 42, 39), s4, f4)

# 5 · Twente: carrera lateral con balón
def s5(c): c.p = promes('kit', 'twente'); c.b = ball()
def xs5(u): return lerp(-3, 2, u)
def f5(c, t, u, gt):
    x = xs5(u); bob = c.p.run(t); c.p.at(x, 0, 73, z=bob)
    c.b.location = (x + 0.55, -0.15, 0.11); c.b.rotation_euler = (0, t * 12, 0)
shot('training', lambda u, c: (Vector((xs5(u) - 0.6, -4.6, 1.0)), Vector((xs5(u) + 0.2, 0, 0.95)), 40, 0.03), s5, f5)

# 6 · Spartak en la nieve: disparo
def s6(c): c.p = promes('kit', 'spartak'); c.p.at(0, 0, 29); c.b = ball()
def f6(c, t, u, gt):
    k = clamp(u * 1.5)
    if k < 0.35: d = blend(kit.P['stand'], {**kit.P['kick'], 'upperleg01.R': (30, 0, 0), 'lowerleg01.R': (70, 0, 0)}, k / 0.35)
    else: d = blend({**kit.P['kick'], 'upperleg01.R': (30, 0, 0), 'lowerleg01.R': (70, 0, 0)}, kit.P['kick'], clamp((k - 0.35) / 0.15))
    c.p.pose(d, t, breathe=0)
    kb = clamp((u * 1.5 - 0.42) / 0.58)
    c.b.location = (0.15 - kb * 3 + 0.1, -0.45 + kb * 14, 0.11 + math.sin(kb * math.pi) * 1.8)
shot('stadium', cam((1.6, -3.6, 0.6), (0, 0, 0.9), (1.9, -3.1, 0.6), (0, 0.5, 1.0), 42, 38, 0.05), s6, f6, {'variant': 'snow'})

# 7 · campeón de Rusia
def s7(c, E):
    c.p = promes('kit', 'spartak'); c.p.at(0, 0); c.tr = trophy((0, 0, 2.0))
    for o in E['conf']: o.hide_render = False
    c.conf = E['conf']
def f7(c, t, u, gt):
    c.p.pose('cheer', t, breathe=0.5); bpy.context.view_layer.update()
    h = (c.p.hand('L') + c.p.hand('R')) / 2; c.tr.location = h + Vector((0, 0, 0.05))
    for i, o in enumerate(c.conf): o.location = (0, 0, -((t * (0.6 + i * 0.1)) % 3.0))
shot('stadium', cam((0, -4.2, 1.1), (0, 0, 1.6), (0, -3.4, 0.9), (0, 0, 1.75), 44, 40), s7, f7, {'variant': 'snow'})

# 8 · 50 partidos con Holanda (de espaldas)
def s8(c): c.p = promes('kit', 'oranje'); c.p.at(0, 0, 180)
def f8(c, t, u, gt):
    d = blend(kit.P['cheer'], {**kit.P['cheer'], 'upperarm01.L': (0, 0, 80), 'upperarm01.R': (0, 0, -80)}, (math.sin(t * 4) + 1) / 2); c.p.pose(d, t)
shot('stadium', cam((-1.2, 3.6, 1.0), (0, 0, 1.4), (-0.7, 3.2, 1.4), (0, 0, 1.5), 40, 36), s8, f8, {'variant': 'night'})

# 9 · vuelve al Ajax
def s9(c): c.p = promes('kit', 'ajax')
def f9(c, t, u, gt):
    y = lerp(1.5, -0.5, ease(u)); c.p.at(0, y); c.p.walk(t, {'upperarm01.L': (0, 0, 118), 'upperarm01.R': (0, 0, -118), 'lowerarm01.L': (0, 0, -10), 'lowerarm01.R': (0, 0, 10), 'neck01': (-8, 0, 0)})
shot('stadium', cam((0, -5, 0.6), (0, 0, 1.0), (0, -3.6, 0.75), (0, 0, 1.05), 46, 38), s9, f9, {'variant': 'night'})

# 10-12 · dos teléfonos
def s10(c):
    c.p = promes('casual'); c.p.at(0, 0)
    c.ph1 = phone('phone_star.png', 'phL'); c.ph2 = phone('phone_ghost.png', 'phR'); c.ph1.scale = c.ph2.scale = (1.35,) * 3
def f10(c, t, u, gt, campos=(0, -2.5, 1.5)):
    c.p.pose('two_phones', t, breathe=0.6)
    place_phone(c.ph1, c.p.hand('L'), campos); place_phone(c.ph2, c.p.hand('R'), campos)
shot('studio', cam((0, -2.9, 1.5), (0, -0.3, 1.42), (0, -2.2, 1.5), (0, -0.3, 1.42), 40, 38), s10, f10, dof=2.8)
def phone_cam(name, dx, roll):
    def fn(u, c):
        p = (c.ph1 if name == 'L' else c.ph2).location
        d = (Vector((0, -2.5, 1.5)) - p).normalized()
        return (p + d * (0.5 - 0.1 * sstep(u)) + Vector((dx, 0, 0.02)), Vector(p), 34, roll)
    return fn
shot('studio', phone_cam('L', 0.05, 0.06), s10, f10, dof=2.0)
shot('studio', phone_cam('R', -0.05, -0.06), s10, f10, dof=2.0)

# 13 · puerto de Amberes (general)
def s13(c): pass
def f13(c, t, u, gt): pass
shot('port', cam((26, -30, 16), (-4, 20, 4), (18, -24, 12), (-6, 20, 4), 46, 42), s13, f13)

# 14 · contenedor abierto
def s14(c, E):
    c.o = Actor(build('officer', 'cop', who='cop')); c.o.at(4.6, 5.4, -143)
def f14(c, t, u, gt): c.o.pose('point', t)
shot('port', cam((6.8, 1.2, 1.8), (2.4, 7.2, 0.8), (6.0, 2.2, 1.5), (2.3, 7.3, 0.7), 44, 40), s14, f14)

# 15 · la fiesta
T_STAB = W('fiesta', 'apuñaló')
def s15(c):
    c.p = promes('party'); c.p.at(-0.55, -1.2, 74)
    c.c = Actor(build('cousin', 'casual', who='cousin')); c.c.at(0.55, -1.2, -74)
    c.f = [Actor(build('fam1', 'party', who='fam1')).at(-2.6, 1.6, 30), Actor(build('guest', 'party', who='guest')).at(2.4, 0.8, -40)]
def f15(c, t, u, gt):
    hit = gt >= T_STAB - 0.07
    c.p.pose('point' if not hit else 'stand', t, talk=0 if hit else 1)
    c.c.pose('point' if not hit else 'sad', t + 1, talk=0 if hit else 0.8)
    for i, f in enumerate(c.f): f.pose('stand' if not hit else 'cross', t + i)
shot('party', cam((0.2, -5.2, 1.5), (0, -1.0, 1.3), (0.1, -4.0, 1.45), (0, -1.2, 1.35), 40, 35), s15, f15)

# 16 · la policía descifra
T_GHOST = W('chats', 'Fantasma')
def s16(c, E):
    c.a = Actor(build('agent', 'cop', who='cop')); c.a.at(0, -0.15, 180, z=-0.42); c.hero = E['hero']
def f16(c, t, u, gt):
    d = dict(kit.P['sit']); d.update({'upperarm01.L': (40, 0, -55), 'upperarm01.R': (40, 0, 55), 'lowerarm01.L': (0, 0, -70 + 4 * math.sin(t * 20)), 'lowerarm01.R': (0, 0, 70 + 4 * math.sin(t * 23))})
    c.a.pose(d, t)
    c.hero.hide_render = gt < T_GHOST - 0.07
    k = ease((gt - T_GHOST) * 5) if gt >= T_GHOST else 0; c.hero.scale = (0.3 + 0.7 * k,) * 3
shot('dataroom', cam((1.5, -3.0, 1.9), (0, 2, 1.7), (0.6, -2.3, 2.1), (0, 2, 2.1), 46, 40), s16, f16)

# 17-18 · tribunal en ausencia
HITS = [W('juicio', 'dieciocho'), W('juicio', 'seis')]
def s17(c, E):
    c.j = Actor(build('judge', 'suit', who='judge')); c.j.at(0, 4.3, 0, z=0.5)
    c.pr = Actor(build('pros', 'suit', who='pros')); c.pr.at(3.6, -0.4, -20)
    c.g = E['gavel']
def gavel_k(gt):
    last = -9
    for h in HITS:
        if gt >= h - 0.12: last = h
    k = gt - (last - 0.12)
    return clamp(1 - abs(k - 0.12) / 0.12) if k < 0.4 else 0
def f17(c, t, u, gt):
    k = gavel_k(gt)
    d = blend({**kit.P['gavel']}, {**kit.P['gavel'], 'upperarm01.L': (35, 0, -30), 'lowerarm01.L': (0, 0, -35)}, k)
    c.j.pose(d, t, talk=0); c.pr.pose('stand', t)
    hnd = c.j.hand('L'); c.g.location = hnd; c.g.rotation_euler = (0, 0, 0)
shot('court', cam((0, -6.2, 2.0), (0, 2, 1.7), (0, -5.0, 1.8), (0, 2, 1.6), 46, 42), s17, f17)
shot('court', cam((0.7, 2.2, 2.05), (0, 4.3, 1.9), (0.5, 2.6, 2.0), (0, 4.3, 1.9), 40, 36, 0.03), s17, f17, dof=2.8)

# 19 · detenido en Dubái
def s19(c, E):
    c.p = promes('casual'); c.cops = [Actor(build('cop1', 'cop', who='cop')), Actor(build('cop2', 'cop', who='cousin'))]
    E['car'].location = (-3.5, 3, 0); E['car'].rotation_euler = (0, 0, 0.3); c.E = E
def f19(c, t, u, gt):
    y = lerp(2, -1.5, u); c.p.at(0, y); c.p.pose('cuffed', t, breathe=0.3)
    sw = (math.sin(t * 6) + 1) / 2
    from look import pose as P_
    P_(c.p.rig, {'upperleg01.L': (lerp(-15, 10, sw), 0, 0), 'upperleg01.R': (lerp(10, -15, sw), 0, 0), 'lowerleg01.L': (10 * (1 - sw), 0, 0), 'lowerleg01.R': (10 * sw, 0, 0)})
    for i, cp in enumerate(c.cops): cp.at(-0.75 if i == 0 else 0.75, y + 0.2); cp.walk(t + 0.3 * i)
    on = int(t * 6) % 2; c.E['red'].data.energy = 400 * on; c.E['blue'].data.energy = 400 * (1 - on)
shot('dubai', cam((0.8, -6.5, 1.1), (0, 0, 1.4), (0.5, -5.6, 1.2), (0, -0.5, 1.5), 44, 40), s19, f19)

# 20 · extraditado: el avión
def s20(c, E):
    c.pl = E['plane']; c.pl.hide_render = False
    for p in E['plane_parts']: p.hide_render = False
    c.pl.scale = (2, 2, 2)
def f20(c, t, u, gt):
    c.pl.location = (lerp(-60, 50, u), 60, 40 + u * 14); c.pl.rotation_euler = (math.radians(10), 0, 0)
shot('dubai', cam((0, -20, 2), (-15, 60, 40), (0, -20, 2), (20, 60, 48), 50, 46), s20, f20)

# 21 · apelación: Promes habla
def s21(c, E):
    c.p = promes('suit'); c.p.at(0, -0.95, 180)
    c.j = Actor(build('judge', 'suit', who='judge')); c.j.at(0, 4.3, 0, z=0.5); c.g = E['gavel']
def f21(c, t, u, gt):
    c.p.pose({**kit.P['stand'], 'upperarm01.L': (20, 0, -45), 'lowerarm01.L': (0, 0, -40 + 10 * math.sin(t * 2))}, t, talk=1.0 if (t % 2.2) < 1.6 else 0)
    c.j.pose('gavel', t); c.g.location = c.j.hand('L')
shot('court', cam((-1.0, 2.2, 1.65), (0, -0.95, 1.6), (-0.8, 1.6, 1.68), (0, -0.95, 1.62), 40, 34), s21, f21, dof=2.8)

# 22 · la fiscalía pide 8,5 años
def s22(c, E):
    c.pr = Actor(build('pros', 'suit', who='pros')); c.pr.at(4, 1.6, -34)
    c.p = promes('suit'); c.p.at(0, -0.95, 180)
def f22(c, t, u, gt):
    c.pr.pose({**kit.P['point'], 'upperarm01.L': (50, 0, -25)}, t, talk=1.0); c.p.pose('sad', t)
shot('court', cam((1.8, -2.6, 1.6), (4, 1.6, 1.5), (2.4, -1.8, 1.6), (4, 1.6, 1.55), 40, 34), s22, f22, dof=2.8)

# 23 · dos teléfonos (final)
shot('studio', cam((0, -2.5, 1.5), (0, -0.3, 1.42), (0, -2.0, 1.5), (0, -0.3, 1.42), 40, 38), s10, f10, dof=2.8)

# 24 · uno lo llevó a la Champions
def s24(c, E):
    c.p = promes('kit', 'ajax'); c.p.at(0, 0)
    for o in E['conf']: o.hide_render = False
    c.conf = E['conf']
def f24(c, t, u, gt):
    d = blend(kit.P['cheer'], {**kit.P['cheer'], 'upperarm01.L': (0, 0, 80), 'upperarm01.R': (0, 0, -80)}, (math.sin(t * 4) + 1) / 2); c.p.pose(d, t)
    for i, o in enumerate(c.conf): o.location = (0, 0, -((t * (0.6 + i * 0.1)) % 3.0))
shot('stadium', cam((0, -4.4, 1.0), (0, 0, 1.5), (0, -7.5, 3.2), (0, 0, 1.4), 40, 46), s24, f24, {'variant': 'night'})

# 25 · el otro, a la cárcel
shot('cell', cam((0.9, -0.6, 1.25), (0.35, 1.25, 0.95), (1.6, -2.8, 1.5), (0.35, 1.2, 0.85), 34, 42), s1, f1)

assert len(SHOTS) == len(EV['shots']), (len(SHOTS), len(EV['shots']))

# ---------------------------------------------------------------- render
def setup_render(sc, samples):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.adaptive_threshold = 0.04; c.transmission_bounces = 2; c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.blur_glossy = 1.0
    sc.render.resolution_x = 576; sc.render.resolution_y = 1024; sc.render.resolution_percentage = 100
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = 0.0
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
    sc.render.film_transparent = False

def run_shot(i):
    sh = SHOTS[i]; a, b = EV['shots'][i]['a'], EV['shots'][i]['b']
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
    kit._mats.clear(); cast_reset()
    sc = bpy.context.scene; setup_render(sc, SAMPLES)
    E = SETS[sh['env']](**sh['env_kw'])
    c = S()
    import inspect
    (sh['setup'](c, E) if len(inspect.signature(sh['setup']).parameters) == 2 else sh['setup'](c))
    setup_outline_compositor(sc, px=2)
    camo = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(camo); sc.camera = camo
    camo.data.sensor_fit = 'VERTICAL'; camo.data.clip_end = 1000
    f0 = int(math.ceil(a * FPS - 1e-6)); f1 = int(math.ceil(b * FPS - 1e-6)) if i < len(SHOTS) - 1 else int(math.ceil(EV['end'] * FPS))
    frames = range(f0, f1)
    if STILLS: frames = [int((f0 + f1) / 2)]
    for f in frames:
        gt = f / FPS; lt = gt - a; u = clamp(lt / (b - a))
        sh['frame'](c, lt, u, gt)
        bpy.context.view_layer.update()
        pos, tgt, fov, roll = sh['cam'](u, c)
        for k in KICKS:  # sacudida en impactos
            d = gt - k
            if 0 <= d < 7 / FPS: roll += (1 - d * FPS / 7) * 0.012 * (1 if int(d * FPS) % 2 else -1)
        aim(camo, pos, tgt, roll); camo.data.angle = math.radians(fov)
        dist = (Vector(pos) - Vector(tgt)).length
        camo.data.dof.use_dof = sh['dof'] is not None or 1.2 < dist < 7
        camo.data.dof.focus_distance = dist; camo.data.dof.aperture_fstop = sh['dof'] or 4.0
        sc.render.filepath = os.path.join(OUT, f'f{f:05d}.jpg') if not STILLS else os.path.join(OUT, f's{i:02d}.jpg')
        if not STILLS and os.path.exists(sc.render.filepath): continue
        t0 = time.time(); bpy.ops.render.render(write_still=True)
        print(f'SHOT {i} frame {f} ({f - f0 + 1}/{len(frames)}) {time.time() - t0:.1f}s', flush=True)

def cast_reset():
    import look; look._OUT = None

os.makedirs(OUT, exist_ok=True)
if SEL == 'all': sel = range(len(SHOTS))
elif '-' in SEL: x, y = map(int, SEL.split('-')); sel = range(x, y + 1)
else: sel = [int(s) for s in SEL.split(',')]
for i in sel:
    t0 = time.time(); run_shot(i); print(f'DONE shot {i} in {time.time() - t0:.0f}s', flush=True)
