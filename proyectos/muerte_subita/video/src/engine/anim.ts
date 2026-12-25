// Animación por poses clave: cada pose se define por direcciones de huesos (espacio del personaje,
// mirando a +Z, su izquierda es +X); se calcula una vez a cuaterniones y se mezcla con slerp.
import * as THREE from 'three';
import { Boxer, POSES as BOX_POSES, PoseDirs, applyPose } from './boxer';

type D = [number, number, number];
const SP = (a: D, b: D, c: D, n: D): Partial<PoseDirs> => ({
  spine_01: ['spine_02', a], spine_02: ['spine_03', b], spine_03: ['neck_01', c], neck_01: ['head', n],
});
const ARM = (s: 'l' | 'r', up: D, lo: D): Partial<PoseDirs> => ({
  ['upperarm_' + s]: ['lowerarm_' + s, up], ['lowerarm_' + s]: ['hand_' + s, lo],
});
const LEG = (s: 'l' | 'r', th: D, ca: D): Partial<PoseDirs> => ({
  ['thigh_' + s]: ['calf_' + s, th], ['calf_' + s]: ['foot_' + s, ca],
});
const P = (...parts: Partial<PoseDirs>[]) => Object.assign({}, ...parts) as PoseDirs;
const UP = SP([0, 1, 0], [0, 1, 0.02], [0, 1, 0.04], [0, 1, 0.08]);

export const POSES: Record<string, PoseDirs> = {
  ...BOX_POSES,
  stand: P(UP, ARM('l', [0.2, -1, 0.02], [0.12, -1, 0.1]), ARM('r', [-0.2, -1, 0.02], [-0.12, -1, 0.1]),
    LEG('l', [0.07, -1, 0], [0.03, -1, -0.02]), LEG('r', [-0.07, -1, 0], [-0.03, -1, -0.02])),
  proud: P(SP([0, 1, -0.03], [0, 1, -0.02], [0, 1, 0], [0, 1, 0.02]), ARM('l', [0.35, -0.9, 0.1], [0.05, -0.6, 0.8]), ARM('r', [-0.35, -0.9, 0.1], [-0.05, -0.6, 0.8]),
    LEG('l', [0.12, -1, 0], [0.06, -1, -0.02]), LEG('r', [-0.12, -1, 0], [-0.06, -1, -0.02])),
  cross: P(UP, ARM('l', [0.28, -0.9, 0.35], [-0.95, 0.12, 0.32]), ARM('r', [-0.28, -0.9, 0.38], [0.95, 0.22, 0.26]),
    LEG('l', [0.12, -1, 0], [0.06, -1, -0.02]), LEG('r', [-0.12, -1, 0], [-0.06, -1, -0.02])),
  run_a: P(SP([0, 1, 0.12], [0, 1, 0.2], [0, 1, 0.24], [0, 1, 0.2]),
    ARM('l', [0.18, -0.75, -0.6], [0.05, 0.25, 0.97]), ARM('r', [-0.18, -0.7, 0.7], [-0.15, 0.7, 0.7]),
    LEG('l', [0.05, -0.55, 0.84], [0.02, -0.95, -0.3]), LEG('r', [-0.05, -0.85, -0.52], [0, -0.45, -0.89])),
  run_b: P(SP([0, 1, 0.12], [0, 1, 0.2], [0, 1, 0.24], [0, 1, 0.2]),
    ARM('l', [0.18, -0.7, 0.7], [0.15, 0.7, 0.7]), ARM('r', [-0.18, -0.75, -0.6], [-0.05, 0.25, 0.97]),
    LEG('l', [0.05, -0.85, -0.52], [0, -0.45, -0.89]), LEG('r', [-0.05, -0.55, 0.84], [-0.02, -0.95, -0.3])),
  walk_a: P(SP([0, 1, 0.03], [0, 1, 0.05], [0, 1, 0.06], [0, 1, 0.08]),
    ARM('l', [0.2, -0.95, -0.25], [0.1, -0.8, 0.3]), ARM('r', [-0.2, -0.95, 0.28], [-0.1, -0.7, 0.55]),
    LEG('l', [0.06, -0.92, 0.4], [0.03, -1, 0.05]), LEG('r', [-0.06, -0.95, -0.3], [0, -0.85, -0.5])),
  walk_b: P(SP([0, 1, 0.03], [0, 1, 0.05], [0, 1, 0.06], [0, 1, 0.08]),
    ARM('l', [0.2, -0.95, 0.28], [0.1, -0.7, 0.55]), ARM('r', [-0.2, -0.95, -0.25], [-0.1, -0.8, 0.3]),
    LEG('l', [0.06, -0.95, -0.3], [0, -0.85, -0.5]), LEG('r', [-0.06, -0.92, 0.4], [-0.03, -1, 0.05])),
  // volea de zurda: carga, impacto, seguimiento
  kick_wind: P(SP([0, 1, 0.05], [0, 1, 0.02], [0, 1, 0], [0, 1, 0.15]),
    ARM('l', [0.6, -0.6, -0.5], [0.4, -0.3, 0.85]), ARM('r', [-0.85, -0.45, 0.25], [-0.6, -0.2, 0.75]),
    LEG('l', [0.12, -0.75, -0.65], [0.05, -0.1, -1]), LEG('r', [-0.08, -0.97, 0.15], [-0.04, -1, -0.12])),
  kick_hit: P(SP([0, 1, -0.18], [0, 1, -0.12], [0, 1, -0.05], [0, 1, 0.22]),
    ARM('l', [0.85, -0.3, -0.4], [0.7, 0.1, 0.6]), ARM('r', [-0.9, -0.1, 0.3], [-0.6, 0.3, 0.7]),
    LEG('l', [0.08, -0.25, 0.97], [0.05, -0.1, 1]), LEG('r', [-0.08, -0.97, 0.12], [-0.05, -1, -0.1])),
  kick_follow: P(SP([0, 1, -0.1], [0, 1, -0.05], [0, 1, 0], [0, 1, 0.2]),
    ARM('l', [0.8, -0.4, -0.3], [0.6, 0.2, 0.7]), ARM('r', [-0.8, -0.3, 0.4], [-0.5, 0.4, 0.75]),
    LEG('l', [0.0, 0.35, 0.94], [0.0, 0.2, 0.98]), LEG('r', [-0.08, -0.97, 0.12], [-0.05, -1, -0.1])),
  cheer: P(SP([0, 1, -0.06], [0, 1, -0.08], [0, 1, -0.08], [0, 1, -0.1]),
    ARM('l', [0.55, 0.82, 0.12], [0.35, 0.92, 0.15]), ARM('r', [-0.55, 0.82, 0.12], [-0.35, 0.92, 0.15]),
    LEG('l', [0.15, -1, 0.05], [0.08, -1, -0.02]), LEG('r', [-0.15, -1, 0.05], [-0.08, -1, -0.02])),
  trophy: P(SP([0, 1, -0.06], [0, 1, -0.08], [0, 1, -0.08], [0, 1, -0.16]),
    ARM('l', [0.38, 0.9, 0.18], [-0.45, 0.85, 0.25]), ARM('r', [-0.38, 0.9, 0.18], [0.45, 0.85, 0.25]),
    LEG('l', [0.15, -1, 0.05], [0.08, -1, -0.02]), LEG('r', [-0.15, -1, 0.05], [-0.08, -1, -0.02])),
  // desplome: se agacha (manos en las rodillas), cae de rodillas, queda tendido
  bend: P(SP([0, 0.75, 0.66], [0, 0.6, 0.8], [0, 0.55, 0.84], [0, 0.4, 0.92]),
    ARM('l', [0.22, -0.55, 0.8], [0.05, -0.9, 0.45]), ARM('r', [-0.22, -0.55, 0.8], [-0.05, -0.9, 0.45]),
    LEG('l', [0.1, -0.9, 0.42], [0.05, -0.95, -0.3]), LEG('r', [-0.1, -0.9, 0.42], [-0.05, -0.95, -0.3])),
  kneel: P(SP([0, 1, 0.15], [0, 0.95, 0.3], [0, 0.9, 0.42], [0, 0.6, 0.8]),
    ARM('l', [0.18, -0.95, 0.25], [0.08, -0.95, 0.3]), ARM('r', [-0.18, -0.95, 0.25], [-0.08, -0.95, 0.3]),
    LEG('l', [0.1, -0.98, 0.15], [0.02, -0.08, -1]), LEG('r', [-0.1, -0.98, 0.15], [-0.02, -0.08, -1])),
  lie: P(SP([0, 1, 0], [0, 1, 0], [0, 1, 0], [0.2, 1, -0.1]),
    ARM('l', [0.55, -0.83, 0.0], [0.4, -0.9, 0.1]), ARM('r', [-0.3, -0.95, 0.0], [-0.2, -0.97, 0.1]),
    LEG('l', [0.12, -1, 0], [0.08, -1, 0.05]), LEG('r', [-0.05, -1, 0.1], [-0.05, -0.95, -0.25])),
  lie_back: P(SP([0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]),
    ARM('l', [0.25, -0.97, 0.0], [0.2, -0.98, 0.0]), ARM('r', [-0.25, -0.97, 0.0], [-0.2, -0.98, 0.0]),
    LEG('l', [0.06, -1, 0], [0.04, -1, 0]), LEG('r', [-0.06, -1, 0], [-0.04, -1, 0])),
  sit: P(SP([0, 1, 0.05], [0, 1, 0.1], [0, 1, 0.12], [0, 1, 0.15]),
    ARM('l', [0.15, -0.8, 0.55], [0.0, -0.35, 0.95]), ARM('r', [-0.15, -0.8, 0.55], [0.0, -0.35, 0.95]),
    LEG('l', [0.15, -0.02, 1], [0.05, -1, 0.08]), LEG('r', [-0.15, -0.02, 1], [-0.05, -1, 0.08])),
  sit_slump: P(SP([0, 0.85, 0.5], [0, 0.7, 0.72], [0, 0.6, 0.8], [0, 0.2, 0.98]),
    ARM('l', [0.12, -0.65, 0.75], [0.02, -0.9, 0.45]), ARM('r', [-0.12, -0.65, 0.75], [-0.02, -0.9, 0.45]),
    LEG('l', [0.15, -0.02, 1], [0.05, -1, 0.08]), LEG('r', [-0.15, -0.02, 1], [-0.05, -1, 0.08])),
  medic_kneel: P(SP([0, 0.9, 0.42], [0, 0.75, 0.66], [0, 0.65, 0.76], [0, 0.4, 0.92]),
    ARM('l', [0.15, -0.55, 0.82], [-0.05, -0.75, 0.66]), ARM('r', [-0.15, -0.55, 0.82], [0.05, -0.75, 0.66]),
    LEG('l', [0.15, 0.0, 1], [0.05, -1, 0.05]), LEG('r', [-0.12, -0.98, 0.1], [-0.02, -0.08, -1])),
  point: P(UP, ARM('l', [0.2, -1, 0.02], [0.12, -1, 0.1]), ARM('r', [-0.3, 0.1, 0.95], [-0.25, 0.15, 0.96]),
    LEG('l', [0.07, -1, 0], [0.03, -1, -0.02]), LEG('r', [-0.07, -1, 0], [-0.03, -1, -0.02])),
};

const _qcache = new WeakMap<Boxer, Record<string, Record<string, THREE.Quaternion>>>();

/** Cuaterniones locales de una pose (calculados una vez por personaje). */
export function poseQuats(bx: Boxer, name: string) {
  let c = _qcache.get(bx); if (!c) { c = {}; _qcache.set(bx, c); }
  if (!c[name]) {
    const saved = { rx: bx.root.rotation.clone(), p: bx.root.position.clone() };
    bx.root.rotation.set(0, 0, 0); bx.root.position.set(0, 0, 0); bx.root.updateMatrixWorld(true);
    applyPose(bx, POSES[name]);
    const q: Record<string, THREE.Quaternion> = {};
    for (const [k, b] of Object.entries(bx.bones)) q[k] = b.quaternion.clone();
    c[name] = q;
    bx.root.rotation.copy(saved.rx); bx.root.position.copy(saved.p);
  }
  return c[name];
}

export const ease = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Mezcla entre dos poses (k 0..1). */
export function blendPose(bx: Boxer, a: string, b: string, k: number) {
  const qa = poseQuats(bx, a), qb = poseQuats(bx, b);
  for (const [n, bone] of Object.entries(bx.bones)) {
    if (qa[n] && qb[n]) bone.quaternion.copy(qa[n]).slerp(qb[n], k);
  }
}

/** Secuencia de poses clave: [[t, pose], ...] en segundos; mezcla suavizada entre claves. */
export function keyPose(bx: Boxer, keys: [number, string][], t: number) {
  if (t <= keys[0][0]) return blendPose(bx, keys[0][1], keys[0][1], 0);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return blendPose(bx, a, b, ease(clamp01((t - t0) / (t1 - t0))));
  }
  const last = keys[keys.length - 1][1]; blendPose(bx, last, last, 0);
}

/** Ciclo de carrera / caminata. */
export function cycle(bx: Boxer, a: string, b: string, t: number, hz: number) {
  const ph = (Math.sin(t * Math.PI * 2 * hz) + 1) / 2; blendPose(bx, a, b, ease(ph));
  return Math.abs(Math.cos(t * Math.PI * 2 * hz)); // rebote
}

/** Torsión de cabeza / torso extra (grados) sobre la pose actual. */
export function addRot(bx: Boxer, bone: string, x: number, y: number, z: number) {
  const b = bx.bones[bone]; if (!b) return;
  const e = new THREE.Euler(THREE.MathUtils.degToRad(x), THREE.MathUtils.degToRad(y), THREE.MathUtils.degToRad(z));
  b.quaternion.multiply(new THREE.Quaternion().setFromEuler(e));
}

const _box = new THREE.Box3(), _bb = new THREE.Box3();
/** Apoya el personaje en el piso usando la malla deformada (sirve para parado, arrodillado o tendido). */
export function ground(bx: Boxer, floorY = 0) {
  bx.root.updateMatrixWorld(true);
  _box.makeEmpty();
  for (const m of bx.meshes) {
    const sm = m as THREE.SkinnedMesh;
    if ((sm as any).isSkinnedMesh) { sm.computeBoundingBox(); _bb.copy(sm.boundingBox!).applyMatrix4(sm.matrixWorld); _box.union(_bb); }
  }
  if (_box.isEmpty()) return;
  bx.root.position.y += floorY - _box.min.y;
  bx.root.updateMatrixWorld(true);
}
