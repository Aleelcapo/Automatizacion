import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/capuchino.json';
import {Camara, G, P, Pose, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Sprite, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, texPisoTablas, texParedPaneles, toro} from './acabado';
import {tele} from './Fenec';
import {SEL, Selva} from './selva';
import {FUENTE} from '../serie/tema';
import {Impacto, LineasVel, Polvo, Tinte, texBola} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {TioCostaRica} from './tioViaje';

export const DURACION_CAPUCHINO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  costa: T('costa'),
  monito: T('monito'),
  blanca: T('blanca'),
  gorrito: T('gorrito'),
  cara2: T('cara', 2),
  serio: T('serio'),
  felicidades: T('felicidades'),
  mono1: T('mono', 1),
  pones: T('pones'),
  banana: T('banana'),
  listo: T('listo'),
  pero1: T('pero', 1),
  asaltaron: T('asaltaron'),
  es1: T('es', 1),
  inteligentes: T('inteligentes'),
  hay: T('hay'),
  piedras: T('piedras'),
  martillo: T('martillo'),
  romper: T('romper'),
  nueces: T('nueces'),
  palitos: T('palitos'),
  sacar: T('sacar'),
  bichos1: T('bichos', 1),
  abre: T('abre'),
  cajones: T('cajones'),
  cierres: T('cierres'),
  frascos: T('frascos'),
  ese1: T('ese', 1),
  pero2: T('pero', 2),
  frotandose: T('frotándose'),
  naranja: T('naranja'),
  es2: T('pasa') - 0.31,
  pelo: T('pelo'),
  frutas: T('frutas'),
  hojas: T('hojas'),
  hormigas: T('hormigas'),
  sueltan: T('sueltan'),
  olor: T('olor'),
  espanta: T('espanta'),
  cura: T('cura'),
  ese2: T('ese', 2),
  pero3: T('pero', 3),
  sales: T('sales'),
  grita: T('grita'),
  rompe: T('rompe'),
  todo: T('todo', 2),
  es3: T('viven') - 0.22,
  grupos: T('grupos'),
  diez: T('10'),
  treinta: T('30'),
  acicalan: T('acicalan'),
  juegan: T('juegan'),
  cuidan: T('cuidan'),
  solo: T('sólo'),
  estresa: T('estresa'),
  ese3: T('ese', 3),
  pero4: T('pero', 4),
  importante: T('importante'),
  vive: T('vive'),
  es4: T('vive') + 0.22,
  vivir: T('vivir'),
  cuarenta: T('40'),
  seria: T('sería'),
  companero: T('compañero'),
  problema: T('problema'),
  toda: T('toda'),
  asi: T('así'),
  bebe: T('bebé'),
  crece: T('crece'),
  genio: T('genio'),
  necesita: T('necesita'),
  selva: T('selva'),
  grupo: T('grupo'),
};

type V3 = [number, number, number];
/** Cápsula orientada entre dos puntos. */
const Hueso: React.FC<{a: V3; b: V3; r: number; color: string}> = ({a, b, r: rr, color}) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const L = d.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const m = va.add(new THREE.Vector3(...b)).multiplyScalar(0.5);
  return <P geo={capsula(rr, Math.round(Math.max(0.002, L - rr) * 500) / 500, 10)} color={color} position={[m.x, m.y, m.z]} rotation={[e.x, e.y, e.z]} />;
};

// ---------- mono capuchino (mira a +X, sentado ~0.5 m) ----------
const PELO = '#5a3e2a';
const OSC = '#2a1e18';
const CREMA = '#f1e6cc';
const PIEL = '#e3ad94';
const GORRO = '#1e1612';
const geoGorro = G('gorroCap', () => new THREE.SphereGeometry(0.089, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.3));
const geoCola = G('capCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.12, -0.04, 0), new THREE.Vector3(-0.26, 0.0, 0.03), new THREE.Vector3(-0.34, 0.1, 0.0), new THREE.Vector3(-0.32, 0.2, -0.02), new THREE.Vector3(-0.26, 0.21, 0)],
    (u) => lerp(0.03, 0.014, u),
    48,
    12,
  ),
);
export type Brazo = [number, number]; // [abre hacia afuera, gira hacia adelante/arriba]
export const Capuchino: React.FC<{
  t: number;
  sentado?: number;
  anda?: number;
  grita?: number;
  serio?: number;
  tiembla?: number;
  mira?: number; // gira la cabeza (+ hacia su izquierda)
  baja?: number; // agacha la cabeza
  brD?: Brazo;
  brI?: Brazo;
  manoD?: React.ReactNode;
  manoI?: React.ReactNode;
  parpadea?: number;
}> = ({t, sentado = 1, anda = 0, grita = 0, serio = 0, tiembla = 0, mira = 0, baja = 0, brD, brI, manoD, manoI, parpadea = 0}) => {
  const cic = t * 10;
  const temb = tiembla * Math.sin(t * 50) * 0.004;
  const bote = anda * Math.abs(Math.sin(cic)) * 0.015;
  const incl = lerp(-Math.PI / 2 + 0.25, -0.12, sentado);
  const hipY = lerp(0.2, 0.09, sentado);
  const resp = 1 + Math.sin(t * 2.6) * 0.02;
  const pata = (f: number) => Math.sin(cic + f) * 0.55 * anda;
  const ojo = parpadea > 0.5 ? 0.15 : 1;
  const brazo = (s: number, b: Brazo | undefined, mano: React.ReactNode) => {
    const def: Brazo = sentado > 0.5 ? [0.15, 0.55] : [0.05, -incl];
    const [ab, gi] = b ?? def;
    const sw = sentado < 0.5 ? pata(s > 0 ? 0 : Math.PI) : 0;
    return (
      <group key={s} position={[0.02, 0.24, s * 0.095]} rotation={[s * ab, 0, gi + sw]}>
        <P geo={capsula(0.03, 0.11, 10)} color={PELO} position={[0, -0.07, 0]} />
        <P geo={capsula(0.026, 0.1, 10)} color={OSC} position={[0, -0.19, 0]} />
        <P geo={esf(0.03, 12)} color={OSC} position={[0.005, -0.26, 0]} scale={[1, 1.1, 0.8]} />
        {mano && <group position={[0.02, -0.28, 0]}>{mano}</group>}
      </group>
    );
  };
  return (
    <group position={[temb, bote, 0]}>
      {/* piernas */}
      {[-1, 1].map((s) => {
        const H: V3 = [0, hipY, s * 0.07];
        const sw = pata(s > 0 ? Math.PI : 0);
        const K: V3 = sentado > 0.5 ? [0.13, 0.13, s * 0.085] : [0.02 + sw * 0.08, hipY - 0.1, s * 0.07];
        const F: V3 = sentado > 0.5 ? [0.11, 0.015, s * 0.08] : [sw * 0.1, 0.02, s * 0.07];
        return (
          <group key={`p${s}`}>
            <Hueso a={H} b={K} r={0.038} color={PELO} />
            <Hueso a={K} b={F} r={0.03} color={OSC} />
            <P geo={capsula(0.022, 0.05, 8)} color={OSC} position={[F[0] + 0.03, 0.015, F[2]]} rotation={[0, 0, Math.PI / 2]} />
          </group>
        );
      })}
      {/* cola larga */}
      <group position={[-0.07, hipY, 0]} rotation={[Math.sin(t * 1.4) * 0.15, 0, lerp(0.5, -0.1, sentado) + Math.sin(t * 1.1) * 0.08]}>
        <P geo={geoCola} color={PELO} />
      </group>
      <group position={[0, hipY, 0]} rotation={[0, 0, incl]}>
        {/* torso */}
        <P geo={capsula(0.095, 0.15, 20)} color={PELO} position={[0, 0.15, 0]} scale={[1, resp, 1.05]} />
        {/* pecho y hombros crema */}
        <P geo={esf(0.08, 18)} color={CREMA} position={[0.05, 0.25, 0]} scale={[0.8, 0.65, 1.25]} linea={0} />
        {brazo(-1, brI, manoI)}
        {brazo(1, brD, manoD)}
        {/* cabeza */}
        <group position={[0.03, 0.35, 0]} rotation={[mira * 0.35, mira, -incl - 0.05 + baja * 0.5]}>
          <P geo={esf(0.085, 30)} color={CREMA} scale={[1, 1, 1.02]} />
          {/* gorrito negro */}
          <P geo={geoGorro} color={GORRO} position={[-0.012, 0.012, 0]} rotation={[0, 0, 0.35]} scale={[1.02, 1, 1.03]} />
          <P geo={esf(0.02, 10)} color={GORRO} position={[0.055, 0.058, 0]} scale={[1.2, 0.6, 1.4]} linea={0} silueta={0} />
          {/* cara rosada */}
          <P geo={esf(0.05, 20)} color={PIEL} position={[0.052, -0.012, 0]} scale={[0.6, 0.95, 0.9]} silueta={0} />
          <P geo={esf(0.034, 16)} color={PIEL} position={[0.07, -0.038, 0]} scale={[0.6, 0.7, 0.95]} />
          {/* orejas */}
          {[-1, 1].map((s) => (
            <P key={`e${s}`} geo={esf(0.022, 12)} color={PIEL} position={[0.0, 0.0, s * 0.084]} scale={[0.7, 1, 0.45]} />
          ))}
          {/* ojos y cejas serias */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.0125, 12)} color="#3a2416" position={[0.09, 0.008, s * 0.024]} scale={[0.6, ojo, 1]} silueta={0.6} />
              {ojo > 0.5 && <P geo={esf(0.0035, 6)} color="#ffffff" position={[0.098, 0.012, s * 0.022]} linea={0} silueta={0} sombra={false} />}
              <P geo={capsula(0.005, 0.022, 6)} color="#6a4a3a" position={[0.088, 0.03 - serio * 0.004, s * 0.024]} rotation={[Math.PI / 2 + s * (0.25 + serio * 0.35), 0, 0]} linea={0} silueta={0} />
            </group>
          ))}
          {/* nariz */}
          {[-1, 1].map((s) => (
            <P key={`n${s}`} geo={esf(0.0028, 6)} color="#4a2a1a" position={[0.095, -0.024, s * 0.005]} linea={0} silueta={0} />
          ))}
          {/* boca */}
          {grita > 0.05 ? (
            <group position={[0.092, -0.052, 0]}>
              <P geo={esf(0.016, 12)} color="#7a2a2a" scale={[0.6, 1.2 * grita, 1.1]} silueta={0} />
              {[-1, 1].map((s) => (
                <P key={s} geo={G('colmillo', () => new THREE.ConeGeometry(0.004, 0.012, 6))} color="#ffffff" position={[0.004, 0.012 * grita, s * 0.008]} rotation={[Math.PI, 0, 0]} linea={0} silueta={0} />
              ))}
            </group>
          ) : (
            <P geo={capsula(0.0025, 0.022, 6)} color="#5a3a2a" position={[0.096, -0.05 - serio * 0.002, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const Banana: React.FC<{pelada?: number}> = ({pelada = 0}) => (
  <group>
    <P geo={G('banana', () => tuboAhusado([new THREE.Vector3(-0.08, 0.03, 0), new THREE.Vector3(-0.03, 0.0, 0), new THREE.Vector3(0.03, 0.0, 0), new THREE.Vector3(0.08, 0.03, 0)], (u) => 0.016 + Math.sin(u * Math.PI) * 0.01, 24, 10))} color={pelada > 0.5 ? '#f6ecc8' : '#f2d040'} />
    <P geo={capsula(0.005, 0.015)} color="#5a4020" position={[-0.088, 0.035, 0]} rotation={[0, 0, 0.6]} silueta={0} />
  </group>
);
const Cascara: React.FC = () => (
  <group>
    {[0, 1, 2].map((k) => (
      <P key={k} geo={capsula(0.012, 0.07, 6)} color="#e8c030" position={[Math.cos(k * 2.1) * 0.03, 0.008, Math.sin(k * 2.1) * 0.03]} rotation={[Math.PI / 2, 0, k * 2.1]} scale={[1, 1, 0.35]} />
    ))}
    <P geo={esf(0.012, 8)} color="#6a5020" position={[0, 0.01, 0]} />
  </group>
);
const Naranja: React.FC<{mitad?: boolean}> = ({mitad}) =>
  mitad ? (
    <group>
      <P geo={G('mediaNaranja', () => new THREE.SphereGeometry(0.04, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2))} color="#f29a2a" rotation={[Math.PI, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.038, 18]} />
        <meshToonMaterial color="#ffc060" />
      </mesh>
    </group>
  ) : (
    <P geo={esf(0.04, 18)} color="#f29a2a" />
  );
const Piedra: React.FC = () => <P geo={esf(0.045, 10)} color="#8a8a86" scale={[1.2, 0.85, 1]} />;
const Nuez: React.FC<{rota?: number}> = ({rota = 0}) =>
  rota < 0.5 ? (
    <P geo={esf(0.022, 12)} color="#9a6a3a" scale={[1, 0.85, 1]} />
  ) : (
    <group>
      {[0, 1, 2, 3].map((k) => (
        <P key={k} geo={G('cascaraNuez', () => new THREE.SphereGeometry(0.022, 10, 6, 0, Math.PI / 2, 0, Math.PI / 2))} color="#9a6a3a" position={[Math.cos(k * 1.6) * 0.03 * rota, 0.005, Math.sin(k * 1.6) * 0.03 * rota]} rotation={[0, k * 1.6, 0]} />
      ))}
      <P geo={esf(0.012, 8)} color="#e8d2a0" position={[0, 0.008, 0]} linea={0} />
    </group>
  );
const Palito: React.FC<{bicho?: boolean}> = ({bicho}) => (
  <group>
    <P geo={cil(0.006, 0.008, 0.3, 6)} color="#8a6040" rotation={[0, 0, Math.PI / 2]} />
    {bicho && <P geo={capsula(0.018, 0.05, 10)} color="#f6eed0" position={[0.17, 0.01, 0]} rotation={[0, 0, 0.6]} />}
  </group>
);

let _txt: Record<string, THREE.CanvasTexture> = {};
const texTexto = (s: string, color = '#ffffff', fondo = '') =>
  (_txt[s + color + fondo] ??= canvasTex(256, 256, (g) => {
    if (fondo) {
      g.fillStyle = fondo;
      g.fillRect(0, 0, 256, 256);
    }
    g.font = 'bold 200px sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 18;
    g.strokeStyle = '#16171c';
    g.strokeText(s, 128, 200);
    g.fillStyle = color;
    g.fillText(s, 128, 200);
  }));
let _corazon: THREE.CanvasTexture | null = null;
const texCorazon = () =>
  (_corazon ??= canvasTex(128, 128, (g) => {
    g.fillStyle = '#ff5a7a';
    g.strokeStyle = '#16171c';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(64, 112);
    g.bezierCurveTo(8, 70, 12, 18, 42, 18);
    g.bezierCurveTo(56, 18, 64, 30, 64, 40);
    g.bezierCurveTo(64, 30, 72, 18, 86, 18);
    g.bezierCurveTo(116, 18, 120, 70, 64, 112);
    g.fill();
    g.stroke();
  }));

/** Jaula de transporte azul para el mono. */
const Jaula: React.FC = () => (
  <group>
    <P geo={cajaR(0.72, 0.05, 0.5, 0.02)} color="#2f6fb8" position={[0, 0.025, 0]} />
    <P geo={cajaR(0.74, 0.06, 0.52, 0.02)} color="#2f6fb8" position={[0, 0.55, 0]} />
    <P geo={cajaR(0.72, 0.5, 0.04, 0.02)} color="#2f6fb8" position={[0, 0.3, -0.23]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.04, 0.5, 0.5, 0.02)} color="#2f6fb8" position={[s * 0.34, 0.3, 0]} />
    ))}
    {Array.from({length: 6}, (_, i) => (
      <P key={`b${i}`} geo={cil(0.006, 0.006, 0.48, 6)} color="#c8ccd4" position={[-0.25 + i * 0.1, 0.3, 0.245]} linea={0} silueta={0.6} />
    ))}
    <P geo={toro(0.08, 0.016)} color="#2f6fb8" position={[0, 0.62, 0]} scale={[1.4, 1, 1]} />
    <P geo={cajaR(0.5, 0.012, 0.4, 0.004)} color="#d9c08a" position={[0, 0.056, 0]} linea={0} />
  </group>
);

// ---------- cocina ----------
const MOS = '#d8e8f0';
const Cajon: React.FC<{abre: number; x: number; y: number}> = ({abre, x, y}) => (
  <group position={[x, y, -1.4 + abre * 0.32]}>
    <P geo={cajaR(0.5, 0.18, 0.04, 0.01)} color="#f4efe4" position={[0, 0, 0.02]} />
    <P geo={cajaR(0.16, 0.025, 0.03, 0.008)} color="#8a8e96" position={[0, 0.02, 0.05]} linea={0} />
    {abre > 0.05 && <P geo={cajaR(0.46, 0.14, 0.4, 0.01)} color="#c8b090" position={[0, -0.01, -0.2]} />}
  </group>
);
const Frasco: React.FC<{tapa?: number; color?: string; roto?: boolean}> = ({tapa = 0, color = '#c87a3a', roto}) =>
  roto ? (
    <group>
      {[0, 1, 2, 3, 4].map((k) => (
        <P key={k} geo={G('vidrioRoto', () => new THREE.TetrahedronGeometry(0.03))} color="#cfe6ee" position={[Math.cos(k * 1.3) * 0.08, 0.01, Math.sin(k * 1.3) * 0.06]} rotation={[k, k * 2, 0]} scale={[1, 0.4, 1]} />
      ))}
      <P geo={esf(0.09, 14)} color={color} position={[0, 0.0, 0]} scale={[1, 0.08, 0.8]} linea={0} />
    </group>
  ) : (
    <group>
      <P geo={cil(0.05, 0.05, 0.13, 18)} color="#e4f2f6" position={[0, 0.065, 0]} opacity={1} />
      <P geo={cil(0.045, 0.045, 0.09, 16)} color={color} position={[0, 0.05, 0]} linea={0} silueta={0} />
      <group position={[0, 0.14 + tapa * 0.1, 0]} rotation={[0, tapa * 6, tapa * 0.6]}>
        <P geo={cil(0.053, 0.053, 0.025, 18)} color="#d8402e" />
      </group>
    </group>
  );
const Plato: React.FC = () => <P geo={cil(0.11, 0.08, 0.02, 24)} color="#f8f6f0" />;
const Pedazos: React.FC<{n?: number; color?: string; r0?: number}> = ({n = 7, color = '#f8f6f0', r0 = 0.18}) => (
  <group>
    {Array.from({length: n}, (_, k) => (
      <P key={k} geo={G('trozoPlato', () => new THREE.TetrahedronGeometry(0.035))} color={color} position={[Math.cos(k * 2.3) * r0 * (0.4 + rnd(k) * 0.6), 0.01, Math.sin(k * 2.3) * r0 * (0.4 + rnd(k + 2) * 0.6)]} rotation={[k, k * 1.7, 0]} scale={[1, 0.35, 1]} />
    ))}
  </group>
);
const Mochila: React.FC<{abre: number}> = ({abre}) => (
  <group>
    <P geo={cajaR(0.3, 0.36, 0.16, 0.06)} color="#4a7a3a" position={[0, 0.18, 0]} />
    <P geo={cajaR(0.22, 0.14, 0.04, 0.03)} color="#3e6a30" position={[0, 0.12, 0.09]} />
    <group position={[0, 0.34, 0.08]} rotation={[-abre * 1.6, 0, 0]}>
      <P geo={cajaR(0.28, 0.02, 0.16, 0.01)} color="#3e6a30" position={[0, 0, -0.08]} />
    </group>
    <P geo={esf(0.012, 8)} color="#c8ccd4" position={[lerp(-0.12, 0.12, abre), 0.34, 0.085]} linea={0} />
    {abre > 0.3 && <P geo={esf(0.05, 10)} color="#e0453a" position={[0, 0.36, 0]} scale={[1, 0.5, 1]} />}
  </group>
);
const Reloj: React.FC<{t: number; rapido: number}> = ({t, rapido}) => (
  <group>
    <P geo={cil(0.2, 0.2, 0.04, 32)} color="#f8f6f0" rotation={[Math.PI / 2, 0, 0]} />
    <P geo={toro(0.2, 0.02)} color="#d8402e" />
    {Array.from({length: 12}, (_, i) => (
      <P key={i} geo={esf(0.01, 6)} color="#16171c" position={[Math.sin((i / 12) * Math.PI * 2) * 0.16, Math.cos((i / 12) * Math.PI * 2) * 0.16, 0.025]} linea={0} silueta={0} />
    ))}
    <group position={[0, 0, 0.03]} rotation={[0, 0, -t * 0.2 - rapido * (t * 6)]}>
      <P geo={capsula(0.008, 0.08, 6)} color="#16171c" position={[0, 0.05, 0]} linea={0} silueta={0} />
    </group>
    <group position={[0, 0, 0.035]} rotation={[0, 0, -t * 2 - rapido * (t * 60)]}>
      <P geo={capsula(0.005, 0.13, 6)} color="#16171c" position={[0, 0.075, 0]} linea={0} silueta={0} />
    </group>
  </group>
);
const Torta: React.FC<{t: number}> = ({t}) => (
  <group>
    <P geo={cil(0.2, 0.2, 0.14, 32)} color="#f4d2dc" position={[0, 0.07, 0]} />
    <P geo={cil(0.205, 0.205, 0.03, 32)} color="#fff8f0" position={[0, 0.14, 0]} />
    {[-1, 1].map((s, i) => (
      <group key={s} position={[s * 0.07, 0.26, 0]}>
        <sprite scale={[0.18, 0.18, 1]}>
          <spriteMaterial map={texTexto(i === 0 ? '4' : '0', '#7ac0f0')} transparent depthWrite={false} />
        </sprite>
        <Sprite tex={texEstrella()} pos={[0, 0.11 + Math.sin(t * 20 + s) * 0.005, 0]} escala={[0.06, 0.08]} o={1} rot={0} />
      </group>
    ))}
    <P geo={cil(0.26, 0.24, 0.02, 32)} color="#e8e4dc" position={[0, 0.0, 0]} />
  </group>
);

type EstCocina = {salida: number; cajon: number; cajon2: number; puerta: number; heladera: number; asaltada: boolean; platos: 'mesada' | 'cayendo' | 'rotos'; caen: number; frasco: number; mochila: number; reloj: number};
const Cocina: React.FC<{t: number; e: EstCocina}> = ({t, e}) => (
  <group>
    <Plano w={14} h={10} tex={texPisoTablas()} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={14} h={4} tex={texParedPaneles('#e6e0cc', [14, 1])} position={[0, 2, -2]} />
    <Plano w={10} h={4} tex={texParedPaneles('#dcd6c2', [10, 1])} position={[-2.4, 2, 3]} rotation={[0, Math.PI / 2, 0]} />
    {/* azulejos detrás de la mesada */}
    <P geo={cajaR(2.7, 0.55, 0.02, 0.005)} color="#cfe4ea" position={[-0.3, 1.2, -1.99]} linea={0} />
    {/* muebles bajos */}
    <P geo={cajaR(2.7, 0.86, 0.6, 0.02)} color="#f4efe4" position={[-0.3, 0.43, -1.7]} />
    <P geo={cajaR(2.76, 0.05, 0.64, 0.015)} color="#9a7a5a" position={[-0.3, 0.885, -1.68]} />
    <Cajon abre={e.cajon} x={-1.2} y={0.74} />
    <Cajon abre={e.cajon2} x={-0.6} y={0.74} />
    <Cajon abre={0} x={0.0} y={0.74} />
    <Cajon abre={0} x={0.6} y={0.74} />
    {/* puertitas abajo */}
    {[-1.2, -0.6, 0.0, 0.6].map((x, i) => (
      <group key={x} position={[x - 0.24, 0.35, -1.38]} rotation={[0, i === 1 ? -e.puerta * 1.6 : 0, 0]}>
        <P geo={cajaR(0.48, 0.5, 0.03, 0.01)} color="#eae4d6" position={[0.24, 0, 0]} />
        <P geo={esf(0.018, 8)} color="#8a8e96" position={[0.42, 0.15, 0.02]} linea={0} />
      </group>
    ))}
    {/* alacenas arriba */}
    <P geo={cajaR(2.0, 0.6, 0.35, 0.02)} color="#f4efe4" position={[-0.6, 1.9, -1.82]} />
    {[-1.35, -0.85, -0.35, 0.15].map((x) => (
      <P key={x} geo={esf(0.016, 8)} color="#8a8e96" position={[x + 0.2, 1.7, -1.63]} linea={0} />
    ))}
    {/* ventana */}
    <group position={[0.75, 1.75, -1.97]}>
      <P geo={cajaR(0.7, 0.7, 0.06, 0.02)} color="#ffffff" />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshBasicMaterial color="#bfe4f4" toneMapped={false} />
      </mesh>
      <P geo={cajaR(0.03, 0.6, 0.03, 0.005)} color="#ffffff" position={[0, 0, 0.04]} linea={0} />
    </group>
    {/* heladera */}
    <group position={[1.55, 0, -1.62]}>
      <P geo={cajaR(0.74, 1.8, 0.7, 0.05)} color="#f4f6f8" position={[0, 0.9, 0]} />
      <group position={[0.37, 0, 0.36]} rotation={[0, e.heladera * 1.7, 0]}>
        <P geo={cajaR(0.74, 1.76, 0.05, 0.03)} color="#eef2f4" position={[-0.37, 0.9, 0]} />
        <P geo={cajaR(0.03, 0.4, 0.04, 0.01)} color="#9aa0a8" position={[-0.68, 1.1, 0.04]} linea={0} />
      </group>
    </group>
    {/* reloj */}
    <group position={[-0.2, 2.45, -1.96]} scale={0.8}>
      <Reloj t={t} rapido={e.reloj} />
    </group>
    {/* puerta de salida a la izquierda */}
    <group position={[-2.38, 0, -0.4]}>
      <mesh position={[0.005, 1.0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.86, 1.96]} />
        <meshBasicMaterial color="#bfe4a8" toneMapped={false} />
      </mesh>
      <group position={[0.04, 0, -0.43]} rotation={[0, -e.salida * 1.3, 0]}>
        <P geo={cajaR(0.045, 1.96, 0.86, 0.02)} color="#9c6b48" position={[0, 0.98, 0.43]} />
        <P geo={esf(0.035, 14)} color="#e7c35a" position={[0.06, 1.0, 0.78]} />
      </group>
    </group>
    {/* cosas en la mesada */}
    <group position={[0.55, 0.91, -1.75]}>
      <Frasco tapa={e.frasco} color="#c87a3a" />
    </group>
    <group position={[0.75, 0.91, -1.8]}>
      <Frasco color="#e8d070" />
    </group>
    <group position={[-1.45, 0.91, -1.72]}>
      <Mochila abre={e.mochila} />
    </group>
    {e.platos === 'mesada' && (
      <group position={[0.15, 0.92, -1.55]}>
        {[0, 1, 2].map((k) => (
          <group key={k} position={[0, k * 0.022, 0]}>
            <Plato />
          </group>
        ))}
      </group>
    )}
    {e.platos === 'cayendo' &&
      [0, 1, 2].map((k) => {
        const u = cl(e.caen - k * 0.15);
        return (
          <group key={k} position={[0.15 + k * 0.05, lerp(0.95, 0.02, u * u), lerp(-1.55, -1.1 + k * 0.08, u)]} rotation={[u * 2.5, 0, u * k]}>
            {u < 1 ? <Plato /> : <Pedazos />}
          </group>
        );
      })}
    {e.platos === 'rotos' &&
      [0, 1, 2].map((k) => (
        <group key={k} position={[0.15 + k * 0.05, 0.02, -1.1 + k * 0.08]}>
          <Pedazos />
        </group>
      ))}
    {/* desorden del asalto */}
    {e.asaltada && (
      <>
        <P geo={esf(0.35, 20)} color="#fbfaf6" position={[-0.7, 0.005, -0.95]} scale={[1.3, 0.02, 0.9]} linea={0} silueta={0} />
        <group position={[-0.6, 0.06, -0.9]} rotation={[0, 0.5, Math.PI / 2]}>
          <P geo={cajaR(0.16, 0.24, 0.08, 0.02)} color="#f2f0e8" />
        </group>
        <group position={[0.75, 0.0, -1.05]}>
          <Frasco roto color="#7a3a2a" />
        </group>
        {Array.from({length: 18}, (_, i) => (
          <P key={i} geo={esf(0.014, 6)} color={i % 2 ? '#e8b850' : '#d8902a'} position={[0.1 + (rnd(i) - 0.5) * 0.9, 0.01, -0.95 + (rnd(i + 4) - 0.5) * 0.5]} scale={[1.2, 0.5, 1]} linea={0} silueta={0.4} />
        ))}
        <group position={[0.35, 0.92, -1.45]} rotation={[0, 0, Math.PI / 2]}>
          <P geo={cajaR(0.2, 0.28, 0.07, 0.01)} color="#e0453a" />
        </group>
        <group position={[-0.25, 0.01, -0.8]}>
          <Cascara />
        </group>
        <group position={[0.95, 0.01, -0.75]} rotation={[0, 1.2, 0]}>
          <Cascara />
        </group>
      </>
    )}
  </group>
);

// ---------- selva: piedra-yunque, tronco hueco ----------
const YUNQUE: V3 = [SEL + 0.75, 0, 0.75];
const TRONCO_H: V3 = [SEL + 0.9, 0, 1.35];
const Yunque: React.FC = () => <P geo={cajaR(0.5, 0.18, 0.4, 0.08)} color="#9a9a94" position={[0, 0.09, 0]} />;
const TroncoHueco: React.FC = () => (
  <group>
    <P geo={cil(0.2, 0.24, 0.7, 18)} color="#6e4a30" position={[0, 0.35, 0]} />
    <mesh position={[0.152, 0.45, 0.152]} rotation={[0, Math.PI / 4, 0]}>
      <circleGeometry args={[0.05, 16]} />
      <meshBasicMaterial color="#1e140c" />
    </mesh>
    <mesh position={[0, 0.701, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.19, 20]} />
      <meshToonMaterial color="#c89a6a" />
    </mesh>
  </group>
);
const Mosquito: React.FC<{t: number; i: number}> = ({t, i}) => (
  <group rotation={[0, t * 3 + i, 0]}>
    <P geo={esf(0.008, 6)} color="#2a2420" scale={[2, 1, 1]} linea={0} silueta={0.4} />
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.006, s * 0.012]} rotation={[-Math.PI / 2, 0, Math.sin(t * 60) * 0.5 * s]}>
        <circleGeometry args={[0.01, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

// ---------- cámaras ----------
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
const haciaCam = (az: number) => -Math.PI / 2 + az;
const ESC = 1.0;
/** Lugar del mono sobre la mesada. */
const MES: V3 = [-0.55, 0.91, -1.62];

type Tramo = 'tio' | 'cocina' | 'asalto' | 'listo' | 'martillo' | 'palito' | 'abre' | 'naranja' | 'perfume' | 'rompe' | 'grupo' | 'solo' | 'escuela' | 'reloj' | 'cuarenta' | 'casa' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cocina';
  if (t < ev.es1 - 0.1) return 'asalto';
  if (t < ev.hay - 0.15) return 'listo';
  if (t < ev.palitos - 0.35) return 'martillo';
  if (t < ev.abre - 0.15) return 'palito';
  if (t < ev.pero2 - 0.15) return 'abre';
  if (t < ev.es2 - 0.1) return 'naranja';
  if (t < ev.pero3 - 0.15) return 'perfume';
  if (t < ev.es3 - 0.1) return 'rompe';
  if (t < ev.solo - 0.2) return 'grupo';
  if (t < ev.ese3 - 0.15) return 'solo';
  if (t < ev.pero4 - 0.15) return 'escuela';
  if (t < ev.es4 - 0.1) return 'reloj';
  if (t < ev.asi - 0.15) return 'cuarenta';
  if (t < ev.genio - 0.3) return 'casa';
  return 'final';
};
const enSelva = (tr: Tramo) => tr === 'listo' || tr === 'martillo' || tr === 'palito' || tr === 'perfume' || tr === 'grupo' || tr === 'escuela' || tr === 'final';

const estadoCocina = (t: number): EstCocina => ({
  salida: ventana(t, ev.pero3 + 0.1, ev.grita - 0.05, 0.3),
  cajon: t > ev.pero1 - 0.2 ? 1 : 0,
  cajon2: t < ev.cajones - 0.3 ? 0 : r(t, ev.cajones - 0.3, 0.4),
  puerta: t > ev.pero1 - 0.2 ? 1 : 0,
  heladera: t > ev.pero1 - 0.2 && t < ev.es1 ? 0.6 : 0,
  asaltada: t > ev.pero1 - 0.2,
  platos: t < ev.rompe - 0.1 ? 'mesada' : t < ev.rompe + 0.9 ? 'cayendo' : 'rotos',
  caen: cl((t - ev.rompe + 0.1) / 0.6),
  frasco: t < ev.frascos - 0.4 ? 0 : t < ev.pero2 ? r(t, ev.frascos - 0.4, 0.6) : 1,
  mochila: t < ev.cierres - 0.4 ? 0 : r(t, ev.cierres - 0.4, 0.5),
  reloj: tramo(t) === 'reloj' ? r(t, ev.importante - 0.2, 0.5) : 0,
});

/** Grupo de capuchinos en la selva (posiciones y orientaciones). */
const GRUPO: [number, number, number, number, number][] = [
  // x, z, giro, escala, aparece (0..1 del conteo)
  [SEL + 0.72, 0.92, 0.0, 1, 0],
  [SEL + 1.05, 0.95, -0.2, 1, 0.1],
  [SEL + 0.2, 0.45, 0.9, 0.95, 0.2],
  [SEL + 1.35, 0.4, -0.9, 1, 0.3],
  [SEL + 0.75, 0.25, 0.2, 0.9, 0.45],
  [SEL + 1.7, 0.85, -1.2, 0.95, 0.55],
  [SEL - 0.15, 0.95, 1.2, 1, 0.65],
  [SEL + 0.95, -0.25, 0.0, 0.9, 0.75],
  [SEL - 0.3, 0.2, 1.0, 0.85, 0.85],
  [SEL + 2.0, 0.25, -1.4, 0.9, 0.95],
];

const Escena: React.FC<{t: number; ilustrado?: boolean}> = ({t, ilustrado}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[-0.2, 0.8, -1.2]} dir={[0.5, 1, 0.7]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  const parp = Math.sin(t * 1.3 + 1) > 0.97 ? 1 : 0;
  const mono = (p: V3, az: number, props: Partial<React.ComponentProps<typeof Capuchino>> = {}, esc = ESC) => (
    <group position={p} rotation={[0, haciaCam(az), 0]} scale={esc}>
      <Capuchino t={t} parpadea={parp} {...props} />
    </group>
  );

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.4, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const jaula: V3 = [-0.4, 1.0, 0.62];
    cosas = (
      <>
      <Cocina t={t} e={estadoCocina(0)} />
      <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
        <TioCostaRica t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[0, 0.92 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
          <Jaula />
          <group position={[0, 0.06, 0]} rotation={[0, haciaCam(0.3), 0]} scale={0.85}>
            <Capuchino t={t} serio={ventana(t, ev.cara2 - 0.3, ev.felicidades + 0.4, 0.3)} mira={ventana(t, ev.gorrito - 0.2, ev.cara2 - 0.3, 0.3) * 0.25} parpadea={parp} />
          </group>
        </group>
      </group>
      </>
    );
    cam = poseCamara(
      t,
      [
        [0, [-0.5, 1.6, 5.6], [-1.1, 1.25, 0], 42],
        orbP(ev.monito - 0.5, mas(jaula, [0, 0.25, 0]), 1.7, 0.2, 0.1, 34),
        orbP(ev.blanca - 0.4, mas(jaula, [0.02, 0.36, 0]), 1.15, 0.25, 0.1, 30),
        orbP(ev.gorrito - 0.3, mas(jaula, [0.02, 0.38, 0]), 1.1, 0.15, 0.1, 30),
        orbP(ev.cara2 - 0.3, mas(jaula, [0.02, 0.34, 0]), 1.1, 0.3, 0.08, 30),
        [ev.felicidades - 0.25, [-0.3, 1.55, 4.8], [-0.4, 1.25, 0], 42],
      ],
      0.6,
    );
  } else if (!enSelva(tr)) {
    const e = estadoCocina(t);
    let extra: React.ReactNode = null;
    if (tr === 'cocina') {
      const da = r(t, ev.banana - 0.5, 0.5);
      const come = t > ev.listo - 0.2;
      extra = (
        <>
          {mono(MES, 0.5, {brD: come ? [0.1, 1.9] : da > 0.5 ? [0.1, 1.2] : undefined, manoD: da > 0.5 ? <group rotation={[0, 0, 0.6]}><Banana /></group> : null, baja: come ? 0.2 : 0})}
          <group position={[0.3, 0, -1.0]} rotation={[0, -1.35, 0]}>
            <TioCostaRica t={t} anda={0} brazos={0} saluda={0} toca={ventana(t, ev.banana - 0.8, ev.banana + 0.1, 0.25)} />
          </group>
          {da < 0.5 && t > ev.banana - 0.8 && (
            <group position={[lerp(0.05, -0.3, cl((t - ev.banana + 0.8) / 0.5)), 1.05, -1.25]}>
              <Banana />
            </group>
          )}
        </>
      );
      cam = poseCamara(t, [orbP(ev.pones - 0.3, [-0.2, 1.1, -1.4], 3.8, 0.0, 0.12, 40), orbP(ev.banana - 0.6, [-0.3, 1.15, -1.4], 3.0, -0.1, 0.1, 38)], 0.7);
    } else if (tr === 'asalto') {
      // a la mañana: todo revuelto; el mono arriba de la heladera
      extra = mono([-0.35, 2.2, -1.85], 0.2, {brD: [0.1, 1.9], manoD: <Banana pelada={1} />, mira: Math.sin(t * 2) * 0.3});
      cam = poseCamara(t, [orbP(ev.pero1 - 0.15, [-0.15, 1.15, -1.2], 4.8, 0.08, 0.2, 42), orbP(ev.asaltaron - 0.8, [-0.2, 1.2, -1.3], 4.3, -0.05, 0.22, 40)], 1.0);
    } else if (tr === 'abre') {
      // abre cajones, cierres y frascos
      let p: V3 = [-0.55, 0.91, -1.55];
      let props: Partial<React.ComponentProps<typeof Capuchino>> = {};
      if (t < ev.cierres - 0.6) {
        p = [-0.6, 0.91, -1.6];
        props = {brD: [0.1, 0.9 + ventana(t, ev.cajones - 0.4, ev.cajones + 0.3, 0.2) * 0.4], baja: 0.3};
        cam = orb([-0.6, 0.85, -1.4], 1.9, 0.2, 0.2, 36);
      } else if (t < ev.frascos - 0.55) {
        p = [-1.2, 0.91, -1.62];
        props = {brD: [0.2, 1.1 + Math.sin(t * 8) * 0.2], brI: [0.1, 1.0], baja: 0.3};
        cam = orb([-1.3, 1.1, -1.6], 1.7, 0.35, 0.2, 36);
      } else {
        p = [0.35, 0.91, -1.68];
        const gira = ventana(t, ev.frascos - 0.5, ev.ese1, 0.2);
        props = {brD: [0.25, 1.4 + Math.sin(t * 14) * 0.25 * gira], brI: [0.2, 1.1], baja: 0.2, serio: 0.6};
        cam = poseCamara(t, [orbP(ev.frascos - 0.55, [0.45, 1.1, -1.7], 1.7, 0.15, 0.2, 36), orbP(ev.ese1 - 0.2, [0.4, 1.05, -1.6], 2.1, 0.2, 0.18, 36)], 0.5);
      }
      extra = mono(p, 0.35, props);
    } else if (tr === 'naranja') {
      const fr = Math.sin(t * 9);
      extra = (
        <>
          {mono(MES, 0.4, {brD: [0.35 + fr * 0.25, 1.2 + fr * 0.4], brI: [0.3 - fr * 0.25, 1.0 - fr * 0.3], manoD: <Naranja mitad />, serio: 0.4})}
          <group position={[MES[0] + 0.25, MES[1] + 0.02, MES[2] + 0.1]}>
            <Naranja mitad />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(ev.pero2 - 0.15, mas(MES, [0, 0.25, 0]), 2.4, 0.3, 0.15, 38), orbP(ev.naranja - 0.4, mas(MES, [0, 0.25, 0]), 1.6, 0.25, 0.12, 34)], 0.7);
    } else if (tr === 'rompe') {
      const sale = r(t, ev.pero3, 0.9);
      const grita = ventana(t, ev.grita - 0.1, ev.es3, 0.15);
      const empuja = ventana(t, ev.rompe - 0.3, ev.todo + 0.3, 0.15);
      extra = (
        <>
          {t < ev.grita - 0.1 && (
            <group position={[lerp(-1.4, -2.6, sale), 0, -0.55]} rotation={[0, -Math.PI / 2 + (1 - sale) * 0.9, 0]}>
              <TioCostaRica t={t} anda={sale < 1 ? 1 : 0} brazos={0} saluda={ventana(t, ev.pero3 - 0.2, ev.sales + 0.6, 0.2)} />
            </group>
          )}
          {mono([0.0, 0.91, -1.62], 0.45, {grita, brD: [0.2, lerp(0.6, 1.5, empuja) + (grita > 0.5 ? 1.0 : 0)], brI: [0.2, grita > 0.5 ? 2.4 : 0.6], tiembla: grita})}
        </>
      );
      cam = poseCamara(t, [orbP(ev.pero3 - 0.15, [-1.25, 1.0, -0.7], 6.0, 0.1, 0.12, 42), orbP(ev.grita - 0.3, [0.05, 0.75, -1.4], 2.6, 0.35, 0.18, 38)], 0.6);
    } else if (tr === 'solo') {
      const u = (t - ev.solo) * 1.1;
      extra = mono([lerp(-1.0, -0.25, (Math.sin(u) + 1) / 2), 0.91, -1.62], Math.cos(u) > 0 ? 1.3 : -0.9, {sentado: 0, anda: 1, tiembla: 1, grita: ventana(t, ev.estresa - 0.1, ev.ese3, 0.1)});
      cam = orb([-0.6, 1.0, -1.5], 3.0, 0.2, 0.15, 40);
    } else if (tr === 'reloj') {
      extra = mono(MES, 0.3, {mira: 0.3, baja: -0.4});
      cam = poseCamara(t, [orbP(ev.pero4 - 0.15, [-0.35, 1.6, -1.6], 3.2, 0.15, 0.1, 40), orbP(ev.vive - 0.4, [-0.3, 1.75, -1.7], 2.6, 0.1, 0.05, 38)], 0.8);
    } else if (tr === 'cuarenta') {
      const torta = r(t, ev.vivir - 0.3, 0.4);
      const comp = t > ev.seria - 0.3;
      const problema = ventana(t, ev.problema - 0.4, ev.toda - 0.1, 0.2);
      const canas = r(t, ev.toda - 0.2, 0.7);
      extra = comp ? (
        <>
          <group position={[-0.3, 0, -0.9]} rotation={[0, 0.2, 0]}>
            <TioCostaRica t={t} anda={0} brazos={0} saluda={0} susto={problema} canas={canas} />
            {/* el mono en el hombro */}
            <group position={[0.5, 1.66, 0.05]} rotation={[0, haciaCam(0.2) - 0.1, 0]} scale={0.7}>
              <Capuchino t={t} brD={problema > 0.3 ? [0.2, 2.6 + Math.sin(t * 12) * 0.3] : [0.3, 1.2]} brI={problema > 0.3 ? [0.1, 2.3] : [0.2, 0.6]} grita={problema * 0.7} parpadea={parp} />
            </group>
          </group>
          {torta > 0 && (
            <group position={[0.55, 0.91, -1.6]} scale={0.8}>
              <Torta t={t} />
            </group>
          )}
        </>
      ) : (
        <>
          {mono([-0.25, 0.91, -1.62], 0.5, {brD: [0.1, 1.2 + Math.sin(t * 6) * 0.1]})}
          {torta > 0 && (
            <group position={[0.15, 0.91, -1.6]} scale={torta}>
              <Torta t={t} />
            </group>
          )}
        </>
      );
      cam = poseCamara(t, [orbP(ev.es4 - 0.1, [0.0, 1.15, -1.55], 2.2, 0.15, 0.12, 38), orbP(ev.seria - 0.35, [-0.1, 1.4, -0.9], 4.2, 0.3, 0.1, 40)], 0.6);
    } else {
      // casa (final en la cocina): bebé que crece
      const crece = r(t, ev.crece - 0.2, 0.7);
      extra = (
        <>
          <group position={[0.85, 0, -0.85]} rotation={[0, -0.8, 0]}>
            <TioCostaRica t={t} anda={0} brazos={0} saluda={0} canas={1} apunta={ventana(t, ev.bebe - 0.3, ev.crece + 0.4, 0.2)} />
          </group>
          {mono([-0.3, 0.91, -1.62], 0.5, {serio: crece * 0.5}, lerp(0.45, 1.0, crece))}
          <group position={[0.55, 0.91, -1.6]} scale={0.8}>
            <Torta t={t} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(ev.asi - 0.15, [0.1, 1.15, -1.1], 4.0, 0.12, 0.12, 40), orbP(ev.bebe - 0.5, [-0.3, 1.15, -1.55], 2.0, 0.2, 0.12, 36)], 0.7);
    }
    cosas = (
      <>
        <Cocina t={t} e={e} />
        {extra}
      </>
    );
  } else {
    luz = <LucesSuaves area={5} centro={[SEL + 0.8, 0.4, 0.5]} dir={[0.5, 1, 0.6]} sol={1.2} cielo={2.2} tono="#f4ffe6" />;
    if (tr === 'listo') {
      const P0: V3 = [YUNQUE[0] - 0.05, 0.18, YUNQUE[2]];
      cosas = (
        <>
          <group position={YUNQUE}>
            <Yunque />
          </group>
          {mono(P0, 0.5, {serio: 0.5, mira: Math.sin(t * 1.5) * 0.2})}
        </>
      );
      cam = poseCamara(t, [orbP(ev.es1, mas(P0, [0, 0.3, 0]), 3.0, 0.4, 0.2, 40), orbP(ev.inteligentes - 0.6, mas(P0, [0, 0.38, 0]), 1.3, 0.45, 0.12, 32)], 0.8);
    } else if (tr === 'martillo') {
      const P0: V3 = [YUNQUE[0] - 0.22, 0, YUNQUE[2]];
      const golpes = [ev.martillo + 0.05, ev.nueces];
      let alza = 0;
      for (const g of golpes) alza = Math.max(alza, ventana(t, g - 0.55, g, 0.25) * (t < g ? 1 : 0));
      const rota = t > ev.nueces ? 1 : 0;
      const piedraEnMano = <Piedra />;
      cosas = (
        <>
          <group position={YUNQUE}>
            <Yunque />
          </group>
          <group position={[YUNQUE[0] + 0.02, 0.2, YUNQUE[2] + 0.02]}>
            <Nuez rota={rota * cl((t - ev.nueces) / 0.3 + 0.5)} />
          </group>
          {mono(P0, 0, {brD: [0.25, lerp(1.25, 2.7, alza)], brI: [-0.25, lerp(1.25, 2.7, alza)], manoD: piedraEnMano, baja: 0.35, serio: 0.6})}
        </>
      );
      cam = poseCamara(t, [orbP(ev.hay - 0.15, mas(YUNQUE, [-0.1, 0.35, 0]), 2.2, 0.6, 0.15, 38), orbP(ev.martillo - 0.4, mas(YUNQUE, [-0.1, 0.3, 0]), 1.6, 0.7, 0.18, 34)], 0.7);
    } else if (tr === 'palito') {
      const P0: V3 = [TRONCO_H[0] + 0.4, 0, TRONCO_H[2] + 0.4];
      const mete = ventana(t, ev.palitos - 0.1, ev.bichos1 - 0.05, 0.25);
      const saca = t > ev.bichos1 - 0.1;
      cosas = (
        <>
          <group position={TRONCO_H}>
            <TroncoHueco />
          </group>
          {mono(P0, (5 * Math.PI) / 4, {brD: [0.05, saca ? 2.1 : 1.45 + mete * 0.1], manoD: <group rotation={[0, 0, -1.45]} position={[0.0, 0.05 + mete * 0.05, 0]}><Palito bicho={saca} /></group>, baja: 0.1, mira: saca ? -0.6 : 0, serio: 0.5})}
        </>
      );
      cam = poseCamara(t, [orbP(ev.palitos - 0.35, [TRONCO_H[0] + 0.25, 0.38, TRONCO_H[2] + 0.25], 2.2, -0.75, 0.15, 36), orbP(ev.sacar - 0.3, [TRONCO_H[0] + 0.3, 0.45, TRONCO_H[2] + 0.3], 1.9, -0.8, 0.12, 34)], 0.7);
    } else if (tr === 'perfume') {
      const P0: V3 = [YUNQUE[0] - 0.05, 0.18, YUNQUE[2]];
      const fr = Math.sin(t * 9) * ventana(t, ev.es2, ev.sueltan, 0.2);
      const obj = t < ev.hojas - 0.2 ? <Naranja mitad /> : t < ev.hormigas - 0.2 ? <P geo={esf(0.06, 10)} color="#4f8f3e" scale={[1.4, 0.4, 0.9]} /> : <P geo={esf(0.02, 8)} color="#1a1410" />;
      cosas = (
        <>
          <group position={YUNQUE}>
            <Yunque />
          </group>
          {mono(P0, 0.4, {brD: [0.35 + fr * 0.3, 1.1 + fr * 0.45], brI: [0.3 - fr * 0.3, 1.0 - fr * 0.35], manoD: t < ev.sueltan ? obj : null, serio: 0.3, baja: t > ev.cura ? -0.2 : 0})}
          {/* hormigas que vienen por la piedra */}
          {t > ev.hormigas - 1.0 &&
            t < ev.sueltan &&
            Array.from({length: 8}, (_, i) => {
              const u = ((t - ev.hormigas) * 0.25 + i / 8) % 1;
              return <P key={i} geo={esf(0.008, 6)} color="#1a1410" position={[YUNQUE[0] + 0.25 - u * 0.25, 0.185, YUNQUE[2] + 0.1 - u * 0.05]} scale={[1.6, 1, 1]} linea={0} silueta={0} />;
            })}
          {/* mosquitos que se van */}
          {t > ev.sueltan - 0.6 &&
            Array.from({length: 6}, (_, i) => {
              const va = r(t, ev.espanta - 0.1 + i * 0.05, 0.9);
              const a = i * 1.05;
              const d = 0.28 + va * 1.4;
              return (
                <group key={`m${i}`} position={[P0[0] + Math.cos(a) * d, P0[1] + 0.35 + Math.sin(t * 7 + i) * 0.04 + va * 0.5, P0[2] + Math.sin(a) * d * 0.6]} scale={1.5}>
                  <Mosquito t={t} i={i} />
                </group>
              );
            })}
          {/* olor: ondas verdes que suben */}
          {t > ev.sueltan - 0.2 &&
            [0, 1, 2, 3].map((i) => {
              const ph = (t * 0.7 + i / 4) % 1;
              return (
                <sprite key={`o${i}`} position={[P0[0] + (i - 1.5) * 0.09, P0[1] + 0.3 + ph * 0.4, P0[2] + 0.1]} scale={[0.1, 0.25, 1]}>
                  <spriteMaterial map={texOndas()} color="#7ad04a" transparent opacity={Math.sin(ph * Math.PI) * 0.9 * (1 - r(t, ev.ese2 + 0.3, 0.4))} depthWrite={false} />
                </sprite>
              );
            })}
          {/* le cura la piel */}
          {t > ev.cura - 0.2 &&
            t < ev.ese2 + 0.3 &&
            [0, 1, 2].map((i) => {
              const ph = (t * 1.2 + i / 3) % 1;
              return <Sprite key={`c${i}`} tex={texEstrella()} pos={[P0[0] + (rnd(i) - 0.5) * 0.25, P0[1] + 0.15 + rnd(i + 3) * 0.3, P0[2] + 0.15]} escala={[0.06, 0.06]} o={Math.sin(ph * Math.PI)} rot={t * 2 + i} />;
            })}
        </>
      );
      cam = poseCamara(
        t,
        [
          orbP(ev.es2, mas(P0, [0, 0.28, 0]), 1.6, 0.45, 0.15, 34),
          orbP(ev.hormigas - 0.4, mas(P0, [0.08, 0.2, 0]), 1.4, 0.5, 0.25, 34),
          orbP(ev.sueltan - 0.4, mas(P0, [0, 0.38, 0]), 2.4, 0.45, 0.12, 38),
          orbP(ev.ese2 - 0.3, mas(P0, [0, 0.18, 0]), 1.9, 0.45, 0.12, 34),
        ],
        0.7,
      );
    } else if (tr === 'grupo' || tr === 'escuela' || tr === 'final') {
      const cuenta = tr === 'grupo' ? r(t, ev.grupos - 0.3, ev.treinta + 0.5 - ev.grupos) : 1;
      const acic = ventana(t, ev.acicalan - 0.3, ev.juegan - 0.2, 0.2);
      const juega = ventana(t, ev.juegan - 0.2, ev.cuidan - 0.2, 0.2);
      const cuida = t > ev.cuidan - 0.3 && tr === 'grupo';
      const lista = GRUPO.map(([x, z, g, s, ap], i) => {
        const k = cl((cuenta - ap) / 0.08);
        if (k <= 0) return null;
        let props: Partial<React.ComponentProps<typeof Capuchino>> = {mira: Math.sin(t * 0.9 + i) * 0.3};
        let p: V3 = [x, 0, z];
        let giro = g;
        if (i === 0) props = {brD: [0.2, 1.2 + Math.sin(t * 7) * 0.25 * acic], baja: 0.3 * acic};
        if (i === 1) props = {baja: 0.35 * acic, serio: 0};
        if ((i === 2 || i === 3) && juega > 0) {
          const a = (t - ev.juegan) * 2.4 + (i === 2 ? 0 : Math.PI * 0.7);
          p = [SEL + 0.75 + Math.cos(a) * 0.45, 0, 0.55 + Math.sin(a) * 0.3];
          giro = -a + Math.PI;
          props = {sentado: 0, anda: 1};
        }
        return (
          <group key={i} position={p} rotation={[0, giro, 0]} scale={s * (k < 1 ? 0.4 + 0.6 * k : 1)}>
            <Capuchino t={t + i} parpadea={parp} {...props} />
          </group>
        );
      });
      let extra: React.ReactNode = null;
      let P1: V3 = [SEL + 0.75, 0, 0.5];
      if (tr === 'grupo') {
        extra = cuida && (
          <>
            <group position={[SEL + 1.05 + 0.02, 0.33, 0.95]} rotation={[0, -0.4 + 0.3, 0]} scale={0.38}>
              <Capuchino t={t + 5} parpadea={parp} sentado={0.2} />
            </group>
            {[0, 1, 2].map((i) => {
              const ph = (t * 0.8 + i / 3) % 1;
              return (
                <sprite key={i} position={[SEL + 1.05 + (i - 1) * 0.15, 0.6 + ph * 0.35, 1.0]} scale={[0.09, 0.09, 1]}>
                  <spriteMaterial map={texCorazon()} transparent opacity={Math.sin(ph * Math.PI)} depthWrite={false} />
                </sprite>
              );
            })}
          </>
        );
        cam = poseCamara(
          t,
          [
            orbP(ev.es3, [SEL + 0.8, 0.35, 0.5], 4.0, 0.2, 0.25, 42),
            orbP(ev.acicalan - 0.4, [SEL + 0.9, 0.3, 0.93], 2.6, 0.2, 0.15, 36),
            orbP(ev.juegan - 0.3, [SEL + 0.75, 0.3, 0.55], 2.9, 0.2, 0.3, 38),
            orbP(ev.cuidan - 0.3, [SEL + 1.05, 0.38, 0.95], 2.0, -0.1, 0.15, 34),
          ],
          0.6,
        );
      } else if (tr === 'escuela') {
        // un joven mira al grande romper la nuez y lo copia
        const g = Math.abs(Math.sin((t - ev.ese3) * 5));
        extra = (
          <>
            <group position={YUNQUE}>
              <Yunque />
            </group>
            {mono([YUNQUE[0] - 0.22, 0, YUNQUE[2]], 0, {brD: [0.25, lerp(1.25, 2.5, g)], brI: [-0.25, lerp(1.25, 2.5, g)], manoD: <Piedra />, baja: 0.35})}
            {mono([YUNQUE[0] + 0.33, 0, YUNQUE[2] + 0.14], (3 * Math.PI) / 2 - 0.5, {brD: [0.25, lerp(1.25, 2.3, Math.abs(Math.sin((t - ev.ese3) * 5 - 0.6)))], manoD: <group scale={0.6}><Piedra /></group>, mira: 0.3}, 0.55)}
          </>
        );
        cam = orb(mas(YUNQUE, [0.08, 0.28, 0.1]), 2.3, 0.25, 0.18, 36);
      } else {
        // final: el genio vuelve con su grupo
        const llega = r(t, ev.necesita + 0.1, 1.4);
        P1 = [lerp(SEL + 2.6, SEL + 1.3, llega), 0, lerp(1.3, 1.15, llega)];
        extra = (
          <group position={P1} rotation={[0, llega <= 0 ? haciaCam(0.25) : llega < 1 ? Math.PI - 0.1 : haciaCam(0.2), 0]}>
            <Capuchino t={t} sentado={llega > 0 && llega < 1 ? 0 : 1} anda={llega > 0 && llega < 1 ? 1 : 0} parpadea={parp} serio={0.5} />
          </group>
        );
        cam =
          llega <= 0
            ? orb([SEL + 2.6, 0.3, 1.3], 1.6, 0.15, 0.1, 34)
            : llega < 1
              ? orb([P1[0] - 0.22, 0.31, P1[2]], lerp(1.9, 2.4, llega), 0.15, lerp(0.1, 0.12, llega), lerp(34, 36, llega))
              : poseCamara(t, [orbP(ev.necesita + 1.5, [SEL + 1.3, 0.31, 1.15], 2.4, 0.15, 0.12, 36), orbP(ev.selva + 0.5, [SEL + 0.9, 0.5, 0.6], 4.2, 0.2, 0.2, 42)], 0.8);
      }
      cosas = (
        <>
          {tr !== 'escuela' && lista}
          {extra}
        </>
      );
    } else {
      cam = orb([SEL, 1, 0], 3, 0, 0.2, 40);
    }
  }

  return (
    <ConAcabado ilustrado={ilustrado}>
      <Camara {...tele(cam!, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enSelva(tr) ? <Selva t={t} flor={0} colmena={0} /> : null}
      {cosas}
      {ilustrado && <Efectos3D t={t} tr={tr} />}
    </ConAcabado>
  );
};

// ---------- efectos 3D por frase ----------
const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr === 'tio')
    return (
      <>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.7, -0.4, r(s, 0, 2.3)) + (i % 2 ? 0.12 : -0.12), 0, 0.05]} n={4} radio={0.12} color="#f0e6d8" />
        ))}
      </>
    );
  if (tr === 'listo')
    return (
      <>
        {t > ev.inteligentes - 0.4 &&
          [0, 1, 2, 3].map((i) => {
            const ph = (t * 1.1 + i / 4) % 1;
            const a = i * 1.6 + t;
            return <Sprite key={i} tex={texEstrella()} pos={[YUNQUE[0] - 0.05 + Math.cos(a) * 0.16, 0.18 + 0.58 + Math.sin(a * 1.3) * 0.05, YUNQUE[2] + Math.sin(a) * 0.12]} escala={[0.06, 0.06]} o={Math.sin(ph * Math.PI)} rot={t * 2 + i} />;
          })}
      </>
    );
  if (tr === 'martillo')
    return (
      <>
        <Polvo t={t} t0={ev.martillo + 0.05} pos={[YUNQUE[0], 0.18, YUNQUE[2]]} n={6} radio={0.15} color="#d8d4c8" />
        <Polvo t={t} t0={ev.nueces} pos={[YUNQUE[0], 0.18, YUNQUE[2]]} n={8} radio={0.2} color="#c8a070" />
      </>
    );
  if (tr === 'rompe') return <Polvo t={t} t0={ev.rompe + 0.35} pos={[0.2, 0, -1.1]} n={9} radio={0.3} color="#f4f2ec" />;
  if (tr === 'naranja')
    return (
      <>
        {[0, 1, 2, 3].map((i) => {
          const ph = (t * 1.6 + i / 4) % 1;
          return (
            <mesh key={i} position={[MES[0] + 0.05 + (rnd(i) - 0.5) * 0.2, MES[1] + 0.35 - ph * 0.3, MES[2] + 0.12]}>
              <sphereGeometry args={[0.01, 8, 6]} />
              <meshBasicMaterial color="#ffa030" transparent opacity={Math.sin(ph * Math.PI)} depthWrite={false} />
            </mesh>
          );
        })}
      </>
    );
  if (tr === 'final' && t < ev.necesita)
    return (
      <>
        {[0, 1, 2, 3].map((i) => {
          const a = i * 1.6 + t * 1.5;
          return <Sprite key={i} tex={texEstrella()} pos={[SEL + 2.6 + Math.cos(a) * 0.15, 0.6 + Math.sin(a * 1.3) * 0.04, 1.3 + Math.sin(a) * 0.12]} escala={[0.06, 0.06]} o={1} rot={t * 2 + i} />;
        })}
      </>
    );
  if (tr === 'final' && false) return <>{[0, 1, 2, 3].map((i) => <Polvo key={i} t={t} t0={ev.necesita - 0.2 + i * 0.4} pos={[lerp(SEL + 2.6, SEL + 1.3, r(ev.necesita - 0.2 + i * 0.4, ev.necesita - 0.3, 1.6)), 0, lerp(1.3, 1.15, r(ev.necesita - 0.2 + i * 0.4, ev.necesita - 0.3, 1.6))]} n={3} radio={0.08} color="#c8d8a8" />)}</>;
  if (tr === 'casa' && t > ev.genio - 0.6)
    return (
      <>
        {[0, 1, 2].map((i) => (
          <Sprite key={i} tex={texEstrella()} pos={[-0.3 + (i - 1) * 0.12, 1.55 + Math.sin(t * 3 + i) * 0.03, -1.5]} escala={[0.06, 0.06]} o={1} rot={t * 2 + i} />
        ))}
      </>
    );
  return null;
};

// ---------- capa 2D ----------
const Contador: React.FC<{t: number; t0: number; t1: number; fin: number}> = ({t, t0, t1, fin}) => {
  if (t < t0 || t > fin + 0.3) return null;
  const k = cl((t - t0) / (t1 - t0));
  const n = Math.round(lerp(10, 30, k * k));
  const o = cl((t - t0) / 0.2) * (1 - cl((t - fin) / 0.3));
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FUENTE, opacity: o}}>
      <span style={{fontSize: 120, fontWeight: 900, color: '#ffd23a', WebkitTextStroke: '12px #16171c', paintOrder: 'stroke'}}>{n}</span>
      <span style={{fontSize: 56, fontWeight: 900, color: '#ffffff', WebkitTextStroke: '9px #16171c', paintOrder: 'stroke', marginLeft: 16}}>monos</span>
    </div>
  );
};

const SubChico = crearSubtituloChico(datos);

export const CapuchinoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondoI = enSelva(tr) ? 'linear-gradient(#c9d8cc, #e4e6cc 75%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  return (
    <AbsoluteFill style={{background: fondoI}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} ilustrado />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.5 * ventana(t, ev.solo - 0.2, ev.ese3 - 0.15, 0.3)} color="rgba(70,80,120,0.9)" />
      <Tinte o={0.35 * ventana(t, ev.grita - 0.2, ev.es3 - 0.1, 0.2)} color="rgba(220,60,40,0.9)" />
      <Papel />
      <Impacto t={t} t0={ev.martillo + 0.05} x={540} y={930} r={110} />
      <Impacto t={t} t0={ev.nueces} x={540} y={930} r={150} color="#fff4a0" />
      <Impacto t={t} t0={ev.cajones - 0.1} x={540} y={1000} r={100} />
      <Impacto t={t} t0={ev.frascos} x={540} y={760} r={100} />
      <Impacto t={t} t0={ev.rompe + 0.35} x={560} y={1000} r={150} />
      <Impacto t={t} t0={ev.todo + 0.1} x={640} y={1040} r={120} />
      <LineasVel t={t} t0={ev.espanta - 0.1} t1={ev.espanta + 0.8} y={620} alto={380} dir={-1} />
      <LineasVel t={t} t0={ev.juegan - 0.2} t1={ev.cuidan - 0.3} y={980} alto={300} dir={1} />
      <LineasVel t={t} t0={ev.pero3} t1={ev.sales + 0.7} y={980} alto={300} dir={-1} />
      <Contador t={t} t0={ev.diez - 0.1} t1={ev.treinta + 0.1} fin={ev.acicalan - 0.4} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.mono1 - 0.05} t1={ev.pones - 0.4} chico="un mono" grande="capuchino" />
      <Rotulo t={t} t0={ev.ese1 - 0.05} t1={ev.pero2 - 0.3} chico="su" grande="cerebro" />
      <Rotulo t={t} t0={ev.ese2 - 0.05} t1={ev.pero3 - 0.3} chico="su" grande="perfume" />
      <Rotulo t={t} t0={ev.ese3 - 0.05} t1={ev.pero4 - 0.3} chico="su" grande="escuela" />
      <Rotulo t={t} t0={ev.cuarenta - 0.1} t1={ev.seria - 0.4} chico="más de" grande="40 años" />
      <Rotulo t={t} t0={ev.grupo - 0.6} t1={DURACION_CAPUCHINO} chico="necesita la selva y" grande="su grupo" color="#d8402e" top={330} />
      <Audio src={staticFile('capuchino/voz.wav')} />
      <Audio src={staticFile('capuchino/musica.wav')} />
      <Audio src={staticFile('capuchino/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
