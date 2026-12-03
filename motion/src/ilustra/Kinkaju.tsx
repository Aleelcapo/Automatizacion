import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/kinkaju.json';
import {Camara, G, P, Pose, Titulo, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, crearSubtitulo} from './mascotas';
import {ConAcabado, Cuenco, LucesSuaves, PostAO, Tio2, cajaR, capsula} from './acabado';
import {Sala, tele} from './Fenec';
import {COLMENA, FLOR, HUECO, SEL, Selva, Trepador, enRama} from './selva';
import {FUENTE} from '../serie/tema';

export const DURACION_KINKAJU = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  honduras: T('honduras'),
  peluche: T('peluche'),
  dorado: T('dorado'),
  ojos: T('ojos'),
  cola: T('cola'),
  agarra: T('agarra'),
  mano: T('mano'),
  felicidades: T('felicidades'),
  kinkaju: T('kinkajú', 1),
  pones: T('pones'),
  cuarto: T('cuarto'),
  fruta: T('fruta'),
  listo: T('listo'),
  pero1: T('pero', 1),
  mueve: T('mueve'),
  despiertas: T('despiertas', 1),
  muerde: T('muerde'),
  es1: T('vive') - 0.35,
  noche: T('noche', 1),
  alto: T('alto'),
  arboles: T('árboles'),
  dia2: T('día', 2),
  duerme: T('duerme'),
  bolita: T('bolita'),
  hueco: T('hueco'),
  despiertas2: T('despiertas', 2),
  tres: T('tres'),
  manana: T('mañana'),
  cama: T('cama'),
  pero2: T('pero', 2),
  desarma: T('desarma'),
  abre: T('abre'),
  cajones: T('cajones'),
  tira: T('tira'),
  cortinas: T('cortinas'),
  cuelga: T('cuelga'),
  lampara: T('lámpara'),
  es2: T('selva', 1) - 0.7,
  selva: T('selva', 1),
  suelo: T('suelo'),
  necesita: T('necesita'),
  ramas: T('ramas'),
  cuerdas: T('cuerdas'),
  altura: T('altura'),
  trepar: T('trepar'),
  arbol: T('árbol'),
  pero3: T('pero', 3),
  lengua: T('lengua', 1),
  azucarero: T('azucarero'),
  es3: T('lengua', 2) - 0.6,
  larguisima: T('larguísima'),
  nectar: T('néctar'),
  flores: T('flores'),
  miel: T('miel'),
  colmenas: T('colmenas'),
  encanta: T('encanta'),
  dulce: T('dulce'),
  pero4: T('pero', 4),
  azucar: T('azúcar'),
  dulces: T('dulces'),
  galletas: T('galletas'),
  enferma: T('enferma'),
  golosina: T('golosina'),
  comida: T('comida', 1),
  pero5: T('pero', 5),
  importante: T('importante'),
  es4: T('kinkajú', 2) - 0.6,
  veinte: T('20'),
  paises: T('países'),
  ilegal: T('ilegal'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  aunque: T('aunque'),
  arriba: T('arriba'),
  selva2: T('selva', 2),
};

// ---------- kinkajú ----------
const PELO = '#c98a3e';
const CLARO = '#e7b46a';
const OSC = '#4a2e1a';

const geoCola = G('kkCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.08, -0.012, 0), new THREE.Vector3(-0.17, -0.012, 0), new THREE.Vector3(-0.25, -0.0, 0), new THREE.Vector3(-0.31, 0.025, 0), new THREE.Vector3(-0.33, 0.06, 0), new THREE.Vector3(-0.3, 0.085, 0)],
    (u) => lerp(0.024, 0.012, u),
    50,
    12,
  ),
);
const geoColaBolita = G('kkColaB', () => new THREE.TorusGeometry(0.085, 0.022, 12, 40, Math.PI * 1.4));

/** Kinkajú mirando a +X, patas en y=0. */
export const Kinkaju: React.FC<{
  t: number;
  anda?: number;
  bolita?: number;
  ojos?: number;
  muerde?: number;
  lengua?: number;
  mira?: number;
  triste?: number;
  feliz?: number;
  colga?: number;
  sentado?: number;
  baja?: number;
}> = ({t, anda = 0, bolita = 0, ojos = 1, muerde = 0, lengua = 0, mira = 0, triste = 0, feliz = 0, colga = 0, sentado = 0, baja = 0}) => {
  const resp = 1 + Math.sin(t * 2) * 0.025;
  if (bolita > 0.5) {
    return (
      <group>
        <P geo={esf(0.085, 26)} color={PELO} position={[0, 0.08, 0]} scale={[1.15, 0.85 * resp, 1]} />
        <P geo={geoColaBolita} color={PELO} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0.6]} />
        <group position={[0.06, 0.06, 0.04]} rotation={[0, -0.4, 0.3]}>
          <P geo={esf(0.045, 20)} color={PELO} />
          <P geo={esf(0.02, 12)} color={CLARO} position={[0.035, -0.008, 0]} scale={[1, 0.8, 1]} />
          <P geo={esf(0.007, 8)} color={OSC} position={[0.053, -0.004, 0]} silueta={0} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.003, 0.012)} color={OSC} position={[0.032, 0.012, s * 0.02]} rotation={[0, 0, Math.PI / 2]} silueta={0} linea={0} />
          ))}
          {ojos > 0.3 &&
            [-1, 1].map((s) => <P key={`o${s}`} geo={esf(0.009, 10)} color="#1a120c" position={[0.034, 0.012, s * 0.02]} scale={[1, ojos, 1]} silueta={0} />)}
          {[-1, 1].map((s) => (
            <P key={`e${s}`} geo={esf(0.014, 10)} color={PELO} position={[-0.01, 0.035, s * 0.032]} scale={[0.6, 1, 0.9]} />
          ))}
        </group>
      </group>
    );
  }
  const cic = t * 9;
  const pata = (f: number) => Math.sin(cic + f) * 0.6 * anda + colga * Math.sin(t * 2 + f) * 0.3;
  const bote = anda * Math.abs(Math.sin(cic)) * 0.008 + feliz * Math.abs(Math.sin(t * 7)) * 0.012;
  const caida = triste * 0.3;
  const abiertos = Math.max(0.12, ojos * (1 - triste * 0.4));
  const incl = sentado * 0.75;
  return (
    <group position={[0, bote, 0]}>
      {/* patas traseras */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-0.06, 0.06, s * 0.038]} rotation={[0, 0, pata(s > 0 ? Math.PI : 0) - incl * 0.9]}>
          <P geo={capsula(0.019, 0.04)} color={PELO} position={[0, -0.03, 0]} />
          <P geo={esf(0.017, 10)} color={OSC} position={[0.01, -0.056, 0]} scale={[1.4, 0.6, 1]} />
        </group>
      ))}
      {/* cola */}
      <group position={[-0.09, 0.08 + incl * -0.03, 0]} rotation={[0, 0, Math.sin(t * 1.4) * 0.06 + colga * 0.0 - incl * 0.3]}>
        <P geo={geoCola} color={PELO} />
      </group>
      <group position={[-0.06, 0.08, 0]} rotation={[0, 0, incl]}>
        {/* cuerpo */}
        <P geo={capsula(0.062, 0.13, 22)} color={PELO} position={[0.065, 0.015, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, resp, 1]} />
        <P geo={capsula(0.048, 0.1, 18)} color={CLARO} position={[0.07, -0.012, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.85]} silueta={0} />
        {/* patas delanteras */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.13, 0.0, s * 0.038]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) - incl * 0.2 + sentado * 0.5]}>
            <P geo={capsula(0.016, 0.045)} color={PELO} position={[0, -0.035, 0]} />
            <P geo={esf(0.015, 10)} color={OSC} position={[0.008, -0.062, 0]} scale={[1.3, 0.6, 1]} />
          </group>
        ))}
        {/* cabeza */}
        <group position={[0.2, 0.05, 0]} rotation={[mira * 0.4, mira * 0.6, -incl - caida + muerde * 0.15 - baja]}>
          <P geo={esf(0.058, 30)} color={PELO} scale={[1, 0.95, 1.05]} />
          <P geo={esf(0.03, 18)} color={CLARO} position={[0.045, -0.014, 0]} scale={[1.1, 0.85, 1]} />
          <P geo={esf(0.01, 10)} color={OSC} position={[0.075, -0.006, 0]} scale={[0.8, 0.8, 1.2]} />
          {/* ojos enormes */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.036, 0.016, s * 0.032]} rotation={[0, s * -0.45, 0]}>
              <P geo={esf(0.016, 16)} color="#1a120c" scale={[0.6, abiertos, 1]} silueta={0.6} />
              {abiertos > 0.5 && <P geo={esf(0.0045, 8)} color="#ffffff" position={[0.008, 0.006, s * 0.004]} silueta={0} sombra={false} linea={0} />}
            </group>
          ))}
          {/* orejitas redondas */}
          {[-1, 1].map((s) => (
            <group key={s} position={[-0.01, 0.045 - caida * 0.03, s * 0.042]} rotation={[s * (0.5 + caida), 0, 0]}>
              <P geo={esf(0.018, 12)} color={PELO} scale={[0.5, 1, 1]} />
              <P geo={esf(0.011, 10)} color={OSC} position={[0.006, 0, 0]} scale={[0.3, 1, 1]} silueta={0} linea={0} />
            </group>
          ))}
          {/* boca */}
          {muerde > 0.05 && (
            <group position={[0.06, -0.028, 0]}>
              <P geo={esf(0.018, 12)} color="#8a2f30" scale={[1, muerde, 1]} silueta={0} />
              {[-1, 1].map((s) => (
                <P key={s} geo={G('colmillo', () => new THREE.ConeGeometry(0.004, 0.012, 6))} color="#ffffff" position={[0.008, 0.008, s * 0.009]} rotation={[0, 0, Math.PI]} silueta={0} />
              ))}
            </group>
          )}
          {lengua > 0.01 && <P geo={capsula(0.007, lengua)} color="#f07a9a" position={[0.07 + lengua / 2, -0.026, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]} silueta={0.8} />}
          {feliz > 0.3 && [-1, 1].map((s) => <P key={`f${s}`} geo={capsula(0.003, 0.014)} color={OSC} position={[0.042, 0.022, s * 0.034]} rotation={[0, s * -0.45, Math.PI / 2]} silueta={0} linea={0} />)}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería del cuarto ----------
const COMODA: [number, number, number] = [-0.1, 0, -1.72];
const Comoda: React.FC<{abre: number}> = ({abre}) => (
  <group position={COMODA}>
    <P geo={cajaR(0.9, 0.8, 0.45, 0.02)} color="#c99a6c" position={[0, 0.4, 0]} />
    {[0, 1, 2].map((k) => (
      <group key={k} position={[0, 0.17 + k * 0.23, 0.2 + abre * (0.12 + k * 0.05)]}>
        <P geo={cajaR(0.82, 0.19, 0.08, 0.012)} color="#d9ae80" />
        <P geo={esf(0.018, 10)} color="#7a5232" position={[0, 0, 0.045]} />
        {abre > 0.5 && k === 2 && <P geo={cajaR(0.5, 0.04, 0.16, 0.02)} color="#7fb6e8" position={[0.1, 0.11, -0.04]} rotation={[0.3, 0.2, 0.1]} />}
        {abre > 0.5 && k === 1 && <P geo={cajaR(0.3, 0.04, 0.14, 0.02)} color="#f08a7a" position={[-0.18, 0.11, -0.02]} rotation={[-0.3, 0.4, -0.2]} />}
      </group>
    ))}
  </group>
);
const Cortinas: React.FC<{cae: number}> = ({cae}) => (
  <group position={[0.6, 0, -1.9]}>
    <P geo={cil(0.015, 0.015, 1.7, 8)} color="#8a6040" position={[0, 2.42, 0]} rotation={[0, 0, Math.PI / 2]} />
    {[-1, 1].map((s) => {
      const k = r(cae, s > 0 ? 0 : 0.15, 0.6);
      return (
        <group key={s} position={[s * 0.6, lerp(2.4, 0.08, k), 0.04 + k * 0.25]} rotation={[-k * 1.45, 0, 0]}>
          <P geo={cajaR(0.42, 1.0, 0.03, 0.012)} color="#7ab0c8" position={[0, -0.5, 0]} />
          {[-0.12, 0, 0.12].map((x) => (
            <P key={x} geo={cajaR(0.03, 0.98, 0.035, 0.01)} color="#6aa0b8" position={[x, -0.5, 0.005]} silueta={0} />
          ))}
        </group>
      );
    })}
  </group>
);
const LAMP: [number, number, number] = [0.3, 2.35, -0.95];
const LamparaTecho: React.FC<{t: number; balanceo: number}> = ({t, balanceo}) => (
  <group position={[LAMP[0], 3.6, LAMP[2]]} rotation={[0, 0, Math.sin(t * 2.4) * 0.12 * balanceo]}>
    <P geo={cil(0.006, 0.006, 1.2, 6)} color="#3a3b42" position={[0, -0.6, 0]} linea={0} />
    <P geo={cil(0.05, 0.2, 0.16, 24)} color="#f0c860" position={[0, -1.25, 0]} />
    <mesh position={[0, -1.33, 0]}>
      <sphereGeometry args={[0.045, 12, 8]} />
      <meshBasicMaterial color="#fff6d8" toneMapped={false} />
    </mesh>
  </group>
);
const MESA: [number, number, number] = [1.0, 0, -0.55];
const Mesa: React.FC<{dulces: number; galletas: number; fruta: number}> = ({dulces, galletas, fruta}) => (
  <group position={MESA}>
    <P geo={cil(0.38, 0.38, 0.04, 36)} color="#e6d6bc" position={[0, 0.68, 0]} />
    <P geo={cil(0.04, 0.05, 0.66, 14)} color="#b08a60" position={[0, 0.33, 0]} />
    <P geo={cil(0.2, 0.22, 0.03, 24)} color="#b08a60" position={[0, 0.015, 0]} />
    {/* azucarero */}
    <group position={[0.05, 0.7, 0.0]}>
      <P geo={cil(0.07, 0.06, 0.1, 22)} color="#ffffff" position={[0, 0.05, 0]} />
      <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.062, 22]} />
        <meshBasicMaterial color="#fbfaf4" />
      </mesh>
      <P geo={cil(0.075, 0.075, 0.015, 22)} color="#7fb6e8" position={[0.12, 0.008, 0.08]} rotation={[0.2, 0, 1.2]} />
    </group>
    {dulces > 0.01 &&
      Array.from({length: 6}, (_, i) => (
        <group key={i} position={[-0.2 + rnd(i) * 0.15, 0.71, -0.15 + rnd(i + 4) * 0.3]} scale={r(dulces, i * 0.08, 0.3)}>
          <P geo={esf(0.022, 12)} color={['#ff6fa3', '#5fc1ff', '#ffd23a'][i % 3]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={G('envoltura', () => new THREE.ConeGeometry(0.014, 0.025, 8))} color={['#ff6fa3', '#5fc1ff', '#ffd23a'][i % 3]} position={[s * 0.03, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} silueta={0.6} />
          ))}
        </group>
      ))}
    {galletas > 0.01 &&
      Array.from({length: 4}, (_, i) => (
        <group key={i} position={[0.22 + (i % 2) * 0.06, 0.71 + Math.floor(i / 2) * 0.016, -0.12 + (i % 2) * 0.02]} scale={r(galletas, i * 0.1, 0.3)}>
          <P geo={cil(0.045, 0.045, 0.014, 20)} color="#d9a055" />
          {[0, 1, 2].map((k) => (
            <P key={k} geo={esf(0.007, 6)} color="#4a2e1a" position={[Math.cos(k * 2) * 0.022, 0.008, Math.sin(k * 2) * 0.022]} silueta={0} linea={0} />
          ))}
        </group>
      ))}
    {fruta > 0.01 && (
      <group position={[-0.18, 0.7, 0.12]} scale={fruta}>
        <Cuenco color="#f4efe6" comida="#f2a03a" n={0} />
        {[
          ['#f2c040', 0.03, 0.04, 0],
          ['#e0453a', -0.04, 0.04, 0.03],
          ['#7fbf4a', 0.0, 0.05, -0.04],
          ['#f28a3a', -0.02, 0.08, 0.0],
        ].map(([c, x, y, z], i) => (
          <P key={i} geo={esf(0.035, 14)} color={c as string} position={[x as number, y as number, z as number]} />
        ))}
      </group>
    )}
  </group>
);
const TREP: [number, number, number] = [1.6, 0, -1.25];
const Brazo: React.FC<{hasta: [number, number, number]; o: number}> = ({hasta, o}) => {
  if (o <= 0.01) return null;
  return (
    <group position={hasta} rotation={[0, -0.5, 0]}>
      <P geo={capsula(0.045, 0.5)} color="#f0b694" position={[0.32, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={capsula(0.05, 0.2)} color="#e2c48c" position={[0.62, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.055, 16)} color="#f0b694" position={[0.04, 0.01, 0]} scale={[1.2, 0.8, 1]} />
      <P geo={capsula(0.016, 0.05)} color="#f0b694" position={[-0.02, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} />
    </group>
  );
};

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
const ESC = 1.2;
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const TIO_X = -0.55;
const SOFA: V3 = [-1.25, 0.565, -1.4];
type Tramo = 'tio' | 'cuarto' | 'dia' | 'noche' | 'hueco' | 'desarma' | 'selva' | 'trepa' | 'azucar' | 'lengua' | 'dulce' | 'importante' | 'ilegal' | 'final' | 'selvaFinal';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cuarto';
  if (t < ev.es1) return 'dia';
  if (t < ev.dia2 - 0.3) return 'noche';
  if (t < ev.pero2 - 0.15) return 'hueco';
  if (t < ev.es2) return 'desarma';
  if (t < ev.necesita - 0.3) return 'selva';
  if (t < ev.pero3 - 0.15) return 'trepa';
  if (t < ev.es3) return 'azucar';
  if (t < ev.encanta - 0.3) return 'lengua';
  if (t < ev.pero5 - 0.15) return 'dulce';
  if (t < ev.es4) return 'importante';
  if (t < ev.ahora - 0.2) return 'ilegal';
  if (t < ev.aunque - 0.2) return 'final';
  return 'selvaFinal';
};
const EN_SELVA = new Set<Tramo>(['noche', 'hueco', 'selva', 'lengua', 'selvaFinal']);
const NOCHE = (tr: Tramo) => tr === 'noche' || tr === 'desarma' || tr === 'selvaFinal';

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const noche = NOCHE(tr);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const k: React.ComponentProps<typeof Kinkaju> = {t};
  let kp: V3 = SOFA;
  let kry = -0.6;
  let krz = 0;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  const trepa = t > ev.necesita - 0.3;
  const comoda = tr === 'desarma' ? r(t, ev.abre - 0.2, 0.6) : t > ev.pero2 ? 1 : 0;
  const cortinas = tr === 'desarma' ? r(t, ev.tira - 0.1, 0.8) : 0;
  const dulces = tr === 'dulce' ? r(t, ev.dulces - 0.3, 0.6) : 0;
  const galletas = tr === 'dulce' ? r(t, ev.galletas - 0.3, 0.6) : 0;
  const fruta = tr === 'cuarto' || tr === 'tio' ? 1 : tr === 'dulce' ? r(t, ev.comida - 0.4, 0.4) : 0;
  const plat2: V3 = [TREP[0] + 0.45, 1.27, TREP[2] + 0.1];
  const plat1: V3 = [TREP[0] - 0.45, 2.02, TREP[2] - 0.2];

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.05, 1.2, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.peluche - 0.5, ff, 1.8, 0.3, 0.12, 30),
        orbP(ev.ojos - 0.3, mas(ff, [0.1, 0.05, 0]), 1.15, 0.6, 0.08, 26),
        orbP(ev.cola - 0.3, mas(ff, [-0.15, -0.05, 0]), 1.7, 0.2, 0.1, 30),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    k.mira = Math.sin(t * 1.3) * 0.5;
  } else if (tr === 'cuarto') {
    kp = SOFA;
    kry = -0.3;
    k.sentado = 1;
    k.mira = Math.sin(t * 1.5) * 0.4;
    cam = orb(mas(SOFA, [0.1, 0.12, 0]), lerp(1.4, 1.2, r(t, ev.pones, 3)), 0.35, 0.14, 38);
  } else if (tr === 'dia') {
    kp = SOFA;
    kry = -0.4;
    const desp = t > ev.despiertas - 0.1;
    k.bolita = desp && t > ev.muerde - 0.6 ? 0 : 1;
    k.ojos = desp ? 1 : 0;
    k.muerde = t > ev.muerde - 0.2 ? 0.9 : 0;
    k.sentado = 0.4;
    const mano = ventana(t, ev.despiertas - 0.6, ev.muerde + 0.4, 0.4);
    extra = <Brazo hasta={mas(SOFA, [0.14, 0.12, 0.12])} o={mano} />;
    cam = orb(mas(SOFA, [0.05, 0.1, 0]), lerp(1.0, 0.85, r(t, ev.pero1, 3)), 0.5, 0.18, 36);
  } else if (tr === 'noche') {
    const u = r(t, ev.es1, 3.0);
    kp = enRama(lerp(0.75, 0.3, u));
    kry = Math.PI;
    k.anda = u > 0 && u < 1 ? 1 : 0;
    cam = poseCamara(t, [orbP(ev.es1, mas(enRama(0.5), [0, -0.3, 0]), 2.8, 0.15, -0.1, 40), orbP(ev.alto - 0.3, mas(enRama(0.45), [0, 0.05, 0]), 1.3, 0.25, -0.15, 36)], 1.0);
  } else if (tr === 'hueco') {
    kp = mas(HUECO, [0, -0.11, 0.0]);
    kry = 0.2;
    k.bolita = t > ev.despiertas2 - 0.1 && t < ev.cama - 0.6 ? 0 : 1;
    k.ojos = k.bolita ? 0 : 0.55;
    k.sentado = 0.5;
    k.triste = k.bolita ? 0 : 0.6;
    cam = poseCamara(t, [orbP(ev.dia2 - 0.3, mas(HUECO, [0, 0.05, 0]), 1.8, 0.2, 0.05, 40), orbP(ev.hueco - 0.6, HUECO, 1.4, 0.15, 0.05, 34), orbP(ev.cama - 0.4, HUECO, 1.25, 0.1, 0.06, 32)], 0.9);
  } else if (tr === 'desarma') {
    const fase = t < ev.abre - 0.4 ? 0 : t < ev.tira - 0.4 ? 1 : t < ev.cuelga - 0.4 ? 2 : 3;
    if (fase === 0) {
      const u = r(t, ev.desarma - 0.3, 1.6);
      kp = [lerp(0.9, 0.2, u), 0, -0.9];
      kry = Math.PI - 0.3;
      k.anda = u > 0 && u < 1 ? 1 : 0;
      cam = orb([0.5, 0.25, -0.9], 1.9, 0.3, 0.2, 40);
    } else if (fase === 1) {
      kp = [COMODA[0] + 0.15, 0.82, COMODA[2] + 0.1];
      kry = -0.5;
      k.mira = Math.sin(t * 2) * 0.5;
      cam = orb([COMODA[0], 0.65, COMODA[2] + 0.3], 1.8, 0.35, 0.15, 40);
    } else if (fase === 2) {
      kp = [0.25, 0, -1.6];
      kry = -1.2;
      k.feliz = 1;
      cam = orb([0.55, 1.0, -1.7], 2.6, 0.15, 0.08, 42);
    } else {
      // colgado de la lámpara por la cola: cola hacia arriba
      kp = [LAMP[0] - 0.11 * ESC, LAMP[1] - 0.06 - 0.38 * ESC, LAMP[2]];
      krz = -Math.PI / 2;
      kry = -0.4;
      k.colga = 1;
      k.feliz = 1;
      cam = orb([LAMP[0], LAMP[1] - 0.35, LAMP[2]], 1.6, 0.2, -0.05, 40);
    }
  } else if (tr === 'selva') {
    const u = r(t, ev.es2, 2.5);
    kp = enRama(lerp(0.2, 0.7, u));
    kry = 0.0;
    k.anda = u > 0 && u < 1 ? 1 : 0;
    cam = poseCamara(t, [orbP(ev.es2, mas(enRama(0.4), [0, 0.0, 0]), 1.6, 0.25, 0.05, 40), orbP(ev.suelo - 1.0, mas(enRama(0.6), [0, -0.6, 0]), 2.6, 0.2, 0.25, 42)], 1.0);
  } else if (tr === 'trepa') {
    const f = t < ev.cuerdas - 0.4 ? 0 : t < ev.altura - 0.2 ? 1 : 2;
    if (f === 0) {
      kp = [TREP[0] - 0.05, 1.53, TREP[2] - 0.05];
      kry = 0.25;
      k.anda = 0.6;
    } else if (f === 1) {
      const u = r(t, ev.cuerdas - 0.4, 1.0);
      kp = [TREP[0] + 0.15 + 0.08, lerp(1.2, 1.75, u), TREP[2] + 0.15];
      krz = Math.PI / 2 - 0.2;
      kry = -Math.PI / 2;
      k.anda = 1;
    } else {
      kp = plat1;
      kry = -0.7;
      k.sentado = t > ev.arbol - 0.4 ? 1 : 0;
      k.feliz = r(t, ev.arbol - 0.3, 0.3);
    }
    cam = poseCamara(t, [orbP(ev.necesita - 0.3, [TREP[0], 1.45, TREP[2]], 3.0, 0.2, 0.05, 42), orbP(ev.altura - 0.4, [TREP[0] - 0.2, 1.7, TREP[2]], 2.6, 0.25, 0.05, 40), orbP(ev.arbol - 0.6, [TREP[0] - 0.3, 1.8, TREP[2]], 2.0, 0.25, 0.08, 40)], 0.9);
  } else if (tr === 'azucar') {
    kp = [MESA[0] - 0.2, 0.7, MESA[2] + 0.02];
    kry = 0.0;
    k.lengua = 0.05 + 0.03 * Math.abs(Math.sin(t * 6));
    cam = orb([MESA[0] - 0.02, 0.85, MESA[2]], lerp(1.0, 0.85, r(t, ev.pero3, 3)), 0.5, 0.15, 36);
  } else if (tr === 'lengua') {
    const aFlor = t < ev.miel - 0.4;
    kp = aFlor ? mas(enRama(0.62), [0, 0, 0.05]) : mas(enRama(0.42), [0, 0, 0.05]);
    kry = aFlor ? 0.35 : 0.2;
    const objetivo = aFlor ? FLOR : COLMENA;
    const larga = r(t, ev.larguisima - 0.4, 0.8);
    k.lengua = aFlor ? lerp(0.04, 0.16, larga) : 0.1 + 0.03 * Math.sin(t * 5);
    k.mira = aFlor ? 0 : 0;
    if (!aFlor) {
      kp = enRama(0.33);
      kry = 0;
      krz = -0.25;
      k.baja = 1.1;
      k.lengua = 0.26 + 0.02 * Math.sin(t * 5);
    }
    cam = poseCamara(t, [orbP(ev.es3, mas(enRama(0.6), [0.08, 0.1, 0]), 1.15, 0.2, 0.05, 36), orbP(ev.nectar - 0.6, mas(objetivo, [-0.1, 0.0, 0]), 1.2, 0.25, 0.05, 36), orbP(ev.miel - 0.5, mas(COLMENA, [-0.12, 0.17, 0]), 1.5, 0.25, 0.05, 38)], 0.8);
  } else if (tr === 'dulce') {
    kp = [MESA[0] - 0.2, 0.7, MESA[2] + 0.02];
    kry = -0.3;
    k.lengua = t < ev.enferma - 0.4 ? 0.05 + 0.03 * Math.abs(Math.sin(t * 6)) : 0;
    k.triste = r(t, ev.enferma - 0.3, 0.4) * (1 - r(t, ev.comida - 0.4, 0.4));
    k.feliz = r(t, ev.comida - 0.2, 0.3);
    cam = poseCamara(t, [orbP(ev.encanta - 0.3, [MESA[0] - 0.05, 0.82, MESA[2]], 1.1, 0.45, 0.2, 38), orbP(ev.dulces - 0.6, [MESA[0], 0.78, MESA[2]], 1.5, 0.3, 0.3, 40), orbP(ev.enferma - 0.5, [MESA[0] - 0.15, 0.82, MESA[2]], 0.9, 0.55, 0.15, 34), orbP(ev.golosina - 0.4, [MESA[0] - 0.05, 0.8, MESA[2]], 1.4, 0.35, 0.25, 40)], 0.8);
  } else if (tr === 'importante' || tr === 'ilegal') {
    kp = plat2;
    kry = -0.6;
    k.bolita = tr === 'ilegal' ? 1 : 0;
    k.ojos = tr === 'ilegal' ? 0 : 1;
    k.sentado = 1;
    cam = tr === 'importante' ? orb(mas(plat2, [0, 0.1, 0]), lerp(1.5, 1.2, r(t, ev.pero5, 3)), 0.35, 0.1, 38) : orb(mas(plat2, [-0.1, 0.25, 0]), lerp(2.2, 2.4, r(t, ev.es4, 6)), 0.3, 0.12, 40);
  } else if (tr === 'final') {
    kp = plat1;
    kry = -0.6;
    k.sentado = 1;
    k.feliz = r(t, ev.feliz - 0.3, 0.3);
    cam = orb(mas(plat1, [0, 0.1, 0]), lerp(1.4, 1.25, r(t, ev.ahora, 3)), 0.3, 0.05, 38);
  } else {
    kp = enRama(0.3);
    kry = 0.4;
    k.sentado = 1;
    k.mira = Math.sin(t * 0.8) * 0.4;
    cam = poseCamara(t, [orbP(ev.aunque - 0.2, mas(enRama(0.3), [0.05, 0.1, 0]), 1.5, 0.3, 0.05, 38), orbP(ev.arriba - 0.6, mas(enRama(0.35), [0, -0.1, 0]), 3.4, 0.25, -0.2, 42)], 1.6);
  }

  const luz = enSelva ? (
    <LucesSuaves area={4} centro={[SEL + 0.6, 1.2, -0.6]} dir={[0.5, 1, 0.5]} sol={noche ? 0.55 : 1.25} cielo={noche ? 1.2 : 2.3} tono={noche ? '#9fb4ff' : '#fff2d8'} />
  ) : (
    <LucesSuaves area={3.8} centro={[0.0, 0.8, -0.8]} dir={[-0.45, 1, 0.6]} sol={noche ? 0.7 : 1.15} cielo={noche ? 1.4 : 2.35} tono={noche ? '#b8c4ff' : '#fff4e2'} />
  );
  const enMano = tr === 'tio';

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enSelva ? 0.5 : 0.3} fuerza={0.35} />
      {!enSelva && <Sala t={t} noche={noche ? 1 : 0} e={{}} sinCama sinComida />}
      {!enSelva && <Comoda abre={comoda} />}
      {!enSelva && <Cortinas cae={tr === 'desarma' ? cortinas : t > ev.cuelga ? 1 : 0} />}
      {!enSelva && <LamparaTecho t={t} balanceo={tr === 'desarma' && t > ev.cuelga - 0.4 ? 1 : 0} />}
      {!enSelva && <Mesa dulces={dulces} galletas={galletas} fruta={fruta} />}
      {!enSelva && trepa && (
        <group position={TREP}>
          <Trepador />
        </group>
      )}
      {enSelva && <Selva t={t} noche={noche ? 1 : 0} />}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.08, 0.6]} rotation={[0, -0.5, 0]} scale={1.5}>
            <Kinkaju t={t} sentado={0.6} mira={k.mira} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={kp} rotation={[0, kry, 0]}>
          <group rotation={[0, 0, krz]} scale={ESC}>
            <Kinkaju {...k} />
          </group>
        </group>
      )}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  kinkaju: (
    <g>
      <path d="M30 70 C10 80 8 50 22 54" fill="none" stroke="#c98a3e" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={52} cy={66} rx={22} ry={16} fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <circle cx={60} cy={40} r={20} fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <circle cx={46} cy={24} r={6} fill="#c98a3e" stroke="#16171c" strokeWidth={3} />
      <circle cx={74} cy={24} r={6} fill="#c98a3e" stroke="#16171c" strokeWidth={3} />
      <circle cx={53} cy={38} r={5.5} fill="#1a120c" />
      <circle cx={67} cy={38} r={5.5} fill="#1a120c" />
      <ellipse cx={60} cy={49} rx={7} ry={5} fill="#e7b46a" />
      <circle cx={60} cy={47} r={2.5} fill="#16171c" />
    </g>
  ),
  colaMano: (
    <g>
      <path d="M20 80 C20 40 50 20 70 30 C86 38 80 60 66 56 C56 52 60 40 68 42" fill="none" stroke="#c98a3e" strokeWidth={12} strokeLinecap="round" />
      <path d="M20 80 C20 40 50 20 70 30 C86 38 80 60 66 56 C56 52 60 40 68 42" fill="none" stroke="#16171c" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
  cajones: (
    <g>
      <rect x={18} y={20} width={64} height={64} rx={4} fill="#c99a6c" stroke="#16171c" strokeWidth={4} />
      <rect x={24} y={28} width={52} height={14} rx={2} fill="#d9ae80" stroke="#16171c" strokeWidth={3} />
      <rect x={16} y={48} width={60} height={14} rx={2} fill="#d9ae80" stroke="#16171c" strokeWidth={3} />
      <rect x={24} y={66} width={52} height={14} rx={2} fill="#d9ae80" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  cortina: (
    <g>
      <path d="M14 18 L86 18" stroke="#8a6040" strokeWidth={5} strokeLinecap="round" />
      <path d="M18 20 L42 20 L38 86 L22 86Z" fill="#7ab0c8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M58 20 L82 20 L78 86 L62 86Z" fill="#7ab0c8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  lamparaTecho: (
    <g>
      <path d="M50 8 L50 40" stroke="#3a3b42" strokeWidth={4} />
      <path d="M38 40 L62 40 L76 64 L24 64Z" fill="#f0c860" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={70} r={7} fill="#fff6d8" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  cuerda: (
    <g>
      <path d="M50 10 C40 30 60 40 50 60 C42 76 56 82 50 92" fill="none" stroke="#d9c08a" strokeWidth={9} strokeLinecap="round" />
      <path d="M50 10 C40 30 60 40 50 60 C42 76 56 82 50 92" fill="none" stroke="#16171c" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  azucarero: (
    <g>
      <path d="M26 40 L74 40 L68 84 L32 84Z" fill="#fff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={40} rx={24} ry={7} fill="#fbfaf4" stroke="#16171c" strokeWidth={3} />
      <path d="M50 20 L50 34" stroke="#f07a9a" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  lengua: (
    <g>
      <circle cx={30} cy={50} r={16} fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <path d="M42 54 L88 50" stroke="#f07a9a" strokeWidth={8} strokeLinecap="round" />
      <path d="M42 54 L88 50" stroke="#16171c" strokeWidth={1.5} strokeLinecap="round" />
    </g>
  ),
  colmena: (
    <g>
      <path d="M50 10 L50 22" stroke="#5a3a22" strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => (
        <ellipse key={k} cx={50} cy={30 + k * 15} rx={26 - k * 4} ry={9} fill={k % 2 ? '#f2b640' : '#e8a630'} stroke="#16171c" strokeWidth={3} />
      ))}
      <circle cx={50} cy={56} r={4} fill="#3a2410" />
    </g>
  ),
  dulces: (
    <g>
      <circle cx={50} cy={50} r={14} fill="#ff6fa3" stroke="#16171c" strokeWidth={4} />
      <path d="M36 50 L18 38 L18 62Z M64 50 L82 38 L82 62Z" fill="#ff6fa3" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  galleta: (
    <g>
      <circle cx={50} cy={50} r={30} fill="#d9a055" stroke="#16171c" strokeWidth={4} />
      {[
        [40, 40],
        [60, 44],
        [48, 60],
        [62, 62],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill="#4a2e1a" />
      ))}
    </g>
  ),
  tresAm: (
    <g>
      <circle cx={50} cy={50} r={34} fill="#2a3466" stroke="#16171c" strokeWidth={4} />
      <path d="M50 26 L50 50 L68 50" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M70 22 C60 26 60 40 72 42 C66 36 66 28 70 22Z" fill="#ffe48a" />
    </g>
  ),
  trepar: (
    <g>
      <path d="M30 90 L30 14 M70 90 L70 30" stroke="#8a6040" strokeWidth={8} strokeLinecap="round" />
      <path d="M30 40 L70 56 M30 66 L70 50" stroke="#7a5236" strokeWidth={6} strokeLinecap="round" />
      <rect x={18} y={12} width={26} height={6} rx={2} fill="#c89463" stroke="#16171c" strokeWidth={2} />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.honduras - 0.05, 'hoja', 'Honduras'],
  [ev.ojos - 0.05, 'ojo', 'ojos enormes'],
  [ev.kinkaju - 0.05, 'kinkaju', 'kinkajú', 'ok', ev.kinkaju + 0.3],
  [ev.fruta - 0.05, 'fruta', 'fruta', 'ok', ev.listo],
  [ev.mueve - 0.05, 'zzz', 'de día no se mueve'],
  [ev.noche - 0.05, 'luna', 'vive de noche'],
  [ev.duerme - 0.05, 'zzz', 'duerme de día'],
  [ev.hueco - 0.05, 'arbol', 'en un hueco'],
  [ev.cama - 0.15, 'cama', 'su cama', 'ok', ev.cama + 0.1],
  [ev.cajones - 0.05, 'cajones', 'abre cajones'],
  [ev.lampara - 0.05, 'lamparaTecho', 'se cuelga'],
  [ev.suelo - 0.05, 'arriba', 'nunca baja'],
  [ev.cuerdas - 0.05, 'cuerda', 'cuerdas'],
  [ev.arbol - 0.15, 'trepar', 'su árbol', 'ok', ev.arbol + 0.1],
  [ev.larguisima - 0.05, 'lengua', 'lengua larguísima'],
  [ev.miel - 0.05, 'colmena', 'miel'],
  [ev.dulces - 0.05, 'dulces', 'dulces', 'no', ev.enferma],
  [ev.golosina - 0.05, 'dulces', 'su golosina'],
  [ev.importante - 0.05, 'corazon', 'lo más importante'],
  [ev.veinte - 0.05, 'calendario', 'más de 20 años'],
  [ev.feliz - 0.15, 'kinkaju', 'kinkajú feliz', 'ok', ev.feliz + 0.1],
  [ev.arriba - 0.05, 'arbol', 'allá arriba'],
];
const DER: Ic[] = [
  [ev.peluche - 0.05, 'pluma', 'peluche dorado'],
  [ev.agarra - 0.05, 'colaMano', 'cola como mano'],
  [ev.felicidades + 0.3, '', ''],
  [ev.cuarto - 0.05, 'cama', 'tu cuarto', 'ok', ev.listo],
  [ev.muerde - 0.05, 'mordida', 'te muerde', 'no', ev.muerde + 0.3],
  [ev.alto - 0.05, 'arbol', 'en lo alto'],
  [ev.bolita - 0.05, 'bola', 'hecho bolita'],
  [ev.tres - 0.05, 'tresAm', 'las 3 de la mañana'],
  [ev.desarma - 0.05, 'golpe', 'desarma todo'],
  [ev.cortinas - 0.05, 'cortina', 'tira las cortinas'],
  [ev.selva - 0.05, 'arbol', 'selva'],
  [ev.ramas - 0.05, 'rama', 'ramas'],
  [ev.altura - 0.05, 'arriba', 'altura'],
  [ev.azucarero - 0.05, 'azucarero', 'el azucarero', 'no', ev.azucarero + 0.4],
  [ev.nectar - 0.05, 'flor', 'néctar'],
  [ev.dulce - 0.05, 'azucar', 'le encanta lo dulce'],
  [ev.galletas - 0.05, 'galleta', 'galletas', 'no', ev.enferma],
  [ev.comida - 0.15, 'fruta', 'su comida', 'ok', ev.comida + 0.1],
  [ev.ilegal - 0.05, 'ilegal', 'es ilegal', 'no', ev.ilegal + 0.3],
  [ev.selva2 - 0.1, 'arbol', 'en la selva', 'ok', ev.selva2 + 0.2],
];

const ROJAS = new Set([
  'honduras', 'peluche', 'dorado', 'ojos', 'enormes', 'cola', 'agarra', 'mano', 'felicidades', 'kinkajú', 'cuarto', 'fruta', 'listo', 'mueve', 'despiertas', 'muerde', 'noche', 'alto', 'árboles', 'duerme', 'bolita', 'hueco',
  'tres', 'mañana', 'cama', 'desarma', 'cajones', 'cortinas', 'cuelga', 'lámpara', 'selva', 'suelo', 'ramas', 'cuerdas', 'altura', 'trepar', 'árbol', 'lengua', 'azucarero', 'larguísima', 'néctar', 'flores', 'miel',
  'colmenas', 'dulce', 'azúcar', 'dulces', 'galletas', 'enferma', 'golosina', 'comida', 'importante', '20', 'años', 'ilegal', 'feliz', 'arriba',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const KinkajuVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const noche = NOCHE(tr);
  const fondo = enSelva ? (noche ? 'linear-gradient(#141c44, #2e3c70 70%)' : 'linear-gradient(#8fd0ef, #d8f0d0 75%)') : '#cdd6de';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: '#1f2f70', mixBlendMode: 'multiply', opacity: noche ? (enSelva ? 0.22 : 0.3) : 0}} />
      <div style={{position: 'absolute', inset: 0, background: '#9fe08a', mixBlendMode: 'multiply', opacity: tr === 'dulce' ? 0.18 * ventana(t, ev.enferma - 0.3, ev.comida - 0.3, 0.3) : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Titulo texto="3:00 AM" color="#2a3466" o={tr === 'hueco' ? ventana(t, ev.tres - 0.1, ev.cama - 0.4, 0.25) : 0} y={420} size={140} fuente={FUENTE} />
      <Titulo texto="+20 AÑOS" color="#e0453a" o={tr === 'ilegal' ? ventana(t, ev.veinte - 0.1, ev.paises, 0.25) : 0} y={420} size={130} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.selva2 + 0.3} texto="SU CASA" sub="está en la selva" color="#2f9e44" />
      <Audio src={staticFile('kinkaju/voz.wav')} />
      <Audio src={staticFile('kinkaju/musica.wav')} />
    </AbsoluteFill>
  );
};
