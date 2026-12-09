import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/flamenco.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, ventana, tiemposPalabras, tuboAhusado} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, texArena, toro, Cuenco} from './acabado';
import {Sala, tele} from './Fenec';
import {Patio} from './Capibara';
import {FUENTE} from '../serie/tema';

export const DURACION_FLAMENCO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  vuelve: T('vuelve'),
  yucatan: T('yucatán'),
  pajaro: T('pájaro'),
  rosado1: T('rosado', 1),
  patas: T('patas'),
  larguisimas: T('larguísimas'),
  cuello: T('cuello'),
  pregunta: T('pregunta'),
  felicidades: T('felicidades'),
  flamenco1: T('flamenco', 1),
  pones: T('pones'),
  patio: T('patio'),
  das: T('das'),
  alpiste: T('alpiste'),
  listo: T('listo'),
  pero1: T('pero', 1),
  meses: T('meses'),
  poniendo: T('poniendo'),
  blanco: T('blanco'),
  es1: T('es', 1),
  nace: T('nace'),
  rosado2: T('rosado', 2),
  se1: T('se', 2),
  rosado3: T('rosado', 3),
  come: T('come'),
  algas: T('algas'),
  camarones: T('camarones'),
  naranja: T('naranja'),
  sin1: T('sin'),
  pierde1: T('pierde', 1),
  color2: T('color', 2),
  maquillaje: T('maquillaje'),
  pero2: T('pero', 2),
  comiendo: T('comiendo'),
  reves: T('revés'),
  es2: T('mete') - 0.22,
  mete: T('mete'),
  agua: T('agua'),
  colador: T('colador'),
  deja: T('deja'),
  barro: T('barro'),
  atrapa: T('atrapa'),
  bichitos: T('bichitos'),
  necesita: T('necesita'),
  laguna: T('laguna'),
  profunda: T('profunda'),
  comedor: T('comedor'),
  pero3: T('pero', 3),
  horas: T('horas'),
  pata: T('pata'),
  es3: T('así', 1) - 0.21,
  pierde2: T('pierde', 2),
  calor: T('calor'),
  cansa: T('cansa'),
  cuerpo: T('cuerpo'),
  traba: T('traba'),
  tripode: T('trípode'),
  dormir: T('dormir'),
  pero4: T('pero', 4),
  raro: T('raro'),
  feliz: T('feliz'),
  solo: T('solo', 2),
  es4: T('vive') - 0.22,
  bandadas: T('bandadas'),
  miles: T('miles'),
  si1: T('si', 2),
  muchos: T('muchos'),
  nido: T('nido'),
  zoologicos: T('zoológicos'),
  espejos: T('espejos'),
  crean: T('crean'),
  mas: T('más', 2),
  ahora: T('ahora'),
  entiendes: T('entiendes'),
  flamenco2: T('flamenco', 3),
  bailando: T('bailando'),
  grupo: T('grupo'),
  moviendo: T('moviendo'),
  cabeza3: T('cabeza', 3),
  buscando: T('buscando'),
  pareja: T('pareja'),
};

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
const q = (k: number, n = 12) => Math.round(cl(k) * n) / n;
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), q(k)).getHexString();
const seguir = (cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number}, c2: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number}, k: number) => {
  if (k <= 0) return cam;
  return {pos: cam.pos.clone().lerp(c2.pos, k), obj: cam.obj.clone().lerp(c2.obj, k), fov: lerp(cam.fov, c2.fov, k)};
};

// ---------- flamenco (alto ≈ 1.75, mira a +Z, patas en y=0) ----------
const ROSA = '#f4789a';
const ROSA_ALA = '#ec4f78';
const BLANCO = '#f4efe9';
const PATA_R = '#f08aa0';
type Cuello = {erguido?: number; abajo?: number; dormido?: number; alto?: number};
const POSES: Record<string, {p: V3[]; rx: number; ry: number}> = {
  erguido: {p: [[0, 1.12, 0.24], [0, 1.48, 0.46], [0, 1.36, 0.02], [0, 1.72, 0.12]], rx: 0.15, ry: 0},
  abajo: {p: [[0, 1.12, 0.24], [0, 1.3, 0.6], [0, 0.6, 0.78], [0, 0.12, 0.66]], rx: Math.PI, ry: 0},
  dormido: {p: [[0, 1.12, 0.24], [0, 1.42, 0.34], [0, 1.42, 0.0], [0, 1.24, -0.12]], rx: -0.1, ry: Math.PI},
  alto: {p: [[0, 1.12, 0.24], [0, 1.4, 0.32], [0, 1.66, 0.3], [0, 1.92, 0.26]], rx: 0.05, ry: 0},
};
const pesos = (c: Cuello) => {
  const w = {erguido: c.erguido ?? 0, abajo: q(c.abajo ?? 0, 16), dormido: q(c.dormido ?? 0, 16), alto: q(c.alto ?? 0, 16)};
  w.erguido = Math.max(0, 1 - w.abajo - w.dormido - w.alto);
  return w;
};
const curvaCuello = (c: Cuello) => {
  const w = pesos(c);
  const ctrl = [0, 1, 2, 3].map((i) => {
    const v = new THREE.Vector3();
    for (const k of Object.keys(w) as (keyof typeof w)[]) v.add(new THREE.Vector3(...POSES[k].p[i]).multiplyScalar(w[k]));
    return v;
  });
  const curva = new THREE.CubicBezierCurve3(ctrl[0], ctrl[1], ctrl[2], ctrl[3]);
  let rx = 0;
  let ry = 0;
  for (const k of Object.keys(w) as (keyof typeof w)[]) {
    rx += POSES[k].rx * w[k];
    ry += POSES[k].ry * w[k];
  }
  return {curva, rx, ry, key: `${w.abajo}|${w.dormido}|${w.alto}`};
};
const geoCuello = (c: Cuello) => {
  const {curva, key} = curvaCuello(c);
  return G(`flamCuello|${key}`, () => tuboAhusado(curva.getPoints(24), (u) => lerp(0.06, 0.034, u), 48, 12));
};
const geoCuerpoF = G('flamCuerpo', () => {
  const g = new THREE.SphereGeometry(1, 40, 28);
  // más ancho adelante (pecho) y en punta atrás (cola)
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const k = z < 0 ? 1 + z * 0.35 : 1;
    p.setXYZ(i, p.getX(i) * 0.19 * k, p.getY(i) * 0.19 * k + (z < 0 ? -z * 0.04 : 0), z * 0.36);
  }
  g.computeVertexNormals();
  return g;
});
const geoAlaF = G('flamAla', () => {
  const g = new THREE.SphereGeometry(1, 28, 18);
  g.scale(0.05, 0.13, 0.3);
  return g;
});
const geoPicoBase = G('flamPicoBase', () => {
  const g = new THREE.CylinderGeometry(0.022, 0.032, 0.09, 14);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.045);
  return g;
});
const geoPicoPunta = G('flamPicoPunta', () => {
  const g = new THREE.ConeGeometry(0.022, 0.08, 14);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.04);
  return g;
});
const geoPata = G('flamPata', () => new THREE.ConeGeometry(0.06, 0.07, 3));

export type EstadoF = {
  color?: number; // 1 rosado, 0 blanco
  cuello?: Cuello;
  anda?: number;
  unaPata?: number;
  alas?: number;
  pico?: number;
  mira?: number;
  ojos?: number; // 1 abiertos
  triste?: number;
  calorPata?: number;
};
const PIERNA_A = 0.47;
const PIERNA_B = 0.48;
const Pierna: React.FC<{a1: number; a2: number; color: string}> = ({a1, a2, color}) => (
  <group rotation={[a1, 0, 0]}>
    <P geo={capsula(0.022, PIERNA_A, 8)} color={color} position={[0, -PIERNA_A / 2, 0]} />
    <group position={[0, -PIERNA_A, 0]} rotation={[a2, 0, 0]}>
      <P geo={esf(0.03, 12)} color={color} />
      <P geo={capsula(0.019, PIERNA_B, 8)} color={color} position={[0, -PIERNA_B / 2, 0]} />
      <group position={[0, -PIERNA_B - 0.005, 0.02]} rotation={[-a1 - a2, 0, 0]}>
        <P geo={geoPata} color={color} rotation={[0, 0, 0]} scale={[1, 0.25, 1.1]} position={[0, 0, 0.02]} />
      </group>
    </group>
  </group>
);
export const Flamenco: React.FC<{t: number; e?: EstadoF}> = ({t, e = {}}) => {
  const {color = 1, cuello = {erguido: 1}, anda = 0, unaPata = 0, alas = 0, pico = 0, mira = 0, ojos = 1, triste = 0, calorPata = 0} = e;
  const cq = q(color);
  const cuerpoC = mezcla(BLANCO, ROSA, cq);
  const alaC = mezcla('#ece6e0', ROSA_ALA, cq);
  const pataC = mezcla('#e8d0cc', PATA_R, cq);
  const {curva, rx, ry} = curvaCuello(cuello);
  const fin = curva.getPoint(1);
  const paso = Math.sin(t * 6) * 0.38 * anda;
  const sube = Math.abs(Math.sin(t * 6)) * 0.02 * anda;
  // pata derecha recogida: muslo adelante, tarso doblado hacia atrás
  const derA1 = lerp(-paso, -0.55, unaPata);
  const derA2 = lerp(Math.max(0, -Math.sin(t * 6)) * 0.9 * anda, 2.65, unaPata);
  const izqA1 = paso * (1 - unaPata);
  const izqA2 = Math.max(0, Math.sin(t * 6)) * 0.9 * anda * (1 - unaPata);
  return (
    <group position={[0, sube, 0]}>
      {/* patas */}
      <group position={[-0.07, 0.96, -0.02]}>
        <Pierna a1={izqA1} a2={izqA2} color={pataC} />
      </group>
      <group position={[0.07, 0.96, -0.02]}>
        <Pierna a1={derA1} a2={derA2} color={pataC} />
      </group>
      {calorPata > 0 && <Halo pos={[0.07, 0.9, 0.0]} o={calorPata * 0.7} escala={0.35} color="#ff9a4a" />}
      {/* cuerpo */}
      <group position={[0, 1.05, 0]} rotation={[-0.12 + triste * 0.1, 0, Math.sin(t * 1.3) * 0.02]}>
        <P geo={geoCuerpoF} color={cuerpoC} />
        {/* alas plegadas con plumas negras atrás; se abren */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.16, 0.03, 0.02]} rotation={[0, 0, s * alas * 1.3]}>
            <group rotation={[0, 0, s * alas * 0.3]} position={[0, alas * 0.12, 0]}>
              <P geo={geoAlaF} color={alaC} position={[s * alas * 0.1, 0, 0]} />
              <P geo={esf(1, 16)} color="#1d1d24" position={[s * 0.01, 0.02, -0.27]} scale={[0.035, 0.07, 0.11]} />
            </group>
          </group>
        ))}
        {/* colita */}
        <P geo={G('flamCola', () => new THREE.ConeGeometry(0.06, 0.16, 10))} color={alaC} position={[0, 0.03, -0.4]} rotation={[-Math.PI / 2 - 0.25, 0, 0]} scale={[1, 1, 0.5]} />
      </group>
      {/* cuello */}
      <group position={[0, -0.0, 0]}>
        <P geo={geoCuello(cuello)} color={cuerpoC} linea={0} />
      </group>
      {/* cabeza */}
      <group position={[fin.x, fin.y, fin.z]} rotation={[rx, ry + mira, 0]}>
        <P geo={esf(0.062, 22)} color={cuerpoC} scale={[0.95, 0.95, 1.1]} />
        {/* ojos */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.05, 0.016, 0.02]}>
            {ojos > 0.5 ? (
              <>
                <P geo={esf(0.017, 12)} color="#ffd23a" scale={[0.6, 1, 1]} linea={0} silueta={0.6} />
                <P geo={esf(0.009, 8)} color="#16171c" position={[s * 0.007, 0, 0.004]} linea={0} silueta={0} />
                {triste > 0.3 && <P geo={esf(0.019, 10)} color={cuerpoC} position={[s * 0.002, 0.008, 0]} scale={[0.65, 0.6, 1]} linea={0} silueta={0} />}
              </>
            ) : (
              <P geo={capsula(0.004, 0.022, 6)} color="#16171c" position={[s * 0.005, 0, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
            )}
          </group>
        ))}
        {/* pico: base clara, se dobla hacia abajo, punta negra */}
        <group position={[0, -0.01, 0.05]} rotation={[0.25 - pico * 0.2, 0, 0]}>
          <P geo={geoPicoBase} color="#f8dede" />
          <group position={[0, 0, 0.085]} rotation={[0.85, 0, 0]}>
            <P geo={geoPicoPunta} color="#1d1d24" />
          </group>
        </group>
        {pico > 0.1 && (
          <group position={[0, -0.03, 0.05]} rotation={[0.25 + pico * 0.5, 0, 0]}>
            <P geo={geoPicoBase} color="#f0c8c8" scale={[0.85, 0.6, 0.9]} />
          </group>
        )}
      </group>
    </group>
  );
};

/** Flamenco simple para bandadas grandes (cuello fijo cacheado). */
const FlamSimple: React.FC<{t: number; i: number; abajo?: boolean}> = ({t, i, abajo}) => {
  const c = abajo ? {abajo: 1} : {erguido: 1};
  const {curva, rx} = curvaCuello(c);
  const fin = curva.getPoint(1);
  return (
    <group>
      {[-1, 1].map((s) => (
        <P key={s} geo={cil(0.018, 0.018, 0.96, 6)} color={PATA_R} position={[s * 0.06, 0.48, 0]} linea={0} silueta={0.6} />
      ))}
      <group position={[0, 1.05, 0]} rotation={[-0.12, 0, 0]}>
        <P geo={geoCuerpoF} color={ROSA} linea={0} silueta={0.8} />
        {[-1, 1].map((s) => (
          <P key={s} geo={geoAlaF} color={ROSA_ALA} position={[s * 0.16, 0.03, 0.02]} linea={0} silueta={0.6} />
        ))}
      </group>
      <P geo={geoCuello(c)} color={ROSA} linea={0} silueta={0.8} />
      <group position={[fin.x, fin.y, fin.z]} rotation={[rx, Math.sin(t * 0.8 + i) * 0.5, 0]}>
        <P geo={esf(0.062, 14)} color={ROSA} linea={0} silueta={0.8} />
        <P geo={geoPicoBase} color="#1d1d24" position={[0, -0.01, 0.05]} rotation={[0.6, 0, 0]} linea={0} silueta={0.5} />
      </group>
    </group>
  );
};

/** Pichón gris y esponjoso. */
const Pichon: React.FC<{t: number}> = ({t}) => (
  <group rotation={[0, 0, Math.sin(t * 2) * 0.05]}>
    {[-1, 1].map((s) => (
      <P key={s} geo={capsula(0.02, 0.2, 8)} color="#9a8f8a" position={[s * 0.05, 0.12, 0]} />
    ))}
    <P geo={esf(0.15, 22)} color="#b8b4b2" position={[0, 0.33, 0]} scale={[1, 0.9, 1.1]} />
    {Array.from({length: 10}, (_, i) => (
      <P key={i} geo={esf(0.04, 8)} color="#cbc7c4" position={[Math.sin(i * 2.2) * 0.13, 0.33 + Math.cos(i * 1.7) * 0.1, Math.cos(i * 2.2) * 0.14]} linea={0} silueta={0.6} />
    ))}
    <P geo={esf(0.08, 18)} color="#b8b4b2" position={[0, 0.52, 0.08]} />
    <P geo={G('pichonPico', () => new THREE.ConeGeometry(0.02, 0.07, 10))} color="#2a2a30" position={[0, 0.5, 0.18]} rotation={[Math.PI / 2 + 0.3, 0, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.013, 8)} color="#16171c" position={[s * 0.045, 0.54, 0.14]} linea={0} silueta={0} />
    ))}
  </group>
);

/** Camarón chiquito naranja (mira a +X). */
const Camaron: React.FC = () => (
  <group>
    {[0, 1, 2, 3].map((i) => (
      <P key={i} geo={esf(0.02 - i * 0.003, 10)} color="#ff8a3a" position={[-i * 0.022, Math.sin(i * 0.8) * 0.01, 0]} linea={0} silueta={0.7} />
    ))}
    <P geo={capsula(0.002, 0.05, 4)} color="#e0602a" position={[0.03, 0.01, 0]} rotation={[0, 0, -1.2]} linea={0} silueta={0} />
  </group>
);

// ---------- tío Claudio con guayabera yucateca ----------
let _guaya: THREE.CanvasTexture | null = null;
const texGuayabera = () =>
  (_guaya ??= canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = '#fbf8f0';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(160,150,130,0.55)';
      g.lineWidth = 3;
      for (const x of [40, 56, 72, 184, 200, 216]) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, 256);
        g.stroke();
      }
    },
    [1, 1],
  ));
export const TioGuayabera: React.FC<{t: number; anda: number; brazos?: number; saluda?: number; susto?: number; ofrece?: number; feliz?: number}> = ({t, anda, brazos = 0, saluda = 0, susto = 0, ofrece = 0, feliz = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const PANT = '#d9c7a4';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color={PANT} position={[0, -0.43, 0]} />
          <P geo={cajaR(0.2, 0.13, 0.34, 0.06)} color="#7a4a2a" position={[0, -0.88, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color="#ffffff" mapa={texGuayabera()} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {/* bolsillos de la guayabera */}
        {[-1, 1].map((s) =>
          [1.5, 1.18].map((y) => <P key={`${s}${y}`} geo={cajaR(0.14, 0.12, 0.03, 0.02)} color="#f2eee4" position={[s * 0.15, y, 0.262 - (y < 1.3 ? 0.0 : 0.01)]} rotation={[0, s * 0.35, 0]} />),
        )}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.15, 0.03, 0.11, 0.012)} color="#f2eee4" position={[s * 0.08, 1.74, 0.2]} rotation={[-0.6, 0, s * -0.5]} />
        ))}
        {[1.58, 1.42, 1.26, 1.1].map((y, i) => (
          <P key={i} geo={esf(0.016, 10)} color="#c8b89a" position={[0, y, 0.272 - i * 0.004]} linea={0} silueta={0} />
        ))}
        {[-1, 1].map((s) => {
          let ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          let oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          if (s > 0 && ofrece > 0) {
            ox = lerp(ox, -1.35, ofrece);
            oz = lerp(oz, 0.15, ofrece);
          }
          ox = lerp(ox, -2.5 + Math.sin(t * 18 + s) * 0.08, susto);
          oz = lerp(oz, -0.45, susto);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.088, 0.3)} color="#ffffff" mapa={texGuayabera()} position={[0, -0.18, 0]} />
              <P geo={capsula(0.065, 0.24)} color={PIEL} position={[0, -0.52, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        <group position={[0, 2.04, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * (1.3 + feliz * 0.25)]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.4} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, susto > 0.3 ? 1.35 : 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + susto * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* sombrero panamá */}
          <P geo={cil(0.44, 0.46, 0.022, 48)} color="#f1e6c8" position={[0, 0.18, 0]} rotation={[0.06, 0, 0]} />
          <P geo={cil(0.24, 0.27, 0.2, 32)} color="#f1e6c8" position={[0, 0.29, -0.01]} />
          <P geo={esf(0.24, 28)} color="#f1e6c8" position={[0, 0.38, -0.01]} scale={[1, 0.3, 1]} />
          <P geo={cil(0.272, 0.272, 0.05, 32)} color="#2a2420" position={[0, 0.215, -0.01]} linea={0} />
        </group>
      </group>
    </group>
  );
};

// ---------- jaula alta con rueditas ----------
const JW = 0.72;
const JH = 1.5;
const JD = 0.9;
const Jaula: React.FC<{rampa?: number}> = ({rampa = 0}) => {
  const mad = '#c8955a';
  const mad2 = '#a87645';
  return (
    <group>
      {/* base con rueditas */}
      <P geo={cajaR(JW + 0.04, 0.06, JD + 0.04, 0.02)} color={mad2} position={[0, 0.1, 0]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <group key={`${sx}${sz}`} position={[sx * (JW / 2 - 0.05), 0.04, sz * (JD / 2 - 0.06)]}>
            <P geo={cil(0.04, 0.04, 0.03, 14)} color="#2a2a30" rotation={[0, 0, Math.PI / 2]} />
          </group>
        )),
      )}
      {/* postes */}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`p${sx}${sz}`} geo={cajaR(0.05, JH, 0.05, 0.012)} color={mad2} position={[sx * (JW / 2), 0.1 + JH / 2, sz * (JD / 2)]} />))}
      {/* listones a los costados y atrás (dejan ver) */}
      {[0.35, 0.75, 1.15, JH].map((y) => (
        <group key={y}>
          {[-1, 1].map((s) => (
            <P key={s} geo={cajaR(0.03, 0.07, JD, 0.01)} color={mad} position={[s * (JW / 2), 0.1 + y - 0.04, 0]} />
          ))}
          <P geo={cajaR(JW, 0.07, 0.03, 0.01)} color={mad} position={[0, 0.1 + y - 0.04, -JD / 2]} />
          {y === JH && <P geo={cajaR(JW, 0.07, 0.03, 0.01)} color={mad} position={[0, 0.1 + y - 0.04, JD / 2]} />}
        </group>
      ))}
      {/* puerta-rampa adelante (bisagra abajo) */}
      <group position={[0, 0.13, JD / 2 + 0.01]} rotation={[rampa * 1.25, 0, 0]}>
        {[0.15, 0.45, 0.75, 1.05].map((y) => (
          <P key={y} geo={cajaR(JW - 0.04, 0.08, 0.03, 0.01)} color={mad} position={[0, y, 0]} />
        ))}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.04, 1.2, 0.035, 0.01)} color={mad2} position={[s * (JW / 2 - 0.04), 0.6, 0.005]} />
        ))}
      </group>
      {/* etiqueta "frágil" */}
      <P geo={cajaR(0.22, 0.12, 0.01, 0.01)} color="#fff6d8" position={[JW / 2 + 0.02, 0.6, 0.1]} rotation={[0, Math.PI / 2, 0]} linea={0} />
    </group>
  );
};

// ---------- tramos ----------
type Tramo = 'tio' | 'patio' | 'maquillaje' | 'reves' | 'colador' | 'pata' | 'solo' | 'bandada' | 'zoo' | 'final';
const tramo = (t: number): Tramo =>
  t < ev.pones - 0.12
    ? 'tio'
    : t < ev.es1 - 0.12
      ? 'patio'
      : t < ev.pero2 - 0.12
        ? 'maquillaje'
        : t < ev.es2
          ? 'reves'
          : t < ev.pero3 - 0.12
            ? 'colador'
            : t < ev.pero4 - 0.12
              ? 'pata'
              : t < ev.es4
                ? 'solo'
                : t < ev.zoologicos - 0.12
                  ? 'bandada'
                  : t < ev.ahora - 0.12
                    ? 'zoo'
                    : 'final';
const afuera = (tr: Tramo) => tr !== 'tio';

// ---------- escena 1: llega el tío ----------
const JAULA_X = 0.1;
const flamTio = (t: number): {p: V3; ry: number; anda: number} => {
  const sale = ev.patas - 0.15;
  const enJaula: V3 = [JAULA_X, 0.13, -0.05];
  if (t < sale) return {p: enJaula, ry: 0, anda: 0};
  const k = r(t, sale, 1.1);
  return {p: [lerp(JAULA_X, JAULA_X + 0.15, k), lerp(0.13, 0, cl(k * 2.2)), lerp(-0.05, 1.25, k)], ry: 0, anda: k < 1 ? 1 : 0};
};
const EscenaTio: React.FC<{t: number}> = ({t}) => {
  const llega = r(t, 0, 2.5);
  const tioX = lerp(-3.6, -1.0, llega);
  const giro = lerp(Math.PI / 2, 0.25, r(t, 2.3, 0.6));
  const jx = lerp(-2.75, JAULA_X, llega);
  const rampa = r(t, ev.patas - 0.5, 0.35);
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones, 0.3);
  const f = flamTio(t);
  const grita = r(t, ev.flamenco1 - 0.08, 0.15);
  const pregunta = ventana(t, ev.cuello - 0.1, ev.felicidades + 0.1, 0.2);
  const cam = seguir(
    poseCamara(
      t,
      [
        [0, [-1.0, 1.7, 7.4], [-1.2, 1.2, 0], 42],
        orbP(ev.pajaro - 0.3, [JAULA_X, 1.15, 0.1], 3.8, 0.12, 0.08, 36),
        orbP(ev.patas - 0.3, [-0.4, 1.0, 0.5], 6.6, 0.12, 0.08, 40),
        orbP(ev.cuello - 0.35, [JAULA_X + 0.3, 1.0, 1.25], 3.8, 0.45, 0.05, 36),
        [ev.felicidades - 0.25, [-0.4, 1.6, 7.6], [-0.4, 1.05, 0.5], 42],
        orbP(ev.flamenco1 - 0.3, [-0.45, 1.05, 0.7], 6.4, 0.1, 0.08, 40),
      ],
      0.75,
    ),
    orb([lerp(jx, JAULA_X, 0.5) - 0.3, 1.05, 0.2], 5.6, 0.1, 0.1, 40),
    t < 2.4 ? 0.6 * (1 - r(t, 1.8, 0.6)) : 0,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={5} centro={[-0.4, 0.8, -0.4]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida e={{puerta: ventana(t, 0, 2.4, 0.5)}} />
      <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
        <TioGuayabera t={t} anda={t < 2.5 ? 1 : 0} brazos={t < 2.5 ? 1 : 0} saluda={saluda} feliz={1} />
      </group>
      <group position={[jx, 0, 0]}>
        <Jaula rampa={rampa} />
      </group>
      <group position={[jx - JAULA_X + f.p[0], f.p[1], f.p[2]]} rotation={[0, f.ry, 0]}>
        <Flamenco t={t} e={{anda: f.anda, cuello: {alto: grita * 0.8, erguido: 1}, pico: grita * Math.abs(Math.sin((t - ev.flamenco1) * 10)), alas: grita * 0.5, mira: t < ev.patas ? Math.sin(t * 1.3) * 0.4 : 0}} />
      </group>
      {pregunta > 0 && <Sprite tex={texPregunta()} pos={[JAULA_X + 0.55, 1.5, 1.3]} escala={[0.36, 0.5]} o={pregunta} />}
    </ConAcabado>
  );
};
let _preg: THREE.CanvasTexture | null = null;
const texPregunta = () =>
  (_preg ??= canvasTex(256, 360, (g) => {
    g.font = `900 330px ${FUENTE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 26;
    g.strokeStyle = '#16171c';
    g.strokeText('?', 128, 190);
    g.fillStyle = '#ffd23a';
    g.fillText('?', 128, 190);
  }));

// ---------- patio ----------
const PX = 20;
const FP: V3 = [PX + 0.35, 0, -0.1];
const PALANGANA: V3 = [FP[0], 0, FP[2] + 0.72];
const EscenaPatio: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  // color: rosado al llegar; se destiñe con los meses y queda blanco en el patio
  const color = tr === 'patio' ? 1 - r(t, ev.meses, 1.4) : 0;
  let e: EstadoF = {color};
  let tio: React.ReactNode = null;
  let extra: React.ReactNode = null;
  let cam;
  let luz: V3 = [0.5, 1, 0.6];
  let noche = 0;
  if (tr === 'patio') {
    const echa = r(t, ev.das - 0.1, 0.6);
    tio = <TioGuayabera t={t} anda={0} brazos={ventana(t, ev.das - 0.4, ev.listo, 0.25) * 0.8} susto={r(t, ev.blanco - 0.3, 0.3) * 0.7} feliz={t < ev.pero1 ? 1 : 0} />;
    e = {color, cuello: {abajo: ventana(t, ev.alpiste + 0.2, ev.pero1, 0.3) * 0.5}, mira: t > ev.pero1 ? Math.sin(t * 1.2) * 0.3 : 0, triste: r(t, ev.blanco - 0.2, 0.4)};
    extra = (
      <>
        <group position={[FP[0] - 0.55, 0, FP[2] + 0.55]}>
          <Cuenco color="#f4efe6" comida="#e0c070" n={echa > 0.5 ? 22 : 0} />
        </group>
        {echa > 0 && echa < 1 && Array.from({length: 14}, (_, i) => <P key={i} geo={esf(0.012, 6)} color="#e0c070" position={[FP[0] - 0.55 + (rnd(i) - 0.5) * 0.08, 0.9 - cl(echa * 1.5 - i * 0.04) * 0.8, FP[2] + 0.55]} linea={0} silueta={0.6} />)}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.pones - 0.12, [FP[0] - 0.62, 1.0, FP[2] + 0.2], 7.2, 0.12, 0.12, 40),
        orbP(ev.das - 0.3, [FP[0] - 0.6, 0.9, FP[2] + 0.4], 6.6, 0.15, 0.22, 40),
        orbP(ev.pero1 - 0.12, [FP[0] - 0.62, 1.0, FP[2] + 0.2], 7.2, 0.1, 0.12, 40),
        orbP(ev.poniendo - 0.3, [FP[0] + 0.05, 1.0, FP[2]], 4.2, 0.95, 0.08, 38),
      ],
      0.7,
    );
  } else if (tr === 'reves') {
    const baja = r(t, ev.comiendo - 0.3, 0.6);
    e = {color: 0, cuello: {abajo: baja}};
    tio = <TioGuayabera t={t} anda={0} susto={r(t, ev.reves - 0.4, 0.3) * 0.6} />;
    extra = <Palangana t={t} />;
    cam = poseCamara(t, [orbP(ev.pero2 - 0.12, [FP[0] - 0.62, 1.0, FP[2] + 0.35], 7.2, 0.2, 0.1, 40), orbP(ev.reves - 0.6, [FP[0] - 0.5, 0.95, FP[2] + 0.45], 6.4, 0.55, 0.12, 40)], 0.7);
  } else if (tr === 'pata') {
    // horas en una pata: la sombra gira (pasa el día); después se traba y se duerme
    const dia = cl((t - ev.pero3) / (ev.dormir - ev.pero3));
    const ang = lerp(-1.2, 1.4, dia);
    luz = [Math.sin(ang), 1, Math.cos(ang) * 0.6];
    noche = r(t, ev.dormir - 0.6, 1.0) * 0.7;
    e = {color: 0, unaPata: r(t, ev.pero3, 0.5), cuello: {dormido: r(t, ev.dormir - 0.4, 0.7)}, ojos: t > ev.dormir + 0.1 ? 0 : 1, calorPata: ventana(t, ev.pierde2 - 0.2, ev.cuerpo - 0.2, 0.3)};
    const traba = r(t, ev.traba - 0.15, 0.2);
    const tripode = ventana(t, ev.tripode - 0.2, ev.dormir - 0.1, 0.25);
    extra = (
      <>
        {traba > 0 && ventana(t, ev.traba - 0.15, ev.tripode + 0.2, 0.2) > 0 && <Sprite tex={texCandado()} pos={[FP[0] - 0.2, 0.55, FP[2] + 0.15]} escala={[0.34 * traba, 0.4 * traba]} o={ventana(t, ev.traba - 0.15, ev.tripode + 0.2, 0.2)} />}
        {tripode > 0 && (
          <group position={[FP[0] + 0.75, 0, FP[2] + 0.2]} scale={tripode}>
            <Tripode />
          </group>
        )}
        {calorFlechas(t, ventana(t, ev.pierde2 - 0.2, ev.cuerpo - 0.2, 0.3))}
        {t > ev.dormir &&
          [0, 1, 2].map((i) => {
            const ph = ((t - ev.dormir) * 0.6 + i / 3) % 1;
            return <Sprite key={i} tex={texZ()} pos={[FP[0] + 0.1 + ph * 0.3, 1.45 + ph * 0.5, FP[2] - 0.1]} escala={[0.12 + ph * 0.08, 0.12 + ph * 0.08]} o={Math.sin(ph * Math.PI)} />;
          })}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.pero3 - 0.12, [FP[0], 0.95, FP[2]], 5.0, 0.25, 0.1, 40),
        orbP(ev.es3, [FP[0], 0.95, FP[2] + 0.05], 4.4, 0.55, 0.1, 38),
        orbP(ev.cuerpo - 0.3, [FP[0] + 0.1, 0.95, FP[2]], 4.4, 0.4, 0.1, 38),
        orbP(ev.tripode - 0.3, [FP[0] + 0.35, 0.9, FP[2]], 4.8, 0.25, 0.1, 40),
        orbP(ev.dormir - 0.4, [FP[0], 1.0, FP[2]], 4.0, 0.6, 0.12, 38),
      ],
      0.7,
    );
  } else {
    // solo y triste
    e = {color: 0, triste: r(t, ev.pero4, 0.4), cuello: {abajo: 0.15}};
    extra = (
      <>
        <Sprite tex={texNubeGris()} pos={[FP[0], 2.1, FP[2]]} escala={[0.7, 0.4]} o={r(t, ev.raro, 0.3)} />
        {r(t, ev.raro, 0.3) > 0 && [0, 1, 2, 3, 4].map((i) => <P key={i} geo={esf(0.015, 8)} color="#7fc8f0" position={[FP[0] - 0.2 + i * 0.1, 1.95 - ((t * 0.9 + i * 0.27) % 0.6), FP[2]]} scale={[1, 1.6, 1]} linea={0} silueta={0.5} sombra={false} />)}
      </>
    );
    cam = poseCamara(t, [orbP(ev.pero4 - 0.12, [FP[0] - 0.2, 1.05, FP[2]], 5.8, 0.2, 0.15, 42), orbP(ev.feliz - 0.4, [FP[0], 1.05, FP[2]], 4.6, 0.15, 0.12, 40)], 1.0);
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.6)} />
      <LucesSuaves area={6} centro={[PX, 0.8, -0.4]} dir={luz} sol={lerp(1.35, 0.7, noche)} cielo={lerp(2.2, 1.2, noche)} tono={noche > 0 ? '#c8d4ff' : '#fff4e2'} />
      <PostAO radio={0.4} fuerza={0.3} />
      <group position={[PX, 0, 0]}>
        <Patio t={t} pileta={false} marcas={[0, 0, 0]} />
      </group>
      {tio && (
        <group position={[FP[0] - 1.25, 0, FP[2] + 0.35]} rotation={[0, 0.75, 0]}>
          {tio}
        </group>
      )}
      {extra}
      <group position={FP} rotation={[0, tr === 'reves' ? 0 : 0.35, 0]}>
        <Flamenco t={t} e={e} />
      </group>
    </ConAcabado>
  );
};
const Palangana: React.FC<{t: number}> = ({t}) => (
  <group position={PALANGANA}>
    <P geo={G('palangana', () => new THREE.CylinderGeometry(0.32, 0.24, 0.16, 32, 1, true))} color="#4f9ad8" position={[0, 0.08, 0]} doble />
    <P geo={cil(0.24, 0.24, 0.01, 32)} color="#4f9ad8" position={[0, 0.005, 0]} />
    <P geo={toro(0.32, 0.02)} color="#3a7ab8" position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
    <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.3, 32]} />
      <meshBasicMaterial color="#9fdcf6" transparent opacity={0.75} depthWrite={false} />
    </mesh>
    {[0, 1].map((i) => (
      <P key={i} geo={toro(0.05 + ((t * 0.8 + i * 0.5) % 1) * 0.2, 0.006)} color="#e6f8ff" position={[0, 0.125, -0.05]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} sombra={false} />
    ))}
  </group>
);
const Tripode: React.FC = () => (
  <group>
    {[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      return <P key={i} geo={capsula(0.015, 1.1, 6)} color="#2a2e36" position={[Math.sin(a) * 0.18, 0.55, Math.cos(a) * 0.18]} rotation={[Math.cos(a) * 0.32, 0, -Math.sin(a) * 0.32]} />;
    })}
    <P geo={cajaR(0.26, 0.17, 0.14, 0.03)} color="#2a2e36" position={[0, 1.18, 0]} />
    <P geo={cil(0.05, 0.05, 0.08, 16)} color="#4a505a" position={[0, 1.18, 0.1]} rotation={[Math.PI / 2, 0, 0]} />
  </group>
);
const calorFlechas = (t: number, o: number) =>
  o > 0 ? [0, 1, 2].map((i) => <Sprite key={`c${i}`} tex={texOndas()} pos={[FP[0] - 0.05 + i * 0.12, 0.75 + ((t * 0.4 + i * 0.3) % 0.25), FP[2] + 0.25]} escala={[0.12, 0.24]} o={o} />) : null;
let _candado: THREE.CanvasTexture | null = null;
const texCandado = () =>
  (_candado ??= canvasTex(220, 260, (g) => {
    g.lineWidth = 12;
    g.strokeStyle = '#16171c';
    g.beginPath();
    g.arc(110, 100, 55, Math.PI, 0);
    g.lineTo(165, 130);
    g.moveTo(55, 100);
    g.lineTo(55, 130);
    g.stroke();
    g.fillStyle = '#ffd23a';
    g.fillRect(25, 120, 170, 125);
    g.strokeRect(25, 120, 170, 125);
    g.fillStyle = '#16171c';
    g.beginPath();
    g.arc(110, 172, 16, 0, Math.PI * 2);
    g.fill();
    g.fillRect(103, 172, 14, 40);
  }));
let _z: THREE.CanvasTexture | null = null;
const texZ = () =>
  (_z ??= canvasTex(128, 128, (g) => {
    g.font = `900 110px ${FUENTE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 12;
    g.strokeStyle = '#16171c';
    g.strokeText('Z', 64, 68);
    g.fillStyle = '#ffffff';
    g.fillText('Z', 64, 68);
  }));
let _nubeG: THREE.CanvasTexture | null = null;
const texNubeGris = () =>
  (_nubeG ??= canvasTex(256, 140, (g) => {
    g.fillStyle = '#8f98a6';
    g.strokeStyle = '#2a2220';
    g.lineWidth = 8;
    g.beginPath();
    for (const [x, y, rr] of [
      [70, 85, 40],
      [120, 60, 50],
      [175, 80, 42],
      [120, 95, 40],
    ]) {
      g.moveTo(x + rr, y);
      g.arc(x, y, rr, 0, Math.PI * 2);
    }
    g.stroke();
    g.fill();
  }));
let _corazon: THREE.CanvasTexture | null = null;
const texCorazon = () =>
  (_corazon ??= canvasTex(128, 128, (g) => {
    g.fillStyle = '#ff5a6e';
    g.strokeStyle = '#2a2220';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(64, 110);
    g.bezierCurveTo(10, 70, 10, 20, 40, 20);
    g.bezierCurveTo(55, 20, 64, 35, 64, 42);
    g.bezierCurveTo(64, 35, 73, 20, 88, 20);
    g.bezierCurveTo(118, 20, 118, 70, 64, 110);
    g.closePath();
    g.fill();
    g.stroke();
  }));

// ---------- laguna de Yucatán (Celestún) ----------
const LX = 60;
let _agua: THREE.CanvasTexture | null = null;
const texLaguna = () =>
  (_agua ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#5fc4c8';
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(255,255,255,0.3)';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 24; i++) {
        const x = rnd(i) * 512;
        const y = rnd(i + 30) * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 16, y - 7, x + 32, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(240,150,150,0.12)';
      for (let i = 0; i < 30; i++) {
        g.beginPath();
        g.ellipse(rnd(i + 60) * 512, rnd(i + 90) * 512, 50, 14, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    [16, 10],
  ));
const Mangle: React.FC<{i: number}> = ({i}) => (
  <group>
    {[0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2 + i;
      return <P key={k} geo={capsula(0.025, 0.5, 6)} color="#6a5038" position={[Math.sin(a) * 0.22, 0.22, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]} linea={0} silueta={0.8} />;
    })}
    <P geo={cil(0.06, 0.08, 0.6, 10)} color="#6a5038" position={[0, 0.6, 0]} linea={0} silueta={0.8} />
    {[
      [0, 1.15, 0, 0.6],
      [0.4, 0.95, 0.15, 0.42],
      [-0.4, 1.0, -0.1, 0.45],
    ].map(([x, y, z, rr], k) => (
      <P key={`h${k}`} geo={esf(rr, 18)} color={(i + k) % 2 ? '#3f8a4a' : '#4c9a52'} position={[x, y, z]} scale={[1, 0.7, 1]} />
    ))}
  </group>
);
/** Flamencos de la laguna: posiciones fijas; algunos comen con la cabeza abajo. */
type FlamL = {p: V3; ry: number; abajo: boolean};
const BANDADA: FlamL[] = Array.from({length: 130}, (_, i) => ({
  p: [LX - 5 + rnd(i * 5) * 12, -0.0, -4.5 - rnd(i * 5 + 1) * 6] as V3,
  ry: (rnd(i * 5 + 2) - 0.5) * 2.5,
  abajo: rnd(i * 5 + 3) < 0.35,
}));
const NIDOS: V3[] = [
  [LX + 1.6, 0, 1.4],
  [LX + 2.4, 0, 1.0],
  [LX + 2.0, 0, 2.1],
];
const Laguna: React.FC<{t: number; bandada?: number; nidos?: boolean}> = ({t, bandada = 40, nidos}) => (
  <group>
    <mesh position={[LX, 0, -40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 100]} />
      <meshToonMaterial map={texLaguna()} gradientMap={gradC()} />
    </mesh>
    {/* orilla de arena blanca y barro */}
    <Plano w={80} h={30} tex={texArena()} color="#f6ead0" position={[LX, 0.015, 16]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={80} h={1.4} color="#c8b490" position={[LX, 0.016, 1.2]} rotation={[-Math.PI / 2, 0, 0]} />
    {/* manglares al fondo y a los costados */}
    {Array.from({length: 16}, (_, i) => (
      <group key={i} position={[LX - 14 + i * 1.9 + rnd(i) * 0.6, 0, -13 - rnd(i + 4) * 2]} scale={1.6 + rnd(i + 2) * 0.8}>
        <Mangle i={i} />
      </group>
    ))}
    {Array.from({length: 5}, (_, i) => (
      <group key={`l${i}`} position={[LX - 5.5 - rnd(i + 9) * 1.5, 0, -1 - i * 1.8]} scale={1.3}>
        <Mangle i={i + 3} />
      </group>
    ))}
    <mesh position={[LX + 5, 10, -50]}>
      <circleGeometry args={[2.2, 40]} />
      <meshBasicMaterial color="#fff2a8" toneMapped={false} />
    </mesh>
    <Halo pos={[LX + 5, 10, -49.8]} o={0.6} escala={10} color="#ffe27a" />
    {BANDADA.slice(0, bandada).map((b, i) => (
      <group key={i} position={b.p} rotation={[0, b.ry, 0]} scale={0.85}>
        <FlamSimple t={t} i={i} abajo={b.abajo} />
      </group>
    ))}
    {nidos &&
      NIDOS.map((n, i) => (
        <group key={i} position={n}>
          <P geo={cil(0.18, 0.3, 0.3, 20)} color="#a88a68" position={[0, 0.15, 0]} />
          <P geo={cil(0.13, 0.13, 0.02, 16)} color="#7a6048" position={[0, 0.305, 0]} linea={0} />
        </group>
      ))}
  </group>
);
let _gC: THREE.Texture | null = null;
const gradC = () => {
  if (_gC) return _gC;
  const d = new Uint8Array([130, 185, 230, 255]);
  const tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  tx.minFilter = tx.magFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  _gC = tx;
  return tx;
};
const FL: V3 = [LX + 0.2, -0.1, -0.6];
const CAMARONES = Array.from({length: 14}, (_, i) => ({x: (rnd(i + 5) - 0.5) * 1.4, z: (rnd(i + 7) - 0.5) * 0.8, f: rnd(i + 9) * 6}));
const EscenaLaguna: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam;
  let extra: React.ReactNode = null;
  let bandada = 40;
  let nidos = false;
  let eF: EstadoF = {};
  let pF: V3 = FL;
  let ryF = 0.5;
  if (tr === 'maquillaje') {
    // pichón gris → come algas y camarones y se pone rosado → sin comida pierde el color → maquillaje
    const rosa = r(t, ev.come - 0.1, 2.9) * (1 - r(t, ev.pierde1 - 0.2, 0.7)) + r(t, ev.maquillaje - 0.45, 0.4);
    const come = ventana(t, ev.come - 0.3, ev.sin1 - 0.1, 0.35);
    eF = {color: cl(rosa), cuello: {abajo: come}};
    const camK = r(t, ev.algas - 0.3, 0.3);
    extra = (
      <>
        {t < ev.rosado2 + 0.6 && (
          <group position={[LX - 1.2, 0, 1.6]} rotation={[0, 0.4, 0]}>
            <P geo={cil(0.25, 0.38, 0.25, 22)} color="#a88a68" position={[0, 0.12, 0]} />
            <group position={[0, 0.25, 0]}>
              <Pichon t={t} />
            </group>
          </group>
        )}
        {camK > 0 &&
          CAMARONES.map((c, i) => (
            <group key={i} position={[FL[0] + 0.55 + c.x * 0.6 + Math.sin(t * 1.5 + c.f) * 0.05, 0.03, FL[2] + 0.55 + c.z * 0.5]} rotation={[0, c.f + t * 0.5, 0]} scale={2.8 * camK}>
              <Camaron />
            </group>
          ))}
        {camK > 0 &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <P key={`a${i}`} geo={capsula(0.012, 0.14, 6)} color={i % 2 ? '#6fae5a' : '#d86a4a'} position={[FL[0] + 0.3 + i * 0.12, 0.02, FL[2] + 0.75 + Math.sin(i) * 0.1]} rotation={[Math.PI / 2, 0, Math.sin(t * 1.5 + i) * 0.4 + i]} scale={camK} linea={0} silueta={0.6} />
          ))}
        {ventana(t, ev.maquillaje - 0.45, ev.pero2, 0.2) > 0 && [0, 1, 2, 3].map((i) => <Sprite key={i} tex={texEstrella()} pos={[FL[0] - 0.3 + i * 0.22, 1.3 + (i % 2) * 0.25, FL[2] + 0.3]} escala={[0.13, 0.13]} o={1} rot={t * 4 + i} />)}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.es1 - 0.12, [LX - 1.2, 0.45, 1.6], 2.6, 0.35, 0.18, 36),
        orbP(ev.se1 - 0.3, [FL[0] + 0.1, 0.8, FL[2] + 0.2], 5.2, 0.3, 0.12, 40),
        orbP(ev.camarones - 0.4, [FL[0] + 0.4, 0.85, FL[2] + 0.4], 4.0, 0.35, 0.28, 38),
        orbP(ev.sin1 - 0.3, [FL[0], 0.85, FL[2]], 5.0, 0.3, 0.12, 40),
      ],
      0.7,
    );
  } else if (tr === 'colador') {
    const mete = r(t, ev.mete - 0.15, 0.6);
    eF = {color: 1, cuello: {abajo: mete}};
    pF = [FL[0], -0.12, FL[2]];
    const barro = ventana(t, ev.deja - 0.1, ev.atrapa, 0.2);
    const atrapa = ventana(t, ev.atrapa - 0.15, ev.necesita - 0.2, 0.2);
    // la punta del pico queda en el agua adelante del flamenco (pose 'abajo')
    const ang = ryF;
    const pico: V3 = [pF[0] + Math.sin(ang) * 0.62, 0.02, pF[2] + Math.cos(ang) * 0.62];
    extra = (
      <>
        {mete > 0.6 && [0, 1, 2].map((i) => <P key={`o${i}`} geo={toro(0.05 + ((t * 0.7 + i * 0.33) % 1) * 0.3, 0.007)} color="#e6f8ff" position={[pico[0], 0.012, pico[2]]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} sombra={false} />)}
        {barro > 0 &&
          Array.from({length: 16}, (_, i) => {
            const u = ((t - ev.deja) * 0.8 + i / 16) % 1;
            const a = (i / 16) * Math.PI * 2;
            return <P key={`b${i}`} geo={esf(0.035, 8)} color="#7a5a3a" position={[pico[0] + Math.cos(a) * u * 0.55, 0.01, pico[2] + Math.sin(a) * u * 0.45]} scale={barro * (1 - u * 0.5)} linea={0} silueta={0.5} sombra={false} />;
          })}
        {atrapa > 0 &&
          Array.from({length: 8}, (_, i) => {
            const u = cl(((t - ev.atrapa + 0.15) * 1.2 - i * 0.12));
            if (u >= 1) return null;
            const a = (i / 8) * Math.PI * 2;
            return (
              <group key={`c${i}`} position={[pico[0] + Math.cos(a) * (1 - u) * 0.4, 0.0, pico[2] + Math.sin(a) * (1 - u) * 0.3]} rotation={[0, -a, 0]} scale={3.2 * (1 - u * 0.6)}>
                <Camaron />
              </group>
            );
          })}
        {ventana(t, ev.colador - 0.15, ev.deja + 0.2, 0.15) > 0 && <Halo pos={[pico[0], 0.08, pico[2]]} o={0.7} escala={0.6} color="#ffffff" />}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.es2, [FL[0] + 0.2, 0.9, FL[2] + 0.2], 4.6, 1.1, 0.1, 40),
        orbP(ev.agua - 0.3, [FL[0] + 0.25, 0.72, FL[2] + 0.25], 4.6, 1.9, 0.18, 38),
        orbP(ev.deja - 0.3, [FL[0] + 0.3, 0.7, FL[2] + 0.3], 4.4, 1.75, 0.3, 38),
        orbP(ev.necesita - 0.3, [FL[0] + 0.5, 0.5, FL[2] - 1.5], 11, 0.3, 0.3, 42),
        orbP(ev.comedor - 0.4, [FL[0] + 0.2, 0.75, FL[2]], 5.2, 0.6, 0.12, 40),
      ],
      0.7,
    );
  } else if (tr === 'bandada') {
    bandada = 130;
    nidos = t > ev.si1 - 0.3;
    pF = [LX + 2.0, 0, 0.45];
    ryF = Math.PI + r(t, ev.nido - 0.4, 0.5) * 1.2 - 0.3;
    eF = {color: 1, triste: r(t, ev.nido - 0.3, 0.3)};
    extra = (
      <>
        {nidos &&
          [0, 1].map((i) => (
            <group key={i} position={[LX + 1.1 + i * 1.6, 0, 0.0 - i * 0.5]} rotation={[0, 0.6 - i * 1.4, 0]}>
              <Flamenco t={t + i} e={{color: 1, mira: Math.sin(t + i) * 0.4}} />
            </group>
          ))}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.es4, [LX + 1, 0.3, -6], 18, 0.2, 0.42, 44),
        orbP(ev.si1 - 0.3, [LX + 2.0, 0.8, 1.2], 6.4, 0.25, 0.16, 40),
      ],
      0.9,
    );
  } else {
    // final: el flamenco rosado y feliz; baile en grupo moviendo la cabeza
    bandada = 60;
    const baile = r(t, ev.bailando - 0.3, 0.5);
    pF = [LX + 0.2, 0, 0.6];
    eF = {color: 1, cuello: {alto: baile}, mira: baile * Math.sin((t - ev.bailando) * 5) * 0.9, anda: baile * 0.5, alas: ventana(t, ev.pareja - 0.3, 99, 0.3) * 0.7};
    ryF = 0.2 + baile * 1.3;
    const GRUPO = [
      [-0.9, 0.2],
      [-0.45, -0.45],
      [0.55, -0.4],
      [1.0, 0.25],
      [0.05, -1.0],
      [-0.6, -1.2],
      [0.7, -1.25],
    ];
    const marcha = Math.sin((t - ev.bailando) * 1.3) * 0.25 * baile;
    extra = (
      <>
        {GRUPO.map(([x, z], i) => {
          const bp = r(t, ev.bailando - 0.3 + i * 0.05, 0.5);
          return (
            <group key={i} position={[pF[0] + x * 1.25 + marcha, 0, pF[2] + z * 1.2]} rotation={[0, 0.2 + bp * 1.3 + (i === 2 ? ventana(t, ev.pareja - 0.4, 99, 0.3) * 1.6 : 0), 0]}>
              <Flamenco t={t + i * 0.37} e={{color: 1, cuello: {alto: bp}, mira: bp * Math.sin((t - ev.bailando) * 5 + (i % 2) * 0.3) * 0.9, anda: bp * 0.5}} />
            </group>
          );
        })}
        {ventana(t, ev.pareja - 0.2, 99, 0.3) > 0 && [0, 1, 2].map((i) => <Sprite key={i} tex={texCorazon()} pos={[pF[0] + 0.3 + i * 0.15, 1.95 + ((t * 0.4 + i * 0.3) % 0.4), pF[2] - 0.1]} escala={[0.18, 0.18]} o={r(t, ev.pareja - 0.2, 0.3)} />)}
        <group position={[LX - 1.6, 0, 2.4]} rotation={[0, 0.6, 0]}>
          <TioGuayabera t={t} anda={0} feliz={1} saluda={ventana(t, ev.ahora, ev.bailando, 0.3)} />
        </group>
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.ahora - 0.12, [LX - 0.7, 1.05, 1.5], 7.6, 0.2, 0.1, 40),
        orbP(ev.bailando - 0.4, [pF[0] + 0.1, 1.05, pF[2] - 0.5], 9.0, 0.15, 0.12, 42),
        orbP(ev.buscando - 0.3, [pF[0] + 0.6, 1.1, pF[2] - 0.4], 6.6, 0.15, 0.1, 40),
      ],
      0.9,
    );
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={['#d6eef2', 24, 90]} />
      <LucesSuaves area={9} centro={[LX, 0.4, -1]} dir={[0.4, 1, 0.5]} sol={1.45} cielo={2.1} tono="#fff1d6" />
      <Laguna t={t} bandada={bandada} nidos={nidos} />
      <group position={pF} rotation={[0, ryF, 0]}>
        <Flamenco t={t} e={eF} />
      </group>
      {extra}
    </ConAcabado>
  );
};

// ---------- zoológico con espejos ----------
const ZX = 100;
const ESP_Z = -1.2;
const ZOO: {p: V3; ry: number}[] = [
  {p: [ZX - 0.7, 0, 0.0], ry: -0.4},
  {p: [ZX + 0.1, 0, -0.45], ry: 0.6},
  {p: [ZX + 0.8, 0, 0.15], ry: -1.0},
];
const EscenaZoo: React.FC<{t: number}> = ({t}) => {
  const espejo = r(t, ev.espejos - 0.4, 0.5);
  const cam = poseCamara(
    t,
    [
      orbP(ev.zoologicos - 0.12, [ZX, 1.0, -0.3], 6.4, 0.25, 0.14, 40),
      orbP(ev.espejos - 0.3, [ZX, 1.05, -0.6], 7.0, 0.35, 0.14, 42),
      orbP(ev.crean - 0.3, [ZX + 0.2, 1.0, -0.9], 7.4, 0.5, 0.14, 42),
    ],
    0.8,
  );
  const flams = (refl: boolean) =>
    ZOO.map((f, i) => {
      const p: V3 = refl ? [f.p[0], f.p[1], 2 * ESP_Z - f.p[2]] : f.p;
      return (
        <group key={`${refl}${i}`} position={p} rotation={[0, refl ? Math.PI - f.ry : f.ry, 0]}>
          <Flamenco t={t + i} e={{color: 1, mira: Math.sin(t * 0.9 + i) * 0.5 * (refl ? -1 : 1), cuello: {abajo: i === 1 ? 0.6 : 0}}} />
        </group>
      );
    });
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <LucesSuaves area={6} centro={[ZX, 0.6, -0.6]} dir={[0.4, 1, 0.6]} sol={1.35} cielo={2.2} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.3} />
      <Plano w={20} h={14} tex={texArena()} color="#e9dcc0" position={[ZX, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* estanque */}
      <mesh position={[ZX, 0.012, -0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 0.85, 1]}>
        <circleGeometry args={[1.4, 40]} />
        <meshToonMaterial map={texLaguna()} gradientMap={gradC()} />
      </mesh>
      {/* espejos */}
      <group position={[ZX, 0, ESP_Z]}>
        {[-1, 0, 1].map((k) => (
          <group key={k} position={[k * 1.25, 0, 0]}>
            {[-1, 1].map((s) => (
              <P key={`v${s}`} geo={cajaR(0.07, 2.2, 0.07, 0.02)} color="#7a8a96" position={[s * 0.58, 1.1, 0]} />
            ))}
            {[0.02, 2.2].map((y) => (
              <P key={`h${y}`} geo={cajaR(1.22, 0.07, 0.07, 0.02)} color="#7a8a96" position={[0, y, 0]} />
            ))}
            <mesh position={[0, 1.12, 0.0]}>
              <planeGeometry args={[1.08, 2.04]} />
              <meshBasicMaterial color="#cfe8f2" transparent opacity={0.35 * espejo} depthWrite={false} />
            </mesh>
            <mesh position={[-0.25, 1.4, 0.005]} rotation={[0, 0, -0.5]}>
              <planeGeometry args={[0.06, 1.2]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.5 * espejo} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>
      {/* pared de fondo (detrás del reflejo, oculta por el espejo) y cerco */}
      {flams(false)}
      {espejo > 0.05 && <group>{flams(true)}</group>}
      {/* lo que se ve en el espejo: el estanque reflejado y el cerco del frente */}
      <mesh position={[ZX, 0.012, 2 * ESP_Z + 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 0.85, 1]}>
        <circleGeometry args={[1.4, 40]} />
        <meshToonMaterial map={texLaguna()} gradientMap={gradC()} />
      </mesh>
      {Array.from({length: 9}, (_, i) => (
        <P key={`rc${i}`} geo={cajaR(0.06, 0.9, 0.06, 0.02)} color="#7a5232" position={[ZX - 2.0 + i * 0.5, 0.45, 2 * ESP_Z - 1.6]} />
      ))}
      {/* cartel ZOO */}
      <group position={[ZX - 2.3, 0, 0.6]}>
        <P geo={cajaR(0.08, 1.4, 0.08, 0.02)} color="#7a5232" position={[0, 0.7, 0]} />
        <P geo={cajaR(0.8, 0.4, 0.06, 0.03)} color="#2f9e44" position={[0, 1.4, 0.03]} />
        <mesh position={[0, 1.4, 0.065]}>
          <planeGeometry args={[0.7, 0.3]} />
          <meshBasicMaterial map={texZoo()} transparent toneMapped={false} />
        </mesh>
      </group>
      {Array.from({length: 9}, (_, i) => (
        <P key={i} geo={cajaR(0.06, 0.9, 0.06, 0.02)} color="#7a5232" position={[ZX - 2.0 + i * 0.5, 0.45, 1.6]} />
      ))}
      <P geo={cajaR(4.2, 0.06, 0.05, 0.02)} color="#8a6240" position={[ZX, 0.8, 1.6]} />
      <P geo={cajaR(4.2, 0.06, 0.05, 0.02)} color="#8a6240" position={[ZX, 0.4, 1.6]} />
      {/* fondo verde: plantas detrás de los espejos */}
      {[-2.6, 2.6].map((x) => (
        <P key={x} geo={esf(0.8, 20)} color="#5c9a4c" position={[ZX + x, 0.6, ESP_Z - 0.2]} scale={[1, 1.1, 0.8]} />
      ))}
    </ConAcabado>
  );
};
let _zoo: THREE.CanvasTexture | null = null;
const texZoo = () =>
  (_zoo ??= canvasTex(256, 110, (g) => {
    g.font = `900 80px ${FUENTE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText('ZOO', 128, 60);
  }));

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  if (tr === 'tio') return <EscenaTio t={t} />;
  if (tr === 'patio' || tr === 'reves' || tr === 'pata' || tr === 'solo') return <EscenaPatio t={t} />;
  if (tr === 'zoo') return <EscenaZoo t={t} />;
  return <EscenaLaguna t={t} />;
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  flamenco: (
    <g>
      <path d="M40 88 L40 62 M50 88 L46 62" stroke="#f08aa0" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={44} cy={56} rx={22} ry={12} fill="#f4789a" stroke="#16171c" strokeWidth={4} />
      <path d="M62 52 C76 40 56 30 62 18" fill="none" stroke="#16171c" strokeWidth={10} strokeLinecap="round" />
      <path d="M62 52 C76 40 56 30 62 18" fill="none" stroke="#f4789a" strokeWidth={5} strokeLinecap="round" />
      <circle cx={64} cy={16} r={7} fill="#f4789a" stroke="#16171c" strokeWidth={3} />
      <path d="M70 14 L82 18 L78 26" fill="#f8dede" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      <path d="M80 22 L78 26" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  alpiste: (
    <g>
      <path d="M22 50 L78 50 L70 82 L30 82Z" fill="#f4efe6" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      {Array.from({length: 12}, (_, i) => (
        <ellipse key={i} cx={30 + (i % 6) * 8} cy={46 - Math.floor(i / 6) * 6} rx={3.5} ry={2.4} fill="#e0c070" stroke="#16171c" strokeWidth={1} />
      ))}
    </g>
  ),
  camaron: (
    <g>
      <path d="M78 36 C80 64 50 82 26 70 C40 70 52 60 54 46" fill="#ff8a3a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M54 46 C60 36 72 30 78 36" fill="#ff8a3a" stroke="#16171c" strokeWidth={4} />
      <path d="M78 36 L94 20 M76 34 L88 14" stroke="#16171c" strokeWidth={2} />
      <circle cx={74} cy={40} r={3} fill="#16171c" />
      <path d="M26 70 L14 62 L18 78Z" fill="#ff8a3a" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  maquillaje: (
    <g>
      <rect x={36} y={50} width={28} height={38} rx={4} fill="#2a2a30" stroke="#16171c" strokeWidth={4} />
      <rect x={40} y={34} width={20} height={18} fill="#d8d0c8" stroke="#16171c" strokeWidth={3} />
      <path d="M42 34 L42 16 L58 24 L58 34Z" fill="#f4789a" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  colador: (
    <g>
      <path d="M14 40 C14 76 66 76 66 40Z" fill="#d8dce2" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M66 40 L92 34" stroke="#16171c" strokeWidth={6} strokeLinecap="round" />
      {[24, 34, 44, 54].map((x) => (
        <path key={x} d={`M${x} 44 L${x} 62`} stroke="#8a9099" strokeWidth={2} />
      ))}
      <circle cx={30} cy={86} r={3} fill="#7a5a3a" />
      <circle cx={44} cy={90} r={3} fill="#7a5a3a" />
    </g>
  ),
  laguna: (
    <g>
      <ellipse cx={50} cy={60} rx={42} ry={22} fill="#5fc4c8" stroke="#16171c" strokeWidth={4} />
      <path d="M20 60 C30 54 40 66 50 60 C60 54 70 66 80 60" fill="none" stroke="#ffffff" strokeWidth={3} />
      <path d="M30 40 L30 58 M70 38 L70 56" stroke="#f08aa0" strokeWidth={3} />
    </g>
  ),
  unaPata: (
    <g>
      <ellipse cx={50} cy={34} rx={22} ry={12} fill="#f4efe9" stroke="#16171c" strokeWidth={4} />
      <path d="M50 46 L50 90" stroke="#16171c" strokeWidth={4} />
      <path d="M50 46 L60 60 L52 50" fill="none" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M42 90 L58 90" stroke="#16171c" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  candado: (
    <g>
      <path d="M32 46 L32 32 C32 12 68 12 68 32 L68 46" fill="none" stroke="#16171c" strokeWidth={7} />
      <rect x={22} y={44} width={56} height={42} rx={6} fill="#ffd23a" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={62} r={5} fill="#16171c" />
    </g>
  ),
  tripode: (
    <g>
      <rect x={36} y={14} width={28} height={18} rx={3} fill="#2a2e36" />
      <path d="M50 32 L26 88 M50 32 L50 88 M50 32 L74 88" stroke="#2a2e36" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  espejo: (
    <g>
      <rect x={24} y={10} width={52} height={80} rx={8} fill="#cfe8f2" stroke="#16171c" strokeWidth={4} />
      <path d="M36 30 L50 20 M36 46 L62 26" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  nido: (
    <g>
      <path d="M24 84 L34 50 L66 50 L76 84Z" fill="#a88a68" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={50} rx={16} ry={5} fill="#7a6048" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  corazon: (
    <g>
      <path d="M50 84 C14 60 14 24 34 22 C44 22 50 30 50 36 C50 30 56 22 66 22 C86 24 86 60 50 84Z" fill="#ff5a6e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
});
const IZQ: Ic[] = [
  [ev.yucatan - 0.05, 'mapa', 'desde Yucatán'],
  [ev.patas - 0.05, 'pata', 'patas larguísimas'],
  [ev.flamenco1 - 0.05, 'flamenco', 'flamenco', 'ok', ev.flamenco1 + 0.3],
  [ev.alpiste - 0.05, 'alpiste', 'alpiste', 'ok', ev.listo],
  [ev.nace - 0.05, 'flamenco', 'no nace rosado', 'no', ev.rosado2],
  [ev.algas - 0.05, 'hoja', 'algas'],
  [ev.naranja - 0.05, 'naranja', 'color naranja'],
  [ev.maquillaje - 0.05, 'maquillaje', 'su maquillaje', 'ok', ev.maquillaje + 0.3],
  [ev.mete - 0.05, 'agua', 'el pico en el agua'],
  [ev.barro - 0.05, 'tierra', 'deja pasar el barro'],
  [ev.laguna - 0.05, 'laguna', 'laguna poco profunda'],
  [ev.horas - 0.05, 'reloj', 'horas así'],
  [ev.calor - 0.05, 'termometro', 'pierde menos calor'],
  [ev.traba - 0.05, 'candado', 'se traba solo'],
  [ev.dormir - 0.05, 'zzz', 'duerme así'],
  [ev.bandadas - 0.05, 'bandada', 'bandadas de miles'],
  [ev.espejos - 0.05, 'espejo', 'espejos'],
  [ev.bailando - 0.05, 'baile', 'baila en grupo'],
];
const DER: Ic[] = [
  [ev.rosado1 - 0.05, 'flamenco', 'pájaro rosado'],
  [ev.cuello - 0.05, 'flamenco', 'cuello de signo ?'],
  [ev.felicidades + 0.3, '', ''],
  [ev.meses - 0.05, 'calendario', 'a los meses'],
  [ev.blanco - 0.05, 'flamenco', 'se pone blanco', 'no', ev.blanco + 0.3],
  [ev.camarones - 0.05, 'camaron', 'camarones chiquitos'],
  [ev.pierde1 - 0.05, 'plato', 'sin esa comida', 'no', ev.pierde1 + 0.3],
  [ev.reves - 0.05, 'flamenco', 'cabeza al revés'],
  [ev.colador - 0.05, 'colador', 'pico colador'],
  [ev.bichitos - 0.05, 'camaron', 'atrapa bichitos', 'ok', ev.bichitos + 0.3],
  [ev.comedor - 0.05, 'laguna', 'su comedor', 'ok', ev.comedor + 0.3],
  [ev.pata - 0.05, 'unaPata', 'en una sola pata'],
  [ev.cansa - 0.05, 'bateria', 'se cansa menos'],
  [ev.tripode - 0.05, 'tripode', 'como un trípode'],
  [ev.solo - 0.05, 'triste', 'no está feliz solo', 'no', ev.solo + 0.3],
  [ev.nido - 0.05, 'nido', 'no hace nido', 'no', ev.nido + 0.3],
  [ev.mas - 0.05, 'bandada', 'creen que son más', 'ok', ev.mas + 0.3],
  [ev.pareja - 0.05, 'corazon', 'busca pareja', 'ok', ev.pareja + 0.3],
];

/** Flecha corta que apunta al animal y nombre que salta con rebote. */
const NombreFlecha: React.FC<{t: number; t0: number; texto: string; x: number; y: number; desde: [number, number]; punta: [number, number]; hasta: number}> = ({t, t0, texto, x, y, desde, punta, hasta}) => {
  const dt = t - t0;
  if (dt < 0) return null;
  const traza = cl(dt / 0.3);
  const k = cl((dt - 0.18) / 0.45);
  const rebote = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 2.2) * Math.exp(-k * 4) * 0.45 - (1 - k) * (1 - k) * 0.9;
  const fuera = 1 - cl((t - hasta) / 0.2);
  const [px, py] = punta;
  const [sx, sy] = desde;
  const cx = (sx + px) / 2 + 110;
  const cy = (sy + py) / 2 + 10;
  const largo = 520;
  return (
    <AbsoluteFill style={{opacity: fuera}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${sx} ${sy} Q${cx} ${cy} ${px} ${py}`} fill="none" stroke="#16171c" strokeWidth={22} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
        <path d={`M${sx} ${sy} Q${cx} ${cy} ${px} ${py}`} fill="none" stroke="#ffd23a" strokeWidth={11} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
        {traza >= 1 &&
          (() => {
            const ang = Math.atan2(py - cy, px - cx);
            const a1 = ang + Math.PI * 0.8;
            const a2 = ang - Math.PI * 0.8;
            const L = 48;
            const d = `M${px + Math.cos(a1) * L} ${py + Math.sin(a1) * L} L${px} ${py} L${px + Math.cos(a2) * L} ${py + Math.sin(a2) * L}`;
            return (
              <>
                <path d={d} fill="none" stroke="#16171c" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} fill="none" stroke="#ffd23a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
              </>
            );
          })()}
      </svg>
      {k > 0 && (
        <div style={{position: 'absolute', left: x - 420, top: y - 60, width: 840, textAlign: 'center', transform: `scale(${Math.max(0, rebote)}) rotate(-6deg)`, transformOrigin: '50% 60%'}}>
          <span style={{fontFamily: FUENTE, fontWeight: 900, fontSize: 118, color: '#ffffff', letterSpacing: 2, WebkitTextStroke: '14px #16171c', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>{texto}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

const ROJAS = new Set(['claudio', 'yucatán', 'pájaro', 'rosado', 'patas', 'larguísimas', 'cuello', 'pregunta', 'felicidades', 'flamenco', 'patio', 'alpiste', 'listo', 'meses', 'blanco', 'nace', 'come', 'algas', 'camarones', 'chiquitos', 'naranja', 'comida', 'pierde', 'color', 'maquillaje', 'cabeza', 'revés', 'pico', 'agua', 'colador', 'barro', 'atrapa', 'bichitos', 'laguna', 'profunda', 'comedor', 'horas', 'pata', 'calor', 'cansa', 'traba', 'trípode', 'dormir', 'raro', 'feliz', 'solo', 'bandadas', 'miles', 'nido', 'zoológicos', 'espejos', 'más', 'entiendes', 'bailando', 'grupo', 'pareja']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const FlamencoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const noche = tr === 'pata' ? r(t, ev.dormir - 0.6, 1.0) : 0;
  const fondo = !afuera(tr)
    ? 'linear-gradient(#a9dcf4, #e8f4f8 75%)'
    : noche > 0
      ? `linear-gradient(${mezcla('#7cc8ee', '#24305a', noche)}, ${mezcla('#d8f0f6', '#5a5a8a', noche)} 60%)`
      : 'linear-gradient(#6fc0ee, #d8f0f6 55%, #f6ecd0)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 160, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      {noche > 0 && <AbsoluteFill style={{background: `rgba(30,40,90,${noche * 0.25})`}} />}
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="MESES DESPUÉS" color="#ffffff" o={ventana(t, ev.meses - 0.1, ev.es1 - 0.3, 0.2)} y={430} size={100} fuente={FUENTE} />
      <Titulo texto="POCO PROFUNDA" color="#ffffff" o={ventana(t, ev.laguna - 0.1, ev.comedor - 0.3, 0.2)} y={430} size={100} fuente={FUENTE} />
      <Titulo texto="HORAS" color="#ffd23a" o={ventana(t, ev.horas - 0.1, ev.es3, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="MILES" color="#ffffff" o={ventana(t, ev.miles - 0.1, ev.si1 - 0.3, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Confeti t={t} t0={ev.pareja - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.pareja + 0.35} texto="BUSCA PAREJA" sub="bailando en grupo" color="#e0457a" top={380} />
      <NombreFlecha t={t} t0={ev.flamenco1 - 0.05} texto="FLAMENCO" x={540} y={1250} desde={[800, 1180]} punta={[640, 980]} hasta={ev.pones - 0.3} />
      <Audio src={staticFile('flamenco/voz.wav')} />
      <Audio src={staticFile('flamenco/musica.wav')} />
    </AbsoluteFill>
  );
};
