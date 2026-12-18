import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/oso_hormiguero.json';
import {Camara, G, P, Pose, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {ConAcabado, Cuenco, LucesSuaves, PostAO, Plano as PlanoPiso, cajaR, capsula, texArena, toro} from './acabado';
import {tele} from './Fenec';
import {Patio, texPasto2} from './Capibara';
import {Aliento, Cota, Impacto, LineasVel, Polvo, Tinte} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {Contador, Globo, Jaguar, Lupa, Reloj, Tacha, TioViaje, encuadrar, poseDe, puntosCaja, puntosTio} from './piezasViaje';

export const DURACION_OSO_HORMIGUERO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  argentina: T('argentina'),
  animal: T('animal'),
  hocico: T('hocico'),
  manguera: T('manguera'),
  cola1: T('cola', 1),
  escoba: T('escoba'),
  garras1: T('garras', 1),
  tijera: T('tijera'),
  felicidades: T('felicidades'),
  nombre: T('oso', 1),
  pones: T('pones'),
  patio1: T('patio', 1),
  alimento: T('alimento'),
  listo: T('listo'),
  pero1: T('pero', 1),
  comer1: T('comer', 1),
  empuja: T('empuja'),
  deja: T('deja'),
  es1: T('es', 1) - 0.12,
  diente: T('diente'),
  atrapa: T('atrapa'),
  hormigas1: T('hormigas', 1),
  termitas: T('termitas'),
  lengua1: T('lengua', 1),
  sesenta: T('60'),
  centimetros: T('centímetros'),
  pegajosa: T('pegajosa'),
  mete: T('mete'),
  ciento: T('150'),
  minuto1: T('minuto', 1),
  dia: T('día'),
  treinta: T('30'),
  esa1: T('esa', 1),
  lengua2: T('lengua', 2),
  pero2: T('pero', 2),
  camina: T('camina'),
  raro: T('raro'),
  nudillos: T('nudillos'),
  es2: T('garras', 2) - 0.45,
  garras2: T('garras', 2),
  largas: T('largas'),
  gastarlas: T('gastarlas'),
  dobla: T('dobla'),
  caminar: T('caminar'),
  con: T('con', 3),
  rompe: T('rompe'),
  piedra: T('piedra'),
  defiende: T('defiende'),
  jaguar: T('jaguar'),
  esas: T('esas'),
  herramientas: T('herramientas'),
  pero3: T('pero', 3),
  hormigas2: T('hormigas', 2),
  dos: T('dos'),
  es3: T('naturaleza') - 0.4,
  destruye: T('destruye'),
  come: T('come'),
  minuto2: T('minuto', 2),
  piquen: T('piquen'),
  demasiado: T('demasiado'),
  siguiente: T('siguiente'),
  asi1: T('así', 1),
  recupera: T('recupera'),
  comida1: T('comida', 1),
  pero4: T('pero', 4),
  noches: T('noches'),
  ovillo: T('ovillo'),
  tapado: T('tapado'),
  es4: T('cuerpo') - 0.35,
  frios: T('fríos'),
  cola3: T('cola', 3),
  frazada: T('frazada'),
  esa3: T('esa', 3),
  cama: T('cama'),
  asi2: T('así', 2),
  compres: T('compres'),
  comida2: T('comida', 2),
  tendrias: T('tendrías'),
  campo: T('campo'),
  hormigueros: T('hormigueros'),
};

// ---------- oso hormiguero gigante (mira a +X, patas en y=0; sin escalar mide ~2.3 de punta a cola) ----------
const GRIS = '#8f8070';
const GRIS2 = '#a89a88';
const PATA = '#ebe4d4';
const OSCURO = '#5a4e44';
const ESC = 0.8;
export const OsoH: React.FC<{
  t: number;
  camina?: number;
  olfatea?: number;
  lengua?: number;
  garra?: number;
  erguido?: number;
  ovillo?: number;
  empuja?: number;
  sacude?: number;
  triste?: number;
}> = ({t, camina = 0, olfatea = 0, lengua = 0, garra = 0, erguido = 0, ovillo = 0, empuja = 0, sacude = 0, triste = 0}) => {
  const ov = cl(ovillo);
  const paso = (f: number) => Math.sin(t * 9 + f) * 0.45 * camina;
  const piernas = 1 - ov;
  const yCuerpo = lerp(0.47, 0.27, ov);
  const hoc = olfatea * Math.sin(t * 11) * 0.07;
  const abre = erguido * 0.9;
  // garras: 0 = dobladas hacia atrás (camina sobre los nudillos), 1 = hacia adelante
  const angGarra = lerp(Math.PI / 2 + 0.5, -Math.PI / 2 - 0.35, cl(Math.max(garra, erguido)));
  const Mano: React.FC<{s: number}> = ({s}) => (
    <group position={[0.02, -0.33, 0]}>
      <P geo={esf(0.07, 14)} color={PATA} scale={[1.25, 0.65, 1.05]} />
      {[-1, 0, 1].map((k) => (
        <group key={k} position={[0, -0.01, k * 0.032]} rotation={[0, 0, angGarra]}>
          <P geo={G('garraOso', () => new THREE.ConeGeometry(0.019, 0.15, 8))} color="#3a3028" position={[0, 0.07 + (k === 0 ? 0.02 : 0), 0]} scale={k === 0 ? 1.15 : 0.85} linea={0} silueta={1} />
        </group>
      ))}
    </group>
  );
  return (
    <group position={[-0.3, 0, 0]} rotation={[0, 0, erguido * 0.75]}>
      <group position={[0.3, erguido * 0.03, 0]}>
        {/* patas traseras */}
        {[-1, 1].map((s) => (
          <group key={`t${s}`} position={[-0.3, 0.36, s * 0.14]} rotation={[0, 0, paso(s > 0 ? Math.PI : 0) - erguido * 0.75]} scale={[1, Math.max(0.05, piernas), 1]}>
            <P geo={capsula(0.085, 0.2, 10)} color={OSCURO} position={[0, -0.16, 0]} />
            <P geo={esf(0.07, 12)} color={OSCURO} position={[0.04, -0.33, 0]} scale={[1.5, 0.6, 1]} />
          </group>
        ))}
        {/* cuerpo */}
        <group position={[0, yCuerpo, 0]}>
          <P geo={esf(0.3, 30)} color={GRIS} scale={[1.45, 0.82, 0.74]} />
          <P geo={esf(0.2, 20)} color="#7a6c5e" position={[-0.06, 0.2, 0]} scale={[1.7, 0.4, 0.45]} linea={0} />
          {/* franja negra con borde blanco */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={capsula(0.075, 0.42, 12)} color="#f2ece0" position={[0.17, -0.02, s * 0.165]} rotation={[s * -0.25, 0, 0.95]} scale={[1, 1, 0.5]} linea={0} />
              <P geo={capsula(0.055, 0.42, 12)} color="#23201e" position={[0.13, 0.0, s * 0.185]} rotation={[s * -0.25, 0, 0.95]} scale={[1, 1, 0.5]} linea={0} />
            </group>
          ))}
        </group>
        {/* patas delanteras */}
        {[-1, 1].map((s) => (
          <group
            key={`d${s}`}
            position={[0.3, lerp(0.38, 0.2, ov), s * 0.14]}
            rotation={[s * abre * 0.5, 0, paso(s > 0 ? 0 : Math.PI) - erguido * (0.9 + Math.sin(t * 6 + s) * 0.15)]}
            scale={[1, Math.max(0.05, 1 - ov), 1]}
          >
            <P geo={capsula(0.075, 0.2, 10)} color={PATA} position={[0, -0.14, 0]} />
            <P geo={toro(0.07, 0.02)} color="#23201e" position={[0, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.5} />
            <Mano s={s} />
          </group>
        ))}
        {/* cabeza y hocico de manguera */}
        <group
          position={[0.38, yCuerpo + 0.05 - empuja * 0.06 - triste * 0.05, 0]}
          rotation={[0, -ov * 2.3 + sacude * Math.sin(t * 26) * 0.35, -hoc - olfatea * 0.18 - empuja * 0.3 - triste * 0.35 - ov * 0.25 + erguido * -0.5]}
        >
          <P geo={esf(0.16, 22)} color={GRIS2} position={[0.06, 0, 0]} scale={[1.4, 0.82, 0.78]} />
          <P geo={esf(0.11, 20)} color={GRIS2} position={[0.2, 0.01, 0]} scale={[1.5, 0.85, 0.85]} />
          <P geo={G('hocicoOso', () => new THREE.CylinderGeometry(0.03, 0.075, 0.52, 20))} color={GRIS2} position={[0.5 + empuja * 0.04, -0.04, 0]} rotation={[0, 0, -Math.PI / 2 - 0.12]} />
          <P geo={esf(0.033, 12)} color="#2a2420" position={[0.76 + empuja * 0.04, -0.07, 0]} linea={0} silueta={0.6} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.017, 10)} color="#16171c" position={[0.25, 0.05, s * 0.075]} linea={0} silueta={0} />
              <P geo={esf(0.03, 10)} color={GRIS} position={[0.12, 0.1, s * 0.08]} scale={[0.6, 1, 0.8]} />
            </group>
          ))}
          {lengua > 0.02 && (
            <P geo={capsula(0.024, 0.75 * lengua, 8)} color="#e0607e" position={[0.78 + 0.375 * lengua * Math.cos(0.35), -0.08 - 0.375 * lengua * Math.sin(0.35), 0]} rotation={[0, 0, -Math.PI / 2 - 0.35]} linea={0} silueta={0.7} />
          )}
        </group>
        {/* cola de escoba: con frío se pasa por encima del cuerpo como frazada */}
        <group position={[lerp(-0.4, -0.3, ov), yCuerpo + lerp(0.06, 0.2, ov), 0]} rotation={[0, 0, lerp(-0.18 + erguido * 0.6 + Math.sin(t * 1.6) * 0.04, -Math.PI - 0.12, ov)]}>
          <P geo={esf(0.22, 22)} color={OSCURO} position={[-0.42, -0.06 * (1 - ov), 0]} scale={[2.1, lerp(0.75, 0.42, ov), lerp(0.3, 1.15, ov)]} />
          <P geo={esf(0.2, 18)} color="#4a4038" position={[-0.45, lerp(-0.17, -0.02, ov), 0]} scale={[1.9, lerp(0.75, 0.35, ov), lerp(0.22, 1.05, ov)]} />
          {ov < 0.95 &&
            Array.from({length: 9}, (_, i) => (
              <P key={i} geo={capsula(0.012, 0.16, 4)} color="#4a4038" position={[-0.15 - i * 0.08, -0.27 - rnd(i) * 0.04, 0]} rotation={[0, 0, 0.25]} scale={1 - ov} linea={0} silueta={0.5} />
            ))}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
/** Jaula de madera con ruedas (largo 1.4, alto 0.8). La puerta está en +X. */
const JL = 1.3;
const JH = 0.72;
const JD = 0.64;
const JaulaRuedas: React.FC<{rueda?: number; puerta?: number}> = ({rueda = 0, puerta = 0}) => {
  const M = '#b98a52';
  const M2 = '#9a6c3c';
  return (
    <group>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <group key={`${sx}${sz}`} position={[sx * (JL / 2 - 0.15), 0.09, sz * (JD / 2 + 0.02)]} rotation={[0, 0, -rueda]}>
            <P geo={cil(0.09, 0.09, 0.04, 18)} color="#2a2a2e" rotation={[Math.PI / 2, 0, 0]} />
            <P geo={cil(0.035, 0.035, 0.05, 10)} color="#c8ccd4" rotation={[Math.PI / 2, 0, 0]} linea={0} />
          </group>
        )),
      )}
      <group position={[0, 0.12, 0]}>
        <P geo={cajaR(JL, 0.05, JD, 0.015)} color={M2} position={[0, 0.025, 0]} />
        <P geo={cajaR(JL + 0.04, 0.05, JD + 0.04, 0.015)} color={M} position={[0, JH, 0]} />
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => <P key={`p${sx}${sz}`} geo={cajaR(0.06, JH, 0.06, 0.015)} color={M} position={[sx * (JL / 2 - 0.03), JH / 2, sz * (JD / 2 - 0.03)]} />),
        )}
        {/* barrotes al frente y atrás */}
        {[-1, 1].map((sz) =>
          Array.from({length: 9}, (_, i) => <P key={`b${sz}${i}`} geo={cil(0.012, 0.012, JH, 6)} color="#d8c8a8" position={[-JL / 2 + 0.15 + i * 0.137, JH / 2, sz * (JD / 2 - 0.03)]} linea={0} silueta={0.7} />),
        )}
        {/* fondo cerrado (atrás) con barrotes; puerta en +X */}
        {Array.from({length: 4}, (_, i) => (
          <P key={`f${i}`} geo={cil(0.012, 0.012, JH, 6)} color="#d8c8a8" position={[-JL / 2 + 0.03, JH / 2, -JD / 2 + 0.13 + i * 0.13]} linea={0} silueta={0.7} />
        ))}
        <group position={[JL / 2 - 0.03, 0, JD / 2 - 0.03]} rotation={[0, puerta * 1.7, 0]}>
          {Array.from({length: 4}, (_, i) => (
            <P key={`d${i}`} geo={cil(0.012, 0.012, JH, 6)} color="#d8c8a8" position={[0, JH / 2, -0.1 - i * 0.13]} linea={0} silueta={0.7} />
          ))}
          <P geo={cajaR(0.04, 0.05, JD - 0.06, 0.01)} color={M2} position={[0, JH - 0.08, -(JD - 0.06) / 2]} />
          <P geo={cajaR(0.04, 0.05, JD - 0.06, 0.01)} color={M2} position={[0, 0.1, -(JD - 0.06) / 2]} />
        </group>
        {/* manija para empujar (lado de atrás) */}
        {[-1, 1].map((sx) => (
          <P key={`m${sx}`} geo={capsula(0.02, 0.34, 6)} color="#3a3a40" position={[sx * (JL / 2 - 0.12), JH + 0.12, -JD / 2 - 0.08]} rotation={[0.5, 0, 0]} />
        ))}
        <P geo={capsula(0.026, JL - 0.24, 8)} color="#3a3a40" position={[0, JH + 0.27, -JD / 2 - 0.17]} rotation={[0, 0, Math.PI / 2]} />
        {/* cartel */}
        <P geo={cajaR(0.34, 0.16, 0.02, 0.01)} color="#f4ead0" position={[0, JH - 0.14, JD / 2 + 0.01]} />
        <P geo={cajaR(0.2, 0.03, 0.01, 0.005)} color="#b8262a" position={[0, JH - 0.12, JD / 2 + 0.025]} linea={0} silueta={0} />
        <P geo={cajaR(0.14, 0.025, 0.01, 0.005)} color="#16171c" position={[0, JH - 0.17, JD / 2 + 0.025]} linea={0} silueta={0} />
      </group>
    </group>
  );
};
const PISO_JAULA = 0.17;

const Bolsa: React.FC = () => (
  <group>
    <P geo={cajaR(0.32, 0.46, 0.16, 0.05)} color="#e8a83a" position={[0, 0.23, 0]} />
    <P geo={cajaR(0.3, 0.06, 0.14, 0.02)} color="#c8442e" position={[0, 0.44, 0]} />
    <P geo={esf(0.07, 14)} color="#7a4a2a" position={[0, 0.22, 0.08]} scale={[1, 1, 0.2]} linea={0} />
    {[-1, 0, 1].map((k) => (
      <P key={k} geo={esf(0.025, 10)} color="#7a4a2a" position={[k * 0.05, 0.31 - Math.abs(k) * 0.02, 0.08]} scale={[1, 1, 0.2]} linea={0} silueta={0} />
    ))}
  </group>
);

// ---------- campo del norte argentino ----------
const CX = 40;
const T1: V3 = [CX + 0.6, 0, -0.9];
const T2: V3 = [CX + 2.3, 0, -1.9];
const TERMITEROS: [number, number, number][] = Array.from({length: 16}, (_, i) => [CX + (rnd(i + 11) - 0.5) * 12, -2.6 - rnd(i + 21) * 9, 0.7 + rnd(i + 31) * 0.5]);
const Termitero: React.FC<{alto?: number; hueco?: number; pedazos?: number; rompe?: number}> = ({alto = 1, hueco = 0, pedazos = 0, rompe = -1}) => (
  <group>
    <group scale={[1, alto, 1]}>
      <P geo={G('termiteroN', () => new THREE.ConeGeometry(0.42, 1.15, 16))} color="#b46a44" position={[0, 0.575, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <P key={i} geo={esf(0.15 + rnd(i) * 0.05, 12)} color="#a45e3a" position={[Math.cos(i * 1.7) * (0.3 - i * 0.04), 0.18 + i * 0.16, Math.sin(i * 1.7) * (0.3 - i * 0.04)]} />
      ))}
    </group>
    {hueco > 0.01 && <P geo={esf(0.13, 14)} color="#2a160e" position={[-0.27, 0.32, 0.17]} scale={[0.5 * hueco, 0.9 * hueco, 0.9 * hueco]} rotation={[0, 0.55, 0]} linea={0} silueta={1} />}
    {pedazos > 0.01 &&
      Array.from({length: 7}, (_, i) => {
        const u = rompe < 0 ? 1 : cl(rompe);
        const vx = -0.35 - rnd(i) * 0.5;
        const vz = 0.25 + rnd(i + 2) * 0.4;
        const y = Math.max(0.03, 0.32 + u * 0.9 * (1 - u) * 2 - 0.0);
        return <P key={i} geo={G('pedazo', () => new THREE.DodecahedronGeometry(0.045))} color="#a45e3a" position={[-0.27 + vx * u, y * (u < 1 ? 1 : 0) + (u >= 1 ? 0.03 : 0), 0.17 + vz * u]} rotation={[i, u * 6 + i, 0]} scale={pedazos} />;
      })}
  </group>
);
const Cardon: React.FC<{i: number}> = ({i}) => (
  <group>
    <P geo={capsula(0.1, 1.5, 12)} color="#5f8f58" position={[0, 0.85, 0]} />
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.1, 0.7 + (s > 0 ? 0.2 : 0) + rnd(i) * 0.2, 0]}>
        <P geo={capsula(0.07, 0.2, 10)} color="#5f8f58" position={[s * 0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
        <P geo={capsula(0.07, 0.4 + rnd(i + s) * 0.3, 10)} color="#679a60" position={[s * 0.2, 0.25, 0]} />
      </group>
    ))}
  </group>
);
const ArbolSeco: React.FC<{i: number}> = ({i}) => (
  <group rotation={[0, i, 0]}>
    <P geo={cil(0.06, 0.09, 1.5, 10)} color="#5a4030" position={[0, 0.75, 0]} rotation={[0, 0, 0.12]} />
    <P geo={capsula(0.04, 0.55, 6)} color="#5a4030" position={[0.2, 1.35, 0]} rotation={[0, 0, -0.9]} />
    <P geo={esf(0.65, 16)} color={i % 2 ? '#7f9a50' : '#8aa45a'} position={[0.1, 1.7, 0]} scale={[1.25, 0.42, 1]} />
  </group>
);
const Hormigas: React.FC<{t: number; desde: V3; hasta: V3; n?: number; o?: number}> = ({t, desde, hasta, n = 22, o = 1}) =>
  o <= 0.02 ? null : (
    <>
      {Array.from({length: Math.round(n * o)}, (_, i) => {
        const u = (t * 0.1 + i / n) % 1;
        return (
          <P
            key={i}
            geo={esf(0.009, 6)}
            color="#1a1410"
            position={[lerp(desde[0], hasta[0], u) + Math.sin(u * 30 + i) * 0.02, 0.008, lerp(desde[2], hasta[2], u) + Math.cos(u * 25 + i) * 0.02]}
            scale={[1.7, 1, 1]}
            linea={0}
            silueta={0}
            sombra={false}
          />
        );
      })}
    </>
  );
const Campo: React.FC<{t: number; hueco: number; pedazos: number; rompe: number; hormigas: number}> = ({t, hueco, pedazos, rompe, hormigas}) => (
  <group>
    <mesh position={[CX, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[220, 220]} />
      <meshToonMaterial color="#e2a27a" map={texArena()} />
    </mesh>
    {/* cerros de colores al fondo */}
    {[
      [-9, -22, 5, '#c97a5a'],
      [-2, -26, 7, '#b8865c'],
      [6, -23, 5.5, '#c46e62'],
      [13, -25, 6, '#a88a6a'],
    ].map(([x, z, h, c], i) => (
      <group key={i} position={[CX + (x as number), 0, z as number]}>
        <P geo={esf(1, 24)} color={c as string} scale={[(h as number) * 1.5, h as number, 3]} linea={0} silueta={2} />
        <P geo={esf(1, 24)} color={i % 2 ? '#e2b47a' : '#9a8a9a'} position={[0, 0, 0.2]} scale={[(h as number) * 1.35, (h as number) * 0.62, 3]} linea={0} silueta={0} />
        <P geo={esf(1, 24)} color={i % 2 ? '#d07a5a' : '#c8a46a'} position={[0, 0, 0.4]} scale={[(h as number) * 1.2, (h as number) * 0.32, 3]} linea={0} silueta={0} />
      </group>
    ))}
    <group position={T1}>
      <Termitero hueco={hueco} pedazos={pedazos} rompe={rompe} />
    </group>
    <group position={T2}>
      <Termitero alto={1.1} />
    </group>
    {TERMITEROS.map(([x, z, h], i) => (
      <group key={i} position={[x, 0, z]}>
        <Termitero alto={h} />
      </group>
    ))}
    {[
      [-2.8, -2.2],
      [3.8, -3.5],
      [-4.5, -6],
      [1.2, -8],
      [5.5, -9],
    ].map(([x, z], i) => (
      <group key={`c${i}`} position={[CX + x, 0, z]} scale={0.9 + rnd(i) * 0.4}>
        <Cardon i={i} />
      </group>
    ))}
    {[
      [-4, -4.5],
      [5, -6],
      [-7, -8],
      [2.5, -11],
    ].map(([x, z], i) => (
      <group key={`a${i}`} position={[CX + x, 0, z]}>
        <ArbolSeco i={i} />
      </group>
    ))}
    {Array.from({length: 40}, (_, i) => (
      <group key={`m${i}`} position={[CX + (rnd(i) - 0.5) * 14, 0, (rnd(i + 5) - 0.8) * 10]}>
        {[0, 1, 2, 3].map((k) => (
          <P key={k} geo={G('matorralN', () => new THREE.ConeGeometry(0.02, 0.32, 4))} color={k % 2 ? '#c8b46a' : '#a8a058'} position={[Math.cos(k * 1.6) * 0.04, 0.16, Math.sin(k * 1.6) * 0.04]} rotation={[Math.cos(k) * 0.3, 0, Math.sin(k) * 0.3]} linea={0} silueta={0.5} />
        ))}
      </group>
    ))}
    <Hormigas t={t} desde={[T1[0] - 0.4, 0, T1[2] + 0.3]} hasta={[T1[0] - 1.4, 0, T1[2] + 0.9]} o={hormigas} />
  </group>
);

// ---------- montículo de hormigas del patio ----------
const MONTI: V3 = [-0.95, 0, 1.25];
const Monticulo: React.FC<{t: number; quedan: number}> = ({t, quedan}) => (
  <group position={MONTI}>
    <P geo={esf(0.2, 18)} color="#c8a070" scale={[1, 0.45, 1]} />
    <P geo={esf(0.04, 10)} color="#3a2a1e" position={[0, 0.085, 0]} scale={[1, 0.4, 1]} linea={0} silueta={0.5} />
    <Hormigas t={t} desde={[0, 0, 0.1]} hasta={[0.7, 0, 0.5]} n={16} o={quedan} />
  </group>
);


// ---------- cámaras ----------
type V3 = [number, number, number];
type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
const orb = (o: V3, d: number, az: number, el: number, fov: number): Cam => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Punto a distancia d delante del animal (rotación y = a). */
const frente = (p: V3, a: number, d: number, y = 0): V3 => [p[0] + Math.cos(a) * d, p[1] + y, p[2] - Math.sin(a) * d];
/** Local del animal (sin escalar) a mundo. */
const aMundo = (p: V3, a: number, l: V3): V3 => [p[0] + (l[0] * Math.cos(a) + l[2] * Math.sin(a)) * ESC, p[1] + l[1] * ESC, p[2] + (-l[0] * Math.sin(a) + l[2] * Math.cos(a)) * ESC];
/** Vista del animal entero: giro 0 = de costado (mira a la derecha), PI/2 = de frente. */
const vistaP = (t: number, p: V3, a: number, giro: number, d: number, el: number, fov: number, dx = 0.15, dy = 0.28): Pose => orbP(t, frente(p, a, dx, dy), d, a + giro, el, fov);
const vista = (p: V3, a: number, giro: number, d: number, el: number, fov: number, dx = 0.15, dy = 0.28): Cam => orb(frente(p, a, dx, dy), d, a + giro, el, fov);
const TELE = 1.9;
/** Posición en pantalla (1080x1920) de un punto 3D visto por la cámara. */
const proyecta = (c: Cam, v: V3): [number, number] => {
  const k = tele(c, TELE);
  const cam = new THREE.PerspectiveCamera(k.fov, 1080 / 1920, 0.03, 160);
  cam.position.copy(k.pos);
  cam.lookAt(k.obj);
  cam.updateMatrixWorld();
  const q = new THREE.Vector3(...v).project(cam);
  return [((q.x + 1) / 2) * 1080, ((1 - q.y) / 2) * 1920];
};

// posiciones del patio: el tío llega empujando la jaula hacia la cámara
const TIO_INI: V3 = [-2.3, 0, -1.35];
const TIO_FIN: V3 = [-0.45, 0, -0.55];
const RUMBO = Math.atan2(TIO_FIN[0] - TIO_INI[0], TIO_FIN[2] - TIO_INI[2]);
const JAULA_DZ = 0.75;
const LLEGA = 2.6;
const JAULA: V3 = [TIO_FIN[0], 0, TIO_FIN[2] + JAULA_DZ];
const OSO_P: V3 = [0.95, 0, 0.85];
const OSO_A = -0.4;
const PLATO: V3 = frente(OSO_P, OSO_A, 1.08);
const PLATO_FIN: V3 = frente(OSO_P, OSO_A, 1.45);
const NIDO: V3 = [0.4, 0, 1.0];
const NIDO_A = -0.25;
const WALK_Z = 1.45;
// posiciones del campo
const A1: V3 = [CX - 0.75, 0, -0.2];
const A1_ANG = Math.atan2(-(T1[2] - A1[2]), T1[0] - A1[0]);
const JAG_P: V3 = [CX + 1.25, 0, 0.25];
const A_FIN: V3 = [CX - 0.9, 0, -2.2];
const PUNTA_HOCICO: V3 = [1.16, 0.43, 0];
const PUNTA_LENGUA: V3 = [1.16 + 0.75 * Math.cos(0.35), 0.43 - 0.75 * Math.sin(0.35), 0];

/** Contorno del oso para el encuadre (en mundo). */
const puntosOso = (p: V3, a: number, o: {lengua?: number; erguido?: number; ovillo?: number} = {}): V3[] => {
  const {lengua = 0, erguido = 0, ovillo = 0} = o;
  let loc: V3[] =
    ovillo > 0.5
      ? [
          [-0.6, 0, -0.3],
          [0.6, 0, 0.45],
          [-0.6, 0.55, 0.3],
          [0.6, 0.55, -0.3],
          [0.2, 0.1, 0.75],
        ]
      : [
          [1.18, 0.43, 0],
          [-1.3, 0.45, 0],
          [-1.2, 0.05, 0],
          [0.1, 0.78, 0],
          [0.35, 0, 0.2],
          [-0.35, 0, -0.2],
          [0, 0.45, 0.26],
          [0, 0.45, -0.26],
        ];
  if (lengua > 0.05 && ovillo < 0.5) loc.push([1.16 + 0.72 * lengua, 0.43 - 0.26 * lengua, 0]);
  if (erguido > 0.05) {
    const e = erguido * 0.75;
    loc = loc.map(([x, y, z]) => [-0.3 + (x + 0.3) * Math.cos(e) - y * Math.sin(e), (x + 0.3) * Math.sin(e) + y * Math.cos(e), z] as V3);
    loc.push([0.2, 1.0, 0.3]);
  }
  return loc.map((l) => aMundo(p, a, l));
};
const puntosJaula = (base: V3, rot = 0): V3[] => [...puntosCaja(base, JL + 0.1, 0.95, JD + 0.1, rot), ...puntosCaja(base, 2.1, 0.7, 0.3, rot)];
const enc = (t: number, puntos: V3[], az: number, el: number, fov = 36, o: Parameters<typeof encuadrar>[4] = {}): Pose => poseDe(t, encuadrar(puntos, az, el, fov, o)) as Pose;
const mezclaCam = (a: Cam, b: Cam, k: number): Cam => ({pos: a.pos.clone().lerp(b.pos, k), obj: a.obj.clone().lerp(b.obj, k), fov: lerp(a.fov, b.fov, k)});
const camDe = (puntos: V3[], az: number, el: number, fov = 36, o: Parameters<typeof encuadrar>[4] = {}): Cam => encuadrar(puntos, az, el, fov, o);

type Tramo = 'tio' | 'patio' | 'nocome' | 'lengua' | 'nudillos' | 'dobla' | 'rompe' | 'sinhormigas' | 'naturaleza' | 'ovillo' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'patio';
  if (t < ev.es1) return 'nocome';
  if (t < ev.pero2 - 0.15) return 'lengua';
  if (t < ev.es2) return 'nudillos';
  if (t < ev.con - 0.25) return 'dobla';
  if (t < ev.pero3 - 0.15) return 'rompe';
  if (t < ev.es3) return 'sinhormigas';
  if (t < ev.pero4 - 0.15) return 'naturaleza';
  if (t < ev.asi2 - 0.1) return 'ovillo';
  return 'final';
};
const enCampo = (tr: Tramo, t: number) => tr === 'lengua' || tr === 'rompe' || tr === 'naturaleza' || (tr === 'final' && t > ev.tendrias - 0.25);
const deNoche = (tr: Tramo) => tr === 'ovillo';

/** Estado del plato (se queda volcado después de que lo empuja). */
const platoEstado = (t: number) => {
  const k = r(t, ev.empuja - 0.05, 0.45);
  return {pos: [lerp(PLATO[0], PLATO_FIN[0], k), 0, lerp(PLATO[2], PLATO_FIN[2], k)] as V3, vuelca: k};
};
const PlatoPerro: React.FC<{t: number; aparece: number}> = ({t, aparece}) => {
  if (aparece <= 0.01) return null;
  const {pos, vuelca} = platoEstado(t);
  return (
    <>
      <group position={pos} rotation={[0, OSO_A, vuelca * 0.55]} scale={aparece * 1.15}>
        <Cuenco />
      </group>
      {vuelca > 0.3 &&
        Array.from({length: 9}, (_, i) => (
          <P key={i} geo={cil(0.022, 0.022, 0.016, 10)} color="#9a6236" position={[pos[0] + 0.12 + rnd(i) * 0.3 * vuelca, 0.012, pos[2] + 0.04 + (rnd(i + 4) - 0.3) * 0.22 * vuelca]} rotation={[rnd(i) * 3, 0, 0]} linea={0} silueta={0.8} />
        ))}
    </>
  );
};
const puntosPlato = (p: V3): V3[] => puntosCaja(p, 0.4, 0.15, 0.4);

type Plano = {cam: Cam; cosas: React.ReactNode; luz: React.ReactNode; jaula: {pos: V3; rot: number; rueda: number; puerta: number} | null; plato: number; quedan: number; oso?: {p: V3; a: number}};
const LUZ_DIA = <LucesSuaves area={6} centro={[0, 0.5, 0.5]} dir={[0.5, 1, 0.7]} sol={1.3} cielo={2.2} tono="#fff4e2" />;
const plano = (t: number): Plano => {
  const tr = tramo(t);
  let cam: Cam;
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = LUZ_DIA;
  let jaula: Plano['jaula'] = {pos: JAULA, rot: 0, rueda: 0, puerta: 1};
  let plato = 1;
  let quedan = 1;
  let oso: Plano['oso'];

  if (tr === 'tio') {
    const camina = r(t, 0, LLEGA);
    const pos: V3 = [lerp(TIO_INI[0], TIO_FIN[0], camina), 0, lerp(TIO_INI[2], TIO_FIN[2], camina)];
    const rumbo = lerp(RUMBO, 0, r(t, LLEGA - 0.2, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const jp: V3 = [pos[0] + Math.sin(rumbo) * JAULA_DZ, 0, pos[2] + Math.cos(rumbo) * JAULA_DZ];
    jaula = {pos: jp, rot: rumbo, rueda: camina * 30, puerta: 0};
    plato = 0;
    oso = {p: [jp[0], PISO_JAULA, jp[2]], a: rumbo};
    cosas = (
      <>
        <group position={pos} rotation={[0, rumbo, 0]}>
          <TioViaje t={t} traje="norte" anda={t < LLEGA ? 1 : 0} brazos={saluda > 0 ? 0 : 0.6} saluda={saluda} />
        </group>
        <group position={oso.p} rotation={[0, rumbo, 0]} scale={ESC}>
          <OsoH t={t} olfatea={ventana(t, ev.animal - 0.4, ev.cola1, 0.3) + 0.2} garra={ventana(t, ev.garras1 - 0.3, ev.felicidades, 0.25)} />
        </group>
      </>
    );
    const grupo = [...puntosTio(TIO_FIN), ...puntosJaula(JAULA)];
    const camino = [...puntosTio(TIO_INI), ...grupo];
    cam = poseCamara(
      t,
      [
        enc(0, camino, 0.15, 0.12, 40),
        enc(ev.animal - 0.5, grupo, 0.1, 0.1, 36),
        enc(ev.hocico - 0.3, grupo, 0.75, 0.12, 36),
        enc(ev.cola1 - 0.3, grupo, -0.7, 0.12, 36),
        enc(ev.garras1 - 0.3, grupo, 0.2, 0.02, 36),
        enc(ev.felicidades - 0.25, grupo, 0.05, 0.14, 40),
      ],
      0.6,
    );
  } else if (tr === 'patio' || tr === 'nocome') {
    const sale = r(t, ev.pones - 0.3, 1.0);
    const desde: V3 = [JAULA[0] + 0.55, 0, JAULA[2] + 0.1];
    const p: V3 = [lerp(desde[0], OSO_P[0], sale), 0, lerp(desde[2], OSO_P[2], sale)];
    plato = tr === 'patio' ? r(t, ev.alimento - 0.25, 0.3) : 1;
    const deja = tr === 'nocome' ? r(t, ev.deja - 0.3, 0.7) : 0;
    const emp = tr === 'nocome' ? ventana(t, ev.empuja - 0.25, ev.empuja + 0.45, 0.15) : 0;
    const olf = tr === 'nocome' ? ventana(t, ev.pero1 - 0.1, ev.empuja - 0.2, 0.2) : t > ev.alimento ? 0.6 : 0;
    const a = OSO_A + deja * 2.4;
    oso = {p, a};
    const bolsa = tr === 'patio' ? r(t, ev.alimento - 0.45, 0.3) * (1 - r(t, ev.listo + 0.1, 0.3)) : 0;
    cosas = (
      <>
        <group position={p} rotation={[0, a, 0]} scale={ESC}>
          <OsoH t={t} camina={(sale > 0 && sale < 1) || (deja > 0 && deja < 1) ? 1 : 0} olfatea={olf} empuja={emp} triste={deja} />
        </group>
        {bolsa > 0.01 && (
          <group position={[PLATO[0] - 0.05, lerp(0.65, 0.28, bolsa), PLATO[2] - 0.2]} rotation={[0, -0.3, -2.3 * bolsa]} scale={bolsa}>
            <Bolsa />
          </group>
        )}
      </>
    );
    const con = [...puntosOso(OSO_P, OSO_A), ...puntosPlato(PLATO), mas(PLATO, [0, 0.75, -0.2])];
    const fin = [...puntosOso(OSO_P, OSO_A), ...puntosOso(OSO_P, OSO_A + 2.4), ...puntosPlato(PLATO_FIN)];
    cam =
      tr === 'patio'
        ? poseCamara(t, [enc(ev.pones - 0.3, [...puntosJaula(JAULA), ...puntosOso(OSO_P, OSO_A)], 0.15, 0.22, 38), enc(ev.alimento - 0.6, con, OSO_A + 0.95, 0.3, 36)], 0.7)
        : poseCamara(t, [enc(ev.pero1 - 0.15, con, OSO_A + 0.95, 0.3, 36), enc(ev.empuja - 0.3, fin, OSO_A + 0.75, 0.3, 36)], 0.6);
  } else if (tr === 'nudillos' || tr === 'dobla') {
    const u = r(t, ev.pero2 - 0.15, ev.nudillos - ev.pero2 + 0.3);
    const anda = tr === 'nudillos' ? (u < 1 ? 1 : 0) : ventana(t, ev.dobla - 0.1, ev.caminar + 0.4, 0.15);
    const garra = tr === 'dobla' ? ventana(t, ev.garras2 - 0.3, ev.dobla - 0.05, 0.3) : 0;
    const X0 = -1.6;
    const X1 = 0.3;
    const p: V3 = tr === 'dobla' ? [X1 + r(t, ev.dobla - 0.1, 1.4) * 0.3, 0, WALK_Z] : [lerp(X0, X1, u), 0, WALK_Z];
    oso = {p, a: 0};
    cosas = (
      <group position={p} scale={ESC}>
        <OsoH t={t} camina={anda} garra={garra} />
      </group>
    );
    const quieto = puntosOso([X1, 0, WALK_Z], 0);
    const banda = {ylo: -0.32, yhi: 0.22};
    cam =
      tr === 'nudillos'
        ? mezclaCam(camDe(puntosOso(p, 0), 0.3, 0.12, 36), camDe(quieto, 0.95, 0.03, 34, banda), r(t, ev.nudillos - 0.7, 0.9))
        : poseCamara(t, [enc(ev.es2, quieto, 0.95, 0.03, 34, banda), enc(ev.dobla - 0.3, [...quieto, ...puntosOso([X1 + 0.3, 0, WALK_Z], 0)], 0.55, 0.08, 34, banda)], 0.7);
  } else if (tr === 'sinhormigas') {
    const a = -0.1;
    const p: V3 = [MONTI[0] - 0.95, 0, MONTI[2] - 0.12];
    quedan = 1 - r(t, ev.pero3, ev.dos - ev.pero3 + 0.3);
    oso = {p, a};
    cosas = (
      <group position={p} rotation={[0, a, 0]} scale={ESC}>
        <OsoH t={t} lengua={quedan > 0.05 ? 0.15 + 0.12 * Math.abs(Math.sin(t * 7.8)) : 0} triste={1 - quedan} />
      </group>
    );
    const pts = [...puntosOso(p, a, {lengua: 0.3}), ...puntosCaja(MONTI, 0.5, 0.15, 0.5), mas(MONTI, [0.7, 0, 0.5])];
    cam = poseCamara(t, [enc(ev.pero3 - 0.15, pts, a + 0.8, 0.3, 36), enc(ev.dos - 0.4, pts, a + 0.6, 0.38, 36)], 0.8);
  } else if (tr === 'ovillo') {
    const enrolla = r(t, ev.pero4 - 0.2, 0.9);
    luz = <LucesSuaves area={6} centro={[0, 0.5, 0.5]} dir={[0.3, 1, 0.8]} sol={0.4} cielo={0.5} tono="#8fa0ff" />;
    oso = {p: NIDO, a: NIDO_A};
    cosas = (
      <group position={NIDO} rotation={[0, NIDO_A, 0]} scale={ESC}>
        <OsoH t={t} ovillo={enrolla} />
      </group>
    );
    const bola = puntosOso(NIDO, NIDO_A, {ovillo: 1});
    const parado = puntosOso(NIDO, NIDO_A);
    cam = poseCamara(
      t,
      [
        enc(ev.pero4 - 0.15, [...parado, ...bola], NIDO_A + 0.4, 0.35, 38),
        enc(ev.tapado - 0.4, bola, NIDO_A + 0.7, 0.5, 34),
        enc(ev.es4, bola, NIDO_A + 0.25, 0.35, 36),
        enc(ev.cola3 - 0.3, bola, NIDO_A - 0.5, 0.45, 34),
        enc(ev.esa3 - 0.2, bola, NIDO_A + 0.35, 0.4, 36),
      ],
      0.7,
    );
  } else if (tr === 'final' && !enCampo(tr, t)) {
    const tapa = r(t, ev.compres - 0.1, 0.3);
    const TIO_F: V3 = [-0.65, 0, 0.6];
    oso = {p: [0.9, 0, 1.0], a: Math.PI - 0.2};
    cosas = (
      <>
        <group position={TIO_F} rotation={[0, 0.3, 0]}>
          <TioViaje t={t} traje="norte" anda={0} brazos={0.9} saluda={0} susto={tapa * 0.5} />
          <group position={[0, 1.05, 0.55]}>
            <Bolsa />
          </group>
        </group>
        <group position={oso.p} rotation={[0, oso.a, 0]} scale={ESC}>
          <OsoH t={t} olfatea={1} />
        </group>
      </>
    );
    cam = camDe([...puntosTio(TIO_F), ...puntosOso(oso.p, oso.a)], 0.1, 0.1, 40, {ylo: -0.2});
  } else {
    // campo
    luz = <LucesSuaves area={7} centro={[CX, 0.4, -0.8]} dir={[0.5, 1, 0.55]} sol={1.4} cielo={2.1} tono="#fff0d8" />;
    jaula = null;
    plato = 0;
    const termi = puntosCaja(T1, 0.9, 1.15, 0.9);
    if (tr === 'lengua') {
      const len = ventana(t, ev.atrapa - 0.2, ev.esa1 + 0.2, 0.15) * (0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 2.5)));
      const mide = ventana(t, ev.sesenta - 0.35, ev.pegajosa + 0.4, 0.2);
      oso = {p: A1, a: A1_ANG};
      cosas = (
        <group position={A1} rotation={[0, A1_ANG, 0]} scale={ESC}>
          <OsoH t={t} lengua={Math.max(mide, len)} olfatea={t < ev.atrapa - 0.2 ? 0.6 : 0} />
        </group>
      );
      const solo = puntosOso(A1, A1_ANG, {lengua: 1});
      cam = poseCamara(
        t,
        [
          enc(ev.es1, [...solo, ...termi], A1_ANG + 0.55, 0.2, 38),
          enc(ev.diente - 0.6, solo, A1_ANG + 1.0, 0.1, 34),
          enc(ev.atrapa - 0.3, solo, A1_ANG + 0.3, 0.14, 36),
          enc(ev.dia - 0.3, [...solo, ...termi], A1_ANG + 0.6, 0.28, 40),
          enc(ev.esa1 - 0.3, solo, A1_ANG + 0.6, 0.15, 34),
        ],
        0.6,
      );
    } else if (tr === 'rompe') {
      const golpe = ventana(t, ev.rompe - 0.35, ev.rompe + 0.35, 0.15);
      const gira = r(t, ev.defiende - 0.9, 0.5);
      const ANG_J = 0.05;
      const ang = lerp(A1_ANG, ANG_J, gira);
      const erg = ventana(t, ev.defiende - 0.5, ev.pero3 + 0.5, 0.35);
      const jag = r(t, ev.defiende - 1.0, 0.9);
      const huye = r(t, ev.jaguar + 0.3, 0.9);
      oso = {p: A1, a: ang};
      cosas = (
        <>
          <group position={A1} rotation={[0, ang, 0]} scale={ESC}>
            <OsoH t={t} garra={Math.max(golpe, ventana(t, ev.con - 0.3, ev.rompe + 0.6, 0.2))} erguido={Math.max(erg, golpe * 0.35)} />
          </group>
          {jag > 0 && huye < 1 && (
            <group position={[JAG_P[0] + (1 - jag) * 1.6 + huye * 2.4, 0, JAG_P[2] - huye * 0.8]} rotation={[0, Math.PI, 0]} scale={0.8}>
              <Jaguar t={t} anda={jag < 1 || huye > 0 ? 1 : 0} agazapa={ventana(t, ev.defiende - 0.1, ev.jaguar + 0.3, 0.2)} ruge={ventana(t, ev.defiende, ev.jaguar + 0.2, 0.15)} />
            </group>
          )}
        </>
      );
      const conT = [...puntosOso(A1, A1_ANG, {erguido: 0.35}), ...termi];
      const conJ = [...puntosOso(A1, ANG_J, {erguido: 1}), ...puntosCaja(JAG_P, 1.3, 0.8, 0.5)];
      cam = poseCamara(
        t,
        [
          enc(ev.con - 0.25, conT, A1_ANG + 0.9, 0.16, 36),
          enc(ev.piedra - 0.3, conT, A1_ANG + 1.15, 0.14, 36),
          enc(ev.defiende - 0.9, conJ, 0.15, 0.12, 38),
          enc(ev.esas - 0.25, puntosOso(A1, ANG_J, {erguido: 1}), ANG_J + 0.7, 0.1, 34),
        ],
        0.6,
      );
    } else if (tr === 'naturaleza') {
      const va = r(t, ev.siguiente - 0.6, 1.6);
      const fin: V3 = [T2[0] - 0.95, 0, T2[2] + 0.6];
      const p: V3 = [lerp(A1[0], fin[0], va), 0, lerp(A1[2], fin[2], va)];
      const ang2 = Math.atan2(-(T2[2] - fin[2]), T2[0] - fin[0]);
      const angV = Math.atan2(-(fin[2] - A1[2]), fin[0] - A1[0]);
      const k2 = r(t, ev.siguiente + 1.0, 0.4);
      const ang = lerp(lerp(A1_ANG, angV, r(t, ev.siguiente - 0.7, 0.4)), ang2, k2);
      const come = ventana(t, ev.come - 0.2, ev.siguiente - 0.6, 0.15) * (0.5 + 0.35 * Math.abs(Math.sin(t * Math.PI * 2.5)));
      const pica = ventana(t, ev.piquen - 0.15, ev.siguiente - 0.4, 0.15);
      oso = {p, a: ang};
      cosas = (
        <>
          <group position={p} rotation={[0, ang, 0]} scale={ESC}>
            <OsoH t={t} lengua={va > 0.05 ? (va >= 1 ? 0.4 + 0.3 * Math.abs(Math.sin(t * 7.8)) : 0) : come} camina={va > 0 && va < 1 ? 1 : 0} sacude={pica} />
          </group>
          {pica > 0.05 &&
            Array.from({length: 9}, (_, i) => {
              const b = aMundo(A1, A1_ANG, [0.55 + rnd(i) * 0.55, 0.47 + rnd(i + 3) * 0.06, (rnd(i + 6) - 0.5) * 0.12]);
              return <P key={i} geo={esf(0.013, 6)} color="#8a1e14" position={b} scale={[1.6 * pica, pica, pica]} linea={0} silueta={0.5} sombra={false} />;
            })}
        </>
      );
      const aqui = [...puntosOso(A1, A1_ANG, {lengua: 0.8}), ...termi];
      const alla = [...puntosOso(fin, ang2, {lengua: 0.7}), ...puntosCaja(T2, 0.95, 1.25, 0.95)];
      cam = poseCamara(
        t,
        [
          enc(ev.es3, aqui, A1_ANG + 0.75, 0.2, 38),
          enc(ev.come - 0.3, puntosOso(A1, A1_ANG, {lengua: 0.8}), A1_ANG + 0.75, 0.14, 34),
          enc(ev.siguiente - 0.6, [...aqui, ...alla], 0.35, 0.2, 40),
          enc(ev.asi1 - 0.3, [...termi, ...alla], 0.55, 0.16, 38),
        ],
        0.6,
      );
    } else {
      // final en el campo: un campo entero lleno de hormigueros
      oso = {p: A_FIN, a: 0.5};
      cosas = (
        <group position={A_FIN} rotation={[0, 0.5, 0]} scale={ESC}>
          <OsoH t={t} olfatea={0.8} camina={0} lengua={0} />
        </group>
      );
      const solo = puntosOso(A_FIN, 0.5);
      const campo = [...solo, ...puntosCaja([CX - 0.9, 0, -4.5], 9, 1.2, 9)];
      cam = poseCamara(t, [enc(ev.tendrias - 0.25, solo, 0.5 + 0.7, 0.15, 36), enc(ev.campo - 0.5, campo, 0.3, 0.42, 40, {ylo: -0.05, yhi: 0.85})], 1.8);
    }
  }
  return {cam, cosas, luz, jaula, plato, quedan, oso};
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const {cam, cosas, luz, jaula, plato, quedan} = plano(t);
  const hueco = tr === 'rompe' ? r(t, ev.rompe - 0.05, 0.2) : tr === 'naturaleza' ? 1 - r(t, ev.recupera - 0.4, 1.3) : 0;
  const pedazos = tr === 'rompe' ? (t > ev.rompe - 0.05 ? 1 : 0) : tr === 'naturaleza' ? 1 - r(t, ev.recupera - 0.4, 1.0) : 0;
  const hormigasCampo = tr === 'naturaleza' ? Math.max(ventana(t, ev.es3, ev.siguiente, 0.3), r(t, ev.recupera, 1.2)) : tr === 'lengua' ? 1 : 0;
  const noche = deNoche(tr);
  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam, TELE)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enCampo(tr, t) ? (
        <Campo t={t} hueco={hueco} pedazos={pedazos} rompe={tr === 'rompe' ? (t - ev.rompe + 0.05) / 0.7 : -1} hormigas={hormigasCampo} />
      ) : (
        <>
          <PlanoPiso w={90} h={90} tex={texPasto2()} position={[0, -0.004, -10]} rotation={[-Math.PI / 2, 0, 0]} />
          <Patio t={t} pileta={false} marcas={[0, 0, 0]} />
          {noche && (
            <mesh position={[0, 3, -5.9]}>
              <planeGeometry args={[30, 10]} />
              <meshBasicMaterial color="#1e2a58" toneMapped={false} />
            </mesh>
          )}
          {jaula && (
            <group position={jaula.pos} rotation={[0, jaula.rot, 0]}>
              <JaulaRuedas rueda={jaula.rueda} puerta={jaula.puerta} />
            </group>
          )}
          <PlatoPerro t={t} aparece={plato} />
          <Monticulo t={t} quedan={tr === 'sinhormigas' ? quedan : tr === 'ovillo' || tr === 'final' || tr === 'nudillos' || tr === 'dobla' ? 0 : 1} />
        </>
      )}
      {cosas}
      <Efectos3D t={t} tr={tr} />
    </ConAcabado>
  );
};

// ---------- efectos 3D por frase ----------
const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr === 'tio')
    return (
      <>
        {[0.4, 0.95, 1.5, 2.05].map((s, i) => {
          const k = r(s, 0, LLEGA);
          return <Polvo key={i} t={t} t0={s} pos={[lerp(TIO_INI[0], TIO_FIN[0], k) + Math.sin(RUMBO) * JAULA_DZ + (i % 2 ? 0.4 : -0.4), 0, lerp(TIO_INI[2], TIO_FIN[2], k) + Math.cos(RUMBO) * JAULA_DZ]} n={4} radio={0.14} color="#e8dcc4" />;
        })}
      </>
    );
  if (tr === 'nocome') {
    const {pos} = platoEstado(t);
    return (
      <>
        <Polvo t={t} t0={ev.empuja + 0.1} pos={pos} n={6} radio={0.2} color="#e8dcc4" />
        <Aliento t={t} desde={ev.deja - 0.35} hasta={ev.deja - 0.3} pos={aMundo(OSO_P, OSO_A, PUNTA_HOCICO)} dir={[0.8, 0.1, 0.5]} escala={1.0} />
      </>
    );
  }
  if (tr === 'nudillos')
    return (
      <>
        {[0.25, 0.6, 0.95, 1.3, 1.65].map((s, i) => {
          const u = r(ev.pero2 - 0.15 + s, ev.pero2 - 0.15, ev.nudillos - ev.pero2 + 0.3);
          return <Polvo key={i} t={t} t0={ev.pero2 - 0.15 + s} pos={[lerp(-1.4, 0.35, u) + 0.25, 0, WALK_Z + 0.12]} n={4} radio={0.1} color="#e8dcc4" />;
        })}
      </>
    );
  if (tr === 'dobla') return <Polvo t={t} t0={ev.caminar} pos={[0.85, 0, WALK_Z + 0.12]} n={5} radio={0.12} color="#e8dcc4" />;
  if (tr === 'rompe')
    return (
      <>
        <Polvo t={t} t0={ev.rompe - 0.05} pos={[T1[0] - 0.3, 0.15, T1[2] + 0.2]} n={12} radio={0.4} color="#d8946a" />
        <Polvo t={t} t0={ev.defiende - 0.4} pos={[A1[0], 0, A1[2]]} n={8} radio={0.35} color="#e8b48a" />
        <Polvo t={t} t0={ev.jaguar + 0.35} pos={[JAG_P[0] + 0.3, 0, JAG_P[2]]} n={8} radio={0.35} color="#e8b48a" />
      </>
    );
  if (tr === 'naturaleza')
    return (
      <>
        <Polvo t={t} t0={ev.siguiente - 0.3} pos={[A1[0] + 0.5, 0, A1[2] - 0.2]} n={6} radio={0.2} color="#e8b48a" />
        <Polvo t={t} t0={ev.recupera - 0.3} pos={[T1[0] - 0.3, 0.25, T1[2] + 0.2]} n={8} radio={0.25} color="#d8946a" />
      </>
    );
  if (tr === 'ovillo') return <Aliento t={t} desde={ev.noches} pos={aMundo(NIDO, NIDO_A, [0.25, 0.25, 0.5])} dir={[0.3, 0.25, 0.9]} cada={1.6} escala={0.6} />;
  return null;
};

// ---------- capa 2D ----------
const SubChico = crearSubtituloChico(datos);

/** Cotas que siguen a la cámara: punta del hocico a punta de la lengua, y largo de la garra. */
const CotaLengua: React.FC<{t: number}> = ({t}) => {
  if (t < ev.sesenta - 0.35 || t > ev.pegajosa + 0.7) return null;
  const pl = plano(t);
  if (!pl.oso) return null;
  const [x1, y1] = proyecta(pl.cam, aMundo(pl.oso.p, pl.oso.a, mas(PUNTA_HOCICO, [0, -0.09, 0])));
  const [x2, y2] = proyecta(pl.cam, aMundo(pl.oso.p, pl.oso.a, mas(PUNTA_LENGUA, [0, -0.09, 0])));
  return <Cota t={t} t0={ev.sesenta - 0.3} t1={ev.pegajosa + 0.3} x1={x1} y1={y1 + 40} x2={x2} y2={y2 + 40} texto="60 cm" />;
};
/** Punto del animal (coordenadas locales) en pantalla, en el instante t. */
const enPantalla = (t: number, t0: number, t1: number, local: V3): [number, number] | null => {
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const pl = plano(t);
  if (!pl.oso) return null;
  return proyecta(pl.cam, aMundo(pl.oso.p, pl.oso.a, local));
};
/** Lupa con la garra: se estira (10 cm) y después se dobla hacia adentro para caminar. */
const LupaGarra: React.FC<{t: number}> = ({t}) => {
  const t0 = ev.garras2 - 0.2;
  const t1 = ev.caminar + 0.5;
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const abre = r(t, ev.garras2 - 0.1, 0.4) * (1 - r(t, ev.dobla - 0.15, 0.5));
  const ang = lerp(150, 0, abre);
  const cota = ventana(t, ev.largas - 0.2, ev.gastarlas + 0.2, 0.2);
  return (
    <Lupa t={t} t0={t0} t1={t1} x={540} y={400} r={250} punta={enPantalla(t, t0, t1, [0.33, 0.02, 0.16])}>
      <rect x={-10} y={70} width={70} height={60} fill="#ebe4d4" />
      <rect x={20} y={64} width={22} height={72} fill="#23201e" />
      <ellipse cx={82} cy={104} rx={46} ry={34} fill="#ebe4d4" stroke="#3a332c" strokeWidth={4} />
      {[0, 1, 2].map((k) => {
        const by = 86 + k * 17;
        const L = k === 1 ? 88 : 72;
        return (
          <g key={k} transform={`rotate(${ang + (k - 1) * 4} 118 ${by})`}>
            <path d={`M118 ${by - 7} C ${118 + L * 0.5} ${by - 14}, ${118 + L * 0.9} ${by - 2}, ${118 + L} ${by + 14} C ${118 + L * 0.8} ${by + 4}, ${118 + L * 0.45} ${by + 4}, 118 ${by + 7} Z`} fill="#3a3028" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
      {cota > 0.01 && (
        <g opacity={cota}>
          <line x1={118} y1={150} x2={206} y2={150} stroke="#d8402e" strokeWidth={5} />
          <line x1={118} y1={140} x2={118} y2={160} stroke="#d8402e" strokeWidth={5} />
          <line x1={196} y1={140} x2={196} y2={160} stroke="#d8402e" strokeWidth={5} />
          <text x={150} y={182} textAnchor="middle" fontSize={26} fontWeight={900} fontFamily="sans-serif" fill="#d8402e">10 cm</text>
        </g>
      )}
    </Lupa>
  );
};
/** Punto en pantalla de algo en 3D en el instante t (para centrar impactos y tachas). */
const EnPantalla: React.FC<{t: number; t0: number; p: (pl: Plano) => V3; hijo: (x: number, y: number) => React.ReactNode}> = ({t, t0, p, hijo}) => {
  if (t < t0 - 0.05 || t > t0 + 2.5) return null;
  const pl = plano(Math.max(t0, 0));
  const [x, y] = proyecta(pl.cam, p(pl));
  return <>{hijo(x, y)}</>;
};

const OsoHormigueroBase: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = deNoche(tr) ? 'linear-gradient(#1e2a58, #3a4a80 70%)' : enCampo(tr, t) ? 'linear-gradient(#b8d4e0, #f0dcc0 75%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  const fin = DURACION_OSO_HORMIGUERO;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 160, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.55 * ventana(t, ev.pero4 - 0.2, ev.asi2 - 0.1, 0.4)} color="rgba(40,60,170,0.95)" />
      <Papel />
      {/* hocico, cola y garras */}
      <Globo t={t} t0={ev.hocico - 0.05} t1={ev.cola1 - 0.3} x={540} y={360} texto="hocico de manguera" punta={enPantalla(t, ev.hocico - 0.05, ev.cola1, [1.17, 0.42, 0])} />
      <Globo t={t} t0={ev.cola1 - 0.05} t1={ev.garras1 - 0.3} x={540} y={360} texto="cola de escoba" punta={enPantalla(t, ev.cola1 - 0.05, ev.garras1, [-1.15, 0.4, 0.05])} />
      <Globo t={t} t0={ev.garras1 - 0.05} t1={ev.felicidades - 0.3} x={540} y={360} texto="garras de tijera" punta={enPantalla(t, ev.garras1 - 0.05, ev.felicidades, [0.42, 0.0, 0.16])} />
      <EnPantalla t={t} t0={ev.tijera} p={(pl) => aMundo(pl.oso!.p, 0, [0.45, 0.0, 0.15])} hijo={(x, y) => <Impacto t={t} t0={ev.tijera} x={x} y={y} r={90} />} />
      {/* no puede comer */}
      <EnPantalla t={t} t0={ev.comer1 - 0.2} p={() => mas(PLATO, [0, 0.1, 0])} hijo={(x, y) => <Tacha t={t} t0={ev.comer1 - 0.2} t1={ev.empuja - 0.3} x={x} y={y} r={110} />} />
      <EnPantalla t={t} t0={ev.empuja + 0.05} p={() => mas(PLATO, [0.1, 0.1, 0])} hijo={(x, y) => <Impacto t={t} t0={ev.empuja + 0.05} x={x} y={y} r={110} />} />
      {/* lengua */}
      <Globo t={t} t0={ev.diente - 0.4} t1={ev.atrapa - 0.1} x={540} y={400} texto="0 dientes" color="#d8402e" />
      <CotaLengua t={t} />
      <LineasVel t={t} t0={ev.mete - 0.1} t1={ev.minuto1 + 0.3} y={1520} alto={200} dir={-1} />
      <Contador t={t} t0={ev.ciento - 0.25} t1={ev.dia - 0.4} a={150} x={540} y={420} etiqueta="veces por minuto" />
      <Contador t={t} t0={ev.dia - 0.2} t1={ev.esa1 - 0.2} dur={1.3} a={30000} x={540} y={420} etiqueta="hormigas por día" miles />
      <Rotulo t={t} t0={ev.esa1 - 0.1} t1={ev.pero2 - 0.35} chico="su" grande="lengua" />
      {/* nudillos y garras */}
      <Globo t={t} t0={ev.nudillos - 0.3} t1={ev.es2 - 0.1} x={540} y={400} texto="camina sobre los nudillos" size={46} />
      <LupaGarra t={t} />
      <EnPantalla t={t} t0={ev.rompe - 0.05} p={() => mas(T1, [-0.3, 0.35, 0.2])} hijo={(x, y) => <Impacto t={t} t0={ev.rompe - 0.05} x={x} y={y} r={150} />} />
      <Globo t={t} t0={ev.piedra - 0.35} t1={ev.defiende - 0.6} x={540} y={400} texto="duros como piedra" />
      <EnPantalla t={t} t0={ev.jaguar - 0.2} p={() => mas(JAG_P, [-0.4, 0.5, 0])} hijo={(x, y) => <Impacto t={t} t0={ev.jaguar - 0.2} x={x} y={y} r={130} color="#fff4a0" />} />
      <LineasVel t={t} t0={ev.jaguar + 0.35} t1={ev.esas - 0.25} y={900} alto={320} dir={1} />
      <Rotulo t={t} t0={ev.esas - 0.05} t1={ev.pero3 - 0.35} chico="sus" grande="herramientas" />
      {/* sin hormigas en dos días */}
      <Contador t={t} t0={ev.pero3 + 0.1} t1={ev.es3 - 0.1} dur={1.5} de={500} a={0} x={540} y={420} etiqueta="hormigas en el patio" />
      <Globo t={t} t0={ev.dos - 0.2} t1={ev.es3 - 0.1} x={540} y={1560} texto="en 2 días" />
      {/* naturaleza */}
      <Globo t={t} t0={ev.destruye - 0.2} t1={ev.come - 0.3} x={540} y={400} texto="solo un agujerito" />
      <Reloj t={t} t0={ev.come - 0.15} t1={ev.siguiente - 0.4} dur={ev.siguiente - 0.6 - ev.come} x={540} y={410} r={100} texto="1 minuto" />
      <EnPantalla t={t} t0={ev.piquen - 0.05} p={() => aMundo(A1, A1_ANG, [0.8, 0.5, 0])} hijo={(x, y) => <Impacto t={t} t0={ev.piquen - 0.05} x={x} y={y} r={80} color="#ffb0a0" />} />
      <EnPantalla t={t} t0={ev.demasiado} p={() => aMundo(A1, A1_ANG, [0.6, 0.5, 0])} hijo={(x, y) => <Impacto t={t} t0={ev.demasiado} x={x} y={y} r={70} color="#ffb0a0" />} />
      <Globo t={t} t0={ev.recupera - 0.2} t1={ev.pero4 - 0.3} x={540} y={400} texto="se recupera" color="#2a8a4a" />
      {/* noche */}
      <Globo t={t} t0={ev.frios - 0.3} t1={ev.cola3 - 0.4} x={540} y={400} texto="33 °C" color="#1f6fd6" size={80} />
      <Rotulo t={t} t0={ev.esa3 - 0.1} t1={ev.asi2 - 0.35} chico="su" grande="cama" />
      {/* final */}
      <EnPantalla t={t} t0={ev.compres - 0.1} p={() => [-0.65 + 0.55 * Math.sin(0.3), 1.3, 0.6 + 0.55 * Math.cos(0.3)]} hijo={(x, y) => <Tacha t={t} t0={ev.compres - 0.1} t1={ev.tendrias - 0.35} x={x} y={y} r={130} />} />
      <Rotulo t={t} t0={ev.campo - 0.1} t1={fin} chico="un" grande="campo entero" color="#d8402e" />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.nombre - 0.05} t1={ev.pones - 0.4} chico="un" grande="oso hormiguero" top={300} />
      <Audio src={staticFile('oso_hormiguero/voz.wav')} />
      <Audio src={staticFile('oso_hormiguero/musica.wav')} />
      <Audio src={staticFile('oso_hormiguero/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
export const OsoHormigueroIlustrado: React.FC = () => <OsoHormigueroBase />;
