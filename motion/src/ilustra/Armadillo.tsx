import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/armadillo.json';
import {Camara, G, P, Pose, Titulo, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, texArena, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {Coati} from './Coati';
import {FUENTE} from '../serie/tema';
import {SiluetaCtx} from './kit';
import {Aliento, Calor, Cota, Impacto, LineasVel, Polvo, Tinte} from './efectos';
import {Adivina, COLA_EXTRA, COLOR_SILUETA, FILTRO_ILUSTRADO, Ficha, Manta, Papel, ProximoTexto, Rotulo, crearSubtituloChico} from './serieExtras';

export type Cierre = 'proximo' | 'ficha' | null;

export const DURACION_ARMADILLO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  brasil: T('brasil'),
  animalito: T('animalito'),
  armadura: T('armadura'),
  orejitas: T('orejitas'),
  cola: T('cola', 1),
  dinosaurio: T('dinosaurio'),
  felicidades: T('felicidades'),
  armadillo1: T('armadillo', 1),
  pones: T('pones'),
  caja: T('caja'),
  fruta: T('fruta'),
  listo: T('listo'),
  pero1: T('pero', 1),
  nada: T('nada'),
  es1: T('hormigas') - 1.1,
  hormigas: T('hormigas'),
  termitas: T('termitas'),
  olfato1: T('olfato', 1),
  lengua: T('lengua'),
  pegajosa: T('pegajosa'),
  comida: T('comida'),
  pero2: T('pero', 2),
  tocas: T('tocas'),
  cierra: T('cierra'),
  pelota1: T('pelota', 1),
  es2: T('tres') - 1.2,
  bandas: T('bandas'),
  bolita1: T('bolita', 1),
  cabeza: T('cabeza'),
  patas: T('patas'),
  cola2: T('cola', 2),
  hueco: T('hueco'),
  ningun: T('ningún'),
  morder: T('morder'),
  escudo: T('escudo'),
  pero3: T('pero', 3),
  tropieza: T('tropieza'),
  todo: T('todo', 1),
  es3: T('ve') - 0.25,
  mal: T('mal'),
  olfato2: T('olfato', 2),
  nariz: T('nariz'),
  suelo: T('suelo'),
  pero4: T('pero', 4),
  invierno: T('invierno'),
  quieto: T('quieto'),
  es4: T('cuerpo') - 0.3,
  frio2: T('frío', 2),
  grasa: T('grasa'),
  enferma: T('enferma'),
  calor: T('calor'),
  clima: T('clima'),
  ahora: T('ahora'),
  bolita2: T('bolita', 2),
  pelota2: T('pelota', 2),
  miedo: T('miedo'),
};

// ---------- armadillo de tres bandas (mira a +X, largo ~0.3 m, patas en y=0) ----------
const CAPARAZON = '#c2a274';
const BANDA = '#8a6e4c';
const PANZA = '#e8d2b8';
const HOCICO = '#c8a890';
export const Armadillo: React.FC<{
  t: number;
  bola?: number;
  camina?: number;
  olfatea?: number;
  lengua?: number;
  tiembla?: number;
  asoma?: number;
  rueda?: number;
}> = ({t, bola = 0, camina = 0, olfatea = 0, lengua = 0, tiembla = 0, asoma = 0, rueda = 0}) => {
  const b = cl(bola);
  const tr = tiembla * Math.sin(t * 55) * 0.006;
  const paso = (f: number) => Math.sin(t * 14 + f) * 0.6 * camina;
  const hoc = olfatea * Math.sin(t * 10) * 0.18;
  const cab = b * (1 - asoma * 0.35);
  return (
    <group position={[tr, b * 0.0, 0]} rotation={[0, 0, rueda]}>
      {/* patas */}
      {[
        [0.07, 0],
        [-0.07, 1.5],
      ].map(([x, f]) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.045, s * 0.045]} rotation={[0, 0, paso(f + (s > 0 ? Math.PI : 0))]} scale={[1, Math.max(0.01, 1 - b), 1]}>
            <P geo={capsula(0.016, 0.03, 8)} color={PANZA} position={[0, -0.022, 0]} />
            <P geo={esf(0.014, 8)} color="#5a4a3a" position={[0.01, -0.044, 0]} scale={[1.3, 0.5, 1]} linea={0} silueta={0.5} />
          </group>
        )),
      )}
      {/* caparazón: de domo alargado a bola */}
      <group position={[0, lerp(0.085, 0.09, b), 0]}>
        <P geo={esf(0.09, 26)} color={PANZA} position={[0, -0.02, 0]} scale={[lerp(1.3, 0.9, b), lerp(0.55, 0.9, b), lerp(0.85, 0.9, b)]} />
        <P geo={esf(0.1, 28)} color={CAPARAZON} scale={[lerp(1.4, 1, b), lerp(0.85, 1, b), lerp(0.95, 1, b)]} />
        {[-0.035, 0, 0.035].map((x, i) => (
          <P key={i} geo={toro(0.098, 0.007)} color={BANDA} position={[x * lerp(1, 0.6, b), 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[lerp(0.92, 1.0, b) * (1 - Math.abs(x) * 2.5 * b), lerp(0.85, 1, b) * (1 - Math.abs(x) * 2.5 * b), 1]} linea={0} silueta={0.6} />
        ))}
        {/* placas */}
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * Math.PI;
          const x = ((i % 4) - 1.5) * 0.04;
          return <P key={`p${i}`} geo={esf(0.008, 6)} color="#d8bc8a" position={[x * lerp(1.3, 0.8, b), Math.sin(a) * 0.085, Math.cos(a) * 0.085]} scale={[1, 1, 0.5]} linea={0} silueta={0} sombra={false} />;
        })}
      </group>
      {/* cola de dinosaurio */}
      <group position={[lerp(-0.13, -0.06, b), lerp(0.06, 0.03, b), 0]} rotation={[0, 0, lerp(0.35, 2.4, b)]}>
        <P geo={G2cono} color={BANDA} position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
        {[0, 1, 2].map((i) => (
          <P key={i} geo={toro(0.018 - i * 0.004, 0.004)} color="#6a5238" position={[-0.015 - i * 0.022, 0, 0]} rotation={[0, Math.PI / 2, 0]} linea={0} silueta={0} />
        ))}
      </group>
      {/* cabeza con escudo */}
      <group position={[lerp(0.13, 0.075, cab), lerp(0.075, 0.07, cab), 0]} rotation={[0, 0, -hoc - olfatea * 0.35 - cab * 1.25]}>
        <P geo={esf(0.035, 16)} color={CAPARAZON} position={[0, 0.012, 0]} scale={[1.25, 0.55, 0.95]} />
        <P geo={esf(0.03, 16)} color={HOCICO} scale={[1.1, 0.85, 0.85]} />
        <P geo={capsula(0.014, 0.05, 10)} color={HOCICO} position={[0.05, -0.006, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]} />
        <P geo={esf(0.01, 8)} color="#3a2a24" position={[0.08, -0.012, 0]} linea={0} silueta={0.5} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.007, 8)} color="#16171c" position={[0.022, 0.008, s * 0.024]} linea={0} silueta={0} />
            <P geo={esf(0.016, 10)} color="#d8b8a0" position={[-0.02, 0.028, s * 0.026]} scale={[0.5, 1.1, 0.8]} rotation={[s * 0.4, 0, 0]} />
          </group>
        ))}
        {lengua > 0.02 && <P geo={capsula(0.004, 0.13 * lengua, 6)} color="#e87a8a" position={[0.08 + 0.065 * lengua, -0.03 - 0.03 * lengua, 0]} rotation={[0, 0, Math.PI / 2 + 0.6]} linea={0} silueta={0.6} />}
      </group>
    </group>
  );
};
const G2cono = new THREE.ConeGeometry(0.024, 0.09, 12);

// ---------- utilería ----------
const Transportadora: React.FC = () => (
  <group>
    <P geo={cajaR(0.56, 0.04, 0.4, 0.02)} color="#e8e2d6" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.56, 0.34, 0.04, 0.02)} color="#e8e2d6" position={[0, 0.17, -0.18]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.04, 0.34, 0.4, 0.02)} color="#e8e2d6" position={[s * 0.26, 0.17, 0]} />
    ))}
    <P geo={cajaR(0.58, 0.05, 0.42, 0.03)} color="#2a9a4a" position={[0, 0.34, 0]} />
    <P geo={toro(0.06, 0.013)} color="#2a9a4a" position={[0, 0.39, 0]} scale={[1.4, 1, 1]} />
    {Array.from({length: 4}, (_, i) => (
      <P key={i} geo={cil(0.005, 0.005, 0.3, 6)} color="#c8ccd4" position={[-0.18 + i * 0.12, 0.18, 0.205]} linea={0} silueta={0.6} />
    ))}
  </group>
);
const CAJA: [number, number, number] = [0.5, 0, -0.3];
const CajaCarton: React.FC<{fruta?: number; lampara?: number}> = ({fruta = 0, lampara = 0}) => (
  <group position={CAJA}>
    <P geo={cajaR(0.76, 0.03, 0.56, 0.01)} color="#b8854a" position={[0, 0.015, 0]} />
    {[-1, 1].map((s) => (
      <P key={`a${s}`} geo={cajaR(0.76, 0.28, 0.03, 0.01)} color="#c8955a" position={[0, 0.14, s * 0.265]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={`b${s}`} geo={cajaR(0.03, 0.28, 0.56, 0.01)} color="#c09050" position={[s * 0.365, 0.14, 0]} />
    ))}
    {Array.from({length: 30}, (_, i) => (
      <P key={`p${i}`} geo={capsula(0.004, 0.08, 4)} color={i % 2 ? '#e8c86a' : '#d8b458'} position={[(rnd(i) - 0.5) * 0.65, 0.04, (rnd(i + 3) - 0.5) * 0.45]} rotation={[Math.PI / 2, rnd(i + 5) * 3, 0]} linea={0} silueta={0.4} />
    ))}
    {fruta > 0.01 && (
      <group position={[0.17, 0.03, 0.08]} scale={fruta * 1.7}>
        <P geo={cil(0.09, 0.07, 0.04, 20)} color="#4a8ad8" position={[0, 0.02, 0]} />
        <P geo={esf(0.03, 12)} color="#e0453a" position={[-0.03, 0.06, 0]} scale={[1, 0.6, 1]} />
        <P geo={capsula(0.016, 0.07, 8)} color="#f6d32a" position={[0.03, 0.055, 0.01]} rotation={[0, 0.4, Math.PI / 2 + 0.3]} />
        <P geo={esf(0.022, 10)} color="#f29a3a" position={[0.0, 0.055, -0.04]} scale={[1, 0.6, 1]} />
      </group>
    )}
    {lampara > 0.01 && (
      <group position={[-0.45, 0, -0.25]}>
        <P geo={cil(0.012, 0.012, 0.75, 8)} color="#5a5e68" position={[0, 0.375, 0]} />
        <P geo={cil(0.1, 0.12, 0.03, 20)} color="#5a5e68" position={[0, 0.015, 0]} />
        <P geo={capsula(0.01, 0.35, 6)} color="#5a5e68" position={[0.17, 0.75, 0]} rotation={[0, 0, Math.PI / 2 - 0.25]} />
        <group position={[0.36, 0.66, 0]}>
          <P geo={cil(0.06, 0.11, 0.1, 20)} color="#c84a3a" />
          <P geo={esf(0.05, 12)} color="#ffb070" position={[0, -0.04, 0]} linea={0} />
        </group>
      </group>
    )}
  </group>
);
const EN_CAJA: [number, number, number] = [CAJA[0] - 0.08, 0.03, CAJA[2] - 0.02];

// ---------- tío de Brasil ----------
const TioBrasil: React.FC<{t: number; anda: number; brazos: number; saluda: number; toca?: number; patea?: number; frena?: number}> = ({t, anda, brazos, saluda, toca = 0, patea = 0, frena = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const AMA = '#f6d32a';
  const VER = '#2a9a4a';
  const resp = Math.sin(t * 2.2) * 0.008;
  const pierna = (s: number) => (s > 0 ? -patea * 0.9 + frena * 0.4 : 0);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso + pierna(s), 0, 0]}>
          <P geo={capsula(0.11, 0.26)} color="#2a5aa8" position={[0, -0.18, 0]} />
          <P geo={capsula(0.07, 0.36)} color={PIEL} position={[0, -0.58, 0]} />
          <P geo={capsula(0.075, 0.1)} color="#ffffff" position={[0, -0.78, 0]} />
          <P geo={cajaR(0.18, 0.1, 0.32, 0.04)} color="#16171c" position={[0, -0.9, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={AMA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.17, 0.035)} color={VER} position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={capsula(0.025, 0.48, 6)} color={VER} position={[s * 0.3, 1.38, 0]} scale={[1, 1, 0.8]} linea={0} />
        ))}
        <P geo={esf(0.05, 12)} color={VER} position={[-0.13, 1.52, 0.255]} scale={[1, 1, 0.3]} />
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * Math.max(brazos, s > 0 ? toca : 0) - (s > 0 ? toca * 0.2 : 0);
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos) - frena * 0.9;
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.16)} color={AMA} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIEL} position={[0, -0.45, 0]} />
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
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + frena * 0.3, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + frena * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* gorra verde */}
          <P geo={G2gorra} color={VER} position={[0, 0.14, 0]} />
          <P geo={cajaR(0.34, 0.025, 0.22, 0.01)} color={VER} position={[0, 0.16, 0.3]} rotation={[0.15, 0, 0]} />
        </group>
      </group>
    </group>
  );
};
const G2gorra = new THREE.SphereGeometry(0.305, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);

// ---------- cerrado de Brasil ----------
const CX = 40;
const TERMITERO: [number, number, number] = [CX + 0.6, 0, -0.9];
const Termitero: React.FC = () => (
  <group>
    <P geo={G('termitero', () => new THREE.ConeGeometry(0.4, 1.2, 14))} color="#b8734a" position={[0, 0.6, 0]} />
    {[0, 1, 2, 3].map((i) => (
      <P key={i} geo={esf(0.14 + rnd(i) * 0.05, 12)} color="#a8683e" position={[Math.cos(i * 1.7) * 0.25, 0.2 + i * 0.18, Math.sin(i * 1.7) * 0.25]} />
    ))}
  </group>
);
const ArbolSeco: React.FC<{i: number}> = ({i}) => (
  <group rotation={[0, i, 0]}>
    <P geo={cil(0.05, 0.08, 1.4, 10)} color="#6a4a34" position={[0, 0.7, 0]} rotation={[0, 0, 0.15]} />
    <P geo={capsula(0.035, 0.5, 6)} color="#6a4a34" position={[0.18, 1.3, 0]} rotation={[0, 0, -0.9]} />
    <P geo={esf(0.6, 16)} color={i % 2 ? '#7a9a4a' : '#8aa858'} position={[0.1, 1.6, 0]} scale={[1.2, 0.4, 1]} />
  </group>
);
const Cerrado: React.FC<{t: number; hormigas?: number}> = ({t, hormigas = 0}) => (
  <group>
    <mesh position={[CX, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshToonMaterial color="#e09a6a" map={texArena()} />
    </mesh>
    <group position={TERMITERO}>
      <Termitero />
    </group>
    {Array.from({length: 28}, (_, i) => (
      <group key={i} position={[CX + (rnd(i) - 0.5) * 12, 0, (rnd(i + 5) - 0.75) * 10]}>
        {[0, 1, 2, 3].map((k) => (
          <P key={k} geo={G('matorral', () => new THREE.ConeGeometry(0.02, 0.3, 4))} color={k % 2 ? '#c8b85a' : '#9ab04a'} position={[Math.cos(k * 1.6) * 0.04, 0.15, Math.sin(k * 1.6) * 0.04]} rotation={[Math.cos(k) * 0.3, 0, Math.sin(k) * 0.3]} linea={0} silueta={0.5} />
        ))}
      </group>
    ))}
    {[
      [-3, -5],
      [3.5, -6],
      [-6, -3],
      [6, -4],
    ].map(([x, z], i) => (
      <group key={i} position={[CX + x, 0, z]}>
        <ArbolSeco i={i} />
      </group>
    ))}
    {hormigas > 0 &&
      Array.from({length: 26}, (_, i) => {
        const u = ((t * 0.12 + i / 26) % 1);
        return <P key={`h${i}`} geo={esf(0.008, 6)} color="#1a1410" position={[TERMITERO[0] - 0.3 - u * 0.9, 0.006, TERMITERO[2] + 0.2 + u * 0.55 + Math.sin(u * 12) * 0.03]} scale={[1.6, 1, 1]} linea={0} silueta={0} />;
      })}
  </group>
);
/** Pelota de fútbol (para el final). */
const Hormigas: React.FC<{t: number; on: boolean}> = ({t, on}) =>
  on ? (
    <>
      {Array.from({length: 26}, (_, i) => {
        const u = (t * 0.12 + i / 26) % 1;
        return <P key={i} geo={esf(0.008, 6)} color="#1a1410" position={[TERMITERO[0] - 0.3 - u * 0.9, 0.006, TERMITERO[2] + 0.2 + u * 0.55 + Math.sin(u * 12) * 0.03]} scale={[1.6, 1, 1]} linea={0} silueta={0} />;
      })}
    </>
  ) : null;
const Pelota: React.FC = () => (
  <group>
    <P geo={esf(0.11, 20)} color="#ffffff" />
    {Array.from({length: 6}, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return <P key={i} geo={esf(0.03, 6)} color="#16171c" position={[Math.cos(a) * 0.09, Math.sin(a) * 0.09 * 0.6, Math.sin(a) * 0.05 + 0.05]} scale={[1, 1, 0.4]} linea={0} silueta={0} />;
    })}
  </group>
);

// ---------- cámaras ----------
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
const ESC = 1.6;
const haciaCam = (az: number) => -Math.PI / 2 + az;

type Tramo = 'proximo' | 'tio' | 'caja' | 'nocome' | 'comida' | 'toca' | 'escudo' | 'tropieza' | 'olfato' | 'invierno' | 'calor' | 'final';
const tramo = (t: number, cierre: Cierre = null): Tramo => {
  if (cierre === 'proximo' && t >= DURACION_ARMADILLO) return 'proximo';
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'caja';
  if (t < ev.es1) return 'nocome';
  if (t < ev.pero2 - 0.15) return 'comida';
  if (t < ev.es2) return 'toca';
  if (t < ev.pero3 - 0.15) return 'escudo';
  if (t < ev.es3) return 'tropieza';
  if (t < ev.pero4 - 0.15) return 'olfato';
  if (t < ev.es4) return 'invierno';
  if (t < ev.ahora - 0.2) return 'calor';
  return 'final';
};
const enCerrado = (tr: Tramo) => tr === 'comida' || tr === 'escudo' || tr === 'final';

const Escena: React.FC<{t: number; cierre?: Cierre; ilustrado?: boolean}> = ({t, cierre = null, ilustrado}) => {
  const tr = tramo(t, cierre);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[-0.4, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  let ventanaSala: 'dia' | 'nieve' = 'dia';

  if (tr === 'proximo') {
    // de noche: el tío vuelve con otro recipiente tapado que se mueve
    const u = t - DURACION_ARMADILLO;
    const camina = r(u, 0.25, 1.6);
    const x = lerp(-2.6, -0.7, camina);
    const giro = lerp(Math.PI / 2, 0.25, r(u, 1.8, 0.5));
    const tiembla = ventana(u, 1.9, 9, 0.1) * (Math.sin(u * 5) > 0 ? 1 : 0.2);
    luz = <LucesSuaves area={4} centro={[-0.6, 0.8, 0]} dir={[0.4, 1, 0.8]} sol={0.75} cielo={1.0} tono="#9fb4ff" />;
    cosas = (
      <>
        <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
          <SiluetaCtx.Provider value={COLOR_SILUETA}>
            <TioBrasil t={u} anda={camina < 1 ? 1 : 0} brazos={1} saluda={0} />
          </SiluetaCtx.Provider>
          <group position={[0, 1.0 + (camina < 1 ? Math.abs(Math.sin(u * 9)) * 0.015 : 0), 0.62]}>
            <Transportadora />
            <Manta t={u} w={0.58} h={0.39} d={0.42} tiembla={tiembla} ojos={r(u, 2.2, 0.3)} />
          </group>
        </group>
      </>
    );
    cam = poseCamara(u, [[0, [-0.7, 1.5, 5.2], [-1.1, 1.15, 0], 42], [2.0, [-0.55, 1.5, 4.3], [-0.7, 1.25, 0.3], 38]], 0.9);
  } else if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    cosas = (
      <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
        <TioBrasil t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[0, 1.0 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
          <group position={[0, 0.04, 0]} rotation={[0, haciaCam(0.35), 0]} scale={ESC * 0.85}>
            <SiluetaCtx.Provider value={cierre && t < ev.armadillo1 - 0.05 ? COLOR_SILUETA : null}>
              <Armadillo t={t} olfatea={0.3} />
            </SiluetaCtx.Provider>
          </group>
          <Transportadora />
        </group>
      </group>
    );
    const caja: V3 = [-0.55, 1.12, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.7, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.animalito - 0.5, caja, 2.4, 0.25, 0.1, 34),
        orbP(ev.orejitas - 0.4, mas(caja, [0, 0.0, 0.05]), 1.7, 0.45, 0.12, 30),
        orbP(ev.cola - 0.3, mas(caja, [0, 0.0, 0.05]), 1.8, -0.35, 0.12, 30),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      ],
      0.7,
    );
  } else if (!enCerrado(tr)) {
    // en la sala, en la caja o caminando
    let arm: React.ReactNode = null;
    let extra: React.ReactNode = null;
    let fruta = 0;
    let lampara = 0;
    if (tr === 'caja' || tr === 'nocome') {
      fruta = tr === 'caja' ? r(t, ev.fruta - 0.3, 0.3) : 1;
      const da = tr === 'nocome' ? r(t, ev.pero1, 0.5) : 0;
      arm = (
        <group position={EN_CAJA} rotation={[0, haciaCam(0.3) - da * 1.6, 0]} scale={ESC}>
          <Armadillo t={t} olfatea={tr === 'caja' ? 0.4 : 0} />
        </group>
      );
      cam = tr === 'caja' ? poseCamara(t, [orbP(ev.pones - 0.3, mas(CAJA, [0, 0.15, 0]), 3.0, 0.25, 0.4, 38), orbP(ev.fruta - 0.4, mas(CAJA, [0.05, 0.1, 0]), 2.4, 0.3, 0.62, 36)], 0.7) : orb(mas(CAJA, [0.05, 0.1, 0]), 2.4, 0.35, 0.62, 36);
    } else if (tr === 'toca') {
      const bola = r(t, ev.cierra - 0.15, 0.4);
      arm = (
        <group position={EN_CAJA} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
          <Armadillo t={t} bola={bola} />
        </group>
      );
      extra = (
        <group position={[CAJA[0] - 0.05, 0, CAJA[2] + 0.75]} rotation={[0, Math.PI, 0]}>
          <TioBrasil t={t} anda={0} brazos={0} saluda={0} toca={ventana(t, ev.tocas - 0.4, ev.cierra + 0.3, 0.25)} />
        </group>
      );
      cam = orb(mas(CAJA, [0, 0.75, 0.35]), 4.6, 0.85, 0.22, 40);
    } else if (tr === 'tropieza') {
      const u = r(t, ev.pero3 - 0.1, ev.tropieza + 0.15 - ev.pero3);
      const choque = t > ev.tropieza + 0.1;
      const rebote = r(t, ev.tropieza + 0.1, 0.3);
      const p: V3 = [0.2, 0, lerp(0.2, -1.78, u) + rebote * 0.12];
      arm = (
        <group position={p} rotation={[0, Math.PI / 2, choque ? -0.25 * (1 - rebote) : 0]} scale={ESC}>
          <Armadillo t={t} camina={choque ? 0 : 1} />
        </group>
      );
      extra = choque && [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[0.1 + i * 0.1, 0.35 + (i % 2) * 0.06, -1.8]} escala={[0.12, 0.12]} o={1 - r(t, ev.todo + 0.3, 0.4)} rot={t * 5 + i} />);
      cam = orb([0.2, 0.2, -1.1], 2.6, 0.75, 0.3, 38);
    } else if (tr === 'olfato') {
      const a = (t - ev.es3) * 0.45;
      const p: V3 = [-0.7 + Math.cos(a) * 0.6, 0, 0.4 + Math.sin(a) * 0.4];
      arm = (
        <group position={p} rotation={[0, -a - Math.PI / 2 + Math.PI, 0]} scale={ESC}>
          <Armadillo t={t} camina={0.6} olfatea={1} />
        </group>
      );
      extra = [0, 1, 2].map((i) => {
        const ph = (t * 1.5 + i / 3) % 1;
        return (
          <sprite key={i} position={[p[0] + Math.cos(a) * 0.15, 0.03 + ph * 0.1, p[2] + Math.sin(a) * 0.15]} scale={[0.05 + ph * 0.06, 0.05 + ph * 0.06, 1]}>
            <spriteMaterial color="#d8c8b0" transparent opacity={(1 - ph) * 0.8} depthWrite={false} />
          </sprite>
        );
      });
      cam = orb([-0.7, 0.15, 0.4], 2.6, 0.3, 0.45, 38);
    } else if (tr === 'invierno' || tr === 'calor') {
      ventanaSala = tr === 'invierno' || t < ev.calor - 0.3 ? 'nieve' : 'dia';
      lampara = tr === 'calor' ? r(t, ev.calor - 0.6, 0.4) : 0;
      const calienta = r(t, ev.calor - 0.2, 0.8);
      const frio = (tr === 'invierno' ? r(t, ev.invierno - 0.3, 0.5) : 1) * (1 - calienta);
      if (frio > 0.3) luz = <LucesSuaves area={4} centro={[-0.4, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={0.9} cielo={1.6} tono="#cfe0ff" />;
      arm = (
        <group position={EN_CAJA} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
          <Armadillo t={t} tiembla={frio} bola={frio * 0.35} />
        </group>
      );
      extra = (
        <>
          {frio > 0.05 &&
            Array.from({length: 10}, (_, i) => {
              const y = 0.6 - ((t * 0.25 + rnd(i) * 0.6) % 0.6);
              return <Sprite key={i} tex={texCopo()} pos={[EN_CAJA[0] + (rnd(i + 1) - 0.5) * 0.6, y + 0.05, EN_CAJA[2] + (rnd(i + 2) - 0.5) * 0.4]} escala={[0.05, 0.05]} o={frio} rot={t + i} />;
            })}
          {lampara > 0.5 && <Halo pos={[CAJA[0] - 0.09, 0.45, CAJA[2] - 0.25]} o={0.55 * lampara} escala={0.9} color="#ffa040" />}
        </>
      );
      cam = poseCamara(t, [orbP(ev.pero4 - 0.15, mas(CAJA, [0, 0.1, 0]), 2.4, 0.3, 0.62, 38), orbP(ev.es4, mas(CAJA, [-0.05, 0.25, 0]), 3.0, 0.3, 0.5, 38)], 0.8);
    } else {
      cam = orb(mas(CAJA, [0, 0.15, 0]), 2.4, 0.3, 0.4, 38);
    }
    cosas = (
      <>
        <CajaCarton fruta={fruta} lampara={lampara} />
        {arm}
        {extra}
      </>
    );
  } else {
    // cerrado
    luz =
      tr === 'final' ? (
        <LucesSuaves area={6} centro={[CX, 0.4, -0.5]} dir={[-0.6, 0.6, 0.5]} sol={1.3} cielo={1.8} tono="#ffd8a8" />
      ) : (
        <LucesSuaves area={6} centro={[CX, 0.4, -0.5]} dir={[0.4, 1, 0.5]} sol={1.35} cielo={2.2} tono="#fff0d8" />
      );
    if (tr === 'comida') {
      const AP: V3 = [TERMITERO[0] - 0.95, 0, TERMITERO[2] + 0.75];
      const len = ventana(t, ev.lengua - 0.3, ev.comida + 0.3, 0.15) * (0.6 + 0.4 * Math.abs(Math.sin(t * 9)));
      cosas = (
        <group position={AP} rotation={[0, 0.55, 0]} scale={ESC}>
          <Armadillo t={t} olfatea={t > ev.olfato1 - 0.3 && t < ev.lengua - 0.3 ? 1 : 0.2} lengua={len} />
        </group>
      );
      cam = poseCamara(t, [orbP(ev.es1, [TERMITERO[0] - 0.5, 0.45, TERMITERO[2] + 0.4], 3.6, 0.35, 0.18, 40), orbP(ev.olfato1 - 0.4, mas(AP, [0.0, 0.1, 0.0]), 2.3, 0.85, 0.2, 34), orbP(ev.comida - 0.5, [TERMITERO[0] - 0.5, 0.45, TERMITERO[2] + 0.4], 3.4, 0.4, 0.18, 40)], 0.7);
    } else if (tr === 'escudo') {
      const AP: V3 = [CX, 0, 0.3];
      const cab = r(t, ev.cabeza - 0.3, 0.4);
      const pat = r(t, ev.patas - 0.3, 0.4);
      const col = r(t, ev.cola2 - 0.3, 0.4);
      const bola = 0.25 * cab + 0.45 * pat + 0.3 * col;
      const coati = r(t, ev.ningun - 0.8, 0.8);
      const muerde = ventana(t, ev.morder - 0.3, ev.escudo + 0.2, 0.1);
      cosas = (
        <>
          <group position={AP} rotation={[0, haciaCam(0.6), 0]} scale={ESC}>
            <Armadillo t={t} bola={bola} />
          </group>
          {coati > 0 && (
            <group position={[AP[0] - 0.45 - (1 - coati) * 1.2, 0, AP[2] - 0.05]} rotation={[0, 0, 0]} scale={0.9}>
              <Coati t={t} anda={coati < 1 ? 1 : 0} olfatea={muerde > 0 ? 0 : 1} muerde={muerde} />
            </group>
          )}
          {muerde > 0.3 && [0, 1].map((i) => <Sprite key={i} tex={texEstrella()} pos={[AP[0] - 0.1 + i * 0.1, 0.3, AP[2] + 0.05]} escala={[0.1, 0.1]} o={muerde} rot={t * 6 + i} />)}
        </>
      );
      cam = poseCamara(t, [orbP(ev.es2, mas(AP, [0, 0.12, 0]), 1.6, 0.6, 0.25, 36), orbP(ev.hueco - 0.3, mas(AP, [0, 0.12, 0]), 1.2, 0.9, 0.2, 32), orbP(ev.ningun - 0.6, mas(AP, [-0.3, 0.15, 0]), 2.2, 0.45, 0.2, 36)], 0.7);
    } else {
      // final: el tío casi lo patea pensando que es una pelota
      const AP: V3 = [CX + 0.3, 0, 0.4];
      const llega = r(t, ev.ahora - 0.2, 1.6);
      const carga = ventana(t, ev.bolita2 - 0.1, ev.pelota2 - 0.1, 0.3);
      const frena = r(t, ev.pelota2 - 0.3, 0.3);
      const asoma = ventana(t, ev.miedo - 0.6, 99, 0.3);
      cosas = (
        <>
          <group position={AP} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
            <Armadillo t={t} bola={1} asoma={asoma} tiembla={1} />
          </group>
          <group position={[AP[0] - lerp(1.8, 0.45, llega), 0, AP[2] - 0.15]} rotation={[0, Math.PI / 2, 0]}>
            <TioBrasil t={t} anda={llega < 1 ? 1 : 0} brazos={0} saluda={0} patea={carga * (1 - frena)} frena={frena} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(ev.ahora - 0.2, [AP[0] - 0.5, 0.9, AP[2]], 4.6, 0.3, 0.12, 40), orbP(ev.miedo - 0.8, mas(AP, [0, 0.15, 0]), 1.3, 0.35, 0.15, 32)], 0.7);
    }
  }

  return (
    <ConAcabado ilustrado={ilustrado}>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enCerrado(tr) ? (
        <Cerrado t={t} hormigas={tr === 'comida' ? 1 : 0} />
      ) : (
        <Sala t={t} noche={tr === 'proximo' ? 1 : 0} e={{ventana: tr === 'proximo' ? 'noche' : ventanaSala}} sinCama sinComida />
      )}
      {cosas}
      {ilustrado && <Efectos3D t={t} tr={tr} />}
    </ConAcabado>
  );
};

// ---------- efectos 3D por frase ----------
const LARGO = [150, 640, 860, 640];
const hocico = (base: V3, az: number, d = 0.24, y = 0.09): V3 => [base[0] + Math.sin(az) * d, base[1] + y, base[2] + Math.cos(az) * d];
const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  const dirCam = (az: number): V3 => [Math.sin(az), 0.15, Math.cos(az)];
  if (tr === 'tio')
    return (
      <>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.7, -0.55, r(s, 0, 2.3)) + (i % 2 ? 0.12 : -0.12), 0, 0.05]} n={4} radio={0.12} color="#f0e6d8" />
        ))}
      </>
    );
  if (tr === 'nocome') return <Aliento t={t} desde={ev.nada - 0.1} hasta={ev.nada} pos={hocico(EN_CAJA, 0.3 - 1.6, 0.22)} dir={dirCam(0.3 - 1.6)} escala={1.3} />;
  if (tr === 'comida') {
    const AP: V3 = [TERMITERO[0] - 0.95, 0, TERMITERO[2] + 0.75];
    return (
      <>
        <Polvo t={t} t0={ev.olfato1 - 0.2} pos={[AP[0] + 0.35, 0, AP[2] - 0.2]} n={6} radio={0.18} color="#e8a878" />
        <Polvo t={t} t0={ev.comida - 0.3} pos={[AP[0] + 0.45, 0, AP[2] - 0.3]} n={7} radio={0.2} color="#e8a878" />
      </>
    );
  }
  if (tr === 'tropieza') return <Polvo t={t} t0={ev.tropieza + 0.08} pos={[0.2, 0, -1.75]} n={10} radio={0.3} color="#efe2cc" />;
  if (tr === 'escudo') {
    const AP: V3 = [CX, 0, 0.3];
    return (
      <>
        <Polvo t={t} t0={ev.ningun - 0.1} pos={[AP[0] - 0.5, 0, AP[2]]} n={6} radio={0.2} color="#e8a878" />
        <Polvo t={t} t0={ev.morder} pos={[AP[0] - 0.15, 0, AP[2]]} n={8} radio={0.25} color="#e8a878" />
      </>
    );
  }
  if (tr === 'invierno' || tr === 'calor') {
    const calienta = r(t, ev.calor - 0.2, 0.8);
    return (
      <>
        <Calor t={t} o={calienta} pos={[EN_CAJA[0], 0.22, EN_CAJA[2]]} />
      </>
    );
  }
  if (tr === 'final') {
    const AP: V3 = [CX + 0.3, 0, 0.4];
    return (
      <>
        <Polvo t={t} t0={ev.pelota2 - 0.2} pos={[AP[0] - 0.5, 0, AP[2] - 0.15]} n={10} radio={0.35} color="#f0c49a" />
      </>
    );
  }
  return null;
};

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

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  armadillo: (
    <g>
      <path d="M14 66 C14 34 70 26 80 60 Z" fill="#c2a274" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M34 36 L36 64 M50 32 L50 64 M64 38 L62 62" stroke="#8a6e4c" strokeWidth={4} />
      <path d="M78 58 L94 62 L80 68Z" fill="#c8a890" stroke="#16171c" strokeWidth={3} />
      <path d="M14 64 L2 74" stroke="#8a6e4c" strokeWidth={6} strokeLinecap="round" />
      <path d="M24 66 L24 76 M64 64 L64 76" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  bolaArm: (
    <g>
      <circle cx={50} cy={52} r={32} fill="#c2a274" stroke="#16171c" strokeWidth={4} />
      <path d="M30 26 C40 50 40 60 30 80 M50 20 L50 84 M70 26 C60 50 60 60 70 80" fill="none" stroke="#8a6e4c" strokeWidth={4} />
    </g>
  ),
  hormiga: (
    <g>
      <circle cx={28} cy={54} r={10} fill="#1a1410" />
      <circle cx={50} cy={54} r={8} fill="#1a1410" />
      <ellipse cx={74} cy={54} rx={14} ry={11} fill="#1a1410" />
      <path d="M40 46 L32 30 M50 62 L42 78 M60 46 L66 30 M60 62 L66 80 M24 46 L14 34" stroke="#1a1410" strokeWidth={3} />
    </g>
  ),
  lengua: (
    <g>
      <path d="M10 46 L46 40 L46 60 L10 54Z" fill="#c8a890" stroke="#16171c" strokeWidth={4} />
      <path d="M46 50 C62 50 70 60 88 56" fill="none" stroke="#e87a8a" strokeWidth={7} strokeLinecap="round" />
      <circle cx={88} cy={56} r={5} fill="#1a1410" />
    </g>
  ),
  escudo: (
    <g>
      <path d="M50 10 L84 22 C84 54 72 76 50 90 C28 76 16 54 16 22Z" fill="#5fa0d8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  lampara: (
    <g>
      <path d="M30 20 L70 20 L80 50 L20 50Z" fill="#c84a3a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={58} r={10} fill="#ffb070" stroke="#16171c" strokeWidth={3} />
      <path d="M30 78 L26 88 M50 78 L50 90 M70 78 L74 88" stroke="#ff8a3a" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  pelota: (
    <g>
      <circle cx={50} cy={50} r={36} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <path d="M50 34 L64 44 L58 60 L42 60 L36 44Z" fill="#16171c" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.brasil - 0.05, 'mapa', 'Brasil'],
  [ev.orejitas - 0.05, 'armadillo', 'orejitas'],
  [ev.armadillo1 - 0.05, 'armadillo', 'armadillo', 'ok', ev.armadillo1 + 0.3],
  [ev.caja - 0.05, 'caja', 'una caja', 'ok', ev.listo],
  [ev.nada - 0.05, 'plato', 'no quiere comer'],
  [ev.hormigas - 0.05, 'hormiga', 'hormigas'],
  [ev.olfato1 - 0.05, 'nariz', 'las huele'],
  [ev.cierra - 0.05, 'bolaArm', 'se cierra'],
  [ev.cabeza - 0.05, 'armadillo', 'mete la cabeza'],
  [ev.morder - 0.05, 'mordida', 'nadie lo muerde', 'no', ev.morder + 0.3],
  [ev.tropieza - 0.05, 'golpe', 'tropieza'],
  [ev.olfato2 - 0.05, 'nariz', 'se guía por olfato'],
  [ev.quieto - 0.05, 'copo', 'frío y quieto'],
  [ev.grasa - 0.05, 'grasa', 'casi sin grasa'],
  [ev.calor - 0.05, 'lampara', 'necesita calor', 'ok', ev.clima],
  [ev.pelota2 - 0.05, 'pelota', 'no es una pelota', 'no', ev.pelota2 + 0.3],
];
const DER: Ic[] = [
  [ev.armadura - 0.05, 'escudo', 'armadura'],
  [ev.dinosaurio - 0.05, 'armadillo', 'cola de dinosaurio'],
  [ev.felicidades + 0.3, '', ''],
  [ev.fruta - 0.05, 'fruta', 'fruta', 'ok', ev.listo],
  [ev.termitas - 0.05, 'hormiga', 'termitas'],
  [ev.lengua - 0.05, 'lengua', 'lengua pegajosa'],
  [ev.comida - 0.15, 'hormiga', 'su comida', 'ok', ev.comida + 0.1],
  [ev.bandas - 0.05, 'armadillo', 'tres bandas'],
  [ev.hueco - 0.05, 'bolaArm', 'ni un hueco', 'ok', ev.hueco + 0.3],
  [ev.escudo - 0.15, 'escudo', 'su escudo', 'ok', ev.escudo + 0.1],
  [ev.mal - 0.05, 'ojo', 've muy mal'],
  [ev.suelo - 0.05, 'nariz', 'nariz al suelo'],
  [ev.enferma - 0.05, 'enfermo', 'con frío se enferma', 'no', ev.enferma + 0.3],
  [ev.clima - 0.15, 'sol', 'su clima', 'ok', ev.clima + 0.1],
  [ev.miedo - 0.05, 'armadillo', 'tiene miedo'],
];

const ROJAS = new Set([
  'brasil', 'animalito', 'armadura', 'orejitas', 'cola', 'dura', 'dinosaurio', 'felicidades', 'armadillo', 'caja', 'fruta', 'listo', 'comer', 'nada', 'hormigas', 'termitas', 'olfato', 'lengua', 'larga',
  'pegajosa', 'comida', 'tocas', 'cierra', 'pelota', 'tres', 'bandas', 'bolita', 'completo', 'cabeza', 'patas', 'hueco', 'morder', 'escudo', 'tropieza', 'todo', 'mal', 'nariz', 'suelo', 'invierno', 'frío',
  'quieto', 'grasa', 'enferma', 'calor', 'clima', 'miedo',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

const SubChico = crearSubtituloChico(datos);

const ArmadilloBase: React.FC<{cierre: Cierre; ilustrado?: boolean}> = ({cierre, ilustrado}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t, cierre);
  const fondo = tr === 'proximo' ? 'linear-gradient(#1c2350, #3a4a80 70%)' : tr === 'final' ? 'linear-gradient(#f2a86a, #f8d8a0 70%)' : enCerrado(tr) ? 'linear-gradient(#7ec4ef, #f4e2c0 75%)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  if (ilustrado) {
    const fondoI = enCerrado(tr) ? 'linear-gradient(#c9d6d8, #e8e0cc 75%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
    return (
      <AbsoluteFill style={{background: fondoI}}>
        <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
          <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
            <Escena t={t} ilustrado />
          </ThreeCanvas>
        </AbsoluteFill>
        <Tinte o={0.55 * ventana(t, ev.invierno - 0.3, ev.calor - 0.2, 0.4)} color="rgba(60,110,200,0.9)" />
        <Tinte o={0.45 * ventana(t, ev.calor - 0.1, ev.ahora - 0.3, 0.4)} color="rgba(240,130,40,0.9)" />
        <Papel />
        <LineasVel t={t} t0={ev.ahora - 0.2} t1={ev.ahora + 1.2} y={1000} alto={500} dir={-1} />
        <LineasVel t={t} t0={ev.pero3 - 0.1} t1={ev.tropieza} y={1050} alto={300} dir={1} />
        <Impacto t={t} t0={ev.cierra - 0.05} x={540} y={980} r={150} />
        <Impacto t={t} t0={ev.morder - 0.05} x={430} y={1010} r={120} color="#fff4a0" />
        <Impacto t={t} t0={ev.tropieza + 0.08} x={560} y={930} r={130} />
                <Cota t={t} t0={ev.lengua - 0.6} t1={ev.comida} x1={LARGO[0]} y1={LARGO[1]} x2={LARGO[2]} y2={LARGO[3]} texto="25 cm" />
        <SubChico t={t} />
        <Rotulo t={t} t0={ev.armadillo1 - 0.05} t1={ev.pones - 0.4} chico="un" grande="armadillo" />
        <Rotulo t={t} t0={ev.escudo - 0.3} t1={ev.pero3 - 0.3} chico="su" grande="escudo" />
        <Rotulo t={t} t0={ev.miedo - 0.1} t1={DURACION_ARMADILLO} chico="no es una" grande="pelota" color="#d8402e" />
        <Audio src={staticFile('armadillo/voz.wav')} />
        <Audio src={staticFile('armadillo/musica.wav')} />
        <Audio src={staticFile('armadillo/efectos.wav')} volume={0.55} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} cierre={cierre} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Subtitulo t={t} />
      {/* formato nuevo: sin los círculos de abajo */}
      {!cierre && <Ranura t={t} lista={IZQ} x={250} />}
      {!cierre && <Ranura t={t} lista={DER} x={830} />}
      {cierre && <Adivina t={t} t0={0.6} revela={ev.armadillo1 - 0.05} />}
      <NombreFlecha t={t} t0={ev.armadillo1 - 0.05} texto="ARMADILLO" x={540} y={1150} desde={[700, 1080]} punta={[600, 930]} hasta={ev.pones - 0.5} />
      {tr !== 'proximo' && (
        <div style={{position: 'absolute', inset: 0, opacity: cierre === 'ficha' ? 1 - cl((t - DURACION_ARMADILLO - 0.1) / 0.3) : 1}}>
          <Sello t={t} t0={ev.miedo + 0.3} texto="NO ES UNA PELOTA" sub="es un armadillo con miedo" color="#2a9a4a" top={380} />
        </div>
      )}
      {tr === 'proximo' && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 45% 55%, rgba(10,14,40,0) 30%, rgba(10,14,40,0.55) 100%)'}} />}
      {cierre === 'proximo' && <ProximoTexto t={t} t0={DURACION_ARMADILLO + 1.5} />}
      {cierre === 'ficha' && <Ficha t={t} t0={DURACION_ARMADILLO + 0.1} nombre="Armadillo" dificultad={5} costo={4} legal={false} nota="Es fauna silvestre: no se vende como mascota." />}
      <Audio src={staticFile('armadillo/voz.wav')} />
      <Audio src={staticFile('armadillo/musica.wav')} />
      {cierre && <Audio src={staticFile(`armadillo/extra_${cierre}.wav`)} />}
    </AbsoluteFill>
  );
};
export const ArmadilloVideo: React.FC = () => <ArmadilloBase cierre={null} />;
export const ArmadilloProximo: React.FC = () => <ArmadilloBase cierre="proximo" />;
export const ArmadilloFicha: React.FC = () => <ArmadilloBase cierre="ficha" />;
export const DURACION_ARMADILLO_EXTRA = DURACION_ARMADILLO + COLA_EXTRA;
export const ArmadilloIlustrado: React.FC = () => <ArmadilloBase cierre={null} ilustrado />;
