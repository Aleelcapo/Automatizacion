"""Reparto: especificaciones de cada personaje y su vestuario."""
import bpy, os
from humans import make_human
from look import parts, set_skin, tint, outline, eyes_fix, pose, toon_skin, toon_cloth, caricature, toonify, toon_eyes
from poses import P
HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex')

KITS = {  # (camiseta, banda, pantalón, medias/zapatillas)
 'ajax': ((0.85, 0.85, 0.84), (0.62, 0.02, 0.03), (0.85, 0.85, 0.84), (0.05, 0.05, 0.05)),
 'spartak': ((0.55, 0.02, 0.03), (0.9, 0.9, 0.9), (0.85, 0.85, 0.84), (0.05, 0.05, 0.05)),
 'oranje': ((0.95, 0.32, 0.02), None, (0.95, 0.32, 0.02), (0.9, 0.9, 0.9)),
 'twente': ((0.6, 0.02, 0.03), None, (0.85, 0.85, 0.84), (0.05, 0.05, 0.05)),
 'youth': ((0.85, 0.85, 0.84), (0.62, 0.02, 0.03), (0.05, 0.05, 0.05), (0.9, 0.9, 0.9)),
}

def kit_material(obj, shirt, band):
    """Camiseta con banda vertical central (Ajax) o franja horizontal (Spartak), con coordenadas Generated."""
    for m in obj.data.materials:
        nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
        tex = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and 'diffuse' in n.name.lower()), None)
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0])
        def band_mask(axis, lo, hi):
            a = nt.nodes.new('ShaderNodeMath'); a.operation = 'GREATER_THAN'; a.inputs[1].default_value = lo
            b = nt.nodes.new('ShaderNodeMath'); b.operation = 'LESS_THAN'; b.inputs[1].default_value = hi
            nt.links.new(sep.outputs[axis], a.inputs[0]); nt.links.new(sep.outputs[axis], b.inputs[0])
            c = nt.nodes.new('ShaderNodeMath'); c.operation = 'MULTIPLY'
            nt.links.new(a.outputs[0], c.inputs[0]); nt.links.new(b.outputs[0], c.inputs[1]); return c.outputs[0]
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        mix.inputs[6].default_value = (*shirt, 1); mix.inputs[7].default_value = (*(band or shirt), 1)
        nt.links.new(band_mask(0, 0.40, 0.60) if obj.get('band') != 'h' else band_mask(2, 0.62, 0.74), mix.inputs[0])
        out = mix.outputs[2]
        if tex:
            bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(tex.outputs[0], bw.inputs[0])
            mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(bw.outputs[0], mr.inputs[0]); mr.inputs[3].default_value = 0.78; mr.inputs[4].default_value = 1.08
            mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
            nt.links.new(out, mul.inputs[6]); nt.links.new(mr.outputs[0], mul.inputs[7]); out = mul.outputs[2]
        nt.links.new(out, bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = 0.55
        if 'Sheen Weight' in bsdf.inputs: bsdf.inputs['Sheen Weight'].default_value = 0.3

def dress(kids, rules):
    """rules: lista de (subcadena_nombre, color | ('kit', shirt, band, hband))."""
    for o in kids:
        for key, val in rules:
            if key in o.name:
                if isinstance(val, tuple) and val and val[0] == 'kit':
                    if val[3]: o['band'] = 'h'
                    kit_material(o, val[1], val[2])
                else: tint(o, val)

SKIN_PROMES = os.path.join(TEX, 'promes_skin.png')
SHIRT, SHORTS, SHOES = 'elvs_crude_t-shirt_male', 'cortu_jeans_shorts', 'punkduck_running_shoes_01'

def outfit(kind, kit='ajax'):
    if kind == 'kit':
        s, b, p, sh = KITS[kit]
        return [SHIRT, SHORTS, SHOES], [(SHIRT, ('kit', s, b, kit == 'spartak')), (SHORTS, p), (SHOES, sh)]
    if kind == 'casual':
        return ['namuhekam_male_polo_shirt', 'elvs_male_trouser', 'culturalibre_sneakers'], [('polo', (0.05, 0.05, 0.06)), ('trouser', (0.05, 0.05, 0.06)), ('sneakers', (0.85, 0.85, 0.85))]
    if kind == 'suit':
        return ['toigo_male_suit_tie_and_jacket', 'punkduck_running_shoes_01'], [('suit', (0.04, 0.045, 0.06)), ('shoes', (0.02, 0.02, 0.02))]
    if kind == 'prison':
        return ['elvs_crude_t-shirt_male', 'elvs_male_trouser', 'punkduck_running_shoes_01'], [(SHIRT, (0.75, 0.32, 0.05)), ('trouser', (0.75, 0.32, 0.05)), ('shoes', (0.8, 0.8, 0.8))]
    if kind == 'party':
        return ['elvs_male_shirt_untucked_bd1', 'elvs_male_trouser', 'culturalibre_sneakers'], [('shirt', (0.85, 0.85, 0.85)), ('trouser', (0.05, 0.05, 0.06)), ('sneakers', (0.85, 0.85, 0.85))]
    if kind == 'robe':
        return ['donitz_monk_robe_hood_off'], [('robe', (0.015, 0.015, 0.02))]
    if kind == 'cop':
        return ['namuhekam_male_polo_shirt', 'elvs_male_trouser', 'punkduck_running_shoes_01'], [('polo', (0.04, 0.07, 0.2)), ('trouser', (0.03, 0.04, 0.1)), ('shoes', (0.02, 0.02, 0.02))]
    if kind == 'coach':
        return ['elvs_hooded_sweat_jacket1', 'elvs_male_trouser', 'culturalibre_sneakers'], [('hooded', (0.62, 0.02, 0.03)), ('trouser', (0.05, 0.05, 0.06)), ('sneakers', (0.85, 0.85, 0.85))]
    if kind == 'worker':
        return ['elvs_crude_t-shirt_male', 'elvs_male_trouser', 'punkduck_running_shoes_01'], [(SHIRT, (0.9, 0.45, 0.02)), ('trouser', (0.06, 0.08, 0.12)), ('shoes', (0.1, 0.07, 0.04))]
    raise KeyError(kind)

CAST = {
 'promes':   dict(gender=1.0, age=0.5, muscle=0.85, weight=0.55, height=0.45, skin='young_african_male', skin_tex=SKIN_PROMES, eyebrows='eyebrow001', hair='short02', hair_col=(0.012, 0.01, 0.01)),
 'promesKid': dict(cari=dict(head=1.3), gender=1.0, age=0.18, muscle=0.5, weight=0.45, height=0.3, skin='young_african_male', eyebrows='eyebrow001'),
 'coach':    dict(gender=1.0, age=0.85, muscle=0.5, weight=0.7, race={'african': 0, 'asian': 0, 'caucasian': 1}, skin='old_caucasian_male', hair='short01', hair_col=(0.5, 0.5, 0.5)),
 'judge':    dict(gender=1.0, age=0.8, muscle=0.4, weight=0.6, race={'african': 0, 'asian': 0, 'caucasian': 1}, skin='old_caucasian_male', hair='short01', hair_col=(0.6, 0.6, 0.6)),
 'cop':      dict(gender=1.0, age=0.6, muscle=0.7, weight=0.6, race={'african': 0, 'asian': 0, 'caucasian': 1}, skin='middleage_caucasian_male', hair='short02', hair_col=(0.08, 0.06, 0.05)),
 'pros':     dict(gender=1.0, age=0.62, muscle=0.5, weight=0.6, race={'african': 0, 'asian': 0, 'caucasian': 1}, skin='middleage_caucasian_male', hair='short01', hair_col=(0.3, 0.22, 0.15)),
 'fam1':     dict(gender=1.0, age=0.7, muscle=0.5, weight=0.7, skin='old_african_male'),
 'cousin':   dict(gender=1.0, age=0.5, muscle=0.6, weight=0.6, skin='middleage_african_male'),
 'guest':    dict(gender=0.0, age=0.5, muscle=0.4, weight=0.55, skin='middleage_african_female', hair='afro01', hair_col=(0.02, 0.02, 0.02)),
}

# rasgos de dibujo animado: ojos grandes, mandíbula marcada, cabeza más cuadrada
TOON_TARGETS = {'l-eye-scale-incr': 1.0, 'r-eye-scale-incr': 1.0, 'chin-width-incr': 0.6, 'chin-prominent-incr': 0.5,
                'head-square': 0.5, 'eyebrows-trans-down': 0.3}

def build(name, kind='kit', kit='ajax', who=None, outline_px=0.006):
    spec = dict(CAST[who or name]); clothes, rules = outfit(kind, kit)
    spec['clothes'] = clothes
    spec['targets'] = {**TOON_TARGETS, **spec.get('targets', {})}
    base = make_human(spec)
    b, rig, kids = parts(base)
    rig.name = name; base.name = name + '.body'
    for k in kids: k.name = name + '.' + k.name.split('.', 1)[-1]
    if spec.get('skin_tex'): set_skin(base, spec['skin_tex'])
    if spec.get('hair_col'):
        for k in kids:
            if spec.get('hair') and spec['hair'] in k.name: tint(k, spec['hair_col'], keep=0.8)
    dress(kids, rules); eyes_fix(kids)
    toon_skin(base)
    for k in kids:
        n = k.name.lower()
        if 'eye' not in n and 'poly' not in n: toon_cloth(k)
        elif 'brow' not in n and 'lash' not in n: toon_eyes(k)
    for o in [base] + kids:
        if any(w in o.name.lower() for w in ('eye', 'lash', 'brow', 'poly')): continue
        for m in o.data.materials: toonify(m)
    caricature(rig, **spec.get('cari', {}))
    for o in [base] + kids: o.pass_index = 1   # máscara para el contorno en composición
    return rig

def apply_pose(rig, name, blend=None):
    for pb in rig.pose.bones: pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0, 0, 0)
    pose(rig, P[name])
