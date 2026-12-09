import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/nutria.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, cuerpoSecciones, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas, texPasto} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, Cuenco, cajaR, capsula, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_NUTRIA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  indonesia: T('indonesia'),
  animalito: T('animalito'),
  alargado: T('alargado'),
  bigotes: T('bigotes'),
  manitas: T('manitas'),
  agarran: T('agarran'),
  felicidades: T('felicidades'),
  nutria1: T('nutria', 1),
  pones: T('pones'),
  cuarto: T('cuarto'),
  cubeta1: T('cubeta', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  dias: T('días'),
  chillar: T('chillar'),
  es1: T('enana') - 0.6,
  familias: T('familias'),
  quince: T('15'),
  habla: T('habla'),
  diez: T('10'),
  sonidos: T('sonidos'),
  sola: T('sola'),
  grita: T('grita'),
  suyos: T('suyos'),
  familia: T('familia'),
  pero2: T('pero', 2),
  casa: T('casa'),
  huele: T('huele'),
  es2: T('marca') - 0.3,
  territorio: T('territorio'),
  caca: T('caca'),
  rincones: T('rincones'),
  firma: T('firma'),
  olor: T('olor'),
  va: T('va'),
  pero3: T('pero', 3),
  des: T('des'),
  comer: T('comer'),
  es3: T('pierde') - 0.25,
  calor: T('calor'),
  gasta: T('gasta'),
  muchisimo: T('muchísimo'),
  cangrejos: T('cangrejos'),
  caracoles: T('caracoles'),
  peces: T('peces'),
  abre: T('abre'),
  manos: T('manos'),
  comida: T('comida'),
  mucha: T('mucha'),
  pero4: T('pero', 4),
  alcanza: T('alcanza'),
  cubeta2: T('cubeta', 2),
  es4: T('mitad') - 0.8,
  pez: T('pez'),
  nada: T('nada'),
  bucea: T('bucea'),
  juega: T('juega'),
  piscina: T('piscina'),
  rio: T('río'),
  mundo: T('mundo'),
  ahora: T('ahora'),
  malabares: T('malabares'),
  piedritas: T('piedritas'),
  truco: T('truco'),
  jugando: T('jugando'),
};

// ---------- nutria enana (mira a +X, patas en y=0, largo ~0.65 m con cola) ----------
const CAFE = '#7a5638';
const CAFE2 = '#5e4028';
const CLARO = '#d9c2a0';
const geoCuerpoN = G('nutriaCuerpo', () => {
  const segX = 60;
  const segA = 32;
  const g = cuerpoSecciones(
    [
      [-0.3, 0.035, 0.04, 0.035],
      [-0.18, 0.07, 0.07, 0.065],
      [0.02, 0.068, 0.068, 0.062],
      [0.17, 0.05, 0.054, 0.046],
      [0.22, 0.035, 0.036, 0.034],
    ],
    {segX, segA},
  );
  const p = g.getAttribute('position');
  const cA = new THREE.Color(CAFE);
  const cB = new THREE.Color(CLARO);
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i <= segX; i++) {
    let minY = 0;
    for (let j = 0; j <= segA; j++) minY = Math.min(minY, p.getY(i * (segA + 1) + j));
    for (let j = 0; j <= segA; j++) {
      const k = i * (segA + 1) + j;
      const x = p.getX(k);
      const w = THREE.MathUtils.smoothstep(minY < 0 ? p.getY(k) / minY : 0, 0.3, 0.55) * THREE.MathUtils.smoothstep(x, 0.0, 0.18);
      const c = cA.clone().lerp(cB, w);
      col.set([c.r, c.g, c.b], k * 3);
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
});

export const Nutria: React.FC<{
  t: number;
  sentada?: number;
  chilla?: number;
  nada?: number;
  manos?: number;
  malabar?: number;
  mira?: number;
}> = ({t, sentada = 0, chilla = 0, nada = 0, manos = 0, malabar = 0, mira = 0}) => {
  const paso = nada > 0 ? 0 : 0;
  const ola = Math.sin(t * 6) * 0.25 * nada;
  const cabezaS = -sentada * 1.05;
  const brazo = Math.max(sentada, manos);
  return (
    <group position={[-0.18, 0.05, 0]} rotation={[0, ola * 0.3, sentada * 1.2]}>
      <group position={[0.18, -0.05, 0]}>
        {/* patas traseras */}
        {[-1, 1].map((s) => (
          <P key={`t${s}`} geo={capsula(0.022, 0.05, 8)} color={CAFE2} position={[-0.17, 0.035, s * 0.05]} rotation={[0, 0, -sentada * 1.1 + paso]} />
        ))}
        {/* cuerpo */}
        <group position={[0, 0.1, 0]}>
          <P geo={geoCuerpoN} color="#ffffff" vc umbral={50} />
        </group>
        {/* cola */}
        <group position={[-0.3, 0.1, 0]} rotation={[0, ola, -0.25 - sentada * 0.4]}>
          <P geo={capsula(0.03, 0.14, 10)} color={CAFE} position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
          <P geo={capsula(0.018, 0.12, 8)} color={CAFE} position={[-0.2, -0.01, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]} />
        </group>
        {/* brazos (patas delanteras con manitas) */}
        {[-1, 1].map((s) => {
          const jug = malabar > 0 ? Math.sin(t * 9 + (s > 0 ? 0 : Math.PI)) * 0.35 * malabar : 0;
          return (
            <group key={`b${s}`} position={[0.15, 0.09, s * 0.04]} rotation={[s * 0.15 * brazo, 0, -brazo * 1.25 + jug - (1 - brazo) * 0.05]}>
              <P geo={capsula(0.018, 0.06, 8)} color={CAFE2} position={[0, -0.045, 0]} />
              <P geo={esf(0.02, 10)} color={CAFE2} position={[0, -0.085, 0]} scale={[1.1, 0.8, 1.1]} />
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0.27, 0.15, 0]} rotation={[0, mira, cabezaS]}>
          <P geo={esf(0.062, 22)} color={CAFE} scale={[1.15, 0.9, 1]} />
          <P geo={esf(0.036, 16)} color={CLARO} position={[0.05, -0.018, 0]} scale={[1.1, 0.8, 1.2]} />
          <P geo={esf(0.013, 10)} color="#1c1614" position={[0.087, -0.005, 0]} scale={[0.8, 0.7, 1.2]} linea={0} silueta={0.6} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.011, 10)} color="#16171c" position={[0.045, 0.022, s * 0.034]} linea={0} silueta={0.6} />
              <P geo={esf(0.004, 6)} color="#ffffff" position={[0.052, 0.026, s * 0.036]} linea={0} silueta={0} sombra={false} />
              <P geo={esf(0.016, 10)} color={CAFE2} position={[-0.02, 0.042, s * 0.05]} scale={[0.7, 1, 0.7]} />
              {[-1, 0, 1].map((k) => (
                <P key={k} geo={capsula(0.0016, 0.05, 4)} color="#f6f2ea" position={[0.075, -0.015 + k * 0.006, s * 0.035]} rotation={[s * (1.2 + k * 0.12), 0, 0]} linea={0} silueta={0} sombra={false} />
              ))}
            </group>
          ))}
          {chilla > 0.05 && <P geo={esf(0.016, 10)} color="#6a2a2a" position={[0.07, -0.034, 0]} scale={[1, chilla, 1.2]} linea={0} silueta={0.6} />}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const Piedra: React.FC<{c?: string}> = ({c = '#8a8e96'}) => <P geo={esf(0.022, 10)} color={c} scale={[1.1, 0.85, 1]} />;
const Cangrejo: React.FC = () => (
  <group>
    <P geo={esf(0.035, 14)} color="#d8432e" scale={[1.2, 0.6, 1]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.016, 10)} color="#d8432e" position={[0.045, 0.01, s * 0.03]} scale={[1.3, 0.8, 0.8]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={`o${s}`} geo={esf(0.006, 6)} color="#16171c" position={[0.025, 0.025, s * 0.012]} linea={0} silueta={0} />
    ))}
  </group>
);
const Caracol: React.FC = () => (
  <group>
    <P geo={toro(0.018, 0.012)} color="#c89a5a" position={[0, 0.03, 0]} />
    <P geo={esf(0.012, 8)} color="#c89a5a" position={[0, 0.03, 0]} />
    <P geo={capsula(0.01, 0.05, 6)} color="#d8c0a0" position={[0.01, 0.008, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);
const Pez: React.FC = () => (
  <group>
    <P geo={esf(0.035, 14)} color="#8ab8d8" scale={[1.7, 0.75, 0.5]} />
    <P geo={G('colaPezN', () => new THREE.ConeGeometry(0.028, 0.045, 3))} color="#8ab8d8" position={[-0.065, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]} />
    <P geo={esf(0.007, 6)} color="#16171c" position={[0.04, 0.008, 0.013]} linea={0} silueta={0} />
  </group>
);
const Transportadora: React.FC = () => (
  <group>
    <P geo={cajaR(0.62, 0.04, 0.42, 0.02)} color="#e8e2d6" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.62, 0.4, 0.04, 0.02)} color="#e8e2d6" position={[0, 0.2, -0.19]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.04, 0.4, 0.42, 0.02)} color="#e8e2d6" position={[s * 0.29, 0.2, 0]} />
    ))}
    <P geo={cajaR(0.64, 0.06, 0.44, 0.03)} color="#f2a03a" position={[0, 0.4, 0]} />
    <P geo={toro(0.07, 0.014)} color="#f2a03a" position={[0, 0.45, 0]} scale={[1.4, 1, 1]} />
    {Array.from({length: 4}, (_, i) => (
      <P key={i} geo={cil(0.005, 0.005, 0.34, 6)} color="#c8ccd4" position={[-0.18 + i * 0.12, 0.21, 0.215]} linea={0} silueta={0.6} />
    ))}
    <P geo={cajaR(0.56, 0.02, 0.02, 0.006)} color="#c8ccd4" position={[0, 0.05, 0.215]} linea={0} silueta={0.6} />
  </group>
);
const Cubeta: React.FC<{agua?: number}> = ({agua = 1}) => (
  <group>
    <P geo={G('cubeta', () => new THREE.CylinderGeometry(0.24, 0.2, 0.3, 32, 1, true))} color="#4a8ad8" position={[0, 0.15, 0]} doble />
    <P geo={cil(0.2, 0.2, 0.02, 32)} color="#4a8ad8" position={[0, 0.01, 0]} />
    <P geo={toro(0.24, 0.012)} color="#3a72b8" position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} />
    {agua > 0 && (
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.225, 32]} />
        <meshBasicMaterial color="#8ad6f4" transparent opacity={0.75} />
      </mesh>
    )}
  </group>
);
const Caca: React.FC = () => (
  <group>
    {[0, 1, 2].map((i) => (
      <P key={i} geo={toro(0.05 - i * 0.014, 0.022 - i * 0.004)} color="#6a4a2a" position={[0, 0.02 + i * 0.03, 0]} rotation={[Math.PI / 2, 0, i]} />
    ))}
    <P geo={esf(0.012, 8)} color="#6a4a2a" position={[0, 0.1, 0]} />
  </group>
);
let _hedor: THREE.CanvasTexture | null = null;
const texHedor = () =>
  (_hedor ??= canvasTex(128, 256, (g) => {
    g.clearRect(0, 0, 128, 256);
    for (const x0 of [30, 64, 98]) {
      for (const [c, w] of [
        ['#16171c', 14],
        ['#8ac83a', 8],
      ] as [string, number][]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        for (let y = 230; y > 30; y -= 4) g.lineTo(x0 + Math.sin(y / 22) * 10, y);
        g.stroke();
      }
    }
  }));

// ---------- tío tropical ----------
const TioTropical: React.FC<{t: number; anda: number; brazos: number; saluda: number; tapa?: number; nariz?: number}> = ({t, anda, brazos, saluda, tapa = 0, nariz = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const CAM = '#2fa39a';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.11, 0.3)} color="#d8c08a" position={[0, -0.2, 0]} />
          <P geo={capsula(0.07, 0.36)} color={PIEL} position={[0, -0.6, 0]} />
          <P geo={cajaR(0.16, 0.05, 0.3, 0.02)} color="#8a5a3a" position={[0, -0.92, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={CAM} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {Array.from({length: 12}, (_, i) => (
          <P key={i} geo={esf(0.035, 8)} color={i % 2 ? '#ffd23a' : '#ff7a8a'} position={[Math.sin(i * 2.4) * 0.22, 1.1 + (i % 6) * 0.1, 0.25 + Math.cos(i * 1.7) * 0.02]} scale={[1, 1, 0.4]} linea={0} silueta={0.5} />
        ))}
        <P geo={toro(0.3, 0.04)} color="#8a6a3a" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {[-1, 1].map((s) => {
          let ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          let oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          ox = lerp(ox, -2.75, tapa);
          oz = lerp(oz, -0.75, tapa);
          if (s > 0) {
            ox = lerp(ox, -2.4, nariz);
            oz = lerp(oz, 0.45, nariz);
          }
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.18)} color={CAM} position={[0, -0.12, 0]} />
              <P geo={capsula(0.065, 0.34)} color={PIEL} position={[0, -0.46, 0]} />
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
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 - nariz * 0.6, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} scale={[1, 1 - nariz * 0.6, 1]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15, 0.27]} rotation={[0, 0, Math.PI / 2 + s * (0.15 + nariz * 0.4)]} linea={0} silueta={0} />
            </group>
          ))}
          {/* sombrero de paja */}
          <P geo={cil(0.55, 0.57, 0.03, 48)} color="#e8cf8a" position={[0, 0.17, 0]} rotation={[0.05, 0, 0]} />
          <P geo={cil(0.24, 0.28, 0.2, 32)} color="#e8cf8a" position={[0, 0.27, 0]} />
          <P geo={toro(0.27, 0.03)} color="#c0392b" position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
        </group>
      </group>
    </group>
  );
};

// ---------- río de Indonesia ----------
const RX = 40;
const RIO_Z0 = -0.25; // orilla de adelante
const RIO_Z1 = -2.6; // orilla de atrás
const Hoja: React.FC<{l: number; c: string}> = ({l, c}) => <P geo={esf(0.5, 14)} color={c} position={[l * 0.5, 0, 0]} scale={[l, 0.06, l * 0.28]} />;
const Planta: React.FC<{i: number; h?: number}> = ({i, h = 0.9}) => (
  <group>
    {Array.from({length: 7}, (_, k) => (
      <group key={k} position={[0, 0.05, 0]} rotation={[0, (k / 7) * Math.PI * 2 + i, 0.5 + rnd(i + k) * 0.5]}>
        <Hoja l={h} c={k % 2 ? '#3f9a4a' : '#56b05a'} />
      </group>
    ))}
  </group>
);
const Palmera: React.FC<{h: number; i: number}> = ({h, i}) => (
  <group rotation={[0, 0, (rnd(i) - 0.5) * 0.2]}>
    <P geo={cil(0.08, 0.12, h, 12)} color="#9a7a5a" position={[0, h / 2, 0]} />
    {Array.from({length: 7}, (_, k) => (
      <group key={k} position={[0, h, 0]} rotation={[0, (k / 7) * Math.PI * 2, -0.35]}>
        <Hoja l={1.3} c={k % 2 ? '#3f9a4a' : '#2f8a42'} />
      </group>
    ))}
  </group>
);
export const ROCA: [number, number, number] = [RX + 0.4, 0, RIO_Z0 + 0.2];
const Rio: React.FC<{t: number}> = ({t}) => (
  <group>
    {/* orillas */}
    <Plano w={40} h={10} tex={texPasto()} color="#8ac878" position={[RX, 0, RIO_Z0 + 5]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={40} h={20} tex={texPasto()} color="#7ab868" position={[RX, 0, RIO_Z1 - 10]} rotation={[-Math.PI / 2, 0, 0]} />
    {/* lecho y agua */}
    <mesh position={[RX, -0.3, (RIO_Z0 + RIO_Z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, RIO_Z0 - RIO_Z1]} />
      <meshToonMaterial color="#3a6a6a" />
    </mesh>
    <mesh position={[RX, -0.02, (RIO_Z0 + RIO_Z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, RIO_Z0 - RIO_Z1]} />
      <meshBasicMaterial color="#5ab4d0" transparent opacity={0.82} depthWrite={false} />
    </mesh>
    {/* brillos del agua */}
    {Array.from({length: 18}, (_, i) => (
      <mesh key={i} position={[RX - 6 + ((rnd(i) * 12 + t * 0.3) % 12), -0.015, RIO_Z1 + 0.2 + rnd(i + 3) * (RIO_Z0 - RIO_Z1 - 0.4)]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3 + rnd(i + 5) * 0.3, 0.03]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} />
      </mesh>
    ))}
    {/* bordes de tierra */}
    <P geo={cajaR(40, 0.12, 0.25, 0.05)} color="#8a6a4a" position={[RX, -0.04, RIO_Z0 + 0.05]} />
    <P geo={cajaR(40, 0.12, 0.25, 0.05)} color="#8a6a4a" position={[RX, -0.04, RIO_Z1 - 0.05]} />
    {/* rocas */}
    <P geo={esf(0.35, 18)} color="#8a8e96" position={ROCA} scale={[1.4, 0.45, 1]} />
    {[
      [-1.2, -1.2, 0.25],
      [1.6, -1.9, 0.3],
      [-2.4, -0.5, 0.2],
      [2.6, -0.6, 0.28],
    ].map(([x, z, s], i) => (
      <P key={i} geo={esf(s, 14)} color="#7e848c" position={[RX + x, -0.05, z]} scale={[1.4, 0.5, 1]} />
    ))}
    {/* vegetación */}
    {[
      [-3, -3.3, 0.9],
      [-1.2, -3.6, 1.1],
      [0.8, -3.2, 0.8],
      [2.6, -3.5, 1.0],
      [-4.2, 1.2, 0.8],
      [3.8, 1.4, 0.9],
    ].map(([x, z, h], i) => (
      <group key={i} position={[RX + x, 0, z]}>
        <Planta i={i} h={h} />
      </group>
    ))}
    {[
      [-2.2, -5, 3.2],
      [1.5, -5.5, 3.6],
      [4, -4.5, 3.0],
      [-5, -4.2, 3.4],
    ].map(([x, z, h], i) => (
      <group key={i} position={[RX + x, 0, z]}>
        <Palmera h={h} i={i} />
      </group>
    ))}
  </group>
);
const Ondas: React.FC<{t: number; p: [number, number, number]; o?: number}> = ({t, p, o = 1}) => (
  <group>
    {[0, 1, 2].map((i) => {
      const ph = (t * 0.8 + i / 3) % 1;
      return (
        <mesh key={i} position={[p[0], -0.01, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + ph * 0.6}>
          <ringGeometry args={[0.9, 1, 40]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={(1 - ph) * 0.7 * o} depthWrite={false} />
        </mesh>
      );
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
const ESC = 1.5; // nutria un poco más grande que real, por legibilidad
const haciaCam = (az: number) => -Math.PI / 2 + az; // rotación para que mire a una cámara en az

type Tramo = 'tio' | 'cuarto' | 'chilla' | 'familia' | 'huele' | 'caca' | 'come' | 'calor' | 'cubeta' | 'rio' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cuarto';
  if (t < ev.es1) return 'chilla';
  if (t < ev.pero2 - 0.15) return 'familia';
  if (t < ev.es2) return 'huele';
  if (t < ev.pero3 - 0.15) return 'caca';
  if (t < ev.es3) return 'come';
  if (t < ev.pero4 - 0.15) return 'calor';
  if (t < ev.es4) return 'cubeta';
  if (t < ev.ahora - 0.2) return 'rio';
  return 'final';
};
const enRio = (tr: Tramo) => tr === 'familia' || tr === 'calor' || tr === 'rio' || tr === 'final';

// posiciones en la sala
const CUB: V3 = [0.6, 0, -0.2];
const RINCONES: V3[] = [
  [-3.05, 0, -1.7],
  [2.95, 0, -1.7],
  [-3.05, 0, 0.9],
];
const PLATO: V3 = [1.3, 0, 0.1];

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[-0.4, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />;

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const agarra = ventana(t, ev.manitas - 0.2, ev.felicidades, 0.2);
    cosas = (
      <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
        <TioTropical t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[0, 0.94 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
          <group position={[0.02, 0.04, 0.04 + agarra * 0.08]} rotation={[0, -Math.PI / 2 + 0.25, 0]} scale={ESC * 0.62}>
            <Nutria t={t} sentada={agarra * 0.6} manos={agarra} mira={Math.sin(t * 1.3) * 0.3} />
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
        orbP(ev.animalito - 0.5, caja, 2.6, 0.2, 0.08, 34),
        orbP(ev.bigotes - 0.4, mas(caja, [0, 0.0, 0.1]), 1.9, 0.12, 0.04, 30),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      ],
      0.8,
    );
  } else if (tr === 'cuarto' || tr === 'chilla' || tr === 'huele' || tr === 'caca' || tr === 'come' || tr === 'cubeta') {
    let nutria: React.ReactNode = null;
    let extra: React.ReactNode = null;
    let tio: React.ReactNode = null;
    const cacas = tr === 'caca' || tr === 'come' || tr === 'cubeta' ? r(t, ev.rincones - 0.6, 0.6) : tr === 'huele' ? 0.6 : 0;
    const hedor = tr === 'huele' || tr === 'caca' ? r(t, ev.huele - 0.3, 0.5) : 0;
    if (tr === 'cuarto') {
      const entra = r(t, ev.cubeta1 + 0.1, 0.6);
      nutria = (
        <group position={[lerp(CUB[0] - 0.7, CUB[0], entra), lerp(0, 0.18, entra) + Math.sin(entra * Math.PI) * 0.25, CUB[2]]} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
          <Nutria t={t} sentada={entra > 0.9 ? 0.6 : 0} manos={entra > 0.9 ? 0.4 : 0} />
        </group>
      );
      cam = poseCamara(t, [orbP(ev.pones - 0.3, [0.2, 0.5, -0.3], 4.2, 0.2, 0.3, 40), orbP(ev.cubeta1 - 0.3, mas(CUB, [0, 0.35, 0]), 2.2, 0.25, 0.25, 36)], 0.8);
    } else if (tr === 'chilla') {
      const ch = t > ev.dias ? 0.55 + 0.45 * Math.abs(Math.sin(t * 11)) : 0;
      nutria = (
        <group position={mas(CUB, [0, 0.18, 0])} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
          <Nutria t={t} sentada={1} chilla={ch} manos={0.8} />
        </group>
      );
      extra = ch > 0 && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={mas(CUB, [0.15 + i * 0.12, 0.75, 0.1])} escala={[0.12, 0.24]} o={1} rot={-1 + i * 0.3} />);
      tio = (
        <group position={[-1.1, 0, 0.3]} rotation={[0, 0.6, 0]}>
          <TioTropical t={t} anda={0} brazos={0} saluda={0} tapa={r(t, ev.dias + 0.2, 0.3)} />
        </group>
      );
      cam = orb([-0.25, 1.0, 0.1], 6.0, 0.22, 0.14, 40);
    } else if (tr === 'huele' || tr === 'caca') {
      tio = (
        <group position={[-1.0, 0, 0.4]} rotation={[0, 0.5, 0]}>
          <TioTropical t={t} anda={0} brazos={0} saluda={0} nariz={r(t, ev.huele - 0.2, 0.3)} />
        </group>
      );
      const marca = tr === 'caca' ? ventana(t, ev.territorio - 0.3, ev.rincones + 0.8, 0.3) : 0;
      nutria = (
        <group position={lerp(1, 0, marca) > 0.5 ? mas(CUB, [0, 0.18, 0]) : [RINCONES[2][0] + 0.45, 0, RINCONES[2][2] + 0.1]} rotation={[0, marca > 0.5 ? Math.PI - 0.3 : haciaCam(0.3), 0]} scale={ESC}>
          <Nutria t={t} sentada={marca > 0.5 ? 0 : 0.7} />
        </group>
      );
      cam =
        tr === 'huele'
          ? orb([-0.3, 1.0, 0.0], 6.2, 0.2, 0.14, 40)
          : poseCamara(
              t,
              [
                orbP(ev.es2, [-2.75, 0.2, 0.95], 2.2, 0.75, 0.3, 36),
                orbP(ev.rincones - 0.2, [-0.1, 0.6, -0.7], 5.8, 0.15, 0.32, 42),
                orbP(ev.firma - 0.6, [-3.0, 0.12, 0.9], 1.5, 0.8, 0.35, 34),
                orbP(ev.olor - 0.5, [-0.3, 1.0, 0.0], 6.2, 0.2, 0.14, 40),
              ],
              0.7,
            );
    } else if (tr === 'come') {
      const vacia = r(t, ev.des - 0.3, 1.2);
      const pide = r(t, ev.comer - 0.6, 0.4);
      nutria = (
        <group position={mas(PLATO, [-0.35, 0, 0])} rotation={[0, pide > 0.5 ? haciaCam(0.3) : 0, 0]} scale={ESC}>
          <Nutria t={t} sentada={pide} manos={pide} chilla={pide > 0.5 ? 0.4 : 0} />
        </group>
      );
      extra = (
        <group position={PLATO}>
          <Cuenco comida="#8ab8d8" n={Math.round(lerp(16, 0, vacia))} />
        </group>
      );
      cam = orb(mas(PLATO, [-0.2, 0.25, 0]), 2.1, 0.3, 0.25, 36);
    } else {
      // cubeta: no le alcanza
      const sal = Math.abs(Math.sin(t * 5));
      nutria = (
        <group position={mas(CUB, [0, 0.2 + sal * 0.04, 0])} rotation={[0, haciaCam(0.3) + Math.sin(t * 4) * 0.5, 0]} scale={ESC}>
          <Nutria t={t} sentada={0.5} manos={0.6} />
        </group>
      );
      extra = Array.from({length: 8}, (_, i) => {
        const ph = (t * 1.4 + i / 8) % 1;
        const a = (i / 8) * Math.PI * 2;
        return <P key={i} geo={esf(0.02, 8)} color="#9fdcf6" position={mas(CUB, [Math.cos(a) * (0.2 + ph * 0.3), 0.3 + Math.sin(ph * Math.PI) * 0.25, Math.sin(a) * (0.2 + ph * 0.3)])} linea={0} silueta={0.6} sombra={false} />;
      });
      cam = orb(mas(CUB, [0, 0.35, 0]), 2.0, 0.25, 0.25, 36);
    }
    cosas = (
      <>
        <group position={CUB}>
          <Cubeta />
        </group>
        {cacas > 0 &&
          RINCONES.map((p, i) => (
            <group key={i} position={p} scale={cacas * 1.6}>
              <Caca />
            </group>
          ))}
        {hedor > 0 &&
          [...RINCONES, [-0.6, 0, 0] as V3].map((p, i) => (
            <Sprite key={`h${i}`} tex={texHedor()} pos={[p[0], 0.45 + ((t * 0.3 + i * 0.2) % 0.3), p[2]]} escala={[0.35, 0.7]} o={hedor} />
          ))}
        {nutria}
        {extra}
        {tio}
      </>
    );
  } else {
    // río
    luz = <LucesSuaves area={6} centro={[RX, 0.4, -1]} dir={[0.4, 1, 0.5]} sol={1.3} cielo={2.2} tono="#fff4e0" />;
    if (tr === 'familia') {
      const sola = t > ev.sola - 0.4;
      const fam = Array.from({length: 9}, (_, i) => {
        const p: V3 = [ROCA[0] - 0.8 + (i % 5) * 0.4 + (i > 4 ? 0.2 : 0), 0.12 - (i > 4 ? 0.1 : 0), ROCA[2] - (i > 4 ? 0.35 : 0) + rnd(i) * 0.1];
        const habla = t > ev.habla - 0.2 ? Math.max(0, Math.sin(t * 6 + i * 1.7)) : 0;
        return (
          <group key={i} position={p} rotation={[0, haciaCam(0.25) + (rnd(i + 2) - 0.5) * 0.8, 0]} scale={ESC * (0.8 + rnd(i + 4) * 0.25)}>
            <Nutria t={t + i} sentada={i % 3 === 0 ? 0.8 : 0} chilla={habla * 0.6} />
          </group>
        );
      });
      const solaP: V3 = [RX + 2.3, 0.02, RIO_Z0 + 0.6];
      cosas = (
        <>
          {fam}
          {t > ev.habla - 0.2 && !sola && [0, 1, 2, 3].map((i) => <Sprite key={i} tex={texEstrella()} pos={[ROCA[0] - 0.6 + i * 0.4, 0.75 + Math.sin(t * 3 + i) * 0.05, ROCA[2]]} escala={[0.12, 0.12]} o={Math.max(0, Math.sin(t * 5 + i * 2))} rot={t + i} />)}
          {sola && (
            <>
              <group position={solaP} rotation={[0, haciaCam(0.2) - 0.8, 0]} scale={ESC}>
                <Nutria t={t} sentada={1} chilla={0.5 + 0.5 * Math.abs(Math.sin(t * 9))} />
              </group>
              {[0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={mas(solaP, [-0.2 - i * 0.12, 0.7, 0.05])} escala={[0.12, 0.24]} o={1} rot={1 - i * 0.3} />)}
            </>
          )}
        </>
      );
      cam = poseCamara(
        t,
        [orbP(ev.es1, [ROCA[0], 0.35, ROCA[2] - 0.1], 3.8, 0.2, 0.2, 40), orbP(ev.habla - 0.4, [ROCA[0], 0.35, ROCA[2] - 0.1], 3.0, 0.3, 0.15, 38), orbP(ev.sola - 0.5, [RX + 2.3, 0.35, RIO_Z0 + 0.6], 2.6, 0.2, 0.12, 36), orbP(ev.familia - 0.6, [RX + 1.0, 0.35, RIO_Z0], 5.6, 0.2, 0.2, 42)],
        0.8,
      );
      if (sola) {
        cosas = (
          <>
            {cosas}
            {fam.length > 0 && null}
          </>
        );
      }
    } else if (tr === 'calor') {
      // nada (pierde calor), luego come cangrejos, caracoles y peces en la roca
      const enRoca = t > ev.cangrejos - 0.6;
      const a = (t - ev.es3) * 0.7;
      const pn: V3 = [RX - 0.5 + Math.cos(a) * 1.2, -0.03, -1.4 + Math.sin(a) * 0.6];
      const item = t > ev.peces - 0.3 ? 2 : t > ev.caracoles - 0.3 ? 1 : 0;
      const abre = ventana(t, ev.abre - 0.3, ev.manos + 0.5, 0.2);
      cosas = enRoca ? (
        <>
          <group position={[ROCA[0], 0.14, ROCA[2]]} rotation={[0, haciaCam(0.25), 0]} scale={ESC}>
            <Nutria t={t} sentada={1} manos={1} malabar={abre * 0.4} />
          </group>
          <group position={[ROCA[0] + 0.05, 0.42 + abre * Math.sin(t * 12) * 0.01, ROCA[2] + 0.12]} rotation={[0, abre * 0.5, 0]} scale={1.6}>
            {item === 0 ? <Cangrejo /> : item === 1 ? <Caracol /> : <Pez />}
          </group>
          {[
            [-0.35, 0.18],
            [0.4, 0.12],
          ].map(([x, z], i) => (
            <group key={i} position={[ROCA[0] + x, 0.16, ROCA[2] + z]} scale={1.4}>
              {i === 0 ? <Cangrejo /> : <Caracol />}
            </group>
          ))}
        </>
      ) : (
        <>
          <group position={pn} rotation={[0, -Math.PI / 2 - a, 0]} scale={ESC}>
            <Nutria t={t} nada={1} />
          </group>
          <Ondas t={t} p={pn} />
          {t > ev.calor - 0.3 &&
            [0, 1, 2].map((i) => {
              const ph = (t * 0.8 + i / 3) % 1;
              return (
                <sprite key={i} position={[pn[0] + (i - 1) * 0.15, 0.15 + ph * 0.5, pn[2]]} scale={[0.18, 0.18, 1]}>
                  <spriteMaterial map={texEstrella()} color="#ff9a3a" transparent opacity={(1 - ph) * 0.9} depthWrite={false} />
                </sprite>
              );
            })}
        </>
      );
      cam = enRoca ? orb([ROCA[0], 0.38, ROCA[2]], 2.0, 0.25, 0.15, 36) : orb([lerp(RX - 0.5, pn[0], 0.7), 0.2, lerp(-1.4, pn[2], 0.7)], 3.4, 0.25, 0.32, 38);
    } else if (tr === 'rio') {
      const a = (t - ev.es4) * 0.8;
      const bucea = ventana(t, ev.bucea - 0.2, ev.juega - 0.1, 0.15);
      const pn: V3 = [RX - 0.3 + Math.cos(a) * 1.4, -0.03 - bucea * 0.3, -1.4 + Math.sin(a) * 0.65];
      cosas = (
        <>
          <group position={pn} rotation={[0, -Math.PI / 2 - a, bucea * -0.6]} scale={ESC}>
            <Nutria t={t} nada={1} />
          </group>
          <Ondas t={t} p={pn} />
          {[1, 2].map((k) => (
            <group key={k} position={[RX - 0.3 + Math.cos(a + k * 2) * 1.0, -0.03, -1.5 + Math.sin(a + k * 2) * 0.5]} rotation={[0, -Math.PI / 2 - a - k * 2, 0]} scale={ESC * 0.85}>
              <Nutria t={t + k} nada={1} />
            </group>
          ))}
        </>
      );
      cam = poseCamara(t, [orbP(ev.es4, [RX - 0.3, 0.1, -1.4], 4.4, 0.25, 0.35, 40), orbP(ev.piscina - 0.5, [RX, 0.3, -1.5], 7.5, 0.2, 0.3, 42)], 1.0);
    } else {
      // malabares con piedritas en la roca
      const mal = r(t, ev.malabares - 0.4, 0.4);
      cosas = (
        <>
          <group position={[ROCA[0], 0.14, ROCA[2]]} rotation={[0, haciaCam(0.25), 0]} scale={ESC}>
            <Nutria t={t} sentada={1} manos={1} malabar={mal} />
          </group>
          {mal > 0 &&
            [0, 1, 2].map((i) => {
              const ph = (t * 1.4 + i / 3) % 1;
              const x = Math.cos(ph * Math.PI * 2) * 0.12;
              const y = 0.55 + Math.abs(Math.sin(ph * Math.PI * 2)) * 0.25;
              return (
                <group key={i} position={[ROCA[0] + Math.sin(0.25) * 0.15 + x * Math.cos(0.25), 0.14 + y, ROCA[2] + Math.cos(0.25) * 0.15 - x * Math.sin(0.25)]} scale={1.6}>
                  <Piedra c={['#8a8e96', '#b8a890', '#7a8a9a'][i]} />
                </group>
              );
            })}
        </>
      );
      cam = poseCamara(t, [orbP(ev.ahora - 0.2, [ROCA[0], 0.45, ROCA[2]], 3.2, 0.2, 0.18, 38), orbP(ev.malabares - 0.4, [ROCA[0], 0.55, ROCA[2]], 2.2, 0.25, 0.12, 34), orbP(ev.truco - 0.4, [ROCA[0], 0.5, ROCA[2]], 2.8, 0.2, 0.14, 36)], 0.7);
    }
  }

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enRio(tr) ? <Rio t={t} /> : <Sala t={t} noche={0} sinCama sinComida />}
      {cosas}
    </ConAcabado>
  );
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
  nutria: (
    <g>
      <ellipse cx={46} cy={62} rx={30} ry={16} fill="#7a5638" stroke="#16171c" strokeWidth={4} />
      <circle cx={74} cy={46} r={14} fill="#7a5638" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={82} cy={52} rx={8} ry={6} fill="#d9c2a0" />
      <circle cx={76} cy={42} r={2.5} fill="#16171c" />
      <path d="M86 50 L96 46 M86 54 L96 56" stroke="#16171c" strokeWidth={2} />
      <path d="M18 64 C6 66 6 78 16 80" fill="none" stroke="#7a5638" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  cubeta: (
    <g>
      <path d="M24 34 L76 34 L70 84 L30 84Z" fill="#4a8ad8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={34} rx={26} ry={7} fill="#8ad6f4" stroke="#16171c" strokeWidth={4} />
      <path d="M24 34 C24 8 76 8 76 34" fill="none" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  caca: (
    <g>
      <path d="M22 80 C14 80 14 66 26 64 C18 58 26 48 36 50 C32 40 44 32 52 36 C52 26 66 26 64 40 C76 40 78 52 70 56 C84 58 84 80 74 80Z" fill="#6a4a2a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  firma: (
    <g>
      <path d="M12 70 C22 40 30 40 32 60 C34 76 44 40 52 44 C60 48 56 66 66 60 C74 56 80 50 90 52" fill="none" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
      <path d="M12 82 L90 82" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  cangrejo: (
    <g>
      <ellipse cx={50} cy={58} rx={26} ry={16} fill="#d8432e" stroke="#16171c" strokeWidth={4} />
      <circle cx={22} cy={36} r={10} fill="#d8432e" stroke="#16171c" strokeWidth={4} />
      <circle cx={78} cy={36} r={10} fill="#d8432e" stroke="#16171c" strokeWidth={4} />
      <circle cx={42} cy={48} r={3} fill="#16171c" />
      <circle cx={58} cy={48} r={3} fill="#16171c" />
    </g>
  ),
  rio: (
    <g>
      <rect x={8} y={14} width={84} height={72} rx={10} fill="#8ac878" stroke="#16171c" strokeWidth={4} />
      <path d="M20 86 C30 60 60 60 56 40 C52 24 70 18 80 14 L92 14 L92 30 C80 34 70 40 72 52 C74 70 46 72 40 86Z" fill="#5ab4d0" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  caracol: (
    <g>
      <circle cx={46} cy={50} r={24} fill="#c89a5a" stroke="#16171c" strokeWidth={4} />
      <path d="M46 50 m-12 0 a12 12 0 1 1 12 12 a6 6 0 1 1 -6 -6" fill="none" stroke="#16171c" strokeWidth={3} />
      <path d="M14 78 L84 78 C90 78 90 70 82 68 L70 66" fill="#d8c0a0" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  malabar: (
    <g>
      <path d="M22 70 C26 30 74 30 78 70" fill="none" stroke="#16171c" strokeWidth={3} strokeDasharray="6 6" />
      <circle cx={30} cy={44} r={9} fill="#8a8e96" stroke="#16171c" strokeWidth={3} />
      <circle cx={50} cy={28} r={9} fill="#b8a890" stroke="#16171c" strokeWidth={3} />
      <circle cx={70} cy={44} r={9} fill="#7a8a9a" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.indonesia - 0.05, 'mapa', 'Indonesia'],
  [ev.bigotes - 0.05, 'nutria', 'bigotes'],
  [ev.nutria1 - 0.05, 'nutria', 'nutria', 'ok', ev.nutria1 + 0.3],
  [ev.cubeta1 - 0.05, 'cubeta', 'una cubeta', 'ok', ev.listo],
  [ev.chillar - 0.05, 'grito', 'no para de chillar'],
  [ev.quince - 0.05, 'familia', 'familias de 15'],
  [ev.sola - 0.05, 'triste', 'sola grita'],
  [ev.huele - 0.05, 'olor', 'huele mal'],
  [ev.rincones - 0.05, 'caca', 'mismos rincones'],
  [ev.comer - 0.05, 'plato', 'siempre quiere comer'],
  [ev.cangrejos - 0.05, 'cangrejo', 'cangrejos'],
  [ev.peces - 0.05, 'pez', 'peces'],
  [ev.alcanza - 0.05, 'cubeta', 'no le alcanza', 'no', ev.cubeta2 + 0.2],
  [ev.piscina - 0.05, 'pileta', 'una piscina', 'ok', ev.mundo],
  [ev.malabares - 0.05, 'malabar', 'malabares'],
];
const DER: Ic[] = [
  [ev.animalito - 0.05, 'nutria', 'animalito café'],
  [ev.manitas - 0.05, 'mano', 'manitas que agarran'],
  [ev.felicidades + 0.3, '', ''],
  [ev.cuarto - 0.05, 'casa', 'un cuarto', 'ok', ev.listo],
  [ev.habla - 0.05, 'grito', 'se habla todo el tiempo'],
  [ev.diez - 0.05, 'oido', '10 sonidos'],
  [ev.familia - 0.15, 'familia', 'su familia', 'ok', ev.familia + 0.1],
  [ev.caca - 0.05, 'caca', 'marca con caca'],
  [ev.firma - 0.05, 'firma', 'su firma'],
  [ev.calor - 0.05, 'termometro', 'pierde calor'],
  [ev.caracoles - 0.05, 'caracol', 'caracoles'],
  [ev.manos - 0.05, 'mano', 'abre con las manos'],
  [ev.pez - 0.05, 'pez', 'mitad pez'],
  [ev.rio - 0.05, 'rio', 'un río de verdad', 'ok', ev.mundo],
  [ev.jugando - 0.1, 'feliz', 'está jugando', 'ok', ev.jugando + 0.2],
];

const ROJAS = new Set([
  'indonesia', 'café', 'alargado', 'bigotes', 'manitas', 'agarran', 'felicidades', 'nutria', 'cuarto', 'cubeta', 'agua', 'listo', 'chillar', 'enana', 'familias', '15', 'habla', '10', 'sonidos', 'sola', 'grita',
  'familia', 'casa', 'huele', 'mal', 'territorio', 'caca', 'rincones', 'firma', 'olor', 'comer', 'calor', 'gasta', 'muchísimo', 'cangrejos', 'caracoles', 'peces', 'manos', 'comida', 'mucha', 'alcanza',
  'pez', 'nada', 'bucea', 'juega', 'piscina', 'río', 'mundo', 'malabares', 'piedritas', 'truco', 'jugando',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const NutriaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = enRio(tr) ? 'linear-gradient(#7ec8f0, #d8f0e0 70%)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="HASTA 15" color="#ffffff" o={ventana(t, ev.quince - 0.1, ev.habla - 0.2, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="+10 SONIDOS" color="#ffd23a" o={ventana(t, ev.diez - 0.1, ev.sola - 0.3, 0.2)} y={430} size={120} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <NombreFlecha t={t} t0={ev.nutria1 - 0.05} texto="NUTRIA" x={540} y={1150} desde={[700, 1080]} punta={[600, 930]} hasta={ev.pones - 0.5} />
      <Sello t={t} t0={ev.jugando + 0.3} texto="NO ES UN TRUCO" sub="está jugando" color="#2f8a6a" top={1120} />
      <Audio src={staticFile('nutria/voz.wav')} />
      <Audio src={staticFile('nutria/musica.wav')} />
    </AbsoluteFill>
  );
};
