import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/capibara.json';
import {Camara, G, P, canvasTex, cil, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, Plano, PostAO, Tio2, cajaR, capsula, toro} from './acabado';
import {tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_CAPIBARA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  venezuela: T('venezuela'),
  roedor: T('roedor'),
  perro: T('perro'),
  cuadrada: T('cuadrada'),
  importa: T('importa…'),
  felicidades: T('felicidades'),
  capibara: T('capibara', 1),
  pones: T('pones'),
  rincon: T('rincón'),
  patio: T('patio'),
  pasto: T('pasto', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  piel: T('piel', 1),
  reseca: T('reseca'),
  agrietada: T('agrietada'),
  es1: T('medio') - 1.1,
  pez: T('pez'),
  rios: T('ríos'),
  lagunas: T('lagunas'),
  mete: T('mete'),
  refrescarse: T('refrescarse'),
  esconderse: T('esconderse'),
  sin: T('sin', 1),
  quema: T('quema'),
  pileta: T('pileta'),
  entero: T('entero'),
  laguna: T('laguna'),
  pero2: T('pero', 2),
  triste: T('triste'),
  echado: T('echado'),
  comer1: T('comer', 1),
  es2: T('grupos') - 1.3,
  grupos: T('grupos'),
  solo: T('solo'),
  deprime: T('deprime'),
  familia: T('familia'),
  pero3: T('pero', 3),
  comiendose: T('comiéndose'),
  caca: T('caca'),
  es3: T('difícil') - 1.1,
  pasto2: T('pasto', 2),
  dificil: T('difícil'),
  dos: T('dos'),
  popo: T('popó'),
  blandito: T('blandito'),
  vitaminas: T('vitaminas'),
  vuelve: T('vuelve', 2),
  asqueroso: T('asqueroso'),
  normal: T('normal'),
  pero4: T('pero', 5),
  muerde: T('muerde'),
  cerca: T('cerca'),
  puerta: T('puerta'),
  mesa: T('mesa'),
  es4: T('dientes') - 0.4,
  dientes: T('dientes'),
  crecer: T('crecer'),
  gastarlos: T('gastarlos'),
  pasto3: T('pasto', 3),
  ramas: T('ramas'),
  cepillos: T('cepillos'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  pajaro: T('pájaro'),
  cabeza: T('cabeza'),
  mundo: T('mundo'),
};

// ---------- capibara ----------
const PELO = '#a8743f';
const PELO2 = '#946233';
const HOCICO = '#7d5430';
const NARIZ = '#3b2a20';

let _grieta: THREE.CanvasTexture | null = null;
const texGrietas = () =>
  (_grieta ??= canvasTex(512, 512, (g) => {
    g.fillStyle = '#b98757';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#5a3418';
    g.lineWidth = 4;
    for (let i = 0; i < 30; i++) {
      let x = rnd(i) * 512;
      let y = rnd(i + 30) * 512;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (rnd(i * 7 + k) - 0.5) * 70;
        y += (rnd(i * 5 + k + 3) - 0.5) * 70;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(255,240,220,0.55)';
    for (let i = 0; i < 80; i++) g.fillRect(rnd(i + 99) * 512, rnd(i + 199) * 512, 6 + rnd(i) * 8, 3);
  }));

const geoCuerpo = G('capCuerpo', () => {
  const g = new THREE.SphereGeometry(0.25, 40, 28);
  g.scale(1.7, 1.05, 1.08);
  return g;
});

export const Capibara: React.FC<{
  t: number;
  anda?: number;
  vel?: number;
  echado?: number;
  triste?: number;
  come?: number;
  muerde?: number;
  seca?: number;
  dientes?: number;
  rama?: number;
  feliz?: number;
  nada?: number;
}> = ({t, anda = 0, vel = 8, echado = 0, triste = 0, come = 0, muerde = 0, seca = 0, dientes = 0, rama = 0, feliz = 0, nada = 0}) => {
  const ciclo = t * vel;
  const pata = (f: number) => Math.sin(ciclo + f) * 0.55 * anda;
  const resp = Math.sin(t * 1.6) * 0.006;
  const mastica = come > 0 || muerde > 0 ? Math.abs(Math.sin(t * (muerde > 0 ? 14 : 9))) : 0;
  const baja = echado * 0.14;
  const cabezaBaja = come * 0.35 + triste * 0.25;
  const parpado = 0.55 - feliz * 0.15;
  return (
    <group position={[0, -baja + anda * Math.abs(Math.sin(ciclo)) * 0.01, 0]}>
      {/* patas */}
      {nada < 0.5 &&
        [
          [0.24, 1, 0],
          [0.24, -1, Math.PI],
          [-0.24, 1, Math.PI],
          [-0.24, -1, 0],
        ].map(([x, s, f], i) => (
          <group key={i} position={[x, 0.2, s * 0.16]} rotation={[0, 0, pata(f) + echado * (x > 0 ? 1.3 : -1.3)]}>
            <P geo={capsula(0.05, 0.12)} color={PELO2} position={[0, -0.09, 0]} />
            <P geo={esf(0.05, 14)} color={NARIZ} position={[0.02, -0.17, 0]} scale={[1.3, 0.5, 1]} />
          </group>
        ))}
      {/* cuerpo */}
      <P geo={geoCuerpo} color={seca > 0.5 ? '#ffffff' : PELO} mapa={seca > 0.5 ? texGrietas() : undefined} position={[0, 0.4, 0]} scale={[1, 1 + resp, 1]} />
      <P geo={esf(0.22, 30)} color={PELO2} position={[-0.02, 0.5, 0]} scale={[1.75, 0.6, 0.95]} silueta={0} />
      {/* cabeza cuadrada */}
      <group position={[0.42, 0.5 - cabezaBaja * 0.25, 0]} rotation={[0, 0, -0.15 - cabezaBaja]}>
        <P geo={cajaR(0.26, 0.24, 0.22, 0.09)} color={seca > 0.5 ? '#b98757' : PELO} position={[0.06, 0.02, 0]} />
        <P geo={cajaR(0.17, 0.19, 0.19, 0.08)} color={HOCICO} position={[0.2, -0.02, 0]} />
        {/* nariz grande y plana */}
        <P geo={cajaR(0.03, 0.08, 0.13, 0.015)} color={NARIZ} position={[0.29, 0.02, 0]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.012, 8)} color="#120d0b" position={[0.305, 0.03, s * 0.035]} silueta={0} />
        ))}
        {/* mandíbula que mastica */}
        <group position={[0.17, -0.1, 0]} rotation={[0, 0, mastica * 0.18 + muerde * 0.25]}>
          <P geo={cajaR(0.14, 0.05, 0.15, 0.02)} color={HOCICO} position={[0.03, -0.01, 0]} />
        </group>
        {/* dientes de adelante */}
        {(dientes > 0.01 || muerde > 0) && (
          <group position={[0.275, -0.1, 0]}>
            {[-1, 1].map((s) => (
              <P key={s} geo={cajaR(0.022, 0.05 + dientes * 0.09, 0.03, 0.006)} color="#fff8e6" position={[0, -(0.025 + dientes * 0.045), s * 0.017]} />
            ))}
          </group>
        )}
        {rama > 0.01 && <P geo={capsula(0.018, 0.4)} color="#7a5232" position={[0.24, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]} scale={rama} />}
        {/* ojos con párpados a media asta: "nada le importa" */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.07, 0.08, s * 0.105]}>
            <P geo={esf(0.026, 16)} color="#1b1412" scale={[1, 1, 0.6]} silueta={0} />
            <P geo={esf(0.007, 8)} color="#ffffff" position={[0.012, 0.01, s * 0.012]} silueta={0} sombra={false} />
            <P geo={esf(0.03, 16)} color={PELO} position={[0, 0.04 - parpado * 0.045 + triste * 0.006, 0]} scale={[1.15, 1, 0.75]} silueta={0} />
          </group>
        ))}
        {/* orejitas */}
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.035, 14)} color={PELO2} position={[-0.04, 0.14 - triste * 0.03, s * 0.08]} rotation={[s * (0.3 + triste * 0.6), 0, 0]} scale={[0.6, 1, 0.45]} />
        ))}
      </group>
    </group>
  );
};

// ---------- patio ----------
let _pasto: THREE.CanvasTexture | null = null;
export const texPasto2 = () =>
  (_pasto ??= canvasTex(
    1024,
    1024,
    (g) => {
      g.fillStyle = '#9cc96a';
      g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) {
        const x = rnd(i) * 1024;
        const y = rnd(i + 7000) * 1024;
        g.strokeStyle = ['#86b85a', '#a9d276', '#7fae52'][i % 3];
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rnd(i + 3) - 0.5) * 8, y - 12 - rnd(i + 5) * 10);
        g.stroke();
      }
    },
    [6, 6],
  ));
let _agua: THREE.CanvasTexture | null = null;
const texAgua = () =>
  (_agua ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#7cc6d6';
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = 4;
      for (let i = 0; i < 40; i++) {
        const x = rnd(i) * 512;
        const y = rnd(i + 40) * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 18, y - 6, x + 36, y);
        g.stroke();
      }
    },
    [4, 4],
  ));
const MADERA = '#c89463';
const Cerca: React.FC<{marcas: number}> = ({marcas}) => (
  <group>
    {Array.from({length: 16}, (_, i) => (
      <P key={i} geo={cajaR(0.16, 1.0, 0.04, 0.02)} color={i % 2 ? MADERA : '#c08a58'} position={[-3 + i * 0.4, 0.5, 0]} />
    ))}
    {[0.25, 0.75].map((y) => (
      <P key={y} geo={cajaR(6.4, 0.08, 0.035, 0.015)} color="#b07c4c" position={[0, y, 0.04]} />
    ))}
    {marcas > 0 &&
      [0, 1, 2].map((k) => (
        <mesh key={k} position={[0.42 + k * 0.05, 0.36, 0.065]}>
          <circleGeometry args={[0.022, 16, 0, Math.PI]} />
          <meshBasicMaterial color="#6a4628" />
        </mesh>
      ))}
  </group>
);
export const PUERTA_X = -2.95;
const Casa: React.FC<{marcas: number}> = ({marcas}) => (
  <group>
    <Plano w={8} h={3} color="#f1dcc2" position={[PUERTA_X - 0.05, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} />
    <group position={[PUERTA_X, 0, 0.2]}>
      <P geo={cajaR(0.06, 2.0, 0.86, 0.02)} color="#7fb0c8" position={[0.03, 1.0, 0]} />
      {[0.55, 1.4].map((y) => (
        <P key={y} geo={cajaR(0.01, 0.55, 0.62, 0.01)} color="#8cbcd2" position={[0.065, y, 0]} />
      ))}
      <P geo={esf(0.035, 14)} color="#e7c35a" position={[0.08, 1.0, 0.32]} />
      {marcas > 0 &&
        [0, 1, 2].map((k) => (
          <mesh key={k} position={[0.072, 0.4, -0.06 + k * 0.05]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.022, 16, 0, Math.PI]} />
            <meshBasicMaterial color="#3e5a68" />
          </mesh>
        ))}
    </group>
    {/* ventana */}
    <group position={[PUERTA_X, 1.5, -1.3]}>
      <P geo={cajaR(0.06, 0.8, 0.9, 0.02)} color="#f6f2ea" position={[0.02, 0, 0]} />
      <mesh position={[0.06, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.76, 0.66]} />
        <meshBasicMaterial color="#9fd0e8" toneMapped={false} />
      </mesh>
    </group>
  </group>
);
const MESA: [number, number, number] = [1.6, 0, -0.6];
const MesaPatio: React.FC<{marcas: number}> = ({marcas}) => (
  <group>
    <P geo={cajaR(1.0, 0.06, 0.6, 0.025)} color="#e8e2d6" position={[0, 0.72, 0]} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.05, 0.7, 0.05, 0.015)} color="#d8d0c0" position={[sx * 0.44, 0.35, sz * 0.25]} />))}
    {marcas > 0 &&
      [0, 1, 2].map((k) => (
        <mesh key={k} position={[-0.5, 0.69, -0.05 + k * 0.05]} rotation={[0, -Math.PI / 2, Math.PI]}>
          <circleGeometry args={[0.022, 16, 0, Math.PI]} />
          <meshBasicMaterial color="#8a8070" />
        </mesh>
      ))}
    <P geo={cil(0.05, 0.04, 0.12, 20)} color="#e0784a" position={[0.25, 0.81, 0.05]} />
    <P geo={esf(0.07, 14)} color="#5fa35a" position={[0.25, 0.92, 0.05]} />
  </group>
);
const Arbol: React.FC = () => (
  <group>
    <P geo={cil(0.09, 0.13, 1.6, 16)} color="#8a5c38" position={[0, 0.8, 0]} />
    {[
      [0, 1.9, 0, 0.7],
      [0.4, 1.6, 0.2, 0.5],
      [-0.4, 1.65, -0.1, 0.5],
    ].map(([x, y, z, rr], i) => (
      <P key={i} geo={esf(rr, 24)} color={i % 2 ? '#6fae5a' : '#62a050'} position={[x, y, z]} />
    ))}
  </group>
);
const Pileta: React.FC = () => (
  <group>
    <P geo={toro(0.62, 0.12)} color="#5ab0e0" position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={toro(0.62, 0.11)} color="#f4f0e6" position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.62, 48]} />
      <meshToonMaterial map={texAgua()} color="#ffffff" gradientMap={gradienteSuave()} />
    </mesh>
  </group>
);
const PILETA: [number, number, number] = [-0.9, 0, -0.5];
const Pasto: React.FC = () => (
  <group>
    {Array.from({length: 14}, (_, i) => (
      <P key={i} geo={capsula(0.012, 0.18)} color={i % 2 ? '#7fb04e' : '#6a9a40'} position={[(rnd(i) - 0.5) * 0.3, 0.08, (rnd(i + 3) - 0.5) * 0.25]} rotation={[(rnd(i + 5) - 0.5) * 0.8, 0, (rnd(i + 8) - 0.5) * 0.8]} />
    ))}
  </group>
);
const Popo: React.FC<{blando?: boolean; n?: number}> = ({blando, n = 7}) => (
  <group>
    {Array.from({length: n}, (_, i) => (
      <P key={i} geo={blando ? esf(0.028, 12) : capsula(0.016, 0.03)} color={blando ? '#7a8a3a' : '#4a3020'} position={[(rnd(i) - 0.5) * 0.14, 0.018, (rnd(i + 3) - 0.5) * 0.14]} rotation={[0, rnd(i) * 3, Math.PI / 2]} scale={blando ? [1, 0.7, 1] : 1} />
    ))}
  </group>
);
export const Patio: React.FC<{t: number; pileta: boolean; marcas: [number, number, number]}> = ({pileta, marcas}) => (
  <group>
    <Plano w={16} h={12} tex={texPasto2()} rotation={[-Math.PI / 2, 0, 0]} />
    <mesh position={[0, 3, -6]}>
      <planeGeometry args={[30, 10]} />
      <meshBasicMaterial color="#a9dcf4" toneMapped={false} />
    </mesh>
    <group position={[0, 0, -2]}>
      <Cerca marcas={marcas[0]} />
    </group>
    <Casa marcas={marcas[1]} />
    <group position={MESA}>
      <MesaPatio marcas={marcas[2]} />
    </group>
    <group position={[2.5, 0, -1.6]}>
      <Arbol />
    </group>
    {[
      [-2.2, -1.7],
      [1.0, -1.75],
    ].map(([x, z], i) => (
      <P key={i} geo={esf(0.3, 20)} color="#5c9a4c" position={[x, 0.18, z]} scale={[1.4, 0.8, 0.9]} />
    ))}
    <group position={[2.1, 0, -1.6]}>
      <Pasto />
    </group>
    {pileta && (
      <group position={PILETA}>
        <Pileta />
      </group>
    )}
  </group>
);

// ---------- laguna ----------
const LAG = 40;
const Laguna: React.FC<{t: number}> = ({t}) => (
  <group position={[LAG, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow>
      <planeGeometry args={[30, 20]} />
      <meshToonMaterial map={texAgua()} color="#ffffff" gradientMap={gradienteSuave()} />
    </mesh>
    {/* orilla */}
    <P geo={esf(1, 40)} color="#a7c96e" position={[0, -0.6, -2.6]} scale={[6, 0.85, 1.4]} linea={0} />
    <P geo={esf(1, 30)} color="#c9b080" position={[2.4, -0.75, 0.6]} scale={[1.6, 0.85, 1.2]} linea={0} />
    {/* juncos */}
    {Array.from({length: 18}, (_, i) => (
      <P key={i} geo={capsula(0.012, 0.6)} color={i % 3 ? '#5f9a4a' : '#7ab05a'} position={[-2 + rnd(i) * 4, 0.3, -1.3 - rnd(i + 2) * 0.3]} rotation={[(rnd(i + 4) - 0.5) * 0.3, 0, (rnd(i + 6) - 0.5) * 0.3]} />
    ))}
    {/* camalotes */}
    {[
      [-0.8, 0.7],
      [0.9, 0.9],
      [1.5, -0.4],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, i]}>
        <circleGeometry args={[0.14, 24, 0.3, Math.PI * 1.8]} />
        <meshToonMaterial color="#6fae5a" gradientMap={gradienteSuave()} />
      </mesh>
    ))}
    {Array.from({length: 6}, (_, i) => (
      <Sprite key={i} tex={texOndas()} pos={[-1.5 + i * 0.6, 0.02, 0.6 + Math.sin(i) * 0.4]} escala={[0.15, 0.06]} o={0.25 + 0.2 * Math.sin(t * 2 + i)} rot={Math.PI / 2} />
    ))}
  </group>
);

const Pajaro: React.FC<{t: number; vuela: number}> = ({t, vuela}) => (
  <group>
    <P geo={esf(0.05, 16)} color="#f2c84a" scale={[1.3, 1, 1]} />
    <P geo={esf(0.035, 14)} color="#f2c84a" position={[0.05, 0.04, 0]} />
    <P geo={G('picoP', () => new THREE.ConeGeometry(0.012, 0.03, 8))} color="#e07a3a" position={[0.09, 0.04, 0]} rotation={[0, 0, -Math.PI / 2]} />
    <P geo={esf(0.007, 8)} color="#1b1412" position={[0.07, 0.055, 0.022]} silueta={0} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.035, 12)} color="#e0b23a" position={[-0.01, 0.02, s * 0.04]} rotation={[s * (0.3 + vuela * Math.sin(t * 30) * 0.8), 0, 0]} scale={[1.2, 0.35, 1]} />
    ))}
  </group>
);
const Pato: React.FC<{t: number}> = ({t}) => (
  <group rotation={[Math.sin(t * 2) * 0.05, 0, 0]}>
    <P geo={esf(0.12, 20)} color="#fbf7ee" scale={[1.4, 0.8, 1]} position={[0, 0.06, 0]} />
    <P geo={esf(0.07, 18)} color="#fbf7ee" position={[0.13, 0.16, 0]} />
    <P geo={cajaR(0.08, 0.025, 0.06, 0.012)} color="#f0a030" position={[0.21, 0.15, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.01, 8)} color="#1b1412" position={[0.17, 0.18, s * 0.04]} silueta={0} />
    ))}
  </group>
);

// ---------- escena ----------
type Tramo = 'tio' | 'rincon' | 'seca' | 'laguna' | 'quema' | 'pileta' | 'triste' | 'grupo' | 'solo' | 'familia' | 'caca' | 'popo' | 'muerde' | 'dientes' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'rincon';
  if (t < ev.es1 - 0.2) return 'seca';
  if (t < ev.sin - 0.2) return 'laguna';
  if (t < ev.pileta - 0.9) return 'quema';
  if (t < ev.pero2 - 0.15) return 'pileta';
  if (t < ev.es2 - 0.2) return 'triste';
  if (t < ev.solo - 0.3) return 'grupo';
  if (t < ev.familia - 0.3) return 'solo';
  if (t < ev.pero3 - 0.15) return 'familia';
  if (t < ev.es3 - 0.2) return 'caca';
  if (t < ev.pero4 - 0.15) return 'popo';
  if (t < ev.es4 - 0.2) return 'muerde';
  if (t < ev.ahora - 0.2) return 'dientes';
  return 'final';
};
const EN_LAG = new Set<Tramo>(['laguna', 'grupo', 'familia']);
const MANADA: [number, number, number, number][] = [
  [-0.9, 0.0, -0.3, 0.3],
  [0.8, 0.0, -0.5, -0.4],
  [-0.2, 0.0, -0.9, 0.1],
  [1.4, 0.0, 0.1, -0.8],
  [-1.5, 0.0, 0.2, 0.6],
  [0.3, 0.0, 0.35, -0.2],
  [-0.6, 0.0, 0.6, 0.5],
  [1.0, 0.0, 0.7, -0.6],
  [-1.3, 0.0, -0.8, 0.2],
];
const RINCON: [number, number, number] = [2.0, 0, -1.25];

const Escena: React.FC<{t: number}> = ({t}) => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const tr = tramo(t);
  const enLag = EN_LAG.has(tr);
  const camina = r(t, 0, 2.6);
  const tioX = lerp(-2.4, -0.9, camina);
  const giro = lerp(Math.PI / 2, 0.3, r(t, 2.4, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const c: React.ComponentProps<typeof Capibara> = {t};
  let cp: [number, number, number] = [RINCON[0] - 0.4, 0, RINCON[2] + 0.35];
  let cry = -0.9;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let manada = 0;
  const pileta = t > ev.pileta - 0.9;
  const marcas: [number, number, number] = [t > ev.cerca ? 1 : 0, t > ev.puerta ? 1 : 0, t > ev.mesa ? 1 : 0];
  let sol = false;

  if (tr === 'tio') {
    cp = [tioX + 0.75, 0, 0.55];
    cry = t < 2.6 ? 0 : lerp(0, -0.8, r(t, 2.6, 0.6));
    c.anda = t < 2.6 ? 1 : 0;
    const cc = V(cp[0] + 0.25, 0.38, cp[2] + 0.26);
    cam = poseCamara(
      t,
      [
        [0, [-0.4, 1.6, 4.6], [-1.0, 1.0, 0], 42],
        [ev.roedor - 0.4, [0.3, 0.9, 2.6], [-0.1, 0.5, 0.4], 40],
        [ev.cuadrada - 0.45, [cc.x + 0.63, cc.y + 0.1, cc.z + 0.65], [cc.x, cc.y, cc.z], 30],
        [ev.felicidades - 0.25, [-0.2, 1.5, 4.2], [-0.5, 0.9, 0.2], 42],
      ],
      0.8,
    );
  } else if (tr === 'rincon') {
    cp = [RINCON[0] - 0.35, 0, RINCON[2] + 0.4];
    cry = -0.6;
    c.come = 0;
    const k = r(t, ev.pones - 0.3, 3);
    cam = {pos: V(lerp(1.4, 1.2, k), lerp(1.2, 1.0, k), lerp(1.4, 1.1, k)), obj: V(RINCON[0] - 0.1, 0.35, RINCON[2]), fov: 42};
  } else if (tr === 'seca') {
    c.seca = 1;
    sol = true;
    cp = [0.4, 0, -0.2];
    cry = -0.4;
    const k = r(t, ev.pero1, 3.4);
    cam = {pos: V(lerp(1.6, 1.4, k), lerp(0.95, 0.85, k), lerp(1.3, 1.1, k)), obj: V(0.45, 0.32, -0.2), fov: 40};
  } else if (tr === 'laguna') {
    cp = [LAG + 0.1, -0.24 - r(t, ev.esconderse - 0.3, 0.5) * 0.22, 0.2];
    cry = -0.5;
    c.nada = 1;
    manada = 2;
    cam = {pos: V(LAG + 1.1, 0.75, 2.3), obj: V(LAG + 0.1, 0.15, 0.1), fov: 42};
  } else if (tr === 'quema') {
    c.seca = 1;
    sol = true;
    cp = [0.4, 0, -0.2];
    cry = -0.6;
    c.triste = 0.6;
    cam = {pos: V(1.5, 0.95, 1.2), obj: V(0.45, 0.35, -0.2), fov: 40};
  } else if (tr === 'pileta') {
    const dentro = t > ev.entero - 0.4;
    cp = dentro ? [PILETA[0], 0.05, PILETA[2]] : [PILETA[0] + 1.1, 0, PILETA[2] + 0.2];
    cry = dentro ? -0.6 : Math.PI;
    c.anda = dentro ? 0 : r(t, ev.pileta - 0.5, 0.3);
    c.feliz = dentro ? 1 : 0;
    if (!dentro) cp = [PILETA[0] + 1.1 - r(t, ev.pileta - 0.5, 1.2) * 0.6, 0, PILETA[2] + 0.2];
    cam = {pos: V(-0.1, 1.1, 1.5), obj: V(PILETA[0], 0.35, PILETA[2]), fov: 44};
  } else if (tr === 'triste') {
    c.echado = 1;
    c.triste = 1;
    cp = [0.3, 0, -0.3];
    cry = -0.7;
    extra = (
      <group position={[0.85, 0, -0.1]}>
        <Pasto />
      </group>
    );
    cam = {pos: V(1.5, 0.9, 1.1), obj: V(0.45, 0.22, -0.25), fov: 42};
  } else if (tr === 'grupo' || tr === 'familia') {
    cp = [LAG, 0.15, -0.6];
    cry = -0.7;
    c.echado = tr === 'familia' ? 1 : 0;
    c.feliz = tr === 'familia' ? 1 : 0;
    manada = 1;
    cam = {pos: V(LAG + 0.6, 1.2, 2.6), obj: V(LAG, 0.25, -0.3), fov: 48};
  } else if (tr === 'solo') {
    c.echado = 1;
    c.triste = 1;
    cp = [0.3, 0, -0.3];
    cry = -0.7;
    cam = {pos: V(1.45, 0.85, 1.0), obj: V(0.42, 0.22, -0.28), fov: 40};
  } else if (tr === 'caca' || tr === 'popo') {
    cp = [0.2, 0, -0.4];
    cry = -0.5;
    const blando = t > ev.blandito - 0.3;
    c.come = tr === 'caca' || (t > ev.vuelve - 0.2 && t < ev.asqueroso + 0.3) ? 1 : 0;
    c.feliz = t > ev.normal - 0.2 ? 1 : 0;
    extra = (
      <>
        <group position={[0.68, 0, -0.18]}>
          <Popo n={8} />
        </group>
        {tr === 'popo' && t > ev.dos - 0.2 && (
          <group position={[0.75, 0, 0.02]} scale={blando ? 1 : 0.001}>
            <Popo blando n={6} />
          </group>
        )}
        {tr === 'popo' &&
          t > ev.vitaminas - 0.2 &&
          t < ev.asqueroso &&
          [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[0.72 + (i - 1) * 0.08, 0.12 + Math.abs(Math.sin(t * 3 + i)) * 0.06, 0.05]} escala={[0.06, 0.06]} o={1} />)}
        {tr === 'popo' && t < ev.dos - 0.2 && (
          <group position={[0.85, 0, -0.35]}>
            <Pasto />
          </group>
        )}
      </>
    );
    cam = tr === 'caca' ? {pos: V(1.45, 0.8, 0.9), obj: V(0.55, 0.22, -0.28), fov: 40} : {pos: V(1.55, 0.85, 1.0), obj: V(0.6, 0.2, -0.22), fov: 42};
  } else if (tr === 'muerde') {
    const fase = t < ev.puerta - 0.3 ? 0 : t < ev.mesa - 0.3 ? 1 : 2;
    c.muerde = t > ev.muerde - 0.2 ? 1 : 0;
    if (fase === 0) {
      cp = [0.3, 0, -1.6];
      cry = Math.PI / 2;
      cam = {pos: V(-0.75, 1.0, -0.55), obj: V(0.3, 0.33, -1.8), fov: 42};
    } else if (fase === 1) {
      cp = [PUERTA_X + 0.45, 0, 0.18];
      cry = Math.PI;
      cam = {pos: V(-1.2, 1.0, 1.5), obj: V(PUERTA_X + 0.35, 0.4, 0.2), fov: 42};
    } else {
      cp = [MESA[0] - 0.92, 0, MESA[2] + 0.08];
      cry = 0;
      cam = {pos: V(0.3, 1.05, 1.3), obj: V(MESA[0] - 0.6, 0.45, MESA[2]), fov: 42};
    }
  } else if (tr === 'dientes') {
    cp = [0.3, 0, -0.3];
    cry = -1.2;
    c.dientes = Math.min(1, r(t, ev.crecer - 0.4, 0.6) * (1 - r(t, ev.ramas, 0.8)) + 0.15);
    c.rama = ventana(t, ev.pasto3 - 0.2, ev.cepillos + 0.3, 0.3);
    c.come = c.rama;
    cam = {pos: V(0.92, 0.5, 1.25), obj: V(0.43, 0.3, 0.03), fov: 34};
  } else {
    cp = [PILETA[0], 0.05, PILETA[2]];
    cry = -0.6;
    c.feliz = 1;
    const pj = r(t, ev.pajaro - 0.6, 0.8);
    extra = (
      <>
        <group position={[lerp(PILETA[0] + 1.6, PILETA[0] + 0.3, pj), lerp(1.4, 0.6, pj), PILETA[2] + lerp(0.6, 0.2, pj)]} rotation={[0, Math.PI - 0.4, 0]}>
          <Pajaro t={t} vuela={pj < 1 ? 1 : 0} />
        </group>
        {t > ev.cabeza - 0.3 && (
          <group position={[PILETA[0] + 0.25 + Math.sin(t * 0.8) * 0.05, 0.26, PILETA[2] + 0.38]} rotation={[0, -0.5, 0]} scale={r(t, ev.cabeza - 0.3, 0.4)}>
            <Pato t={t} />
          </group>
        )}
      </>
    );
    cam = poseCamara(
      t,
      [
        [ev.ahora - 0.2, [0.4, 1.3, 1.6], [PILETA[0], 0.4, PILETA[2]], 44],
        [ev.pajaro - 0.5, [-0.2, 1.05, 0.9], [PILETA[0] + 0.15, 0.6, PILETA[2]], 38],
      ],
      1.0,
    );
  }

  const luz = (
    <LucesSuaves
      area={enLag ? 4 : 4}
      centro={enLag ? [LAG, 0.3, 0] : [0, 0.5, -0.5]}
      dir={[-0.45, 1, 0.6]}
      sol={sol ? 1.6 : 1.2}
      cielo={sol ? 2.0 : 2.35}
      tono={sol ? '#ffe2b0' : '#fff4e2'}
    />
  );
  const enMano = tr === 'tio';

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {!enLag && <Patio t={t} pileta={pileta} marcas={marcas} />}
      {enLag && <Laguna t={t} />}
      {enLag &&
        manada > 0 &&
        MANADA.slice(0, manada === 2 ? 2 : MANADA.length).map((m, i) => (
          <group key={i} position={manada === 2 ? [LAG + (i ? -0.8 : 0.9), -0.24, i ? -0.3 : -0.6] : [LAG + m[0], m[1] + 0.15, m[2] - 0.6]} rotation={[0, m[3], 0]} scale={0.72}>
            <Capibara t={t + i * 0.9} nada={manada === 2 ? 1 : 0} echado={tr === 'familia' || rnd(i) > 0.5 ? 1 : 0} feliz={tr === 'familia' ? 1 : 0} come={manada === 1 && rnd(i + 2) > 0.6 ? 1 : 0} />
          </group>
        ))}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.6 ? 1 : 0} brazos={0.2} saluda={saluda} />
        </group>
      )}
      <group position={cp} rotation={[0, cry, 0]} scale={0.75}>
        <Capibara {...c} />
      </group>
      {sol && (
        <>
          {[0, 1, 2].map((i) => (
            <Sprite key={i} tex={texOndas()} pos={[cp[0] - 0.25 + i * 0.25, cp[1] + 0.85 + ((t * 0.25 + i * 0.1) % 0.2), cp[2]]} escala={[0.12, 0.2]} o={0.8} />
          ))}
        </>
      )}
      {(tr === 'muerde' && c.muerde) || (tr === 'tio' && false) ? <Sprite tex={texOndas()} pos={[cp[0] + 0.2, cp[1] + 0.8, cp[2]]} escala={[0.08, 0.14]} o={0.9} rot={-1.2} /> : null}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  capibara: (
    <g>
      <ellipse cx={44} cy={60} rx={30} ry={20} fill="#a8743f" stroke="#16171c" strokeWidth={4} />
      <rect x={58} y={30} width={30} height={30} rx={10} fill="#a8743f" stroke="#16171c" strokeWidth={4} />
      <rect x={80} y={38} width={8} height={14} rx={3} fill="#3b2a20" />
      <path d="M64 40 L72 40" stroke="#16171c" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  perroGrande: (
    <g>
      <ellipse cx={46} cy={58} rx={26} ry={18} fill="#c98a4a" stroke="#16171c" strokeWidth={4} />
      <circle cx={74} cy={40} r={14} fill="#c98a4a" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={66} cy={30} rx={6} ry={10} fill="#8a5634" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  cuadrada: <rect x={22} y={22} width={56} height={56} rx={14} fill="#a8743f" stroke="#16171c" strokeWidth={5} />,
  meh: (
    <g>
      <circle cx={50} cy={50} r={32} fill="#f2d27a" stroke="#16171c" strokeWidth={4} />
      <path d="M34 44 L44 44 M56 44 L66 44 M38 64 L62 64" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  pasto: (
    <g>
      {[30, 42, 54, 66].map((x, i) => (
        <path key={i} d={`M${x} 84 C${x - 6} 60 ${x + 4} 40 ${x - 2} 18`} fill="none" stroke="#6a9a40" strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  ),
  pielSeca: (
    <g>
      <rect x={16} y={22} width={68} height={56} rx={10} fill="#b98757" stroke="#16171c" strokeWidth={4} />
      <path d="M26 34 L40 46 L34 60 M54 30 L60 44 L74 50 M50 70 L62 60" stroke="#5a3418" strokeWidth={3} fill="none" />
    </g>
  ),
  pez: (
    <g>
      <path d="M20 50 C36 28 66 28 78 50 C66 72 36 72 20 50Z" fill="#7cc6d6" stroke="#16171c" strokeWidth={4} />
      <path d="M78 50 L92 36 L92 64Z" fill="#7cc6d6" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={34} cy={46} r={4} fill="#16171c" />
    </g>
  ),
  pileta: (
    <g>
      <ellipse cx={50} cy={58} rx={38} ry={20} fill="#5ab0e0" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={52} rx={30} ry={12} fill="#9fdaf0" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  echado: (
    <g>
      <ellipse cx={46} cy={66} rx={32} ry={14} fill="#a8743f" stroke="#16171c" strokeWidth={4} />
      <rect x={66} y={50} width={24} height={20} rx={8} fill="#a8743f" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  manada: (
    <g>
      {[
        [26, 60],
        [50, 50],
        [74, 60],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={14} ry={10} fill="#a8743f" stroke="#16171c" strokeWidth={3} />
          <rect x={x + 6} y={y - 12} width={10} height={10} rx={3} fill="#a8743f" stroke="#16171c" strokeWidth={2} />
        </g>
      ))}
    </g>
  ),
  dosPopo: (
    <g>
      <circle cx={30} cy={60} r={12} fill="#4a3020" stroke="#16171c" strokeWidth={3} />
      <circle cx={70} cy={60} r={14} fill="#7a8a3a" stroke="#16171c" strokeWidth={3} />
      <text x={50} y={36} fontSize={26} fontWeight={900} textAnchor="middle" fill="#16171c">2</text>
    </g>
  ),
  vitaminas: (
    <g>
      <rect x={30} y={24} width={40} height={60} rx={10} fill="#f2c84a" stroke="#16171c" strokeWidth={4} />
      <text x={50} y={64} fontSize={30} fontWeight={900} textAnchor="middle" fill="#16171c">V</text>
    </g>
  ),
  cerca: (
    <g>
      {[20, 40, 60, 80].map((x) => (
        <rect key={x} x={x - 7} y={24} width={14} height={60} fill="#c89463" stroke="#16171c" strokeWidth={3} />
      ))}
      <rect x={8} y={40} width={84} height={8} fill="#b07c4c" stroke="#16171c" strokeWidth={2} />
    </g>
  ),
  mesaPatio: (
    <g>
      <rect x={14} y={36} width={72} height={10} rx={3} fill="#e8e2d6" stroke="#16171c" strokeWidth={4} />
      <path d="M22 46 L22 82 M78 46 L78 82" stroke="#16171c" strokeWidth={5} />
    </g>
  ),
  dientes: (
    <g>
      <rect x={30} y={20} width={18} height={60} rx={4} fill="#fff8e6" stroke="#16171c" strokeWidth={4} />
      <rect x={52} y={20} width={18} height={60} rx={4} fill="#fff8e6" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  cepillo: (
    <g>
      <rect x={14} y={44} width={56} height={14} rx={6} fill="#5ab0e0" stroke="#16171c" strokeWidth={4} />
      <rect x={60} y={30} width={26} height={16} fill="#fff" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  pajaro: (
    <g>
      <ellipse cx={46} cy={56} rx={24} ry={18} fill="#f2c84a" stroke="#16171c" strokeWidth={4} />
      <circle cx={66} cy={40} r={12} fill="#f2c84a" stroke="#16171c" strokeWidth={4} />
      <path d="M76 40 L88 44 L76 48Z" fill="#e07a3a" stroke="#16171c" strokeWidth={2} />
      <circle cx={68} cy={38} r={2.5} fill="#16171c" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.venezuela - 0.05, 'hoja', 'Venezuela'],
  [ev.perro - 0.05, 'perroGrande', 'como un perro'],
  [ev.capibara - 0.05, 'capibara', 'capibara', 'ok', ev.capibara + 0.2],
  [ev.rincon - 0.05, 'casa', 'un rincón del patio'],
  [ev.reseca - 0.05, 'pielSeca', 'piel reseca'],
  [ev.pez - 0.05, 'pez', 'medio pez'],
  [ev.refrescarse - 0.05, 'agua', 'se refresca'],
  [ev.quema - 0.05, 'sol', 'se le quema la piel', 'no', ev.quema + 0.3],
  [ev.laguna - 0.15, 'pileta', 'su laguna', 'ok', ev.laguna + 0.1],
  [ev.echado - 0.05, 'echado', 'echado todo el día'],
  [ev.grupos - 0.05, 'manada', 'grupos de 10 o 20'],
  [ev.familia - 0.15, 'corazon', 'su familia', 'ok', ev.familia + 0.1],
  [ev.pasto2 - 0.05, 'pasto', 'pasto difícil'],
  [ev.blandito - 0.05, 'popo', 'uno blandito'],
  [ev.normal - 0.15, 'feliz', 'normal', 'ok', ev.normal + 0.1],
  [ev.cerca - 0.05, 'cerca', 'la cerca'],
  [ev.mesa - 0.05, 'mesaPatio', 'la mesa'],
  [ev.crecer - 0.05, 'dientes', 'nunca dejan de crecer'],
  [ev.cepillos - 0.15, 'cepillo', 'sus cepillos', 'ok', ev.cepillos + 0.1],
  [ev.pajaro - 0.05, 'pajaro', 'un pájaro'],
];
const DER: Ic[] = [
  [ev.roedor - 0.05, 'capibara', 'roedor'],
  [ev.cuadrada - 0.05, 'cuadrada', 'cara cuadrada'],
  [ev.importa - 0.05, 'meh', 'nada le importa'],
  [ev.felicidades + 0.3, '', ''],
  [ev.pasto - 0.05, 'pasto', 'pasto', 'ok', ev.listo],
  [ev.agrietada - 0.05, 'pielSeca', 'agrietada', 'no', ev.agrietada + 0.3],
  [ev.lagunas - 0.05, 'lago', 'ríos y lagunas'],
  [ev.esconderse - 0.05, 'esconder', 'se esconde'],
  [ev.pileta - 0.05, 'pileta', 'una pileta', 'ok', ev.entero],
  [ev.comer1 - 0.05, 'plato', 'sin comer', 'no', ev.comer1 + 0.3],
  [ev.deprime - 0.05, 'triste', 'solo se deprime', 'no', ev.deprime + 0.3],
  [ev.caca - 0.05, 'popo', 'su propia caca'],
  [ev.dos - 0.05, 'dosPopo', 'dos tipos de popó'],
  [ev.vitaminas - 0.05, 'vitaminas', 'lleno de vitaminas'],
  [ev.puerta - 0.05, 'puerta', 'la puerta'],
  [ev.ramas - 0.05, 'rama', 'pasto duro y ramas'],
  [ev.mundo - 0.4, 'corazon', 'amigo de todos'],
];

const ROJAS = new Set([
  'venezuela', 'roedor', 'perro', 'cuadrada', 'importa', 'felicidades', 'capibara', 'rincón', 'patio', 'pasto', 'listo', 'piel', 'reseca', 'agrietada', 'pez', 'ríos', 'lagunas', 'agua', 'refrescarse', 'esconderse', 'quema', 'pileta', 'entero', 'laguna',
  'triste', 'echado', 'comer', 'grupos', '10', '20', 'solo', 'deprime', 'familia', 'caca', 'difícil', 'digerir', 'popó', 'blandito', 'vitaminas', 'asqueroso', 'normal', 'muerde', 'cerca', 'puerta', 'mesa', 'dientes', 'crecer', 'duro', 'ramas', 'cepillos', 'feliz', 'pájaro', 'cabeza', 'mundo',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const CapibaraVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#a9dcf4, #e6f4fa 70%)'}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.mundo + 0.2} texto="MEDIO PEZ" sub="y amigo de todos" color="#4a9ad0" />
      <Audio src={staticFile('capibara/voz.wav')} />
      <Audio src={staticFile('capibara/musica.wav')} />
    </AbsoluteFill>
  );
};
