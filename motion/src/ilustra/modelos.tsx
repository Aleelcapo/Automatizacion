// Modelos y texturas reales de Poly Haven (CC0), con nuestra tinta encima.
// Se descargan con herramientas/polyhaven.py a public/ph (no van al repo).
import React, {useContext, useEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {AcabadoCtx, matSilueta, useRes} from './kit';

const cargas = new Map<string, Promise<THREE.Group>>();
const listos = new Map<string, THREE.Group>();
const cargar = (n: string) => {
  let p = cargas.get(n);
  if (!p) {
    p = new GLTFLoader().loadAsync(staticFile(`ph/${n}/${n}.gltf`)).then((g) => {
      listos.set(n, g.scene);
      return g.scene;
    });
    cargas.set(n, p);
  }
  return p;
};

/** Carga asíncrona dentro del lienzo 3D: retiene el cuadro y, cuando llega, vuelve a dibujar antes de soltarlo. */
const useAsync = <T,>(clave: string, ya: () => T | null, carga: () => Promise<T>) => {
  const [v, setV] = useState<T | null>(ya);
  const h = useRef<number | null>(null);
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (v) return;
    h.current = delayRender(`carga ${clave}`, {timeoutInMilliseconds: 180000});
    carga().then(
      (x) => setV(() => x),
      (e) => {
        console.error(e);
        if (h.current !== null) continueRender(h.current);
        h.current = null;
      },
    );
  }, [clave]);
  useEffect(() => {
    if (v && h.current !== null) {
      const id = h.current;
      h.current = null;
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(id);
      });
    }
  }, [v, advance]);
  return v;
};

const useEscenaGltf = (n: string) => useAsync(`modelo ${n}`, () => listos.get(n) ?? null, () => cargar(n));

/** Un modelo de Poly Haven. `tono` mezcla el color de las texturas hacia un color (0 = original). */
export const Modelo: React.FC<{
  n: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  tinta?: number; // grosor de la silueta (0 = sin)
  sombra?: boolean;
}> = ({n, position, rotation, scale, tinta = 1, sombra = true}) => {
  const base = useEscenaGltf(n);
  const [w, h] = useRes();
  const ac = useContext(AcabadoCtx);
  const obj = useMemo(() => {
    if (!base) return null;
    const c = base.clone(true);
    const extra: [THREE.Object3D, THREE.Mesh][] = [];
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = sombra;
      m.receiveShadow = true;
      const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
      for (const mt of mats) {
        // mate y un poco más plano, para que lea como pintura y no como foto
        mt.envMapIntensity = 0;
        if (mt.roughness !== undefined) mt.roughness = Math.max(0.75, mt.roughness);
        if (mt.metalness !== undefined) mt.metalness = Math.min(0.2, mt.metalness);
      }
      const transparente = mats.some((mt) => mt.transparent || mt.alphaTest > 0);
      if (tinta > 0 && !transparente) {
        const s = new THREE.Mesh(m.geometry, matSilueta(tinta * ac.silueta, w, h, ac.tinta, ac.ondula ?? 0));
        extra.push([m, s]);
      }
    });
    for (const [m, s] of extra) m.add(s);
    return c;
  }, [base, w, h, tinta, sombra, ac]);
  if (!obj) return null;
  return <primitive object={obj} position={position} rotation={rotation} scale={scale} />;
};

// ---------- texturas ----------
const texCache = new Map<string, THREE.Texture>();
const useTex = (n: string, mapa: string, rep: [number, number], color: boolean) => {
  const k = `${n}|${mapa}|${rep}`;
  return useAsync(`textura ${k}`, () => texCache.get(k) ?? null, () =>
    new THREE.TextureLoader().loadAsync(staticFile(`ph/tex/${n}/${mapa}.jpg`)).then((x) => {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(...rep);
      x.anisotropy = 8;
      if (color) x.colorSpace = THREE.SRGBColorSpace;
      texCache.set(k, x);
      return x;
    }),
  );
};

/** Plano con una textura de Poly Haven (color + relieve). */
export const PlanoTex: React.FC<{n: string; w: number; h: number; rep: [number, number]; position?: [number, number, number]; rotation?: [number, number, number]; tono?: string}> = ({n, w, h, rep, position, rotation, tono = '#ffffff'}) => {
  const map = useTex(n, 'Diffuse', rep, true);
  const nor = useTex(n, 'nor_gl', rep, false);
  const mat = useMemo(() => (map ? new THREE.MeshStandardMaterial({map, normalMap: nor ?? undefined, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, metalness: 0, color: tono}) : null), [map, nor, tono]);
  if (!mat) return null;
  return (
    <mesh position={position} rotation={rotation} material={mat} receiveShadow>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
};
