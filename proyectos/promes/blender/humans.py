"""Creación de personajes con MPFB (MakeHuman para Blender)."""
import bpy, os
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
D = LocationService.get_user_data()

def asset(kind, name, ext):
    p = os.path.join(D, kind, name, name + ext)
    if os.path.exists(p): return p
    for root, _, files in os.walk(os.path.join(D, kind, name)):
        for f in files:
            if f.endswith(ext): return os.path.join(root, f)
    raise FileNotFoundError(kind + '/' + name)

def make_human(spec):
    info = HumanService._create_default_human_info_dict()
    ph = info['phenotype']
    for k in ['gender', 'age', 'muscle', 'weight', 'proportions', 'height']:
        if k in spec: ph[k] = spec[k]
    ph['race'] = spec.get('race', {'african': 1.0, 'asian': 0.0, 'caucasian': 0.0})
    info['rig'] = spec.get('rig', 'default')
    info['skin_mhmat'] = asset('skins', spec['skin'], '.mhmat')
    info['skin_material_type'] = 'ENHANCED_SSS' if spec.get('sss') else 'ENHANCED'
    info['eyes'] = asset('eyes', 'low-poly', '.mhclo') if os.path.isdir(os.path.join(D, 'eyes', 'low-poly')) else ''
    info['eyebrows'] = asset('eyebrows', spec.get('eyebrows', 'eyebrow001'), '.mhclo')
    info['eyelashes'] = asset('eyelashes', spec.get('eyelashes', 'eyelashes01'), '.mhclo')
    if spec.get('hair'): info['hair'] = asset('hair', spec['hair'], '.mhclo')
    info['teeth'] = ''
    info['clothes'] = [asset('clothes', c, '.mhclo') for c in spec.get('clothes', [])]
    info['targets'] = [{'target': t, 'value': v} for t, v in spec.get('targets', {}).items()]
    st = HumanService.get_default_deserialization_settings()
    st['subdiv_levels'] = spec.get('subdiv', 1)
    basemesh = HumanService.deserialize_from_dict(info, st)
    return basemesh
