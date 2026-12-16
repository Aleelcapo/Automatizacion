import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Acabado, AcabadoCtx, G, P, canvasTex, cil, esf, gradienteSuave, rnd} from './kit';

/*
 Acabado "suave" (serie Mascotas, tanda 2):
 - Sombreado continuo (MeshStandard mate) en vez de 2 tonos.
 - Sombras proyectadas difusas (VSM) + luz de cielo/suelo envolvente.
 - Oclusión ambiental (GTAO) en rincones y contactos.
 - Tinta fina marrón oscura solo en siluetas y aristas muy marcadas.
 - Formas redondeadas y texturas pintadas sutiles.
*/

export const TINTA_SUAVE = '#2a2220';
export const ACABADO_SUAVE: Acabado = {suave: true, linea: 0.9, silueta: 1.35, umbral: 38, tinta: TINTA_SUAVE, ondula: 0.45};

/** Acabado "ilustrado": tinta fina gris-marrón, más aristas interiores (como dibujo a mano). */
export const ACABADO_ILUSTRADO: Acabado = {suave: true, linea: 1.05, silueta: 1.1, umbral: 26, tinta: '#3a332c', ondula: 0.7};
export const ConAcabado: React.FC<{children: React.ReactNode; ilustrado?: boolean}> = ({children, ilustrado}) => (
  <AcabadoCtx.Provider value={ilustrado ? ACABADO_ILUSTRADO : ACABADO_SUAVE}>{children}</AcabadoCtx.Provider>
);

/** Luz de ventana suave: sol cálido con sombra difusa + cielo/suelo. */
export const LucesSuaves: React.FC<{dir?: [number, number, number]; area?: number; centro?: [number, number, number]; sol?: number; cielo?: number; tono?: string}> = ({
  dir = [-0.45, 1, 0.6],
  area = 6,
  centro = [0, 0, 0],
  sol = 1.9,
  cielo = 1.6,
  tono = '#fff4e2',
}) => {
  const luz = useMemo(() => {
    const l = new THREE.DirectionalLight(tono, sol);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.radius = 6;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.025;
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -area;
    c.right = area;
    c.top = area;
    c.bottom = -area;
    c.near = 0.1;
    c.far = area * 8;
    return l;
  }, [area, sol, tono]);
  const n = Math.hypot(...dir);
  luz.position.set(centro[0] + (dir[0] / n) * area * 3, centro[1] + (dir[1] / n) * area * 3, centro[2] + (dir[2] / n) * area * 3);
  luz.target.position.set(...centro);
  luz.target.updateMatrixWorld();
  return (
    <>
      <hemisphereLight args={['#f4f6ff', '#b89a7e', cielo]} />
      <ambientLight intensity={0.55} color="#ffffff" />
      <primitive object={luz} />
      <primitive object={luz.target} />
    </>
  );
};

/** GTAO que ignora sprites, líneas de tinta y transparentes (si no, dejan manchas). */
class GTAOLimpio extends GTAOPass {
  overrideVisibility() {
    const cache = (this as any)._visibilityCache as Map<THREE.Object3D, boolean>;
    this.scene.traverse((o: any) => {
      cache.set(o, o.visible);
      const m = o.material;
      if (o.isPoints || o.isLine || o.isSprite || o.isLineSegments2 || (m && !Array.isArray(m) && (m.transparent || m.side === THREE.BackSide))) o.visible = false;
    });
  }
}

/** Render con oclusión ambiental. Reemplaza el render por defecto de R3F. */
export const PostAO: React.FC<{radio?: number; fuerza?: number}> = ({radio = 0.35, fuerza = 0.7}) => {
  const {gl, scene, camera, size} = useThree();
  const comp = useMemo(() => {
    const pr = gl.getPixelRatio();
    const w = Math.round(size.width * pr);
    const h = Math.round(size.height * pr);
    const rt = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4});
    const c = new EffectComposer(gl, rt);
    c.setPixelRatio(1);
    c.setSize(w, h);
    c.addPass(new RenderPass(scene, camera));
    const ao = new GTAOLimpio(scene, camera, w, h);
    ao.output = GTAOPass.OUTPUT.Default;
    ao.blendIntensity = fuerza;
    ao.updateGtaoMaterial({radius: radio, distanceExponent: 1.4, thickness: 1, scale: 1, samples: 16, distanceFallOff: 1});
    ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16});
    c.addPass(ao);
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height, radio, fuerza]);
  useEffect(() => () => comp.dispose(), [comp]);
  useFrame(() => {
    comp.render();
  }, 1);
  return null;
};

// ---------- geometrías redondeadas ----------
export const cajaR = (w: number, h: number, d: number, rr = 0.04, seg = 4) => G(`cajaR|${w}|${h}|${d}|${rr}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(rr, w / 2, h / 2, d / 2) * 0.999));
export const capsula = (rr: number, largo: number, s = 16) => G(`cap|${rr}|${largo}|${s}`, () => new THREE.CapsuleGeometry(rr, largo, 8, s));
export const toro = (R: number, rr: number) => G(`toro|${R}|${rr}`, () => new THREE.TorusGeometry(R, rr, 16, 48));

// ---------- texturas pintadas ----------
export const pinceladas = (g: CanvasRenderingContext2D, w: number, h: number, base: string, tonos: string[], n: number, largo: number, alto: number, semilla: number, alfa = 0.25) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = rnd(semilla + i) * w;
    const y = rnd(semilla + i * 3.7) * h;
    g.globalAlpha = alfa * (0.4 + rnd(semilla + i * 1.3) * 0.6);
    g.fillStyle = tonos[i % tonos.length];
    g.beginPath();
    g.ellipse(x, y, largo * (0.5 + rnd(i + 7)), alto * (0.5 + rnd(i + 11)), 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
};

/** Piso de tablas pintado (tono rojizo cálido, vetas suaves). */
let _piso: THREE.CanvasTexture | null = null;
export const texPisoTablas = () => {
  if (_piso) return _piso;
  _piso = canvasTex(
    1024,
    1024,
    (g) => {
      pinceladas(g, 1024, 1024, '#c97a5c', ['#b86a4e', '#d68a6a', '#c2725a'], 900, 90, 5, 3, 0.35);
      for (let i = 0; i < 8; i++) {
        const y = i * 128;
        g.fillStyle = 'rgba(120,50,35,0.45)';
        g.fillRect(0, y, 1024, 3);
        g.fillStyle = 'rgba(255,220,200,0.18)';
        g.fillRect(0, y + 3, 1024, 3);
        const x = rnd(i + 40) * 1024;
        g.fillStyle = 'rgba(120,50,35,0.35)';
        g.fillRect(x, y, 3, 128);
      }
      for (let i = 0; i < 70; i++) {
        g.strokeStyle = 'rgba(140,60,40,0.22)';
        g.lineWidth = 2;
        const y = rnd(i + 90) * 1024;
        const x = rnd(i + 91) * 1024;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + 60, y - 4, x + 120, y + 4, x + 200, y);
        g.stroke();
      }
    },
    [3, 3],
  );
  return _piso;
};

/** Pared de paneles verticales gris azulado (como revestimiento de madera pintado). */
const cacheParedes = new Map<string, THREE.CanvasTexture>();
export const texParedPaneles = (base = '#c9ced6', rep: [number, number] = [4, 1]) => {
  const k = base + rep.join(',');
  const c = cacheParedes.get(k);
  if (c) return c;
  const t = canvasTex(
    512,
    1024,
    (g) => {
      pinceladas(g, 512, 1024, base, ['#ffffff', '#aab0ba', base], 500, 8, 70, 17, 0.12);
      for (let i = 0; i < 4; i++) {
        const x = i * 128;
        g.fillStyle = 'rgba(70,80,95,0.32)';
        g.fillRect(x, 0, 3, 1024);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x + 3, 0, 3, 1024);
      }
    },
    rep,
  );
  cacheParedes.set(k, t);
  return t;
};

/** Tela con estampado de huellitas o lunares. */
const cacheTela = new Map<string, THREE.CanvasTexture>();
export const texTela = (base: string, dibujo: string, tipo: 'huellas' | 'lunares' | 'rayas' = 'lunares', rep: [number, number] = [2, 2]) => {
  const k = `${base}|${dibujo}|${tipo}|${rep}`;
  const c = cacheTela.get(k);
  if (c) return c;
  const t = canvasTex(
    512,
    512,
    (g) => {
      pinceladas(g, 512, 512, base, ['#ffffff', base], 300, 20, 20, 5, 0.1);
      g.fillStyle = dibujo;
      if (tipo === 'rayas') {
        for (let i = 0; i < 8; i++) g.fillRect(0, i * 64, 512, 22);
      } else
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) {
            const x = i * 128 + (j % 2) * 64 + 32;
            const y = j * 128 + 40;
            if (tipo === 'lunares') {
              g.beginPath();
              g.arc(x, y, 14, 0, Math.PI * 2);
              g.fill();
            } else {
              g.beginPath();
              g.ellipse(x, y + 8, 13, 11, 0, 0, Math.PI * 2);
              g.fill();
              for (let d = 0; d < 4; d++) {
                g.beginPath();
                g.ellipse(x - 15 + d * 10, y - 12 - (d === 1 || d === 2 ? 5 : 0), 5, 6, 0, 0, Math.PI * 2);
                g.fill();
              }
            }
          }
    },
    rep,
  );
  cacheTela.set(k, t);
  return t;
};

/** Arena de desierto con ondulaciones pintadas. */
let _arena: THREE.CanvasTexture | null = null;
export const texArena = () => {
  if (_arena) return _arena;
  _arena = canvasTex(
    1024,
    1024,
    (g) => {
      pinceladas(g, 1024, 1024, '#e8b878', ['#f2c88a', '#d9a466', '#efc282'], 1400, 60, 6, 9, 0.35);
      for (let i = 0; i < 40; i++) {
        g.strokeStyle = 'rgba(170,110,60,0.25)';
        g.lineWidth = 3;
        const y = (i / 40) * 1024 + rnd(i) * 12;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.012 + i) * 8);
        g.stroke();
      }
    },
    [4, 4],
  );
  return _arena;
};

/** Plano con textura y sombra difusa (pisos, paredes). */
export const Plano: React.FC<{w: number; h: number; tex?: THREE.Texture; color?: string; position?: [number, number, number]; rotation?: [number, number, number]; sombra?: boolean}> = ({
  w,
  h,
  tex,
  color = '#ffffff',
  position,
  rotation,
  sombra = true,
}) => (
  <mesh position={position} rotation={rotation} receiveShadow={sombra}>
    <planeGeometry args={[w, h]} />
    <meshToonMaterial color={color} map={tex ?? null} gradientMap={gradienteSuave()} />
  </mesh>
);

// ---------- tío Claudio (versión redondeada) ----------
export const Tio2: React.FC<{t: number; anda: number; brazos: number; saluda: number}> = ({t, anda, brazos, saluda}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const CAMISA = '#e2c48c';
  const PANT = '#6d5c4a';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color={PANT} position={[0, -0.43, 0]} />
          <P geo={cajaR(0.2, 0.13, 0.34, 0.06)} color="#3e2c22" position={[0, -0.88, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* torso */}
        <P geo={capsula(0.31, 0.42, 24)} color={CAMISA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.3, 0.045)} color="#5a3e2a" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {/* cuello de camisa */}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.14, 0.03, 0.1, 0.012)} color="#efd7a4" position={[s * 0.08, 1.74, 0.2]} rotation={[-0.6, 0, s * -0.5]} />
        ))}
        {[1.58, 1.46, 1.34].map((y, i) => (
          <P key={i} geo={esf(0.018, 10)} color="#8a6a3a" position={[0, y, 0.272 - i * 0.004]} linea={0} silueta={0} />
        ))}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.15, 0.14, 0.03, 0.02)} color="#d4b47a" position={[s * 0.15, 1.5, 0.245]} rotation={[0, s * 0.35, 0]} />
        ))}
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.085, 0.3)} color={CAMISA} position={[0, -0.18, 0]} />
              <P geo={capsula(0.065, 0.26)} color={PIEL} position={[0, -0.52, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0, 2.04, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {/* bigote redondeado */}
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {/* mejillas */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* sombrero safari */}
          <P geo={cil(0.5, 0.52, 0.025, 48)} color="#dcc28c" position={[0, 0.18, 0]} rotation={[0.06, 0, 0]} />
          <P geo={esf(0.27, 32)} color="#dcc28c" position={[0, 0.2, 0]} scale={[1, 0.85, 1]} />
          <P geo={toro(0.262, 0.03)} color="#6b4a2b" position={[0, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
        </group>
      </group>
    </group>
  );
};

/** Cuenco con comida (croquetas). */
export const Cuenco: React.FC<{color?: string; comida?: string; n?: number}> = ({color = '#f4efe6', comida = '#9a6236', n = 14}) => (
  <group>
    <P geo={G('cuenco', () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.11, 0), new THREE.Vector2(0.15, 0.07), new THREE.Vector2(0.14, 0.075), new THREE.Vector2(0.1, 0.02), new THREE.Vector2(0, 0.02)], 40))} color={color} />
    <P geo={toro(0.143, 0.012)} color="#d8473c" position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
    {Array.from({length: n}, (_, i) => (
      <P key={i} geo={cil(0.022, 0.022, 0.016, 10)} color={comida} position={[(rnd(i) - 0.5) * 0.16, 0.045 + rnd(i + 5) * 0.02, (rnd(i + 9) - 0.5) * 0.16]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, 0]} linea={0} silueta={0.8} />
    ))}
  </group>
);
