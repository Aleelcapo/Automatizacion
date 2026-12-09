import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/lemur.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, cajaR, capsula, texArena, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_LEMUR = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  madagascar1: T('madagascar', 1),
  animal: T('animal'),
  gris: T('gris'),
  ojos: T('ojos'),
  naranjas: T('naranjas'),
  cola1: T('cola', 1),
  larguisima: T('larguísima'),
  anillos: T('anillos'),
  felicidades: T('felicidades'),
  lemur1: T('lémur', 1),
  pones: T('pones'),
  cuarto: T('cuarto'),
  platano: T('plátano'),
  listo: T('listo'),
  pero1: T('pero', 1),
  manana1: T('mañana', 1),
  sentado: T('sentado'),
  brazos1: T('brazos', 1),
  mirando: T('mirando'),
  ventana: T('ventana'),
  yoga: T('yoga'),
  es1: T('es', 1),
  noche: T('noche'),
  enfria: T('enfría'),
  manana2: T('mañana', 2),
  sienta: T('sienta'),
  sol1: T('sol', 1),
  panza: T('panza'),
  calentarse: T('calentarse'),
  necesita: T('necesita'),
  luz: T('luz'),
  verdad: T('verdad'),
  sol2: T('sol', 2),
  pero2: T('pero', 2),
  frotandose: T('frotándose'),
  cola2: T('cola', 2),
  agitandola: T('agitándola'),
  perro: T('perro'),
  es2: T('glándulas') - 0.4,
  glandulas: T('glándulas'),
  munecas: T('muñecas'),
  perfuma: T('perfuma'),
  agita: T('agita'),
  otro: T('otro'),
  pelea: T('pelea'),
  olores: T('olores'),
  asi: T('así'),
  discusiones: T('discusiones'),
  pero3: T('pero', 3),
  mama: T('mamá'),
  grita: T('grita'),
  ignora: T('ignora'),
  pero4: T('pero', 4),
  pega: T('pega'),
  es3: T('grupo') - 0.43,
  mandan: T('mandan'),
  hembras: T('hembras'),
  comen: T('comen'),
  eligen: T('eligen'),
  lugar: T('lugar'),
  orden: T('orden'),
  gobierno: T('gobierno'),
  pero5: T('pero', 5),
  solo1: T('solo', 1),
  es4: T('vive') - 0.21,
  grupos: T('grupos'),
  quince: T('15'),
  veinte: T('20'),
  solo2: T('solo', 2),
  estresa: T('estresa'),
  peligro: T('peligro'),
  extincion: T('extinción'),
  ahora: T('ahora'),
  entiendes: T('entiendes'),
  dejarlo: T('dejarlo'),
  madagascar2: T('madagascar', 2),
  tomando: T('tomando'),
  familia: T('familia'),
};

type V3 = [number, number, number];
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.round(cl(k) * 10) / 10).getHexString();
const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const arcoP = (a: V3, b: V3, u: number, alto: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * alto, lerp(a[2], b[2], u)];

// ---------- lémur ----------
const GRIS = '#9c9a9e';
const GRIS_O = '#77757c';
const BLANCO = '#f4f2ee';
const NEGRO = '#26242a';
const NARANJA = '#f29a1e';

type V2 = [number, number];
/** Curvas de la cola (relativas a la cadera, x hacia atrás negativo). */
const COLA_ARRIBA: V2[] = [
  [0, 0],
  [-0.22, 0.06],
  [-0.42, 0.32],
  [-0.46, 0.66],
  [-0.38, 0.95],
  [-0.2, 1.08],
];
const COLA_PISO: V2[] = [
  [0, 0],
  [-0.12, -0.12],
  [-0.4, -0.15],
  [-0.7, -0.14],
  [-0.98, -0.1],
  [-1.22, -0.04],
];
const COLA_FROTA: V2[] = [
  [0, 0],
  [0.06, -0.14],
  [0.25, -0.12],
  [0.4, 0.05],
  [0.5, 0.3],
  [0.48, 0.55],
];
const COLA_AGITA: V2[] = [
  [0, 0],
  [-0.12, 0.25],
  [-0.05, 0.6],
  [0.15, 0.85],
  [0.42, 0.95],
  [0.68, 0.9],
];
const mezclaCurva = (a: V2[], b: V2[], k: number): V2[] => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
const segCola = (p: THREE.Vector3, q: THREE.Vector3) => {
  const d = q.clone().sub(p);
  const L = d.length();
  const qu = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(qu);
  return {mid: p.clone().add(q).multiplyScalar(0.5), L, rot: [e.x, e.y, e.z] as V3};
};
const ColaAnillada: React.FC<{pts: V2[]; t: number; ondula: number; n?: number; simple?: boolean}> = ({pts, t, ondula, n = 22, simple}) => {
  const curva = new THREE.CatmullRomCurve3(pts.map(([x, y], i) => new THREE.Vector3(x, y, Math.sin(t * 2.2 - i * 0.9) * 0.05 * ondula * (i / pts.length))));
  const P0 = curva.getSpacedPoints(n);
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const s = segCola(P0[i], P0[i + 1]);
        const rr = lerp(0.05, 0.034, i / n);
        const col = i === n - 1 ? NEGRO : i % 2 ? NEGRO : BLANCO;
        return <P key={i} geo={capsula(rr, Math.max(0.001, s.L * 0.92), 10)} color={col} position={[s.mid.x, s.mid.y, s.mid.z]} rotation={s.rot} linea={0} silueta={simple ? 0.7 : 1} umbral={60} />;
      })}
    </group>
  );
};

export type EstadoL = {
  erguido?: number;
  sol?: number;
  anda?: number;
  mira?: number;
  alza?: number;
  frota?: number;
  agita?: number;
  colaPiso?: number;
  boca?: number;
  triste?: number;
  estres?: number;
  feliz?: number;
  pega?: number;
  glandula?: number;
  corona?: number;
  come?: number;
  frio?: number;
};
/** Lémur de cola anillada mirando a +X, cuerpo ~0.9 de largo, apoyado en y=0. */
export const Lemur: React.FC<{t: number; e?: EstadoL; simple?: boolean}> = ({t, e = {}, simple}) => {
  const {erguido = 0, sol = 0, anda = 0, mira = 0, alza = 0, frota = 0, agita = 0, colaPiso = 0, boca = 0, triste = 0, estres = 0, feliz = 0, pega = 0, glandula = 0, corona = 0, come = 0, frio = 0} = e;
  const er = Math.max(erguido, sol);
  const ang = er * 1.32;
  const temb = (estres + frio) * Math.sin(t * 50) * 0.008;
  const pata = (f: number) => Math.sin(t * 10 + f) * 0.55 * anda;
  const bote = anda * Math.abs(Math.sin(t * 10)) * 0.04;
  const hip: V3 = [lerp(-0.24, -0.12, er), lerp(0.38, 0.13, er), 0];
  const gris = mezcla(GRIS, '#8a96aa', frio * 0.6);
  // curva de la cola
  let curva = mezclaCurva(COLA_ARRIBA, COLA_PISO, Math.max(colaPiso, er * (1 - agita) * (1 - frota)));
  if (frota > 0) curva = mezclaCurva(curva, COLA_FROTA, frota);
  if (agita > 0) {
    const w = Math.sin(t * 9) * 0.18;
    const ag = COLA_AGITA.map(([x, y]): V2 => [x + w * y, y]);
    curva = mezclaCurva(curva, ag, agita);
  }
  const roer = come * Math.sin(t * 16) * 0.06;
  return (
    <group position={[temb, bote, 0]}>
      {/* patas traseras */}
      {[-1, 1].map((s) => (
        <group key={s} position={[hip[0], hip[1], s * 0.085]} rotation={[s * sol * 0.5, 0, er * 1.45 + pata(s > 0 ? Math.PI : 0)]}>
          <P geo={esf(1, 20)} color={gris} position={[0.02, -0.06, 0]} scale={[0.1, 0.13, 0.075]} />
          <P geo={capsula(0.038, 0.2, 10)} color={gris} position={[0, -0.2, 0]} />
          <P geo={esf(0.045, 12)} color={NEGRO} position={[0.035, -0.33, 0]} scale={[1.6, 0.6, 1]} />
        </group>
      ))}
      {/* cola */}
      <group position={[hip[0] - 0.03, hip[1] + 0.02, 0]}>
        <ColaAnillada pts={curva} t={t} ondula={1 - colaPiso} n={simple ? 14 : 22} simple={simple} />
      </group>
      {/* torso: gira en la cadera para sentarse */}
      <group position={hip} rotation={[0, 0, ang]}>
        <P geo={esf(1, 32)} color={gris} position={[0.24, 0.02, 0]} scale={[0.31, 0.15 + sol * 0.01, 0.14 + sol * 0.02]} />
        <P geo={esf(1, 28)} color={BLANCO} position={[0.24, -0.05, 0]} scale={[0.27, 0.11, 0.115 + sol * 0.02]} silueta={0} linea={0} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          const abre = sol * 1.25 + frota * 0.35;
          const golpe = s > 0 ? pega : 0;
          return (
            <group key={s} position={[0.42, -0.01, s * 0.1]} rotation={[s * abre - golpe * 0.3 * s, golpe * -1.2, -ang + pata(s > 0 ? 0 : Math.PI) + frota * (0.9 + Math.sin(t * 12 + s) * 0.25) + come * 1.1 + golpe * 1.9]}>
              <P geo={capsula(0.035, 0.15, 10)} color={gris} position={[0, -0.09, 0]} />
              <P geo={capsula(0.03, 0.15, 10)} color={gris} position={[0, -0.25, 0]} />
              <P geo={esf(0.04, 12)} color={NEGRO} position={[0.012, -0.345, 0]} scale={[1.3, 0.7, 1]} />
              {glandula > 0.02 && (
                <>
                  <P geo={esf(0.022, 10)} color="#b35ad8" position={[0.0, -0.3, s * 0.03]} scale={glandula} linea={0} silueta={0.6} />
                  <Halo pos={[0, -0.3, s * 0.04]} o={glandula * (0.5 + 0.2 * Math.sin(t * 8))} escala={0.18} color="#d68aff" />
                </>
              )}
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0.56, 0.07, 0]} rotation={[0, 0, -ang + alza - triste * 0.35 + roer]}>
          <group rotation={[mira * 0.25, mira, 0]}>
            <P geo={esf(0.13, 32)} color={gris} scale={[1, 0.95, 1]} />
            <P geo={esf(0.12, 28)} color={BLANCO} position={[0.035, -0.012, 0]} scale={[1, 0.9, 1.02]} silueta={0} linea={0} />
            {/* hocico negro */}
            <P geo={esf(0.07, 20)} color={NEGRO} position={[0.13, -0.045, 0]} scale={[1.45, 0.7, 0.8]} />
            <P geo={esf(0.022, 10)} color="#111014" position={[0.225, -0.035, 0]} />
            {boca > 0.05 && <P geo={esf(0.03, 12)} color="#7a2f34" position={[0.17, -0.085, 0]} scale={[1, boca, 1]} silueta={0} linea={0} />}
            {/* antifaz y ojos naranjas */}
            {[-1, 1].map((s) => (
              <group key={s} position={[0.075, 0.025, s * 0.065]} rotation={[0, s * -0.55, 0]}>
                <P geo={esf(0.05, 16)} color={NEGRO} scale={[0.5, 0.85, 1]} silueta={0} linea={0} />
                <P geo={esf(0.03, 18)} color={NARANJA} position={[0.018, 0.004, 0]} scale={[0.7, feliz > 0.5 ? 0.35 : 1, 1]} silueta={0.6} />
                <P geo={esf(0.014, 10)} color="#111014" position={[0.036, 0.004, 0]} scale={[0.6, feliz > 0.5 ? 0.35 : 1, 0.7]} silueta={0} linea={0} />
                {!simple && <P geo={esf(0.006, 6)} color="#ffffff" position={[0.042, 0.014, s * 0.004]} silueta={0} linea={0} sombra={false} />}
              </group>
            ))}
            {/* orejas */}
            {[-1, 1].map((s) => (
              <group key={s} position={[-0.03, 0.09, s * 0.085]} rotation={[s * (0.55 + triste * 0.7), 0, -0.25 - triste * 0.4]}>
                <P geo={G('lemOreja', () => {
                  const g = new THREE.ConeGeometry(0.045, 0.1, 16);
                  g.translate(0, 0.05, 0);
                  return g;
                })} color={BLANCO} scale={[0.5, 1, 1]} />
              </group>
            ))}
            {corona > 0.02 && (
              <group position={[-0.01, 0.14, 0]} scale={corona}>
                <P geo={cil(0.06, 0.05, 0.04, 5)} color="#ffd23a" position={[0, 0.02, 0]} />
                {[0, 1, 2, 3, 4].map((k) => {
                  const a = (k / 5) * Math.PI * 2;
                  return <P key={k} geo={G('punta', () => new THREE.ConeGeometry(0.015, 0.04, 6))} color="#ffd23a" position={[Math.cos(a) * 0.05, 0.06, Math.sin(a) * 0.05]} />;
                })}
              </group>
            )}
          </group>
        </group>
      </group>
      {/* gotas de estrés */}
      {estres > 0.3 &&
        [0, 1].map((i) => {
          const ph = (t * 1.3 + i * 0.5) % 1;
          return <P key={i} geo={esf(0.02, 8)} color="#7fc8f0" position={[0.3 + i * 0.12, 0.7 - ph * 0.25, (i ? 1 : -1) * 0.12]} scale={[1, 1.4, 1]} linea={0} silueta={0.6} sombra={false} />;
        })}
    </group>
  );
};

// ---------- tío Claudio tropical ----------
let _floral: THREE.CanvasTexture | null = null;
const texFloral = () =>
  (_floral ??= canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = '#2f9fb0';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 14; i++) {
        const x = rnd(i) * 256;
        const y = rnd(i + 20) * 256;
        g.fillStyle = i % 2 ? '#ffd23a' : '#ff7a5a';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 9, 6, a, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(x, y, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#3f9a5a';
        g.beginPath();
        g.ellipse(x + 22, y + 8, 12, 5, 0.6, 0, Math.PI * 2);
        g.fill();
      }
    },
    [2, 1],
  ));
const PIEL = '#f0b694';
const manoTio = (brazos: number, s: number): V3 => {
  const ox = -1.25 * brazos;
  const oz = s * 0.12;
  const L = 0.72;
  return [s * 0.37 + L * Math.sin(oz), 1.64 - L * Math.cos(oz) * Math.cos(ox), -L * Math.cos(oz) * Math.sin(ox)];
};
export const TioTropical: React.FC<{t: number; anda: number; brazos: number; saluda: number; junta?: number; mira?: number}> = ({t, anda, brazos, saluda, junta = 0, mira = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const resp = Math.sin(t * 2.2) * 0.008;
  const SHORT = '#d8c08a';
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.115, 0.26)} color={SHORT} position={[0, -0.17, 0]} />
          <P geo={capsula(0.07, 0.42)} color={PIEL} position={[0, -0.6, 0]} />
          <P geo={cajaR(0.18, 0.05, 0.32, 0.02)} color="#7a4a2a" position={[0, -0.92, 0.06]} />
          <P geo={toro(0.06, 0.015)} color="#7a4a2a" position={[0, -0.88, 0.1]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color="#ffffff" mapa={texFloral()} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.3, 0.045)} color="#7a4a2a" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.16, 0.03, 0.12, 0.012)} color="#2a8a9c" position={[s * 0.08, 1.74, 0.2]} rotation={[-0.6, 0, s * -0.5]} />
        ))}
        {/* collar de flores */}
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <P key={i} geo={esf(0.035, 10)} color={i % 3 === 0 ? '#ffd23a' : i % 3 === 1 ? '#ff6a8a' : '#ffffff'} position={[Math.sin(a) * 0.22, 1.7 - (Math.cos(a) > 0 ? Math.cos(a) * 0.12 : 0), Math.cos(a) * 0.2]} linea={0} silueta={0.7} />;
        })}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * (0.12 - 0.35 * junta) + s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, oz]}>
              <P geo={capsula(0.095, 0.16)} color="#ffffff" mapa={texFloral()} position={[0, -0.12, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIEL} position={[0, -0.45, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        <group position={[0, 2.04, 0]} rotation={[0, mira, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.4} depthWrite={false} />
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
          {/* sombrero de paja con lentes de sol */}
          <P geo={cil(0.52, 0.54, 0.025, 48)} color="#f0d48a" position={[0, 0.18, 0]} rotation={[0.06, 0, 0]} />
          <P geo={cil(0.24, 0.27, 0.2, 32)} color="#f0d48a" position={[0, 0.29, 0]} />
          <P geo={toro(0.262, 0.028)} color="#e0453a" position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
          {[-1, 1].map((s) => (
            <P key={s} geo={cil(0.055, 0.055, 0.015, 20)} color="#1e2a38" position={[s * 0.08, 0.27, 0.24]} rotation={[Math.PI / 2 - 0.5, 0, 0]} />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- caja de transporte ----------
const CJ_L = 0.82;
const CJ_H = 0.5;
const CJ_D = 0.5;
const Cajon: React.FC<{abre?: number}> = ({abre = 0}) => {
  const madera = '#c8935e';
  const e = 0.03;
  return (
    <group>
      <P geo={cajaR(CJ_L, e, CJ_D, 0.01)} color={madera} position={[0, -CJ_H / 2 + e / 2, 0]} />
      <P geo={cajaR(CJ_L, CJ_H, e, 0.01)} color={madera} position={[0, 0, -CJ_D / 2 + e / 2]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={cajaR(e, CJ_H, CJ_D, 0.01)} color={madera} position={[(s * (CJ_L - e)) / 2, 0, 0]} />
          {[0, 1].map((i) => (
            <mesh key={i} position={[s * (CJ_L / 2 + 0.002), 0.1, (i - 0.5) * 0.2]} rotation={[0, (s * Math.PI) / 2, 0]}>
              <circleGeometry args={[0.035, 16]} />
              <meshBasicMaterial color="#3a2618" />
            </mesh>
          ))}
        </group>
      ))}
      {/* techo de rejilla (por ahí sale la cola) */}
      {Array.from({length: 9}, (_, i) => (
        <P key={`t${i}`} geo={cil(0.006, 0.006, CJ_D, 6)} color="#c8ccd4" position={[lerp(-CJ_L / 2 + 0.05, CJ_L / 2 - 0.05, i / 8), CJ_H / 2 - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.45} />
      ))}
      {[-1, 1].map((s) => (
        <P key={`b${s}`} geo={cajaR(CJ_L, 0.035, 0.035, 0.01)} color="#9b6236" position={[0, CJ_H / 2 - 0.01, (s * CJ_D) / 2]} />
      ))}
      <P geo={G('manijaCj', () => new THREE.TorusGeometry(0.1, 0.018, 12, 32, Math.PI))} color="#5a3e2a" position={[0, CJ_H / 2, 0]} rotation={[0, Math.PI / 2, 0]} />
      {/* frente: puerta de rejilla */}
      <group position={[-CJ_L / 2 + 0.03, 0, CJ_D / 2]} rotation={[0, -abre * 1.7, 0]}>
        <group position={[CJ_L / 2 - 0.03, 0, 0]}>
          {[-1, 1].map((s) => (
            <P key={`h${s}`} geo={cajaR(CJ_L - 0.06, 0.03, 0.025, 0.01)} color="#9b6236" position={[0, s * (CJ_H / 2 - 0.03), 0]} />
          ))}
          {Array.from({length: 9}, (_, i) => (
            <P key={i} geo={cil(0.006, 0.006, CJ_H - 0.06, 6)} color="#d4d8de" position={[lerp(-CJ_L / 2 + 0.06, CJ_L / 2 - 0.06, i / 8), 0, 0]} linea={0} silueta={0.45} sombra={false} />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería de la casa ----------
const Platano: React.FC<{pelado?: number}> = ({pelado = 0}) => (
  <group>
    <P geo={G('platano', () => {
      const pts = Array.from({length: 9}, (_, i) => {
        const a = lerp(-0.9, 0.9, i / 8);
        return new THREE.Vector3(Math.sin(a) * 0.12, -Math.cos(a) * 0.12 + 0.12, 0);
      });
      const curva = new THREE.CatmullRomCurve3(pts);
      const g = new THREE.TubeGeometry(curva, 30, 0.028, 12, false);
      const p = g.getAttribute('position');
      return g;
    })} color="#f6d24a" scale={[1, 1, 1]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.02, 8)} color="#6a4a2a" position={[s * 0.094, 0.044, 0]} />
    ))}
    {pelado > 0.5 && <P geo={esf(0.03, 10)} color="#fff6d6" position={[0.09, 0.05, 0]} scale={[1, 1.4, 1]} />}
  </group>
);
const BANCO: V3 = [0.6, 0, -1.68];
const BANCO_Y = 0.55;
const Banco: React.FC = () => (
  <group position={BANCO}>
    <P geo={cajaR(1.3, BANCO_Y, 0.5, 0.03)} color="#c99468" position={[0, BANCO_Y / 2, 0]} />
    <P geo={cajaR(1.36, 0.06, 0.56, 0.02)} color="#9b6236" position={[0, BANCO_Y, 0]} />
    <P geo={cajaR(0.9, 0.05, 0.4, 0.02)} color="#6fb37a" position={[0.05, BANCO_Y + 0.05, 0.02]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.58, 0.4, 0.01, 0.005)} color="#d6a476" position={[s * 0.32, BANCO_Y / 2 - 0.02, 0.252]} linea={0.6} />
    ))}
  </group>
);
const Perro: React.FC<{t: number; huye?: number; anda?: number}> = ({t, huye = 0, anda = 0}) => {
  const C = '#d9a86a';
  const O = '#8a5a36';
  const pata = (f: number) => Math.sin(t * 12 + f) * 0.6 * anda;
  return (
    <group>
      <P geo={esf(1, 28)} color={C} position={[0, 0.36, 0]} scale={[0.3, 0.17, 0.15]} />
      {[
        [0.18, 1, 0],
        [0.18, -1, Math.PI],
        [-0.18, 1, Math.PI],
        [-0.18, -1, 0],
      ].map(([x, s, f], i) => (
        <group key={i} position={[x, 0.3, s * 0.08]} rotation={[0, 0, pata(f)]}>
          <P geo={capsula(0.045, 0.2, 10)} color={C} position={[0, -0.14, 0]} />
          <P geo={esf(0.05, 10)} color="#f4ead8" position={[0.015, -0.28, 0]} scale={[1.3, 0.6, 1]} />
        </group>
      ))}
      <group position={[-0.3, 0.42, 0]} rotation={[0, 0, 0.8 - huye * 1.6 + Math.sin(t * 14) * 0.2 * (1 - huye)]}>
        <P geo={capsula(0.03, 0.18, 8)} color={C} position={[0, 0.1, 0]} />
      </group>
      <group position={[0.32, 0.55 - huye * 0.08, 0]} rotation={[0, 0, -huye * 0.3]}>
        <P geo={esf(0.14, 28)} color={C} />
        <P geo={esf(0.08, 18)} color="#f4ead8" position={[0.12, -0.04, 0]} scale={[1.2, 0.8, 0.9]} />
        <P geo={esf(0.03, 10)} color="#1a1414" position={[0.21, -0.01, 0]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.025, 10)} color="#1a1414" position={[0.09, 0.05, s * 0.075]} silueta={0.5} />
            <P geo={esf(1, 14)} color={O} position={[-0.02, -0.02, s * 0.13]} rotation={[s * 0.3, 0, 0.3 + huye * 0.5]} scale={[0.05, 0.12, 0.03]} />
          </group>
        ))}
      </group>
    </group>
  );
};
const Mama: React.FC<{t: number; grita: number}> = ({t, grita}) => {
  const PIELM = '#e9a882';
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.12, 0, 0]}>
          <P geo={capsula(0.06, 0.4)} color={PIELM} position={[0, 0.3, 0]} />
          <P geo={cajaR(0.14, 0.08, 0.26, 0.03)} color="#c8402e" position={[0, 0.04, 0.05]} />
        </group>
      ))}
      <P geo={G('vestido', () => new THREE.CylinderGeometry(0.2, 0.42, 0.9, 40))} color="#5a7ad0" position={[0, 0.95, 0]} />
      <P geo={capsula(0.22, 0.25, 20)} color="#5a7ad0" position={[0, 1.5, 0]} scale={[1, 1, 0.85]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.27, 1.62, 0]} rotation={[s > 0 ? -1.8 * grita + Math.sin(t * 14) * 0.15 * grita : 0, 0, s * (0.15 + 0.3 * grita)]}>
          <P geo={capsula(0.055, 0.5)} color={PIELM} position={[0, -0.3, 0]} />
        </group>
      ))}
      <group position={[0, 1.98, 0]}>
        <P geo={esf(0.24, 32)} color={PIELM} />
        <P geo={esf(0.25, 28)} color="#5a3a26" position={[0, 0.06, -0.05]} scale={[1.02, 0.95, 0.9]} />
        <P geo={esf(0.11, 18)} color="#5a3a26" position={[0, 0.25, -0.12]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.04, 12)} color="#ffffff" position={[s * 0.08, 0.02, 0.2]} scale={[1, 1.1, 0.7]} silueta={1} />
            <P geo={esf(0.02, 10)} color="#1c1614" position={[s * 0.08, 0.02, 0.23]} linea={0} silueta={0} />
            <P geo={capsula(0.01, 0.06)} color="#3a2618" position={[s * 0.08, 0.09 - grita * 0.02, 0.21]} rotation={[0, 0, Math.PI / 2 + s * (0.2 + grita * 0.4)]} linea={0} silueta={0} />
          </group>
        ))}
        <P geo={esf(0.05, 14)} color="#7a2f34" position={[0, -0.1, 0.2]} scale={[1, 0.3 + grita * 0.9, 0.5]} silueta={0.6} />
      </group>
    </group>
  );
};

// ---------- Madagascar ----------
const MX = 40;
const Baobab: React.FC<{h: number; i: number}> = ({h, i}) => (
  <group>
    <P geo={cil(0.22 * h, 0.34 * h, h, 20)} color="#b28a6a" position={[0, h / 2, 0]} umbral={60} />
    {Array.from({length: 6}, (_, k) => {
      const a = (k / 6) * Math.PI * 2 + i;
      return (
        <group key={k} position={[0, h * 0.98, 0]} rotation={[Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7]}>
          <P geo={capsula(0.045 * h, 0.35 * h, 8)} color="#a07a5a" position={[0, 0.17 * h, 0]} />
          <P geo={esf(0.16 * h, 12)} color={k % 2 ? '#6aa84a' : '#7ab85a'} position={[0, 0.38 * h, 0]} scale={[1.3, 0.7, 1.3]} />
        </group>
      );
    })}
  </group>
);
const Arbusto: React.FC<{i: number}> = ({i}) => (
  <group>
    {[0, 1, 2].map((k) => (
      <P key={k} geo={esf(0.25, 14)} color={k % 2 ? '#5f9a46' : '#76ae52'} position={[(k - 1) * 0.22, 0.15 + (k % 2) * 0.08, rnd(i + k) * 0.1]} scale={[1, 0.8, 1]} />
    ))}
  </group>
);
const ROCA_SOL: V3 = [MX + 0.9, 0, -0.5];
const Madagascar: React.FC<{t: number; noche: number}> = ({t, noche}) => (
  <group>
    <mesh position={[MX, 0, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[140, 80]} />
      <meshToonMaterial color={mezcla('#d89a62', '#5a5a80', noche)} map={texArena()} gradientMap={gradienteSuave()} />
    </mesh>
    {[
      [-3.6, -6.5, 2.6],
      [3.2, -8, 3.0],
      [-0.6, -11, 2.8],
      [6.5, -12, 3.2],
      [-7, -13, 3.4],
      [9, -18, 3.6],
      [-12, -19, 3.8],
      [2, -20, 3.4],
    ].map(([x, z, h], i) => (
      <group key={i} position={[MX + x, 0, z]}>
        <Baobab h={h} i={i} />
      </group>
    ))}
    {Array.from({length: 12}, (_, i) => (
      <group key={`a${i}`} position={[MX + (rnd(i) - 0.5) * 12, 0, -1.5 - rnd(i + 3) * 6]} scale={0.7 + rnd(i + 5) * 0.6}>
        <Arbusto i={i} />
      </group>
    ))}
    <group position={ROCA_SOL}>
      <P geo={esf(1, 24)} color="#a8968a" position={[0, 0, 0]} scale={[0.75, 0.32, 0.55]} linea={0} />
    </group>
    <group position={[MX - 1.4, 0, -0.9]}>
      <P geo={esf(1, 20)} color="#9c8a7e" scale={[0.5, 0.22, 0.4]} linea={0} />
    </group>
    {noche > 0.3 && <Halo pos={[MX - 3, 6, -12]} o={noche * 0.9} escala={1.6} color="#fff6d6" />}
    {noche > 0.3 &&
      Array.from({length: 24}, (_, i) => <Sprite key={i} tex={texEstrella()} pos={[MX + (rnd(i) - 0.5) * 24, 5 + rnd(i + 2) * 5, -14]} escala={[0.12, 0.12]} o={noche * 0.7} rot={i} />)}
  </group>
);
const LucesMad: React.FC<{noche?: number; sol?: number}> = ({noche = 0, sol = 1}) => (
  <LucesSuaves area={6} centro={[MX, 0.5, -0.5]} dir={[0.6, lerp(0.35, 1, sol), 0.6]} sol={lerp(1.5, 0.35, noche)} cielo={lerp(2.1, 0.9, noche)} tono={noche > 0.5 ? '#a8b8ff' : sol < 0.6 ? '#ffc88a' : '#fff2dc'} />
);

// ---------- tramos ----------
type Tramo = 'tio' | 'cuarto' | 'yoga' | 'noche' | 'luz' | 'perro' | 'olor' | 'mama' | 'gobierno' | 'solo' | 'grupo' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.12) return 'cuarto';
  if (t < ev.es1 - 0.1) return 'yoga';
  if (t < ev.necesita - 0.25) return 'noche';
  if (t < ev.pero2 - 0.12) return 'luz';
  if (t < ev.es2 - 0.1) return 'perro';
  if (t < ev.pero3 - 0.12) return 'olor';
  if (t < ev.es3 - 0.1) return 'mama';
  if (t < ev.pero5 - 0.12) return 'gobierno';
  if (t < ev.es4 - 0.1) return 'solo';
  if (t < ev.solo2 - 0.3) return 'grupo';
  if (t < ev.peligro - 0.4) return 'solo';
  if (t < ev.ahora - 0.2) return 'grupo';
  return 'final';
};

const LucesCasa: React.FC<{sol?: number}> = ({sol = 0}) => (
  <>
    <LucesSuaves area={4} centro={[0.3, 0.8, -1.0]} dir={[0.5, 1, 0.6]} sol={lerp(1.25, 1.7, sol)} cielo={2.3} tono={mezcla('#fff4e2', '#ffe0a8', sol)} />
    <PostAO radio={0.4} fuerza={0.35} />
  </>
);
const RayosSol: React.FC<{o: number}> = ({o}) =>
  o <= 0.01 ? null : (
    <group>
      <Halo pos={[0.6, 1.95, -1.9]} o={o * 0.9} escala={1.2} color="#ffcf5a" />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.75 - i * 0.2, 1.05, -1.45]} rotation={[-0.55, 0, 0.3]}>
          <planeGeometry args={[0.2, 1.6]} />
          <meshBasicMaterial color="#ffe29a" transparent opacity={o * 0.24} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
const Casa: React.FC<{t: number; platano?: boolean}> = ({t, platano = true}) => (
  <>
    <Sala t={t} noche={0} sinCama sinComida />
    <Banco />
    {platano && (
      <group position={[0.05, 0.03, -0.7]} rotation={[0, 0.4, 0]}>
        <Platano />
      </group>
    )}
  </>
);
const S = 0.5; // escala del lémur en casa

// ---------- escenas ----------
const TIO1: V3 = [0.5, 0, -0.6];
const EscenaTio: React.FC<{t: number}> = ({t}) => {
  const camina = r(t, -0.6, 2.8);
  const tioX = lerp(-0.95, TIO1[0], camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 1.9, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones, 0.3);
  const mano = manoTio(1, 1);
  const CQ: V3 = [0, mano[1] + 0.02, mano[2] + 0.05];
  const centro: V3 = [TIO1[0], CQ[1] + 0.2, TIO1[2] + CQ[2]];
  const cam = poseCamara(
    t,
    [
      [0, [0.2, 1.6, 5.2], [-0.15, 1.3, -0.5], 42],
      orbP(ev.gris - 0.6, centro, 2.6, 0.15, 0.08, 36),
      orbP(ev.ojos - 0.3, [centro[0], CQ[1] + 0.05, centro[2]], 1.5, 0.1, 0.05, 34),
      orbP(ev.cola1 - 0.2, [centro[0], CQ[1] + 0.45, centro[2]], 2.9, 0.2, 0.06, 38),
      [ev.felicidades - 0.25, [0.7, 1.6, 4.4], [0.5, 1.3, -0.6], 42],
    ],
    0.8,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Casa t={t} platano={false} />
      <group position={[tioX, 0, TIO1[2]]} rotation={[0, giro, 0]}>
        <TioTropical t={t} anda={t < 2.2 ? 1 : 0} brazos={1} saluda={saluda} junta={0} />
        <group position={[CQ[0], CQ[1] + (t < 2.2 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), CQ[2]]}>
          <group position={[0.02, -CJ_H / 2 + 0.03, -0.02]} rotation={[0, -0.35, 0]} scale={0.5}>
            <Lemur t={t} e={{mira: -0.6 + Math.sin(t * 1.3) * 0.15, alza: 0.15, boca: ventana(t, ev.lemur1 - 0.05, ev.lemur1 + 0.7, 0.1)}} />
          </group>
          <Cajon />
        </group>
      </group>
    </ConAcabado>
  );
};

const CAJON_P: V3 = [-0.9, CJ_H / 2, -1.0];
const EN_PISO: V3 = [0.25, 0, -0.85];
const EscenaCuarto: React.FC<{t: number}> = ({t}) => {
  const sale = cl((t - (ev.cuarto - 0.2)) / 0.9);
  const desde: V3 = [CAJON_P[0] + 0.25, 0, CAJON_P[2] + 0.35];
  const pos: V3 = [lerp(desde[0], EN_PISO[0], sale), 0, lerp(desde[2], EN_PISO[2], sale)];
  const agarra = r(t, ev.platano + 0.1, 0.3);
  const cam = poseCamara(t, [orbP(ev.pones - 0.3, [-0.3, 0.55, -0.8], 3.6, 0.1, 0.2, 40), orbP(ev.platano - 0.3, [0.05, 0.4, -0.75], 2.6, 0.15, 0.2, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Casa t={t} platano={agarra < 0.5} />
      <group position={CAJON_P} rotation={[0, 0.5, 0]}>
        <Cajon abre={r(t, ev.pones - 0.3, 0.4)} />
      </group>
      <group position={pos} rotation={[0, sale < 1 ? 0 : -0.5 - agarra * 0.6, 0]} scale={S}>
        <Lemur t={t} e={{anda: sale > 0 && sale < 1 ? 1 : 0, erguido: agarra, come: agarra * ventana(t, ev.listo - 0.2, 99, 0.2)}} />
        {agarra > 0.5 && (
          <group position={[0.62, 0.42, 0.05]} rotation={[0, 0, 1.2]} scale={1.6}>
            <Platano pelado={1} />
          </group>
        )}
      </group>
    </ConAcabado>
  );
};

/** Lémur sentado en el banco frente a la ventana (mira a -Z). */
const EN_BANCO: V3 = [BANCO[0], BANCO_Y + 0.05, BANCO[2] + 0.05];
const EscenaYoga: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const sol = tr === 'luz' ? 1 : r(t, ev.brazos1 - 0.3, 0.5);
  const sentado = tr === 'luz' ? 1 : r(t, ev.sentado - 0.3, 0.4);
  const gira = tr === 'luz' ? 1 : r(t, ev.mirando - 0.3, 0.6);
  const cam =
    tr === 'luz'
      ? poseCamara(t, [orbP(ev.necesita - 0.25, [EN_BANCO[0], 1.1, BANCO[2]], 2.9, 0.95, 0.12, 40), orbP(ev.sol2 - 0.5, [EN_BANCO[0], EN_BANCO[1] + 0.3, EN_BANCO[2]], 2.0, 1.0, 0.12, 40)], 0.8)
      : poseCamara(t, [orbP(ev.pero1 - 0.12, [BANCO[0], 0.95, BANCO[2]], 3.6, 0.5, 0.12, 40), orbP(ev.brazos1 - 0.4, [EN_BANCO[0], EN_BANCO[1] + 0.3, EN_BANCO[2]], 2.2, 1.25, 0.1, 40), orbP(ev.yoga - 0.6, [EN_BANCO[0] + 0.05, EN_BANCO[1] + 0.32, EN_BANCO[2]], 1.9, 1.05, 0.14, 38)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa sol={1} />
      <Casa t={t} platano={false} />
      <RayosSol o={1} />
      <group position={[0.15, 0.02, -0.95]} rotation={[0, 1.2, 0]}>
        <P geo={esf(0.03, 10)} color="#f6d24a" scale={[2.2, 0.5, 1.2]} />
      </group>
      <group position={EN_BANCO} rotation={[0, lerp(0, Math.PI / 2, gira), 0]} scale={S}>
        <Lemur t={t} e={{erguido: sentado, sol, feliz: sol, alza: sol * 0.2}} />
      </group>
      {tr === 'luz' && t > ev.sol2 - 0.2 && [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[EN_BANCO[0] - 0.2 + i * 0.2, EN_BANCO[1] + 0.75 + (i % 2) * 0.05, EN_BANCO[2] + 0.1]} escala={[0.08, 0.08]} o={ventana(t, ev.sol2 - 0.2, ev.pero2, 0.15)} rot={t * 3 + i} />)}
    </ConAcabado>
  );
};

/** Madagascar: de noche se enfría, al amanecer toman sol. */
const FILA_SOL = (n: number, x0 = MX - 0.7): V3[] => Array.from({length: n}, (_, i) => [x0 + i * 0.55, 0, -0.3 - (i % 2) * 0.25]);
const EscenaNoche: React.FC<{t: number}> = ({t}) => {
  const amanece = r(t, ev.manana2 - 0.4, 1.0);
  const noche = 1 - amanece;
  const sol = r(t, ev.sienta - 0.2, 0.6);
  const cam = poseCamara(t, [orbP(ev.es1 - 0.1, [MX - 0.15, 0.45, -0.4], 3.2, 0.05, 0.14, 40), orbP(ev.sienta - 0.4, [MX - 0.15, 0.45, -0.4], 3.0, 0.05, 0.12, 40), orbP(ev.panza - 0.3, [MX - 0.15, 0.4, -0.3], 2.3, 0.0, 0.1, 40)], 0.9);
  const fila = FILA_SOL(3);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.4)} />
      <fog attach="fog" args={[mezcla('#f2d6b0', '#2a3050', noche), 18, 70]} />
      <LucesMad noche={noche} sol={0.4 + amanece * 0.6} />
      <Madagascar t={t} noche={noche} />
      {amanece > 0.05 && <Halo pos={[MX + 4, lerp(-0.5, 3.5, amanece), -14]} o={amanece} escala={3.2} color="#ffcf5a" />}
      {fila.map((p, i) => (
        <group key={i} position={[p[0] + (1 - sol) * (1 - i) * 0.18, 0, p[2]]} rotation={[0, -Math.PI / 2 + (i - 1) * 0.2, 0]} scale={0.5}>
          <Lemur t={t + i} e={{erguido: 1, sol, frio: noche * (1 - sol), feliz: sol, alza: sol * 0.25, colaPiso: 1 - sol * 0}} />
        </group>
      ))}
      {noche > 0.3 &&
        fila.map((p, i) => <Sprite key={`z${i}`} tex={texFrio()} pos={[p[0], 0.78 + ((t * 0.4 + i * 0.3) % 0.25), p[2] + 0.1]} escala={[0.14, 0.14]} o={noche} />)}
    </ConAcabado>
  );
};
let _frio: THREE.CanvasTexture | null = null;
const texFrio = () =>
  (_frio ??= canvasTex(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.translate(64, 64);
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.strokeStyle = '#16171c';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 50);
      g.stroke();
      g.strokeStyle = '#bfe8ff';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 48);
      g.stroke();
    }
  }));
let _apesta: THREE.CanvasTexture | null = null;
const texApesta = () =>
  (_apesta ??= canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    for (const [x, y, rr] of [
      [128, 140, 70],
      [80, 110, 50],
      [176, 110, 52],
      [128, 80, 50],
    ]) {
      g.fillStyle = '#16171c';
      g.beginPath();
      g.arc(x, y, rr + 7, 0, Math.PI * 2);
      g.fill();
    }
    for (const [x, y, rr] of [
      [128, 140, 70],
      [80, 110, 50],
      [176, 110, 52],
      [128, 80, 50],
    ]) {
      g.fillStyle = '#a6d86a';
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#6f9a3a';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(110, 130, 22, 0.3, 2.6);
    g.stroke();
  }));

/** El lémur frota la cola y la agita contra el perro. */
const PERRO_P: V3 = [1.35, 0, -0.75];
const EscenaPerro: React.FC<{t: number}> = ({t}) => {
  const frota = ventana(t, ev.frotandose - 0.2, ev.agitandola - 0.1, 0.25);
  const agita = r(t, ev.agitandola - 0.2, 0.3);
  const huye = r(t, ev.perro - 0.1, 0.5);
  const lem: V3 = [0.45, 0, -0.85];
  const cam = poseCamara(t, [orbP(ev.pero2 - 0.12, [0.65, 0.4, -0.85], 2.0, 0.0, 0.14, 40), orbP(ev.agitandola - 0.35, [0.9, 0.45, -0.8], 2.6, 0.05, 0.12, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Casa t={t} platano={false} />
      <group position={lem} rotation={[0, -0.55, 0]} scale={S}>
        <Lemur t={t} e={{erguido: 1, frota, agita, mira: 0.2 + agita * 0.4, boca: agita * 0.4}} />
      </group>
      {agita > 0.05 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (t * 0.8 + i / 4) % 1;
          return <Sprite key={i} tex={texApesta()} pos={[lerp(lem[0] + 0.25, PERRO_P[0] - 0.2, ph), 0.55 + Math.sin(ph * 3 + i) * 0.06, lem[2] + 0.1]} escala={[0.18 + ph * 0.12, 0.18 + ph * 0.12]} o={agita * Math.sin(ph * Math.PI)} />;
        })}
      <group position={[PERRO_P[0] + huye * 0.35, 0, PERRO_P[2]]} rotation={[0, Math.PI, 0]} scale={0.8}>
        <Perro t={t} huye={huye} anda={ventana(t, ev.perro, ev.perro + 0.6, 0.1)} />
      </group>
    </ConAcabado>
  );
};

/** Madagascar: glándulas, perfume en la cola y pelea de olores. */
const EscenaOlor: React.FC<{t: number}> = ({t}) => {
  const A: V3 = [MX - 0.5, 0, 0];
  const B: V3 = [MX + 0.55, 0, 0];
  const glandula = ventana(t, ev.glandulas - 0.2, ev.agita, 0.25);
  const frotaA = ventana(t, ev.perfuma - 0.2, ev.agita - 0.1, 0.25);
  const agitaA = ventana(t, ev.agita - 0.2, ev.asi + 0.2, 0.3);
  const agitaB = ventana(t, ev.pelea - 0.3, ev.asi + 0.1, 0.3);
  const seVa = r(t, ev.asi, 1.4);
  const lucha = ventana(t, ev.pelea - 0.1, ev.asi + 0.2, 0.2);
  const cam = poseCamara(
    t,
    [
      orbP(ev.es2 - 0.1, [A[0] + 0.05, 0.4, A[2]], 1.7, 0.1, 0.12, 38),
      orbP(ev.glandulas - 0.3, [A[0] + 0.12, 0.33, A[2] + 0.05], 1.15, 0.15, 0.1, 36),
      orbP(ev.perfuma - 0.4, [A[0] + 0.1, 0.38, A[2]], 1.6, 0.1, 0.12, 38),
      orbP(ev.agita - 0.4, [MX + 0.02, 0.45, 0], 2.9, 0.0, 0.12, 40),
      orbP(ev.discusiones - 0.4, [MX + 0.1, 0.45, 0], 3.6, 0.0, 0.12, 40),
    ],
    0.8,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.4)} />
      <fog attach="fog" args={['#f2d6b0', 18, 70]} />
      <LucesMad />
      <Madagascar t={t} noche={0} />
      <group position={A} rotation={[0, -0.6, 0]} scale={0.5}>
        <Lemur t={t} e={{erguido: 1, glandula, frota: frotaA, agita: agitaA, mira: -0.4 + agitaA * 0.4, boca: lucha * 0.5, alza: seVa * 0.25}} />
      </group>
      <group position={[B[0] + seVa * 1.6, 0, B[2] - seVa * 0.3]} rotation={[0, seVa > 0.05 ? 0 : Math.PI + 0.6, 0]} scale={0.5}>
        <Lemur t={t} e={{erguido: seVa > 0.05 ? 0 : 1, agita: agitaB * (1 - seVa), anda: seVa > 0.05 && seVa < 1 ? 1 : 0, triste: seVa, boca: lucha * 0.5}} />
      </group>
      {(agitaA > 0.05 || agitaB > 0.05) &&
        Array.from({length: 6}, (_, i) => {
          const deA = i % 2 === 0;
          const o = deA ? agitaA : agitaB;
          if (o < 0.05) return null;
          const ph = (t * 0.7 + i / 6) % 1;
          const x0 = deA ? A[0] + 0.25 : B[0] - 0.25;
          const x1 = MX + 0.02;
          return <Sprite key={i} tex={texApesta()} pos={[lerp(x0, x1, ph), 0.6 + Math.sin(ph * 4 + i) * 0.08, 0.1]} escala={[0.16 + ph * 0.16, 0.16 + ph * 0.16]} o={o * Math.sin(ph * Math.PI)} />;
        })}
      {lucha > 0.05 && [0, 1, 2].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[MX + (i - 1) * 0.12, 0.75 + (i % 2) * 0.08, 0.15]} escala={[0.12, 0.12]} o={lucha} rot={t * 5 + i} />)}
    </ConAcabado>
  );
};

/** Mamá grita, el lémur la ignora y a ti te pega. */
const MAMA_P: V3 = [1.45, 0, -0.75];
const EscenaMama: React.FC<{t: number}> = ({t}) => {
  const grita = ventana(t, ev.grita - 0.15, ev.ignora + 0.2, 0.15);
  const ignora = r(t, ev.ignora - 0.25, 0.3) * (1 - r(t, ev.pero4 - 0.1, 0.25));
  const pega = cl((t - (ev.pega - 0.35)) / 0.3);
  const golpe = pega > 0 ? Math.sin(Math.min(1, pega) * Math.PI) : 0;
  const lem: V3 = [0.35, 0, -0.85];
  const cam =
    t < ev.pero4 - 0.15
      ? poseCamara(t, [orbP(ev.pero3 - 0.12, [0.85, 1.15, -0.8], 5.3, 0.0, 0.1, 40), orbP(ev.ignora - 0.4, [0.75, 1.1, -0.8], 5.0, 0.05, 0.1, 40)], 0.8)
      : orb([lem[0] + 0.05, 0.42, lem[2]], lerp(1.5, 1.15, r(t, ev.pero4 - 0.15, 0.5)), 0.05, 0.05, 38);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Casa t={t} platano={false} />
      <group position={MAMA_P} rotation={[0, -1.15, 0]}>
        <Mama t={t} grita={grita} />
      </group>
      {grita > 0.05 && [0, 1, 2].map((i) => <Sprite key={i} tex={texOndas()} pos={[MAMA_P[0] - 0.3 - i * 0.12, 2.0 + (i - 1) * 0.12, MAMA_P[2] + 0.1]} escala={[0.1, 0.2]} o={grita} rot={Math.PI / 2} />)}
      <group position={lem} rotation={[0, t < ev.pero4 - 0.15 ? -0.2 : -Math.PI / 2, 0]} scale={S}>
        <Lemur t={t} e={{erguido: 1, mira: t < ev.pero4 - 0.15 ? -ignora * 1.4 : 0, alza: ignora * 0.35, pega: golpe, boca: golpe * 0.6}} />
      </group>
      {pega > 0.4 && pega < 2.2 && [0, 1, 2].map((i) => <Sprite key={`g${i}`} tex={texEstrella()} pos={[lem[0] + 0.15 + (i - 1) * 0.12, 0.55 + (i % 2) * 0.1, lem[2] + 0.35]} escala={[0.12, 0.12]} o={1 - cl((pega - 1.3) / 0.9)} rot={t * 6 + i} />)}
    </ConAcabado>
  );
};

/** Madagascar: mandan las hembras. */
const FRUTA: V3 = [MX - 0.05, 0, 0.15];
const Frutas: React.FC<{k: number}> = ({k}) => (
  <group scale={[1, Math.max(0.2, k), 1]}>
    {Array.from({length: 9}, (_, i) => (
      <P key={i} geo={esf(0.05, 12)} color={i % 3 === 0 ? '#e0453a' : i % 3 === 1 ? '#ff9a2e' : '#8a5aa8'} position={[(rnd(i) - 0.5) * 0.25, 0.05 + (i > 5 ? 0.06 : 0), (rnd(i + 3) - 0.5) * 0.2]} />
    ))}
    <group position={[0.06, 0.12, 0]} rotation={[0, 0.6, 0.3]}>
      <Platano />
    </group>
  </group>
);
const EscenaGobierno: React.FC<{t: number}> = ({t}) => {
  const corona = r(t, ev.hembras - 0.2, 0.3);
  const come = ventana(t, ev.comen - 0.2, ev.eligen - 0.1, 0.2);
  const va = r(t, ev.eligen - 0.2, 0.8);
  const hembra: V3 = [lerp(FRUTA[0] - 0.3, ROCA_SOL[0] - 0.1, va), va > 0 && va < 1 ? 0 : va >= 1 ? 0.3 : 0, lerp(FRUTA[2], ROCA_SOL[2], va)];
  const orden = ventana(t, ev.orden - 0.35, ev.gobierno + 0.3, 0.12);
  const machos: V3[] = [
    [MX - 1.0, 0, -0.45],
    [MX - 1.35, 0, 0.1],
    [MX + 0.3, 0, -0.95],
  ];
  const cam = poseCamara(t, [orbP(ev.es3 - 0.1, [MX - 0.3, 0.45, -0.3], 3.6, 0.0, 0.14, 40), orbP(ev.comen - 0.4, [MX - 0.35, 0.35, -0.1], 2.4, 0.05, 0.14, 40), orbP(ev.eligen - 0.3, [MX + 0.45, 0.45, -0.5], 2.9, 0.05, 0.14, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.4)} />
      <fog attach="fog" args={['#f2d6b0', 18, 70]} />
      <LucesMad />
      <Madagascar t={t} noche={0} />
      <group position={FRUTA}>
        <Frutas k={1 - come * 0.5 - va * 0.2} />
      </group>
      <group position={hembra} rotation={[0, va > 0 && va < 1 ? 0.2 : va >= 1 ? -Math.PI / 2 : 0, 0]} scale={0.55}>
        <Lemur t={t} e={{corona, come, erguido: come + (va >= 1 ? 1 : 0), sol: va >= 1 ? r(t, ev.lugar + 0.2, 0.4) * (1 - orden) : 0, anda: va > 0 && va < 1 ? 1 : 0, pega: orden * Math.abs(Math.sin((t - ev.orden) * 9)), mira: orden * -0.8}} />
      </group>
      {machos.map((p, i) => (
        <group key={i} position={p} rotation={[0, i === 2 ? -2.4 : -0.3, 0]} scale={0.5}>
          <Lemur t={t + i} e={{erguido: 1, triste: 0.4 + orden * 0.4, estres: orden * (i === 2 ? 1 : 0.3), mira: 0.4}} simple />
        </group>
      ))}
      {orden > 0.1 && [0, 1].map((i) => <Sprite key={i} tex={texEstrella()} pos={[machos[2][0] + 0.1 + i * 0.12, 0.6 + i * 0.08, machos[2][2] + 0.1]} escala={[0.1, 0.1]} o={orden} rot={t * 5 + i} />)}
    </ConAcabado>
  );
};

/** Solo en el cuarto: triste y estresado. */
const EscenaSolo: React.FC<{t: number}> = ({t}) => {
  const estres = t > ev.solo2 - 0.3 ? r(t, ev.estresa - 0.4, 0.3) : 0;
  const lem: V3 = [0.05, 0, -1.05];
  const cam = t > ev.solo2 - 0.3 ? orb([lem[0] + 0.05, 0.42, lem[2]], 1.6, 0.25, 0.14, 38) : poseCamara(t, [orbP(ev.pero5 - 0.12, [0.1, 0.8, -1.1], 3.4, 0.1, 0.14, 40), orbP(ev.solo1 - 0.3, [lem[0] + 0.05, 0.5, lem[2]], 2.4, 0.2, 0.14, 40)], 0.7);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[0.3, 0.8, -1.0]} dir={[0.5, 1, 0.6]} sol={0.9} cielo={1.8} tono="#dfe6f6" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Casa t={t} platano={false} />
      <group position={lem} rotation={[0, -1.4, 0]} scale={S}>
        <Lemur t={t} e={{erguido: 1, triste: 1 - estres * 0.5, estres, colaPiso: 1, mira: estres * Math.sin(t * 7) * 0.6}} />
      </group>
    </ConAcabado>
  );
};

/** Grupo de 15 o 20 en Madagascar; luego peligro de extinción. */
const TROPA = Array.from({length: 18}, (_, i) => {
  const fila = Math.floor(i / 6);
  return {p: [MX - 1.6 + (i % 6) * 0.62 + (fila % 2) * 0.3 + (rnd(i) - 0.5) * 0.15, 0, -0.2 - fila * 0.7 + (rnd(i + 4) - 0.5) * 0.2] as V3, f: rnd(i + 9) * 6};
});
const EscenaGrupo: React.FC<{t: number}> = ({t}) => {
  const peligro = t > ev.peligro - 0.4;
  const mostrar = peligro ? 18 : Math.round(lerp(1, 18, r(t, ev.grupos - 0.3, ev.veinte - ev.grupos + 0.3)));
  const quedan = peligro ? Math.round(lerp(18, 4, r(t, ev.peligro, 1.0))) : 18;
  const cam = peligro ? orb([MX - 0.1, 0.4, -0.8], 6.2, 0.0, 0.2, 40) : poseCamara(t, [orbP(ev.es4 - 0.1, [MX - 0.1, 0.45, -0.7], 4.0, 0.0, 0.16, 40), orbP(ev.quince - 0.4, [MX - 0.1, 0.4, -0.8], 6.4, 0.0, 0.2, 40)], 0.9);
  const triste = peligro ? r(t, ev.extincion - 0.2, 0.5) : 0;
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.4)} />
      <fog attach="fog" args={[peligro ? '#d8c0b0' : '#f2d6b0', 18, 70]} />
      <LucesMad sol={peligro ? 0.7 : 1} />
      <Madagascar t={t} noche={0} />
      {TROPA.map((m, i) => {
        if (i >= mostrar) return null;
        const fuera = peligro && i >= quedan;
        if (fuera) return null;
        const nace = r(t, ev.grupos - 0.3 + i * 0.06, 0.25);
        return (
          <group key={i} position={m.p} rotation={[0, -0.9 + Math.sin(m.f) * 0.5, 0]} scale={0.5 * (peligro ? 1 : nace)}>
            <Lemur t={t + m.f} e={{erguido: i % 3 === 0 ? 1 : 0, mira: Math.sin(t + m.f) * 0.3, triste}} simple />
          </group>
        );
      })}
      {peligro &&
        Array.from({length: 18 - quedan}, (_, k) => {
          const i = 17 - k;
          const u = r(t, ev.peligro + (k / 14) * 1.0 - 0.1, 0.35);
          if (u >= 1) return null;
          const m = TROPA[i];
          return <P key={`p${i}`} geo={esf(0.12, 12)} color="#ffffff" position={[m.p[0], 0.2 + u * 0.3, m.p[2]]} scale={Math.sin(u * Math.PI)} opacity={0.8} linea={0} silueta={0} sombra={false} />;
        })}
    </ConAcabado>
  );
};

/** Final: el tío lo devuelve a Madagascar y toma sol con su familia. */
const EscenaFinal: React.FC<{t: number}> = ({t}) => {
  const fam = FILA_SOL(4, MX - 0.1);
  const sale = cl((t - (ev.dejarlo - 0.2)) / 1.1);
  const CJ: V3 = [MX - 0.85, CJ_H / 2, 0.3];
  const destino: V3 = [MX - 0.7 + 4 * 0.55, 0, -0.3];
  const lugar: V3 = [MX + 2.1, 0, -0.3];
  const pos: V3 = sale <= 0 ? [CJ[0] + 0.1, 0, CJ[2]] : sale < 1 ? [lerp(CJ[0] + 0.3, lugar[0], sale), 0, lerp(CJ[2] + 0.2, lugar[2], sale)] : lugar;
  void destino;
  const solF = r(t, ev.tomando - 0.2, 0.5);
  const cam = poseCamara(t, [orbP(ev.ahora - 0.2, [MX - 0.65, 1.1, -0.1], 5.9, 0.0, 0.1, 40), orbP(ev.tomando - 0.6, [MX + 0.95, 0.42, -0.35], 3.2, 0.0, 0.12, 40)], 1.0);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.4)} />
      <fog attach="fog" args={['#f2d6b0', 18, 70]} />
      <LucesMad />
      <Madagascar t={t} noche={0} />
      <group position={[MX - 1.3, 0, -0.1]} rotation={[0, 0.45, 0]}>
        <TioTropical t={t} anda={0} brazos={0} saluda={ventana(t, ev.dejarlo, 99, 0.3)} />
      </group>
      <group position={CJ} rotation={[0, 0.3, 0]}>
        <Cajon abre={r(t, ev.dejarlo - 0.5, 0.4)} />
      </group>
      {fam.map((p, i) => (
        <group key={i} position={p} rotation={[0, -Math.PI / 2 + (i - 1.5) * 0.15, 0]} scale={0.5}>
          <Lemur t={t + i * 1.7} e={{erguido: 1, sol: 1, feliz: 1, alza: 0.2}} simple={i > 1} />
        </group>
      ))}
      <group position={pos} rotation={[0, sale < 1 ? -0.1 : -Math.PI / 2, 0]} scale={0.5}>
        <Lemur t={t} e={{anda: sale > 0 && sale < 1 ? 1 : 0, erguido: sale >= 1 ? 1 : 0, sol: solF, feliz: solF}} />
      </group>
    </ConAcabado>
  );
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  if (tr === 'tio') return <EscenaTio t={t} />;
  if (tr === 'cuarto') return <EscenaCuarto t={t} />;
  if (tr === 'yoga' || tr === 'luz') return <EscenaYoga t={t} />;
  if (tr === 'noche') return <EscenaNoche t={t} />;
  if (tr === 'perro') return <EscenaPerro t={t} />;
  if (tr === 'olor') return <EscenaOlor t={t} />;
  if (tr === 'mama') return <EscenaMama t={t} />;
  if (tr === 'gobierno') return <EscenaGobierno t={t} />;
  if (tr === 'solo') return <EscenaSolo t={t} />;
  if (tr === 'grupo') return <EscenaGrupo t={t} />;
  return <EscenaFinal t={t} />;
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  lemur: (
    <g>
      <path d="M70 80 C92 70 92 40 80 22" fill="none" stroke="#16171c" strokeWidth={14} strokeLinecap="round" />
      <path d="M70 80 C92 70 92 40 80 22" fill="none" stroke="#f4f2ee" strokeWidth={8} strokeLinecap="round" strokeDasharray="7 7" />
      <path d="M22 18 L30 34 L18 34Z M62 18 L54 34 L66 34Z" fill="#f4f2ee" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={42} cy={44} rx={24} ry={20} fill="#f4f2ee" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={33} cy={42} rx={7} ry={8} fill="#26242a" />
      <ellipse cx={51} cy={42} rx={7} ry={8} fill="#26242a" />
      <circle cx={33} cy={42} r={4} fill="#f29a1e" />
      <circle cx={51} cy={42} r={4} fill="#f29a1e" />
      <path d="M36 54 L48 54 L42 64Z" fill="#26242a" />
      <ellipse cx={42} cy={80} rx={18} ry={12} fill="#9c9a9e" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  madagascar: (
    <g>
      <path d="M58 8 C70 14 74 30 68 46 C62 62 56 80 42 92 C32 88 30 74 34 62 C38 50 36 36 44 24 C48 16 52 10 58 8Z" fill="#7ab85a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  ojoNaranja: (
    <g>
      <ellipse cx={50} cy={50} rx={38} ry={30} fill="#26242a" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={50} r={20} fill="#f29a1e" />
      <circle cx={50} cy={50} r={9} fill="#111" />
      <circle cx={56} cy={44} r={4} fill="#fff" />
    </g>
  ),
  colaAnillos: (
    <g>
      <path d="M20 86 C20 40 60 20 80 40 C90 50 84 66 70 64" fill="none" stroke="#16171c" strokeWidth={18} strokeLinecap="round" />
      <path d="M20 86 C20 40 60 20 80 40 C90 50 84 66 70 64" fill="none" stroke="#f4f2ee" strokeWidth={11} strokeLinecap="round" />
      <path d="M20 86 C20 40 60 20 80 40 C90 50 84 66 70 64" fill="none" stroke="#26242a" strokeWidth={11} strokeDasharray="9 9" />
    </g>
  ),
  yoga: (
    <g>
      <circle cx={50} cy={20} r={10} fill="#9c9a9e" stroke="#16171c" strokeWidth={4} />
      <path d="M50 30 L50 62 M50 38 L20 28 M50 38 L80 28 M50 62 L28 80 L70 80" fill="none" stroke="#16171c" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={14} y={82} width={72} height={8} rx={3} fill="#6fb37a" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  bombilla: (
    <g>
      <path d="M50 10 C30 10 20 28 26 44 C30 54 38 58 38 68 L62 68 C62 58 70 54 74 44 C80 28 70 10 50 10Z" fill="#ffe27a" stroke="#16171c" strokeWidth={4} />
      <rect x={38} y={70} width={24} height={14} rx={3} fill="#9aa3ad" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  perro: (
    <g>
      <ellipse cx={50} cy={54} rx={28} ry={26} fill="#d9a86a" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={24} cy={46} rx={10} ry={20} fill="#8a5a36" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={76} cy={46} rx={10} ry={20} fill="#8a5a36" stroke="#16171c" strokeWidth={4} />
      <circle cx={40} cy={48} r={4} fill="#16171c" />
      <circle cx={60} cy={48} r={4} fill="#16171c" />
      <ellipse cx={50} cy={64} rx={9} ry={6} fill="#16171c" />
    </g>
  ),
  munecas: (
    <g>
      <path d="M20 90 L36 40 L64 40 L80 90Z" fill="#9c9a9e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={34} rx={20} ry={14} fill="#26242a" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={56} r={10} fill="#b35ad8" stroke="#16171c" strokeWidth={3} />
      <path d="M40 22 C36 14 44 10 40 2 M60 22 C56 14 64 10 60 2" fill="none" stroke="#a6d86a" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  peleaOlor: (
    <g>
      <circle cx={30} cy={50} r={22} fill="#a6d86a" stroke="#16171c" strokeWidth={4} />
      <circle cx={70} cy={50} r={22} fill="#c8a6e8" stroke="#16171c" strokeWidth={4} />
      <path d="M50 30 L46 46 L54 50 L48 70" fill="none" stroke="#e0302a" strokeWidth={5} strokeLinejoin="round" />
    </g>
  ),
  mama: (
    <g>
      <circle cx={50} cy={34} r={20} fill="#e9a882" stroke="#16171c" strokeWidth={4} />
      <path d="M30 30 C30 10 70 10 70 30 C64 22 36 22 30 30Z" fill="#5a3a26" stroke="#16171c" strokeWidth={3} />
      <ellipse cx={50} cy={44} rx={7} ry={6} fill="#7a2f34" />
      <path d="M24 92 L34 56 L66 56 L76 92Z" fill="#5a7ad0" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  ignora: (
    <g>
      <circle cx={50} cy={50} r={34} fill="#f4f2ee" stroke="#16171c" strokeWidth={4} />
      <path d="M34 44 L46 44 M56 44 L68 44 M40 64 L62 60" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
      <path d="M70 20 L82 10 M78 28 L92 24" stroke="#16171c" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  palmada: (
    <g>
      <path d="M30 86 L24 46 C22 40 30 38 32 44 L36 60 L34 22 C34 16 42 16 42 22 L44 52 L46 16 C46 10 54 10 54 16 L54 52 L58 22 C58 16 66 16 66 22 L64 56 L70 44 C72 38 80 40 78 46 L70 72 C66 84 58 90 46 90Z" fill="#f0b694" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  corona: (
    <g>
      <path d="M14 76 L20 30 L36 52 L50 22 L64 52 L80 30 L86 76Z" fill="#ffd23a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={64} r={6} fill="#e0453a" />
    </g>
  ),
  fruta2: (
    <g>
      <circle cx={36} cy={60} r={18} fill="#e0453a" stroke="#16171c" strokeWidth={4} />
      <circle cx={62} cy={56} r={18} fill="#ff9a2e" stroke="#16171c" strokeWidth={4} />
      <path d="M40 40 C44 30 52 28 58 30" fill="none" stroke="#3f9a5a" strokeWidth={4} />
    </g>
  ),
  grupoLemur: (
    <g>
      {[22, 50, 78].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={56 - (i === 1 ? 8 : 0)} rx={13} ry={12} fill="#f4f2ee" stroke="#16171c" strokeWidth={3} />
          <circle cx={x - 5} cy={54 - (i === 1 ? 8 : 0)} r={3} fill="#f29a1e" stroke="#26242a" strokeWidth={2} />
          <circle cx={x + 5} cy={54 - (i === 1 ? 8 : 0)} r={3} fill="#f29a1e" stroke="#26242a" strokeWidth={2} />
          <ellipse cx={x} cy={80} rx={11} ry={10} fill="#9c9a9e" stroke="#16171c" strokeWidth={3} />
        </g>
      ))}
    </g>
  ),
  peligro: (
    <g>
      <path d="M50 10 L92 86 L8 86Z" fill="#ffd23a" stroke="#16171c" strokeWidth={5} strokeLinejoin="round" />
      <path d="M50 36 L50 62" stroke="#16171c" strokeWidth={9} strokeLinecap="round" />
      <circle cx={50} cy={74} r={5} fill="#16171c" />
    </g>
  ),
});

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

const IZQ: Ic[] = [
  [ev.madagascar1 - 0.05, 'madagascar', 'de Madagascar'],
  [ev.ojos - 0.05, 'ojoNaranja', 'ojos naranjas'],
  [ev.lemur1 - 0.05, 'lemur', 'lémur', 'ok', ev.lemur1 + 0.3],
  [ev.platano - 0.05, 'platano', 'un plátano', 'ok', ev.listo],
  [ev.brazos1 - 0.05, 'yoga', 'brazos abiertos'],
  [ev.noche - 0.05, 'luna', 'de noche se enfría'],
  [ev.panza - 0.05, 'sol', 'panza al sol'],
  [ev.luz - 0.05, 'bombilla', 'luz de lámpara', 'no', ev.verdad],
  [ev.frotandose - 0.05, 'colaAnillos', 'se frota la cola'],
  [ev.glandulas - 0.05, 'munecas', 'glándulas en las muñecas'],
  [ev.otro - 0.05, 'colaAnillos', 'la agita hacia el otro'],
  [ev.discusiones - 0.05, 'peleaOlor', 'así discuten', 'ok', ev.discusiones + 0.3],
  [ev.mama - 0.05, 'mama', 'tu mamá le grita'],
  [ev.pega - 0.05, 'palmada', '¡a ti te pega!'],
  [ev.hembras - 0.05, 'corona', 'mandan las hembras'],
  [ev.lugar - 0.05, 'sol', 'el mejor lugar'],
  [ev.solo1 - 0.05, 'triste', 'no quiere estar solo'],
  [ev.estresa - 0.05, 'estres', 'solo se estresa'],
  [ev.dejarlo - 0.05, 'madagascar', 'en Madagascar', 'ok', ev.madagascar2 + 0.3],
];
const DER: Ic[] = [
  [ev.gris - 0.05, 'lemur', 'animal gris'],
  [ev.anillos - 0.05, 'colaAnillos', 'cola con anillos'],
  [ev.felicidades + 0.3, '', ''],
  [ev.cuarto - 0.05, 'casa', 'un cuarto', 'ok', ev.listo],
  [ev.ventana - 0.05, 'ventana', 'mira la ventana'],
  [ev.sienta - 0.05, 'sol', 'se sienta al sol'],
  [ev.verdad - 0.05, 'sol', 'luz de verdad', 'ok', ev.sol2],
  [ev.perro - 0.05, 'perro', 'contra tu perro'],
  [ev.perfuma - 0.05, 'colaAnillos', 'se perfuma la cola'],
  [ev.pelea - 0.05, 'peleaOlor', 'pelea de olores'],
  [ev.ignora - 0.05, 'ignora', 'la ignora'],
  [ev.comen - 0.05, 'fruta2', 'comen primero'],
  [ev.orden - 0.05, 'corona', 'ponen orden', 'ok', ev.gobierno],
  [ev.grupos - 0.05, 'grupoLemur', 'grupos de 15 o 20'],
  [ev.peligro - 0.05, 'peligro', 'en peligro de extinción'],
  [ev.familia - 0.05, 'grupoLemur', 'con su familia', 'ok', ev.familia + 0.3],
];

const ROJAS = new Set(['madagascar', 'animal', 'gris', 'ojos', 'naranjas', 'cola', 'larguísima', 'anillos', 'blancos', 'negros', 'felicidades', 'lémur', 'cuarto', 'plátano', 'listo', 'mañana', 'sentado', 'brazos', 'abiertos', 'ventana', 'yoga', 'noche', 'enfría', 'sol', 'panza', 'aire', 'calentarse', 'luz', 'verdad', 'frotándose', 'agitándola', 'perro', 'glándulas', 'olor', 'muñecas', 'perfuma', 'agita', 'pelea', 'olores', 'discusiones', 'mamá', 'grita', 'ignora', 'pega', 'grupo', 'mandan', 'hembras', 'comen', 'primero', 'mejor', 'lugar', 'orden', 'gobierno', 'solo', 'grupos', '15', '20', 'estresa', 'peligro', 'extinción', 'entiendes', 'familia']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const LemurVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enMad = tr === 'noche' || tr === 'olor' || tr === 'gobierno' || tr === 'grupo' || tr === 'final';
  const noche = tr === 'noche' ? 1 - r(t, ev.manana2 - 0.4, 1.0) : 0;
  const fondo = enMad ? `linear-gradient(${mezcla('#7cc0ea', '#141a3a', noche)}, ${mezcla('#f6d8a8', '#2c3866', noche)} 70%)` : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  const golpe = t > ev.pega - 0.1 && t < ev.pega + 0.35 ? Math.sin((t - ev.pega) * 60) * 18 * (1 - (t - ev.pega + 0.1) / 0.45) : 0;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{transform: `translate(${golpe}px, ${golpe * 0.6}px)`}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 140, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="15 – 20" color="#ffffff" o={ventana(t, ev.quince - 0.1, ev.solo2 - 0.3, 0.2)} y={430} size={150} fuente={FUENTE} />
      <Titulo texto="EN PELIGRO" color="#e0302a" o={ventana(t, ev.peligro - 0.1, ev.ahora - 0.2, 0.2)} y={430} size={120} fuente={FUENTE} />
      <Confeti t={t} t0={ev.familia - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.familia + 0.35} texto="EN MADAGASCAR" sub="con su familia" color="#3f9a5a" top={420} />
      <NombreFlecha t={t} t0={ev.lemur1 - 0.05} texto="LÉMUR" x={540} y={1150} desde={[720, 1080]} punta={[620, 900]} hasta={ev.pones - 0.5} />
      <Audio src={staticFile('lemur/voz.wav')} />
      <Audio src={staticFile('lemur/musica.wav')} />
    </AbsoluteFill>
  );
};
