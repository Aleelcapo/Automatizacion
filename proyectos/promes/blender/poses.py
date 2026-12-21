"""Biblioteca de poses (grados, euler XYZ local de cada hueso del rig 'default' de MPFB).
Calibrado con renders de prueba: brazo .L z- baja el brazo, x+ lo lleva adelante;
codo .L z- flexiona; columna/cuello x+ inclina adelante; pierna x- sube el muslo."""

def M(d):
    """Completa el lado .R espejando el .L (y, z cambian de signo)."""
    out = dict(d)
    for k, (x, y, z) in d.items():
        if k.endswith('.L') and k[:-2] + '.R' not in d: out[k[:-2] + '.R'] = (x, -y, -z)
    return out

STAND = M({'upperarm01.L': (-15, 0, -42), 'lowerarm01.L': (0, 0, -6)})
R_DOWN = {'upperarm01.R': (-15, 0, 42), 'lowerarm01.R': (0, 0, 6)}
P = {
 'stand': STAND,
 'proud': {**STAND, 'spine03': (-4, 0, 0), 'neck01': (-6, 0, 0)},
 'cross': {**M({'upperarm01.L': (40, 0, -50), 'lowerarm01.L': (0, 0, -125)}), 'upperarm01.R': (45, 0, 50), 'lowerarm01.R': (0, 0, 118), 'neck01': (-4, 0, 0)},
 'phone_look': {**R_DOWN, 'upperarm01.L': (25, 0, -50), 'lowerarm01.L': (0, 0, -105), 'neck01': (20, 0, 0), 'head': (10, 0, 0)},
 'two_phones': {**M({'upperarm01.L': (25, 0, -26), 'lowerarm01.L': (0, 0, -88)}), 'neck01': (6, 0, 0)},
 'cheer': {**M({'upperarm01.L': (0, 0, 100), 'lowerarm01.L': (0, 0, -20)}), 'spine03': (-8, 0, 0), 'neck01': (-14, 0, 0)},
 'point': {**R_DOWN, 'upperarm01.L': (45, 0, -10)},
 'sad': {**M({'upperarm01.L': (-5, 0, -44), 'lowerarm01.L': (0, 0, -10)}), 'spine03': (12, 0, 0), 'neck01': (18, 0, 0), 'head': (10, 0, 0)},
 'cuffed': {**M({'upperarm01.L': (-25, 0, -55), 'lowerarm01.L': (0, 25, -15)}), 'neck01': (12, 0, 0)},
 'sit': {**M({'upperleg01.L': (-80, 0, 2), 'lowerleg01.L': (85, 0, 0), 'upperarm01.L': (25, 0, -55), 'lowerarm01.L': (0, 0, -40)}),
         'spine03': (10, 0, 0), 'neck01': (12, 0, 0)},
 'sit_sad': {**M({'upperleg01.L': (-80, 0, 2), 'lowerleg01.L': (85, 0, 0), 'upperarm01.L': (30, 0, -55), 'lowerarm01.L': (0, 0, -55)}),
         'spine03': (22, 0, 0), 'neck01': (25, 0, 0), 'head': (12, 0, 0)},
 'kick': {**M({'upperarm01.L': (0, 0, -25)}), 'upperleg01.R': (-60, 0, 0), 'lowerleg01.R': (20, 0, 0), 'upperleg01.L': (15, 0, 0), 'spine03': (-8, 0, 0)},
 'run': {'upperarm01.L': (-35, 0, -55), 'upperarm01.R': (45, 0, 55), 'lowerarm01.L': (0, 0, -60), 'lowerarm01.R': (0, 0, 60),
         'upperleg01.L': (-40, 0, 0), 'lowerleg01.L': (50, 0, 0), 'upperleg01.R': (25, 0, 0), 'lowerleg01.R': (30, 0, 0), 'spine03': (10, 0, 0)},
 'run2': {'upperarm01.R': (-35, 0, 55), 'upperarm01.L': (45, 0, -55), 'lowerarm01.R': (0, 0, 60), 'lowerarm01.L': (0, 0, -60),
         'upperleg01.R': (-40, 0, 0), 'lowerleg01.R': (50, 0, 0), 'upperleg01.L': (25, 0, 0), 'lowerleg01.L': (30, 0, 0), 'spine03': (10, 0, 0)},
 'gavel': {**R_DOWN, 'upperarm01.L': (60, 0, -30), 'lowerarm01.L': (0, 0, -70)},
}
