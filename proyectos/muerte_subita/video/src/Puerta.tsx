// "La muerte súbita" — Antonio Puerta. Composición principal 1080x1920, 30 fps.
import React, { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { loadBoxer } from './engine/boxer';
import { buildStadium } from './engine/stadium';
import { buildLockerRoom, buildHospital } from './engine/rooms';
import { Post, DEFAULT_POST } from './engine/post';
import { Star, Sparks, Confetti, contactBlob } from './engine/fx';
import { SHOTS, Env, EnvName, IMPACT_TIMES, makeTrophy } from './shots';
import { Captions, Plates, ECG, Heart, Flash, Fade, FontStyle } from './Overlay';

export const DURATION = 2002; // 66.73 s
const FPS = 30;

type World = { renderer: THREE.WebGLRenderer; cam: THREE.PerspectiveCamera; post: Post; envs: Record<EnvName, Env> };

async function makeEnv(kind: EnvName, cast: Record<string, string>): Promise<Env> {
  const scene = new THREE.Scene();
  const env: Env = { scene, actors: {}, blobs: {}, star: new Star(scene), star2: new Star(scene), sparks: new Sparks(scene), extra: {} };
  if (kind === 'stadium') {
    env.st = buildStadium(scene, { seed: 7 });
    env.confetti = new Confetti(scene, 600);
    env.extra.trophy = makeTrophy(scene);
    scene.traverse((o) => { if ((o as any).isHemisphereLight) env.extra.hemi = o; });
    const spot = new THREE.SpotLight(0xdfe8ff, 900, 60, 0.22, 0.5, 2); spot.position.set(0, 30, 6); spot.target.position.set(0, 0, 0);
    spot.castShadow = true; spot.visible = false; scene.add(spot, spot.target); env.extra.spot = spot;
  } else if (kind === 'locker') env.room = buildLockerRoom(scene);
  else env.room = buildHospital(scene);
  for (const [name, file] of Object.entries(cast)) {
    const a = await loadBoxer(staticFile(file)); if (name === 'kid') a.root.scale.setScalar(0.7);
    scene.add(a.root); env.actors[name] = a;
    env.blobs[name] = contactBlob(scene, name === 'kid' ? 0.7 : 1.0, name === 'kid' ? 0.5 : 0.7);
  }
  return env;
}

const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
// lente: desenfoque de fondo por toma (aéreos nítidos, primeros planos más blur)
const BLUR: Record<string, number> = { aereo: 0, respira: 2, vacio: 4, getafe: 6, copa: 9, eindhoven: 5, medicos: 6 };

export const Puerta: React.FC<{ still?: boolean }> = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [handle] = useState(() => delayRender('cargando escenas', { timeoutInMilliseconds: 120000 }));
  const t = frame / FPS;

  useEffect(() => {
    let alive = true;
    (async () => {
      await document.fonts.load('italic 900 40px PoppinsX').catch(() => null);
      await document.fonts.load('italic 900 40px Poppins').catch(() => null);
      const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(1); renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.NoToneMapping;
      const envs = {
        stadium: await makeEnv('stadium', { puerta: 'puerta.glb', r1: 'rival.glb', r2: 'rival.glb', m1: 'medic.glb', m2: 'medic.glb', kid: 'kid.glb' }),
        locker: await makeEnv('locker', { puerta: 'puerta.glb' }),
        hospital: await makeEnv('hospital', { puerta: 'puerta.glb' }),
      };
      const cam = new THREE.PerspectiveCamera(34, width / height, 0.1, 220);
      const post = new Post(renderer, width, height);
      if (alive) setWorld({ renderer, cam, post, envs });
    })().catch((e) => { console.error(e); throw e; });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!world) return;
    const { cam, post, envs } = world;
    const s = shotAt(t), lt = t - s.a, u = Math.min(1, lt / (s.b - s.a));
    const env = envs[s.env];
    const c = s.frame(env, lt, t, u);
    // sacudida en impactos: alterna signo cada frame y decae en 7 frames
    let shake = 0;
    for (const it of IMPACT_TIMES) { const d = (t - it) * FPS; if (d >= 0 && d < 7) shake = (1 - d / 7) * (Math.round(d) % 2 ? -1 : 1); }
    cam.position.copy(c.pos); cam.fov = c.fov; cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0); cam.lookAt(c.look);
    cam.rotateZ(((c.roll ?? 0) + shake * 1.6) * Math.PI / 180);
    cam.position.y += shake * 0.02;
    env.scene.updateMatrixWorld(true);
    const focus = c.pos.distanceTo(c.look);
    post.render(env.scene, cam, { ...DEFAULT_POST, focus, blur: BLUR[s.id] ?? 11 });
    world.renderer.getContext().finish();
    continueRender(handle);
  }, [world, frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <FontStyle />
      <canvas ref={ref} width={width} height={height} style={{ width, height }} />
      <ECG t={t} a={36.9} b={39.1} flatAt={38.45} y={1500} />
      <ECG t={t} a={45.9} b={47.15} y={1500} color="#ff3348" />
      <Heart t={t} a={47.15} b={50.1} />
      <Plates t={t} />
      <Captions t={t} />
      <Flash t={t} at={[2.7, 15.6, 13.55]} max={0.7} />
      <Flash t={t} at={[38.45]} color="#ff1020" dur={0.35} max={0.45} />
      <Fade t={t} end={DURATION / FPS} />
      <img src={staticFile('logo.png')} style={{ position: 'absolute', right: 46, top: 70, width: 150, opacity: 0.95 }} onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
    </AbsoluteFill>
  );
};
