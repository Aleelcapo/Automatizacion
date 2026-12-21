"""Materiales, contorno y poses para los humanos MPFB."""
import bpy, math, os
HERE = os.path.dirname(os.path.abspath(__file__))

def parts(base):
    """Devuelve (basemesh, rig, hijos) de un humano."""
    rig = base.parent
    kids = [o for o in bpy.data.objects if o.parent in (rig, base) and o.type == 'MESH' and o != base]
    return base, rig, kids

def set_skin(base, path):
    img = bpy.data.images.load(path, check_existing=True)
    for m in base.data.materials:
        for n in m.node_tree.nodes:
            if n.type == 'GROUP':
                for k in n.node_tree.nodes:
                    if k.type == 'TEX_IMAGE' and 'Diffuse' in k.name: k.image = img

def tint(obj, color, keep=0.3, rough=None, flat=False):
    """Recolorea un material conservando las arrugas de la textura."""
    for m in obj.data.materials:
        nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
        tex = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and 'diffuse' in n.name.lower()), None)
        rgb = nt.nodes.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*color, 1)
        if tex and not flat:
            bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(tex.outputs[0], bw.inputs[0])
            mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(bw.outputs[0], mr.inputs[0])
            mr.inputs[3].default_value = 1 - keep; mr.inputs[4].default_value = 1.0 + keep * 0.3
            mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'
            mul.inputs[0].default_value = 1.0
            nt.links.new(rgb.outputs[0], mul.inputs[6]); nt.links.new(mr.outputs[0], mul.inputs[7])
            nt.links.new(mul.outputs[2], bsdf.inputs['Base Color'])
        else:
            nt.links.new(rgb.outputs[0], bsdf.inputs['Base Color'])
        if rough is not None: bsdf.inputs['Roughness'].default_value = rough
        for l in list(nt.links):
            if l.to_node == bsdf and l.to_socket.name == 'Alpha': nt.links.remove(l)
        bsdf.inputs['Alpha'].default_value = 1.0

_OUT = None
def outline_mat(color=(0.92, 0.92, 0.9)):
    global _OUT
    if _OUT: return _OUT
    m = bpy.data.materials.new('outline'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1); em.inputs[1].default_value = 1.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); geo = nt.nodes.new('ShaderNodeNewGeometry')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs[0]); nt.links.new(em.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], o.inputs[0])
    m.shadow_method = 'NONE' if hasattr(m, 'shadow_method') else None
    _OUT = m; return m

def outline(obj, thick=0.006):
    """Contorno claro tipo 'casco invertido', como el video de referencia."""
    mat = outline_mat()
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('outline', 'SOLIDIFY'); mod.thickness = thick; mod.offset = 1
    mod.use_flip_normals = True; mod.use_rim = False; mod.material_offset = len(obj.data.materials) - 1
    obj.visible_shadow = True
    # que el contorno no haga sombra: lo resolvemos con ray visibility del objeto completo no; aceptable

def eyes_fix(objs):
    for o in objs:
        if 'low-poly' in o.name or 'eye' in o.name.lower() and 'brow' not in o.name.lower() and 'lash' not in o.name.lower():
            for m in o.data.materials:
                b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
                b.inputs['Roughness'].default_value = 0.15
                b.inputs['Coat Weight'].default_value = 0.6 if 'Coat Weight' in b.inputs else 0

# ---------- poses ----------
def pose(rig, d, frame=None):
    """d: {hueso: (x, y, z) grados, euler XYZ local}."""
    for name, rot in d.items():
        pb = rig.pose.bones.get(name)
        if not pb: continue
        pb.rotation_mode = 'XYZ'; pb.rotation_euler = [math.radians(a) for a in rot]
        if frame is not None: pb.keyframe_insert('rotation_euler', frame=frame)

def mirror(d):
    out = dict(d)
    for k, (x, y, z) in d.items():
        if k.endswith('.L'): out[k[:-2] + '.R'] = (x, -y, -z)
    return out

KUWA = 9
def setup_outline_compositor(scene, px=3, color=(0.97, 0.96, 0.93)):
    """Contorno claro alrededor de la silueta de los personajes (pass_index=1), en composición."""
    scene.view_layers[0].use_pass_object_index = True
    scene.use_nodes = True; nt = scene.node_tree; nt.nodes.clear()
    rl = nt.nodes.new('CompositorNodeRLayers'); comp = nt.nodes.new('CompositorNodeComposite')
    idm = nt.nodes.new('CompositorNodeIDMask'); idm.index = 1; idm.use_antialiasing = True
    nt.links.new(rl.outputs['IndexOB'], idm.inputs[0])
    dil = nt.nodes.new('CompositorNodeDilateErode'); dil.mode = 'DISTANCE'; dil.distance = px
    nt.links.new(idm.outputs[0], dil.inputs[0])
    blur = nt.nodes.new('CompositorNodeBlur'); blur.size_x = blur.size_y = 1; nt.links.new(dil.outputs[0], blur.inputs[0])
    sub = nt.nodes.new('CompositorNodeMath'); sub.operation = 'SUBTRACT'; sub.use_clamp = True
    nt.links.new(blur.outputs[0], sub.inputs[0]); nt.links.new(idm.outputs[0], sub.inputs[1])
    mix = nt.nodes.new('CompositorNodeMixRGB'); mix.inputs[2].default_value = (*color, 1)
    # estilo animado: filtro pictórico (Kuwahara) solo sobre los personajes y colores más saturados
    kw = nt.nodes.new('CompositorNodeKuwahara'); kw.variation = 'ANISOTROPIC'
    if 'Size' in kw.inputs: kw.inputs['Size'].default_value = KUWA
    else: kw.size = KUWA
    nt.links.new(rl.outputs['Image'], kw.inputs[0])
    km = nt.nodes.new('CompositorNodeMixRGB'); nt.links.new(idm.outputs[0], km.inputs[0])
    nt.links.new(rl.outputs['Image'], km.inputs[1]); nt.links.new(kw.outputs[0], km.inputs[2])
    hs = nt.nodes.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.08
    nt.links.new(km.outputs[0], hs.inputs['Image'])
    nt.links.new(sub.outputs[0], mix.inputs[0]); nt.links.new(hs.outputs[0], mix.inputs[1])
    nt.links.new(mix.outputs[0], comp.inputs[0])
    return mix


# ---------- estilo animado (como el video de referencia) ----------
def toon_skin(base, sat=1.12, val=1.1, flatten=0.7):
    """Piel lisa y saturada: reemplaza el material realista de MakeHuman por textura + principled simple."""
    for m in base.data.materials:
        nt = m.node_tree; grp = next((n for n in nt.nodes if n.type == 'GROUP'), None)
        if not grp: continue
        img = next((k.image for k in grp.node_tree.nodes if k.type == 'TEX_IMAGE' and 'Diffuse' in k.name and k.image), None)
        if not img: continue
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img
        # aplanar: mezclar con el color medio de la piel, pero conservar zonas oscuras (barba, cejas)
        import numpy as np
        px = np.empty(len(img.pixels), dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(-1, 4)[::7, :3]
        lum = px.mean(1); sk = px[(lum > np.percentile(lum, 35)) & (lum < np.percentile(lum, 90))].mean(0)
        flat = nt.nodes.new('ShaderNodeRGB'); flat.outputs[0].default_value = (*sk, 1)
        bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(tx.outputs[0], bw.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(bw.outputs[0], mr.inputs[0])
        L = float(sk @ np.array([0.2126, 0.7152, 0.0722]))
        mr.inputs[1].default_value = L * 0.45; mr.inputs[2].default_value = L * 0.8
        mr.inputs[3].default_value = 0.0; mr.inputs[4].default_value = flatten
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(mr.outputs[0], mx.inputs[0])
        nt.links.new(tx.outputs[0], mx.inputs[6]); nt.links.new(flat.outputs[0], mx.inputs[7])
        hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val
        nt.links.new(mx.outputs[2], hs.inputs['Color'])
        b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(hs.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.72
        if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.3
        nt.links.new(b.outputs[0], out.inputs[0])

def toon_cloth(obj):
    """Ropa plana: sin mapas de normales (arrugas) y mate."""
    for m in obj.data.materials:
        if not m or not m.node_tree: continue
        nt = m.node_tree
        for l in list(nt.links):
            if l.to_socket.name in ('Normal', 'Coat Normal'): nt.links.remove(l)
        for b in nt.nodes:
            if b.type == 'BSDF_PRINCIPLED':
                b.inputs['Roughness'].default_value = max(0.7, b.inputs['Roughness'].default_value)
                if 'Sheen Weight' in b.inputs: b.inputs['Sheen Weight'].default_value = 0

def caricature(rig, head=1.28, hand=1.3, foot=1.12, neck=1.08):
    """Proporciones de personaje animado: cabeza, manos y pies más grandes."""
    for n, s in (('head', head), ('wrist.L', hand), ('wrist.R', hand), ('foot.L', foot), ('foot.R', foot),
                 ('neck01', neck)):
        pb = rig.pose.bones.get(n)
        if pb: pb.scale = (s, s, s)


def toonify(m, diff=0.78, size=0.62, smooth=0.18, rim=0.22):
    """Sombreado tipo dibujo: Toon BSDF (sombras por bandas) + brillo de borde, mezclado con el principled."""
    if not m or not m.node_tree: return
    nt = m.node_tree; out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED' and n.outputs[0].is_linked), None)
    if not out or not b: return
    for l in list(b.inputs['Alpha'].links): nt.links.remove(l)
    b.inputs['Alpha'].default_value = 1.0
    bc = b.inputs['Base Color']; src = bc.links[0].from_socket if bc.is_linked else None
    toon = nt.nodes.new('ShaderNodeBsdfToon'); toon.component = 'DIFFUSE'
    toon.inputs['Size'].default_value = size; toon.inputs['Smooth'].default_value = smooth
    if src: nt.links.new(src, toon.inputs['Color'])
    else: toon.inputs['Color'].default_value = bc.default_value
    mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = diff
    nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(toon.outputs[0], mx.inputs[2])
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    cr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(lw.outputs['Facing'], cr.inputs[0])
    cr.inputs[1].default_value = 0.55; cr.inputs[2].default_value = 0.8; cr.inputs[4].default_value = rim
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1.0, 0.92, 0.8, 1)
    ad = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(cr.outputs[0], ad.inputs[0])
    nt.links.new(mx.outputs[0], ad.inputs[1]); nt.links.new(em.outputs[0], ad.inputs[2])
    nt.links.new(ad.outputs[0], out.inputs['Surface'])

def toon_eyes(obj):
    """Ojos de dibujo: sin venas ni rojo, blanco limpio e iris oscuro."""
    for m in obj.data.materials:
        nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
        tex = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image), None)
        if not tex: continue
        bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(tex.outputs[0], bw.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(bw.outputs[0], mr.inputs[0])
        mr.inputs[1].default_value = 0.3; mr.inputs[2].default_value = 0.45; mr.inputs[3].default_value = 0.03; mr.inputs[4].default_value = 0.95
        nt.links.new(mr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.1
