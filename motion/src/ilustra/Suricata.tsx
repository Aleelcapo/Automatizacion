import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/suricata.json';
import {Camara, G, P, Pose, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texOndas} from './mascotas';
import {ConAcabado, Cuenco, LucesSuaves, PostAO, Tio2, cajaR, capsula, texTela, toro} from './acabado';
import {DES, Desierto, Grillo, Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_SURICATA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  sudafrica: T('sudáfrica'),
  bichito: T('bichito'),
  patas: T('patas'),
  mira: T('mira'),
  guardia: T('guardia', 1),
  felicidades: T('felicidades'),
  suricata: T('suricata', 1),
  pones: T('pones'),
  caja: T('caja'),
  mantita: T('mantita'),
  listo: T('listo'),
  pero1: T('pero', 1),
  horas: T('horas'),
  ventana: T('ventana'),
  es1: T('desierto') - 0.6,
  desierto: T('desierto'),
  guardia2: T('guardia', 2),
  aguila: T('águila'),
  raro: T('raro'),
  grita: T('grita'),
  corren: T('corren'),
  esconderse: T('esconderse'),
  cuidarte: T('cuidarte'),
  pero2: T('pero', 2),
  panza: T('panza', 1),
  lampara: T('lámpara', 1),
  es2: T('mancha') - 0.7,
  mancha: T('mancha'),
  pelo: T('pelo'),
  manana: T('mañana'),
  sol: T('sol', 1),
  panel: T('panel'),
  necesita: T('necesita'),
  lampara2: T('lámpara', 2),
  sol2: T('sol', 2),
  pero3: T('pero', 3),
  muerde: T('muerde', 1),
  suelta: T('suelta'),
  es3: T('grupos') - 0.6,
  grupos: T('grupos'),
  cuarenta: T('40'),
  sola: T('sola'),
  estresa: T('estresa'),
  estresada: T('estresada'),
  muerde2: T('muerde', 2),
  familia: T('familia'),
  pero4: T('pero', 4),
  croquetas: T('croquetas'),
  es4: T('naturaleza') - 0.4,
  escarabajos: T('escarabajos'),
  gusanos: T('gusanos…'),
  escorpiones: T('escorpiones'),
  pica: T('pica'),
  aguanta: T('aguanta'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  guardia3: T('guardia', 3),
  aguilas: T('águilas'),
};

// ---------- suricata ----------
const PIEL = '#c9a578';
const CLARO = '#ecdcbf';
const OSCURO = '#3a2a20';
const MANCHA = '#6e5240';

const geoColaS = G('suriCola', () =>
  tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.07, -0.04, 0), new THREE.Vector3(-0.14, -0.08, 0), new THREE.Vector3(-0.2, -0.1, 0)], (u) => 0.016 * (1 - u * 0.75) + 0.003, 30, 12),
);

/** parada: 0 = en cuatro patas, 1 = parada en dos patas vigilando. */
export const Suricata: React.FC<{t: number; parada?: number; anda?: number; vel?: number; grita?: number; mira?: number; tiembla?: number; panza?: number; triste?: number; feliz?: number; escala?: number}> = ({
  t,
  parada = 1,
  anda = 0,
  vel = 12,
  grita = 0,
  mira = 0,
  tiembla = 0,
  panza = 0,
  triste = 0,
  feliz = 0,
}) => {
  const ciclo = t * vel;
  const rot = lerp(-Math.PI / 2, -0.08 + panza * 0.25, parada);
  const temb = tiembla * Math.sin(t * 55) * 0.005;
  const resp = Math.sin(t * 2.4) * 0.004;
  const pata = (f: number) => Math.sin(ciclo + f) * 0.7 * anda;
  const bote = anda * Math.abs(Math.sin(ciclo)) * 0.015 + feliz * Math.abs(Math.sin(t * 9)) * 0.03;
  return (
    <group position={[temb, bote, 0]}>
      {/* patas traseras */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.07, s * 0.032]} rotation={[0, 0, pata(s > 0 ? Math.PI : 0) - parada * 0.2]}>
          <P geo={esf(0.035, 18)} color={PIEL} scale={[1.1, 1.2, 0.8]} />
          <P geo={capsula(0.014, 0.045)} color={PIEL} position={[0, -0.045, 0]} />
          <P geo={esf(0.016, 12)} color={OSCURO} position={[0.012, -0.068, 0]} scale={[1.6, 0.6, 1]} />
        </group>
      ))}
      {/* cola: en parada hace de trípode */}
      <group position={[-0.02, 0.06, 0]} rotation={[0, 0, lerp(0.35, 0.95, parada) + Math.sin(t * 2) * 0.05]}>
        <P geo={geoColaS} color={PIEL} />
        <P geo={esf(0.008, 10)} color={OSCURO} position={[-0.2, -0.1, 0]} scale={[2, 1, 1]} />
      </group>
      {/* torso que gira desde la cadera */}
      <group position={[0, 0.07, 0]} rotation={[0, 0, rot]}>
        <P geo={capsula(0.048, 0.13, 24)} color={PIEL} position={[0, 0.1, 0]} scale={[1, 1 + resp * 3, 0.95]} />
        <P geo={capsula(0.038, 0.1, 20)} color={CLARO} position={[0.016, 0.1, 0]} scale={[1, 1, 0.85]} silueta={0} />
        {/* mancha oscura de la panza (panel solar) */}
        <P geo={esf(0.03, 18)} color={MANCHA} position={[0.04, 0.07, 0]} scale={[0.5, 1.3, 0.85]} silueta={0} />
        {/* rayas en el lomo */}
        {[0.04, 0.08, 0.12, 0.16].map((y, i) => (
          <P key={i} geo={capsula(0.006, 0.03)} color="#9c7a52" position={[-0.046, y, 0]} rotation={[Math.PI / 2, 0, 0]} silueta={0} linea={0} />
        ))}
        {/* brazos: cuelgan hacia el suelo */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.03, 0.17, s * 0.032]} rotation={[0, 0, -rot - Math.PI / 2 * (1 - parada) * 0 + lerp(0, 0.7, parada) + pata(s > 0 ? 0 : Math.PI) + (grita > 0 ? -0.6 : 0)]}>
            <P geo={capsula(0.012, 0.05)} color={PIEL} position={[0, -0.035, 0]} />
            <P geo={esf(0.013, 10)} color={OSCURO} position={[0.004, -0.065, 0]} scale={[1.3, 0.7, 1]} />
          </group>
        ))}
        {/* cabeza: siempre mirando al frente */}
        <group position={[0, 0.25, 0]} rotation={[mira * 0.4, mira * 0.6, -rot - 0.06 - triste * 0.3]}>
          <P geo={esf(0.045, 30)} color={CLARO} scale={[1.05, 0.95, 0.95]} />
          <P geo={esf(0.03, 20)} color={CLARO} position={[0.05, -0.012, 0]} scale={[1.5, 0.75, 0.8]} />
          <P geo={esf(0.011, 12)} color="#1d1714" position={[0.095, -0.006, 0]} scale={[0.9, 0.8, 1.2]} />
          {grita > 0.05 && <P geo={esf(0.015, 12)} color="#7a2f34" position={[0.07, -0.03, 0]} scale={[1, grita, 1]} silueta={0} />}
          {/* antifaz oscuro + ojos */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.03, 0.01, s * 0.03]} rotation={[0, s * -0.6, 0]}>
              <P geo={esf(0.019, 18)} color={OSCURO} scale={[0.6, 1, 1.15]} silueta={0} />
              <P geo={esf(0.012, 14)} color="#120d0b" position={[0.007, 0.002, 0]} scale={[0.6, 1, 1]} silueta={0} />
              <P geo={esf(0.0045, 8)} color="#ffffff" position={[0.013, 0.006, s * 0.002]} silueta={0} sombra={false} />
            </group>
          ))}
          {/* orejitas */}
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.014, 12)} color={OSCURO} position={[-0.012, 0.02, s * 0.044]} scale={[0.6, 1, 0.5]} />
          ))}
          {feliz > 0.05 && [-1, 1].map((s) => <P key={s} geo={capsula(0.003, 0.012)} color="#1d1714" position={[0.04, 0.015, s * 0.031]} rotation={[0, s * -0.6, Math.PI / 2]} silueta={0} />)}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const CajaCarton: React.FC = () => (
  <group>
    <P geo={cajaR(0.5, 0.3, 0.4, 0.015)} color="#c8975e" position={[0, 0.15, 0]} />
    <P geo={cajaR(0.46, 0.02, 0.36, 0.01)} color="#ffffff" mapa={texTela('#e9a6b0', '#ffffff', 'lunares', [2, 2])} position={[0, 0.29, 0]} />
    <P geo={cajaR(0.5, 0.012, 0.2, 0.004)} color="#b9874f" position={[0, 0.31, 0.27]} rotation={[0.9, 0, 0]} />
    <P geo={cajaR(0.5, 0.012, 0.2, 0.004)} color="#b9874f" position={[0, 0.31, -0.27]} rotation={[-0.9, 0, 0]} />
  </group>
);
/** Lámpara de calor (pinza con foco rojo). */
const LamparaCalor: React.FC<{encendida: number}> = ({encendida}) => (
  <group>
    <P geo={cil(0.012, 0.012, 0.75, 12)} color="#8a8f98" position={[0, 0.375, 0]} />
    <P geo={cil(0.08, 0.09, 0.02, 24)} color="#6c7078" position={[0, 0.01, 0]} />
    <group position={[0.12, 0.74, 0]} rotation={[0, 0, -0.9]}>
      <P geo={cil(0.04, 0.12, 0.13, 28, )} color="#b9bec6" position={[0, -0.06, 0]} />
      <mesh position={[0, -0.12, 0]}>
        <sphereGeometry args={[0.055, 20, 14]} />
        <meshBasicMaterial color={encendida > 0.5 ? '#ff7a4a' : '#e8d8c8'} toneMapped={false} />
      </mesh>
    </group>
  </group>
);
const Aguila: React.FC<{t: number}> = ({t}) => {
  const a = Math.sin(t * 6) * 0.35;
  return (
    <group>
      <P geo={capsula(0.06, 0.22)} color="#5a3c28" rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.06, 16)} color="#f4efe6" position={[0.2, 0.02, 0]} />
      <P geo={G('pico', () => new THREE.ConeGeometry(0.02, 0.05, 10))} color="#f2c040" position={[0.26, 0.0, 0]} rotation={[0, 0, -Math.PI / 2]} />
      {[-1, 1].map((s) => (
        <P key={s} geo={cajaR(0.22, 0.015, 0.4, 0.007)} color="#4a3020" position={[0, 0.02, s * 0.2]} rotation={[s * a, 0, 0]} />
      ))}
      <P geo={cajaR(0.14, 0.012, 0.14, 0.006)} color="#4a3020" position={[-0.18, 0, 0]} />
    </group>
  );
};
const Escorpion: React.FC<{t: number}> = ({t}) => (
  <group>
    <P geo={esf(0.03, 14)} color="#7a5230" scale={[1.6, 0.5, 1]} position={[0, 0.015, 0]} />
    <P geo={G('cola-esc', () => tuboAhusado([new THREE.Vector3(-0.04, 0.02, 0), new THREE.Vector3(-0.08, 0.06, 0), new THREE.Vector3(-0.06, 0.11, 0), new THREE.Vector3(-0.01, 0.12, 0)], (u) => 0.012 * (1 - u * 0.6), 24, 10))} color="#7a5230" rotation={[0, 0, Math.sin(t * 4) * 0.08]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.016, 10)} color="#7a5230" position={[0.06, 0.012, s * 0.035]} scale={[1.4, 0.6, 0.8]} />
    ))}
    {[-0.02, 0, 0.02].map((x) => [-1, 1].map((s) => <P key={`${x}${s}`} geo={capsula(0.003, 0.03)} color="#5a3a20" position={[x, 0.01, s * 0.03]} rotation={[s * 1.1, 0, 0]} silueta={0.5} />))}
  </group>
);
const Escarabajo: React.FC = () => (
  <group>
    <P geo={esf(0.022, 14)} color="#2f4a3a" scale={[1.3, 0.6, 1]} position={[0, 0.012, 0]} />
    <P geo={esf(0.01, 10)} color="#1e2a22" position={[0.028, 0.01, 0]} />
  </group>
);
const Gusano: React.FC<{t: number}> = ({t}) => (
  <P geo={G('gusano', () => tuboAhusado([new THREE.Vector3(0, 0.008, 0), new THREE.Vector3(0.03, 0.012, 0.015), new THREE.Vector3(0.06, 0.008, -0.01), new THREE.Vector3(0.09, 0.01, 0.005)], (u) => 0.008 * (1 - Math.abs(u - 0.5)), 24, 10))} color="#e48a8a" rotation={[0, Math.sin(t * 3) * 0.3, 0]} />
);
const Brazo: React.FC<{hasta: [number, number, number]; o: number}> = ({hasta, o}) => {
  if (o <= 0.01) return null;
  return (
    <group position={hasta} rotation={[0, 0.5, 0]}>
      <P geo={capsula(0.045, 0.5)} color="#f0b694" position={[0.32, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={capsula(0.05, 0.2)} color="#e2c48c" position={[0.62, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.055, 16)} color="#f0b694" position={[0.04, 0.01, 0]} scale={[1.2, 0.8, 1]} />
    </group>
  );
};
const Monticulo: React.FC = () => (
  <group>
    <P geo={esf(0.25, 30)} color="#e6b97c" scale={[1.4, 0.35, 1.2]} linea={0} />
    <mesh position={[0.05, 0.07, 0.14]} rotation={[-0.5, 0, 0]}>
      <circleGeometry args={[0.07, 24]} />
      <meshBasicMaterial color="#4a2e1a" />
    </mesh>
  </group>
);

// ---------- escena ----------
const TIO_X = -0.55;
const CAJA: [number, number, number] = [1.2, 0, -0.85];
type Tramo = 'tio' | 'caja' | 'ventana' | 'des' | 'lampara' | 'mancha' | 'solDes' | 'calor' | 'muerde' | 'grupo' | 'sola' | 'familia' | 'croquetas' | 'comida' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'caja';
  if (t < ev.es1 - 0.2) return 'ventana';
  if (t < ev.pero2 - 0.15) return 'des';
  if (t < ev.es2 - 0.2) return 'lampara';
  if (t < ev.manana - 0.3) return 'mancha';
  if (t < ev.necesita - 0.6) return 'solDes';
  if (t < ev.pero3 - 0.15) return 'calor';
  if (t < ev.es3 - 0.2) return 'muerde';
  if (t < ev.sola - 0.3) return 'grupo';
  if (t < ev.familia - 0.3) return 'sola';
  if (t < ev.pero4 - 0.15) return 'familia';
  if (t < ev.es4 - 0.2) return 'croquetas';
  if (t < ev.ahora - 0.2) return 'comida';
  return 'final';
};
const ES_DES = new Set<Tramo>(['des', 'solDes', 'grupo', 'familia', 'comida']);
const GRUPO: [number, number, number][] = [
  [-0.35, 0, 0.25],
  [0.3, 0, 0.3],
  [-0.15, 0, -0.1],
  [0.45, 0, -0.05],
  [0.05, 0, 0.5],
  [-0.55, 0, -0.05],
  [0.2, 0, -0.3],
];

const Escena: React.FC<{t: number}> = ({t}) => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const tr = tramo(t);
  const enDes = ES_DES.has(tr);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const conLamp = t > ev.necesita - 0.6;
  const s: React.ComponentProps<typeof Suricata> = {t, parada: 1};
  let sp: [number, number, number] = [CAJA[0], 0.3, CAJA[2]];
  let sry = -0.9;
  let visible = true;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let grupo = 0;
  let solMa = false;
  let sola = false;

  if (tr === 'tio') {
    const ff = V(TIO_X + 0.05, 1.62, 0.7);
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        [ev.bichito - 0.5, [ff.x + 0.3, ff.y + 0.02, ff.z + 1.05], [ff.x, ff.y - 0.06, ff.z], 30],
        [ev.guardia - 0.4, [ff.x + 0.2, ff.y + 0.12, ff.z + 0.95], [ff.x, ff.y, ff.z], 30],
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    s.mira = Math.sin(t * 1.6) * 0.8 * ventana(t, ev.mira - 0.3, ev.felicidades, 0.3);
  } else if (tr === 'caja') {
    sp = [CAJA[0], 0.2, CAJA[2]];
    const k = r(t, ev.pones - 0.3, 3);
    cam = {pos: V(lerp(1.55, 1.65, k), lerp(0.95, 0.85, k), lerp(0.4, 0.2, k)), obj: V(CAJA[0], 0.3, CAJA[2]), fov: 38};
  } else if (tr === 'ventana') {
    sp = [0.6, 1.17, -1.82];
    sry = Math.PI / 2;
    s.mira = Math.sin(t * 0.8) * 0.3;
    const k = r(t, ev.pero1, 3.5);
    cam = {pos: V(lerp(1.3, 1.1, k), lerp(1.35, 1.3, k), lerp(-0.6, -0.9, k)), obj: V(0.62, 1.3, -1.85), fov: 38};
  } else if (tr === 'des') {
    sp = [DES + 0.0, 0.08, 0.2];
    sry = -0.8;
    grupo = 1 - r(t, ev.corren - 0.1, 0.8);
    s.grita = t > ev.grita - 0.1 && t < ev.corren + 0.4 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 0;
    s.mira = Math.sin(t * 1.1) * 0.9;
    if (t > ev.aguila - 0.6) {
      const u = (t - ev.aguila + 0.6) / 4.5;
      extra = (
        <group position={[DES + 1.6 - u * 3.2, 1.0 - u * 0.15, -0.9]} rotation={[0.25, Math.PI, 0]} scale={0.8}>
          <Aguila t={t} />
        </group>
      );
    }
    cam = poseCamara(
      t,
      [
        [ev.es1, [DES + 0.9, 0.7, 1.9], [DES, 0.25, 0.1], 40],
        [ev.aguila - 0.5, [DES + 0.5, 0.35, 1.5], [DES + 0.25, 0.75, -0.6], 48],
        [ev.raro - 0.3, [DES + 0.7, 0.5, 1.5], [DES + 0.0, 0.32, 0.2], 38],
        [ev.corren - 0.3, [DES + 1.0, 0.9, 2.1], [DES, 0.15, 0.1], 42],
      ],
      0.8,
    );
  } else if (tr === 'lampara') {
    sp = [1.95, 0.02, -0.72];
    sry = -0.41;
    s.panza = 1;
    cam = {pos: V(1.55, 0.85, 0.55), obj: V(2.2, 0.38, -0.62), fov: 58};
  } else if (tr === 'mancha') {
    sp = [1.95, 0.02, -0.72];
    sry = -0.5;
    s.panza = 1;
    cam = {pos: V(2.3, 0.32, -0.15), obj: V(1.97, 0.24, -0.7), fov: 32};
  } else if (tr === 'solDes') {
    solMa = true;
    sp = [DES, 0.08, 0.2];
    sry = 0.9;
    s.panza = 1;
    grupo = 1;
    cam = {pos: V(DES + 1.2, 0.55, 1.4), obj: V(DES + 0.1, 0.32, 0.0), fov: 42};
  } else if (tr === 'calor') {
    sp = [CAJA[0], 0.2, CAJA[2]];
    sry = -0.4;
    s.panza = 1;
    s.feliz = r(t, ev.sol2 - 0.3, 0.3);
    cam = {pos: V(1.85, 0.95, 0.2), obj: V(1.05, 0.5, -0.9), fov: 42};
  } else if (tr === 'muerde') {
    sp = [CAJA[0], 0.2, CAJA[2]];
    sry = -0.6;
    s.grita = t > ev.muerde - 0.1 ? 0.5 : 0;
    s.tiembla = 0.4;
    extra = <Brazo hasta={[CAJA[0] + 0.14, 0.45, CAJA[2] + 0.12]} o={r(t, ev.pero3, 0.4)} />;
    cam = {pos: V(1.85, 0.75, -0.2), obj: V(1.3, 0.42, -0.8), fov: 38};
  } else if (tr === 'grupo' || tr === 'familia') {
    sp = [DES, 0.08, 0.2];
    sry = -0.8;
    grupo = 1;
    s.feliz = tr === 'familia' ? 1 : 0;
    cam = {pos: V(DES + 0.8, 0.75, 2.1), obj: V(DES, 0.2, 0.15), fov: 44};
  } else if (tr === 'sola') {
    sola = true;
    sp = [CAJA[0], 0.2, CAJA[2]];
    sry = -0.8;
    s.tiembla = 1;
    s.triste = 0.7;
    s.grita = t > ev.muerde2 - 0.1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 14)) : 0;
    cam = {pos: V(1.75, 0.7, -0.15), obj: V(1.22, 0.4, -0.85), fov: 36};
  } else if (tr === 'croquetas') {
    sp = [1.62, 0.02, -0.05];
    sry = -0.9;
    s.parada = 0.6;
    s.triste = 1;
    cam = {pos: V(2.25, 0.65, 0.6), obj: V(1.68, 0.2, -0.25), fov: 40};
  } else if (tr === 'comida') {
    sp = [DES - 0.1, 0.0, 0.3];
    sry = -0.7;
    s.parada = t < ev.pica - 0.2 ? 0.4 : 1;
    s.tiembla = ventana(t, ev.pica - 0.2, ev.aguanta, 0.2);
    s.feliz = r(t, ev.aguanta - 0.1, 0.3);
    extra = (
      <group position={[DES, 0, 0]}>
        <group position={[0.15, 0, 0.6]} scale={r(t, ev.escarabajos - 0.2, 0.3) * 1.3}>
          <Escarabajo />
        </group>
        <group position={[0.35, 0, 0.42]} scale={r(t, ev.gusanos - 0.2, 0.3) * 1.3}>
          <Gusano t={t} />
        </group>
        <group position={[0.28, 0, 0.72]} rotation={[0, 2.4, 0]} scale={r(t, ev.escorpiones - 0.2, 0.3) * 1.4}>
          <Escorpion t={t} />
        </group>
        <group position={[-0.05, 0, 0.7]} scale={0}>
          <Grillo t={t} />
        </group>
      </group>
    );
    cam = {pos: V(DES + 0.35, 0.75, 1.95), obj: V(DES + 0.12, 0.2, 0.45), fov: 40};
  } else {
    const guarda = t > ev.guardia3 - 0.4;
    sp = guarda ? [0.6, 1.17, -1.82] : [CAJA[0], 0.2, CAJA[2]];
    sry = guarda ? Math.PI / 2 - 0.4 : -0.7;
    s.feliz = guarda ? 0 : r(t, ev.feliz - 0.3, 0.3);
    s.mira = guarda ? Math.sin(t * 1.2) * 0.6 : 0;
    cam = guarda ? {pos: V(1.4, 1.4, -0.45), obj: V(0.62, 1.32, -1.85), fov: 40} : {pos: V(1.95, 0.85, 0.1), obj: V(1.3, 0.42, -0.85), fov: 40};
    if (t > ev.aguilas - 0.6) {
      extra = (
        <group position={[0.85, 1.35, -2.25]} rotation={[0, -Math.PI / 2, 0]} scale={0.35}>
          <Aguila t={t * 0.2} />
        </group>
      );
    }
  }
  void visible;

  const luz = enDes ? (
    <LucesSuaves area={4} centro={[DES, 0.3, 0]} dir={solMa ? [1, 0.45, 0.3] : [0.6, 1, -0.4]} sol={1.35} cielo={2.3} tono={solMa ? '#ffd9a8' : '#fff0d2'} />
  ) : (
    <LucesSuaves area={3.8} centro={[-0.2, 0.6, -0.5]} dir={[-0.45, 1, 0.6]} sol={1.15} cielo={2.35} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enDes ? 0.6 : 0.3} fuerza={0.35} />
      {!enDes && <Sala t={t} noche={0} e={{}} sinCama sinComida={tr !== 'croquetas'} />}
      {!enDes && (
        <group position={CAJA}>
          <CajaCarton />
        </group>
      )}
      {!enDes && conLamp && (
        <group position={[CAJA[0] - 0.4, 0, CAJA[2] - 0.15]}>
          <LamparaCalor encendida={1} />
        </group>
      )}
      {!enDes && (tr === 'lampara' || tr === 'mancha') && (
        <group position={[2.45, 0, -0.5]} rotation={[0, Math.PI * 0.8, 0]}>
          <LamparaCalor encendida={0} />
        </group>
      )}
      {enDes && <Desierto t={t} noche={0} sinMadriguera />}
      {enDes && (
        <group position={[DES, 0, 0]}>
          <Monticulo />
          {[
            [-0.6, 0, -0.5],
            [0.7, 0, -0.4],
          ].map((p, i) => (
            <group key={i} position={p as [number, number, number]} scale={0.7}>
              <Monticulo />
            </group>
          ))}
        </group>
      )}
      {enDes && solMa && (
        <mesh position={[DES + 8, 1.6, -3]}>
          <circleGeometry args={[0.9, 40]} />
          <meshBasicMaterial color="#ffd27a" toneMapped={false} />
        </mesh>
      )}
      {enDes &&
        grupo > 0 &&
        GRUPO.map((g, i) => {
          const hunde = tr === 'des' ? r(t, ev.corren - 0.1 + i * 0.08, 0.5) : 0;
          if (hunde > 0.98) return null;
          return (
            <group key={i} position={[DES + g[0], -hunde * 0.3, g[2]]} rotation={[0, -0.8 + (solMa ? 1.7 : 0) + rnd(i) * 0.6 - 0.3, 0]}>
              <Suricata t={t + i * 0.7} parada={solMa || tr === 'familia' ? 1 : rnd(i + 3) > 0.5 ? 1 : 0} panza={solMa ? 1 : 0} feliz={tr === 'familia' ? 1 : 0} mira={Math.sin(t + i) * 0.4} />
            </group>
          );
        })}
      {tr === 'familia' &&
        [
          [-0.12, 0, 0.26],
          [0.12, 0, 0.3],
        ].map((g, i) => (
          <group key={`f${i}`} position={[DES + g[0], 0.08, g[2]]} rotation={[0, -0.8, 0]}>
            <Suricata t={t + i} parada={1} feliz={1} />
          </group>
        ))}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.4, 0.6]} rotation={[0, -Math.PI / 2 + 0.5, 0]} scale={1.3}>
            <Suricata t={t} parada={1} mira={s.mira} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={sp} rotation={[0, sry, 0]} scale={1.3}>
          <Suricata {...s} />
        </group>
      )}
      {(s.grita ?? 0) > 0 && !enMano && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[sp[0] + 0.12 + i * 0.08, sp[1] + 0.45, sp[2] + 0.1]} escala={[0.07, 0.14]} o={1} rot={-1.2} />)}
      {sola && <Sprite tex={texOndas()} pos={[sp[0], sp[1] + 0.55, sp[2]]} escala={[0.08, 0.12]} o={0.9} />}
      {tr === 'croquetas' && (
        <group position={[1.75, 0.02, -0.45]}>
          <Cuenco />
        </group>
      )}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  suricata: (
    <g>
      <ellipse cx={50} cy={64} rx={14} ry={24} fill="#c9a578" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={30} rx={14} ry={13} fill="#ecdcbf" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={44} cy={29} rx={4} ry={5} fill="#3a2a20" />
      <ellipse cx={56} cy={29} rx={4} ry={5} fill="#3a2a20" />
      <circle cx={50} cy={36} r={3} fill="#16171c" />
    </g>
  ),
  guardia: (
    <g>
      <path d="M50 12 L80 24 C80 56 66 76 50 88 C34 76 20 56 20 24Z" fill="#5a8ad8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M36 48 L46 58 L66 38" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  aguila: (
    <g>
      <path d="M10 46 C30 30 40 40 50 46 C60 40 70 30 90 46 C72 46 62 54 50 60 C38 54 28 46 10 46Z" fill="#5a3c28" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={44} r={7} fill="#f4efe6" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  esconder: (
    <g>
      <path d="M10 76 C30 50 70 50 90 76Z" fill="#e6b97c" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={70} rx={16} ry={8} fill="#4a2e1a" />
      <path d="M50 20 L50 52 M40 42 L50 52 L60 42" stroke="#16171c" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  ),
  panelSolar: (
    <g>
      <rect x={18} y={30} width={64} height={40} rx={4} fill="#3a5aa8" stroke="#16171c" strokeWidth={4} transform="skewX(-10)" />
      <path d="M30 30 L26 70 M46 30 L42 70 M62 30 L58 70 M18 50 L80 50" stroke="#9fc0ff" strokeWidth={2} transform="skewX(-10)" />
    </g>
  ),
  manchaPanza: (
    <g>
      <ellipse cx={50} cy={50} rx={26} ry={36} fill="#ecdcbf" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={58} rx={12} ry={18} fill="#6e5240" />
    </g>
  ),
  focoRojo: (
    <g>
      <path d="M30 20 L70 20 L80 48 L20 48Z" fill="#b9bec6" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={56} r={18} fill="#ff7a4a" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  mordida: (
    <g>
      <path d="M20 40 C20 20 80 20 80 40 L80 46 L20 46Z" fill="#f4efe6" stroke="#16171c" strokeWidth={4} />
      <path d="M26 46 L32 58 L38 46 L44 58 L50 46 L56 58 L62 46 L68 58 L74 46" fill="#fff" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  escorpion: (
    <g>
      <ellipse cx={46} cy={66} rx={20} ry={10} fill="#7a5230" stroke="#16171c" strokeWidth={4} />
      <path d="M30 64 C14 50 20 24 40 22 C48 22 50 30 44 34" fill="none" stroke="#7a5230" strokeWidth={9} strokeLinecap="round" />
      <path d="M30 64 C14 50 20 24 40 22 C48 22 50 30 44 34" fill="none" stroke="#16171c" strokeWidth={2} strokeLinecap="round" />
      <circle cx={72} cy={60} r={7} fill="#7a5230" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  escarabajo: (
    <g>
      <ellipse cx={50} cy={54} rx={22} ry={28} fill="#2f4a3a" stroke="#16171c" strokeWidth={4} />
      <path d="M50 28 L50 82" stroke="#16171c" strokeWidth={3} />
      <circle cx={50} cy={24} r={9} fill="#1e2a22" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.sudafrica - 0.05, 'hoja', 'Sudáfrica'],
  [ev.patas - 0.05, 'suricata', 'en dos patas'],
  [ev.suricata - 0.05, 'suricata', 'suricata', 'ok', ev.suricata + 0.2],
  [ev.caja - 0.05, 'caja', 'una caja'],
  [ev.horas - 0.05, 'reloj', 'horas parada'],
  [ev.guardia2 - 0.05, 'guardia', 'de guardia'],
  [ev.grita - 0.05, 'grito', 'grita'],
  [ev.cuidarte - 0.15, 'corazon', 'te cuida', 'ok', ev.cuidarte + 0.1],
  [ev.panza - 0.05, 'manchaPanza', 'la panza'],
  [ev.mancha - 0.05, 'manchaPanza', 'mancha oscura'],
  [ev.sol - 0.05, 'sol', 'se para al sol'],
  [ev.lampara2 - 0.05, 'focoRojo', 'lámpara de calor', 'ok', ev.sol2],
  [ev.muerde - 0.05, 'mordida', 'te muerde', 'no', ev.suelta],
  [ev.grupos - 0.05, 'grupo', 'grupos de hasta 40'],
  [ev.estresada - 0.05, 'mordida', 'estresada muerde', 'no', ev.muerde2],
  [ev.croquetas - 0.05, 'pellet', 'croquetas', 'no', ev.croquetas + 0.4],
  [ev.escarabajos - 0.05, 'escarabajo', 'escarabajos'],
  [ev.escorpiones - 0.05, 'escorpion', 'escorpiones'],
  [ev.feliz - 0.15, 'suricata', 'suricata feliz', 'ok', ev.feliz + 0.1],
];
const DER: Ic[] = [
  [ev.bichito - 0.05, 'pata', 'bichito flaco'],
  [ev.felicidades + 0.3, '', ''],
  [ev.mantita - 0.05, 'cama', 'una mantita', 'ok', ev.listo],
  [ev.ventana - 0.05, 'ventana', 'mira la ventana'],
  [ev.aguila - 0.05, 'aguila', 'que no venga un águila'],
  [ev.esconderse - 0.05, 'esconder', 'todas se esconden'],
  [ev.lampara - 0.05, 'lampara', 'contra la lámpara'],
  [ev.pelo - 0.05, 'manchaPanza', 'sin pelo'],
  [ev.panel - 0.05, 'panelSolar', 'panel solar'],
  [ev.sol2 - 0.15, 'sol', 'su sol', 'ok', ev.sol2 + 0.1],
  [ev.sola - 0.05, 'triste', 'sola se estresa', 'no', ev.estresa],
  [ev.familia - 0.15, 'corazon', 'su familia', 'ok', ev.familia + 0.1],
  [ev.gusanos - 0.05, 'gusano', 'gusanos'],
  [ev.pica - 0.05, 'gota', 'le pica el veneno'],
  [ev.aguanta - 0.05, 'feliz', 'aguanta', 'ok', ev.aguanta + 0.3],
  [ev.guardia3 - 0.05, 'guardia', 'sigue de guardia'],
  [ev.aguilas - 0.1, 'aguila', 'sin águilas'],
];

const ROJAS = new Set([
  'sudáfrica', 'bichito', 'flaco', 'patas', 'guardia', 'seguridad', 'felicidades', 'suricata', 'caja', 'mantita', 'listo', 'horas', 'parada', 'ventana', 'desierto', 'águila', 'grita', 'esconderse', 'cuidarte',
  'panza', 'lámpara', 'mancha', 'oscura', 'pelo', 'sol', 'panel', 'solar', 'calor', 'muerde', 'suelta', 'grupos', '40', 'sola', 'estresa', 'estresada', 'familia', 'croquetas', 'escarabajos', 'gusanos', 'escorpiones', 'veneno', 'aguanta', 'feliz', 'águilas',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const SuricataVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enDes = ES_DES.has(tr);
  const fondo = enDes ? (tr === 'solDes' ? 'linear-gradient(#f6b98a, #ffe3b8 70%)' : 'linear-gradient(#7ec4ef, #f6dcb0 75%)') : '#cdd6de';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.aguilas + 0.2} texto="GUARDIA" sub="de tiempo completo" color="#5a8ad8" />
      <Audio src={staticFile('suricata/voz.wav')} />
      <Audio src={staticFile('suricata/musica.wav')} />
    </AbsoluteFill>
  );
};
