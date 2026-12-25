"""Boxeador propio para el video: humano MakeHuman (malla continua + esqueleto game_engine),
guantes modelados y pegados a la mano, short con texto propio, botas. Exporta un GLB para three.js.

uso: blender -b --python boxer.py -- <salida.glb> [variante]
"""
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'promes', 'blender'))
import addon_utils
bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
from humans import make_human
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(HERE, '..', 'video', 'public', 'boxer.glb')
VAR = argv[1] if len(argv) > 1 else 'hero'
TEX = os.path.join(HERE, 'tex'); os.makedirs(TEX, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for f in ['/root/.fonts/Poppins-ExtraBoldItalic.ttf', '/usr/share/fonts/truetype/poppins/Poppins-ExtraBoldItalic.ttf']:
    if os.path.exists(f): FONT = f

VARIANTS = {
    # piel (sat, brillo), short (color, franja, texto), guantes, nombre
    'hero':  dict(race={'caucasian': 0.55, 'african': 0.1, 'asian': 0.35}, skin='young_caucasian_male',
                  tan=(1.0, 0.86, 0.72), trunks=(0.93, 0.93, 0.92), band=(0.05, 0.45, 0.2), trim=(0.75, 0.05, 0.06),
                  glove=(0.78, 0.03, 0.04), cuff=(0.95, 0.95, 0.95), boots=(0.95, 0.95, 0.95), name='RAYO', patch='MX'),
    'rival': dict(race={'caucasian': 0.1, 'african': 0.85, 'asian': 0.05}, skin='young_african_male',
                  tan=(1.0, 0.95, 0.9), trunks=(0.95, 0.72, 0.05), band=(0.05, 0.05, 0.05), trim=(0.05, 0.05, 0.05),
                  glove=(0.05, 0.05, 0.06), cuff=(0.95, 0.75, 0.1), boots=(0.08, 0.08, 0.08), name='TORO', patch='PA'),
}
V = VARIANTS[VAR]

TARGETS = {'l-eye-scale-incr': 0.55, 'r-eye-scale-incr': 0.55, 'chin-width-incr': 0.55, 'chin-prominent-incr': 0.35,
           'head-square': 0.45, 'torso-muscle-pectoral-incr': 1.0, 'torso-muscle-dorsi-incr': 0.8, 'torso-vshape-incr': 0.7,
           'stomach-tone-incr': 1.0, 'l-upperarm-muscle-incr': 0.8, 'r-upperarm-muscle-incr': 0.8, 'l-upperarm-shoulder-muscle-incr': 0.9,
           'r-upperarm-shoulder-muscle-incr': 0.9, 'l-lowerarm-muscle-incr': 0.6, 'r-lowerarm-muscle-incr': 0.6, 'measure-shoulder-dist-incr': 0.4, 'eyebrows-trans-down': 0.25, 'neck-scale-horiz-incr': 0.5, 'nose-scale-horiz-decr': 0.2}
spec = dict(gender=1.0, age=0.45, muscle=1.0, weight=0.42, height=0.55, proportions=1.0, race=V['race'], skin=V['skin'],
            rig='game_engine', hair='short02', eyebrows='eyebrow001',
            clothes=['cortu_jeans_shorts', 'culturalibre_sneakers'], targets=TARGETS, subdiv=1)
base = make_human(spec)
rig = base.parent
objs = [o for o in bpy.data.objects if o.type == 'MESH']
print('OBJS', [o.name for o in objs])

def bake_shape_keys(o):
    if not o.data.shape_keys: return
    co = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
    dg = bpy.context.evaluated_depsgraph_get()
    kb = o.data.shape_keys.key_blocks
    # mezcla manual: base + sum(valor * (key - base))
    basis = np.empty_like(co); kb[0].data.foreach_get('co', basis); mix = basis.copy()
    for k in kb[1:]:
        if k.value == 0 or k.mute: continue
        d = np.empty_like(co); k.data.foreach_get('co', d); mix += k.value * (d - basis)
    o.shape_key_clear(); o.data.vertices.foreach_set('co', mix); o.data.update()

bpy.context.view_layer.update()
for o in objs: bake_shape_keys(o)
for o in objs:
    for m in o.modifiers:
        if m.type == 'SUBSURF': m.levels = 1; m.render_levels = 1
    # quitar pestañas (alpha problemático en tiempo real)
lash = [o for o in objs if 'eyelash' in o.name]
for o in lash: bpy.data.objects.remove(o)
objs = [o for o in bpy.data.objects if o.type == 'MESH']

def obj_like(key): return next(o for o in objs if key in o.name)
body = base; shorts = obj_like('shorts'); boots = obj_like('sneakers'); hair = obj_like('short02')
brow = obj_like('eyebrow'); eyes = obj_like('low-poly')

# ---------------------------------------------------------------- ocultar manos (van dentro de los guantes)
hide = body.vertex_groups.new(name='hands_hide')
gidx = {g.index: g.name for g in body.vertex_groups}
hand_groups = {n for n in gidx.values() if n.startswith(('hand_', 'index_', 'middle_', 'ring_', 'pinky_', 'thumb_'))}
sel = []
for v in body.data.vertices:
    w = sum(g.weight for g in v.groups if gidx.get(g.group) in hand_groups)
    if w > 0.35: sel.append(v.index)
hide.add(sel, 1.0, 'REPLACE')
mk = body.modifiers.new('hide_hands', 'MASK'); mk.vertex_group = 'hands_hide'; mk.invert_vertex_group = True
# poner el mask antes de la subdivisión
body.modifiers.move(body.modifiers.find('hide_hands'), 1)

# ---------------------------------------------------------------- guantes
def bone_world(name):
    b = rig.data.bones[name]; mw = rig.matrix_world
    return mw @ b.head_local, mw @ b.tail_local, (mw.to_3x3() @ b.matrix_local.to_3x3())

def make_glove(side):
    h, t, rot = bone_world('hand_' + side)
    mid_h, mid_t, _ = bone_world('middle_01_' + side)
    th_h, th_t, _ = bone_world('thumb_02_' + side)
    ax = (mid_t - h).normalized()              # a lo largo de la mano
    L = (mid_t - h).length
    bm = bmesh.new()
    def blob(center, radii, frame, seg=24):
        m = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1.0)
        S = Matrix.Diagonal((*radii, 1.0))
        M = Matrix.Translation(center) @ frame.to_4x4() @ S
        bmesh.ops.transform(bm, matrix=M, verts=m['verts'])
    # base ortonormal: y = eje de la mano, x/z perpendiculares (z hacia la palma ~ eje z del hueso)
    yv = ax; zv = (rot @ Vector((0, 0, 1))); zv = (zv - zv.dot(yv) * yv).normalized(); xv = yv.cross(zv)
    F = Matrix((xv, yv, zv)).transposed()
    blob(h + ax * (L * 0.5), (0.07, 0.082, 0.076), F)                    # puño
    tdir = (th_t - h); tc = h + tdir * 0.75
    blob(tc, (0.032, 0.05, 0.034), F)                                       # pulgar
    cuff_c = h - ax * 0.045
    m = bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.05, radius2=0.054, depth=0.11)
    bmesh.ops.transform(bm, matrix=Matrix.Translation(cuff_c) @ F.to_4x4() @ Matrix.Rotation(math.radians(90), 4, 'X'), verts=m['verts'])
    me = bpy.data.meshes.new('glove_' + side); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('glove_' + side, me); bpy.context.scene.collection.objects.link(o)
    rm = o.modifiers.new('remesh', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.0065
    sm = o.modifiers.new('smooth', 'SMOOTH'); sm.factor = 0.8; sm.iterations = 6
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); nm = bpy.data.meshes.new_from_object(ev)
    o.modifiers.clear(); o.data = nm
    for p in o.data.polygons: p.use_smooth = True
    # materiales: guante y puño (según posición a lo largo del eje)
    o.data.materials.append(bpy.data.materials.new('glove')); o.data.materials.append(bpy.data.materials.new('cuff'))
    for p in o.data.polygons:
        c = p.center; s = (c - h).dot(ax)
        p.material_index = 1 if s < -0.012 else 0
    vg = o.vertex_groups.new(name='hand_' + side); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    o.parent = rig; am = o.modifiers.new('Armature', 'ARMATURE'); am.object = rig
    return o

gl, gr = make_glove('l'), make_glove('r')

# ---------------------------------------------------------------- texturas
def flat_mat(name, color, rough=0.6, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img)
        m.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    return m

def find_diffuse(o):
    for m in o.data.materials:
        for n in m.node_tree.nodes:
            if n.type == 'TEX_IMAGE' and n.image and 'norm' not in n.image.name.lower() and 'bump' not in n.image.name.lower(): return n.image
            if n.type == 'GROUP':
                for k in n.node_tree.nodes:
                    if k.type == 'TEX_IMAGE' and 'Diffuse' in k.name and k.image: return k.image
    return None

# piel: suavizada (sin poros), cálida, tipo pintura
skin_img = find_diffuse(body); p = bpy.path.abspath(skin_img.filepath)
im = Image.open(p).convert('RGB')
im = im.filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(2.2))
a = np.asarray(im).astype(np.float32) / 255.0
a = a * np.array(V['tan'])[None, None, :]
im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
im = ImageEnhance.Color(im).enhance(1.15)
# oclusión ambiental horneada: marca abdominales, pectorales y pliegues como en una figura pintada
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
for o in objs:
    if o is not body: o.hide_render = True
ao = bpy.data.images.new('ao', 1024, 1024)
mt = body.data.materials[0]; nd = mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = ao; mt.node_tree.nodes.active = nd
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
sc.world = bpy.data.worlds.new('w') if not sc.world else sc.world
sc.world.light_settings.distance = 0.07
bpy.ops.object.bake(type='AO', margin=12, use_clear=True)
aop = np.empty(1024 * 1024 * 4, np.float32); ao.pixels.foreach_get(aop); Image.fromarray((aop.reshape(1024, 1024, 4)[::-1, :, 0] * 255).astype(np.uint8)).save(os.path.join(TEX, 'ao_dbg.png'))
aoi = Image.fromarray((aop.reshape(1024, 1024, 4)[::-1, :, 0] * 255).astype(np.uint8)).resize(im.size).filter(ImageFilter.GaussianBlur(1.5))
aoa = np.asarray(aoi).astype(np.float32) / 255.0
bodyp = aoa[aoa > 0.25]; lo, hi = np.percentile(bodyp, 1.5), np.percentile(bodyp, 55)
aoa = np.clip((aoa - lo) / (hi - lo), 0, 1) ** 1.2
sk = np.asarray(im).astype(np.float32) / 255.0
sk = sk * (0.5 + 0.5 * aoa[..., None])
im = Image.fromarray((np.clip(sk, 0, 1) * 255).astype(np.uint8))
# músculos pintados (estilo figura de acción): pectorales, abdominales, oblicuos
def paint_muscles(im):
    W = im.size[0]; k = W / 2048.0
    sh = Image.new('L', im.size, 0); hl = Image.new('L', im.size, 0)
    ds, dh = ImageDraw.Draw(sh), ImageDraw.Draw(hl)
    P = lambda x, y: (x * k, y * k)
    lw = lambda w: max(1, int(w * k))
    cx = 770
    # pectorales: arco inferior + línea del esternón
    for sx in (-1, 1):
        x0 = cx + sx * 95
        ds.arc([P(x0 - 150, 470), P(x0 + 150, 700)], 15 if sx > 0 else 25, 155 if sx > 0 else 165, fill=150, width=lw(34))
        dh.ellipse([P(x0 - 95, 540), P(x0 + 95, 625)], fill=120)
    ds.line([P(cx, 540), P(cx, 660)], fill=95, width=lw(18)); ds.line([P(cx, 690), P(cx, 905)], fill=105, width=lw(16))
    # abdominales: 3 filas, separadas al centro
    for y in (742, 800, 852):
        for sx in (-1, 1):
            ds.line([P(cx + sx * 12, y + 2), P(cx + sx * 45, y - 3), P(cx + sx * 80, y + 4)], fill=105, width=lw(16), joint='curve')
    for i, (y0, y1) in enumerate(((700, 738), (748, 795), (806, 848), (858, 900))):
        for sx in (-1, 1):
            xa = cx + sx * 45; dh.ellipse([P(xa - 28, y0 + 6), P(xa + 28, y1 - 6)], fill=150)
    # contorno del abdomen y oblicuos
    for sx in (-1, 1):
        ds.line([P(cx + sx * 80, 720), P(cx + sx * 88, 800), P(cx + sx * 78, 900)], fill=115, width=lw(22), joint='curve')
        for j in range(3):
            y = 720 + j * 45
            ds.line([P(cx + sx * 120, y), P(cx + sx * 160, y + 28)], fill=75, width=lw(14))
    sh = sh.filter(ImageFilter.GaussianBlur(13 * k)); hl = hl.filter(ImageFilter.GaussianBlur(16 * k))
    a = np.asarray(im).astype(np.float32) / 255.0
    s_ = np.asarray(sh).astype(np.float32)[..., None] / 255.0; h_ = np.asarray(hl).astype(np.float32)[..., None] / 255.0
    a = a * (1 - s_ * 0.5 * np.array([1.0, 1.15, 1.2])) + h_ * 0.14
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
im = paint_muscles(im)
for o in objs: o.hide_render = False
skin_png = os.path.join(TEX, f'skin_{VAR}.png'); im.save(skin_png)

def to255(c): return tuple(int(255 * x) for x in c)

# short: UV cilíndrica propia (única, sin espejo) para poder escribir texto y parches
me = shorts.data
co = np.array([v.co for v in me.vertices]); zmax, zmin = co[:, 2].max(), co[:, 2].min(); zr = zmax - zmin
# alargar el short hasta medio muslo (más parecido a un short de boxeo) y aflojarlo
legc = {}
for sd in (1, -1):
    pts = np.array([(v.co.x, v.co.y) for v in me.vertices if (v.co.z - zmin) / zr < 0.3 and v.co.x * sd > 0])
    legc[sd] = pts.mean(0)
for v in me.vertices:
    t = (v.co.z - zmin) / zr
    if t < 0.38:
        f = (1 - t / 0.38) ** 1.1
        cxl, cyl = legc[1 if v.co.x > 0 else -1]
        v.co.z -= 0.1 * f
        v.co.x = cxl + (v.co.x - cxl) * (1 + 0.12 * f); v.co.y = cyl + (v.co.y - cyl) * (1 + 0.12 * f)
me.update()
co = np.array([v.co for v in me.vertices]); zmax, zmin = np.percentile(co[:, 2], 99.5), co[:, 2].min(); zr = zmax - zmin
cx0, cy0 = co[:, 0].mean(), co[:, 1].mean()
uvl = me.uv_layers.new(name='cyl'); me.uv_layers.active = uvl
for poly in me.polygons:
    us = []
    for li in poly.loop_indices:
        c = me.vertices[me.loops[li].vertex_index].co
        th = math.atan2(c.x - cx0, -(c.y - cy0)); us.append(th / (2 * math.pi) + 0.5)
    if max(us) - min(us) > 0.5: us = [u + 1 if u < 0.5 else u for u in us]
    for li, u in zip(poly.loop_indices, us):
        c = me.vertices[me.loops[li].vertex_index].co
        uvl.data[li].uv = (u, min(1.0, (c.z - zmin) / zr))
for l in list(me.uv_layers):
    if l.name != 'cyl': me.uv_layers.remove(l)
TW, TH = 2048, 1024
trunk = Image.new('RGB', (TW, TH), to255(V['trunks'])); d = ImageDraw.Draw(trunk)
def vy(v): return int((1 - v) * TH)
d.rectangle((0, vy(1.0), TW, vy(0.83)), fill=to255(V['band']))          # cintura
d.rectangle((0, vy(0.835), TW, vy(0.815)), fill=to255(V['trim']))       # ribete bajo la cintura
d.rectangle((0, vy(0.075), TW, vy(0.0)), fill=to255(V['trim']))         # ribete de la pierna
d.rectangle((0, vy(0.10), TW, vy(0.075)), fill=(255, 255, 255))
# franjas laterales
for u in (0.25, 0.75):
    d.rectangle((int((u - 0.012) * TW), vy(0.815), int((u + 0.012) * TW), vy(0.075)), fill=to255(V['trim']))
# nombre en la cintura, al frente (u=0.5)
f = ImageFont.truetype(FONT, int(TH * 0.12)); txt = V['name']
tb = d.textbbox((0, 0), txt, font=f); tw, th_ = tb[2] - tb[0], tb[3] - tb[1]
d.text((TW * 0.5 - tw / 2 - tb[0], vy(0.915) - th_ / 2 - tb[1]), txt, font=f, fill=(255, 255, 255))
# parche redondo en la pierna izquierda (frente) y logo chico en la derecha
def patch(u, v, r, fill, label, fs):
    x, y = u * TW, vy(v); ry = r * 1.0; rx = r * 1.0
    d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=fill, outline=(255, 255, 255), width=8)
    ff = ImageFont.truetype(FONT, fs); bb = d.textbbox((0, 0), label, font=ff)
    d.text((x - (bb[2] - bb[0]) / 2 - bb[0], y - (bb[3] - bb[1]) / 2 - bb[1]), label, font=ff, fill=(255, 255, 255))
lx = next(c for c in [0.09]); th_l = math.atan2(0.085, 0.11)
patch(th_l / (2 * math.pi) + 0.5, 0.45, 95, to255(V['band']), V['patch'], 80)
patch(0.5 - (th_l / (2 * math.pi)), 0.42, 60, to255(V['trim']), 'KO', 50)
trunk_png = os.path.join(TEX, f'trunks_{VAR}.png'); trunk.save(trunk_png)

# ---------------------------------------------------------------- asignar materiales finales (nombres que lee three.js)
def set_mats(o, m):
    o.data.materials.clear(); o.data.materials.append(m)
skin_m = flat_mat('skin', (1, 1, 1), 0.55, skin_png)
body.data.materials.clear(); body.data.materials.append(skin_m)
set_mats(shorts, flat_mat('trunks', (1, 1, 1), 0.7, trunk_png))
set_mats(boots, flat_mat('boots', V['boots'], 0.5))
set_mats(hair, flat_mat('hair', (0.03, 0.022, 0.02), 0.5))
bimg = find_diffuse(brow)
bm_ = flat_mat('brow', (0.03, 0.02, 0.015), 0.8)
if bimg:  # mantener alpha de cejas
    t = bm_.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bimg
    bm_.node_tree.links.new(t.outputs['Alpha'], bm_.node_tree.nodes['Principled BSDF'].inputs['Alpha']); bm_.blend_method = 'CLIP'
set_mats(brow, bm_)
eimg = find_diffuse(eyes); em = flat_mat('eye', (1, 1, 1), 0.2)
if eimg:
    t = em.node_tree.nodes.new('ShaderNodeTexImage'); t.image = eimg
    em.node_tree.links.new(t.outputs[0], em.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
set_mats(eyes, em)
for g in (gl, gr):
    g.data.materials[0] = flat_mat('glove', V['glove'], 0.35); g.data.materials[1] = flat_mat('cuff', V['cuff'], 0.5)

for o in bpy.data.objects:
    if o.type == 'MESH': o.name = o.name.split('.')[-1] if '.' in o.name else o.name
rig.name = 'boxer'
body.name = 'body'

# ---------------------------------------------------------------- exportar
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_skins=True,
                          export_animations=False, export_morph=False, export_yup=True, export_image_format='AUTO',
                          export_texcoords=True, export_normals=True)
print('EXPORTED', OUT, os.path.getsize(OUT))
