import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/dragon.json';
import {Camara, G, P, Pose, Titulo, cil, cuerpoSecciones, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Tio2, cajaR, capsula, texArena} from './acabado';
import {DES, Desierto, Sala, tele} from './Fenec';
import {gradienteSuave} from './kit';
import {FUENTE} from '../serie/tema';

export const DURACION_DRAGON = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  australia: T('australia', 1),
  chato: T('chato'),
  espinas: T('espinas'),
  papada: T('papada', 1),
  negra: T('negra', 1),
  felicidades: T('felicidades'),
  dragon: T('dragón', 1),
  pones: T('pones'),
  pecera: T('pecera'),
  arena: T('arena'),
  lampara: T('lámpara', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  dias: T('días'),
  papada2: T('papada', 2),
  negra2: T('negra', 2),
  quita: T('quita'),
  es1: T('papada', 3) - 0.75,
  termometro: T('termómetro'),
  negra3: T('negra', 3),
  frio: T('frío', 1),
  estres: T('estrés'),
  miedo: T('miedo'),
  necesita: T('necesita', 1),
  cuarenta: T('40'),
  calentarse: T('calentarse'),
  fresco: T('fresco'),
  casa: T('casa'),
  pero2: T('pero', 2),
  raro: T('raro'),
  tiemblan: T('tiemblan'),
  es2: T('huesos') - 0.6,
  huesos: T('huesos'),
  ultravioleta: T('ultravioleta'),
  calcio: T('calcio'),
  lampara2: T('lámpara', 2),
  tiene: T('tiene'),
  luz2: T('luz', 2),
  sol: T('sol'),
  pero3: T('pero', 3),
  patita: T('patita'),
  senas: T('señas'),
  lenta: T('lenta'),
  es3: T('saludando') - 1.2,
  saludando: T('saludando'),
  tranquilo: T('tranquilo'),
  pelear: T('pelear'),
  rendirse: T('rendirse'),
  pero4: T('pero', 4),
  invierno: T('invierno'),
  esconde: T('esconde'),
  semanas: T('semanas'),
  comer: T('comer'),
  es4: T('australia', 2) - 0.5,
  australia2: T('australia', 2),
  entierra: T('entierra'),
  primavera: T('primavera'),
  enfermo: T('enfermo'),
  pausa: T('pausa'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  mirar: T('mirar'),
  fijo: T('fijo'),
  abuelo: T('abuelo'),
  juzgando: T('juzgando'),
};

// ---------- dragón barbudo ----------
const PIEL = '#d9a55e';
const VIENTRE = '#efd7a6';
const ESPINA = '#f0d39a';
const OSC = '#b07a42';
const NEGRO = '#2c2622';

const geoCuerpo = G('drCuerpo2', () =>
  cuerpoSecciones(
    [
      [-0.15, 0.018, 0.018, 0.015],
      [-0.1, 0.055, 0.03, 0.022],
      [-0.03, 0.08, 0.04, 0.026, 2.8],
      [0.04, 0.076, 0.038, 0.026, 2.8],
      [0.1, 0.05, 0.032, 0.024],
      [0.135, 0.034, 0.028, 0.022],
    ],
    {segX: 60, segA: 32},
  ),
);
const geoCabeza = G('drCabeza2', () =>
  cuerpoSecciones(
    [
      [-0.015, 0.032, 0.024, 0.02],
      [0.025, 0.05, 0.026, 0.024, 3.2],
      [0.06, 0.04, 0.022, 0.019, 2.8],
      [0.092, 0.024, 0.015, 0.012],
      [0.108, 0.008, 0.006, 0.005],
    ],
    {segX: 40, segA: 28},
  ),
);
const geoCola = G('drCola2', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.08, -0.01, 0.01), new THREE.Vector3(-0.17, -0.025, -0.01), new THREE.Vector3(-0.26, -0.035, 0.02), new THREE.Vector3(-0.33, -0.038, 0.035)],
    (u) => lerp(0.022, 0.003, u),
    40,
    12,
  ),
);
const geoPua = G('drPua', () => new THREE.ConeGeometry(0.008, 0.026, 6));
const geoPuaBarba = G('drPuaB', () => new THREE.ConeGeometry(0.005, 0.016, 5));

const colorBarba = (k: number) => (k < 0.2 ? '#d9b072' : k < 0.45 ? '#a5804e' : k < 0.75 ? '#5e4a36' : NEGRO);

/** Pata abierta hacia el costado (s = ±1 lado z). alza levanta la pata y la mueve como saludo lento. */
const Pata: React.FC<{x: number; s: number; adel: boolean; paso: number; temb: number; alza?: number; t: number}> = ({x, s, adel, paso, temb, alza = 0, t}) => {
  const ola = alza * Math.sin(t * 2.2) * 0.45;
  return (
    <group position={[x, 0.048, s * 0.05]} rotation={[-s * alza * 1.15 + temb, paso + ola, 0]}>
      {/* muslo hacia afuera y un poco abajo */}
      <P geo={capsula(0.013, 0.036)} color={PIEL} position={[adel ? 0.006 : -0.006, -0.006, s * 0.03]} rotation={[Math.PI / 2 - s * 0.35, 0, 0]} />
      {/* pierna hacia el piso */}
      <group position={[adel ? 0.012 : -0.012, -0.012, s * 0.056]}>
        <P geo={capsula(0.011, 0.02)} color={PIEL} position={[0, -0.016, 0]} />
        <P geo={esf(0.013, 12)} color={PIEL} position={[0.008, -0.034, 0]} scale={[1.4, 0.45, 1.1]} />
        {[-1, 0, 1].map((k) => (
          <P key={k} geo={capsula(0.0035, 0.016)} color={OSC} position={[0.024, -0.036, k * 0.008]} rotation={[0, -k * 0.4, Math.PI / 2]} silueta={0.6} linea={0} />
        ))}
      </group>
    </group>
  );
};

/** Dragón barbudo mirando a +X, patas en y=0. barba: 0 = color normal, 1 = negra. */
export const Dragon: React.FC<{
  t: number;
  anda?: number;
  barba?: number;
  tiembla?: number;
  saluda?: number;
  mira?: number;
  ojos?: number;
  duerme?: number;
  boca?: number;
  bandera?: number;
  feliz?: number;
}> = ({t, anda = 0, barba = 0, tiembla = 0, saluda = 0, mira = 0, ojos = 1, duerme = 0, boca = 0, bandera = 0, feliz = 0}) => {
  const cic = t * 8;
  const paso = (f: number) => Math.sin(cic + f) * 0.45 * anda;
  const ond = Math.sin(cic) * 0.12 * anda + Math.sin(t * 1.3) * 0.04;
  const temb = tiembla * Math.sin(t * 48) * 0.08;
  const resp = 1 + Math.sin(t * 2) * 0.02;
  const cb = colorBarba(barba);
  const abiertos = Math.max(0.15, ojos * (1 - duerme));
  const inflaB = 1 + barba * 0.4;
  const alzaCuerpo = saluda * 0.012;
  return (
    <group position={[0, tiembla * Math.abs(Math.sin(t * 30)) * 0.003 + feliz * Math.abs(Math.sin(t * 5)) * 0.004, 0]}>
      <group rotation={[0, ond, 0]}>
        {/* cuerpo */}
        <group position={[0, 0.05 + alzaCuerpo, 0]} rotation={[saluda * 0.12, 0, 0]} scale={[1, resp, 1]}>
          <P geo={geoCuerpo} color={PIEL} />
          <P geo={esf(0.06, 20)} color={VIENTRE} position={[0, -0.014, 0]} scale={[1.7, 0.3, 1.15]} silueta={0} linea={0} />
          {[-0.08, -0.03, 0.02, 0.07].map((x, i) => (
            <P key={i} geo={esf(0.016, 12)} color={OSC} position={[x, 0.035, (i % 2 ? 1 : -1) * 0.022]} scale={[1.4, 0.3, 1]} silueta={0} linea={0} />
          ))}
          {/* espinas a los costados */}
          {Array.from({length: 9}, (_, i) => {
            const x = lerp(-0.09, 0.1, i / 8);
            const w = 0.074 - Math.abs(x) * 0.22;
            return [-1, 1].map((s) => <P key={`${i}${s}`} geo={geoPua} color={ESPINA} position={[x, 0.008, s * w]} rotation={[s * 1.75, 0, 0]} silueta={1} linea={0} />);
          })}
        </group>
        {/* cola */}
        <group position={[-0.14, 0.045, 0]} rotation={[0, -ond * 2, 0]}>
          <P geo={geoCola} color={PIEL} />
        </group>
        {/* cabeza */}
        <group position={[0.14, 0.064 + alzaCuerpo * 1.5, 0]} rotation={[0, mira * 0.5, -duerme * 0.12 + saluda * 0.08]}>
          <P geo={geoCabeza} color={PIEL} />
          {/* espinas de las mejillas y la nuca */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={geoPua} color={ESPINA} position={[0.0, 0.006, s * 0.038]} rotation={[s * 1.5, 0, 0.6]} silueta={1} linea={0} />
              <P geo={geoPua} color={ESPINA} position={[0.02, -0.004, s * 0.049]} rotation={[s * 1.6, 0, 0.2]} silueta={1} linea={0} />
              <P geo={geoPua} color={ESPINA} position={[-0.01, 0.02, s * 0.022]} rotation={[s * 0.7, 0, 0.6]} silueta={1} linea={0} />
            </group>
          ))}
          {/* barba (papada) bajo la mandíbula */}
          <group position={[0.03, -0.022, 0]} scale={[1, inflaB, inflaB]}>
            <P geo={esf(0.026, 20)} color={cb} scale={[1.25, 0.42, 1.25]} />
            {Array.from({length: 9}, (_, i) => {
              const a = lerp(-1.4, 1.4, i / 8);
              return <P key={i} geo={geoPuaBarba} color={cb} position={[Math.cos(a) * 0.02 - 0.004, -0.008, Math.sin(a) * 0.03]} rotation={[Math.sin(a) * 1.2, 0, Math.PI - Math.cos(a) * 0.5]} silueta={0.7} linea={0} />;
            })}
          </group>
          {/* boca: línea larga */}
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.0018, 0.032)} color="#6a4a2c" position={[0.058, -0.008, s * 0.029]} rotation={[0, s * 0.5, Math.PI / 2]} silueta={0} linea={0} />
          ))}
          {boca > 0.05 && <P geo={esf(0.018, 12)} color="#e98a7a" position={[0.08, -0.012, 0]} scale={[1.2, boca * 0.5, 0.8]} silueta={0} />}
          {/* ojos a los costados con ceja de abuelo */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.052, 0.01, s * 0.036]} rotation={[0, s * -0.5, 0]}>
              <P geo={esf(0.0085, 14)} color="#2a1c14" scale={[1, abiertos, 0.8]} silueta={0.7} />
              {abiertos > 0.45 && <P geo={esf(0.0026, 8)} color="#ffffff" position={[0.004, 0.003, s * 0.005]} silueta={0} sombra={false} linea={0} />}
              <P geo={capsula(0.0035, 0.016)} color={OSC} position={[0, 0.006 + 0.003 * abiertos, 0]} rotation={[0, 0, Math.PI / 2 + s * 0.0 - (1 - ojos) * 0.0]} silueta={0} linea={0} />
            </group>
          ))}
        </group>
        {/* patas */}
        <Pata x={0.085} s={1} adel paso={paso(0)} temb={temb} t={t} alza={saluda} />
        <Pata x={0.085} s={-1} adel paso={paso(Math.PI)} temb={temb} t={t} />
        <Pata x={-0.09} s={1} adel={false} paso={paso(Math.PI)} temb={temb} t={t} />
        <Pata x={-0.09} s={-1} adel={false} paso={paso(0)} temb={temb} t={t} />
        {/* bandera blanca en la patita que saluda */}
        {bandera > 0.01 && (
          <group position={[0.1, 0.1, 0.11]} scale={bandera} rotation={[0.2, 0, Math.sin(t * 2.2) * 0.25]}>
            <P geo={cil(0.003, 0.003, 0.14, 6)} color="#8a6a44" position={[0, 0.06, 0]} />
            <P geo={cajaR(0.1, 0.065, 0.004, 0.003)} color="#ffffff" position={[0.05, 0.09, 0]} rotation={[0, 0, Math.sin(t * 6) * 0.08]} />
          </group>
        )}
      </group>
    </group>
  );
};


// ---------- pecera ----------
const PEC: [number, number, number] = [0.9, 0, -1.35];
const MH = 0.5; // altura del mueble
const PW = 1.1;
const PH = 0.48;
const PD = 0.52;
const ROCA: [number, number, number] = [-0.28, 0, -0.04];
const CUEVA: [number, number, number] = [0.33, 0, -0.06];
/** pos del dragón en mundo a partir de coordenadas locales de la pecera */
const enPec = (x: number, y: number, z: number): [number, number, number] => [PEC[0] + x, MH + 0.04 + y, PEC[2] + z];

const LamparaComun: React.FC<{o: number}> = ({o}) => (
  <group position={[0.2, PH + 0.02, 0]} scale={o}>
    <P geo={cil(0.05, 0.09, 0.09, 20)} color="#e8e4dc" position={[0, 0.07, 0]} />
    <mesh position={[0, 0.01, 0]}>
      <sphereGeometry args={[0.035, 14, 10]} />
      <meshBasicMaterial color="#fff6d8" toneMapped={false} />
    </mesh>
    <Halo pos={[0, -0.02, 0]} o={0.3} escala={0.14} color="#fff2c0" />
  </group>
);
const LamparaCalor: React.FC = () => (
  <group position={[ROCA[0], PH + 0.05, ROCA[2]]}>
    <P geo={cil(0.06, 0.11, 0.12, 22)} color="#3e4048" position={[0, 0.06, 0]} />
    <mesh position={[0, 0.0, 0]}>
      <sphereGeometry args={[0.045, 14, 10]} />
      <meshBasicMaterial color="#ffb060" toneMapped={false} />
    </mesh>
    <Halo pos={[0, -0.05, 0]} o={0.45} escala={0.2} color="#ff9a3a" />
  </group>
);
const TuboUV: React.FC<{o: number; t: number}> = ({o, t}) => {
  if (o <= 0.01) return null;
  return (
    <group>
      <group position={[0.12, PH + 0.04, 0.02]} scale={[o, 1, 1]}>
        <P geo={cajaR(0.62, 0.035, 0.08, 0.01)} color="#3e4048" position={[0, 0.03, 0]} />
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.56, 12]} />
          <meshBasicMaterial color="#d2b0ff" toneMapped={false} />
        </mesh>
        <Halo pos={[0, -0.04, 0.02]} o={0.35 * o} escala={0.25} color="#b47bff" />
      </group>
      {Array.from({length: 6}, (_, i) => {
        const ph = (t * 0.9 + i / 6) % 1;
        return <Sprite key={i} tex={texEstrella()} pos={[-0.12 + i * 0.09, PH - ph * (PH - 0.08), 0.06]} escala={[0.035, 0.035]} o={o * (1 - ph * 0.6)} rot={t * 3 + i} />;
      })}
    </group>
  );
};
const Roca: React.FC = () => (
  <group position={ROCA}>
    <P geo={esf(0.12, 22)} color="#a89c90" scale={[1.35, 0.42, 1]} />
    <P geo={esf(0.06, 16)} color="#958a7f" position={[0.09, 0.0, 0.08]} scale={[1.2, 0.5, 1]} />
  </group>
);
const Cueva: React.FC = () => (
  <group position={CUEVA}>
    <P geo={G('drCueva', () => new THREE.CylinderGeometry(0.11, 0.11, 0.2, 28, 1, true, 0, Math.PI))} color="#8a5c38" rotation={[Math.PI / 2, 0, Math.PI / 2]} doble />
    <mesh position={[0, 0.06, -0.09]}>
      <circleGeometry args={[0.1, 24, 0, Math.PI]} />
      <meshBasicMaterial color="#3a2618" />
    </mesh>
  </group>
);
const Pecera: React.FC<{t: number; comun: number; mejora: number; uv: number}> = ({t, comun, mejora, uv}) => (
  <group>
    {/* mueble */}
    <P geo={cajaR(PW + 0.2, MH, PD + 0.12, 0.02)} color="#8a6a4a" position={[PEC[0], MH / 2, PEC[2]]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.52, 0.34, 0.01, 0.005)} color="#7a5a3c" position={[PEC[0] + s * 0.3, MH / 2, PEC[2] + PD / 2 + 0.065]} linea={0.8} />
    ))}
    <group position={[PEC[0], MH, PEC[2]]}>
      <P geo={cajaR(PW + 0.04, 0.03, PD + 0.04, 0.008)} color="#2e3036" position={[0, 0.015, 0]} />
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PW - 0.02, PD - 0.02]} />
        <meshToonMaterial map={texArena()} color="#ffffff" gradientMap={gradienteSuave()} />
      </mesh>
      <P geo={cajaR(PW + 0.04, 0.025, PD + 0.04, 0.008)} color="#2e3036" position={[0, PH + 0.03, 0]} linea={0.6} />
      <P geo={G('drVidrio', () => new THREE.BoxGeometry(PW, PH, PD))} color="#dff4fb" position={[0, PH / 2 + 0.03, 0]} opacity={0.1} linea={1.4} silueta={0} umbral={10} sombra={false} />
      <group position={[0, 0.04, 0]}>
        {mejora > 0.5 && (
          <>
            <Roca />
            <Cueva />
            <P geo={cil(0.05, 0.045, 0.02, 20)} color="#e8e4dc" position={[0.15, 0.01, 0.15]} />
            <mesh position={[0.15, 0.021, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.04, 20]} />
              <meshBasicMaterial color="#8fd0ef" />
            </mesh>
            {[0, 1, 2].map((i) => (
              <P key={i} geo={capsula(0.006, 0.07)} color="#6fa84a" position={[-0.46 + i * 0.02, 0.04, -0.18]} rotation={[0, 0, (i - 1) * 0.35]} linea={0} />
            ))}
          </>
        )}
      </group>
      {comun > 0.01 && <LamparaComun o={comun} />}
      {mejora > 0.5 && <LamparaCalor />}
      <TuboUV o={uv} t={t} />
    </group>
  </group>
);

// ---------- escena ----------
const TIO_X = -0.55;
type Tramo = 'tio' | 'pecera' | 'negra' | 'humor' | 'casa' | 'raro' | 'uv' | 'saludo' | 'rendir' | 'invierno' | 'pausa' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'pecera';
  if (t < ev.es1 - 0.1) return 'negra';
  if (t < ev.necesita - 0.4) return 'humor';
  if (t < ev.pero2 - 0.15) return 'casa';
  if (t < ev.es2 - 0.2) return 'raro';
  if (t < ev.pero3 - 0.15) return 'uv';
  if (t < ev.es3) return 'saludo';
  if (t < ev.pero4 - 0.15) return 'rendir';
  if (t < ev.es4 - 0.2) return 'invierno';
  if (t < ev.ahora - 0.2) return 'pausa';
  return 'final';
};

const Flores: React.FC<{k: number}> = ({k}) => {
  if (k <= 0.01) return null;
  return (
    <group position={[DES, 0, 0]}>
      {Array.from({length: 9}, (_, i) => {
        const x = -0.9 + rnd(i) * 1.8;
        const z = -0.5 + rnd(i + 7) * 0.9;
        const s = r(k, i * 0.07, 0.3);
        return (
          <group key={i} position={[x, 0, z]} scale={s}>
            <P geo={capsula(0.006, 0.08)} color="#5f9e3a" position={[0, 0.045, 0]} linea={0} />
            <P geo={esf(0.03, 12)} color={['#ff8fb0', '#ffd23a', '#ffffff', '#ff9a3a'][i % 4]} position={[0, 0.1, 0]} scale={[1, 0.5, 1]} />
            <P geo={esf(0.012, 8)} color="#f2b020" position={[0, 0.112, 0]} silueta={0} linea={0} />
          </group>
        );
      })}
    </group>
  );
};

type V3 = [number, number, number];
/** Cámara orbitando un objetivo: az desde +Z hacia +X, el = elevación. */
const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const ESC = 0.9;
/** punto del cuerpo del dragón en el mundo (x local hacia la cabeza). */
const punto = (dp: V3, dry: number, x: number, y: number): V3 => [dp[0] + x * ESC * Math.cos(dry), dp[1] + y * ESC, dp[2] - x * ESC * Math.sin(dry)];

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enDes = tr === 'pausa';
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saludaTio = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const mejora = t > ev.necesita - 0.4 ? 1 : 0;
  const comun = t < ev.necesita - 0.4 ? 1 : 0;
  const uv = tr === 'uv' ? r(t, ev.ultravioleta - 0.2, 0.5) : t > ev.pero3 - 0.2 ? 1 : 0;
  const d: React.ComponentProps<typeof Dragon> = {t};
  let dp: V3 = enPec(-0.05, 0, 0.05);
  let dry = -0.5;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let sprites: React.ReactNode = null;
  let ventanaSala: 'dia' | 'nieve' = 'dia';
  const enRoca = enPec(ROCA[0], 0.045, ROCA[2] + 0.02);
  const centro: V3 = [PEC[0], 0.78, PEC[2]];

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.05, 1.14, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.chato - 0.5, ff, 1.3, 0.35, 0.18, 30),
        orbP(ev.papada - 0.4, [ff[0] + 0.12, ff[1], ff[2] + 0.05], 0.8, 0.75, 0.1, 28),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    d.mira = Math.sin(t * 1.2) * 0.5;
    d.barba = ventana(t, ev.negra - 0.1, ev.felicidades, 0.3) > 0.5 ? 1 : 0;
  } else if (tr === 'pecera') {
    const k = r(t, ev.pones - 0.3, 3.5);
    dry = -0.35;
    cam = orb(punto(dp, dry, 0.03, 0.06), lerp(1.35, 1.15, k), 0.15, 0.22, 40);
  } else if (tr === 'negra' || tr === 'humor') {
    dry = -0.9;
    const cab = punto(dp, dry, 0.19, 0.06);
    if (tr === 'negra') {
      d.barba = r(t, ev.negra2 - 0.3, 0.6);
      d.ojos = lerp(1, 0.6, r(t, ev.quita - 0.3, 0.5));
      cam = orb(cab, lerp(1.0, 0.8, r(t, ev.pero1, 4)), 1.2, 0.14, 34);
    } else {
      d.barba = 0.75 + 0.25 * Math.abs(Math.sin(t * 3));
      d.tiembla = ventana(t, ev.estres - 0.2, ev.necesita, 0.2);
      d.ojos = t > ev.miedo - 0.2 ? 1 : 0.7;
      cam = poseCamara(t, [orbP(ev.es1, cab, 0.75, 1.25, 0.12, 30), orbP(ev.negra3 - 0.3, cab, 0.62, 1.05, 0.1, 28)], 1.2);
      if (t > ev.frio - 0.2 && t < ev.estres) sprites = [0, 1, 2, 3].map((i) => <Sprite key={i} tex={texCopo()} pos={[cab[0] - 0.12 + i * 0.08, cab[1] + 0.2 - ((t * 0.2 + i * 0.3) % 0.25), cab[2] + 0.05]} escala={[0.03, 0.03]} o={1} rot={t + i} />);
    }
  } else if (tr === 'casa') {
    const fresco = r(t, ev.fresco - 0.5, 1.4);
    dp = fresco > 0 ? enPec(lerp(ROCA[0], CUEVA[0] - 0.12, fresco), lerp(0.045, 0, Math.min(1, fresco * 3)), lerp(ROCA[2] + 0.02, 0.1, fresco)) : enRoca;
    dry = fresco > 0 && fresco < 1 ? -0.15 : fresco >= 1 ? -1.2 : -0.6;
    d.anda = fresco > 0 && fresco < 1 ? 1 : 0;
    d.barba = 1 - r(t, ev.calentarse - 0.2, 0.8);
    d.feliz = r(t, ev.casa - 0.3, 0.3);
    cam = poseCamara(
      t,
      [
        orbP(ev.necesita - 0.4, [PEC[0] - 0.22, 0.68, PEC[2]], 1.35, 0.1, 0.25, 40),
        orbP(ev.fresco - 0.6, [PEC[0] + 0.12, 0.66, PEC[2]], 1.4, 0.05, 0.22, 40),
        orbP(ev.casa - 0.5, [PEC[0], 0.74, PEC[2]], 1.8, 0.1, 0.22, 42),
      ],
      0.9,
    );
  } else if (tr === 'raro') {
    const k = r(t, ev.pero2, 3.8);
    dp = enPec(lerp(-0.25, 0.12, k), 0, 0.12);
    dry = 0.05;
    d.anda = 0.6;
    d.tiembla = r(t, ev.tiemblan - 0.3, 0.4);
    d.ojos = 0.7;
    cam = orb(punto(dp, dry, 0.05, 0.05), 1.25, 0.3, 0.12, 36);
  } else if (tr === 'uv') {
    dp = enRoca;
    dry = -0.7;
    d.feliz = r(t, ev.luz2 - 0.3, 0.3);
    d.ojos = t > ev.luz2 - 0.3 ? 0.55 : 1;
    cam = poseCamara(
      t,
      [
        orbP(ev.es2, punto(dp, dry, 0.05, 0.05), 1.2, 0.35, 0.15, 36),
        orbP(ev.ultravioleta - 0.5, [PEC[0] - 0.16, 0.74, PEC[2]], 1.45, 0.1, 0.22, 40),
        orbP(ev.luz2 - 0.6, [PEC[0] - 0.26, 0.66, PEC[2]], 1.2, 0.15, 0.24, 40),
      ],
      0.9,
    );
  } else if (tr === 'saludo' || tr === 'rendir') {
    dp = enRoca;
    dry = -1.0;
    d.saluda = r(t, ev.patita - 0.4, 0.8);
    d.ojos = 0.8;
    d.bandera = tr === 'rendir' ? r(t, ev.rendirse - 0.4, 0.3) : 0;
    const cuerpo = punto(dp, dry, 0.06, 0.08);
    const cab = punto(dp, dry, 0.19, 0.07);
    cam =
      tr === 'saludo'
        ? orb(cuerpo, lerp(1.05, 0.9, r(t, ev.pero3, 4)), 0.0, 0.12, 34)
        : poseCamara(t, [orbP(ev.es3, cuerpo, 0.9, 0.0, 0.12, 34), orbP(ev.tranquilo - 0.4, cab, 0.65, 0.3, 0.08, 30), orbP(ev.rendirse - 0.6, cuerpo, 0.9, 0.05, 0.12, 34)], 0.9);
  } else if (tr === 'invierno') {
    ventanaSala = 'nieve';
    const k = r(t, ev.esconde - 0.3, 1.0);
    dp = enPec(lerp(0.1, CUEVA[0] - 0.02, k), 0, lerp(0.14, CUEVA[2] - 0.02, k));
    dry = lerp(-0.3, 0.0, k);
    d.anda = k > 0 && k < 1 ? 1 : 0;
    d.duerme = r(t, ev.semanas - 0.6, 0.4);
    cam = orb([PEC[0] + 0.2, 0.66, PEC[2]], lerp(1.5, 1.35, r(t, ev.pero4, 4)), 0.05, 0.2, 42);
    if (t > ev.semanas - 0.4)
      sprites = [0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i / 3) % 1;
        return <Sprite key={i} tex={texCopo()} pos={[PEC[0] + 0.33 + ph * 0.1, 0.72 + ph * 0.25, PEC[2] + 0.1]} escala={[0.03 + ph * 0.02, 0.03 + ph * 0.02]} o={1 - ph} rot={t} />;
      });
  } else if (tr === 'pausa') {
    const hunde = r(t, ev.entierra - 0.2, 1.2) * (1 - r(t, ev.primavera - 0.2, 0.8));
    dp = [DES + 0.0, -hunde * 0.045, 0.3];
    dry = -0.9;
    d.duerme = r(t, ev.entierra, 0.4) * (1 - r(t, ev.primavera - 0.2, 0.4));
    d.tiembla = hunde > 0 && hunde < 1 ? 0.5 : 0;
    const c0 = punto([DES, 0, 0.3], dry, 0.05, 0.05);
    cam = poseCamara(t, [orbP(ev.es4, c0, 1.5, 0.45, 0.25, 40), orbP(ev.entierra - 0.4, c0, 1.0, 0.5, 0.35, 36), orbP(ev.primavera - 0.5, c0, 1.25, 0.4, 0.28, 42)], 0.9);
  } else {
    dp = enRoca;
    dry = -1.0;
    d.feliz = r(t, ev.feliz - 0.3, 0.3) * (1 - r(t, ev.mirar - 0.3, 0.3));
    d.ojos = lerp(1, 0.42, r(t, ev.fijo - 0.2, 0.6));
    const cab = punto(dp, dry, 0.19, 0.075);
    const az = Math.atan2(Math.cos(dry), -Math.sin(dry));
    cam = poseCamara(t, [orbP(ev.ahora - 0.2, [PEC[0] - 0.1, 0.72, PEC[2]], 1.6, 0.15, 0.2, 40), orbP(ev.mirar - 0.3, cab, 0.6, az + 0.55, 0.06, 28), orbP(ev.abuelo - 0.3, cab, 0.48, az + 0.45, 0.04, 24)], 1.4);
  }


  const luz = enDes ? (
    <LucesSuaves area={4} centro={[DES, 0.3, 0]} dir={[0.6, 1, -0.4]} sol={1.35} cielo={2.3} tono={t < ev.primavera - 0.2 ? '#e8eefc' : '#fff0d2'} />
  ) : (
    <LucesSuaves area={3.8} centro={[0.2, 0.6, -0.8]} dir={[-0.45, 1, 0.6]} sol={1.15} cielo={2.35} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enDes ? 0.6 : 0.3} fuerza={0.35} />
      {!enDes && <Sala t={t} noche={0} e={{ventana: ventanaSala}} sinCama sinComida />}
      {!enDes && <Pecera t={t} comun={comun} mejora={mejora} uv={uv} />}
      {enDes && <Desierto t={t} noche={0} sinMadriguera />}
      {enDes && <Flores k={r(t, ev.primavera - 0.3, 1.2)} />}
      {enDes && t > ev.semanas && (
        <group position={[DES, 0, 0.3]}>
          <P geo={esf(0.14, 20)} color="#e6b97c" scale={[1.5, Math.max(0.01, 0.3 * r(t, ev.entierra - 0.1, 1.2) * (1 - r(t, ev.primavera - 0.2, 0.8))), 1.1]} linea={0} />
        </group>
      )}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saludaTio} />
          <group position={[0, 1.08, 0.6]} rotation={[0, -0.35, 0]} scale={1.5}>
            <Dragon {...d} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={dp} rotation={[0, dry, 0]} scale={ESC}>
          <Dragon {...d} />
        </group>
      )}
      {sprites}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  dragon: (
    <g>
      <path d="M14 60 C24 44 46 40 62 44 L80 40 C88 42 90 50 84 56 L66 62 C50 70 30 70 14 60Z" fill="#d9a55e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M70 58 C72 70 80 72 84 62" fill="#5e4a36" stroke="#16171c" strokeWidth={3} />
      <circle cx={76} cy={47} r={3.5} fill="#16171c" />
      {[30, 40, 50].map((x) => (
        <path key={x} d={`M${x} 44 L${x + 4} 34 L${x + 8} 44`} fill="#f0d39a" stroke="#16171c" strokeWidth={2.5} strokeLinejoin="round" />
      ))}
    </g>
  ),
  papadaNegra: (
    <g>
      <path d="M20 40 C30 26 70 26 80 40 L72 48 L28 48Z" fill="#d9a55e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M28 48 L72 48 L66 62 L60 54 L54 68 L48 56 L42 70 L36 56 L30 64Z" fill="#2c2622" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  banderaBlanca: (
    <g>
      <path d="M30 14 L30 90" stroke="#8a6a44" strokeWidth={6} strokeLinecap="round" />
      <path d="M32 18 C50 10 60 28 80 20 L80 52 C60 60 50 42 32 50Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  pausa: (
    <g>
      <circle cx={50} cy={50} r={36} fill="#5a8ad8" stroke="#16171c" strokeWidth={4} />
      <rect x={36} y={32} width={10} height={36} rx={3} fill="#fff" />
      <rect x={54} y={32} width={10} height={36} rx={3} fill="#fff" />
    </g>
  ),
  juez: (
    <g>
      <rect x={20} y={30} width={44} height={20} rx={6} fill="#9c6b48" stroke="#16171c" strokeWidth={4} transform="rotate(-30 42 40)" />
      <path d="M44 52 L74 82" stroke="#9c6b48" strokeWidth={9} strokeLinecap="round" />
      <path d="M44 52 L74 82" stroke="#16171c" strokeWidth={2} strokeLinecap="round" />
      <rect x={14} y={80} width={50} height={10} rx={3} fill="#9c6b48" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  lentitud: (
    <g>
      <circle cx={50} cy={50} r={34} fill="#fff" stroke="#16171c" strokeWidth={4} />
      <path d="M50 26 L50 50 L64 58" stroke="#16171c" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M16 84 C26 76 34 76 44 84" stroke="#5fc1ff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.australia - 0.05, 'hoja', 'Australia'],
  [ev.espinas - 0.05, 'puas', 'espinas'],
  [ev.dragon - 0.05, 'dragon', 'dragón barbudo', 'ok', ev.dragon + 0.3],
  [ev.pecera - 0.05, 'pecera', 'una pecera'],
  [ev.lampara - 0.05, 'lampara', 'lámpara común', 'ok', ev.listo],
  [ev.papada2 - 0.05, 'papadaNegra', 'papada negra', 'no', ev.quita],
  [ev.termometro - 0.05, 'termometro', 'termómetro de humor'],
  [ev.frio - 0.05, 'copo', 'frío'],
  [ev.cuarenta - 0.05, 'termometro', 'rincón a 40 °C'],
  [ev.casa - 0.15, 'casa', 'su casa', 'ok', ev.casa + 0.1],
  [ev.raro - 0.05, 'pata', 'camina raro'],
  [ev.huesos - 0.05, 'hueso', 'huesos'],
  [ev.calcio - 0.05, 'calcio', 'calcio'],
  [ev.sol - 0.2, 'sol', 'su luz del sol', 'ok', ev.sol + 0.1],
  [ev.patita - 0.05, 'pata', 'levanta una patita'],
  [ev.saludando - 0.05, 'mano', 'no te saluda', 'no', ev.saludando + 0.4],
  [ev.rendirse - 0.15, 'banderaBlanca', 'se rinde', 'ok', ev.rendirse + 0.1],
  [ev.invierno - 0.05, 'copo', 'invierno'],
  [ev.comer - 0.05, 'plato', 'sin comer'],
  [ev.primavera - 0.05, 'flor', 'primavera'],
  [ev.feliz - 0.15, 'dragon', 'dragón feliz', 'ok', ev.feliz + 0.1],
  [ev.abuelo - 0.05, 'abuelo', 'cara de abuelo'],
];
const DER: Ic[] = [
  [ev.chato - 0.05, 'iguana', 'lagarto chato'],
  [ev.papada - 0.05, 'papadaNegra', 'papada negra'],
  [ev.felicidades + 0.3, '', ''],
  [ev.arena - 0.05, 'arena', 'con arena', 'ok', ev.listo],
  [ev.dias - 0.05, 'calendario', 'a los días'],
  [ev.estres - 0.05, 'estres', 'estrés'],
  [ev.miedo - 0.05, 'temblar', 'miedo'],
  [ev.fresco - 0.05, 'cama', 'rincón fresco', 'ok', ev.casa - 0.3],
  [ev.tiemblan - 0.05, 'temblar', 'le tiemblan las patas'],
  [ev.ultravioleta - 0.05, 'uv', 'luz ultravioleta'],
  [ev.lampara2 - 0.05, 'lampara', 'lámpara común', 'no', ev.tiene],
  [ev.lenta - 0.05, 'lentitud', 'cámara lenta'],
  [ev.tranquilo - 0.05, 'corazon', 'tranquilo'],
  [ev.pelear - 0.05, 'golpe', 'no quiere pelear', 'no', ev.pelear + 0.3],
  [ev.semanas - 0.05, 'zzz', 'duerme semanas'],
  [ev.entierra - 0.05, 'cavar', 'se entierra'],
  [ev.enfermo - 0.05, 'enfermo', 'no está enfermo', 'no', ev.enfermo + 0.3],
  [ev.pausa - 0.15, 'pausa', 'en pausa', 'ok', ev.pausa + 0.1],
  [ev.fijo - 0.05, 'ojo', 'te mira fijo'],
  [ev.juzgando - 0.1, 'juez', 'te juzga'],
];

const ROJAS = new Set([
  'australia', 'lagarto', 'chato', 'espinas', 'papada', 'negra', 'enoja', 'felicidades', 'dragón', 'barbudo', 'pecera', 'arena', 'lámpara', 'común', 'listo', 'quita', 'termómetro', 'humor', 'frío', 'estrés', 'miedo',
  '40', 'grados', 'calentarse', 'fresco', 'casa', 'raro', 'tiemblan', 'huesos', 'ultravioleta', 'calcio', 'sol', 'patita', 'señas', 'lenta', 'saludando', 'tranquilo', 'pelear', 'rendirse', 'invierno', 'esconde', 'semanas',
  'comer', 'entierra', 'primavera', 'enfermo', 'pausa', 'feliz', 'fijo', 'abuelo', 'serio', 'juzgando',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const DragonVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enDes = tr === 'pausa';
  const prim = r(t, ev.primavera - 0.3, 0.8);
  const fondo = enDes ? `linear-gradient(${prim > 0.5 ? '#7ec4ef, #f6dcb0 75%' : '#9fb4d0, #e6dccb 75%'})` : '#cdd6de';
  const frio = tr === 'invierno' || (enDes && prim < 0.5);
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: '#9fc0ff', mixBlendMode: 'multiply', opacity: frio ? 0.2 : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Titulo texto="40°C" color="#e0453a" o={tr === 'casa' ? ventana(t, ev.cuarenta - 0.1, ev.fresco - 0.4, 0.25) : 0} y={420} size={150} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.juzgando - 0.2} texto="JUEZ" sub="con cara de abuelo" color="#b07a42" />
      <Audio src={staticFile('dragon/voz.wav')} />
      <Audio src={staticFile('dragon/musica.wav')} />
    </AbsoluteFill>
  );
};
