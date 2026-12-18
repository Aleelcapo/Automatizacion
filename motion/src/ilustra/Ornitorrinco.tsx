// Video 60: "Felicidades, tienes un ornitorrinco" — formato nuevo (pantalla limpia + efectos por frase).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/ornitorrinco.json';
import {Camara, G, P, Pose, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Mesa, Sprite} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {Cota, Impacto, Polvo, Tinte, texBola} from './efectos';

export const DURACION_ORNITORRINCO = (datos as any).duration as number;
const T = tiemposPalabras(datos);
const B = (i: number): number => (datos as any).beats[i - 1].words[0].t;

const ev = {
  tasmania: T('tasmania'),
  pico1: T('pico', 1),
  cola1: T('cola', 1),
  patas1: T('patas', 1),
  felicidades: T('felicidades'),
  orni1: T('ornitorrinco', 1),
  pones: T('pones'),
  pecera1: T('pecera', 1),
  comida1: T('comida', 1),
  listo: T('listo'),
  b3: B(3),
  come1: T('come', 1),
  fondo: T('fondo'),
  b4: B(4),
  caza: T('caza'),
  ojos2: T('ojos', 2),
  oidos: T('oídos'),
  nariz: T('nariz'),
  pico2: T('pico', 2),
  chispitas: T('chispitas'),
  bichos: T('bichos'),
  barro: T('barro'),
  ese1: T('ese', 1),
  b5: B(5),
  pide: T('pide'),
  acaba: T('acaba'),
  bolsa: T('bolsa'),
  semana: T('semana'),
  b6: B(6),
  quinto: T('quinto'),
  estomago: T('estómago'),
  pasa: T('pasa'),
  intestino: T('intestino'),
  sobra: T('sobra'),
  grasa: T('grasa'),
  esa1: T('esa', 1),
  b7: B(7),
  agarras: T('agarras'),
  pincha: T('pincha'),
  duele1: T('duele', 1),
  b8: B(8),
  macho: T('macho'),
  espolon: T('espolón'),
  veneno: T('veneno'),
  mata: T('mata'),
  semanas: T('semanas'),
  venenosos: T('venenosos'),
  b9: B(9),
  primavera: T('primavera'),
  huevitos: T('huevitos'),
  b10: B(10),
  mamifero: T('mamífero'),
  huevos: T('huevos'),
  apagas: T('apagas'),
  ultravioleta: T('ultravioleta'),
  brilla: T('brilla'),
  b11: B(11),
  fallado: T('fallado'),
  fabrica: T('fábrica'),
};

// ---------- ornitorrinco (mira a +X, largo ~0.45 m con cola) ----------
const PIEL = '#7a5434';
const PANZA = '#b08a64';
const PICO = '#4c4a4e';
export const Ornitorrinco: React.FC<{
  t: number;
  nada?: number; // ondula el cuerpo y las patas remando
  ojos?: number; // 1 = cerrados
  grasa?: number; // cola gorda
  uv?: number; // brillo verde azulado
  espolon?: number; // muestra el espolón grande
  hoz?: number; // cabeceo del pico buscando
}> = ({t, nada = 0, ojos = 0, grasa = 0, uv = 0, espolon = 0, hoz = 0}) => {
  const ond = Math.sin(t * 6) * 0.12 * nada;
  const rem = (f: number) => Math.sin(t * 10 + f) * 0.7 * nada;
  const piel = uv > 0.5 ? '#5ff2d0' : PIEL;
  const panza = uv > 0.5 ? '#9ff8e4' : PANZA;
  const busca = hoz * Math.sin(t * 7) * 0.18;
  return (
    <group rotation={[0, 0, 0]}>
      {/* cuerpo achatado */}
      <group rotation={[0, ond * 0.4, 0]}>
        <P geo={esf(0.12, 26)} color={piel} position={[0, 0.07, 0]} scale={[1.35, 0.55, 0.85]} />
        <P geo={esf(0.1, 20)} color={panza} position={[0.01, 0.045, 0]} scale={[1.3, 0.4, 0.75]} silueta={0} />
        {/* cola de castor */}
        <group position={[-0.15, 0.06, 0]} rotation={[0, -ond, 0]}>
          <P geo={esf(0.1, 20)} color={uv > 0.5 ? '#4fe2c0' : '#6a4628'} position={[-0.07, 0, 0]} scale={[1.05, 0.22 + grasa * 0.32, 0.72 + grasa * 0.25]} />
        </group>
        {/* patas delanteras palmeadas */}
        {[-1, 1].map((s) => (
          <group key={`d${s}`} position={[0.08, 0.04, s * 0.09]} rotation={[0, s * 0.3 + rem(s), 0]}>
            <P geo={capsula(0.018, 0.04, 8)} color={piel} position={[0, -0.01, s * 0.02]} rotation={[Math.PI / 2, 0, 0]} />
            <P geo={esf(0.035, 12)} color="#3e3a3a" position={[0.015, -0.03, s * 0.05]} scale={[1.2, 0.25, 1.1]} />
          </group>
        ))}
        {/* patas traseras con espolón */}
        {[-1, 1].map((s) => (
          <group key={`t${s}`} position={[-0.09, 0.035, s * 0.085]} rotation={[0, -s * 0.5 - rem(s + 1), 0]}>
            <P geo={capsula(0.017, 0.035, 8)} color={piel} position={[0, -0.01, s * 0.02]} rotation={[Math.PI / 2, 0, 0]} />
            <P geo={esf(0.032, 12)} color="#3e3a3a" position={[-0.02, -0.028, s * 0.045]} scale={[1.2, 0.25, 1]} />
            <P geo={G('espolon', () => new THREE.ConeGeometry(0.007, 0.03, 8))} color="#e8c070" position={[0.0, -0.005, s * 0.012]} rotation={[0, 0, Math.PI * 0.6]} scale={1 + espolon * 0.4} linea={0} silueta={0.6} />
          </group>
        ))}
        {/* cabeza y pico */}
        <group position={[0.15, 0.08, 0]} rotation={[0, 0, busca]}>
          <P geo={esf(0.06, 18)} color={piel} scale={[1.1, 0.75, 0.95]} />
          <P geo={esf(0.07, 20)} color={uv > 0.5 ? '#2ab8a0' : PICO} position={[0.09, -0.012, 0]} scale={[1.15, 0.22, 0.75]} />
          <P geo={cajaR(0.012, 0.03, 0.11, 0.005)} color={uv > 0.5 ? '#2ab8a0' : PICO} position={[0.035, -0.005, 0]} />
          {[-1, 1].map((s) =>
            ojos > 0.5 ? (
              <P key={`o${s}`} geo={capsula(0.003, 0.016, 4)} color="#1c1614" position={[0.035, 0.022, s * 0.045]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
            ) : (
              <P key={`o${s}`} geo={esf(0.009, 8)} color="#1c1614" position={[0.035, 0.022, s * 0.046]} linea={0} silueta={0.4} />
            ),
          )}
          {[-1, 1].map((s) => (
            <P key={`n${s}`} geo={esf(0.005, 6)} color="#222" position={[0.13, 0.002, s * 0.015]} linea={0} silueta={0} />
          ))}
        </group>
      </group>
    </group>
  );
};

/** Huevito. */
const Huevo: React.FC<{s?: number}> = ({s = 1}) => <P geo={esf(0.02, 14)} color="#f2ead6" scale={[s, s * 1.3, s]} />;

// ---------- pecera ----------
const PL = 0.8;
const PH = 0.45;
const PD = 0.4;
const Pecera: React.FC<{t: number; uv?: number}> = ({t, uv = 0}) => {
  const ola = Math.sin(t * 3) * 0.004;
  const marco = '#2f5d7c';
  const bordes: [[number, number, number], [number, number, number]][] = [];
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) bordes.push([[0, (sy * PH) / 2, (sz * PD) / 2], [PL + 0.03, 0.03, 0.03]]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bordes.push([[(sx * PL) / 2, 0, (sz * PD) / 2], [0.03, PH + 0.03, 0.03]]);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) bordes.push([[(sx * PL) / 2, (sy * PH) / 2, 0], [0.03, 0.03, PD + 0.03]]);
  return (
    <group position={[0, PH / 2, 0]}>
      <P geo={cajaR(PL - 0.03, PH * 0.8, PD - 0.03, 0.01)} color={uv > 0.5 ? '#2a2a6a' : '#7cc4d8'} position={[0, -PH * 0.09 + ola, 0]} opacity={0.38} linea={0} silueta={0} sombra={false} />
      <mesh position={[0, PH * 0.31 + ola, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PL - 0.03, PD - 0.03]} />
        <meshBasicMaterial color="#c8ecf8" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <P geo={cajaR(PL, PH, PD, 0.012)} color="#e6f6ff" opacity={0.15} linea={0} silueta={0} sombra={false} />
      {/* fondo de piedritas y barro */}
      <P geo={cajaR(PL - 0.04, 0.05, PD - 0.04, 0.01)} color="#8a7458" position={[0, -PH / 2 + 0.035, 0]} linea={0} />
      {Array.from({length: 14}, (_, i) => (
        <P key={i} geo={esf(0.018, 6)} color={i % 2 ? '#a89478' : '#7a6a54'} position={[(rnd(i) - 0.5) * (PL - 0.1), -PH / 2 + 0.06, (rnd(i + 4) - 0.5) * (PD - 0.1)]} scale={[1.3, 0.6, 1]} linea={0} silueta={0.4} />
      ))}
      <P geo={cajaR(PL + 0.02, 0.025, PD + 0.02, 0.008)} color={marco} position={[0, -PH / 2, 0]} />
      {bordes.map(([pos, tam], i) => (
        <P key={i} geo={cajaR(tam[0], tam[1], tam[2], 0.012)} color={marco} position={pos} linea={0} silueta={0.8} />
      ))}
    </group>
  );
};
/** Tanque de transporte con agua y manija (lo trae el tío). */
const Tanque: React.FC<{t: number}> = ({t}) => (
  <group>
    <group scale={[0.6, 0.9, 0.9]}>
      <Pecera t={t} />
    </group>
    <P geo={toro(0.1, 0.014)} color="#2f5d7c" position={[0, 0.44, 0]} scale={[1.3, 1, 1]} />
  </group>
);

/** Bolsa de alimento que se vacía. */
const Bolsa: React.FC<{lleno: number}> = ({lleno}) => (
  <group>
    <P geo={cajaR(0.28, 0.12 + 0.3 * lleno, 0.14 + 0.06 * lleno, 0.04)} color="#e0453a" position={[0, (0.12 + 0.3 * lleno) / 2, 0]} />
    <P geo={cajaR(0.2, 0.08, 0.005, 0.01)} color="#fff4d8" position={[0, 0.05 + 0.18 * lleno, 0.075 + 0.03 * lleno]} linea={0} />
    <P geo={esf(0.03, 10)} color="#7ab85a" position={[0, 0.05 + 0.18 * lleno, 0.08 + 0.03 * lleno]} scale={[1, 1, 0.3]} linea={0} silueta={0} />
  </group>
);

// ---------- tío de Tasmania (botas de pescador hasta el pecho y piluso) ----------
const TioTasmania: React.FC<{t: number; anda: number; brazos: number; saluda: number; agarra?: number; salta?: number}> = ({t, anda, brazos, saluda, agarra = 0, salta = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIELT = '#f0b694';
  const BOTA = '#3e5a3a';
  const CAMISA = '#c84a3a';
  const resp = Math.sin(t * 2.2) * 0.008;
  const brinco = salta * Math.abs(Math.sin(t * 14)) * 0.08;
  return (
    <group position={[0, brinco, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.115, 0.62, 14)} color={BOTA} position={[0, -0.38, 0]} />
          <P geo={cajaR(0.2, 0.12, 0.34, 0.05)} color="#2a3a28" position={[0, -0.89, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* camisa a cuadros y pechera del vadeador */}
        <P geo={capsula(0.31, 0.42, 24)} color={CAMISA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={capsula(0.3, 0.2, 22)} color={BOTA} position={[0, 1.18, 0.005]} scale={[1.02, 1, 0.88]} />
        <P geo={cajaR(0.34, 0.3, 0.06, 0.04)} color={BOTA} position={[0, 1.4, 0.24]} />
        {[-1, 1].map((s) => (
          <P key={`t${s}`} geo={cajaR(0.04, 0.45, 0.02, 0.01)} color="#2a3a28" position={[s * 0.13, 1.62, 0.25]} rotation={[-0.15, 0, 0]} linea={0} />
        ))}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * Math.max(brazos, s > 0 ? agarra : 0) + (s > 0 ? salta * 0.6 * Math.sin(t * 20) : 0);
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.16)} color={CAMISA} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIELT} position={[0, -0.45, 0]} />
              <P geo={esf(0.085, 18)} color={s > 0 && salta > 0.3 ? '#e8705a' : PIELT} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        <group position={[0, 2.04, 0]}>
          <P geo={esf(0.3, 36)} color={PIELT} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {/* boca abierta del dolor */}
          {salta > 0.3 && <P geo={esf(0.045, 12)} color="#5a2020" position={[0, -0.16, 0.26]} scale={[1, 0.8, 0.4]} linea={0} />}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + salta * 0.3, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + salta * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* piluso de pescador */}
          <P geo={cil(0.27, 0.31, 0.2, 30)} color="#d8c89a" position={[0, 0.26, 0]} />
          <P geo={cil(0.42, 0.33, 0.06, 30)} color="#d8c89a" position={[0, 0.17, 0]} />
          <P geo={esf(0.27, 20)} color="#d8c89a" position={[0, 0.35, 0]} scale={[1, 0.25, 1]} />
        </group>
      </group>
    </group>
  );
};

// ---------- río (bajo el agua) ----------
const RX = 40;
let _barro: THREE.Texture | null = null;
const texBarro = () =>
  (_barro ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#6a5a40';
      g.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 900; k++) {
        g.fillStyle = ['#5a4a34', '#7a6a4c', '#806e50', '#5e5038'][k % 4];
        g.beginPath();
        g.ellipse(rnd(k) * 512, rnd(k + 3) * 512, 3 + rnd(k + 5) * 9, 2 + rnd(k + 7) * 5, rnd(k + 9) * 3, 0, Math.PI * 2);
        g.fill();
      }
    },
    [10, 10],
  ));
const Rio: React.FC<{t: number}> = ({t}) => (
  <group>
    <Plano w={40} h={40} tex={texBarro()} position={[RX, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    {Array.from({length: 16}, (_, i) => (
      <P key={i} geo={esf(0.12 + rnd(i) * 0.2, 10)} color={i % 2 ? '#7a7a70' : '#8a8a7e'} position={[RX + (rnd(i + 1) - 0.5) * 8, 0.04, -0.8 - rnd(i + 2) * 5]} scale={[1.4, 0.55, 1]} />
    ))}
    {/* juncos y plantas de río */}
    {Array.from({length: 26}, (_, i) => {
      const x = RX + (rnd(i + 11) - 0.5) * 9;
      const z = -1.2 - rnd(i + 13) * 5;
      return (
        <group key={`j${i}`} position={[x, 0, z]} rotation={[0, 0, Math.sin(t * 1.2 + i) * 0.08]}>
          <P geo={capsula(0.012, 0.5 + rnd(i) * 0.7, 4)} color={i % 3 ? '#6a8a4a' : '#7a9a5a'} position={[0, 0.4, 0]} linea={0} silueta={0.5} />
        </group>
      );
    })}
    {/* luz que entra por la superficie */}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={`l${i}`} position={[RX - 1.5 + i * 1.1, 2.2, -1.5]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[0.35, 5]} />
        <meshBasicMaterial color="#e8f4e0" transparent opacity={0.12 + 0.05 * Math.sin(t * 1.3 + i)} depthWrite={false} />
      </mesh>
    ))}
    {/* partículas */}
    {Array.from({length: 30}, (_, i) => (
      <Sprite key={`p${i}`} tex={texBola()} pos={[RX + (rnd(i + 20) - 0.5) * 4, 0.2 + ((rnd(i + 21) * 2 + t * 0.05) % 2), -0.5 + (rnd(i + 22) - 0.5) * 3]} escala={[0.02, 0.02]} o={0.5} />
    ))}
  </group>
);
/** Larvas y camaroncitos en el barro que sueltan chispitas eléctricas. */
const BICHOS: [number, number, number][] = [
  [RX + 0.55, 0.02, 0.15],
  [RX + 0.85, 0.02, -0.2],
  [RX + 0.3, 0.02, -0.35],
];
const Bichos: React.FC<{t: number; chispa: number; comido: number}> = ({t, chispa, comido}) => (
  <>
    {BICHOS.map((p, i) =>
      i === 0 && comido > 0.5 ? null : (
        <group key={i} position={p} rotation={[0, i * 1.4, Math.sin(t * 6 + i) * 0.2]}>
          {[0, 1, 2, 3].map((k) => (
            <P key={k} geo={esf(0.012, 8)} color="#c8a878" position={[k * 0.018, 0.01, 0]} linea={0} silueta={0.4} />
          ))}
          {chispa > 0.05 &&
            [0, 1, 2].map((k) => {
              const u = (t * 2.2 + k / 3 + i * 0.3) % 1;
              return <Sprite key={`c${k}`} tex={texChispa()} pos={[0.03 + Math.cos(k * 2.1) * u * 0.08, 0.04 + u * 0.08, Math.sin(k * 2.1) * u * 0.08]} escala={[0.04, 0.04]} o={chispa * (1 - u)} rot={t * 4 + k} />;
            })}
        </group>
      ),
    )}
  </>
);
let _chispa: THREE.Texture | null = null;
const texChispa = () =>
  (_chispa ??= canvasTex(64, 64, (g) => {
    g.strokeStyle = '#ffe84a';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(10, 32);
    g.lineTo(26, 20);
    g.lineTo(34, 40);
    g.lineTo(54, 26);
    g.stroke();
  }));
/** Ondas eléctricas que salen del pico. */
const Ondas: React.FC<{t: number; pos: [number, number, number]; o: number}> = ({t, pos, o}) =>
  o <= 0.01 ? null : (
    <>
      {[0, 1, 2].map((i) => {
        const u = (t * 0.9 + i / 3) % 1;
        return (
          <mesh key={i} position={[pos[0] + u * 0.25, pos[1], pos[2]]} rotation={[0, Math.PI / 2, 0]}>
            <ringGeometry args={[0.05 + u * 0.25, 0.06 + u * 0.25, 40]} />
            <meshBasicMaterial color="#8ae8ff" transparent opacity={o * (1 - u) * 0.9} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
    </>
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
const ESC = 1.25;
const haciaCam = (az: number) => -Math.PI / 2 + az;
const MESA: V3 = [0.6, 0, -1.3];
const PEC: V3 = [0.6, 0.99, -1.3]; // base de la pecera sobre la mesa
const FONDO_P: V3 = [PEC[0] - 0.05, PEC[1] + 0.05, PEC[2] + 0.02]; // ornitorrinco en el fondo de la pecera
const MESA_P: V3 = [PEC[0] - 0.15, 0.99, PEC[2] + 0.36]; // sobre la mesa, delante de la pecera

type Tramo = 'tio' | 'pecera' | 'nocome' | 'radar' | 'bolsa' | 'despensa' | 'pincha' | 'espolon' | 'huevos' | 'uv' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.b3 - 0.15) return 'pecera';
  if (t < ev.b4 - 0.1) return 'nocome';
  if (t < ev.b5 - 0.15) return 'radar';
  if (t < ev.b6 - 0.1) return 'bolsa';
  if (t < ev.b7 - 0.15) return 'despensa';
  if (t < ev.b8 - 0.1) return 'pincha';
  if (t < ev.b9 - 0.15) return 'espolon';
  if (t < ev.b10 - 0.1) return 'huevos';
  if (t < ev.b11 - 0.15) return 'uv';
  return 'final';
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[0, 0.8, -0.8]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  let bajoAgua = false;
  const noche = tr === 'uv' ? r(t, ev.apagas - 0.1, 0.4) : 0;

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    cosas = (
      <>
        <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
          <TioTasmania t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 0.92 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.012 : 0), 0.6]}>
            <Tanque t={t} />
            <group position={[0, 0.1, 0.02]} rotation={[0, haciaCam(0.35), 0]} scale={ESC * 0.85}>
              <Ornitorrinco t={t} nada={0.4} />
            </group>
          </group>
        </group>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.7, -0.55, r(s, 0, 2.3)) + (i % 2 ? 0.12 : -0.12), 0, 0.05]} n={5} radio={0.14} color="#f0e6d8" />
        ))}
      </>
    );
    const caja: V3 = [-0.55, 1.05, 0.6];
    cam = poseCamara(
      t,
      [
        [0, [-0.7, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.pico1 - 0.4, caja, 2.6, 0.35, 0.3, 32),
        orbP(ev.cola1 - 0.3, caja, 2.6, -0.45, 0.32, 32),
        orbP(ev.patas1 - 0.3, caja, 2.5, 0.15, 0.22, 32),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      ],
      0.6,
    );
  } else if (tr === 'radar') {
    bajoAgua = true;
    luz = <LucesSuaves area={6} centro={[RX, 0.5, -0.5]} dir={[0.2, 1, 0.3]} sol={1.1} cielo={1.8} tono="#e0f4ec" />;
    const avanza = r(t, ev.b4, ev.bichos - ev.b4);
    const p: V3 = [RX - 0.6 + avanza * 0.9, 0.18 - avanza * 0.1, 0.15];
    const atrapa = r(t, ev.barro - 0.2, 0.4);
    cosas = (
      <>
        <group position={p} rotation={[0, 0, -0.1]} scale={ESC * 1.3}>
          <Ornitorrinco t={t} nada={1 - atrapa * 0.5} ojos={1} hoz={ventana(t, ev.pico2 - 0.3, 99, 0.3)} />
        </group>
        <Ondas t={t} pos={[p[0] + 0.34, p[1] + 0.09, p[2]]} o={ventana(t, ev.pico2 - 0.2, ev.b5, 0.3)} />
        <Bichos t={t} chispa={ventana(t, ev.chispitas - 0.3, ev.b5, 0.25)} comido={atrapa} />
        <Polvo t={t} t0={ev.barro - 0.1} pos={BICHOS[0]} n={8} radio={0.2} color="#9a8a6a" />
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.b4, [RX - 0.2, 0.3, 0.1], 2.6, 0.35, 0.05, 40),
        orbP(ev.ojos2 - 0.4, mas(p, [0.25, 0.12, 0]), 1.1, 0.5, 0.05, 32),
        orbP(ev.pico2 - 0.4, [RX + 0.2, 0.18, 0], 2.0, 0.35, 0.12, 38),
        orbP(ev.bichos - 0.3, [RX + 0.4, 0.1, -0.05], 1.6, 0.3, 0.2, 36),
        orbP(ev.ese1 - 0.3, mas(p, [0.2, 0.1, 0]), 1.3, 0.55, 0.08, 34),
      ],
      0.7,
    );
  } else {
    // sala con la mesa y la pecera
    const enPecera = tr !== 'pincha' && tr !== 'final';
    const grasa = tr === 'despensa' ? r(t, ev.grasa - 0.3, 0.6) : tr === 'pecera' || tr === 'nocome' || tr === 'bolsa' ? 0 : 1;
    const uv = tr === 'uv' ? r(t, ev.ultravioleta - 0.2, 0.5) : 0;
    const huevos = tr === 'huevos' ? r(t, ev.huevitos - 0.3, 0.3) : tr === 'uv' || tr === 'final' ? 1 : 0;
    if (tr === 'uv') luz = <LucesSuaves area={4} centro={[0, 0.8, -0.8]} dir={[0.5, 1, 0.6]} sol={lerp(1.25, 0.25, noche)} cielo={lerp(2.3, 0.7, noche)} tono={uv > 0.3 ? '#b89aff' : '#fff4e2'} />;
    const copos = tr === 'pecera' || tr === 'nocome';
    let orn: React.ReactNode = null;
    if (enPecera) {
      orn = (
        <group position={tr === 'espolon' ? MESA_P : FONDO_P} rotation={[0, tr === 'espolon' ? 0 : haciaCam(0.25), 0]} scale={ESC}>
          <Ornitorrinco t={t} ojos={tr === 'nocome' ? 1 : 0} grasa={grasa} uv={uv} espolon={tr === 'espolon' ? 1 : 0} nada={tr === 'pecera' ? 0.3 : 0} />
        </group>
      );
    }
    const agarra = tr === 'pincha' ? r(t, ev.agarras - 0.4, 0.4) : 0;
    const salta = tr === 'pincha' ? r(t, ev.pincha, 0.15) : 0;
    cosas = (
      <>
        <group position={MESA}>
          <Mesa />
        </group>
        <group position={PEC}>
          <Pecera t={t} uv={uv} />
          {huevos > 0 &&
            [-1, 1].map((s) => (
              <group key={s} position={[0.25, 0.08, s * 0.05]} scale={huevos}>
                <Huevo />
              </group>
            ))}
          {huevos > 0 && <P geo={toro(0.07, 0.02)} color="#9a8a5a" position={[0.25, 0.065, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} />}
        </group>
        {orn}
        {copos &&
          Array.from({length: 10}, (_, i) => {
            const t0 = ev.comida1 - 0.2 + i * 0.08;
            const u = cl((t - t0) / 2.2);
            if (t < t0) return null;
            return <P key={i} geo={esf(0.008, 6)} color={i % 2 ? '#e8a040' : '#c8743a'} position={[PEC[0] - 0.25 + rnd(i) * 0.5, PEC[1] + 0.42 - u * 0.36, PEC[2] - 0.12 + rnd(i + 3) * 0.24]} scale={[1.4, 0.4, 1]} linea={0} silueta={0} />;
          })}
        {tr === 'bolsa' && (
          <group position={[PEC[0] - 0.75, 0.99, PEC[2] + 0.05]} rotation={[0, 0.3, 0]}>
            <Bolsa lleno={1 - r(t, ev.acaba - 0.3, 1.2)} />
          </group>
        )}
        {(tr === 'pincha' || tr === 'final') && (
          <group position={[PEC[0] - 1.05, 0, PEC[2] + 0.75]} rotation={[0, 0.35, 0]}>
            <TioTasmania t={t} anda={0} brazos={tr === 'pincha' ? agarra : 0} saluda={tr === 'final' ? ventana(t, ev.fabrica - 0.6, 99, 0.3) : 0} salta={salta} />
            {tr === 'pincha' && (
              <group position={[0, 0.95 + agarra * 0.1 + salta * 0.15, 0.55]} rotation={[0, haciaCam(0.2), salta * 0.5]} scale={ESC}>
                <Ornitorrinco t={t} nada={salta} espolon={salta} />
              </group>
            )}
          </group>
        )}
        {tr === 'final' && (
          <group position={FONDO_P} rotation={[0, haciaCam(0.25), 0]} scale={ESC}>
            <Ornitorrinco t={t} grasa={1} />
          </group>
        )}
        {uv > 0.1 && <UVGlow t={t} pos={mas(FONDO_P, [0, 0.08, 0])} o={uv} />}
        {tr === 'uv' && noche > 0.3 && (
          <group position={[PEC[0] + 0.9, 0.99, PEC[2] + 0.4]} rotation={[0, 2.4, 0]}>
            <P geo={cajaR(0.08, 0.05, 0.2, 0.02)} color="#2a2a30" />
            <P geo={cil(0.03, 0.03, 0.02, 12)} color={uv > 0.3 ? '#c08aff' : '#555'} position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
          </group>
        )}
      </>
    );
    const f: V3 = mas(FONDO_P, [0, 0.06, 0]);
    if (tr === 'pecera') cam = poseCamara(t, [orbP(ev.pones - 0.3, mas(PEC, [0, 0.25, 0]), 3.2, 0.2, 0.12, 40), orbP(ev.comida1 - 0.4, mas(PEC, [0, 0.25, 0]), 2.0, 0.15, 0.15, 38)], 0.7);
    else if (tr === 'nocome') cam = poseCamara(t, [orbP(ev.b3, mas(PEC, [0, 0.2, 0]), 2.0, 0.15, 0.12, 38), orbP(ev.fondo - 0.4, f, 1.0, 0.2, 0.08, 32)], 0.7);
    else if (tr === 'bolsa') cam = orb(mas(PEC, [-0.35, 0.22, 0]), 2.6, 0.15, 0.12, 40);
    else if (tr === 'despensa') cam = poseCamara(t, [orbP(ev.b6, mas(PEC, [0, 0.22, 0]), 2.3, 0.2, 0.12, 38), orbP(ev.sobra - 0.4, f, 1.1, -0.35, 0.2, 32)], 0.7);
    else if (tr === 'pincha') cam = poseCamara(t, [orbP(ev.b7, [PEC[0] - 0.85, 1.3, PEC[2] + 0.9], 4.4, 0.3, 0.08, 42), orbP(ev.pincha - 0.2, [PEC[0] - 0.85, 1.25, PEC[2] + 1.2], 2.6, 0.3, 0.05, 38)], 0.5);
    else if (tr === 'espolon') cam = poseCamara(t, [orbP(ev.b8, mas(MESA_P, [0.05, 0.08, 0]), 1.6, 0.2, 0.2, 34), orbP(ev.espolon - 0.4, mas(MESA_P, [-0.1, 0.04, 0.08]), 0.9, 0.2, 0.25, 30), orbP(ev.mata - 0.3, mas(MESA_P, [0, 0.08, 0]), 1.5, 0.25, 0.18, 34)], 0.6);
    else if (tr === 'huevos') cam = poseCamara(t, [orbP(ev.b9, mas(PEC, [0, 0.22, 0]), 2.2, 0.2, 0.12, 38), orbP(ev.huevitos - 0.6, mas(PEC, [0.2, 0.12, 0]), 1.0, 0.1, 0.15, 32)], 0.6);
    else if (tr === 'uv') cam = poseCamara(t, [orbP(ev.b10, mas(PEC, [0.05, 0.2, 0]), 1.8, 0.2, 0.12, 36), orbP(ev.brilla - 0.6, f, 1.1, 0.25, 0.12, 32)], 0.8);
    else cam = poseCamara(t, [orbP(ev.b11 - 0.15, [PEC[0] - 0.5, 1.25, PEC[2] + 0.4], 4.8, 0.3, 0.06, 42)], 0.6);
  }

  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {bajoAgua ? <Rio t={t} /> : <Sala t={t} noche={noche} sinCama sinComida />}
      {cosas}
    </ConAcabado>
  );
};
const UVGlow: React.FC<{t: number; pos: V3; o: number}> = ({t, pos, o}) => (
  <>
    {Array.from({length: 6}, (_, i) => (
      <sprite key={i} position={[pos[0] + (i - 2.5) * 0.06, pos[1] + Math.sin(t * 2 + i) * 0.01, pos[2]]} scale={[0.32, 0.22, 1]}>
        <spriteMaterial map={texBola()} color="#5ff2d0" transparent opacity={0.28 * o} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    ))}
  </>
);

// ---------- gráficos 2D ----------
/** Balanza: un quinto de su peso en comida cada día. */
const Quinto: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.3) * (1 - cl((t - t1) / 0.3));
  if (a <= 0) return null;
  const f = cl((t - t0 - 0.2) / 0.7);
  return (
    <div style={{position: 'absolute', left: 190, top: 440, width: 700, opacity: a, transform: `scale(${0.75 + 0.25 * a})`}}>
      <svg width={700} height={420} viewBox="0 0 700 420">
        <rect x={40} y={40} width={620} height={340} rx={30} fill="#fffaf0" stroke="#16171c" strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={90 + i * 106} y={120} width={94} height={150} rx={14} fill={i === 0 ? '#e8a040' : '#d8cdb8'} stroke="#16171c" strokeWidth={6} opacity={i === 0 ? f : 1} />
        ))}
        <text x={350} y={340} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={58} fill="#16171c">1/5 de su peso</text>
      </svg>
    </div>
  );
};
/** Esquema: boca → (sin estómago) → intestino. */
const SinEstomago: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.3) * (1 - cl((t - t1) / 0.3));
  if (a <= 0) return null;
  const tacha = cl((t - t0 - 0.4) / 0.3);
  const flujo = cl((t - ev.pasa + 0.2) / 0.9);
  return (
    <div style={{position: 'absolute', left: 140, top: 430, width: 800, opacity: a}}>
      <svg width={800} height={460} viewBox="0 0 800 460">
        <rect x={20} y={20} width={760} height={420} rx={30} fill="#fffaf0" stroke="#16171c" strokeWidth={8} />
        <path d="M120 80 L120 200 Q120 240 160 240 L640 240" fill="none" stroke="#e89a8a" strokeWidth={36} strokeLinecap="round" />
        <path d="M560 240 q30 40 0 70 q-30 30 0 60 q30 30 -40 40" fill="none" stroke="#e89a8a" strokeWidth={30} strokeLinecap="round" />
        <ellipse cx={330} cy={150} rx={80} ry={55} fill="none" stroke="#b8b0a0" strokeWidth={10} strokeDasharray="14 12" />
        <line x1={250} y1={95} x2={410} y2={205} stroke="#e0302a" strokeWidth={16 * tacha} strokeLinecap="round" />
        <line x1={410} y1={95} x2={250} y2={205} stroke="#e0302a" strokeWidth={16 * tacha} strokeLinecap="round" />
        {flujo > 0 && flujo < 1 && <circle cx={flujo < 0.35 ? 120 : 120 + ((flujo - 0.35) / 0.65) * 520} cy={flujo < 0.35 ? 80 + (flujo / 0.35) * 150 : 240} r={18} fill="#c8743a" stroke="#16171c" strokeWidth={4} />}
        <text x={330} y={95} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={34} fill="#8a8478">estómago</text>
        <text x={560} y={210} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={34} fill="#16171c">intestino</text>
      </svg>
    </div>
  );
};
/** Gotita de veneno y calendario de semanas. */
const Veneno: React.FC<{t: number}> = ({t}) => {
  const a = cl((t - ev.veneno + 0.2) / 0.3) * (1 - cl((t - ev.b9 + 0.4) / 0.3));
  if (a <= 0) return null;
  const sem = cl((t - ev.semanas + 0.6) / 0.6);
  return (
    <>
      <div style={{position: 'absolute', left: 690, top: 420, opacity: a, transform: `translateY(${Math.sin(t * 3) * 8}px)`}}>
        <svg width={160} height={210} viewBox="0 0 80 105">
          <path d="M40 6 C40 6 10 46 10 66 a30 30 0 0 0 60 0 C70 46 40 6 40 6z" fill="#7ad83a" stroke="#16171c" strokeWidth={5} />
          <circle cx={30} cy={64} r={7} fill="#e8ffd0" />
        </svg>
      </div>
      {sem > 0 && (
        <div style={{position: 'absolute', left: 150, top: 430, opacity: a * sem, transform: 'rotate(-5deg)'}}>
          <svg width={320} height={300} viewBox="0 0 160 150">
            <rect x={6} y={20} width={148} height={124} rx={14} fill="#fffaf0" stroke="#16171c" strokeWidth={6} />
            <rect x={6} y={20} width={148} height={34} rx={12} fill="#e0302a" stroke="#16171c" strokeWidth={6} />
            {Array.from({length: 15}, (_, i) => (
              <line key={i} x1={22 + (i % 5) * 26} y1={70 + Math.floor(i / 5) * 24} x2={38 + (i % 5) * 26} y2={84 + Math.floor(i / 5) * 24} stroke="#e0302a" strokeWidth={5} strokeLinecap="round" opacity={cl(sem * 15 - i)} />
            ))}
          </svg>
        </div>
      )}
    </>
  );
};
/** Tarjeta de "mamífero que pone huevos". */
const MamiferoHuevos: React.FC<{t: number}> = ({t}) => {
  const a = cl((t - ev.mamifero + 0.2) / 0.3) * (1 - cl((t - ev.apagas + 0.4) / 0.3));
  if (a <= 0) return null;
  const h = cl((t - ev.huevos + 0.3) / 0.3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 450, display: 'flex', justifyContent: 'center', gap: 40, opacity: a, fontFamily: FUENTE, fontWeight: 900, fontSize: 64}}>
      <div style={{background: '#fffaf0', border: '7px solid #16171c', borderRadius: 26, padding: '18px 34px'}}>mamífero</div>
      <div style={{alignSelf: 'center', fontSize: 90, color: '#fff', WebkitTextStroke: '8px #16171c', paintOrder: 'stroke'}}>+</div>
      <div style={{background: '#fffaf0', border: '7px solid #16171c', borderRadius: 26, padding: '18px 34px', transform: `scale(${0.4 + 0.6 * h})`, opacity: h}}>pone huevos</div>
    </div>
  );
};

const SubChico = crearSubtituloChico(datos);

export const OrnitorrincoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = tr === 'radar' ? 'linear-gradient(#5a8a7a, #3a5a4a 80%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  const oscuro = tr === 'uv' ? r(t, ev.apagas - 0.1, 0.4) : 0;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {tr === 'radar' && <div style={{position: 'absolute', inset: 0, background: 'rgba(40,110,100,0.22)', mixBlendMode: 'multiply'}} />}
      <Tinte o={0.45 * ventana(t, ev.pincha - 0.1, ev.venenosos + 0.6, 0.3)} color="rgba(200,40,40,0.9)" />
      <Tinte o={0.75 * oscuro} color="rgba(40,20,90,0.95)" />
      <Papel />
      <Impacto t={t} t0={ev.pincha - 0.05} x={560} y={900} r={150} color="#ffe84a" />
      <Impacto t={t} t0={ev.huevitos - 0.25} x={640} y={1010} r={90} />
      <Cota t={t} t0={ev.espolon - 0.2} t1={ev.veneno + 0.3} x1={380} y1={1110} x2={600} y2={1110} texto="1,5 cm" />
      <Quinto t={t} t0={ev.quinto - 0.4} t1={ev.estomago - 0.4} />
      <SinEstomago t={t} t0={ev.estomago - 0.3} t1={ev.sobra - 0.4} />
      <Veneno t={t} />
      <MamiferoHuevos t={t} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.orni1 - 0.05} t1={ev.pones - 0.4} chico="un" grande="ornitorrinco" />
      <Rotulo t={t} t0={ev.ese1} t1={ev.b5 - 0.2} chico="su" grande="radar" />
      <Rotulo t={t} t0={ev.esa1} t1={ev.b7 - 0.2} chico="su" grande="despensa" />
      <Rotulo t={t} t0={ev.venenosos - 0.5} t1={ev.b9 - 0.3} chico="mamífero" grande="venenoso" color="#d8402e" />
      <Rotulo t={t} t0={ev.fabrica - 0.4} t1={DURACION_ORNITORRINCO} chico="así viene de" grande="fábrica" />
      <Audio src={staticFile('ornitorrinco/voz.wav')} />
      <Audio src={staticFile('ornitorrinco/musica.wav')} />
      <Audio src={staticFile('ornitorrinco/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
