import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/piton.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cuerpoSecciones, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, Tio2, cajaR, capsula, pinceladas, texArena} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_PITON = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  ghana: T('ghana'),
  serpiente: T('serpiente', 1),
  gorda: T('gorda'),
  manchas: T('manchas'),
  camuflaje: T('camuflaje'),
  bolita: T('bolita', 1),
  asustas: T('asustas'),
  felicidades: T('felicidades'),
  piton: T('pitón', 1),
  pones: T('pones'),
  pecera: T('pecera'),
  vidrio: T('vidrio'),
  nada: T('nada'),
  listo: T('listo'),
  pero1: T('pero', 1),
  semana: T('semana'),
  bolita2: T('bolita', 2),
  come: T('come'),
  es1: T('naturaleza', 1) - 0.4,
  escondida: T('escondida'),
  cuevas: T('cuevas'),
  madrigueras: T('madrigueras'),
  esconderse: T('esconderse'),
  todos: T('todos'),
  ven: T('ven'),
  estresa: T('estresa'),
  comer: T('comer', 1),
  necesita: T('necesita', 1),
  escondites: T('escondites'),
  caliente: T('caliente'),
  fresco: T('fresco'),
  cueva: T('cueva'),
  pero2: T('pero', 2),
  ojos: T('ojos'),
  azules: T('azules'),
  es2: T('cambiar') - 0.7,
  piel: T('piel'),
  entera: T('entera'),
  humedad: T('humedad'),
  seco: T('seco'),
  pegada: T('pegada'),
  pedazos: T('pedazos'),
  ropa: T('ropa'),
  pero3: T('pero', 3),
  rata: T('rata', 1),
  viva: T('viva'),
  lastimada: T('lastimada'),
  es3: T('rata', 2) - 0.5,
  asustada: T('asustada'),
  muerde: T('muerde'),
  muerta: T('muerta'),
  descongelada: T('descongelada'),
  peligro: T('peligro'),
  pero4: T('pero', 4),
  invierno: T('invierno'),
  meses: T('meses'),
  comer2: T('comer', 2),
  es4: T('simplemente') - 0.6,
  ayuna: T('ayuna'),
  enferma: T('enferma'),
  naturaleza2: T('naturaleza', 2),
  ahora: T('ahora'),
  feliz: T('feliz'),
  treinta: T('30'),
  rendija: T('rendija'),
  escapa: T('escapa'),
};

// ---------- pitón ----------
let _piel: THREE.CanvasTexture | null = null;
const texPiel = () =>
  (_piel ??= canvasTex(
    512,
    128,
    (g) => {
      g.fillStyle = '#4a3220';
      g.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 9; i++) {
        const x = i * 57 + rnd(i) * 20;
        const y = 64 + (rnd(i + 3) - 0.5) * 40;
        g.fillStyle = '#c99a5a';
        g.strokeStyle = '#2a1a10';
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(x, y, 20 + rnd(i + 5) * 10, 26 + rnd(i + 7) * 14, rnd(i) * 1.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#6a4a2c';
        g.beginPath();
        g.ellipse(x, y, 7, 9, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = 'rgba(230,200,150,0.9)';
      g.fillRect(0, 0, 512, 12);
      g.fillRect(0, 116, 512, 12);
    },
    [7, 1],
  ));

const N = 36;
const RAD = (u: number) => (u < 0.25 ? lerp(0.006, 0.033, u / 0.25) : u < 0.88 ? 0.033 + Math.sin(((u - 0.25) / 0.63) * Math.PI) * 0.004 : lerp(0.033, 0.022, (u - 0.88) / 0.12));
type Forma = 'estirada' | 'bolita' | 'enrollada';
const formaPts = (f: Forma, ph: number): THREE.Vector3[] => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    if (f === 'estirada') {
      const amp = 0.075 * (0.35 + 0.65 * Math.sin(u * Math.PI * 0.9 + 0.2)) * (1 - Math.pow(u, 6) * 0.6);
      pts.push(new THREE.Vector3(lerp(-0.55, 0.5, u), RAD(u), Math.sin(u * 15 - ph) * amp));
    } else if (f === 'bolita') {
      const a = u * 15.5;
      const rr = lerp(0.105, 0.06, u);
      const cab = Math.max(0, (u - 0.9) / 0.1);
      pts.push(new THREE.Vector3(Math.cos(a) * rr * (1 - cab * 0.75), 0.035 + u * 0.085 + cab * 0.015, Math.sin(a) * rr * (1 - cab * 0.75)));
    } else {
      const a = u * 13.2;
      const rr = lerp(0.2, 0.06, u);
      const sube = Math.max(0, (u - 0.8) / 0.2);
      pts.push(new THREE.Vector3(Math.cos(a) * rr + sube * 0.1, RAD(u) + sube * 0.11, Math.sin(a) * rr + sube * 0.04));
    }
  }
  return pts;
};
const mezcla = (a: THREE.Vector3[], b: THREE.Vector3[], k: number) => a.map((p, i) => p.clone().lerp(b[i], k));
const cuant = (x: number, n: number) => Math.round(x * n) / n;

const geoCabeza = G('pyCab', () =>
  cuerpoSecciones(
    [
      [-0.02, 0.022, 0.02, 0.018],
      [0.02, 0.03, 0.022, 0.018, 2.6],
      [0.05, 0.026, 0.018, 0.015, 2.6],
      [0.075, 0.016, 0.012, 0.01],
      [0.085, 0.006, 0.005, 0.004],
    ],
    {segX: 30, segA: 24},
  ),
);

/** Pitón real. forma: de A hacia B con k (0..1). ph: fase del zigzag al reptar. */
export const Piton: React.FC<{
  t: number;
  a?: Forma;
  b?: Forma;
  k?: number;
  repta?: number;
  azul?: number;
  muda?: number;
  pedazos?: number;
  lengua?: number;
  tiembla?: number;
  feliz?: number;
}> = ({t, a = 'estirada', b, k = 0, repta = 0, azul = 0, muda = 0, pedazos = 0, lengua = 1, tiembla = 0, feliz = 0}) => {
  const ph = cuant((t * 4 * repta) % (Math.PI * 2), 6);
  const kq = cuant(k, 20);
  const key = `py|${a}|${b ?? a}|${kq}|${ph}`;
  const pts = React.useMemo(() => {
    const pa = formaPts(a, ph);
    return b && kq > 0 ? mezcla(pa, formaPts(b, ph), kq) : pa;
  }, [a, b, kq, ph]);
  const geo = G(key, () => {
    const g = tuboAhusado(pts, RAD, 120, 14);
    return g;
  });
  const fin = pts[N - 1];
  const dir = fin.clone().sub(pts[N - 3]).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
  const e = new THREE.Euler().setFromQuaternion(q);
  const col = muda > 0.5 ? '#c4bdb4' : '#ffffff';
  const ojo = azul > 0.5 ? '#8fb4d8' : '#1a120c';
  const flick = lengua * (Math.sin(t * 9) > 0.4 ? 1 : 0);
  const temb = tiembla * Math.sin(t * 50) * 0.003;
  return (
    <group position={[temb, feliz * Math.abs(Math.sin(t * 4)) * 0.006, 0]}>
      <P geo={geo} color={col} mapa={texPiel()} />
      {pedazos > 0.01 &&
        [0.35, 0.5, 0.62, 0.75].map((u, i) => {
          const p = pts[Math.round(u * (N - 1))];
          return <P key={i} geo={esf(0.03, 12)} color="#e8e2d6" position={[p.x, p.y + 0.02, p.z]} scale={[1.4 * pedazos, 0.35, 1]} rotation={[0, i, 0]} silueta={0.6} />;
        })}
      <group position={[fin.x, fin.y, fin.z]} rotation={[e.x, e.y, e.z]}>
        <P geo={geoCabeza} color={muda > 0.5 ? '#9a8a76' : '#5a3c26'} />
        <P geo={esf(0.018, 12)} color={muda > 0.5 ? '#d8d0c4' : '#c99a5a'} position={[0.03, 0.012, 0]} scale={[1.5, 0.4, 0.8]} silueta={0} linea={0} />
        {[-1, 1].map((s) => (
          <group key={s} position={[0.045, 0.01, s * 0.022]}>
            <P geo={esf(0.0075, 12)} color={ojo} silueta={0.6} />
            {azul < 0.5 && <P geo={esf(0.0022, 6)} color="#ffffff" position={[0.003, 0.003, s * 0.005]} silueta={0} linea={0} sombra={false} />}
            <P geo={capsula(0.0025, 0.012)} color="#3a2616" position={[0, 0.007, 0]} rotation={[0, 0, Math.PI / 2]} silueta={0} linea={0} />
          </group>
        ))}
        {/* sonrisa de pitón */}
        {[-1, 1].map((s) => (
          <P key={`b${s}`} geo={capsula(0.0016, 0.03)} color="#2a1a10" position={[0.05, -0.006, s * 0.017]} rotation={[0, s * 0.35, Math.PI / 2 + (feliz > 0.5 ? 0.15 : 0)]} silueta={0} linea={0} />
        ))}
        {flick > 0 && (
          <group position={[0.085, -0.004, 0]}>
            <P geo={capsula(0.0022, 0.03)} color="#d0405a" position={[0.016, 0, 0]} rotation={[0, 0, Math.PI / 2]} silueta={0} linea={0} />
            {[-1, 1].map((s) => (
              <P key={s} geo={capsula(0.0018, 0.012)} color="#d0405a" position={[0.036, 0, s * 0.004]} rotation={[0, s * 0.6, Math.PI / 2]} silueta={0} linea={0} />
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

/** Piel vieja ya mudada (un tubo pálido). */
const PielVieja: React.FC = () => (
  <P geo={G('pielVieja', () => tuboAhusado(formaPts('estirada', 1.2).map((p) => new THREE.Vector3(p.x * 0.8, p.y * 0.5, p.z * 1.3)), (u) => RAD(u) * 0.9, 80, 10))} color="#efe9dc" silueta={1} />
);

// ---------- rata y ratón ----------
const Rata: React.FC<{t: number; muerta?: boolean; salta?: number; color?: string}> = ({t, muerta, salta = 0, color = '#9a9aa2'}) => (
  <group position={[0, salta * Math.abs(Math.sin(t * 9)) * 0.03, 0]} rotation={[muerta ? Math.PI : 0, 0, 0]}>
    <group position={[0, muerta ? -0.045 : 0, 0]}>
      <P geo={esf(0.04, 18)} color={color} position={[0, 0.035, 0]} scale={[1.5, 0.85, 0.95]} />
      <P geo={G('hocicoRata', () => new THREE.ConeGeometry(0.026, 0.05, 14))} color={color} position={[0.07, 0.035, 0]} rotation={[0, 0, -Math.PI / 2]} />
      <P geo={esf(0.006, 8)} color="#f08aa0" position={[0.095, 0.035, 0]} silueta={0} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={esf(0.016, 12)} color="#f0a8b4" position={[0.04, 0.07, s * 0.022]} scale={[0.4, 1, 1]} />
          {!muerta && <P geo={esf(0.006, 8)} color="#1a1a1a" position={[0.065, 0.048, s * 0.016]} silueta={0} />}
          {muerta && <P geo={capsula(0.002, 0.008)} color="#1a1a1a" position={[0.065, 0.048, s * 0.016]} rotation={[0, 0, Math.PI / 2]} silueta={0} linea={0} />}
        </group>
      ))}
      <P geo={G('colaRata', () => tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.05, -0.01, 0.02), new THREE.Vector3(-0.1, -0.02, -0.01), new THREE.Vector3(-0.14, -0.025, 0.02)], (u) => lerp(0.006, 0.002, u), 20, 6))} color="#f0a8b4" position={[-0.055, 0.03, 0]} />
    </group>
  </group>
);
const Pinzas: React.FC = () => (
  <group>
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.42, 0.012, 0.012, 0.004)} color="#b8bcc4" position={[-0.21, 0, s * 0.012]} rotation={[0, s * 0.03, 0]} />
    ))}
  </group>
);
const Espectador: React.FC<{t: number; i: number}> = ({t, i}) => (
  <group>
    <P geo={esf(0.09, 20)} color="#ffffff" scale={[1, 1, 0.5]} />
    <P geo={esf(0.04, 14)} color="#1a1a1a" position={[Math.sin(t * 2 + i) * 0.02, 0, 0.04]} scale={[1, 1, 0.4]} silueta={0} />
  </group>
);

// ---------- pecera ----------
const PEC: [number, number, number] = [0.9, 0, -1.35];
const MH = 0.5;
const PW = 1.1;
const PH = 0.48;
const PD = 0.52;
const enPec = (x: number, y: number, z: number): [number, number, number] => [PEC[0] + x, MH + 0.04 + y, PEC[2] + z];
const CAL: [number, number, number] = [-0.32, 0, -0.05];
const FRE: [number, number, number] = [0.3, 0, -0.05];
const Escondite: React.FC<{color: string}> = ({color}) => (
  <group>
    <P geo={G('pyEsc', () => new THREE.SphereGeometry(0.13, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2))} color={color} scale={[1.3, 0.85, 1]} doble />
    <mesh position={[0.0, 0.045, 0.124]}>
      <circleGeometry args={[0.055, 20, 0, Math.PI]} />
      <meshBasicMaterial color="#2a1a10" />
    </mesh>
  </group>
);
let _papel: THREE.CanvasTexture | null = null;
const texPapel = () =>
  (_papel ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#efece4';
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#b8b4aa';
      for (let i = 0; i < 40; i++) g.fillRect(30 + (i % 2) * 240, 30 + Math.floor(i / 2) * 22, 200 - rnd(i) * 60, 8);
    },
    [1, 1],
  ));
const Pecera: React.FC<{t: number; mejora: number; tapa: number; humedad: number}> = ({t, mejora, tapa, humedad}) => (
  <group>
    <P geo={cajaR(PW + 0.2, MH, PD + 0.12, 0.02)} color="#8a6a4a" position={[PEC[0], MH / 2, PEC[2]]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.52, 0.34, 0.01, 0.005)} color="#7a5a3c" position={[PEC[0] + s * 0.3, MH / 2, PEC[2] + PD / 2 + 0.065]} linea={0.8} />
    ))}
    <group position={[PEC[0], MH, PEC[2]]}>
      <P geo={cajaR(PW + 0.04, 0.03, PD + 0.04, 0.008)} color="#2e3036" position={[0, 0.015, 0]} />
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PW - 0.02, PD - 0.02]} />
        <meshToonMaterial map={mejora > 0.5 ? texArena() : texPapel()} color={mejora > 0.5 ? '#d8b890' : '#ffffff'} gradientMap={gradienteSuave()} />
      </mesh>
      <group position={[lerp(0, -0.25, tapa), 0, 0]}>
        <P geo={cajaR(PW + 0.04, 0.025, PD + 0.04, 0.008)} color="#2e3036" position={[0, PH + 0.03, 0]} linea={0.6} />
      </group>
      <P geo={G('pyVidrio', () => new THREE.BoxGeometry(PW, PH, PD))} color="#dff4fb" position={[0, PH / 2 + 0.03, 0]} opacity={0.1} linea={1.4} silueta={0} umbral={10} sombra={false} />
      {mejora > 0.5 && (
        <group position={[0, 0.04, 0]}>
          <group position={CAL}>
            <Escondite color="#8a6a4a" />
          </group>
          <group position={FRE}>
            <Escondite color="#6f8a5a" />
          </group>
          <P geo={cil(0.07, 0.065, 0.03, 22)} color="#e8e4dc" position={[0.0, 0.015, 0.14]} />
          <mesh position={[0, 0.031, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.06, 22]} />
            <meshBasicMaterial color="#8fd0ef" />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <P key={i} geo={capsula(0.008, 0.1)} color="#5f9e3a" position={[0.42 + (i % 2) * 0.03, 0.06, -0.18 + i * 0.02]} rotation={[(i - 1.5) * 0.3, 0, (i - 1.5) * 0.25]} linea={0} />
          ))}
          {/* placa térmica: brillo naranja bajo el escondite caliente */}
          <mesh position={[CAL[0], 0.003, CAL[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.2, 28]} />
            <meshBasicMaterial color="#ff9a5a" transparent opacity={0.35} depthWrite={false} />
          </mesh>
          <Halo pos={[CAL[0], 0.08, CAL[2] + 0.1]} o={0.3} escala={0.25} color="#ff9a3a" />
        </group>
      )}
      {humedad > 0.01 &&
        Array.from({length: 10}, (_, i) => {
          const ph = (t * 0.7 + i / 10) % 1;
          return <Sprite key={i} tex={texEstrella()} pos={[-0.45 + rnd(i) * 0.9, PH - ph * (PH - 0.05), -0.15 + rnd(i + 4) * 0.3]} escala={[0.025, 0.025]} o={humedad * (1 - ph) * 0.8} rot={i} />;
        })}
    </group>
  </group>
);

// ---------- sabana de Ghana ----------
const SAB = 40;
let _tierra: THREE.CanvasTexture | null = null;
const texTierra = () =>
  (_tierra ??= canvasTex(
    1024,
    1024,
    (g) => {
      pinceladas(g, 1024, 1024, '#c9925e', ['#b8804e', '#d6a06a', '#a8744a', '#c48a54'], 1600, 50, 7, 31, 0.35);
    },
    [6, 6],
  ));
const Sabana: React.FC = () => (
  <group position={[SAB, 0, 0]}>
    <Plano w={30} h={20} tex={texTierra()} rotation={[-Math.PI / 2, 0, 0]} />
    {/* montículo con madriguera */}
    <P geo={esf(0.5, 32)} color="#b98454" position={[-0.25, -0.18, -0.4]} scale={[1.5, 0.75, 1.1]} silueta={1.4} linea={0} />
    <mesh position={[-0.05, 0.12, 0.08]} rotation={[-0.45, 0.2, 0]}>
      <circleGeometry args={[0.11, 32]} />
      <meshBasicMaterial color="#3a2414" />
    </mesh>
    {/* pasto seco */}
    {Array.from({length: 16}, (_, i) => (
      <group key={i} position={[(rnd(i) - 0.5) * 4, 0, -0.3 - rnd(i + 5) * 2.5 + (i % 3 === 0 ? 1.2 : 0)]}>
        {[0, 1, 2, 3, 4].map((k) => (
          <P key={k} geo={capsula(0.008, 0.18)} color={k % 2 ? '#d9b45a' : '#c8a04a'} position={[(k - 2) * 0.02, 0.09, 0]} rotation={[(rnd(i + k) - 0.5) * 0.6, 0, (k - 2) * 0.25]} linea={0} />
        ))}
      </group>
    ))}
    {/* acacia */}
    <group position={[1.6, 0, -2.4]}>
      <P geo={cil(0.06, 0.09, 1.6, 12)} color="#6e4a30" position={[0, 0.8, 0]} rotation={[0, 0, 0.12]} />
      <P geo={esf(0.9, 26)} color="#7a9a40" position={[0.15, 1.7, 0]} scale={[1.5, 0.35, 1.1]} />
    </group>
    {[
      [-1.4, -1.6, 0.18],
      [0.9, -0.9, 0.12],
    ].map(([x, z, s], i) => (
      <P key={i} geo={esf(1, 18)} color="#a89c90" position={[x, s * 0.4, z]} scale={[s * 1.4, s * 0.7, s]} />
    ))}
    <mesh position={[3, 5, -14]}>
      <circleGeometry args={[1.0, 40]} />
      <meshBasicMaterial color="#ffe48a" toneMapped={false} />
    </mesh>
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
const ESC = 1.0;
const TIO_X = -0.55;

type Tramo = 'tio' | 'pecera' | 'bolita' | 'sabana' | 'ojos' | 'escondites' | 'azul' | 'muda' | 'rata' | 'descong' | 'invierno' | 'ayuna' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'pecera';
  if (t < ev.es1) return 'bolita';
  if (t < ev.esconderse - 0.3) return 'sabana';
  if (t < ev.necesita - 0.4) return 'ojos';
  if (t < ev.pero2 - 0.15) return 'escondites';
  if (t < ev.es2) return 'azul';
  if (t < ev.pero3 - 0.15) return 'muda';
  if (t < ev.muerta - 1.6) return 'rata';
  if (t < ev.pero4 - 0.15) return 'descong';
  if (t < ev.es4) return 'invierno';
  if (t < ev.ahora - 0.2) return 'ayuna';
  return 'final';
};
const EN_SAB = new Set<Tramo>(['sabana', 'ayuna']);

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enSab = EN_SAB.has(tr);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const mejora = t > ev.necesita - 0.4 ? 1 : 0;
  const p: React.ComponentProps<typeof Piton> = {t};
  let sp: V3 = enPec(0, 0, 0.05);
  let sry = 0;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let ventanaSala: 'dia' | 'nieve' = 'dia';
  let tapa = 0;
  let humedad = 0;
  const centro: V3 = [PEC[0], 0.66, PEC[2]];

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.02, 1.15, 0.62];
    p.a = 'estirada';
    p.b = 'bolita';
    p.k = r(t, ev.bolita - 0.3, 0.6);
    p.repta = 0.3;
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.serpiente - 0.5, ff, 1.6, 0.3, 0.15, 30),
        orbP(ev.manchas - 0.3, mas(ff, [0, 0.0, 0]), 1.1, 0.5, 0.25, 28),
        orbP(ev.bolita - 0.4, mas(ff, [0, 0.02, 0]), 1.0, 0.35, 0.2, 28),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
  } else if (tr === 'pecera') {
    p.repta = 1;
    const u = r(t, ev.pones - 0.3, 3.5);
    sp = enPec(lerp(-0.05, 0.05, u), 0, 0.05);
    sry = 0.2;
    cam = orb(enPec(0, 0.04, 0), lerp(1.8, 1.6, u), 0.12, 0.3, 40);
  } else if (tr === 'bolita') {
    p.a = 'bolita';
    p.tiembla = 0.4;
    p.lengua = 0;
    sp = enPec(0.3, 0, 0.0);
    extra = (
      <group position={enPec(0.12, 0, 0.12)} rotation={[0, 2.3, 0]} scale={0.8}>
        <Rata t={t} muerta color="#f0b8c0" />
      </group>
    );
    cam = orb(enPec(0.25, 0.08, 0.05), lerp(1.1, 0.9, r(t, ev.pero1, 3)), 0.3, 0.25, 36);
  } else if (tr === 'sabana') {
    // se mete en la madriguera
    const u = r(t, ev.escondida - 0.2, 2.0);
    p.repta = u > 0 && u < 1 ? 1 : 0.2;
    sp = [SAB + lerp(0.7, 0.05, u), lerp(0, -0.02, u), lerp(0.55, 0.15, u)];
    sry = 2.6;
    const visible = u < 0.98;
    if (!visible) sp = [SAB, -1, 0];
    cam = poseCamara(t, [orbP(ev.es1, [SAB + 0.3, 0.12, 0.3], 1.6, 0.35, 0.22, 40), orbP(ev.cuevas - 0.4, [SAB + 0.05, 0.1, 0.15], 1.2, 0.4, 0.2, 36)], 1.0);
  } else if (tr === 'ojos') {
    p.a = 'bolita';
    p.tiembla = r(t, ev.estresa - 0.3, 0.4);
    p.lengua = 0;
    sp = enPec(0.0, 0, 0.0);
    const n = r(t, ev.todos - 0.4, 0.8);
    extra = (
      <group>
        {Array.from({length: 7}, (_, i) => (
          <group key={i} position={[PEC[0] - 0.5 + (i % 4) * 0.33 + (i > 3 ? 0.16 : 0), MH + PH + 0.12 + (i > 3 ? 0.14 : 0) + rnd(i) * 0.05, PEC[2] - 0.12 - (i > 3 ? 0.1 : 0)]} scale={r(n, i * 0.08, 0.3) * 0.55}>
            <Espectador t={t} i={i} />
          </group>
        ))}
        {[0, 1, 2].map((i) => (
          <group key={`r${i}`} position={enPec(-0.15 + i * 0.18, 0, 0.15)} scale={r(t, ev.comer - 0.6 + i * 0.1, 0.3) * 0.7} rotation={[0, i, 0]}>
            <Rata t={t} muerta color="#f0b8c0" />
          </group>
        ))}
      </group>
    );
    cam = poseCamara(t, [orbP(ev.esconderse - 0.3, mas(centro, [0, 0.0, 0]), 1.6, 0.1, 0.18, 40), orbP(ev.todos - 0.5, mas(centro, [0, 0.05, 0.1]), 2.2, 0.05, 0.12, 42), orbP(ev.estresa - 0.4, enPec(0, 0.08, 0), 1.0, 0.25, 0.3, 36)], 0.9);
  } else if (tr === 'escondites') {
    const u = r(t, ev.caliente - 0.6, 1.2);
    p.repta = u > 0 && u < 1 ? 1 : 0;
    p.a = 'estirada';
    p.b = 'enrollada';
    p.k = r(t, ev.cueva - 0.6, 0.5);
    sp = enPec(lerp(0.05, CAL[0] + 0.12, u), 0, lerp(0.1, CAL[2] + 0.2, u));
    sry = 2.8;
    p.feliz = r(t, ev.cueva - 0.3, 0.3);
    cam = poseCamara(t, [orbP(ev.necesita - 0.4, centro, 1.9, 0.12, 0.22, 40), orbP(ev.caliente - 0.4, enPec(CAL[0], 0.08, CAL[2]), 1.1, 0.25, 0.25, 38), orbP(ev.fresco - 0.4, enPec(FRE[0], 0.08, FRE[2]), 1.1, 0.0, 0.25, 38), orbP(ev.cueva - 1.0, enPec(CAL[0] + 0.12, 0.05, CAL[2] + 0.05), 1.3, 0.2, 0.28, 40)], 0.9);
  } else if (tr === 'azul') {
    p.a = 'enrollada';
    p.azul = r(t, ev.azules - 0.4, 0.4) > 0.5 ? 1 : 0;
    p.lengua = 0;
    sp = enPec(0.05, 0, 0.08);
    sry = -0.5;
    const cab = mas(sp, [0.096, 0.13, 0.138]);
    cam = poseCamara(t, [orbP(ev.pero2 - 0.15, enPec(0.05, 0.08, 0.08), 1.0, 0.3, 0.3, 36), orbP(ev.ojos - 0.4, cab, 0.62, 0.9, 0.12, 30)], 1.0);
  } else if (tr === 'muda') {
    const nueva = t > ev.ropa - 0.6;
    p.a = nueva ? 'estirada' : 'enrollada';
    p.azul = nueva ? 0 : 1;
    p.muda = nueva ? 0 : 1;
    p.pedazos = t > ev.seco && !nueva ? r(t, ev.pegada - 0.2, 0.4) : 0;
    p.feliz = nueva ? 1 : 0;
    sp = nueva ? enPec(0.0, 0, 0.12) : enPec(0.05, 0, 0.08);
    sry = nueva ? 0.3 : -0.5;
    humedad = ventana(t, ev.humedad - 0.3, ev.seco - 0.1, 0.3);
    if (nueva)
      extra = (
        <group position={enPec(-0.1, 0, -0.12)} rotation={[0, 0.4, 0]}>
          <PielVieja />
        </group>
      );
    cam = poseCamara(t, [orbP(ev.es2, enPec(0.05, 0.08, 0.08), 1.0, 0.25, 0.3, 36), orbP(ev.humedad - 0.6, centro, 1.7, 0.1, 0.18, 40), orbP(ev.seco - 0.3, enPec(0.05, 0.08, 0.05), 1.0, 0.3, 0.35, 36), orbP(ev.ropa - 0.6, enPec(-0.05, 0.06, 0.0), 1.3, 0.15, 0.32, 38)], 0.9);
  } else if (tr === 'rata') {
    p.a = 'estirada';
    p.repta = 0.3;
    sp = enPec(-0.15, 0, 0.05);
    sry = 0;
    const ataque = t > ev.muerde - 0.3 || (t > ev.lastimada - 0.6 && t < ev.es3);
    p.tiembla = ataque ? 1 : 0;
    extra = (
      <group>
        <group position={enPec(0.3, 0, 0.07)} rotation={[0, Math.PI, 0]}>
          <Rata t={t} salta={ataque ? 1 : 0.2} />
        </group>
        {ataque && [0, 1].map((i) => <Sprite key={i} tex={texEstrella()} pos={[PEC[0] + 0.2 + i * 0.06, MH + 0.15 + i * 0.05, PEC[2] + 0.1]} escala={[0.08, 0.08]} o={0.5 + 0.5 * Math.sin(t * 20 + i)} rot={t * 4} />)}
      </group>
    );
    cam = poseCamara(t, [orbP(ev.pero3 - 0.15, enPec(0.1, 0.06, 0.05), 1.2, 0.15, 0.25, 38), orbP(ev.lastimada - 0.5, enPec(0.12, 0.06, 0.05), 0.85, 0.3, 0.2, 34), orbP(ev.es3, enPec(0.12, 0.06, 0.05), 1.1, 0.1, 0.22, 36)], 0.8);
  } else if (tr === 'descong') {
    p.a = 'estirada';
    sp = enPec(-0.2, 0, 0.05);
    sry = 0;
    const acerca = r(t, ev.muerta - 1.6, 1.2);
    const come = r(t, ev.peligro - 0.8, 0.5);
    extra = (
      <group position={[PEC[0] + lerp(0.9, 0.38, acerca), MH + 0.12 + lerp(0.25, 0, acerca), PEC[2] + 0.05]}>
        <Pinzas />
        {come < 0.9 && (
          <group position={[-0.42, -0.04, 0]} rotation={[0, Math.PI, 0]} scale={(1 - come) * 0.8}>
            <Rata t={t} muerta color="#f0b8c0" />
          </group>
        )}
      </group>
    );
    p.feliz = r(t, ev.peligro - 0.3, 0.3);
    cam = poseCamara(t, [orbP(ev.muerta - 1.6, enPec(0.05, 0.1, 0.05), 1.3, 0.2, 0.18, 38), orbP(ev.descongelada - 0.5, enPec(0.12, 0.08, 0.05), 0.95, 0.35, 0.15, 34), orbP(ev.peligro - 0.6, enPec(0.0, 0.06, 0.05), 1.1, 0.2, 0.22, 36)], 0.8);
    extra = (
      <>
        {extra}
        <Sprite tex={texCopo()} pos={[PEC[0] + 0.5, MH + 0.35, PEC[2] + 0.1]} escala={[0.07, 0.07]} o={ventana(t, ev.descongelada - 0.3, ev.peligro - 0.6, 0.2)} rot={t} />
      </>
    );
  } else if (tr === 'invierno') {
    ventanaSala = 'nieve';
    p.a = 'enrollada';
    p.lengua = 0;
    sp = enPec(FRE[0] - 0.02, 0, FRE[2] + 0.02);
    extra = (
      <group position={enPec(-0.05, 0, 0.12)} rotation={[0, 2.5, 0]} scale={0.7}>
        <Rata t={t} muerta color="#f0b8c0" />
      </group>
    );
    cam = orb(centro, lerp(1.9, 1.7, r(t, ev.pero4, 3)), 0.12, 0.2, 40);
  } else if (tr === 'ayuna') {
    p.a = 'enrollada';
    p.lengua = 0.6;
    sp = [SAB + 0.35, 0, 0.45];
    sry = 0.5;
    p.feliz = r(t, ev.enferma - 0.3, 0.3);
    cam = poseCamara(t, [orbP(ev.es4, [SAB + 0.3, 0.08, 0.4], 1.3, 0.3, 0.3, 38), orbP(ev.enferma - 0.5, [SAB + 0.15, 0.12, 0.25], 1.9, 0.35, 0.22, 40)], 1.0);
  } else {
    const sale = r(t, ev.escapa - 0.6, 1.5);
    tapa = r(t, ev.rendija - 0.5, 0.4);
    p.feliz = r(t, ev.feliz - 0.3, 0.3) * (1 - r(t, ev.treinta - 0.3, 0.3));
    if (sale <= 0) {
      p.a = t > ev.treinta - 0.5 ? 'estirada' : 'enrollada';
      p.repta = t > ev.rendija - 0.6 ? 1 : 0;
      sp = t > ev.treinta - 0.5 ? enPec(lerp(-0.1, 0.0, r(t, ev.treinta, 2)), 0, 0.05) : enPec(0.0, 0, 0.08);
      sry = t > ev.treinta - 0.5 ? 0.0 : -0.4;
    } else {
      // ya salió por la rendija: se va reptando por arriba de la tapa
      p.a = 'estirada';
      p.repta = 1;
      sp = [PEC[0] + lerp(-0.1, 0.7, sale), MH + PH + 0.075, PEC[2]];
      sry = 0;
    }
    cam = poseCamara(t, [orbP(ev.ahora - 0.2, centro, 1.9, 0.12, 0.2, 40), orbP(ev.treinta - 0.4, enPec(0, 0.08, 0.05), 1.3, 0.2, 0.25, 38), orbP(ev.rendija - 0.6, [PEC[0] + 0.3, MH + PH + 0.03, PEC[2]], 1.7, 0.25, 0.25, 40)], 0.9);
  }

  const luz = enSab ? (
    <LucesSuaves area={4} centro={[SAB, 0.3, 0]} dir={[0.6, 1, -0.4]} sol={1.35} cielo={2.3} tono="#fff0d2" />
  ) : (
    <LucesSuaves area={3.8} centro={[0.2, 0.6, -0.8]} dir={[-0.45, 1, 0.6]} sol={1.15} cielo={2.35} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';
  const escapa = tr === 'final' && t > ev.escapa - 0.6;

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enSab ? 0.6 : 0.3} fuerza={0.35} />
      {!enSab && <Sala t={t} noche={0} e={{ventana: ventanaSala}} sinCama sinComida />}
      {!enSab && <Pecera t={t} mejora={mejora} tapa={tapa} humedad={humedad} />}
      {enSab && <Sabana />}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.02, 0.62]} rotation={[0, -0.3, 0]} scale={1.3}>
            <Piton {...p} />
          </group>
        </group>
      )}
      {!enMano && !escapa && (
        <group position={sp} rotation={[0, sry, 0]} scale={ESC}>
          <Piton {...p} />
        </group>
      )}
      {escapa && (
        <group position={sp} scale={ESC}>
          <Piton {...p} />
        </group>
      )}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  piton: (
    <g>
      <path d="M20 70 C20 50 50 50 50 64 C50 80 80 80 80 60 C80 44 62 38 56 30" fill="none" stroke="#4a3220" strokeWidth={14} strokeLinecap="round" />
      <path d="M20 70 C20 50 50 50 50 64 C50 80 80 80 80 60 C80 44 62 38 56 30" fill="none" stroke="#c99a5a" strokeWidth={5} strokeDasharray="6 10" strokeLinecap="round" />
      <ellipse cx={54} cy={26} rx={12} ry={9} fill="#5a3c26" stroke="#16171c" strokeWidth={3} />
      <circle cx={57} cy={23} r={2.5} fill="#fff" />
    </g>
  ),
  bolitaSerp: (
    <g>
      <circle cx={50} cy={54} r={30} fill="#4a3220" stroke="#16171c" strokeWidth={4} />
      <path d="M28 54 C28 36 72 36 72 54 C72 70 36 70 38 54 C40 44 62 44 60 54" fill="none" stroke="#c99a5a" strokeWidth={5} />
    </g>
  ),
  ojoAzul: (
    <g>
      <ellipse cx={50} cy={50} rx={34} ry={22} fill="#fff" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={50} r={15} fill="#8fb4d8" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  muda: (
    <g>
      <path d="M14 70 C30 40 50 80 70 50 C78 38 86 40 88 46" fill="none" stroke="#efe9dc" strokeWidth={12} strokeLinecap="round" />
      <path d="M14 70 C30 40 50 80 70 50 C78 38 86 40 88 46" fill="none" stroke="#16171c" strokeWidth={2} strokeLinecap="round" strokeDasharray="4 6" />
    </g>
  ),
  rata: (
    <g>
      <ellipse cx={46} cy={58} rx={24} ry={16} fill="#9a9aa2" stroke="#16171c" strokeWidth={4} />
      <path d="M66 50 L88 58 L66 66Z" fill="#9a9aa2" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={60} cy={40} r={8} fill="#f0a8b4" stroke="#16171c" strokeWidth={3} />
      <circle cx={72} cy={54} r={3} fill="#16171c" />
      <path d="M22 60 C10 64 10 78 20 80" fill="none" stroke="#f0a8b4" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  hielo: (
    <g>
      <rect x={22} y={26} width={56} height={52} rx={10} fill="#cfeeff" stroke="#16171c" strokeWidth={4} />
      <path d="M34 38 L46 38 M34 48 L40 48" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  escondite: (
    <g>
      <path d="M14 80 C14 40 86 40 86 80Z" fill="#8a6a4a" stroke="#16171c" strokeWidth={4} />
      <path d="M38 80 C38 62 62 62 62 80Z" fill="#2a1a10" />
    </g>
  ),
  ojosMiran: (
    <g>
      {[30, 70].map((x) => (
        <g key={x}>
          <circle cx={x} cy={50} r={17} fill="#fff" stroke="#16171c" strokeWidth={4} />
          <circle cx={x + 4} cy={52} r={7} fill="#16171c" />
        </g>
      ))}
    </g>
  ),
  rendija: (
    <g>
      <rect x={14} y={40} width={50} height={12} rx={3} fill="#2e3036" stroke="#16171c" strokeWidth={3} />
      <rect x={70} y={40} width={18} height={12} rx={3} fill="#2e3036" stroke="#16171c" strokeWidth={3} />
      <path d="M67 70 C67 56 67 46 67 30" stroke="#5a3c26" strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.ghana - 0.05, 'hoja', 'Ghana'],
  [ev.manchas - 0.05, 'piton', 'manchas de camuflaje'],
  [ev.piton - 0.05, 'piton', 'pitón real', 'ok', ev.piton + 0.3],
  [ev.pecera - 0.05, 'pecera', 'pecera de vidrio', 'ok', ev.listo],
  [ev.bolita2 - 0.05, 'bolitaSerp', 'sigue bolita'],
  [ev.escondida - 0.05, 'escondite', 'vive escondida'],
  [ev.esconderse - 0.05, 'escondite', 'sin escondite', 'no', ev.esconderse + 0.4],
  [ev.estresa - 0.05, 'estres', 'se estresa'],
  [ev.escondites - 0.05, 'escondite', 'dos escondites'],
  [ev.cueva - 0.15, 'casa', 'su cueva', 'ok', ev.cueva + 0.1],
  [ev.piel - 0.05, 'muda', 'cambia la piel'],
  [ev.seco - 0.05, 'aire', 'aire seco', 'no', ev.pedazos],
  [ev.rata - 0.05, 'rata', 'rata viva', 'no', ev.lastimada],
  [ev.muerta - 0.05, 'rata', 'comida muerta'],
  [ev.invierno - 0.05, 'copo', 'invierno'],
  [ev.ayuna - 0.05, 'plato', 'ayuna'],
  [ev.feliz - 0.15, 'piton', 'pitón feliz', 'ok', ev.feliz + 0.1],
  [ev.rendija - 0.05, 'rendija', 'una rendija'],
];
const DER: Ic[] = [
  [ev.gorda - 0.05, 'gordo', 'serpiente gorda'],
  [ev.bolita - 0.05, 'bolitaSerp', 'se hace bolita'],
  [ev.felicidades + 0.3, '', ''],
  [ev.nada - 0.05, 'caja', 'sin nada adentro', 'ok', ev.listo],
  [ev.come - 0.05, 'plato', 'no come', 'no', ev.come + 0.3],
  [ev.cuevas - 0.05, 'agujero', 'cuevas y madrigueras'],
  [ev.todos - 0.05, 'ojosMiran', 'todos la ven'],
  [ev.comer - 0.05, 'plato', 'deja de comer', 'no', ev.comer + 0.3],
  [ev.caliente - 0.05, 'termometro', 'uno caliente'],
  [ev.fresco - 0.05, 'copo', 'uno fresco'],
  [ev.azules - 0.05, 'ojoAzul', 'ojos azules'],
  [ev.humedad - 0.05, 'gota', 'humedad', 'ok', ev.humedad + 0.4],
  [ev.ropa - 0.15, 'muda', 'su ropa nueva', 'ok', ev.ropa + 0.1],
  [ev.muerde - 0.05, 'mordida', 'la rata muerde'],
  [ev.descongelada - 0.05, 'hielo', 'descongelada', 'ok', ev.peligro],
  [ev.meses - 0.05, 'calendario', 'meses sin comer'],
  [ev.enferma - 0.05, 'enfermo', 'no está enferma', 'no', ev.enferma + 0.3],
  [ev.treinta - 0.05, 'calendario', 'más de 30 años'],
  [ev.escapa - 0.05, 'correr', 'se escapa'],
];

const ROJAS = new Set([
  'ghana', 'serpiente', 'gorda', 'manchas', 'camuflaje', 'bolita', 'asustas', 'felicidades', 'pitón', 'real', 'pecera', 'vidrio', 'nada', 'listo', 'semana', 'come', 'escondida', 'cuevas', 'madrigueras', 'esconderse',
  'todos', 'ven', 'estresa', 'comer', 'escondites', 'caliente', 'fresco', 'cueva', 'ojos', 'azules', 'piel', 'humedad', 'seco', 'pedazos', 'ropa', 'nueva', 'rata', 'viva', 'lastimada', 'muerde', 'muerta', 'descongelada',
  'peligro', 'invierno', 'meses', 'ayuna', 'enferma', 'feliz', '30', 'años', 'rendija', 'escapa',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const PitonVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enSab = EN_SAB.has(tr);
  const fondo = enSab ? 'linear-gradient(#8fd0ef, #f6e0b8 75%)' : '#cdd6de';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: '#9fc0ff', mixBlendMode: 'multiply', opacity: tr === 'invierno' ? 0.2 : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Titulo texto="+30 AÑOS" color="#e0453a" o={tr === 'final' ? ventana(t, ev.treinta - 0.1, ev.rendija - 0.6, 0.25) : 0} y={420} size={130} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.escapa + 0.2} texto="30 AÑOS" sub="y experta en escapes" color="#8a6a4a" />
      <Audio src={staticFile('piton/voz.wav')} />
      <Audio src={staticFile('piton/musica.wav')} />
    </AbsoluteFill>
  );
};
