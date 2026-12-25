// Plan de tomas de "La muerte súbita" (Antonio Puerta). Todo es función del tiempo (segundos).
import * as THREE from 'three';
import { Boxer } from './engine/boxer';
import { blendPose, keyPose, cycle, ground, addRot, ease, clamp01 } from './engine/anim';
import { Stadium, followShadow } from './engine/stadium';
import { Room, trophy } from './engine/rooms';
import { Star, Sparks, Confetti } from './engine/fx';

export type EnvName = 'stadium' | 'locker' | 'hospital';
export type Env = {
  scene: THREE.Scene; actors: Record<string, Boxer>; blobs: Record<string, THREE.Mesh>;
  st?: Stadium; room?: Room; star: Star; star2: Star; sparks: Sparks; confetti?: Confetti; extra: Record<string, any>;
};
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; blur?: number };
export type Shot = { id: string; a: number; b: number; env: EnvName; frame: (e: Env, lt: number, t: number, u: number) => Cam };

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const LV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;

function show(e: Env, names: string[]) {
  for (const [n, a] of Object.entries(e.actors)) { a.root.visible = names.includes(n); if (e.blobs[n]) e.blobs[n].visible = names.includes(n); }
}
function place(e: Env, n: string, x: number, z: number, rotDeg: number, fall = 0, floorY = 0) {
  const a = e.actors[n]; a.root.rotation.order = 'YXZ';
  a.root.rotation.set(fall * D2R, rotDeg * D2R, 0); a.root.position.set(x, 0, z);
  ground(a, floorY);
  const b = e.blobs[n]; if (b) { b.position.set(x, floorY + 0.006, z); b.visible = a.root.visible && fall === 0; }
  return a;
}
const handMid = (a: Boxer) => {
  const l = a.bones.hand_l.getWorldPosition(new THREE.Vector3()), r = a.bones.hand_r.getWorldPosition(new THREE.Vector3());
  return l.add(r).multiplyScalar(0.5);
};
const footPos = (a: Boxer, s: 'l' | 'r') => a.bones['ball_' + s].getWorldPosition(new THREE.Vector3());
const cam = (p0: THREE.Vector3, p1: THREE.Vector3, l0: THREE.Vector3, l1: THREE.Vector3, fov: number, u: number, roll = 0): Cam =>
  ({ pos: LV(p0, p1, ease(u)), look: LV(l0, l1, ease(u)), fov, roll });
/** Parábola de la pelota entre dos puntos. */
const arc = (p0: THREE.Vector3, p1: THREE.Vector3, h: number, k: number) => LV(p0, p1, k).add(V3(0, 4 * h * k * (1 - k), 0));
function ballAt(e: Env, p: THREE.Vector3, spin = 0) { const b = e.st!.ball; b.visible = true; b.position.copy(p); b.rotation.set(spin, spin * 0.6, 0); }
function stadiumMood(e: Env, mode: 'full' | 'empty' | 'tense') {
  const st = e.st!; const empty = mode === 'empty';
  st.crowd.visible = !empty; st.flashes.visible = !empty;
  st.key.intensity = empty ? 0.35 : mode === 'tense' ? 1.8 : 2.2;
  for (const g of st.glows) g.visible = !empty;
  if (e.extra.spot) e.extra.spot.visible = empty;
  if (e.extra.hemi) e.extra.hemi.intensity = empty ? 0.12 : 0.55;
  e.scene.background = new THREE.Color(empty ? 0x020204 : 0x06070c);
}
function flashPulse(e: Env, k: number) { (e.st!.flashes.material as THREE.PointsMaterial).size = 1.6 + k * 2.5; }

const KICKS: number[] = [];
export const IMPACTS = KICKS; // tiempos globales de impacto (sacudida de cámara)

export const SHOTS: Shot[] = [
  // 1 — la muerte súbita: un gol que termina todo
  { id: 'gol_oro', a: 0, b: 4.4, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['r1']); e.confetti && (e.confetti.mesh.visible = false);
    const z0 = 3, xr = lt < 1.85 ? 33 + 3.4 * lt : 39.3;
    const a = place(e, 'r1', xr, z0, 90);
    if (lt < 1.85) cycle(a, 'run_a', 'run_b', lt, 1.6); else keyPose(a, [[1.85, 'run_a'], [2.15, 'kick_wind'], [2.35, 'kick_hit'], [2.65, 'kick_follow'], [3.2, 'cheer']], lt);
    ground(a);
    const foot = V3(39.75, 0.11, z0 - 0.18), goal = V3(53.6, 1.5, z0 - 1.4);
    if (lt < 2.35) ballAt(e, V3(Math.min(xr + 0.6, foot.x), 0.11, z0 - 0.18), lt * 8);
    else if (lt < 2.7) ballAt(e, arc(foot, goal, 0.6, (lt - 2.35) / 0.35), lt * 20);
    else ballAt(e, V3(53.8, Math.max(0.11, 1.5 - (lt - 2.7) * 3), z0 - 1.4));
    e.star.update(lt, 2.35, foot.clone().add(V3(0, 0.25, 0)), 1.1); e.sparks.update(lt, 2.35, foot);
    e.star2.update(lt, 2.7, goal, 1.6);
    flashPulse(e, clamp01(1 - Math.abs(lt - 3.0) / 0.8));
    followShadow(e.st!.key, 42, z0);
    return cam(V3(47.2, 1.0, z0 + 3.4), V3(46.4, 1.0, z0 + 3.0), V3(40.6, 1.0, z0 - 0.3), V3(41.2, 1.0, z0 - 0.5), 34, u);
  } },
  // 2 — Antonio Puerta conoció las dos
  { id: 'presenta', a: 4.4, b: 6.55, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']); e.st!.ball.visible = false;
    const a = place(e, 'puerta', 0, 0, 12); blendPose(a, 'proud', 'proud', 0); addRot(a, 'spine_03', Math.sin(lt * 2.2) * 1.2, 0, 0); ground(a);
    followShadow(e.st!.key, 0, 0);
    return cam(V3(0.62, 1.6, 2.0), V3(0.5, 1.6, 1.7), V3(0, 1.5, 0), V3(0, 1.52, 0), 30, u);
  } },
  // 3 — Abril de 2006: el estadio desde arriba
  { id: 'aereo', a: 6.55, b: 8.5, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta', 'r1', 'r2']);
    const px = 8 + 3.4 * lt;
    cycle(place(e, 'puerta', px, -4, 90), 'run_a', 'run_b', lt, 1.6); ground(e.actors.puerta);
    cycle(place(e, 'r1', px - 2.4, -3, 90), 'run_a', 'run_b', lt + 0.2, 1.6); ground(e.actors.r1);
    cycle(place(e, 'r2', px + 5, -6, 250), 'run_a', 'run_b', lt + 0.4, 1.5); ground(e.actors.r2);
    ballAt(e, V3(px + 0.75, 0.11, -4.15), lt * 8); followShadow(e.st!.key, px, -4);
    return cam(V3(-38, 44, 58), V3(-31, 40, 52), V3(6, 0, -2), V3(9, 0, -3), 40, u);
  } },
  // 4 — Semifinal de la Copa UEFA contra el Schalke
  { id: 'conduce', a: 8.5, b: 11.4, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta', 'r1', 'r2']);
    const px = 18 + 3.4 * lt, z = -5;
    cycle(place(e, 'puerta', px, z, 90), 'run_a', 'run_b', lt, 1.6); ground(e.actors.puerta);
    cycle(place(e, 'r1', px - 2.0, z + 1.1, 84), 'run_a', 'run_b', lt + 0.25, 1.65); ground(e.actors.r1);
    cycle(place(e, 'r2', 33 - 0.8 * lt, z - 0.6, 270), 'walk_a', 'walk_b', lt, 1.2); ground(e.actors.r2);
    ballAt(e, V3(px + 0.75 + Math.abs(Math.sin(lt * 5)) * 0.15, 0.11, z - 0.12), lt * 9); followShadow(e.st!.key, px, z);
    return cam(V3(px + 1.2, 1.2, z + 6.0), V3(px + 1.0, 1.15, z + 5.4), V3(px + 0.3, 0.9, z), V3(px + 0.4, 0.9, z), 36, u);
  } },
  // 5 — Prórroga, minuto 101
  { id: 'prorroga', a: 11.4, b: 13.4, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta', 'r1']);
    const px = 30 + 3.0 * lt;
    cycle(place(e, 'puerta', px, 0, 90), 'run_a', 'run_b', lt, 1.5); ground(e.actors.puerta);
    cycle(place(e, 'r1', px - 2.6, 1.4, 88), 'run_a', 'run_b', lt + 0.3, 1.5); ground(e.actors.r1);
    ballAt(e, V3(px + 0.8, 0.11, -0.12), lt * 9); followShadow(e.st!.key, px, 0);
    return cam(V3(41, 0.45, 1.7), V3(40.4, 0.45, 1.5), V3(px, 1.0, 0), V3(px + 0.5, 1.05, 0), 30, u);
  } },
  // 6 — Zurdazo de Puerta (volea)
  { id: 'volea', a: 13.4, b: 14.7, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']);
    const a = place(e, 'puerta', 38, 1, 90);
    keyPose(a, [[0, 'kick_wind'], [0.15, 'kick_hit'], [0.45, 'kick_follow'], [0.95, 'stand']], lt); ground(a);
    const hit = V3(38.55, 0.62, 0.82), goal = V3(53.6, 2.0, -1.5);
    if (lt < 0.15) ballAt(e, arc(V3(35.5, 2.4, -3.5), hit, 0.5, lt / 0.15 * 0.5 + 0.5), lt * 10);
    else if (lt < 0.6) ballAt(e, arc(hit, goal, 0.4, (lt - 0.15) / 0.45), lt * 25);
    else ballAt(e, V3(53.8, 0.2, -1.5));
    e.star.update(lt, 0.15, hit.clone().add(V3(0, 0.1, 0)), 1.3); e.sparks.update(lt, 0.15, hit);
    followShadow(e.st!.key, 38, 1);
    return cam(V3(37.4, 0.55, 5.4), V3(37.7, 0.55, 4.8), V3(38.6, 0.85, 0.8), V3(38.9, 0.9, 0.6), 34, u);
  } },
  // 7 — y el Sánchez Pizjuán explota
  { id: 'explota', a: 14.7, b: 16.3, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']);
    const a = place(e, 'puerta', 41 + 2.2 * lt, -1 - 1.2 * lt, 120); blendPose(a, 'cheer', 'cheer', 0); addRot(a, 'spine_02', 0, Math.sin(lt * 8) * 6, 0); ground(a);
    ballAt(e, V3(53.8, 0.12, -1.5));
    flashPulse(e, clamp01((lt - 0.7) / 0.3) * (1 - clamp01((lt - 1.3) / 0.3)) + 0.4);
    e.star.update(lt, 0.88, V3(46, 4, -6), 3.0);
    followShadow(e.st!.key, 43, -2);
    return cam(V3(49.5, 1.3, -6.5), V3(49.0, 1.3, -6.0), V3(43, 1.3, -2), V3(44.5, 1.3, -2.6), 32, u);
  } },
  // 8 — gana su primera copa europea
  { id: 'copa', a: 16.3, b: 19.6, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']); e.st!.ball.visible = false;
    const a = place(e, 'puerta', 0, 0, 20); keyPose(a, [[0, 'cheer'], [0.6, 'trophy']], lt);
    addRot(a, 'spine_01', 0, 0, Math.sin(lt * 5) * 2); ground(a);
    const tr = e.extra.trophy as THREE.Object3D; tr.visible = true; tr.position.copy(handMid(a)).add(V3(0, -0.04, 0)); tr.rotation.y = lt * 0.6;
    e.confetti!.update(t, V3(0, 0, 0), 4.5, 6.5, true);
    followShadow(e.st!.key, 0, 0);
    const ang = L(40, 12, ease(u)) * D2R, r = 3.0;
    return { pos: V3(Math.sin(ang) * r, 0.75, Math.cos(ang) * r), look: V3(0, 1.75, 0), fov: 36 };
  } },
  // 9 — cuatro a cero en Eindhoven
  { id: 'eindhoven', a: 19.6, b: 21.4, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']); e.st!.ball.visible = false;
    const a = place(e, 'puerta', 0, 0, 20); blendPose(a, 'trophy', 'trophy', 0); addRot(a, 'spine_01', 0, Math.sin(lt * 4) * 8, 0); ground(a);
    const tr = e.extra.trophy as THREE.Object3D; tr.visible = true; tr.position.copy(handMid(a)).add(V3(0, 0.02, 0));
    e.confetti!.update(t, V3(0, 0, 0), 5, 7, true); flashPulse(e, 0.6);
    return cam(V3(-3.2, 3.6, -5.6), V3(-2.8, 3.2, -5.0), V3(0, 1.8, 0), V3(0, 1.9, 0), 38, u);
  } },
  // 10 — Tenía veintiún años
  { id: 'joven', a: 21.4, b: 22.8, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']); (e.extra.trophy as THREE.Object3D).visible = false; e.confetti!.mesh.visible = false;
    const a = place(e, 'puerta', 0, 0, -15); blendPose(a, 'cross', 'cross', 0); ground(a);
    return cam(V3(-0.2, 1.55, 1.75), V3(-0.15, 1.55, 1.45), V3(0, 1.45, 0), V3(0, 1.48, 0), 30, u);
  } },
  // 11 — 25 de agosto de 2007, contra el Getafe
  { id: 'getafe', a: 22.8, b: 27.1, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'tense'); show(e, ['puerta', 'r1', 'r2']);
    const px = -4 + 1.9 * lt;
    cycle(place(e, 'puerta', px, 8, 90), 'walk_a', 'walk_b', lt, 1.25); ground(e.actors.puerta);
    cycle(place(e, 'r1', px + 3, 9.5, 260), 'walk_a', 'walk_b', lt + 0.3, 1.2); ground(e.actors.r1);
    cycle(place(e, 'r2', px - 2.5, 6, 70), 'walk_a', 'walk_b', lt + 0.6, 1.2); ground(e.actors.r2);
    ballAt(e, V3(px + 9, 0.11, 4)); followShadow(e.st!.key, px, 8);
    return cam(V3(px - 6.5, 2.4, 17), V3(px - 4.5, 2.0, 15.5), V3(px + 1, 1.0, 8), V3(px + 1, 1.0, 8), 34, u);
  } },
  // 12 — pasada la media hora (primer plano, algo no anda bien)
  { id: 'inquieto', a: 27.1, b: 28.5, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'tense'); show(e, ['puerta']); e.st!.ball.visible = false;
    const a = place(e, 'puerta', 4, 8, 200); blendPose(a, 'stand', 'bend', 0.12 + lt * 0.05); addRot(a, 'head', 4, Math.sin(lt * 3) * 6, 0); ground(a);
    followShadow(e.st!.key, 4, 8);
    return cam(V3(3.55, 1.6, 6.55), V3(3.65, 1.58, 6.95), V3(4, 1.5, 8), V3(4, 1.48, 8), 28, u);
  } },
  // 13 — se agacha, cae de rodillas y se desploma
  { id: 'cae', a: 28.5, b: 31.2, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'tense'); show(e, ['puerta']);
    const a = e.actors.puerta;
    keyPose(a, [[0, 'stand'], [0.45, 'bend'], [1.0, 'bend'], [1.25, 'kneel'], [1.9, 'kneel'], [2.2, 'lie']], lt);
    const fall = 90 * ease(clamp01((lt - 1.9) / 0.32));
    place(e, 'puerta', 4, 8, 200, fall);
    followShadow(e.st!.key, 4, 8);
    return cam(V3(1.2, 1.1, 5.6), V3(1.6, 0.9, 6.0), V3(4, 0.9, 8), V3(3.9, 0.5, 7.6), 36, u);
  } },
  // 14 — los médicos lo atienden
  { id: 'medicos', a: 31.2, b: 33.1, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'tense'); show(e, ['puerta', 'm1', 'm2']);
    const a = e.actors.puerta; blendPose(a, 'lie', 'lie', 0); place(e, 'puerta', 4, 8, 200, 90);
    const h = 200 * D2R, dir = V3(Math.sin(h), 0, Math.cos(h)), perp = V3(Math.cos(h), 0, -Math.sin(h));
    const c = V3(4, 0, 8).add(dir.clone().multiplyScalar(0.85));
    for (const [n, s] of [['m1', 1], ['m2', -1]] as const) {
      const p = c.clone().add(perp.clone().multiplyScalar(0.62 * s)).add(dir.clone().multiplyScalar(s * 0.2));
      const m = e.actors[n]; blendPose(m, 'medic_kneel', 'medic_kneel', 0);
      addRot(m, 'spine_02', Math.sin((lt + s) * 4) * 4, 0, 0);
      place(e, n, p.x, p.z, Math.atan2(c.x - p.x, c.z - p.z) / D2R);
    }
    followShadow(e.st!.key, c.x, c.z);
    return cam(V3(c.x + 2.2, 3.6, c.z + 2.6), V3(c.x + 1.8, 3.3, c.z + 2.2), c.clone().setY(0.3), c.clone().setY(0.3), 38, u);
  } },
  // 15 — se levanta y sale caminando
  { id: 'camina', a: 33.1, b: 35.2, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'tense'); show(e, ['puerta', 'm1']);
    const px = 3 - 1.05 * lt;
    cycle(place(e, 'puerta', px, 7, 270), 'walk_a', 'walk_b', lt, 0.9); addRot(e.actors.puerta, 'neck_01', 10, 0, 0); ground(e.actors.puerta);
    cycle(place(e, 'm1', px + 0.1, 7.75, 270), 'walk_a', 'walk_b', lt + 0.5, 0.9); ground(e.actors.m1);
    followShadow(e.st!.key, px, 7);
    return cam(V3(px - 3.6, 1.5, 9.6), V3(px - 3.4, 1.45, 9.2), V3(px, 1.2, 7.3), V3(px - 0.4, 1.2, 7.3), 32, u);
  } },
  // 16 — el estadio respira
  { id: 'respira', a: 35.2, b: 36.5, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta', 'm1']);
    const px = 3 - 1.05 * (lt + 2.1);
    cycle(place(e, 'puerta', px, 7, 270), 'walk_a', 'walk_b', lt, 0.9); ground(e.actors.puerta);
    cycle(place(e, 'm1', px + 0.1, 7.75, 270), 'walk_a', 'walk_b', lt + 0.5, 0.9); ground(e.actors.m1);
    flashPulse(e, 0.8);
    return cam(V3(-2, 7, -14), V3(2, 7.5, -15), V3(0, 9, 46), V3(4, 9.5, 46), 42, u);
  } },
  // 17 — en el vestuario su corazón vuelve a pararse
  { id: 'vestuario', a: 36.5, b: 39.1, env: 'locker', frame: (e, lt, t, u) => {
    show(e, ['puerta']);
    const a = e.actors.puerta;
    keyPose(a, [[0, 'sit'], [1.0, 'sit'], [1.5, 'sit_slump']], lt);
    place(e, 'puerta', 0.3, -1.0, 0);
    if (lt > 1.9) addRot(a, 'spine_01', 0, 0, 10 * ease(clamp01((lt - 1.9) / 0.4)));
    return cam(V3(0.75, 1.0, 1.5), V3(0.6, 0.98, 1.15), V3(0.3, 0.85, -0.9), V3(0.3, 0.82, -0.9), 34, u);
  } },
  // 18 — lo llevan al hospital
  { id: 'hospital', a: 39.1, b: 41.5, env: 'hospital', frame: (e, lt, t, u) => {
    show(e, ['puerta']);
    const a = e.actors.puerta; blendPose(a, 'lie_back', 'lie_back', 0);
    place(e, 'puerta', 0, 0.95, 0, -90, 0.8);
    e.room!.props.monitor.draw(t, 118);
    return cam(V3(2.3, 2.0, 0.6), V3(1.95, 1.85, 0.4), V3(-0.1, 0.9, -0.25), V3(-0.15, 0.9, -0.35), 36, u);
  } },
  // 19 — tres días después, Antonio Puerta muere (estadio vacío)
  { id: 'vacio', a: 41.5, b: 45.8, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'empty'); show(e, []);
    ballAt(e, V3(0, 0.11, 0));
    return cam(V3(5.5, 1.0, 7.5), V3(3.6, 3.4, 5.6), V3(0, 0.3, 0), V3(0, 0.2, 0), 34, u);
  } },
  // 20 — la causa: enfermedad hereditaria del corazón
  { id: 'causa', a: 45.8, b: 50.2, env: 'hospital', frame: (e, lt, t, u) => {
    show(e, []);
    const irregular = 60 + 70 * Math.abs(Math.sin(t * 1.3)) * (Math.sin(t * 7.7) > 0 ? 1 : 0.4);
    e.room!.props.monitor.draw(t, Math.round(irregular));
    const m = V3(-0.95, 1.55, -1.3), n = V3(Math.sin(0.45), 0, Math.cos(0.45));
    return cam(m.clone().add(n.clone().multiplyScalar(1.2)).add(V3(0.15, 0.1, 0)), m.clone().add(n.clone().multiplyScalar(0.72)), m, m, 32, u);
  } },
  // 21 — nació su hijo
  { id: 'hijo', a: 50.2, b: 52.7, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['kid']); e.st!.ball.visible = false;
    const a = place(e, 'kid', 0, 30, 180); blendPose(a, 'stand', 'stand', 0); addRot(a, 'neck_01', -6, 0, 0); ground(a);
    followShadow(e.st!.key, 0, 30);
    return cam(V3(0.7, 0.85, 33.2), V3(0.5, 0.8, 32.5), V3(0.2, 0.75, 28.5), V3(0.2, 0.75, 28.5), 34, u);
  } },
  // 22 — el Sevilla retiró su número 16
  { id: 'dorsal', a: 52.7, b: 55.4, env: 'locker', frame: (e, lt, t, u) => {
    show(e, []);
    return cam(V3(-1.6, 2.5, 0.8), V3(-1.82, 2.68, -0.25), V3(-1.9, 2.72, -1.62), V3(-1.9, 2.74, -1.62), 32, u);
  } },
  // 23 — solo volverá si su hijo juega en el club
  { id: 'patea', a: 55.4, b: 57.6, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['kid']);
    const a = place(e, 'kid', 0, 10, 0);
    keyPose(a, [[0, 'stand'], [0.4, 'kick_wind'], [0.62, 'kick_hit'], [0.95, 'kick_follow'], [1.5, 'cheer']], lt); ground(a);
    const foot = V3(0.16, 0.11, 10.45), far = V3(-1.5, 1.4, 22);
    if (lt < 0.62) ballAt(e, foot); else ballAt(e, arc(foot, far, 0.8, clamp01((lt - 0.62) / 0.9)), lt * 15);
    e.star.update(lt, 0.62, foot.clone().add(V3(0, 0.15, 0)), 0.8); e.sparks.update(lt, 0.62, foot);
    followShadow(e.st!.key, 0, 10);
    return cam(V3(1.1, 0.65, 13.4), V3(0.9, 0.62, 12.8), V3(0, 0.55, 10), V3(0, 0.6, 10), 32, u);
  } },
  // 24 — desfibriladores listos en cada partido
  { id: 'dea', a: 57.6, b: 61.6, env: 'locker', frame: (e, lt, t, u) => {
    show(e, []);
    return cam(V3(2.4, 1.3, 0.9), V3(3.2, 1.45, 0.15), V3(4.88, 1.45, -0.6), V3(4.88, 1.45, -0.6), 32, u);
  } },
  // 25 — no terminan un partido, terminan una vida
  { id: 'cierre', a: 61.6, b: 66.75, env: 'stadium', frame: (e, lt, t, u) => {
    stadiumMood(e, 'full'); show(e, ['puerta']); e.st!.ball.visible = false;
    const a = place(e, 'puerta', 0, 0, 180); keyPose(a, [[0, 'stand'], [1.4, 'stand'], [2.2, 'cheer']], lt); ground(a);
    flashPulse(e, clamp01((lt - 1.6) / 0.8));
    followShadow(e.st!.key, 0, 0);
    return cam(V3(0.5, 1.3, 2.8), V3(1.6, 4.2, 8.5), V3(0, 1.4, 0), V3(0, 1.6, -6), 34, u);
  } },
];

export const IMPACT_TIMES = [2.35, 2.7, 13.55, 56.02];

export function makeTrophy(scene: THREE.Scene) { const t = trophy(); t.scale.setScalar(1.0); t.visible = false; scene.add(t); return t; }
