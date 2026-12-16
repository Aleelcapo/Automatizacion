"""Descarga modelos (m:nombre) y texturas (t:nombre) de Poly Haven (CC0) a public/ph.
Uso: python3 herramientas/polyhaven.py public/ph m:sofa_02 t:diagonal_parquet ..."""
import json, os, sys, urllib.request
op = urllib.request.build_opener(); op.addheaders = [("User-Agent", "curl/8.0")]; urllib.request.install_opener(op)
dest = sys.argv[1]
def get(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p):
        urllib.request.urlretrieve(u, p)
for name in sys.argv[2:]:
    kind, n = name.split(':')
    d = json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{n}'))
    if kind == 'm':
        g = d['gltf']['1k']['gltf']
        base = os.path.join(dest, n)
        get(g['url'], os.path.join(base, n + '.gltf'))
        for rel, f in g.get('include', {}).items():
            get(f['url'], os.path.join(base, rel))
    else:
        base = os.path.join(dest, 'tex', n)
        for mp in ('Diffuse', 'nor_gl', 'arm'):
            if mp in d and '1k' in d[mp]:
                f = d[mp]['1k'].get('jpg') or d[mp]['1k'].get('png')
                get(f['url'], os.path.join(base, mp + '.' + f['url'].rsplit('.', 1)[1]))
    print('ok', n, flush=True)
