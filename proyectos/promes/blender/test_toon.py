"""Prueba rápida del estilo animado: plano medio + primer plano en el estudio."""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import addon_utils
bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
import kit; from kit import aim, Actor
from sets import studio
from cast import build
from look import setup_outline_compositor
def setup_render(sc, samples):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.adaptive_threshold = 0.04; c.transmission_bounces = 2; c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.blur_glossy = 1.0
    sc.render.resolution_x = 576; sc.render.resolution_y = 1024; sc.render.resolution_percentage = 100
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = 0.0
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
    sc.render.film_transparent = False

OUT = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene; setup_render(sc, 6)
studio()
p = Actor(build('promes', 'casual')); p.at(-0.45, 0, 8); p.pose(__import__('poses').P['cross'])
j = Actor(build('judge', 'suit')); j.at(0.55, 0.3, -12); j.pose(__import__('poses').P['stand'])
setup_outline_compositor(sc, px=3)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.sensor_fit = 'VERTICAL'
for nm, pos, tgt, fov in [('a', (0.1, -4.2, 1.15), (0.05, 0, 1.0), 34), ('b', (-0.3, -1.25, 1.66), (-0.42, 0, 1.6), 22)]:
    bpy.context.view_layer.update(); aim(cam, pos, tgt); cam.data.angle = math.radians(fov)
    sc.render.filepath = os.path.join(OUT, f't_{nm}.jpg'); bpy.ops.render.render(write_still=True)
