// Carga del boxeador (GLB riggeado) y poses por dirección de huesos.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { toonMaterial } from './toon';

export const CHAR_LAYER = 1;

export type Boxer = {
  root: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  rest: Record<string, THREE.Quaternion>;
  meshes: THREE.Mesh[];
  height: number;
};

const _cache: Record<string, Promise<THREE.Object3D>> = {};
export async function loadBoxer(url: string): Promise<Boxer> {
  if (!_cache[url]) _cache[url] = new GLTFLoader().loadAsync(url).then((g) => g.scene);
  const root = SkeletonUtils.clone(await _cache[url]);
  const bones: Record<string, THREE.Bone> = {};
  const meshes: THREE.Mesh[] = [];
  root.traverse((o: any) => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) {
      meshes.push(o);
      const src = o.material as THREE.MeshStandardMaterial;
      const name = (src.name || '').toLowerCase();
      const map = src.map ?? null;
      if (map) map.colorSpace = THREE.SRGBColorSpace;
      let m: THREE.Material;
      if (name.startsWith('skin')) m = toonMaterial({ map, spec: 0.55, shininess: 16, rim: 0.4, shadeTint: 0x8a4a48 });
      else if (name.startsWith('glove')) m = toonMaterial({ color: src.color, spec: 1.6, shininess: 26, rim: 0.3, shadeTint: 0x5a1020 });
      else if (name.startsWith('cuff')) m = toonMaterial({ color: src.color, spec: 0.3, rim: 0.2 });
      else if (name.startsWith('shirt')) m = toonMaterial({ map, spec: 0.35, shininess: 12, rim: 0.3, shadeTint: 0x6a6a90 });
      else if (name.startsWith('socks')) m = toonMaterial({ map, spec: 0.4, shininess: 14, rim: 0.2, shadeTint: 0x6a6a90 });
      else if (name.startsWith('pants')) m = toonMaterial({ color: src.color, spec: 0.3, rim: 0.2, shadeTint: 0x505070 });
      else if (name.startsWith('trunks')) m = toonMaterial({ map, spec: 0.5, shininess: 14, rim: 0.25, shadeTint: 0x6a6a8a });
      else if (name.startsWith('boots')) m = toonMaterial({ color: src.color, spec: 0.6, rim: 0.2, shadeTint: 0x6a6a8a });
      else if (name.startsWith('hair')) m = toonMaterial({ color: 0x1a1210, spec: 0.25, shininess: 10, rim: 0.12 });
      else if (name.startsWith('brow')) m = toonMaterial({ color: 0x120c0a, map: src.map ?? null, alphaTest: 0.35, rim: 0 });
      else if (name.startsWith('eye')) m = new THREE.MeshBasicMaterial({ map });
      else m = toonMaterial({ color: src.color, map });
      (m as any).userData.role = name;
      o.material = m;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      o.layers.enable(CHAR_LAYER);
    }
  });
  const rest: Record<string, THREE.Quaternion> = {};
  for (const [k, b] of Object.entries(bones)) rest[k] = b.quaternion.clone();
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  return { root, bones, rest, meshes, height: box.max.y - box.min.y };
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

/** Orienta un hueso para que apunte (hacia su hijo) en la dirección dada, en el espacio del personaje. */
export function aimBone(bx: Boxer, name: string, child: string, dirLocal: THREE.Vector3) {
  const b = bx.bones[name], c = bx.bones[child];
  if (!b || !c) return;
  bx.root.updateMatrixWorld(true);
  const p = b.getWorldPosition(_v1), q = c.getWorldPosition(_v2);
  const cur = q.sub(p).normalize();
  const want = dirLocal.clone().normalize().applyQuaternion(bx.root.getWorldQuaternion(_q2));
  const delta = new THREE.Quaternion().setFromUnitVectors(cur, want);
  const bw = b.getWorldQuaternion(new THREE.Quaternion());
  const pw = b.parent!.getWorldQuaternion(new THREE.Quaternion());
  const nw = delta.multiply(bw);
  b.quaternion.copy(pw.invert().multiply(nw));
  b.updateMatrixWorld(true);
}

/** Gira un hueso sobre su propio eje (torsión) en grados. */
export function twistBone(bx: Boxer, name: string, deg: number) {
  const b = bx.bones[name]; if (!b) return;
  _q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg));
  b.quaternion.multiply(_q);
}

export function resetPose(bx: Boxer) {
  for (const [k, q] of Object.entries(bx.rest)) bx.bones[k].quaternion.copy(q);
}

export type PoseDirs = Record<string, [string, [number, number, number]]>;

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Personaje mirando a +Z; su izquierda es +X.
export const POSES: Record<string, PoseDirs> = {
  guard: {
    spine_01: ['spine_02', [0, 1, 0.1]],
    spine_02: ['spine_03', [0, 1, 0.16]],
    spine_03: ['neck_01', [0, 1, 0.24]],
    neck_01: ['head', [0, 1, 0.34]],
    upperarm_l: ['lowerarm_l', [0.16, -0.8, 0.58]],
    lowerarm_l: ['hand_l', [-0.38, 0.74, 0.56]],
    upperarm_r: ['lowerarm_r', [-0.2, -0.88, 0.42]],
    lowerarm_r: ['hand_r', [0.46, 0.82, 0.34]],
    thigh_l: ['calf_l', [0.16, -0.8, 0.56]],
    calf_l: ['foot_l', [0.1, -0.95, -0.24]],
    thigh_r: ['calf_r', [-0.2, -0.92, 0.18]],
    calf_r: ['foot_r', [-0.12, -0.82, -0.56]],
  },
};

export function applyPose(bx: Boxer, dirs: PoseDirs) {
  resetPose(bx);
  for (const [bone, [child, d]] of Object.entries(dirs)) aimBone(bx, bone, child, V(...d));
  // manos siguiendo el antebrazo, muñeca un poco cerrada
  for (const s of ['l', 'r']) {
    const lo = bx.bones['lowerarm_' + s], h = bx.bones['hand_' + s];
    if (lo && h) h.quaternion.copy(bx.rest['hand_' + s]);
  }
  bx.root.updateMatrixWorld(true);
}

/** Apoya los pies en el piso (y=0). */
export function groundFeet(bx: Boxer) {
  bx.root.updateMatrixWorld(true);
  let minY = Infinity;
  for (const n of ['ball_l', 'ball_r', 'foot_l', 'foot_r']) {
    const b = bx.bones[n]; if (b) minY = Math.min(minY, b.getWorldPosition(_v1).y);
  }
  bx.root.position.y -= minY - 0.045;
  bx.root.updateMatrixWorld(true);
}
