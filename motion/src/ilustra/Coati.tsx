import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/coati.json';
import {Camara, G, P, Pose, canvasTex, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, Cuenco, LucesSuaves, PostAO, Tio2, cajaR, capsula} from './acabado';
import {tele} from './Fenec';
import {Patio, PUERTA_X} from './Capibara';
import {Dragon} from './Dragon';
import {Tarantula} from './Tarantula';
import {SEL, Selva} from './selva';

export const DURACION_COATI = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  argentina: T('argentina'),
  hocico: T('hocico', 1),
  aspiradora: T('aspiradora'),
  cola: T('cola', 1),
  anillos: T('anillos'),
  antena: T('antena'),
  felicidades: T('felicidades'),
  coati: T('coatí', 1),
  pones: T('pones'),
  patio: T('patio'),
  croquetas: T('croquetas', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  cajones: T('cajones'),
  abiertos: T('abiertos'),
  basura: T('basura'),
  piso: T('piso'),
  es1: T('hocico', 2) - 0.6,
  detector: T('detector'),
  huecos: T('huecos'),
  insectos: T('insectos'),
  frutas: T('frutas'),
  garras: T('garras'),
  abre: T('abre'),
  comida: T('comida'),
  pero2: T('pero', 2),
  cola2: T('cola', 2),
  parada: T('parada', 2),
  es2: T('selva') - 0.5,
  grupos: T('grupos'),
  vegetacion: T('vegetación'),
  levantada: T('levantada'),
  bandera: T('bandera'),
  familia: T('familia'),
  pero3: T('pero', 3),
  croquetas2: T('croquetas', 2),
  es3: T('naturaleza') - 0.4,
  escarabajos: T('escarabajos'),
  aranas: T('arañas'),
  lagartijas: T('lagartijas'),
  huevos: T('huevos'),
  fruta: T('fruta'),
  variedad: T('variedad'),
  pero4: T('pero', 4),
  grande: T('grande', 1),
  muerde: T('muerde'),
  es4: T('crecen') - 0.5,
  machos: T('machos'),
  solitarios: T('solitarios'),
  territorio: T('territorio'),
  colmillos: T('colmillos'),
  perro: T('perro'),
  chiquito: T('chiquito'),
  juego: T('juego'),
  grande2: T('grande', 2),
  pelea: T('pelea'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  pero5: T('pero', 5),
  libertad: T('libertad'),
};

// ---------- coatí ----------
const PELO = '#a8744a';
const OSC = '#5a3a26';
const CLARO = '#e6d2b2';
let _anillos: THREE.CanvasTexture | null = null;
const texAnillos = () =>
  (_anillos ??= canvasTex(
    256,
    32,
    (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#d9b88a' : '#4a3020';
        g.fillRect(i * 32, 0, 32, 32);
      }
    },
    [2.5, 1],
  ));
const geoCola = G('coCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.03, 0.08, 0), new THREE.Vector3(-0.035, 0.18, 0), new THREE.Vector3(-0.02, 0.28, 0), new THREE.Vector3(0.01, 0.34, 0)],
    (u) => lerp(0.026, 0.012, u),
    40,
    12,
  ),
);
const geoHocico = G('coHoc', () =>
  tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.04, -0.008, 0), new THREE.Vector3(0.08, -0.01, 0), new THREE.Vector3(0.105, 0.0, 0)], (u) => lerp(0.022, 0.01, u), 20, 12),
);

/** Coatí mirando a +X, patas en y=0. */
export const Coati: React.FC<{
  t: number;
  anda?: number;
  olfatea?: number;
  cava?: number;
  muerde?: number;
  feliz?: number;
  triste?: number;
  enojo?: number;
  cola?: number;
}> = ({t, anda = 0, olfatea = 0, cava = 0, muerde = 0, feliz = 0, triste = 0, enojo = 0, cola = 1}) => {
  const cic = t * 10;
  const pata = (f: number) => Math.sin(cic + f) * 0.6 * anda + (f === 0 ? cava * Math.sin(t * 18) * 0.7 : 0);
  const bote = anda * Math.abs(Math.sin(cic)) * 0.006 + feliz * Math.abs(Math.sin(t * 7)) * 0.01;
  const hoc = olfatea * Math.sin(t * 9) * 0.25;
  const baja = olfatea * 0.35 + cava * 0.3 + triste * 0.2;
  return (
    <group position={[enojo * Math.sin(t * 40) * 0.002, bote, 0]}>
      {/* patas */}
      {[
        [0.08, 1, 0],
        [0.08, -1, Math.PI],
        [-0.07, 1, Math.PI],
        [-0.07, -1, 0],
      ].map(([x, s, f], i) => (
        <group key={i} position={[x, 0.075, s * 0.035]} rotation={[0, 0, pata(f)]}>
          <P geo={capsula(0.016, 0.05)} color={OSC} position={[0, -0.04, 0]} />
          <P geo={esf(0.015, 10)} color={OSC} position={[0.008, -0.07, 0]} scale={[1.5, 0.5, 1]} />
          {[-1, 0, 1].map((k) => (
            <P key={k} geo={G('garra', () => new THREE.ConeGeometry(0.003, 0.014, 5))} color="#efe6d6" position={[0.028, -0.072, k * 0.006]} rotation={[0, 0, -Math.PI / 2]} silueta={0.4} linea={0} />
          ))}
        </group>
      ))}
      {/* cuerpo */}
      <P geo={capsula(0.055, 0.16, 22)} color={PELO} position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.9]} />
      <P geo={capsula(0.042, 0.13, 18)} color={CLARO} position={[0.01, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]} silueta={0} />
      {/* cola anillada, parada como antena */}
      <group position={[-0.12, 0.12, 0]} rotation={[Math.sin(t * 2.2) * 0.08, 0, lerp(1.3, 0.15, cola) + Math.sin(t * 1.7) * 0.05]}>
        <P geo={geoCola} color="#ffffff" mapa={texAnillos()} />
      </group>
      {/* cabeza */}
      <group position={[0.14, 0.13, 0]} rotation={[0, hoc * 0.5, -baja]}>
        <P geo={esf(0.045, 24)} color={PELO} scale={[1.15, 0.92, 0.95]} />
        {/* antifaz claro alrededor de los ojos */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.03, 0.012, s * 0.026]}>
            <P geo={esf(0.014, 12)} color={CLARO} scale={[0.7, 1, 1]} silueta={0} linea={0} />
            <P geo={esf(0.0075, 10)} color="#1a120c" position={[0.006, 0.0, s * 0.002]} scale={[0.7, 1, 1]} silueta={0.4} />
            <P geo={esf(0.0022, 6)} color="#ffffff" position={[0.009, 0.003, s * 0.002]} silueta={0} linea={0} sombra={false} />
            {enojo > 0.5 && <P geo={capsula(0.0025, 0.014)} color={OSC} position={[0.004, 0.014, 0]} rotation={[0, 0, Math.PI / 2 + s * 0.4]} silueta={0} linea={0} />}
          </group>
        ))}
        {/* orejitas */}
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.014, 10)} color={OSC} position={[-0.015, 0.04, s * 0.03]} scale={[0.5, 1, 0.9]} />
        ))}
        {/* hocico largo tipo aspiradora */}
        <group position={[0.04, -0.01, 0]} rotation={[0, hoc, 0.1 + olfatea * Math.sin(t * 12) * 0.12]}>
          <P geo={geoHocico} color={OSC} />
          <P geo={esf(0.011, 10)} color="#1a120c" position={[0.106, 0.0, 0]} scale={[0.7, 0.9, 1]} />
        </group>
        {muerde > 0.05 && (
          <group position={[0.05, -0.03, 0]}>
            <P geo={esf(0.018, 10)} color="#8a2f30" scale={[1.4, muerde, 0.8]} silueta={0} />
            {[-1, 1].map((s) => (
              <P key={s} geo={G('colmilloCo', () => new THREE.ConeGeometry(0.004, 0.016, 6))} color="#ffffff" position={[0.012, 0.01, s * 0.009]} rotation={[0, 0, Math.PI]} silueta={0.4} />
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

// ---------- utilería ----------
const MUEBLE: [number, number, number] = [-2.45, 0, -1.55];
const MuebleJardin: React.FC<{abre: number}> = ({abre}) => (
  <group position={MUEBLE}>
    <P geo={cajaR(0.8, 0.75, 0.4, 0.02)} color="#7fb0c8" position={[0, 0.375, 0]} />
    {[0, 1, 2].map((k) => (
      <group key={k} position={[0, 0.15 + k * 0.22, 0.18 + abre * (0.1 + (2 - k) * 0.05)]}>
        <P geo={cajaR(0.72, 0.18, 0.08, 0.012)} color="#8cbcd2" />
        <P geo={esf(0.016, 10)} color="#e7c35a" position={[0, 0, 0.045]} />
      </group>
    ))}
  </group>
);
const BASURA: [number, number, number] = [-1.75, 0, -1.6];
const Basura: React.FC<{cae: number}> = ({cae}) => (
  <group position={BASURA}>
    <group rotation={[cae * 1.45, 0, 0]} position={[0, 0, 0]}>
      <P geo={cil(0.16, 0.14, 0.42, 24)} color="#6a8a6a" position={[0, 0.21, 0]} />
      <P geo={cil(0.17, 0.17, 0.03, 24)} color="#5a7a5a" position={[0, 0.43 + cae * 0.1, cae * 0.1]} />
    </group>
    {cae > 0.5 &&
      Array.from({length: 9}, (_, i) => (
        <P key={i} geo={i % 3 === 0 ? esf(0.04, 10) : cajaR(0.07, 0.02, 0.05, 0.008)} color={['#f2f0e8', '#e0453a', '#7fbf4a', '#c8a070'][i % 4]} position={[(rnd(i) - 0.5) * 0.6, 0.02, 0.3 + rnd(i + 3) * 0.5]} rotation={[0, rnd(i) * 3, 0]} />
      ))}
  </group>
);
const Hueco: React.FC = () => (
  <group>
    <P geo={esf(0.14, 20)} color="#8a6a48" scale={[1.6, 0.4, 1.1]} linea={0} />
    <mesh position={[0.06, 0.04, 0.1]} rotation={[-0.6, 0.3, 0]}>
      <circleGeometry args={[0.045, 18]} />
      <meshBasicMaterial color="#2e1c12" />
    </mesh>
  </group>
);
const Caja: React.FC<{abre: number}> = ({abre}) => (
  <group>
    <P geo={cajaR(0.22, 0.14, 0.16, 0.01)} color="#c8975e" position={[0, 0.07, 0]} />
    <group position={[-0.11, 0.14, 0]} rotation={[0, 0, abre * 1.7]}>
      <P geo={cajaR(0.22, 0.012, 0.16, 0.004)} color="#b9874f" position={[0.11, 0.006, 0]} />
    </group>
  </group>
);
const PastoAlto: React.FC<{n: number; ancho: number}> = ({n, ancho}) => (
  <group>
    {Array.from({length: n}, (_, i) => (
      <P key={i} geo={capsula(0.01, 0.2 + rnd(i) * 0.08)} color={['#5f9e3a', '#4f8f3e', '#6aab50'][i % 3]} position={[(rnd(i + 3) - 0.5) * ancho, 0.12, (rnd(i + 8) - 0.5) * 0.4]} rotation={[(rnd(i + 1) - 0.5) * 0.4, 0, (rnd(i + 2) - 0.5) * 0.4]} linea={0} silueta={0.8} />
    ))}
  </group>
);
const Brazo: React.FC<{hasta: [number, number, number]; o: number; ry?: number}> = ({hasta, o, ry = -0.5}) => {
  if (o <= 0.01) return null;
  return (
    <group position={hasta} rotation={[0, ry, 0]}>
      <P geo={capsula(0.045, 0.5)} color="#f0b694" position={[0.32, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={capsula(0.05, 0.2)} color="#e2c48c" position={[0.62, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.055, 16)} color="#f0b694" position={[0.04, 0.01, 0]} scale={[1.2, 0.8, 1]} />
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
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ESC = 1.3;
const TIO_X = -0.55;
const CENTRO: V3 = [0.4, 0, -0.5];
const SUELO_SEL: V3 = [SEL + 0.4, 0, 0.3];

type Tramo = 'tio' | 'patio' | 'desorden' | 'detector' | 'cola' | 'selva' | 'croquetas' | 'variedad' | 'muerde' | 'territorio' | 'juego' | 'final' | 'libertad';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'patio';
  if (t < ev.es1) return 'desorden';
  if (t < ev.pero2 - 0.15) return 'detector';
  if (t < ev.es2) return 'cola';
  if (t < ev.pero3 - 0.15) return 'selva';
  if (t < ev.es3) return 'croquetas';
  if (t < ev.pero4 - 0.15) return 'variedad';
  if (t < ev.es4) return 'muerde';
  if (t < ev.chiquito - 0.5) return 'territorio';
  if (t < ev.ahora - 0.2) return 'juego';
  if (t < ev.pero5 - 0.2) return 'final';
  return 'libertad';
};
const EN_SELVA = new Set<Tramo>(['selva', 'variedad', 'territorio', 'libertad']);

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const c: React.ComponentProps<typeof Coati> = {t};
  let cp: V3 = CENTRO;
  let cry = -0.5;
  let esc = ESC;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let grupo = 0;
  const desorden = t > ev.cajones - 0.5 && !enSelva ? 1 : 0;
  const croq = tr === 'patio' || tr === 'croquetas';

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.02, 1.15, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.hocico - 0.5, mas(ff, [0.08, 0.02, 0]), 1.5, 0.4, 0.12, 30),
        orbP(ev.cola - 0.4, mas(ff, [-0.05, 0.15, 0]), 1.9, 0.3, 0.1, 30),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    c.olfatea = ventana(t, ev.hocico - 0.3, ev.cola - 0.3, 0.3);
  } else if (tr === 'patio') {
    cp = CENTRO;
    cry = -0.6;
    c.olfatea = 0.5;
    cam = orb(mas(CENTRO, [0.05, 0.15, 0]), lerp(1.6, 1.4, r(t, ev.pones, 3)), 0.3, 0.15, 38);
  } else if (tr === 'desorden') {
    cp = mas(BASURA, [0.1, 0, 0.55]);
    cry = -2.4;
    c.olfatea = 1;
    c.cava = 0.5;
    cam = poseCamara(t, [orbP(ev.pero1 - 0.15, [-2.1, 0.4, -1.2], 2.4, 0.6, 0.15, 42), orbP(ev.basura - 0.4, mas(BASURA, [0.05, 0.12, 0.4]), 1.5, 0.45, 0.2, 40)], 0.9);
  } else if (tr === 'detector') {
    const fase = t < ev.huecos - 0.5 ? 0 : t < ev.garras - 0.4 ? 1 : 2;
    const hueco: V3 = [0.9, 0, -0.3];
    const caja: V3 = [0.0, 0, -0.35];
    if (fase === 0) {
      cp = CENTRO;
      cry = -0.4;
      c.olfatea = 1;
      cam = orb(mas(CENTRO, [0.15, 0.13, 0]), 0.85, 0.75, 0.12, 34);
    } else if (fase === 1) {
      cp = mas(hueco, [-0.28, 0, 0.0]);
      cry = -0.25;
      c.olfatea = 1;
      cam = orb(mas(hueco, [-0.1, 0.12, 0]), 1.3, 0.45, 0.15, 38);
    } else {
      cp = mas(caja, [-0.3, 0, 0.02]);
      cry = 0;
      c.cava = 1;
      c.feliz = r(t, ev.comida - 0.3, 0.3);
      cam = orb(mas(caja, [-0.12, 0.12, 0]), 1.25, 0.35, 0.15, 38);
    }
    extra = (
      <>
        <group position={hueco}>
          <Hueco />
        </group>
        <group position={caja}>
          <Caja abre={r(t, ev.abre - 0.3, 0.5)} />
        </group>
        {fase === 1 &&
          [0, 1, 2].map((i) => (
            <group key={i} position={mas(hueco, [0.1 + i * 0.06, 0.0, 0.18])} scale={r(t, (i < 2 ? ev.insectos : ev.frutas) - 0.3, 0.3)}>
              <P geo={esf(i < 2 ? 0.012 : 0.028, 10)} color={i < 2 ? '#3a2a1a' : '#e0453a'} position={[0, 0.012, 0]} scale={i < 2 ? [1.5, 0.7, 1] : 1} />
            </group>
          ))}
      </>
    );
  } else if (tr === 'cola') {
    const u = r(t, ev.pero2, 2.8);
    cp = [lerp(-0.6, 0.9, u), 0, -0.3];
    cry = 0;
    c.anda = 1;
    cam = orb([lerp(-0.4, 0.7, u), 0.25, -0.3], 1.9, 0.35, 0.1, 40);
  } else if (tr === 'selva' || tr === 'libertad') {
    grupo = 1;
    const u = (t - ev.es2) * 0.12;
    cp = [SEL + 0.2 + u, 0, 0.35];
    cry = 0;
    c.anda = 1;
    if (tr === 'libertad') {
      const v = r(t, ev.pero5 - 0.2, 4);
      cp = [SEL + lerp(0.0, 1.2, v), 0, 0.35];
    }
    cam = tr === 'selva' ? poseCamara(t, [orbP(ev.es2, [cp[0] - 0.45, 0.25, 0.3], 2.4, 0.2, 0.22, 40), orbP(ev.levantada - 0.5, [cp[0] - 0.4, 0.35, 0.3], 2.0, 0.2, 0.15, 40), orbP(ev.familia - 0.6, [cp[0] - 0.45, 0.28, 0.3], 2.6, 0.25, 0.25, 42)], 1.0) : orb([SEL + 0.6, 0.3, 0.3], lerp(2.2, 3.2, r(t, ev.pero5, 4)), 0.2, 0.12, 40);
  } else if (tr === 'croquetas') {
    cp = CENTRO;
    cry = -0.5;
    c.triste = 1;
    c.cola = 0.6;
    cam = orb(mas(CENTRO, [0.1, 0.13, 0.05]), 1.2, 0.4, 0.18, 38);
  } else if (tr === 'variedad') {
    cp = SUELO_SEL;
    cry = -0.4;
    c.olfatea = t < ev.variedad - 0.3 ? 0.6 : 0;
    c.feliz = r(t, ev.variedad - 0.3, 0.3);
    const comidas: [number, React.ReactNode][] = [
      [ev.escarabajos, <P geo={esf(0.018, 10)} color="#2f4a3a" scale={[1.4, 0.6, 1]} position={[0, 0.01, 0]} />],
      [ev.aranas, <Tarantula t={t} anda={0.4} />],
      [ev.lagartijas, <group scale={0.45}><Dragon t={t} anda={0.5} /></group>],
      [ev.huevos, <group>{[0, 1, 2].map((k) => <P key={k} geo={esf(0.025, 12)} color="#fbf6ea" position={[k * 0.045, 0.03, (k % 2) * 0.03]} scale={[1, 1.3, 1]} />)}</group>],
      [ev.fruta, <group>{[0, 1].map((k) => <P key={k} geo={esf(0.035, 12)} color={k ? '#f2a03a' : '#e0453a'} position={[k * 0.06, 0.035, 0]} />)}</group>],
    ];
    extra = comidas.map(([tt, n], i) => (
      <group key={i} position={mas(SUELO_SEL, [0.22 + (i % 3) * 0.13, 0, -0.2 + Math.floor(i / 3) * 0.3 + (i % 2) * 0.08])} rotation={[0, i * 1.2, 0]} scale={r(t, tt - 0.3, 0.3) * (i === 1 ? 0.9 : 1)}>
        {n}
      </group>
    ));
    cam = orb(mas(SUELO_SEL, [0.25, 0.08, 0]), lerp(1.5, 1.35, r(t, ev.es3, 6)), 0.25, 0.25, 40);
  } else if (tr === 'muerde') {
    cp = CENTRO;
    cry = -0.3;
    esc = ESC * 1.35;
    c.muerde = t > ev.muerde - 0.2 ? 0.9 : 0;
    c.enojo = t > ev.muerde - 0.3 ? 1 : 0;
    extra = <Brazo hasta={mas(CENTRO, [0.42, 0.18, 0.15])} o={ventana(t, ev.pero4 + 0.2, ev.muerde + 0.5, 0.35)} />;
    cam = orb(mas(CENTRO, [0.25, 0.18, 0]), 1.4, 0.5, 0.15, 38);
  } else if (tr === 'territorio') {
    cp = SUELO_SEL;
    cry = -0.8;
    esc = ESC * 1.35;
    c.enojo = t > ev.territorio - 0.5 ? 1 : 0;
    c.muerde = t > ev.colmillos - 0.4 ? 0.8 + 0.2 * Math.sin(t * 8) : 0;
    cam = poseCamara(t, [orbP(ev.es4, mas(SUELO_SEL, [0, 0.2, 0]), 2.2, 0.3, 0.1, 40), orbP(ev.territorio - 0.5, mas(SUELO_SEL, [0.05, 0.18, 0]), 1.4, 0.5, 0.1, 38), orbP(ev.colmillos - 0.5, mas(SUELO_SEL, [0.2, 0.2, 0.08]), 1.1, 0.55, 0.06, 34)], 0.8);
  } else if (tr === 'juego') {
    const grande = t > ev.grande2 - 0.4;
    cp = CENTRO;
    cry = -0.3;
    esc = grande ? ESC * 1.35 : ESC * 0.7;
    c.feliz = grande ? 0 : 1;
    c.enojo = grande ? 1 : 0;
    c.muerde = grande ? 0.8 + 0.2 * Math.sin(t * 9) : 0;
    extra = <Brazo hasta={mas(CENTRO, [grande ? 0.45 : 0.3, 0.12, 0.15])} o={1} />;
    cam = orb(mas(CENTRO, [0.2, 0.15, 0]), 1.4, 0.5, 0.15, 38);
  } else {
    cp = CENTRO;
    cry = -0.6;
    c.feliz = r(t, ev.feliz - 0.3, 0.3);
    cam = orb(mas(CENTRO, [0.05, 0.15, 0]), lerp(1.5, 1.3, r(t, ev.ahora, 2.5)), 0.3, 0.15, 38);
  }

  const luz = enSelva ? (
    <LucesSuaves area={4} centro={[SEL + 0.4, 0.8, 0]} dir={[0.5, 1, 0.5]} sol={1.25} cielo={2.3} tono="#fff2d8" />
  ) : (
    <LucesSuaves area={4} centro={[-0.6, 0.4, -0.8]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';
  const GRUPO: V3[] = [
    [-0.45, 0, -0.08],
    [-0.85, 0, 0.06],
    [-1.25, 0, -0.04],
  ];

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.5} fuerza={0.35} />
      {!enSelva && <Patio t={t} pileta={false} marcas={[0, 0, 0]} />}
      {!enSelva && <MuebleJardin abre={desorden ? r(t, ev.cajones - 0.5, 0.6) : 0} />}
      {!enSelva && <Basura cae={desorden ? r(t, ev.basura - 0.5, 0.5) : 0} />}
      {!enSelva && croq && (
        <group position={mas(CENTRO, [0.32, 0, 0.18])}>
          <Cuenco />
        </group>
      )}
      {enSelva && <Selva t={t} noche={0} flor={0} colmena={0} />}
      {enSelva && (tr === 'selva' || tr === 'libertad') && (
        <group position={[SEL + 0.3, 0, 0.55]}>
          <PastoAlto n={60} ancho={3.4} />
        </group>
      )}
      {grupo > 0 &&
        GRUPO.map((g, i) => (
          <group key={i} position={mas(cp, g)} scale={ESC * (i === 2 ? 0.75 : 1)}>
            <Coati t={t + i * 0.4} anda={1} />
          </group>
        ))}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 0.98, 0.64]} rotation={[0, -0.45, 0]} scale={1.3}>
            <Coati {...c} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={cp} rotation={[0, cry, 0]} scale={esc}>
          <Coati {...c} />
        </group>
      )}
      {(c.enojo ?? 0) > 0.5 && !enMano && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[cp[0] + 0.2 + i * 0.07, cp[1] + 0.35, cp[2] + 0.1]} escala={[0.06, 0.12]} o={1} rot={-1.2} />)}
      {tr === 'detector' && t > ev.comida - 0.3 && [0, 1].map((i) => <Sprite key={i} tex={texEstrella()} pos={[0.0 + i * 0.1, 0.3, -0.25]} escala={[0.05, 0.05]} o={1} rot={t + i} />)}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  coati: (
    <g>
      <path d="M24 66 C14 40 16 20 26 14" fill="none" stroke="#4a3020" strokeWidth={9} strokeLinecap="round" strokeDasharray="7 7" />
      <ellipse cx={46} cy={66} rx={24} ry={14} fill="#a8744a" stroke="#16171c" strokeWidth={4} />
      <circle cx={66} cy={52} r={12} fill="#a8744a" stroke="#16171c" strokeWidth={4} />
      <path d="M74 54 L92 60" stroke="#5a3a26" strokeWidth={7} strokeLinecap="round" />
      <circle cx={68} cy={49} r={2.5} fill="#16171c" />
    </g>
  ),
  aspiradora: (
    <g>
      <rect x={14} y={50} width={40} height={30} rx={10} fill="#5a8ad8" stroke="#16171c" strokeWidth={4} />
      <path d="M54 60 C70 60 70 40 84 34" fill="none" stroke="#16171c" strokeWidth={6} strokeLinecap="round" />
      <circle cx={26} cy={82} r={6} fill="#16171c" />
      <circle cx={44} cy={82} r={6} fill="#16171c" />
    </g>
  ),
  antena: (
    <g>
      <path d="M50 90 L50 24" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
      <circle cx={50} cy={20} r={6} fill="#e0453a" stroke="#16171c" strokeWidth={3} />
      <path d="M30 12 C22 20 22 30 30 38 M70 12 C78 20 78 30 70 38" fill="none" stroke="#5fc1ff" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  basura: (
    <g>
      <path d="M26 30 L74 30 L68 86 L32 86Z" fill="#6a8a6a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <rect x={20} y={22} width={60} height={10} rx={3} fill="#5a7a5a" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  detector: (
    <g>
      <circle cx={42} cy={42} r={20} fill="#dff4fb" stroke="#16171c" strokeWidth={5} />
      <path d="M56 56 L82 82" stroke="#16171c" strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
  garras: (
    <g>
      <ellipse cx={46} cy={58} rx={24} ry={18} fill="#5a3a26" stroke="#16171c" strokeWidth={4} />
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M${62 + k * 2} ${46 + k * 10} L${84} ${42 + k * 12}`} stroke="#efe6d6" strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  ),
  bandera: (
    <g>
      <path d="M30 90 L30 12" stroke="#4a3020" strokeWidth={6} strokeLinecap="round" />
      <path d="M32 14 L80 24 L32 40Z" fill="#e0453a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  colmillos: (
    <g>
      <path d="M16 36 C30 22 70 22 84 36 L84 46 L16 46Z" fill="#8a2f30" stroke="#16171c" strokeWidth={4} />
      <path d="M28 46 L34 70 L40 46Z M60 46 L66 70 L72 46Z" fill="#fff" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  libertad: (
    <g>
      <path d="M14 70 C30 50 40 60 50 44 C60 30 70 38 86 24" fill="none" stroke="#2f9e44" strokeWidth={6} strokeLinecap="round" />
      <path d="M72 20 L88 22 L84 38" fill="none" stroke="#2f9e44" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.argentina - 0.05, 'hoja', 'Argentina'],
  [ev.aspiradora - 0.05, 'aspiradora', 'hocico aspiradora'],
  [ev.coati - 0.05, 'coati', 'coatí', 'ok', ev.coati + 0.3],
  [ev.croquetas - 0.05, 'croquetaGato', 'croquetas', 'ok', ev.listo],
  [ev.cajones - 0.05, 'cajones', 'cajones abiertos', 'no', ev.abiertos],
  [ev.detector - 0.05, 'detector', 'un detector'],
  [ev.insectos - 0.05, 'grillo', 'insectos'],
  [ev.garras - 0.05, 'garras', 'garras'],
  [ev.comida - 0.15, 'plato', 'buscar comida', 'ok', ev.comida + 0.1],
  [ev.grupos - 0.05, 'familia', 'en grupos'],
  [ev.bandera - 0.05, 'bandera', 'como bandera'],
  [ev.croquetas2 - 0.05, 'croquetaGato', 'solo croquetas', 'no', ev.croquetas2 + 0.3],
  [ev.escarabajos - 0.05, 'escarabajo', 'escarabajos'],
  [ev.lagartijas - 0.05, 'lagartija', 'lagartijas'],
  [ev.fruta - 0.05, 'fruta', 'fruta'],
  [ev.muerde - 0.05, 'mordida', 'te muerde', 'no', ev.muerde + 0.3],
  [ev.solitarios - 0.05, 'triste', 'solitarios'],
  [ev.colmillos - 0.05, 'colmillos', 'colmillos de perro'],
  [ev.pelea - 0.05, 'golpe', 'de grande, pelea', 'no', ev.pelea + 0.3],
  [ev.feliz - 0.15, 'coati', 'coatí feliz', 'ok', ev.feliz + 0.1],
];
const DER: Ic[] = [
  [ev.hocico - 0.05, 'nariz', 'hocico largo'],
  [ev.anillos - 0.05, 'cola', 'cola con anillos'],
  [ev.antena - 0.05, 'antena', 'como antena'],
  [ev.felicidades + 0.3, '', ''],
  [ev.patio - 0.05, 'casa', 'en el patio', 'ok', ev.listo],
  [ev.basura - 0.05, 'basura', 'basura en el piso', 'no', ev.piso],
  [ev.huecos - 0.05, 'agujero', 'todos los huecos'],
  [ev.frutas - 0.05, 'fruta', 'frutas'],
  [ev.abre - 0.05, 'caja', 'abre lo que sea'],
  [ev.cola2 - 0.05, 'cola', 'cola parada'],
  [ev.vegetacion - 0.05, 'pasto', 'vegetación alta'],
  [ev.familia - 0.15, 'familia', 'seguir a la familia', 'ok', ev.familia + 0.1],
  [ev.aranas - 0.05, 'tarantula', 'arañas'],
  [ev.huevos - 0.05, 'huevo', 'huevos'],
  [ev.variedad - 0.15, 'plato', 'variedad', 'ok', ev.variedad + 0.1],
  [ev.machos - 0.05, 'coati', 'los machos'],
  [ev.territorio - 0.05, 'cerca', 'su territorio'],
  [ev.juego - 0.05, 'feliz', 'de chiquito, juego'],
  [ev.libertad - 0.1, 'libertad', 'en libertad', 'ok', ev.libertad + 0.2],
];

const ROJAS = new Set([
  'argentina', 'hocico', 'largo', 'aspiradora', 'cola', 'anillos', 'parada', 'antena', 'felicidades', 'coatí', 'patio', 'croquetas', 'listo', 'cajones', 'abiertos', 'basura', 'piso', 'detector', 'huecos', 'insectos',
  'frutas', 'garras', 'abre', 'comida', 'selva', 'grupos', 'vegetación', 'levantada', 'bandera', 'perderse', 'familia', 'escarabajos', 'arañas', 'lagartijas', 'huevos', 'fruta', 'variedad', 'grande', 'muerde', 'fuerte',
  'machos', 'solitarios', 'territorio', 'colmillos', 'perro', 'chiquito', 'juego', 'pelea', 'feliz', 'libertad',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const CoatiVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const fondo = enSelva ? 'linear-gradient(#8fd0ef, #d8f0d0 75%)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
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
      <Sello t={t} t0={ev.libertad + 0.3} texto="EN LIBERTAD" sub="con la cola en alto" color="#2f9e44" />
      <Audio src={staticFile('coati/voz.wav')} />
      <Audio src={staticFile('coati/musica.wav')} />
    </AbsoluteFill>
  );
};
