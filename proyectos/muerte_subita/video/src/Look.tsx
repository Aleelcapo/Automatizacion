// Prueba de look: un boxeador en guardia en el ring, 3 ángulos de cámara.
import React, { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { loadBoxer, applyPose, groundFeet, POSES, Boxer, aimBone } from './engine/boxer';
import { buildRing, contactShadow, THEMES } from './engine/ring';
import { Post, DEFAULT_POST } from './engine/post';

type Props = { angle: number; theme: string };

type World = { renderer: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; post: Post; bx: Boxer; shadow: THREE.Mesh };

const smooth = (t: number) => t * t * (3 - 2 * t);

// Cámaras: [posición inicial, final, objetivo, fov]
const CAMS: [number[], number[], number[], number][] = [
  [[1.55, 0.95, 2.75], [1.4, 0.95, 2.45], [0, 0.98, 0], 36],      // 3/4 frontal, plano entero, cámara baja
  [[-0.9, 1.62, 1.75], [-0.8, 1.6, 1.5], [0.05, 1.45, 0], 32], // plano medio / primer plano, desde su derecha
  [[3.4, 4.6, 3.6], [3.15, 4.35, 3.3], [0, 0.5, 0], 36],         // vista alta desde la esquina
];

export const Look: React.FC<Props> = ({ angle, theme }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [handle] = useState(() => delayRender('cargando escena'));

  useEffect(() => {
    let alive = true;
    (async () => {
      const renderer = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(1); renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.NoToneMapping;
      const scene = new THREE.Scene();
      const th = THEMES[theme] ?? THEMES.rojo;
      buildRing(scene, th);
      const bx = await loadBoxer(staticFile('boxer.glb'));
      scene.add(bx.root);
      bx.root.rotation.y = THREE.MathUtils.degToRad(-12);
      const shadow = contactShadow(scene);
      // contraluz que recorta la silueta + relleno frontal suave
      const rim = new THREE.DirectionalLight(th.rim, 1.8); rim.position.set(-3, 4, -5); scene.add(rim);
      const fill = new THREE.DirectionalLight(0xfff0e6, 0.3); fill.position.set(3, 2, 6); scene.add(fill);
      const keyDir = new THREE.DirectionalLight(th.spot, 1.1); keyDir.position.set(2.5, 6, 4); scene.add(keyDir);
      // la primera direccional es la que usa el brillo especular: dejar la principal primero
      scene.remove(rim, fill); scene.add(rim, fill);
      const cam = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      const post = new Post(renderer, width, height);
      if (!alive) return;
      setWorld({ renderer, scene, cam, post, bx, shadow });
    })().catch((e) => { console.error(e); throw e; });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!world) return;
    const { scene, cam, post, bx, shadow } = world;
    const t = frame / 30;
    // guardia con rebote
    applyPose(bx, POSES.guard);
    const bounce = Math.sin(t * Math.PI * 2 * 1.6);
    groundFeet(bx);
    bx.root.position.y += 0.025 * (0.5 + 0.5 * bounce) - 0.03;
    bx.root.updateMatrixWorld(true);
    shadow.position.set(bx.root.position.x, 0.004, bx.root.position.z);
    const [p0, p1, tg, fov] = CAMS[angle % CAMS.length];
    const u = smooth(Math.min(1, frame / (durationInFrames - 1)));
    cam.position.set(...(p0.map((v, i) => v + (p1[i] - v) * u) as [number, number, number]));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(...(tg as [number, number, number])));
    const focus = cam.position.distanceTo(new THREE.Vector3(...(tg as [number, number, number])));
    post.render(scene, cam, { ...DEFAULT_POST, focus });
    world.renderer.getContext().finish();
    continueRender(handle);
  }, [world, frame, angle]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={width} height={height} style={{ width, height }} />
      <img src={staticFile('logo.png')} style={{ position: 'absolute', right: 46, top: 70, width: 150, opacity: 0.95 }} onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
    </AbsoluteFill>
  );
};
