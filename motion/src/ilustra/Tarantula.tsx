import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/tarantula.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Tio2, cajaR, capsula, pinceladas} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_TARANTULA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  mexico: T('méxico'),
  arana: T('araña'),
  peluda: T('peluda'),
  tamano: T('tamaño'),
  mano: T('mano', 1),
  patas: T('patas', 1),
  rojas: T('rojas'),
  felicidades: T('felicidades'),
  tarantula: T('tarántula', 1),
  pones: T('pones'),
  pecera: T('pecera'),
  alta: T('alta'),
  ramita: T('ramita'),
  listo: T('listo'),
  pero1: T('pero', 1),
  cae: T('cae', 1),
  lastima: T('lastima'),
  es1: T('panza', 1) - 0.4,
  panza: T('panza', 1),
  globo: T('globo'),
  agua: T('agua'),
  cae2: T('cae', 2),
  revienta: T('revienta'),
  casa: T('casa'),
  ancho: T('ancho'),
  tierra: T('tierra'),
  cavar: T('cavar'),
  suelo: T('suelo'),
  pero2: T('pero', 2),
  tocas: T('tocas'),
  pica: T('pica'),
  mano2: T('mano', 2),
  es2: T('asusta') - 0.7,
  asusta: T('asusta'),
  rasca: T('rasca'),
  lanza: T('lanza'),
  pelitos: T('pelitos'),
  ortiga: T('ortiga'),
  defenderse: T('defenderse'),
  mira: T('mira'),
  toca: T('toca'),
  pero3: T('pero', 4),
  arriba: T('arriba', 1),
  moverse: T('moverse'),
  es3: T('muerta') - 0.7,
  muerta: T('muerta'),
  cambiando: T('cambiando'),
  sale: T('sale'),
  esqueleto: T('esqueleto'),
  traje: T('traje', 1),
  toques: T('toques'),
  grillos: T('grillos'),
  nuevo: T('nuevo'),
  pero4: T('pero', 5),
  importante: T('importante'),
  es4: T('tarántula', 2) - 0.6,
  hembra: T('hembra'),
  veinte: T('20'),
  escuela: T('escuela'),
  universidad: T('universidad'),
  trabajo: T('trabajo'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  aterradora: T('aterradora'),
  tranquila: T('tranquila'),
};

// ---------- tarántula ----------
const NEGRO = '#2a2220';
const ROJO = '#e0643a';
const PELO = '#7a4a30';
const ARR = new THREE.Vector3(0, 1, 0);
/** Segmento (cápsula) entre dos puntos. */
const Seg: React.FC<{a: THREE.Vector3; b: THREE.Vector3; rr: number; color: string; sil?: number}> = ({a, b, rr, color, sil = 1.1}) => {
  const d = b.clone().sub(a);
  const largo = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(ARR, d.normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const m = a.clone().add(b).multiplyScalar(0.5);
  return <P geo={capsula(rr, Math.max(0.001, Math.round(largo * 400) / 400))} color={color} position={[m.x, m.y, m.z]} rotation={[e.x, e.y, e.z]} silueta={sil} linea={0} />;
};
const ANG = [0.55, 1.2, 1.9, 2.5];

/** Tarántula mirando a +X, patas en y=0. */
export const Tarantula: React.FC<{
  t: number;
  anda?: number;
  curl?: number;
  rasca?: number;
  levanta?: number;
  cava?: number;
  palida?: number;
  brillo?: number;
  feliz?: number;
  tiembla?: number;
}> = ({t, anda = 0, curl = 0, rasca = 0, levanta = 0, cava = 0, palida = 0, brillo = 0, feliz = 0, tiembla = 0}) => {
  const cN = palida > 0.5 ? '#d8ccb8' : brillo > 0.5 ? '#1e1816' : NEGRO;
  const cR = palida > 0.5 ? '#efe2cc' : brillo > 0.5 ? '#ff6a2e' : ROJO;
  const cP = palida > 0.5 ? '#e4d8c4' : PELO;
  const ph = t * 10;
  const temb = tiembla * Math.sin(t * 50) * 0.002;
  const patas: React.ReactNode[] = [];
  [-1, 1].forEach((s) => {
    ANG.forEach((a, i) => {
      const dir = new THREE.Vector3(Math.cos(a), 0, s * Math.sin(a));
      const base = new THREE.Vector3(0.03 - i * 0.012, 0.032, s * 0.014);
      const paso = Math.sin(ph + i * 1.6 + (s > 0 ? 0 : Math.PI)) * anda;
      const adel = new THREE.Vector3(Math.cos(a - 0.5 * s * 0), 0, 0).multiplyScalar(0.012 * paso);
      let rod = base.clone().add(dir.clone().multiplyScalar(0.05)).add(new THREE.Vector3(0, 0.03 + Math.max(0, paso) * 0.012, 0)).add(adel);
      let pie = base.clone().add(dir.clone().multiplyScalar(0.095 + (i === 0 || i === 3 ? 0.01 : 0))).add(new THREE.Vector3(0, -0.03, 0)).add(adel.clone().multiplyScalar(1.6));
      // rascarse: las patas de atrás frotan la panza
      if (i === 3 && rasca > 0) {
        const fr = Math.sin(t * 22 + (s > 0 ? 0 : 1.5));
        pie = new THREE.Vector3(-0.075 + fr * 0.015, 0.06 + levanta * 0.02, s * 0.03);
        rod = new THREE.Vector3(-0.03, 0.09, s * 0.06);
      }
      // cavar: patas delanteras escarban
      if (i === 0 && cava > 0) {
        const fr = Math.sin(t * 16 + (s > 0 ? 0 : 2));
        pie = pie.clone().add(new THREE.Vector3(0.02 + fr * 0.02, 0.01 + Math.max(0, fr) * 0.02, 0));
      }
      if (curl > 0) {
        const pc = base.clone().add(dir.clone().multiplyScalar(0.03)).add(new THREE.Vector3(0, -0.05, 0));
        const rc = base.clone().add(dir.clone().multiplyScalar(0.045)).add(new THREE.Vector3(0, -0.02, 0));
        pie.lerp(pc, curl);
        rod.lerp(rc, curl);
      }
      const coxa = base.clone().add(dir.clone().multiplyScalar(0.012));
      patas.push(
        <group key={`${s}${i}`}>
          <Seg a={coxa} b={rod} rr={0.011} color={cN} />
          <P geo={esf(0.0125, 10)} color={cR} position={[rod.x, rod.y, rod.z]} silueta={0.8} linea={0} />
          <Seg a={rod} b={pie} rr={0.0095} color={cN} />
          <P geo={esf(0.006, 8)} color={cN} position={[pie.x, pie.y, pie.z]} silueta={0.6} linea={0} />
        </group>,
      );
    });
  });
  const lev = levanta * 0.6;
  return (
    <group position={[temb, feliz * Math.abs(Math.sin(t * 6)) * 0.004, 0]}>
      {patas}
      {/* cefalotórax */}
      <P geo={esf(0.032, 22)} color={cN} position={[0.025, 0.038, 0]} scale={[1.2, 0.55, 1.05]} />
      <P geo={esf(0.026, 18)} color={palida > 0.5 ? '#f0e6d6' : '#d9a065'} position={[0.025, 0.044, 0]} scale={[1.2, 0.35, 1.0]} silueta={0} linea={0} />
      <P geo={esf(0.02, 14)} color={cN} position={[0.026, 0.05, 0]} scale={[1.1, 0.35, 0.9]} silueta={0} linea={0} />
      {/* ojitos */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.045, 0.058, s * 0.008]}>
          <P geo={esf(0.0065, 10)} color="#0c0a0a" silueta={0.5} />
          <P geo={esf(0.0022, 6)} color="#ffffff" position={[0.003, 0.003, s * 0.002]} silueta={0} linea={0} sombra={false} />
        </group>
      ))}
      {/* quelíceros y pedipalpos */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={esf(0.011, 10)} color={cN} position={[0.06, 0.03, s * 0.009]} scale={[1, 1.2, 0.9]} />
          <Seg a={new THREE.Vector3(0.05, 0.03, s * 0.016)} b={new THREE.Vector3(0.085, 0.012 + Math.sin(t * 3 + s) * 0.004, s * 0.03)} rr={0.006} color={cN} />
        </group>
      ))}
      {/* abdomen peludo */}
      <group position={[-0.058, 0.048 + lev * 0.04, 0]} rotation={[0, 0, -lev]}>
        <P geo={esf(0.05, 26)} color={cN} scale={[1.18, 0.92, 1]} />
        {Array.from({length: 16}, (_, i) => {
          const a = rnd(i) * Math.PI * 2;
          const b = 0.3 + rnd(i + 5) * 1.1;
          const v = new THREE.Vector3(Math.cos(a) * Math.sin(b) * 1.18, Math.cos(b) * 0.92, Math.sin(a) * Math.sin(b)).multiplyScalar(0.05);
          return <Seg key={i} a={v.clone().multiplyScalar(0.92)} b={v.clone().multiplyScalar(1.22)} rr={0.0022} color={cP} sil={0.4} />;
        })}
      </group>
    </group>
  );
};

// ---------- utilería ----------
const PEC: [number, number, number] = [0.9, 0, -1.35];
const MH = 0.5;
let _tierra: THREE.CanvasTexture | null = null;
const texTierra = () =>
  (_tierra ??= canvasTex(
    512,
    512,
    (g) => {
      pinceladas(g, 512, 512, '#7a5236', ['#6a4628', '#8a603e', '#5e3e24'], 900, 30, 6, 13, 0.4);
    },
    [2, 1],
  ));
/** pecera alta (mal) o ancha con tierra (bien). */
const Pecera: React.FC<{ancha: number; tapaAbierta?: number}> = ({ancha}) => {
  const W = ancha > 0.5 ? 1.0 : 0.5;
  const H = ancha > 0.5 ? 0.38 : 0.9;
  const D = ancha > 0.5 ? 0.5 : 0.42;
  return (
    <group>
      <P geo={cajaR(1.2, MH, 0.64, 0.02)} color="#8a6a4a" position={[PEC[0], MH / 2, PEC[2]]} />
      <group position={[PEC[0], MH, PEC[2]]}>
        <P geo={cajaR(W + 0.04, 0.03, D + 0.04, 0.008)} color="#2e3036" position={[0, 0.015, 0]} />
        {ancha > 0.5 ? (
          <>
            <P geo={cajaR(W - 0.02, 0.12, D - 0.02, 0.01)} color="#ffffff" mapa={texTierra()} position={[0, 0.09, 0]} linea={0} silueta={0} />
            {/* escondite: medio tronco */}
            <P geo={G('trTronco', () => new THREE.CylinderGeometry(0.1, 0.1, 0.24, 24, 1, true, 0, Math.PI))} color="#8a5c38" position={[0.28, 0.15, -0.06]} rotation={[Math.PI / 2, 0, Math.PI / 2]} doble />
            <P geo={cil(0.05, 0.045, 0.02, 18)} color="#e8e4dc" position={[-0.25, 0.16, 0.12]} />
            <mesh position={[-0.25, 0.171, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.042, 18]} />
              <meshBasicMaterial color="#8fd0ef" />
            </mesh>
            {[0, 1, 2].map((i) => (
              <P key={i} geo={capsula(0.007, 0.08)} color="#5f9e3a" position={[-0.4 + i * 0.03, 0.2, -0.15]} rotation={[0, 0, (i - 1) * 0.35]} linea={0} />
            ))}
          </>
        ) : (
          <>
            <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[W - 0.02, D - 0.02]} />
              <meshToonMaterial map={texTierra()} color="#ffffff" gradientMap={gradienteSuave()} />
            </mesh>
            {/* ramita alta */}
            <P geo={cil(0.012, 0.018, 0.8, 8)} color="#7a5236" position={[-0.03, 0.42, -0.03]} rotation={[0.1, 0, -0.25]} />
            <P geo={cil(0.008, 0.01, 0.2, 6)} color="#7a5236" position={[0.04, 0.66, -0.02]} rotation={[0, 0, 0.7]} />
          </>
        )}
        <P geo={G(`trVidrio|${W}|${H}|${D}`, () => new THREE.BoxGeometry(W, H, D))} color="#dff4fb" position={[0, H / 2 + 0.03, 0]} opacity={0.1} linea={1.4} silueta={0} umbral={10} sombra={false} />
        <P geo={cajaR(W + 0.04, 0.02, D + 0.04, 0.006)} color="#2e3036" position={[0, H + 0.04, 0]} linea={0.6} />
      </group>
    </group>
  );
};
const Grillo: React.FC<{t: number}> = ({t}) => (
  <group position={[0, Math.max(0, Math.sin(t * 3)) ** 6 * 0.04, 0]}>
    <P geo={esf(0.018, 10)} color="#6a4a20" scale={[1.7, 0.7, 0.8]} position={[0, 0.014, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={capsula(0.003, 0.04)} color="#4a3010" position={[-0.02, 0.02, s * 0.012]} rotation={[s * 0.4, 0, 1.2]} silueta={0.5} linea={0} />
    ))}
  </group>
);
const Brazo: React.FC<{hasta: [number, number, number]; o: number; rojo?: number}> = ({hasta, o, rojo = 0}) => {
  if (o <= 0.01) return null;
  const piel = rojo > 0.5 ? '#f0907a' : '#f0b694';
  return (
    <group position={hasta} rotation={[0, -0.5, 0]}>
      <P geo={capsula(0.045, 0.5)} color={piel} position={[0.32, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={capsula(0.05, 0.2)} color="#e2c48c" position={[0.62, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.055, 16)} color={piel} position={[0.04, 0.01, 0]} scale={[1.2, 0.8, 1]} />
      <P geo={capsula(0.016, 0.05)} color={piel} position={[-0.02, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} />
      {rojo > 0.5 &&
        Array.from({length: 8}, (_, i) => (
          <P key={i} geo={esf(0.007, 6)} color="#d83a3a" position={[0.05 + rnd(i) * 0.25, 0.045, (rnd(i + 3) - 0.5) * 0.06]} silueta={0} linea={0} />
        ))}
    </group>
  );
};
const Globo: React.FC<{revienta: number}> = ({revienta}) =>
  revienta < 0.5 ? (
    <group>
      <P geo={esf(0.08, 22)} color="#5fb6ef" scale={[1, 1.15, 1]} />
      <P geo={G('nudoGlobo', () => new THREE.ConeGeometry(0.012, 0.025, 8))} color="#4a9ad8" position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} />
    </group>
  ) : (
    <group>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 28]} />
        <meshBasicMaterial color="#8fd0ef" transparent opacity={0.75} depthWrite={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <P key={i} geo={esf(0.03, 10)} color="#5fb6ef" position={[Math.cos(i * 2.1) * 0.12, 0.01, Math.sin(i * 2.1) * 0.12]} scale={[1.2, 0.2, 0.7]} />
      ))}
    </group>
  );
const Birrete: React.FC = () => (
  <group>
    <P geo={cil(0.018, 0.02, 0.016, 14)} color="#1e1e26" position={[0, 0.008, 0]} />
    <P geo={cajaR(0.055, 0.006, 0.055, 0.002)} color="#1e1e26" position={[0, 0.019, 0]} rotation={[0, 0.6, 0]} />
    <P geo={capsula(0.002, 0.025)} color="#f2c040" position={[0.02, 0.008, 0.01]} silueta={0} />
  </group>
);
const Corbata: React.FC = () => (
  <group>
    <P geo={esf(0.007, 8)} color="#d83a3a" />
    <P geo={G('corbata', () => new THREE.ConeGeometry(0.009, 0.035, 4))} color="#d83a3a" position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]} />
  </group>
);

// ---------- escena ----------
type V3 = [number, number, number];
const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ESC = 1.25;
const TIO_X = -0.55;
const SUELO_ANCHO = MH + 0.15;
const enAncha = (x: number, z: number): V3 => [PEC[0] + x, SUELO_ANCHO, PEC[2] + z];

type Tramo = 'tio' | 'alta' | 'cae' | 'globo' | 'ancho' | 'pica' | 'pelitos' | 'arriba' | 'muda' | 'importante' | 'veinte' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'alta';
  if (t < ev.es1) return 'cae';
  if (t < ev.casa - 0.6) return 'globo';
  if (t < ev.pero2 - 0.15) return 'ancho';
  if (t < ev.es2) return 'pica';
  if (t < ev.pero3 - 0.15) return 'pelitos';
  if (t < ev.es3) return 'arriba';
  if (t < ev.pero4 - 0.15) return 'muda';
  if (t < ev.es4) return 'importante';
  if (t < ev.ahora - 0.2) return 'veinte';
  return 'final';
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const ancha = t > ev.casa - 0.6 ? 1 : 0;
  const a: React.ComponentProps<typeof Tarantula> = {t};
  let ap: V3 = enAncha(0, 0.05);
  let ary = -0.5;
  let arx = 0;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let accesorio: React.ReactNode = null;
  const centroAncha: V3 = [PEC[0], SUELO_ANCHO + 0.08, PEC[2]];

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.02, 1.15, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.arana - 0.5, ff, 1.4, 0.3, 0.2, 30),
        orbP(ev.patas - 0.4, ff, 1.2, 0.45, 0.35, 28),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    a.anda = ventana(t, 2.5, ev.felicidades, 0.3) * 0.4;
  } else if (tr === 'alta' || tr === 'cae') {
    const top: V3 = [PEC[0] + 0.05, MH + 0.72, PEC[2] - 0.02];
    if (tr === 'alta') {
      ap = top;
      ary = -0.3;
      arx = 0;
      a.anda = 0.3;
      cam = orb([PEC[0], MH + 0.5, PEC[2]], lerp(2.3, 2.0, r(t, ev.pones, 3)), 0.15, 0.12, 40);
    } else {
      const caida = r(t, ev.cae - 0.15, 0.35);
      const choque = t > ev.cae + 0.2;
      ap = [top[0] + caida * 0.08, lerp(top[1], MH + 0.035, caida * caida), top[2] + caida * 0.06];
      ary = -0.3;
      arx = choque ? 0 : caida * 2.5;
      a.curl = choque ? 0.3 : caida * 0.5;
      a.tiembla = choque ? 1 : 0;
      if (choque) extra = [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[ap[0] - 0.08 + i * 0.08, ap[1] + 0.12 + Math.sin(t * 6 + i) * 0.02, ap[2] + 0.1]} escala={[0.06, 0.06]} o={1} rot={t * 3 + i} />);
      cam = poseCamara(t, [orbP(ev.pero1 - 0.15, [PEC[0], MH + 0.45, PEC[2]], 2.0, 0.15, 0.12, 40), orbP(ev.lastima - 0.4, [PEC[0] + 0.05, MH + 0.12, PEC[2]], 1.1, 0.25, 0.25, 36)], 0.6);
    }
  } else if (tr === 'globo') {
    const piso: V3 = [-0.2, 0, -0.6];
    ap = [PEC[0] + 0.0, MH + 0.035, PEC[2] + 0.05];
    ary = -0.6;
    const caida = r(t, ev.cae2 - 0.2, 0.7);
    const rev = t > ev.revienta - 0.15 ? 1 : 0;
    extra = (
      <group position={[piso[0], rev ? 0 : lerp(0.95, 0.14, caida * caida), piso[2]]} scale={r(t, ev.globo - 0.3, 0.3) * 1.7}>
        <Globo revienta={rev} />
      </group>
    );
    if (rev)
      extra = (
        <>
          {extra}
          {Array.from({length: 6}, (_, i) => {
            const u = r(t, ev.revienta - 0.1, 0.6);
            return <Sprite key={i} tex={texEstrella()} pos={[piso[0] + Math.cos(i) * 0.25 * u, 0.05 + Math.sin(u * Math.PI) * 0.2, piso[2] + Math.sin(i) * 0.2 * u]} escala={[0.05, 0.05]} o={1 - u} rot={i} />;
          })}
        </>
      );
    cam = poseCamara(t, [orbP(ev.es1, mas(ap, [0, 0.03, 0]), 0.7, 0.35, 0.3, 34), orbP(ev.globo - 0.4, [piso[0], 0.75, piso[2]], 1.4, 0.2, 0.08, 40), orbP(ev.cae2 - 0.4, [piso[0], 0.3, piso[2]], 1.7, 0.2, 0.2, 42)], 0.7);
  } else if (tr === 'ancho') {
    const u = r(t, ev.ancho - 0.6, 1.5);
    ap = enAncha(lerp(-0.2, 0.05, u), 0.08);
    ary = -0.3;
    a.anda = u > 0 && u < 1 ? 1 : 0;
    a.cava = ventana(t, ev.tierra - 0.2, ev.suelo - 0.3, 0.2);
    a.feliz = r(t, ev.suelo - 0.3, 0.3);
    cam = poseCamara(t, [orbP(ev.casa - 0.6, centroAncha, 2.0, 0.12, 0.25, 40), orbP(ev.tierra - 0.4, mas(ap, [0, 0.04, 0]), 0.9, 0.35, 0.3, 36), orbP(ev.suelo - 0.5, centroAncha, 1.8, 0.1, 0.28, 40)], 0.9);
  } else if (tr === 'pica') {
    ap = enAncha(0.0, 0.08);
    ary = -0.4;
    const toca = ventana(t, ev.tocas - 0.5, ev.pica + 0.1, 0.35);
    const rojo = t > ev.pica - 0.1 ? 1 : 0;
    a.levanta = ventana(t, ev.tocas, ev.mano2 + 0.3, 0.2) * 0.5;
    extra = <Brazo hasta={rojo ? [PEC[0] + 0.35, MH + 0.55, PEC[2] + 0.45] : mas(ap, [0.12, 0.08, 0.06])} o={rojo ? 1 : toca} rojo={rojo} />;
    cam = poseCamara(t, [orbP(ev.pero2 - 0.15, mas(ap, [0.05, 0.08, 0]), 1.2, 0.35, 0.25, 38), orbP(ev.pica - 0.3, [PEC[0] + 0.5, MH + 0.5, PEC[2] + 0.5], 1.1, 0.4, 0.2, 36)], 0.6);
  } else if (tr === 'pelitos') {
    ap = enAncha(0.0, 0.08);
    ary = -0.5;
    a.rasca = ventana(t, ev.rasca - 0.3, ev.ortiga + 0.3, 0.2);
    a.levanta = a.rasca;
    const nube = ventana(t, ev.lanza - 0.2, ev.defenderse, 0.3);
    if (nube > 0.01)
      extra = Array.from({length: 14}, (_, i) => {
        const ph = (t * 0.8 + i / 14) % 1;
        return <Sprite key={i} tex={texEstrella()} pos={[ap[0] - 0.08 + ph * 0.3 + rnd(i) * 0.05, ap[1] + 0.06 + ph * 0.18 + rnd(i + 2) * 0.05, ap[2] + ph * 0.4]} escala={[0.018, 0.018]} o={nube * (1 - ph)} rot={i} />;
      });
    if (t > ev.mira - 0.4) extra = <Brazo hasta={[PEC[0] + 0.25, MH + 0.45, PEC[2] + 0.42]} o={r(t, ev.mira - 0.4, 0.4)} />;
    cam = poseCamara(t, [orbP(ev.es2, mas(ap, [0, 0.04, 0]), 0.75, 0.45, 0.25, 34), orbP(ev.lanza - 0.4, mas(ap, [0.05, 0.08, 0.05]), 0.95, 0.3, 0.18, 36), orbP(ev.mira - 0.5, centroAncha, 1.9, 0.2, 0.2, 40)], 0.8);
  } else if (tr === 'arriba') {
    ap = enAncha(-0.05, 0.08);
    ary = -0.5;
    arx = Math.PI;
    a.curl = 1;
    cam = orb(mas(ap, [0, 0.02, 0]), lerp(1.3, 1.1, r(t, ev.pero3, 3)), 0.3, 0.4, 36);
  } else if (tr === 'muda') {
    const sale = r(t, ev.sale - 0.3, 1.4);
    ap = enAncha(-0.05, 0.08);
    ary = -0.5;
    arx = Math.PI;
    a.curl = 1;
    a.palida = sale > 0 ? 1 : 0;
    const nueva: V3 = enAncha(-0.05 + sale * 0.22, 0.08 + sale * 0.06);
    extra =
      sale > 0 ? (
        <group position={nueva} rotation={[0, -0.6, 0]} scale={ESC * lerp(0.9, 1.02, sale)}>
          <Tarantula t={t} brillo={1} anda={sale < 1 ? 0.7 : 0} feliz={r(t, ev.nuevo - 0.3, 0.3)} />
        </group>
      ) : null;
    const grillo = ventana(t, ev.grillos - 0.5, ev.nuevo - 0.4, 0.2);
    if (grillo > 0.01)
      extra = (
        <>
          {extra}
          <group position={enAncha(0.3, 0.15)} scale={grillo * 1.2}>
            <Grillo t={t} />
          </group>
        </>
      );
    cam = poseCamara(t, [orbP(ev.es3, mas(ap, [0, 0.02, 0]), 1.1, 0.3, 0.35, 36), orbP(ev.sale - 0.5, mas(ap, [0.12, 0.03, 0.03]), 1.3, 0.25, 0.3, 36), orbP(ev.grillos - 0.6, mas(ap, [0.18, 0.03, 0.06]), 1.5, 0.2, 0.25, 38), orbP(ev.nuevo - 0.5, mas(nueva, [0, 0.03, 0]), 1.05, 0.4, 0.25, 34)], 0.8);
  } else if (tr === 'importante' || tr === 'veinte') {
    ap = enAncha(0.15, 0.12);
    ary = -0.7;
    const uni = tr === 'veinte' && t > ev.universidad - 0.3 && t < ev.trabajo - 0.3;
    const trab = tr === 'veinte' && t > ev.trabajo - 0.3;
    if (uni)
      accesorio = (
        <group position={[0.025, 0.062, 0]} scale={1.6}>
          <Birrete />
        </group>
      );
    if (trab)
      accesorio = (
        <group position={[0.07, 0.03, 0]} scale={1.6}>
          <Corbata />
        </group>
      );
    a.feliz = uni || trab ? 1 : 0;
    cam = tr === 'importante' ? orb(centroAncha, lerp(1.9, 1.7, r(t, ev.pero4, 3)), 0.12, 0.25, 40) : poseCamara(t, [orbP(ev.es4, centroAncha, 1.7, 0.15, 0.25, 40), orbP(ev.escuela - 0.5, mas(ap, [0, 0.05, 0]), 1.05, 0.55, 0.3, 32)], 0.9);
  } else {
    const entra = r(t, ev.tranquila - 0.6, 1.2);
    ap = enAncha(lerp(0.0, 0.2, entra), lerp(0.12, -0.02, entra));
    ary = entra > 0 ? 0.2 : -0.7;
    a.anda = entra > 0 && entra < 1 ? 1 : 0;
    a.feliz = r(t, ev.feliz - 0.3, 0.3);
    cam = poseCamara(t, [orbP(ev.ahora - 0.2, centroAncha, 1.8, 0.12, 0.25, 40), orbP(ev.aterradora - 0.6, mas(ap, [0.03, 0.04, 0]), 0.9, 0.7, 0.18, 30), orbP(ev.tranquila - 0.8, centroAncha, 1.6, 0.15, 0.25, 40)], 0.9);
  }

  const enMano = tr === 'tio';
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={3.8} centro={[0.2, 0.6, -0.8]} dir={[-0.45, 1, 0.6]} sol={1.15} cielo={2.35} tono="#fff4e2" />
      <PostAO radio={0.3} fuerza={0.35} />
      <Sala t={t} noche={0} e={{}} sinCama sinComida />
      <Pecera ancha={ancha} />
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.0, 0.68]} rotation={[0, -0.6, 0]} scale={1.6}>
            <Tarantula {...a} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={ap} rotation={[0, ary, 0]}>
          <group rotation={[arx, 0, 0]} position={[0, arx > 1 ? 0.1 * ESC : 0, 0]} scale={ESC}>
            <Tarantula {...a} />
            {accesorio}
          </group>
        </group>
      )}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  tarantula: (
    <g>
      {[-1, 1].map((s) =>
        [0, 1, 2, 3].map((i) => (
          <path key={`${s}${i}`} d={`M50 54 L${50 + s * (22 + i * 2)} ${34 + i * 10} L${50 + s * (36 + i * 2)} ${58 + i * 8}`} fill="none" stroke="#2a2220" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        )),
      )}
      {[-1, 1].map((s) => [0, 1, 2, 3].map((i) => <circle key={`k${s}${i}`} cx={50 + s * (22 + i * 2)} cy={34 + i * 10} r={4} fill="#e0643a" />))}
      <ellipse cx={50} cy={70} rx={14} ry={13} fill="#2a2220" stroke="#16171c" strokeWidth={3} />
      <ellipse cx={50} cy={48} rx={11} ry={9} fill="#d9a065" stroke="#16171c" strokeWidth={3} />
      <circle cx={46} cy={44} r={2.5} fill="#16171c" />
      <circle cx={54} cy={44} r={2.5} fill="#16171c" />
    </g>
  ),
  peceraAlta: (
    <g>
      <rect x={34} y={10} width={32} height={78} rx={3} fill="#dff4fb" stroke="#16171c" strokeWidth={4} />
      <path d="M50 84 L46 30" stroke="#7a5236" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  peceraAncha: (
    <g>
      <rect x={10} y={40} width={80} height={40} rx={3} fill="#dff4fb" stroke="#16171c" strokeWidth={4} />
      <rect x={12} y={62} width={76} height={16} fill="#7a5236" />
    </g>
  ),
  globoAgua: (
    <g>
      <ellipse cx={50} cy={44} rx={22} ry={26} fill="#5fb6ef" stroke="#16171c" strokeWidth={4} />
      <path d="M46 70 L54 70 L50 78Z" fill="#4a9ad8" stroke="#16171c" strokeWidth={3} />
      <ellipse cx={42} cy={34} rx={5} ry={8} fill="#fff" opacity={0.6} />
    </g>
  ),
  pelitos: (
    <g>
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={`M${20 + (i % 3) * 25} ${24 + Math.floor(i / 3) * 22} l12 -6`} stroke="#7a4a30" strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  ),
  noTocar: (
    <g>
      <path d="M40 80 L40 40 C40 32 50 32 50 40 L50 30 C50 22 60 22 60 30 L60 40 C60 34 70 34 70 42 L70 64 C70 76 60 84 50 84Z" fill="#f0b694" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={52} r={40} fill="none" stroke="#e0453a" strokeWidth={7} />
      <path d="M22 24 L78 80" stroke="#e0453a" strokeWidth={7} />
    </g>
  ),
  panzaArriba: (
    <g>
      <ellipse cx={50} cy={64} rx={20} ry={14} fill="#2a2220" stroke="#16171c" strokeWidth={4} />
      {[-1, 1].map((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M${50 + s * 10} 56 C${50 + s * (16 + i * 6)} 40 ${50 + s * (10 + i * 4)} 30 ${50 + s * (6 + i * 4)} 34`} fill="none" stroke="#2a2220" strokeWidth={5} strokeLinecap="round" />))}
    </g>
  ),
  traje: (
    <g>
      <path d="M30 20 L50 30 L70 20 L84 40 L72 46 L72 86 L28 86 L28 46 L16 40Z" fill="#5a8ad8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M50 30 L46 50 L50 62 L54 50Z" fill="#e0453a" />
    </g>
  ),
  escuela: (
    <g>
      <rect x={20} y={40} width={60} height={46} fill="#f2c98a" stroke="#16171c" strokeWidth={4} />
      <path d="M14 42 L50 16 L86 42Z" fill="#e0453a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <rect x={42} y={60} width={16} height={26} fill="#7a5232" />
    </g>
  ),
  birrete: (
    <g>
      <path d="M10 40 L50 24 L90 40 L50 56Z" fill="#1e1e26" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 48 L30 66 C40 74 60 74 70 66 L70 48" fill="#1e1e26" stroke="#16171c" strokeWidth={4} />
      <path d="M82 42 L82 64" stroke="#f2c040" strokeWidth={4} />
    </g>
  ),
  maletin: (
    <g>
      <rect x={16} y={36} width={68} height={46} rx={6} fill="#8a5c38" stroke="#16171c" strokeWidth={4} />
      <path d="M38 36 L38 26 L62 26 L62 36" fill="none" stroke="#16171c" strokeWidth={4} />
      <rect x={44} y={52} width={12} height={8} fill="#f2c040" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.mexico - 0.05, 'hoja', 'México'],
  [ev.tamano - 0.05, 'mano', 'del tamaño de tu mano'],
  [ev.tarantula - 0.05, 'tarantula', 'tarántula', 'ok', ev.tarantula + 0.3],
  [ev.alta - 0.05, 'peceraAlta', 'pecera alta', 'ok', ev.listo],
  [ev.cae - 0.05, 'golpe', 'se cae', 'no', ev.lastima],
  [ev.globo - 0.05, 'globoAgua', 'globo de agua'],
  [ev.ancho - 0.05, 'peceraAncha', 'a lo ancho'],
  [ev.suelo - 0.15, 'casa', 'su suelo', 'ok', ev.suelo + 0.1],
  [ev.pica - 0.05, 'mano', 'te pica', 'no', ev.mano2],
  [ev.pelitos - 0.05, 'pelitos', 'lanza pelitos'],
  [ev.defenderse - 0.05, 'guardia', 'se defiende'],
  [ev.arriba - 0.05, 'panzaArriba', 'panza arriba'],
  [ev.cambiando - 0.05, 'muda', 'cambia de piel'],
  [ev.toques - 0.05, 'noTocar', 'no la toques'],
  [ev.nuevo - 0.15, 'traje', 'traje nuevo', 'ok', ev.nuevo + 0.1],
  [ev.veinte - 0.05, 'calendario', 'más de 20 años'],
  [ev.universidad - 0.05, 'birrete', 'universidad'],
  [ev.feliz - 0.15, 'tarantula', 'tarántula feliz', 'ok', ev.feliz + 0.1],
];
const DER: Ic[] = [
  [ev.peluda - 0.05, 'pelitos', 'araña peluda'],
  [ev.rojas - 0.05, 'tarantula', 'patas rojas y negras'],
  [ev.felicidades + 0.3, '', ''],
  [ev.ramita - 0.05, 'rama', 'una ramita', 'ok', ev.listo],
  [ev.revienta - 0.05, 'golpe', 'se revienta', 'no', ev.revienta + 0.3],
  [ev.cavar - 0.05, 'cavar', 'tierra para cavar', 'ok', ev.cavar + 0.4],
  [ev.ortiga - 0.05, 'hoja', 'pican como ortiga'],
  [ev.toca - 0.15, 'noTocar', 'se mira, no se toca', 'ok', ev.toca + 0.1],
  [ev.muerta - 0.05, 'calavera', 'no está muerta', 'no', ev.muerta + 0.3],
  [ev.esqueleto - 0.05, 'muda', 'sale del esqueleto'],
  [ev.grillos - 0.05, 'grillo', 'ni grillos', 'no', ev.grillos + 0.3],
  [ev.hembra - 0.05, 'tarantula', 'tarántula hembra'],
  [ev.escuela - 0.05, 'escuela', 'la escuela'],
  [ev.trabajo - 0.05, 'maletin', 'primer trabajo'],
  [ev.tranquila - 0.1, 'corazon', 'tranquila', 'ok', ev.tranquila + 0.2],
];

const ROJAS = new Set([
  'méxico', 'araña', 'peluda', 'tamaño', 'mano', 'patas', 'rojas', 'negras', 'felicidades', 'tarántula', 'pecera', 'alta', 'ramita', 'listo', 'cae', 'lastima', 'panza', 'globo', 'agua', 'revienta', 'ancho', 'tierra',
  'cavar', 'suelo', 'tocas', 'pica', 'asusta', 'rasca', 'pelitos', 'ortiga', 'defenderse', 'toca', 'arriba', 'moverse', 'muerta', 'piel', 'esqueleto', 'traje', 'toques', 'grillos', 'nuevo', 'importante', 'hembra', '20',
  'años', 'escuela', 'universidad', 'trabajo', 'feliz', 'aterradora', 'tranquila',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const TarantulaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  return (
    <AbsoluteFill style={{background: '#cdd6de'}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Titulo texto="+20 AÑOS" color="#e0453a" o={tr === 'veinte' ? ventana(t, ev.veinte - 0.1, ev.escuela - 0.4, 0.25) : 0} y={420} size={130} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.tranquila + 0.2} texto="TRANQUILA" sub="se mira, no se toca" color="#e0643a" />
      <Audio src={staticFile('tarantula/voz.wav')} />
      <Audio src={staticFile('tarantula/musica.wav')} />
    </AbsoluteFill>
  );
};
