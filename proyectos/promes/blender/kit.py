"""Utilidades de escena: materiales, primitivas, cámara, actores."""
import bpy, bmesh, math, os, random
from mathutils import Vector, Euler, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'tex')
rad = math.radians

def sstep(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def ease(u): u = max(0.0, min(1.0, u)); return 1 - (1 - u) ** 3
def lerp(a, b, k): return a + (b - a) * k
def lv(a, b, k): return Vector(a).lerp(Vector(b), k)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))

# ---------- materiales ----------
_mats = {}
def mat(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, emit=0.0, ecolor=None, image=None, scale=1.0, box=False, alpha=None, uv=False, img_emit=False):
    key = (name,)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if image:
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.join(TEX, image), check_existing=True)
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (scale, scale, scale) if not isinstance(scale, tuple) else scale
        if box:
            tex.projection = 'BOX'; tex.projection_blend = 0.2; nt.links.new(tc.outputs['Object'], mp.inputs[0])
        else:
            nt.links.new(tc.outputs['UV'], mp.inputs[0])
        nt.links.new(mp.outputs[0], tex.inputs[0])
        if color != (0.8, 0.8, 0.8):
            mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
            nt.links.new(tex.outputs[0], mul.inputs[6]); mul.inputs[7].default_value = (*color, 1); col_out = mul.outputs[2]
        else: col_out = tex.outputs[0]
        nt.links.new(col_out, b.inputs['Base Color'])
        if img_emit:
            nt.links.new(col_out, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    if emit and not img_emit:
        b.inputs['Emission Color'].default_value = (*(ecolor or color), 1); b.inputs['Emission Strength'].default_value = emit
    if alpha is not None: b.inputs['Alpha'].default_value = alpha
    _mats[key] = m; return m

def emit_mat(name, image=None, color=(1, 1, 1), strength=3.0, scale=1.0):
    """Material puramente emisivo (pantallas, neones, ventanas)."""
    if (name,) in _mats: return _mats[(name,)]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = strength
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, image), check_existing=True)
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale) if not isinstance(scale, tuple) else scale
        nt.links.new(tc.outputs['UV'], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0])
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
        nt.links.new(t.outputs[0], mul.inputs[6]); mul.inputs[7].default_value = (*color, 1); nt.links.new(mul.outputs[2], e.inputs[0])
    else: e.inputs[0].default_value = (*color, 1)
    nt.links.new(e.outputs[0], o.inputs[0]); _mats[(name,)] = m; return m

# ---------- primitivas ----------
def _fin(o, m, name):
    o.name = name or o.name
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o

def box(size, loc, m=None, rot=(0, 0, 0), name=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=[rad(a) for a in rot]); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2
    return _fin(o, m, name)

def plane(size, loc, m=None, rot=(0, 0, 0), name=None):
    """Plano con UV 0-1. rot en grados. size=(ancho, alto)."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=[rad(a) for a in rot]); o = bpy.context.object
    o.scale = (size[0], size[1], 1); bpy.ops.object.transform_apply(scale=True)
    return _fin(o, m, name)

def wall(size, loc, m=None, facing='-y', name=None):
    """Plano vertical que mira hacia 'facing'."""
    rots = {'-y': (90, 0, 0), '+y': (90, 0, 180), '+x': (90, 0, 90), '-x': (90, 0, -90)}
    return plane(size, loc, m, rots[facing], name)

def cyl(r, h, loc, m=None, rot=(0, 0, 0), verts=24, name=None, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=[rad(a) for a in rot], vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=[rad(a) for a in rot], vertices=verts)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return _fin(o, m, name)

def sph(r, loc, m=None, name=None, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2); o = bpy.context.object
    bpy.ops.object.shade_smooth(); return _fin(o, m, name)

def light(kind, loc, target=None, energy=100, color=(1, 1, 1), size=1.0, spot=45, name='L'):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = color
    if kind == 'AREA': L.size = size
    if kind in ('POINT', 'SPOT'): L.shadow_soft_size = size
    if kind == 'SPOT': L.spot_size = rad(spot); L.spot_blend = 0.4
    if kind == 'SUN': L.angle = rad(size)
    o = bpy.data.objects.new(name, L); bpy.context.scene.collection.objects.link(o); o.location = loc
    if target: aim(o, loc, target)
    return o

def aim(o, pos, tgt, roll=0.0):
    o.location = Vector(pos); d = Vector(tgt) - Vector(pos)
    q = d.to_track_quat('-Z', 'Y')
    if roll: q = q @ Euler((0, 0, roll)).to_quaternion()
    o.rotation_euler = q.to_euler()

def world(color=(0.02, 0.02, 0.03), strength=1.0, sky=None):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes['Background']; bg.inputs[1].default_value = strength
    if sky:  # degradado vertical (horizonte, cénit)
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs[2], ramp.inputs[0])
        ramp.color_ramp.elements[0].position = 0.5; ramp.color_ramp.elements[0].color = (*sky[0], 1)
        ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (*sky[1], 1)
        nt.links.new(ramp.outputs[0], bg.inputs[0])
    else: bg.inputs[0].default_value = (*color, 1)
    return w

def mesh_from(name, verts, faces, m=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o

# ---------- props ----------
def ball(loc=(0, 0, 0.11)):
    m = bpy.data.materials.get('ballm')
    if not m:
        m = bpy.data.materials.new('ballm'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 3.2
        tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], v.inputs[0])
        vc = nt.nodes.new('ShaderNodeTexVoronoi'); vc.inputs['Scale'].default_value = 3.2; nt.links.new(tc.outputs['Object'], vc.inputs[0])
        r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(vc.outputs['Color'], r.inputs[0])
        r.color_ramp.elements[0].position = 0.7; r.color_ramp.elements[0].color = (0.9, 0.9, 0.9, 1); r.color_ramp.elements[1].position = 0.72; r.color_ramp.elements[1].color = (0.02, 0.02, 0.02, 1)
        nt.links.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.35
    return sph(0.11, loc, m, 'ball')

def phone(screen_img, name='phone'):
    body = box((0.078, 0.009, 0.16), (0, 0, 0), mat('phonebody', (0.02, 0.02, 0.025), 0.3, 0.6), name=name, bevel=0.006)
    scr = wall((0.07, 0.15), (0, -0.0052, 0), emit_mat('scr_' + screen_img, screen_img, strength=1.6), '-y', name + '_scr')
    scr.parent = body
    return body

def trophy(loc):
    g = mat('gold', (1.0, 0.72, 0.2), 0.25, 1.0)
    parts = [cyl(0.09, 0.06, (0, 0, 0.03), g), cyl(0.03, 0.18, (0, 0, 0.15), g), cyl(0.14, 0.22, (0, 0, 0.35), g, r2=0.07 if False else None)]
    cup = cyl(0.15, 0.24, (0, 0, 0.36), g, r2=0.08, rot=(180, 0, 0))
    root = bpy.data.objects.new('trophy', None); bpy.context.scene.collection.objects.link(root)
    for p in parts[:2] + [cup]: p.parent = root
    bpy.data.objects.remove(parts[2]); root.location = loc
    return root

# ---------- actores ----------
from poses import P
from look import pose as _pose

def blend(a, b, k):
    out = {}
    for name in set(a) | set(b):
        x = a.get(name, (0, 0, 0)); y = b.get(name, (0, 0, 0))
        out[name] = tuple(lerp(x[i], y[i], k) for i in range(3))
    return out

def scale_pose(a, s): return {k: tuple(v * s for v in r) for k, r in a.items()}

class Actor:
    def __init__(self, rig): self.rig = rig; self.base = {}
    def at(self, x, y, rot_deg=0, z=0):
        self.rig.location = (x, y, z); self.rig.rotation_euler = (0, 0, rad(rot_deg)); return self
    def pose(self, d, t=0.0, breathe=1.0, talk=0.0):
        if isinstance(d, str): d = P[d]
        d = dict(d)
        # respiración / vida
        b = math.sin(t * 2.4) * breathe
        sp = d.get('spine03', (0, 0, 0)); d['spine03'] = (sp[0] + 1.2 * b, sp[1], sp[2])
        nk = d.get('head', (0, 0, 0)); d['head'] = (nk[0] + 1.5 * math.sin(t * 1.3) * breathe, nk[1] + 3 * math.sin(t * 0.7) * breathe, nk[2])
        if talk: d['jaw'] = (abs(math.sin(t * 11)) * 9 * talk, 0, 0)
        for pb in self.rig.pose.bones: pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0, 0, 0)
        _pose(self.rig, d)
        return self
    def run(self, t, speed=1.0, amp=1.0):
        k = (math.sin(t * 9 * speed) + 1) / 2
        d = scale_pose(blend(P['run'], P['run2'], k), amp)
        self.pose(d, t, breathe=0)
        return abs(math.cos(t * 9 * speed)) * 0.05 * amp
    def walk(self, t, extra=None):
        k = (math.sin(t * 6) + 1) / 2
        d = scale_pose(blend(P['run'], P['run2'], k), 0.45)
        if extra: d.update(extra)
        self.pose(d, t, breathe=0)
    def hand(self, side='L'):
        """Posición mundial aproximada de la palma."""
        bpy.context.view_layer.update()
        pb = self.rig.pose.bones['finger3-1.' + side]
        return self.rig.matrix_world @ pb.head
    def headpos(self):
        bpy.context.view_layer.update()
        return self.rig.matrix_world @ self.rig.pose.bones['head'].head
