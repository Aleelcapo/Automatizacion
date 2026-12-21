import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(__file__))
from humans import make_human
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils; addon_utils.enable('bl_ext.user_default.mpfb')
t = time.time()
spec = dict(gender=1.0, age=0.45, muscle=0.85, weight=0.55, height=0.4, skin='young_african_male', hair='short02',
            clothes=['elvs_crude_t-shirt_male', 'cortu_jeans_shorts', 'punkduck_running_shoes_01'])
h = make_human(spec)
print('BUILT', time.time() - t, h.name, [o.name for o in bpy.data.objects])
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
import mathutils
def look(o, p, tgt):
    o.location = p; d = mathutils.Vector(tgt) - mathutils.Vector(p); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
for name, (p, tg, lens) in {'face': ((0.25, -0.9, 1.65), (0, 0, 1.6), 70), 'body': ((0.8, -4.2, 1.1), (0, 0, 0.95), 50)}.items():
    look(cam, p, tg); cam.data.lens = lens
    if not bpy.data.lights:
        for nm, loc, en, col in [('key', (2, -3, 3), 400, (1, .95, .88)), ('rim', (-2, 2, 2.5), 300, (.7, .8, 1)), ('fill', (-2.5, -2.5, 1.5), 120, (1, 1, 1))]:
            L = bpy.data.objects.new(nm, bpy.data.lights.new(nm, 'AREA')); L.data.energy = en; L.data.size = 2; L.data.color = col; sc.collection.objects.link(L); look(L, loc, (0, 0, 1.3))
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.06, 0.1, 1)
    sc.render.filepath = f'/tmp/claude-0/s/545398606186/scratchpad/bl_{name}.png'
    t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', name, time.time() - t)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/claude-0/s/545398606186/scratchpad/promes_test.blend')
