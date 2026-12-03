import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/cacatua.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, esf, lerp, poseCamara, r, rnd, texNube, tiemposPalabras, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, Tio2, cajaR, capsula, pinceladas, toro} from './acabado';
import {tele} from './Fenec';
import {Patio, PUERTA_X} from './Capibara';
import {FUENTE} from '../serie/tema';

export const DURACION_CACATUA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  australia: T('australia'),
  pajaro: T('pájaro'),
  cresta: T('cresta', 1),
  amarilla: T('amarilla'),
  levanta: T('levanta'),
  abanico: T('abanico'),
  emociona: T('emociona'),
  felicidades: T('felicidades'),
  cacatua: T('cacatúa', 1),
  pones: T('pones'),
  jaula: T('jaula'),
  patio: T('patio'),
  listo: T('listo'),
  pero1: T('pero', 1),
  sales: T('sales'),
  grita: T('grita'),
  sirena: T('sirena'),
  es1: T('naturaleza') - 0.5,
  bandadas: T('bandadas'),
  enormes: T('enormes'),
  sola: T('sola', 1),
  tu: T('tú'),
  bandada: T('bandada'),
  horas: T('horas'),
  contigo: T('contigo'),
  dias: T('días'),
  familia: T('familia'),
  pero2: T('pero', 2),
  meses: T('meses'),
  arrancando: T('arrancando'),
  plumas: T('plumas', 1),
  es2: T('aburre') - 0.8,
  aburre: T('aburre'),
  sola2: T('sola', 2),
  estresa: T('estresa'),
  despluma: T('despluma'),
  juguetes: T('juguetes'),
  ramas: T('ramas'),
  romper: T('romper'),
  hacer: T('hacer'),
  entretenerse: T('entretenerse'),
  pero3: T('pero', 3),
  polvo: T('polvo', 1),
  muebles: T('muebles'),
  es3: T('plumas', 2) - 0.8,
  plumas2: T('plumas', 2),
  polvo2: T('polvo', 2),
  talco: T('talco'),
  limpia: T('limpia'),
  impermeable: T('impermeable'),
  alergia: T('alergia'),
  pero4: T('pero', 4),
  importante: T('importante'),
  es4: T('cacatúa', 2) - 0.6,
  sesenta: T('60'),
  encarina: T('encariña'),
  persona: T('persona'),
  vas: T('vas', 1),
  sufre: T('sufre'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  levante: T('levante'),
  bailar: T('bailar'),
  contenta: T('contenta'),
};

// ---------- cacatúa ----------
const BLANCO = '#f8f6f0';
const SOMBRA = '#e6e2da';
const AMARILLO = '#f6cf3a';
const PICO = '#5a5e68';
const geoPluma = G('cresta', () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.012, 0.02, 0.016, 0.05, 0.004, 0.075);
  s.bezierCurveTo(-0.004, 0.05, -0.008, 0.02, 0, 0);
  return new THREE.ShapeGeometry(s, 10);
});
const geoPico = G('picoCac', () => {
  const g = new THREE.ConeGeometry(0.012, 0.03, 14);
  g.translate(0, -0.017, 0);
  return g;
});

/** Cacatúa mirando a +X, patas sobre y=0 (percha). */
export const Cacatua: React.FC<{
  t: number;
  cresta?: number;
  grita?: number;
  aletea?: number;
  baila?: number;
  pelada?: number;
  arranca?: number;
  triste?: number;
  mira?: number;
  muerde?: number;
  sacude?: number;
}> = ({t, cresta = 0.2, grita = 0, aletea = 0, baila = 0, pelada = 0, arranca = 0, triste = 0, mira = 0, muerde = 0, sacude = 0}) => {
  const bob = baila * Math.sin(t * 7);
  const sac = sacude * Math.sin(t * 40) * 0.08;
  const ala = aletea * (0.6 + Math.sin(t * 22) * 0.6);
  const cab = arranca > 0 ? 0.9 + Math.sin(t * 9) * 0.15 : 0;
  return (
    <group position={[0, Math.abs(bob) * 0.012, bob * 0.012]} rotation={[sac + bob * 0.12, 0, 0]}>
      {/* patas en la percha */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.005, 0.0, s * 0.018]}>
          <P geo={capsula(0.006, 0.02)} color="#8a8f98" position={[0, 0.016, 0]} />
          <P geo={capsula(0.004, 0.018)} color="#8a8f98" position={[0.01, 0.002, 0]} rotation={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      {/* cola */}
      <P geo={cajaR(0.03, 0.09, 0.04, 0.012)} color={SOMBRA} position={[-0.045, 0.02, 0]} rotation={[0, 0, 0.5]} />
      {/* cuerpo */}
      <P geo={esf(0.045, 26)} color={BLANCO} position={[0, 0.07, 0]} scale={[1, 1.35, 0.95]} rotation={[0, 0, -0.25]} />
      {/* pecho desplumado */}
      {pelada > 0.01 &&
        [0, 1, 2].map((i) => (
          <P key={i} geo={esf(0.014, 10)} color="#f2b4b0" position={[0.04, 0.05 + i * 0.018, (i - 1) * 0.014]} scale={[0.5 * pelada, 1 * pelada, 1 * pelada]} silueta={0} linea={0} />
        ))}
      {/* alas */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-0.005, 0.09, s * 0.038]} rotation={[s * (0.15 + ala), 0, -0.35]}>
          <P geo={esf(0.035, 18)} color={SOMBRA} position={[0, -0.02, 0]} scale={[0.8, 1.6, 0.35]} />
          {ala > 0.3 && <P geo={esf(0.02, 10)} color={AMARILLO} position={[0, -0.03, s * 0.004]} scale={[0.6, 1.4, 0.3]} silueta={0} linea={0} />}
        </group>
      ))}
      {/* cabeza */}
      <group position={[0.02, 0.135, 0]} rotation={[mira * 0.4, mira * 0.6 + bob * 0.3, -triste * 0.35 - cab]}>
        <P geo={esf(0.034, 24)} color={BLANCO} />
        {/* cresta amarilla en abanico */}
        {[-2, -1, 0, 1, 2].map((k) => {
          const abre = lerp(0.2, 1, cresta);
          return (
            <group key={k} position={[-0.008, 0.024, k * 0.004]} rotation={[k * 0.12 * abre, 0, lerp(1.5, 0.35, abre) + k * 0.06 * abre - (k === 0 ? 0 : Math.abs(k) * 0.1)]}>
              <P geo={geoPluma} color={AMARILLO} doble silueta={0} linea={1} umbral={5} scale={[1, lerp(0.85, 1.15, abre), 1]} />
            </group>
          );
        })}
        {/* ojo con anillo */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.016, 0.006, s * 0.026]} rotation={[0, s * -0.6, 0]}>
            <P geo={esf(0.009, 12)} color="#dfeefa" scale={[0.5, 1, 1]} silueta={0} linea={0} />
            <P geo={esf(0.006, 10)} color="#1a1a1e" position={[0.002, 0, 0]} scale={[0.6, triste > 0.5 ? 0.6 : 1, 1]} silueta={0.4} />
            <P geo={esf(0.0018, 6)} color="#ffffff" position={[0.005, 0.002, s * 0.001]} silueta={0} linea={0} sombra={false} />
          </group>
        ))}
        {/* pico curvo */}
        <group position={[0.03, -0.002, 0]}>
          <P geo={geoPico} color={PICO} rotation={[0, 0, Math.PI / 2 + 0.9]} position={[0.004, 0.002, 0]} />
          <P geo={esf(0.007, 10)} color={PICO} position={[0.004, -0.011 - grita * 0.01 - muerde * 0.006, 0]} scale={[1.2, 0.7, 1]} />
          {grita > 0.05 && <P geo={esf(0.008, 8)} color="#7a3a3a" position={[0.006, -0.008, 0]} scale={[1, grita, 0.8]} silueta={0} />}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const MESA: [number, number, number] = [1.6, 0, -0.6];
const JAULA: [number, number, number] = [MESA[0], 0.75, MESA[2]];
const PERCHA_Y = 0.16;
const Jaula: React.FC<{juguetes: number; ramas: number}> = ({juguetes, ramas}) => (
  <group position={JAULA}>
    <P geo={cil(0.26, 0.27, 0.04, 36)} color="#e8e2d6" position={[0, 0.02, 0]} />
    {Array.from({length: 18}, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return <P key={i} geo={cil(0.004, 0.004, 0.5, 5)} color="#c8ccd4" position={[Math.cos(a) * 0.25, 0.27, Math.sin(a) * 0.25]} silueta={0.5} linea={0} sombra={false} />;
    })}
    {[0.15, 0.4].map((y) => (
      <P key={y} geo={toro(0.25, 0.006)} color="#c8ccd4" position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} silueta={0.4} linea={0} />
    ))}
    <P geo={G('cupula', () => new THREE.SphereGeometry(0.255, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2))} color="#d8dce4" position={[0, 0.52, 0]} scale={[1, 0.45, 1]} opacity={0.35} silueta={0} linea={0.8} umbral={10} sombra={false} />
    <P geo={toro(0.03, 0.008)} color="#c8ccd4" position={[0, 0.66, 0]} />
    {/* percha */}
    <P geo={cil(0.008, 0.008, 0.46, 8)} color="#b08a60" position={[0, PERCHA_Y, 0]} rotation={[Math.PI / 2, 0, 0]} />
    {juguetes > 0.01 && (
      <group scale={juguetes}>
        {[
          ['#e0453a', -0.12, 0.08],
          ['#5fc1ff', 0.0, -0.1],
          ['#ffd23a', 0.12, 0.06],
        ].map(([c, x, z], i) => (
          <group key={i} position={[x as number, 0.42, z as number]}>
            <P geo={cil(0.002, 0.002, 0.1, 4)} color="#d8c08a" position={[0, 0.03, 0]} silueta={0} />
            <P geo={cajaR(0.035, 0.035, 0.035, 0.008)} color={c as string} position={[0, -0.03, 0]} rotation={[0, i, 0]} />
            <P geo={esf(0.018, 10)} color={c as string} position={[0, -0.07, 0]} />
          </group>
        ))}
      </group>
    )}
    {ramas > 0.01 && (
      <group scale={ramas}>
        <P geo={cil(0.01, 0.013, 0.18, 8)} color="#8a6040" position={[-0.14, 0.3, -0.12]} rotation={[0.3, 0, 1.1]} />
        <P geo={cil(0.008, 0.01, 0.14, 8)} color="#9a7050" position={[0.14, 0.32, -0.12]} rotation={[-0.4, 0, -0.9]} />
      </group>
    )}
  </group>
);
const Pluma: React.FC<{color?: string}> = ({color = BLANCO}) => (
  <P geo={G('plumita', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.012, 0.012, 0.012, 0.03, 0, 0.045);
    s.bezierCurveTo(-0.012, 0.03, -0.012, 0.012, 0, 0);
    return new THREE.ShapeGeometry(s, 8);
  })} color={color} doble silueta={0} linea={1.2} umbral={5} />
);
const MesaPolvo: React.FC<{polvo: number}> = ({polvo}) =>
  polvo > 0.01 ? (
    <group position={[MESA[0], 0.755, MESA[2]]}>
      {Array.from({length: 26}, (_, i) => (
        <mesh key={i} position={[(rnd(i) - 0.5) * 0.9, 0.001, (rnd(i + 5) - 0.5) * 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.012 + rnd(i + 2) * 0.02, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * polvo} depthWrite={false} />
        </mesh>
      ))}
    </group>
  ) : null;

// ---------- Australia ----------
const OUT = 40;
let _seco: THREE.CanvasTexture | null = null;
const texSeco = () =>
  (_seco ??= canvasTex(
    1024,
    1024,
    (g) => {
      pinceladas(g, 1024, 1024, '#d8bc6a', ['#c8a85a', '#e4ca7a', '#b89a4e', '#d0b060'], 1600, 50, 7, 41, 0.35);
    },
    [6, 6],
  ));
const Eucalipto: React.FC<{h: number; i: number}> = ({h, i}) => (
  <group>
    <P geo={cil(0.08, 0.13, h, 14)} color="#e8e2d6" position={[0, h / 2, 0]} rotation={[0, 0, (rnd(i) - 0.5) * 0.12]} />
    <P geo={capsula(0.04, 0.8)} color="#d8d0c4" position={[0.3, h * 0.75, 0]} rotation={[0, 0, -1.0]} />
    <P geo={capsula(0.035, 0.6)} color="#d8d0c4" position={[-0.25, h * 0.82, 0.05]} rotation={[0, 0, 1.1]} />
    {[0, 1, 2, 3].map((k) => (
      <P key={k} geo={esf(0.55 + rnd(i + k) * 0.2, 20)} color={['#8aa878', '#7a9a6a', '#94b080', '#86a272'][k]} position={[Math.cos(k * 1.6 + i) * 0.5, h + (rnd(k + i) - 0.4) * 0.3, Math.sin(k * 1.6 + i) * 0.3]} scale={[1, 0.65, 1]} />
    ))}
  </group>
);
const RAMA_OUT: [number, number, number] = [OUT + 0.3 + 0.55, 2.08, -0.8];
const Outback: React.FC<{t: number}> = ({t}) => (
  <group>
    <group position={[OUT, 0, 0]}>
      <Plano w={30} h={20} tex={texSeco()} rotation={[-Math.PI / 2, 0, 0]} />
      <group position={[0.3, 0, -0.8]}>
        <Eucalipto h={2.6} i={1} />
      </group>
      {[
        [-2.2, -2.5, 2.4],
        [2.4, -3.2, 2.8],
        [-0.8, -4.5, 3.0],
      ].map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <Eucalipto h={h} i={i + 3} />
        </group>
      ))}
    </group>
    {/* bandada posada */}
    {Array.from({length: 7}, (_, i) => (
      <group key={i} position={[RAMA_OUT[0] - 0.35 + i * 0.12, RAMA_OUT[1] + (i % 2) * 0.02, RAMA_OUT[2] + (i % 2 ? 0.05 : -0.04)]} rotation={[0, -0.6 + rnd(i) * 0.6, 0]} scale={1.3}>
        <Cacatua t={t + i * 0.5} cresta={0.3 + rnd(i) * 0.6} grita={Math.sin(t * 3 + i * 2) > 0.85 ? 0.6 : 0} />
      </group>
    ))}
    {/* bandada volando */}
    {Array.from({length: 9}, (_, i) => {
      const u = ((t * 0.12 + rnd(i)) % 1) * 6 - 3;
      return (
        <group key={`v${i}`} position={[OUT + u, 2.6 + rnd(i + 3) * 1.2 + Math.sin(t * 2 + i) * 0.05, -1.5 - rnd(i + 6) * 2]} rotation={[0, 0, 0]} scale={1.2}>
          <Cacatua t={t + i} aletea={1} cresta={0.2} />
        </group>
      );
    })}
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
const ESC = 1.6;
const TIO_X = -0.55;
const ENJAULA: V3 = [JAULA[0], JAULA[1] + PERCHA_Y + 0.008, JAULA[2]];
const TIO_SILLA: V3 = [0.6, 0, -0.2];

type Tramo = 'tio' | 'jaula' | 'grita' | 'bandada' | 'contigo' | 'arranca' | 'aburre' | 'juguetes' | 'polvo' | 'alergia' | 'importante' | 'sesenta' | 'sufre' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'jaula';
  if (t < ev.es1) return 'grita';
  if (t < ev.tu - 0.3) return 'bandada';
  if (t < ev.pero2 - 0.15) return 'contigo';
  if (t < ev.es2) return 'arranca';
  if (t < ev.juguetes - 0.4) return 'aburre';
  if (t < ev.pero3 - 0.15) return 'juguetes';
  if (t < ev.alergia - 1.6) return 'polvo';
  if (t < ev.pero4 - 0.15) return 'alergia';
  if (t < ev.es4) return 'importante';
  if (t < ev.vas - 0.8) return 'sesenta';
  if (t < ev.ahora - 0.2) return 'sufre';
  return 'final';
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enOut = tr === 'bandada';
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const k: React.ComponentProps<typeof Cacatua> = {t};
  let kp: V3 = ENJAULA;
  let kry = -0.9;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let tio: React.ReactNode = null;
  let enHombro = false;
  const juguetes = t > ev.juguetes - 0.4 ? r(t, ev.juguetes - 0.4, 0.4) : 0;
  const ramas = t > ev.ramas - 0.4 ? r(t, ev.ramas - 0.4, 0.4) : 0;
  const polvo = tr === 'polvo' || tr === 'alergia' ? r(t, ev.polvo - 0.4, 0.5) : 0;
  const jaulaC: V3 = mas(ENJAULA, [0, 0.08, 0]);

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.05, 1.22, 0.62];
    k.cresta = ventana(t, ev.levanta - 0.3, ev.felicidades + 1.0, 0.3) > 0 ? lerp(0.2, 1, ventana(t, ev.levanta - 0.3, ev.felicidades + 1.0, 0.3)) : 0.2;
    k.aletea = ventana(t, ev.emociona - 0.2, ev.felicidades + 0.4, 0.2);
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.pajaro - 0.5, ff, 1.3, 0.35, 0.1, 30),
        orbP(ev.cresta - 0.3, mas(ff, [0.03, 0.12, 0]), 0.85, 0.55, 0.08, 28),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
  } else if (tr === 'jaula') {
    cam = orb(jaulaC, lerp(2.2, 1.9, r(t, ev.pones, 2.5)), 0.2, 0.12, 40);
  } else if (tr === 'grita') {
    k.grita = t > ev.grita - 0.1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 13)) : 0;
    k.cresta = t > ev.grita - 0.1 ? 1 : 0.3;
    k.aletea = t > ev.grita ? 0.5 : 0;
    kry = -0.6;
    const sale = r(t, ev.pero1, 1.8);
    tio = (
      <group position={[lerp(-1.6, PUERTA_X + 0.2, sale), 0, 0.3]} rotation={[0, -Math.PI / 2, 0]} scale={sale < 0.97 ? 1 : 0}>
        <Tio2 t={t} anda={1} brazos={0} saluda={0} />
      </group>
    );
    cam = poseCamara(t, [orbP(ev.pero1 - 0.15, [-0.6, 1.0, -0.2], 4.2, 0.35, 0.08, 42), orbP(ev.grita - 0.4, jaulaC, 1.0, 0.25, 0.08, 34)], 0.7);
  } else if (tr === 'bandada') {
    kp = [RAMA_OUT[0] + 0.15, RAMA_OUT[1] + 0.01, RAMA_OUT[2] + 0.12];
    kry = -0.3;
    cam = poseCamara(t, [orbP(ev.es1, [OUT + 0.4, 2.2, -0.9], 3.6, 0.15, -0.05, 44), orbP(ev.enormes - 0.5, [OUT + 0.3, 2.6, -1.4], 4.8, 0.1, -0.12, 46), orbP(ev.sola - 0.6, [RAMA_OUT[0] + 0.1, RAMA_OUT[1] + 0.08, RAMA_OUT[2]], 1.3, 0.2, -0.05, 38)], 1.0);
  } else if (tr === 'contigo' || tr === 'sesenta' || tr === 'sufre') {
    enHombro = !(tr === 'sufre');
    const sale = tr === 'sufre' ? r(t, ev.vas - 0.6, 1.6) : 0;
    const tioPos: V3 = tr === 'sufre' ? [lerp(TIO_SILLA[0], PUERTA_X + 0.2, sale), 0, lerp(TIO_SILLA[2], 0.3, sale)] : TIO_SILLA;
    tio = (
      <group position={tioPos} rotation={[0, tr === 'sufre' && sale > 0 ? -Math.PI / 2 : -0.35, 0]} scale={sale < 0.97 ? 1 : 0}>
        <Tio2 t={t} anda={sale > 0 && sale < 1 ? 1 : 0} brazos={0} saluda={0} />
        {enHombro && (
          <group position={[0.36, 1.84, 0.02]} rotation={[0, 0.5, 0]} scale={ESC}>
            <Cacatua t={t} cresta={tr === 'sesenta' && t > ev.encarina - 0.3 ? 0.8 : 0.4} mira={Math.sin(t * 1.2) * 0.3} baila={tr === 'contigo' ? 0.2 : 0} />
          </group>
        )}
      </group>
    );
    if (tr === 'sufre') {
      kp = ENJAULA;
      kry = -0.9;
      k.triste = r(t, ev.sufre - 0.4, 0.4);
      k.cresta = 0;
      k.grita = t > ev.vas && t < ev.sufre ? 0.5 : 0;
    }
    const corazones = tr === 'sesenta' && t > ev.encarina - 0.3;
    if (corazones) extra = [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[TIO_SILLA[0] + 0.1 + i * 0.06, 2.15 + ((t * 0.4 + i * 0.3) % 0.3), TIO_SILLA[2] + 0.1]} escala={[0.05, 0.05]} o={1} rot={t + i} />);
    const hombro: V3 = [TIO_SILLA[0] + 0.25, 1.85, TIO_SILLA[2] + 0.12];
    cam =
      tr === 'contigo'
        ? poseCamara(t, [orbP(ev.tu - 0.3, [TIO_SILLA[0] + 0.1, 1.45, TIO_SILLA[2]], 2.6, 0.3, 0.05, 40), orbP(ev.horas - 0.4, hombro, 1.1, 0.45, 0.05, 34), orbP(ev.familia - 0.5, [TIO_SILLA[0] + 0.15, 1.6, TIO_SILLA[2]], 2.0, 0.35, 0.05, 38)], 0.9)
        : tr === 'sesenta'
          ? poseCamara(t, [orbP(ev.es4, [TIO_SILLA[0] + 0.1, 1.5, TIO_SILLA[2]], 2.4, 0.3, 0.05, 40), orbP(ev.encarina - 0.5, hombro, 1.0, 0.5, 0.05, 32)], 0.9)
          : poseCamara(t, [orbP(ev.vas - 0.8, [-0.6, 1.0, -0.2], 4.2, 0.35, 0.08, 42), orbP(ev.sufre - 0.5, jaulaC, 0.95, 0.3, 0.08, 32)], 0.8);
  } else if (tr === 'arranca' || tr === 'aburre') {
    k.arranca = tr === 'arranca' ? ventana(t, ev.arrancando - 0.4, ev.es2, 0.2) : ventana(t, ev.despluma - 0.3, ev.juguetes - 0.4, 0.2);
    k.pelada = tr === 'arranca' ? r(t, ev.plumas - 0.5, 0.6) : 1;
    k.triste = tr === 'aburre' ? 1 : 0;
    k.cresta = 0.1;
    kry = -0.9;
    const caen = (tr === 'arranca' && t > ev.arrancando - 0.3) || (tr === 'aburre' && t > ev.despluma - 0.3);
    if (caen)
      extra = [0, 1, 2, 3].map((i) => {
        const ph = (t * 0.5 + i / 4) % 1;
        return (
          <group key={i} position={[ENJAULA[0] + 0.05 + (rnd(i) - 0.5) * 0.15, ENJAULA[1] + 0.12 - ph * 0.28, ENJAULA[2] + 0.05 + (rnd(i + 2) - 0.5) * 0.1]} rotation={[t * 2 + i, i, Math.sin(t * 3 + i)]} scale={1.3}>
            <Pluma />
          </group>
        );
      });
    cam = tr === 'arranca' ? orb(mas(ENJAULA, [0, 0.1, 0]), lerp(1.1, 0.95, r(t, ev.pero2, 3)), 0.25, 0.08, 34) : orb(mas(ENJAULA, [0, 0.1, 0]), lerp(1.3, 1.1, r(t, ev.es2, 4)), 0.3, 0.1, 36);
  } else if (tr === 'juguetes') {
    k.pelada = 1 - r(t, ev.entretenerse - 0.6, 0.6);
    k.cresta = lerp(0.3, 1, r(t, ev.romper - 0.4, 0.5));
    k.muerde = t > ev.romper - 0.3 ? Math.abs(Math.sin(t * 8)) : 0;
    k.baila = r(t, ev.entretenerse - 0.4, 0.4) * 0.6;
    kry = -0.9;
    cam = poseCamara(t, [orbP(ev.juguetes - 0.4, jaulaC, 1.3, 0.25, 0.12, 38), orbP(ev.romper - 0.5, mas(jaulaC, [0, 0.05, 0]), 1.0, 0.4, 0.1, 34), orbP(ev.entretenerse - 0.6, jaulaC, 1.4, 0.2, 0.12, 38)], 0.8);
  } else if (tr === 'polvo' || tr === 'alergia') {
    kry = -0.9;
    k.sacude = ventana(t, ev.plumas2 - 0.3, ev.talco + 0.4, 0.2);
    k.cresta = 0.5;
    const nubes = k.sacude ?? 0;
    extra = (
      <>
        {nubes > 0.05 &&
          Array.from({length: 6}, (_, i) => {
            const ph = (t * 0.6 + i / 6) % 1;
            return (
              <sprite key={i} position={[ENJAULA[0] + Math.cos(i * 1.1) * ph * 0.25, ENJAULA[1] + 0.1 + ph * 0.15, ENJAULA[2] + Math.sin(i * 1.1) * ph * 0.25]} scale={[0.08 + ph * 0.1, 0.08 + ph * 0.1, 1]}>
                <spriteMaterial map={texNube()} color="#ffffff" transparent opacity={nubes * (1 - ph) * 0.9} depthWrite={false} />
              </sprite>
            );
          })}
        {t > ev.impermeable - 0.5 && t < ev.alergia - 1.6 &&
          [0, 1, 2].map((i) => {
            const ph = (t * 1.2 + i / 3) % 1;
            return <Sprite key={`g${i}`} tex={texEstrella()} pos={[ENJAULA[0] + 0.06 + i * 0.03, ENJAULA[1] + 0.25 - ph * 0.2, ENJAULA[2] + 0.06]} escala={[0.025, 0.025]} o={1 - ph} rot={i} />;
          })}
      </>
    );
    if (tr === 'alergia') {
      tio = (
        <group position={[MESA[0] - 0.75, 0, MESA[2] + 0.5]} rotation={[0, 0.6, 0]}>
          <Tio2 t={t} anda={0} brazos={0} saluda={0} />
        </group>
      );
      const est = r(t, ev.alergia - 0.3, 0.25);
      extra = (
        <>
          {extra}
          {est > 0 && [0, 1, 2].map((i) => <Sprite key={`a${i}`} tex={texEstrella()} pos={[MESA[0] - 0.55 + i * 0.07, 2.0 + i * 0.04, MESA[2] + 0.75]} escala={[0.09, 0.09]} o={est * (1 - r(t, ev.alergia + 0.4, 0.4))} rot={t * 4 + i} />)}
        </>
      );
    }
    cam =
      tr === 'polvo'
        ? poseCamara(t, [orbP(ev.pero3 - 0.15, [MESA[0], 0.85, MESA[2]], 2.1, 0.3, 0.3, 40), orbP(ev.plumas2 - 0.5, jaulaC, 1.2, 0.3, 0.1, 36), orbP(ev.limpia - 0.5, jaulaC, 1.5, 0.25, 0.12, 38)], 0.8)
        : orb([MESA[0] - 0.4, 1.4, MESA[2] + 0.3], 3.0, 0.35, 0.06, 40);
  } else if (tr === 'importante') {
    cam = orb(jaulaC, lerp(1.6, 1.3, r(t, ev.pero4, 3)), 0.25, 0.1, 38);
  } else {
    const bai = r(t, ev.bailar - 0.4, 0.4);
    k.cresta = t > ev.levante - 0.3 ? 1 : lerp(0.3, 0.7, r(t, ev.feliz - 0.3, 0.3));
    k.baila = bai;
    k.aletea = bai * 0.3;
    kry = -0.9;
    cam = poseCamara(t, [orbP(ev.ahora - 0.2, jaulaC, 1.6, 0.25, 0.1, 38), orbP(ev.levante - 0.4, mas(jaulaC, [0, 0.05, 0]), 0.95, 0.4, 0.06, 32), orbP(ev.contenta - 0.6, jaulaC, 1.5, 0.25, 0.1, 38)], 0.8);
  }

  const luz = enOut ? (
    <LucesSuaves area={5} centro={[OUT, 1.6, -0.8]} dir={[0.6, 1, 0.5]} sol={1.3} cielo={2.3} tono="#fff0d2" />
  ) : (
    <LucesSuaves area={4} centro={[-0.6, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';
  const enJaula = !enMano && !enOut && !enHombro;

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {!enOut && <Patio t={t} pileta={false} marcas={[0, 0, 0]} />}
      {!enOut && <Jaula juguetes={juguetes} ramas={ramas} />}
      {!enOut && <MesaPolvo polvo={polvo} />}
      {!enOut && (tr === 'contigo' || tr === 'sesenta') && (
        <group position={[TIO_SILLA[0], 0, TIO_SILLA[2]]}>
          <P geo={cajaR(0.5, 0.05, 0.45, 0.02)} color="#c89463" position={[0, 0.45, 0]} />
        </group>
      )}
      {enOut && <Outback t={t} />}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.08, 0.64]} rotation={[0, -0.6, 0]} scale={ESC}>
            <Cacatua {...k} />
          </group>
        </group>
      )}
      {(enJaula || enOut) && (
        <group position={kp} rotation={[0, kry, 0]} scale={ESC}>
          <Cacatua {...k} />
        </group>
      )}
      {(k.grita ?? 0) > 0 && enJaula && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[kp[0] + 0.1 + i * 0.07, kp[1] + 0.3, kp[2] + 0.1]} escala={[0.06, 0.12]} o={1} rot={-1.2} />)}
      {tio}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  cacatua: (
    <g>
      <ellipse cx={50} cy={64} rx={18} ry={24} fill="#f8f6f0" stroke="#16171c" strokeWidth={4} />
      <circle cx={52} cy={36} r={15} fill="#f8f6f0" stroke="#16171c" strokeWidth={4} />
      <path d="M44 24 C36 6 46 4 48 20 M50 22 C48 4 58 4 54 22 M56 24 C62 8 70 12 58 26" fill="#f6cf3a" stroke="#16171c" strokeWidth={3} />
      <path d="M64 38 C74 38 74 50 64 48Z" fill="#3e4048" />
      <circle cx={56} cy={34} r={3} fill="#16171c" />
    </g>
  ),
  abanico: (
    <g>
      <path d="M50 84 L14 30 C30 18 70 18 86 30Z" fill="#f6cf3a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      {[28, 40, 50, 60, 72].map((x) => (
        <path key={x} d={`M50 84 L${x} 24`} stroke="#16171c" strokeWidth={2} />
      ))}
    </g>
  ),
  sirena: (
    <g>
      <path d="M30 76 L30 50 C30 32 70 32 70 50 L70 76Z" fill="#e0453a" stroke="#16171c" strokeWidth={4} />
      <rect x={22} y={76} width={56} height={10} rx={3} fill="#3e4048" />
      <path d="M14 30 L22 38 M86 30 L78 38 M50 12 L50 22" stroke="#e0453a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  plumaFuera: (
    <g>
      <path d="M30 80 C40 50 60 30 80 20 C74 44 58 64 30 80Z" fill="#f8f6f0" stroke="#16171c" strokeWidth={4} />
      <path d="M30 80 L70 32" stroke="#16171c" strokeWidth={2} />
      <path d="M18 22 L36 40 M36 22 L18 40" stroke="#e0453a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  talco: (
    <g>
      <rect x={30} y={30} width={40} height={56} rx={8} fill="#f8f6f0" stroke="#16171c" strokeWidth={4} />
      <rect x={38} y={18} width={24} height={14} rx={3} fill="#9fc0ff" stroke="#16171c" strokeWidth={3} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={44 + i * 6} cy={10 - i * 2} r={3} fill="#ddd" />
      ))}
    </g>
  ),
  estornudo: (
    <g>
      <circle cx={36} cy={50} r={20} fill="#f0b694" stroke="#16171c" strokeWidth={4} />
      <path d="M60 40 L84 30 M62 50 L88 50 M60 60 L84 70" stroke="#5fc1ff" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  baile: (
    <g>
      <path d="M34 20 L34 64" stroke="#16171c" strokeWidth={5} />
      <circle cx={26} cy={66} r={9} fill="#16171c" />
      <path d="M34 20 L70 12 L70 56" stroke="#16171c" strokeWidth={5} fill="none" />
      <circle cx={62} cy={58} r={9} fill="#16171c" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.australia - 0.05, 'hoja', 'Australia'],
  [ev.cresta - 0.05, 'abanico', 'cresta amarilla'],
  [ev.cacatua - 0.05, 'cacatua', 'cacatúa', 'ok', ev.cacatua + 0.3],
  [ev.jaula - 0.05, 'jaula', 'una jaula', 'ok', ev.listo],
  [ev.grita - 0.05, 'sirena', 'grita como sirena'],
  [ev.bandadas - 0.05, 'bandada', 'bandadas enormes'],
  [ev.bandada - 0.05, 'bandada', 'tú eres su bandada'],
  [ev.familia - 0.15, 'corazon', 'su familia', 'ok', ev.familia + 0.1],
  [ev.plumas - 0.05, 'plumaFuera', 'se arranca plumas', 'no', ev.plumas + 0.3],
  [ev.estresa - 0.05, 'estres', 'se estresa'],
  [ev.juguetes - 0.05, 'juguete', 'juguetes'],
  [ev.hacer - 0.05, 'feliz', 'cosas que hacer'],
  [ev.polvo - 0.05, 'talco', 'polvo blanco'],
  [ev.talco - 0.05, 'talco', 'como talco'],
  [ev.alergia - 0.05, 'estornudo', 'alergia'],
  [ev.sesenta - 0.05, 'sesenta', 'más de 60 años'],
  [ev.sufre - 0.05, 'triste', 'sufre muchísimo'],
  [ev.feliz - 0.15, 'cacatua', 'cacatúa feliz', 'ok', ev.feliz + 0.1],
];
const DER: Ic[] = [
  [ev.pajaro - 0.05, 'pluma', 'pájaro blanco'],
  [ev.emociona - 0.05, 'abanico', 'se emociona'],
  [ev.felicidades + 0.3, '', ''],
  [ev.patio - 0.05, 'casa', 'en el patio', 'ok', ev.listo],
  [ev.sales - 0.05, 'puerta', 'cuando sales'],
  [ev.sola - 0.05, 'familia', 'nunca está sola'],
  [ev.horas - 0.05, 'reloj', 'horas contigo'],
  [ev.aburre - 0.05, 'meh', 'se aburre'],
  [ev.despluma - 0.05, 'plumaFuera', 'se despluma', 'no', ev.despluma + 0.3],
  [ev.ramas - 0.05, 'rama', 'ramas para romper'],
  [ev.entretenerse - 0.15, 'juguete', 'entretenerse', 'ok', ev.entretenerse + 0.1],
  [ev.muebles - 0.05, 'mesaPatio', 'en los muebles'],
  [ev.impermeable - 0.05, 'gota', 'impermeable', 'ok', ev.impermeable + 0.3],
  [ev.encarina - 0.05, 'corazon', 'se encariña'],
  [ev.vas - 0.05, 'puerta', 'si te vas', 'no', ev.sufre],
  [ev.bailar - 0.05, 'baile', 'baila sola'],
  [ev.contenta - 0.1, 'feliz', 'contenta', 'ok', ev.contenta + 0.2],
];

const ROJAS = new Set([
  'australia', 'pájaro', 'blanco', 'cresta', 'amarilla', 'levanta', 'abanico', 'emociona', 'felicidades', 'cacatúa', 'jaula', 'patio', 'listo', 'sales', 'grita', 'sirena', 'bandadas', 'enormes', 'sola', 'bandada',
  'horas', 'contigo', 'familia', 'arrancando', 'plumas', 'aburre', 'estresa', 'despluma', 'juguetes', 'ramas', 'romper', 'entretenerse', 'polvo', 'muebles', 'talco', 'limpia', 'impermeable', 'alergia', 'importante',
  '60', 'años', 'encariña', 'persona', 'sufre', 'muchísimo', 'feliz', 'bailar', 'contenta',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const CacatuaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = tr === 'bandada' ? 'linear-gradient(#7ec4ef, #f6e6c0 75%)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Titulo texto="+60 AÑOS" color="#e0453a" o={tr === 'sesenta' ? ventana(t, ev.sesenta - 0.1, ev.encarina - 0.4, 0.25) : 0} y={420} size={130} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.contenta + 0.2} texto="BAILARINA" sub="con cresta de abanico" color="#e8b020" />
      <Audio src={staticFile('cacatua/voz.wav')} />
      <Audio src={staticFile('cacatua/musica.wav')} />
    </AbsoluteFill>
  );
};
