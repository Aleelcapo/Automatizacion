import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/fenec.json';
import {Camara, G, P, Pose, gradienteSuave, canvasTex, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texOndas} from './mascotas';
import {ConAcabado, Cuenco, LucesSuaves, Plano, PostAO, Tio2, cajaR, capsula, texArena, texParedPaneles, texPisoTablas, texTela, toro} from './acabado';
import {FUENTE} from '../serie/tema';

export const DURACION_FENEC = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  marruecos: T('marruecos'),
  zorrito: T('zorrito'),
  arena: T('arena', 1),
  orejas: T('orejas', 1),
  cabeza: T('cabeza…'),
  felicidades: T('felicidades'),
  fenec: T('fénec', 1),
  pones: T('pones'),
  camita: T('camita'),
  croquetas: T('croquetas', 1),
  gato: T('gato', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  noche: T('noche', 1),
  dormir: T('dormir'),
  corre: T('corre'),
  salta: T('salta'),
  chilla: T('chilla'),
  alarma: T('alarma'),
  es1: T('es', 1),
  desierto: T('desierto', 1),
  calor: T('calor', 1),
  cazar: T('cazar'),
  noche2: T('noche', 2),
  duermes: T('duermes'),
  trabajo: T('trabajo'),
  dia2: T('día', 2),
  pero2: T('pero', 2),
  sillon: T('sillón'),
  agujero: T('agujero'),
  macetas: T('macetas'),
  vacias: T('vacías'),
  es2: T('madrigueras') - 1.1,
  madrigueras: T('madrigueras'),
  cava: T('cava'),
  si2: T('si', 2),
  escarbar: T('escarbar'),
  escarba: T('escarba'),
  por: T('por'),
  cajon: T('cajón'),
  arena3: T('arena', 3),
  madriguera: T('madriguera'),
  pero3: T('pero', 3),
  invierno: T('invierno'),
  temblando: T('temblando'),
  bolita: T('bolita'),
  es3: T('orejas', 2) - 0.4,
  orejas2: T('orejas', 2),
  oir: T('oír'),
  radiadores: T('radiadores'),
  sueltan: T('sueltan'),
  desierto2: T('desierto', 2),
  salva: T('salva…'),
  pero4: T('pero', 4),
  fria: T('fría'),
  congela: T('congela'),
  pero5: T('pero', 5),
  croquetas2: T('croquetas', 2),
  engorda: T('engorda'),
  enferma: T('enferma'),
  es4: T('naturaleza') - 0.4,
  insectos: T('insectos'),
  lagartijas: T('lagartijas'),
  huevos: T('huevos'),
  fruta: T('fruta'),
  proteina: T('proteína'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  cuidado: T('cuidado'),
  puerta: T('puerta'),
  escapa: T('escapa'),
  moto: T('moto'),
};

// ---------- fénec ----------
const ARENA = '#f1d2a0';
const CREMA = '#fff4e4';
const ROSA = '#f2a7a0';
const OSC = '#3b2a22';

const geoOreja = G('fenOreja', () => {
  const g = new THREE.ConeGeometry(0.068, 0.2, 32, 8);
  g.translate(0, 0.1, 0);
  return g;
});
const geoCola = G('fenCola', () =>
  tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.08, -0.03, 0), new THREE.Vector3(-0.17, -0.07, 0), new THREE.Vector3(-0.25, -0.06, 0)], (u) => 0.022 + 0.035 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.85), 40, 18),
);
const geoPunta = G('fenPunta', () => tuboAhusado([new THREE.Vector3(-0.2, -0.065, 0), new THREE.Vector3(-0.25, -0.06, 0), new THREE.Vector3(-0.29, -0.05, 0)], (u) => 0.034 * Math.cos(u * Math.PI * 0.5) + 0.004, 16, 18));

const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.round(Math.max(0, Math.min(1, k)) * 10) / 10).getHexString();
export const Fenec: React.FC<{
  t: number;
  anda?: number;
  vel?: number;
  sentado?: number;
  chilla?: number;
  tiembla?: number;
  jadea?: number;
  mira?: number;
  gordo?: number;
  calor?: number;
  cava?: number;
  triste?: number;
}> = ({t, anda = 0, vel = 10, sentado = 0, chilla = 0, tiembla = 0, jadea = 0, mira = 0, gordo = 0, calor = 0, cava = 0, triste = 0}) => {
  const ciclo = t * vel;
  const orejaFuera = calor >= 0 ? mezcla(ARENA, '#f7a070', calor) : mezcla(ARENA, '#e4edf6', -calor);
  const orejaDentro = calor >= 0 ? mezcla(ROSA, '#ff4a2e', calor) : mezcla(ROSA, '#b9d6ff', -calor);
  const g = Math.round(gordo * 10) / 10;
  const temb = tiembla * Math.sin(t * 60) * 0.006;
  const resp = Math.sin(t * (jadea > 0 ? 16 : 2.5)) * (0.004 + jadea * 0.006);
  const bote = anda * Math.abs(Math.sin(ciclo)) * 0.02;
  const pata = (fase: number) => Math.sin(ciclo + fase) * 0.7 * anda;
  return (
    <group position={[temb, bote, 0]} rotation={[0, 0, -0.3 * cava]}>
      <group rotation={[0, 0, sentado * 0.55]} position={[0, sentado * 0.03, 0]}>
        {/* cuerpo */}
        <P geo={esf(0.1, 36)} color={ARENA} position={[0, 0.17 + g * 0.02, 0]} scale={[1.45 + g * 0.3, 0.95 + g * 0.4 + resp * 4, 0.92 + g * 0.5]} />
        <P geo={esf(0.08, 28)} color={CREMA} position={[0.06, 0.15 + g * 0.01, 0]} scale={[1.1 + g * 0.3, 0.95 + g * 0.4, 0.85 + g * 0.5]} silueta={0} />
        {/* patas traseras */}
        {[-1, 1].map((s) => (
          <group key={s} position={[-0.075, 0.13, s * 0.05]} rotation={[0, 0, pata(s > 0 ? Math.PI : 0) + sentado * -1.3]}>
            <P geo={esf(0.045, 20)} color={ARENA} position={[0, 0, 0]} scale={[1, 1.15, 0.8]} />
            <P geo={capsula(0.018, 0.08)} color={ARENA} position={[0, -0.07, 0]} />
            <P geo={esf(0.022, 14)} color={CREMA} position={[0.012, -0.12, 0]} scale={[1.4, 0.7, 1]} />
          </group>
        ))}
        {/* cola */}
        <group position={[-0.14, 0.18, 0]} rotation={[Math.sin(t * 3) * 0.15 + anda * Math.sin(ciclo) * 0.2, 0, 0.25 - sentado * 0.9]}>
          <P geo={geoCola} color={ARENA} />
          <P geo={geoPunta} color={OSC} silueta={0} />
        </group>
      </group>
      {/* patas delanteras */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.08 - sentado * 0.02, 0.13 + sentado * 0.04, s * (0.045 + g * 0.02)]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) - sentado * 0.15 + cava * (0.7 + Math.sin(t * 28 + (s > 0 ? 0 : Math.PI)) * 0.8)]}>
          <P geo={capsula(0.021, 0.085)} color={ARENA} position={[0, -0.06, 0]} />
          <P geo={esf(0.024, 14)} color={CREMA} position={[0.01, -0.115, 0]} scale={[1.4, 0.7, 1]} />
        </group>
      ))}
      {/* cabeza */}
      <group position={[0.15 - sentado * 0.04, 0.28 + sentado * 0.09 + resp, 0]} rotation={[mira * 0.3, mira * 0.5, Math.sin(t * 1.3) * 0.04 - triste * 0.3]}>
        <P geo={esf(0.082, 40)} color={ARENA} scale={[1, 0.95, 1.08]} />
        <P geo={esf(0.05, 24)} color={CREMA} position={[0.03, -0.03, 0]} scale={[1.05, 0.8, 1.15]} silueta={0} />
        {/* hocico */}
        <P geo={esf(0.042, 24)} color={CREMA} position={[0.08, -0.026, 0]} scale={[1.45, 0.72, 0.85]} />
        <P geo={esf(0.014, 14)} color="#1d1714" position={[0.139, -0.016, 0]} scale={[1, 0.8, 1.2]} />
        {/* boca */}
        {chilla > 0.05 && <P geo={esf(0.022, 14)} color="#7a2f34" position={[0.1, -0.045, 0]} scale={[1, chilla * 1.1, 1]} silueta={0} />}
        {jadea > 0.05 && <P geo={capsula(0.01, 0.02)} color="#e46f78" position={[0.1, -0.05 - Math.abs(Math.sin(t * 16)) * 0.005, 0]} rotation={[0, 0, 0.4]} silueta={0} />}
        {/* ojos */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.06, 0.018, s * 0.048]} rotation={[0, s * -0.55, 0]}>
            <P geo={esf(0.027, 24)} color="#1b1412" scale={[0.6, 1.05, 1.05]} silueta={0.6} />
            <P geo={esf(0.008, 10)} color="#ffffff" position={[0.014, 0.01, s * 0.004]} silueta={0} sombra={false} />
            <P geo={esf(0.004, 8)} color="#ffffff" position={[0.015, -0.008, s * -0.006]} silueta={0} sombra={false} />
          </group>
        ))}
        {/* orejas gigantes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[-0.015, 0.045, s * 0.05]} rotation={[s * (0.62 + tiembla * 0.4 + triste * 0.5), 0, -0.12 + Math.sin(t * 2 + s) * 0.03 + triste * 0.5]}>
            <P geo={geoOreja} color={orejaFuera} scale={[0.42, 1, 1]} />
            <P geo={geoOreja} color={orejaDentro} position={[0.012, 0.012, 0]} scale={[0.3, 0.86, 0.78]} silueta={0} />
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------- sala ----------
const texVentana = () =>
  canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#9fd0f0');
    gr.addColorStop(0.6, '#d6eefa');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#8cc46a';
    g.beginPath();
    g.ellipse(80, 260, 160, 70, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#76b25a';
    g.beginPath();
    g.ellipse(220, 270, 140, 80, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.85;
    for (const [x, y, w] of [
      [60, 60, 40],
      [180, 40, 30],
    ]) {
      g.beginPath();
      g.ellipse(x, y, w, w * 0.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
let _tv: THREE.CanvasTexture | null = null;
let _tvN: THREE.CanvasTexture | null = null;
const texVentanaNoche = () =>
  canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#1b2350');
    gr.addColorStop(1, '#3a4a86');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#fff6d6';
    g.beginPath();
    g.arc(180, 70, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2a3870';
    g.beginPath();
    g.arc(192, 62, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    for (let i = 0; i < 20; i++) g.fillRect(rnd(i) * 256, rnd(i + 30) * 150, 2, 2);
  });
let _tvI: THREE.CanvasTexture | null = null;
const texVentanaNieve = () =>
  canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#b9c7d8');
    gr.addColorStop(1, '#e6edf5');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(80, 250, 170, 70, 0, 0, Math.PI * 2);
    g.ellipse(220, 262, 140, 70, 0, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 60; i++) {
      g.beginPath();
      g.arc(rnd(i) * 256, rnd(i + 50) * 220, 2 + rnd(i + 9) * 3, 0, Math.PI * 2);
      g.fill();
    }
  });
let _bolsa: THREE.CanvasTexture | null = null;
const texBolsaGato = () =>
  (_bolsa ??= canvasTex(256, 256, (g) => {
    g.fillStyle = '#5aa0d8';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(128, 120, 60, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f0a040';
    g.beginPath();
    g.arc(128, 125, 44, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(92, 100);
    g.lineTo(98, 62);
    g.lineTo(118, 88);
    g.moveTo(164, 100);
    g.lineTo(158, 62);
    g.lineTo(138, 88);
    g.fill();
    g.fillStyle = '#2a2220';
    g.beginPath();
    g.arc(112, 120, 6, 0, Math.PI * 2);
    g.arc(144, 120, 6, 0, Math.PI * 2);
    g.fill();
    g.font = 'bold 44px sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.fillText('GATO', 128, 226);
  }));

const Planta: React.FC<{vacia?: boolean}> = ({vacia}) => (
  <group>
    <P geo={cil(0.17, 0.12, 0.32, 32)} color="#d9805a" position={[0, 0.16, 0]} />
    <P geo={toro(0.165, 0.025)} color="#c9704c" position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} />
    {vacia && (
      <>
        <P geo={cil(0.15, 0.15, 0.01, 32)} color="#4a3020" position={[0, 0.2, 0]} silueta={0} linea={0} />
        {Array.from({length: 7}, (_, i) => (
          <P key={i} geo={esf(0.08, 16)} color={i % 2 ? '#6b4a30' : '#5a3d28'} position={[0.25 + rnd(i) * 0.5, 0.0, 0.15 + rnd(i + 4) * 0.45]} scale={[1.3, 0.35, 1]} />
        ))}
        <group position={[0.55, 0.05, 0.35]} rotation={[0, 0.6, 1.4]}>
          {[0, 1, 2].map((i) => (
            <P key={i} geo={esf(0.08, 14)} color="#5fa35a" position={[0, 0.15, 0]} rotation={[0, (i * 2) / 3 * Math.PI, 0.5]} scale={[0.45, 1.4, 0.2]} />
          ))}
        </group>
      </>
    )}
    {!vacia && Array.from({length: 9}, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return (
        <group key={i} position={[0, 0.3, 0]} rotation={[Math.cos(a) * 0.5, a, Math.sin(a) * 0.5]}>
          <P geo={esf(0.09, 18)} color={i % 2 ? '#5fa35a' : '#4e9150'} position={[0, 0.25, 0]} scale={[0.5, 1.6, 0.2]} />
        </group>
      );
    })}
  </group>
);

const Sofa: React.FC<{roto?: boolean}> = ({roto}) => (
  <group>
    {roto && (
      <group position={[0.37, 0.568, 0.12]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.14, 32]} />
          <meshBasicMaterial color="#5a3a1c" />
        </mesh>
        {Array.from({length: 9}, (_, i) => (
          <P key={i} geo={esf(0.045, 14)} color="#fbf7ee" position={[Math.cos(i * 2.4) * (0.13 + rnd(i) * 0.12), 0.02 + rnd(i + 2) * 0.03, Math.sin(i * 2.4) * (0.1 + rnd(i) * 0.15)]} scale={[1, 0.7, 1]} />
        ))}
      </group>
    )}
    <P geo={cajaR(1.7, 0.36, 0.8, 0.1)} color="#e2a24e" position={[0, 0.26, 0]} />
    <P geo={cajaR(1.7, 0.55, 0.24, 0.1)} color="#e2a24e" position={[0, 0.62, -0.3]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.24, 0.55, 0.8, 0.1)} color="#d89540" position={[s * 0.85, 0.42, 0]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.72, 0.13, 0.6, 0.06)} color="#efb866" position={[s * 0.37, 0.5, 0.06]} />
    ))}
    <P geo={cajaR(0.34, 0.3, 0.12, 0.06)} color="#f4e4c8" position={[-0.45, 0.72, -0.12]} rotation={[-0.2, 0.2, 0.1]} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cil(0.03, 0.022, 0.1, 12)} color="#6b4a2b" position={[sx * 0.85, 0.05, sz * 0.32]} />))}
  </group>
);

const Mesita: React.FC<{t: number; suena: number}> = ({t, suena}) => {
  const sac = suena * Math.sin(t * 70) * 0.06;
  return (
    <group>
      <P geo={cajaR(0.5, 0.06, 0.4, 0.025)} color="#a8744a" position={[0, 0.5, 0]} />
      <P geo={cajaR(0.46, 0.22, 0.36, 0.03)} color="#b98258" position={[0, 0.36, 0]} />
      <P geo={esf(0.018, 10)} color="#e9d2a0" position={[0, 0.36, 0.185]} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cil(0.022, 0.018, 0.25, 12)} color="#8a5c38" position={[sx * 0.2, 0.125, sz * 0.15]} />))}
      {/* despertador */}
      <group position={[0.08, 0.53, 0.05]} rotation={[0, -0.4, sac]}>
        <P geo={cil(0.07, 0.07, 0.05, 32)} color="#e0453a" position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={cil(0.058, 0.058, 0.01, 32)} color="#fff9ee" position={[0, 0.075, 0.026]} rotation={[Math.PI / 2, 0, 0]} silueta={0} />
        <P geo={cajaR(0.006, 0.04, 0.004, 0.002)} color="#2a2220" position={[0, 0.09, 0.033]} linea={0} silueta={0} />
        <P geo={cajaR(0.03, 0.006, 0.004, 0.002)} color="#2a2220" position={[0.013, 0.075, 0.033]} linea={0} silueta={0} />
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.028, 16)} color="#f0c040" position={[s * 0.045, 0.15, 0]} scale={[1, 0.6, 1]} />
        ))}
        {[-1, 1].map((s) => (
          <P key={s} geo={capsula(0.008, 0.03)} color="#2a2220" position={[s * 0.04, 0.015, 0]} rotation={[0, 0, s * 0.5]} />
        ))}
      </group>
      {/* lámpara */}
      <group position={[-0.12, 0.53, -0.05]}>
        <P geo={cil(0.06, 0.07, 0.03, 24)} color="#f4efe6" position={[0, 0.015, 0]} />
        <P geo={cil(0.012, 0.012, 0.24, 12)} color="#c9a46a" position={[0, 0.14, 0]} />
        <P geo={cil(0.07, 0.12, 0.14, 32, )} color="#fbe6b8" position={[0, 0.3, 0]} />
      </group>
    </group>
  );
};

export const CAMA: [number, number, number] = [1.25, 0, -0.85];
const Camita: React.FC = () => (
  <group>
    <P geo={cil(0.3, 0.31, 0.05, 40)} color="#7fb6c8" position={[0, 0.025, 0]} />
    <P geo={toro(0.25, 0.075)} color="#8cc3d4" position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={cil(0.22, 0.22, 0.06, 40)} color="#f2ece0" position={[0, 0.07, 0]} />
  </group>
);

export const CAJON: [number, number, number] = [0.05, 0, -1.2];
export const Cajon: React.FC = () => (
  <group>
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.95, 0.16, 0.05, 0.015)} color="#c8935e" position={[0, 0.08, s * 0.33]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.05, 0.16, 0.7, 0.015)} color="#b9844f" position={[s * 0.45, 0.08, 0]} />
    ))}
    <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[0.86, 0.62]} />
      <meshToonMaterial map={texArena()} color="#ffffff" gradientMap={gradienteSuave()} />
    </mesh>
    <P geo={esf(0.12, 20)} color="#efc58a" position={[0.22, 0.1, -0.1]} scale={[1.3, 0.5, 1]} silueta={0.8} linea={0} />
  </group>
);
const Puerta: React.FC<{abre: number}> = ({abre}) => (
  <group position={[-3.39, 0, 0.6]}>
    <mesh position={[0.005, 1.0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[0.86, 1.96]} />
      <meshBasicMaterial color="#bfe4a8" toneMapped={false} />
    </mesh>
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.06, 2.06, 0.07, 0.015)} color="#f6f2ea" position={[0.02, 1.03, s * 0.47]} />
    ))}
    <P geo={cajaR(0.06, 0.07, 1.0, 0.015)} color="#f6f2ea" position={[0.02, 2.04, 0]} />
    <group position={[0.04, 0, -0.43]} rotation={[0, -abre * 1.3, 0]}>
      <P geo={cajaR(0.045, 1.96, 0.86, 0.02)} color="#9c6b48" position={[0, 0.98, 0.43]} />
      {[0.55, 1.4].map((y) => (
        <P key={y} geo={cajaR(0.01, 0.55, 0.62, 0.01)} color="#a8774f" position={[0.025, y, 0.43]} />
      ))}
      <P geo={esf(0.035, 14)} color="#e7c35a" position={[0.06, 1.0, 0.78]} />
    </group>
  </group>
);

export type EstadoSala = {roto?: boolean; vacia?: boolean; cajon?: boolean; ventana?: 'dia' | 'noche' | 'nieve'; puerta?: number; bichos?: boolean};
export const Sala: React.FC<{t: number; noche: number; e?: EstadoSala; suena?: number; sinCama?: boolean; sinComida?: boolean}> = ({t, noche, e = {}, suena = 0, sinCama, sinComida}) => {
  _tv ??= texVentana();
  _tvN ??= texVentanaNoche();
  _tvI ??= texVentanaNieve();
  const vent = e.ventana ?? (noche > 0.5 ? 'noche' : 'dia');
  return (
    <group>
      <Plano w={14} h={10} tex={texPisoTablas()} rotation={[-Math.PI / 2, 0, 0]} />
      <Plano w={14} h={4} tex={texParedPaneles('#cdd6de', [14, 1])} position={[0, 2, -2]} />
      <Plano w={10} h={4} tex={texParedPaneles('#c6d0d9', [10, 1])} position={[-3.4, 2, 3]} rotation={[0, Math.PI / 2, 0]} />
      {/* zócalo */}
      <P geo={cajaR(14, 0.12, 0.04, 0.015)} color="#f1ece4" position={[0, 0.06, -1.98]} linea={0} />
      {/* ventana */}
      <group position={[0.6, 1.75, -1.97]}>
        <P geo={cajaR(1.3, 1.1, 0.08, 0.03)} color="#f6f2ea" />
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.12, 0.92]} />
          <meshBasicMaterial map={vent === 'noche' ? _tvN : vent === 'nieve' ? _tvI : _tv} toneMapped={false} />
        </mesh>
        <P geo={cajaR(0.04, 0.95, 0.04, 0.01)} color="#f6f2ea" position={[0, 0, 0.06]} />
        <P geo={cajaR(1.15, 0.04, 0.04, 0.01)} color="#f6f2ea" position={[0, 0, 0.06]} />
        <P geo={cajaR(1.45, 0.06, 0.18, 0.02)} color="#f6f2ea" position={[0, -0.58, 0.08]} />
      </group>
      {/* cuadro */}
      <group position={[-1.6, 1.95, -1.97]}>
        <P geo={cajaR(0.6, 0.45, 0.04, 0.015)} color="#7a5232" />
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.52, 0.37]} />
          <meshToonMaterial color="#f2c98a" gradientMap={gradienteSuave()} />
        </mesh>
        <P geo={esf(0.08, 20)} color="#e0784a" position={[0.1, 0.05, 0.03]} scale={[1, 1, 0.2]} silueta={0} />
        <P geo={cajaR(0.5, 0.08, 0.01, 0.004)} color="#d9a05e" position={[0, -0.12, 0.03]} silueta={0} linea={0} />
      </group>
      <group position={[-1.6, 0, -1.5]}>
        <Sofa roto={e.roto} />
      </group>
      <group position={[-2.85, 0, -1.55]}>
        <Planta vacia={e.vacia} />
      </group>
      {e.cajon && (
        <group position={CAJON}>
          <Cajon />
        </group>
      )}
      <Puerta abre={e.puerta ?? 0} />
      {/* alfombra */}
      <P geo={cajaR(2.4, 0.02, 1.6, 0.01)} color="#ffffff" mapa={texTela('#f3e7d2', '#e8b98a', 'huellas', [3, 2])} position={[1.0, 0.01, -0.5]} linea={0} silueta={0.5} />
      <group position={[2.35, 0, -1.55]} rotation={[0, -0.3, 0]}>
        <Mesita t={t} suena={suena} />
      </group>
      {!sinCama && (
        <group position={CAMA}>
          <Camita />
        </group>
      )}
      {/* comida de gato */}
      {!sinComida && (
        <>
          <group position={[1.75, 0.02, -0.45]}>
            {e.bichos ? <Cuenco comida="#6f7a3a" n={8} /> : <Cuenco />}
          </group>
          <group position={[2.0, 0, -0.8]} rotation={[0, -0.6, 0]}>
            <P geo={cajaR(0.22, 0.32, 0.1, 0.03)} color="#ffffff" mapa={texBolsaGato()} position={[0, 0.16, 0]} />
          </group>
        </>
      )}
    </group>
  );
};

// ---------- desierto ----------
export const DES = 40;
const geoDunas = G('dunas', () => {
  const g = new THREE.PlaneGeometry(60, 60, 160, 160);
  g.rotateX(-Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const d = Math.max(0, -z - 1.5);
    const y = Math.sin(x * 0.35 + z * 0.2) * 0.5 * Math.min(1, d / 3) + Math.sin(x * 0.12 - z * 0.25 + 1) * 1.6 * Math.min(1, d / 6) + Math.max(0, Math.sin(x * 0.9) * 0.12) * Math.min(1, d);
    p.setY(i, y);
  }
  g.computeVertexNormals();
  return g;
});
export const Desierto: React.FC<{t: number; noche: number; sinMadriguera?: boolean}> = ({t, noche, sinMadriguera}) => (
  <group position={[DES, 0, 0]}>
    <mesh geometry={geoDunas} receiveShadow>
      <meshToonMaterial map={texArena()} color="#ffffff" gradientMap={gradienteSuave()} />
    </mesh>
    {/* duna con madriguera */}
    {!sinMadriguera && (
      <>
        <P geo={esf(1, 48)} color="#efc58a" position={[-0.6, -0.55, -0.6]} scale={[1.6, 0.9, 1.2]} silueta={1.4} linea={0} />
        <mesh position={[-0.2, 0.18, 0.34]} rotation={[-0.35, 0.25, 0]}>
          <circleGeometry args={[0.17, 40]} />
          <meshBasicMaterial color="#5a3a22" />
        </mesh>
      </>
    )}
    {/* piedras y arbusto seco */}
    {[
      [1.2, -0.4, 0.14],
      [1.45, -0.2, 0.08],
      [-1.8, 0.4, 0.1],
    ].map(([x, z, s], i) => (
      <P key={i} geo={esf(1, 20)} color="#c99a6a" position={[x, s * 0.4, z]} scale={[s * 1.4, s * 0.8, s]} />
    ))}
    {Array.from({length: 7}, (_, i) => (
      <P key={i} geo={capsula(0.012, 0.25)} color="#a07a4a" position={[1.0 + Math.cos(i) * 0.05, 0.12, -0.9]} rotation={[Math.cos(i * 2) * 0.6, 0, Math.sin(i * 2) * 0.6]} />
    ))}
    {/* sol o luna */}
    <mesh position={[2.5, 4.2, -12]}>
      <circleGeometry args={[1.1, 48]} />
      <meshBasicMaterial color={noche > 0.5 ? '#fff4d0' : '#ffe48a'} toneMapped={false} />
    </mesh>
    {noche < 0.5 &&
      [0, 1, 2].map((i) => <Sprite key={i} tex={texOndas()} pos={[-0.6 + i * 0.6, 0.6 + ((t * 0.3 + i * 0.3) % 0.6), 0.3]} escala={[0.25, 0.4]} o={0.5} rot={Math.PI / 2} />)}
  </group>
);

// ---------- comida del desierto ----------
export const Grillo: React.FC<{t: number}> = ({t}) => (
  <group>
    <P geo={capsula(0.018, 0.05)} color="#5d6b2e" position={[0, 0.025, 0]} rotation={[0, 0, Math.PI / 2]} />
    <P geo={esf(0.016, 12)} color="#4c5826" position={[0.04, 0.03, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={capsula(0.004, 0.07)} color="#4c5826" position={[-0.02, 0.05, s * 0.018]} rotation={[s * 0.3, 0, -0.9 + Math.sin(t * 20) * 0.1]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={s} geo={capsula(0.002, 0.06)} color="#3a4420" position={[0.07, 0.06, s * 0.012]} rotation={[s * 0.4, 0, -0.8]} silueta={0.5} />
    ))}
  </group>
);
const Lagartija: React.FC<{t: number}> = ({t}) => (
  <group rotation={[0, Math.sin(t * 3) * 0.2, 0]}>
    <P geo={G('lagCuerpo', () => tuboAhusado([new THREE.Vector3(0.08, 0.02, 0), new THREE.Vector3(0, 0.02, 0.01), new THREE.Vector3(-0.08, 0.015, -0.02), new THREE.Vector3(-0.17, 0.01, 0.02)], (u) => 0.022 * (1 - u * 0.85) + 0.002, 30, 12))} color="#7fb34a" />
    <P geo={esf(0.022, 14)} color="#7fb34a" position={[0.09, 0.025, 0]} scale={[1.4, 0.8, 1]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.005, 8)} color="#1b1412" position={[0.1, 0.035, s * 0.015]} silueta={0} />
    ))}
    {[0.04, -0.04].map((x) => [-1, 1].map((s) => <P key={`${x}${s}`} geo={capsula(0.006, 0.025)} color="#6a9a3c" position={[x, 0.01, s * 0.025]} rotation={[s * 1.2, 0, 0]} />))}
  </group>
);
const Huevos: React.FC = () => (
  <group>
    {[
      [0, 0],
      [0.05, 0.03],
      [-0.02, 0.05],
    ].map(([x, z], i) => (
      <P key={i} geo={esf(0.028, 18)} color={i === 1 ? '#f3e6cf' : '#fbf6ea'} position={[x, 0.03, z]} scale={[0.85, 1.15, 0.85]} />
    ))}
  </group>
);
const Datiles: React.FC = () => (
  <group>
    {[0, 1, 2, 3].map((i) => (
      <P key={i} geo={esf(0.02, 14)} color="#8a4a2a" position={[i * 0.03 - 0.045, 0.018, rnd(i) * 0.03]} rotation={[0, i, 0]} scale={[1.5, 0.9, 0.9]} />
    ))}
  </group>
);
/** Partículas que salen volando (arena, relleno). */
export const Chorro: React.FC<{t: number; o: [number, number, number]; color: string; dir?: number; n?: number; r0?: number}> = ({t, o, color, dir = -1, n = 14, r0 = 0.014}) => (
  <group position={o}>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 1.6 + rnd(i)) % 1;
      const vx = dir * (0.25 + rnd(i + 3) * 0.35);
      const vz = (rnd(i + 7) - 0.5) * 0.3;
      return <P key={i} geo={esf(r0 * (0.7 + rnd(i + 1) * 0.6), 8)} color={color} position={[vx * u, 0.35 * u - 0.6 * u * u + 0.02, vz * u]} silueta={0.6} sombra={false} />;
    })}
  </group>
);

// ---------- escena ----------
const TIO_X = -0.55;
type Tramo = 'tio' | 'cama' | 'nocheSala' | 'des' | 'roto' | 'desCava' | 'escarba' | 'cajon' | 'invierno' | 'orejas' | 'desCalor' | 'fria' | 'gordo' | 'desComida' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cama';
  if (t < ev.es1 - 0.25) return 'nocheSala';
  if (t < ev.pero2 - 0.15) return 'des';
  if (t < ev.es2 - 0.2) return 'roto';
  if (t < ev.si2 - 0.2) return 'desCava';
  if (t < ev.por - 0.2) return 'escarba';
  if (t < ev.pero3 - 0.2) return 'cajon';
  if (t < ev.es3 - 0.2) return 'invierno';
  if (t < ev.desierto2 - 0.45) return 'orejas';
  if (t < ev.pero4 - 0.1) return 'desCalor';
  if (t < ev.pero5 - 0.2) return 'fria';
  if (t < ev.es4 - 0.2) return 'gordo';
  if (t < ev.ahora - 0.2) return 'desComida';
  return 'final';
};
const ES_DES = new Set<Tramo>(['des', 'desCava', 'desCalor', 'desComida']);
const ES_FRIO = new Set<Tramo>(['invierno', 'fria']);

const Escena: React.FC<{t: number}> = ({t}) => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const tr = tramo(t);
  const enDes = ES_DES.has(tr);
  const frio = ES_FRIO.has(tr);
  const conTio = tr === 'tio';
  const nocheSala = tr === 'nocheSala';
  const nocheDes = tr === 'des' ? r(t, ev.cazar - 0.3, 0.6) : 0;
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const t2 = t > ev.pero2 - 0.2;
  const estado: EstadoSala = {
    roto: t2,
    vacia: t2,
    cajon: t > ev.por - 0.2,
    ventana: nocheSala ? 'noche' : frio ? 'nieve' : 'dia',
    puerta: tr === 'final' ? r(t, ev.cuidado - 0.2, 0.6) : 0,
    bichos: tr === 'final',
  };

  // ---- fénec
  let fp: [number, number, number] = [CAMA[0], 0.09, CAMA[2]];
  let fry = -0.9;
  const f: React.ComponentProps<typeof Fenec> = {t, sentado: 1};
  let salto = 0;
  let visible = true;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let chorro: React.ReactNode = null;
  let ondasCalor = 0;
  let copos = 0;

  if (tr === 'tio') {
    const ff = V(TIO_X + 0.05, 1.72, 0.7);
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        [ev.zorrito - 0.5, [ff.x + 0.3, ff.y + 0.02, ff.z + 1.05], [ff.x, ff.y - 0.08, ff.z], 30],
        [ev.orejas - 0.45, [ff.x + 0.18, ff.y + 0.2, ff.z + 0.85], [ff.x, ff.y + 0.06, ff.z], 30],
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
  } else if (tr === 'cama') {
    const k = r(t, ev.pones - 0.3, 3);
    cam = {pos: V(lerp(1.6, 1.7, k), lerp(1.05, 0.9, k), lerp(1.3, 1.05, k)), obj: V(1.5, 0.15, -0.7), fov: 38};
  } else if (tr === 'nocheSala') {
    const u = cl01((t - ev.corre + 0.2) / (ev.salta - ev.corre));
    if (t > ev.corre - 0.2 && t < ev.salta - 0.1) {
      const a = u * Math.PI * 2.2 + Math.PI * 0.6;
      fp = [1.0 + Math.cos(a) * 0.62, 0.02, -0.5 + Math.sin(a) * 0.42];
      fry = -a - Math.PI / 2 + Math.PI;
      f.anda = 1;
      f.vel = 16;
      f.sentado = 0;
    } else if (t >= ev.salta - 0.1) {
      fp = [1.0 + Math.cos(Math.PI * 2.8) * 0.62, 0.02, -0.5 + Math.sin(Math.PI * 2.8) * 0.42];
      fry = -0.6;
      f.sentado = t > ev.chilla - 0.15 ? 1 : 0;
      salto = t < ev.chilla - 0.15 ? Math.abs(Math.sin((t - ev.salta) * 7)) * 0.3 : 0;
    }
    f.chilla = t > ev.chilla - 0.1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 0;
    const k = r(t, ev.pero1, 4.6);
    const sigue = t > ev.corre - 0.2 ? V(fp[0], 0.2, fp[2]) : V(1.2, 0.25, -0.8);
    cam = {pos: V(lerp(0.8, 0.9, k), lerp(1.1, 0.95, k), lerp(1.9, 1.5, k)), obj: V(lerp(1.15, sigue.x, 0.45), lerp(0.35, 0.25, k), lerp(-0.7, sigue.z, 0.45)), fov: 42};
  } else if (tr === 'des') {
    if (nocheDes < 0.5) {
      fp = [DES - 0.05, 0, 0.45];
      fry = -0.9;
      f.jadea = 1;
      const k = r(t, ev.es1, 4.5);
      cam = {pos: V(DES + lerp(0.9, 0.55, k), lerp(0.6, 0.4, k), lerp(2.3, 1.45, k)), obj: V(DES - 0.2, lerp(0.45, 0.28, k), 0.15), fov: 38};
    } else {
      const u = r(t, ev.cazar, ev.trabajo + 0.4 - ev.cazar);
      fp = [DES - 1.1 + u * 1.5, 0, 0.55];
      fry = 0;
      f.anda = u > 0 && u < 1 ? 1 : 0;
      f.sentado = u >= 1 ? 1 : 0;
      f.vel = 12;
      if (u >= 1) fry = -0.7;
      cam = {pos: V(fp[0] + 0.35, 0.5, 1.75), obj: V(fp[0] + 0.05, 0.25, 0.5), fov: 38};
    }
  } else if (tr === 'roto') {
    fp = [-1.23, 0.57, -1.38];
    fry = -1.07;
    f.mira = Math.sin(t * 2) * 0.3;
    cam = poseCamara(
      t,
      [
        [ev.pero2 - 0.2, [-0.85, 1.05, 0.0], [-1.25, 0.6, -1.4], 36],
        [ev.macetas - 0.35, [-2.2, 0.85, -0.1], [-2.55, 0.15, -1.35], 38],
      ],
      0.9,
    );
  } else if (tr === 'desCava') {
    fp = [DES - 0.35, 0, 0.55];
    fry = Math.PI + 0.3;
    f.sentado = 0;
    f.cava = 1;
    chorro = <Chorro t={t} o={[DES - 0.4, 0.02, 0.53]} color="#e9bf82" dir={1} />;
    cam = {pos: V(DES - 0.3, 0.42, 1.6), obj: V(DES - 0.38, 0.2, 0.5), fov: 38};
  } else if (tr === 'escarba') {
    fp = [-1.05, 0, -0.95];
    fry = Math.PI / 2 + 0.45;
    f.sentado = 0;
    f.cava = 1;
    chorro = <Chorro t={t} o={[-1.05, 0.15, -1.08]} color="#fbf7ee" dir={-1} r0={0.022} />;
    cam = {pos: V(-0.25, 0.7, -0.55), obj: V(-1.05, 0.22, -1.0), fov: 38};
  } else if (tr === 'cajon') {
    const listo = t > ev.madriguera - 0.4;
    fp = [CAJON[0] - 0.1, 0.12, CAJON[2] + 0.05];
    fry = listo ? -1.0 : 0.3;
    f.sentado = listo ? 1 : 0;
    f.cava = listo ? 0 : 1;
    if (!listo) chorro = <Chorro t={t} o={[fp[0] - 0.05, 0.14, fp[2]]} color="#e9bf82" dir={-1} />;
    const k = r(t, ev.por, 4);
    cam = {pos: V(lerp(0.75, 0.55, k), lerp(0.95, 0.8, k), lerp(0.25, 0.0, k)), obj: V(CAJON[0], 0.18, CAJON[2]), fov: 38};
  } else if (tr === 'invierno') {
    f.tiembla = 1;
    f.triste = 0.6;
    copos = 1;
    cam = {pos: V(1.6, 0.75, 0.05), obj: V(1.25, 0.25, -0.85), fov: 36};
  } else if (tr === 'orejas') {
    const cal = r(t, ev.radiadores - 0.2, 0.6);
    f.calor = cal;
    f.mira = -0.1;
    ondasCalor = r(t, ev.sueltan - 0.2, 0.4) + cal * 0.6;
    const k = r(t, ev.es3, 3);
    cam = {pos: V(lerp(2.0, 1.9, k), lerp(0.85, 0.8, k), lerp(0.1, -0.02, k)), obj: V(1.27, 0.48, -0.84), fov: 38};
  } else if (tr === 'desCalor') {
    fp = [DES - 0.05, 0, 0.45];
    fry = -0.9;
    f.calor = 0.8;
    ondasCalor = 1;
    cam = {pos: V(DES + 0.55, 0.6, 1.45), obj: V(DES - 0.1, 0.42, 0.4), fov: 36};
  } else if (tr === 'fria') {
    f.calor = -r(t, ev.fria - 0.3, 0.6);
    f.tiembla = 1;
    copos = 1;
    cam = {pos: V(1.95, 0.82, 0.02), obj: V(1.27, 0.46, -0.84), fov: 38};
  } else if (tr === 'gordo') {
    fp = [1.5, 0.02, -0.32];
    fry = -1.2;
    f.gordo = r(t, ev.engorda - 0.3, 0.8);
    f.triste = r(t, ev.enferma - 0.3, 0.5);
    cam = {pos: V(1.8, 0.72, 0.6), obj: V(1.58, 0.22, -0.4), fov: 38};
  } else if (tr === 'desComida') {
    fp = [DES - 0.1, 0, 0.35];
    fry = -0.7;
    f.mira = 0.3;
    const k = r(t, ev.es4, 5);
    cam = {pos: V(DES + lerp(0.35, 0.3, k), lerp(0.85, 0.78, k), lerp(2.2, 2.05, k)), obj: V(DES + 0.18, 0.18, 0.6), fov: 42};
  } else {
    // final
    const huye = r(t, ev.escapa - 0.2, 1.1);
    if (t < ev.escapa - 0.2) {
      fp = [0.45, 0.02, -0.55];
      fry = -0.5;
      salto = t > ev.feliz - 0.3 && t < ev.cuidado ? Math.abs(Math.sin((t - ev.feliz) * 8)) * 0.12 : 0;
    } else {
      const A = V(0.45, 0.02, -0.55);
      const B = V(-3.6, 0.02, 0.6);
      const p = A.clone().lerp(B, huye);
      fp = [p.x, p.y, p.z];
      fry = Math.atan2(-(B.z - A.z), B.x - A.x);
      f.anda = 1;
      f.vel = 22;
      f.sentado = 0;
      visible = huye < 0.98;
    }
    cam = poseCamara(
      t,
      [
        [ev.ahora - 0.2, [1.05, 0.75, 0.45], [0.45, 0.25, -0.6], 38],
        [ev.cuidado - 0.3, [0.9, 1.2, 2.8], [-2.3, 0.75, 0.25], 50],
      ],
      1.0,
    );
  }
  if (tr === 'invierno' || tr === 'orejas' || tr === 'fria') {
    fp = [CAMA[0], 0.09, CAMA[2]];
    fry = -0.9;
  }

  const luz = enDes ? (
    <LucesSuaves area={4} centro={[DES, 0.3, 0]} dir={[0.6, 1, -0.4]} sol={lerp(1.35, 0.5, nocheDes)} cielo={lerp(2.3, 1.2, nocheDes)} tono={nocheDes > 0.5 ? '#9fb2ff' : '#fff0d2'} />
  ) : (
    <LucesSuaves
      area={3.8}
      centro={[-0.2, 0.6, -0.5]}
      dir={nocheSala ? [0.35, 1, 0.5] : [-0.45, 1, 0.6]}
      sol={nocheSala ? 0.55 : frio ? 0.8 : 1.15}
      cielo={nocheSala ? 1.25 : frio ? 2.1 : 2.35}
      tono={nocheSala ? '#a9b8ff' : frio ? '#dbe6ff' : '#fff4e2'}
    />
  );

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enDes ? 0.6 : 0.3} fuerza={0.35} />
      {!enDes && <Sala t={t} noche={nocheSala ? 1 : 0} e={estado} suena={ventana(t, ev.chilla, ev.es1 + 0.3, 0.1)} />}
      {enDes && <Desierto t={t} noche={nocheDes} />}
      {conTio && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.4, 0.6]} rotation={[0, -Math.PI / 2 + 0.5, 0]}>
            <Fenec t={t} sentado={1} mira={ventana(t, ev.orejas - 0.3, ev.felicidades, 0.4) * 0.3} />
          </group>
        </group>
      )}
      {!conTio && visible && (
        <group position={[fp[0], fp[1] + salto, fp[2]]} rotation={[0, fry, 0]}>
          <Fenec {...f} />
        </group>
      )}
      {chorro}
      {f.chilla ? [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[fp[0] + 0.12 + i * 0.08, fp[1] + 0.38, fp[2] + 0.12]} escala={[0.07, 0.14]} o={1} rot={-1.2} />) : null}
      {ondasCalor > 0.02 &&
        [-1, 0, 1].map((i) => (
          <Sprite key={i} tex={texOndas()} pos={[fp[0] + i * 0.06, fp[1] + 0.62 + ((t * 0.25 + i * 0.07) % 0.12), fp[2] + 0.02]} escala={[0.06, 0.12]} o={Math.min(1, ondasCalor)} />
        ))}
      {copos > 0 &&
        Array.from({length: 10}, (_, i) => (
          <Sprite key={i} tex={texCopo()} pos={[fp[0] - 0.35 + rnd(i) * 0.7, fp[1] + 0.8 - ((t * 0.18 + rnd(i + 5)) % 1) * 0.8, fp[2] + 0.15 + rnd(i + 9) * 0.25]} escala={[0.035, 0.035]} o={0.95} />
        ))}
      {tr === 'desComida' && (
        <group position={[DES, 0, 0]}>
          <group position={[0.2, 0, 0.78]} scale={r(t, ev.insectos - 0.2, 0.3)}>
            <Grillo t={t} />
          </group>
          <group position={[0.42, 0, 0.5]} rotation={[0, -0.8, 0]} scale={r(t, ev.lagartijas - 0.2, 0.3)}>
            <Lagartija t={t} />
          </group>
          <group position={[0.02, 0, 0.88]} scale={r(t, ev.huevos - 0.2, 0.3)}>
            <Huevos />
          </group>
          <group position={[0.5, 0, 0.82]} scale={r(t, ev.fruta - 0.2, 0.3)}>
            <Datiles />
          </group>
        </group>
      )}
      {tr === 'final' && t > ev.escapa && (
        <Sprite tex={texOndas()} pos={[lerp(0.45, -3.6, r(t, ev.escapa - 0.2, 1.1)) + 0.25, 0.12, lerp(-0.55, 0.6, r(t, ev.escapa - 0.2, 1.1))]} escala={[0.18, 0.12]} o={1 - r(t, ev.escapa + 1.2, 0.4)} rot={Math.PI / 2} />
      )}
    </ConAcabado>
  );
};
/** Aleja la cámara y cierra el lente manteniendo el encuadre: menos deformación de perspectiva, look más ilustrado. */
export const tele = (c: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number}, k: number) => {
  const d = c.pos.clone().sub(c.obj);
  const fov = (2 * Math.atan(Math.tan(((c.fov / 2) * Math.PI) / 180) / k) * 180) / Math.PI;
  return {pos: c.obj.clone().add(d.multiplyScalar(k)), obj: c.obj, fov};
};
const cl01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  fenec: (
    <g>
      <path d="M30 52 L18 10 L44 40Z M70 52 L82 10 L56 40Z" fill="#e9c48e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 46 L23 20 L40 40Z M70 46 L77 20 L60 40Z" fill="#f2a7a0" />
      <ellipse cx={50} cy={60} rx={24} ry={22} fill="#e9c48e" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={70} rx={12} ry={9} fill="#f8ead2" />
      <circle cx={41} cy={56} r={4} fill="#16171c" />
      <circle cx={59} cy={56} r={4} fill="#16171c" />
      <circle cx={50} cy={68} r={3.5} fill="#16171c" />
    </g>
  ),
  orejotas: (
    <g>
      <path d="M26 86 L10 10 L48 66Z M74 86 L90 10 L52 66Z" fill="#e9c48e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M28 74 L17 24 L42 64Z M72 74 L83 24 L58 64Z" fill="#f2a7a0" />
    </g>
  ),
  camita: (
    <g>
      <ellipse cx={50} cy={62} rx={38} ry={18} fill="#8cc3d4" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={58} rx={26} ry={10} fill="#f2ece0" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  croquetaGato: (
    <g>
      <rect x={24} y={18} width={52} height={66} rx={8} fill="#5aa0d8" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={46} r={14} fill="#f0a040" stroke="#16171c" strokeWidth={3} />
      <path d="M38 40 L40 26 L46 36 M62 40 L60 26 L54 36" fill="#f0a040" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  despertador: (
    <g>
      <circle cx={50} cy={54} r={28} fill="#e0453a" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={54} r={20} fill="#fff9ee" />
      <path d="M50 54 L50 40 M50 54 L60 58" stroke="#16171c" strokeWidth={4} strokeLinecap="round" />
      <circle cx={28} cy={26} r={9} fill="#f0c040" stroke="#16171c" strokeWidth={3} />
      <circle cx={72} cy={26} r={9} fill="#f0c040" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  correr: (
    <g>
      <path d="M20 40 L50 40 M14 54 L44 54 M22 68 L48 68" stroke="#16171c" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={66} cy={56} rx={20} ry={14} fill="#e9c48e" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
});

Object.assign(ICONOS, {
  agujero: (
    <g>
      <rect x={12} y={40} width={76} height={36} rx={10} fill="#e2a24e" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={52} rx={18} ry={8} fill="#5a3a1c" />
      <circle cx={30} cy={44} r={7} fill="#fbf7ee" stroke="#16171c" strokeWidth={2} />
      <circle cx={70} cy={46} r={6} fill="#fbf7ee" stroke="#16171c" strokeWidth={2} />
    </g>
  ),
  maceta: (
    <g>
      <path d="M28 40 L72 40 L66 84 L34 84Z" fill="#d9805a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={40} rx={22} ry={6} fill="#4a3020" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  cavar: (
    <g>
      <path d="M10 80 C30 60 70 60 90 80Z" fill="#e9bf82" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={74} rx={14} ry={8} fill="#5a3a22" />
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={30 + k * 12} cy={40 - (k % 2) * 10} r={5} fill="#e9bf82" stroke="#16171c" strokeWidth={2} />
      ))}
    </g>
  ),
  cajonArena: (
    <g>
      <rect x={10} y={44} width={80} height={34} rx={4} fill="#c8935e" stroke="#16171c" strokeWidth={4} />
      <path d="M16 50 C34 38 60 42 84 50Z" fill="#e9bf82" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  temblar: (
    <g>
      <ellipse cx={50} cy={58} rx={24} ry={20} fill="#e9c48e" stroke="#16171c" strokeWidth={4} />
      <path d="M14 40 L20 50 L14 60 M86 40 L80 50 L86 60" fill="none" stroke="#5fc1ff" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  orejaCaliente: (
    <g>
      <path d="M30 86 L18 14 L50 70Z M70 86 L82 14 L50 70Z" fill="#f7a070" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M31 74 L23 28 L44 66Z M69 74 L77 28 L56 66Z" fill="#ff4a2e" />
    </g>
  ),
  orejaFria: (
    <g>
      <path d="M30 86 L18 14 L50 70Z M70 86 L82 14 L50 70Z" fill="#e4edf6" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M31 74 L23 28 L44 66Z M69 74 L77 28 L56 66Z" fill="#b9d6ff" />
    </g>
  ),
  oido: (
    <g>
      <path d="M60 20 C30 20 24 50 40 62 C48 68 44 80 54 82 C64 84 70 72 72 60 C76 40 74 20 60 20Z" fill="#f2b48c" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  huevo: <ellipse cx={50} cy={54} rx={22} ry={30} fill="#fbf6ea" stroke="#16171c" strokeWidth={4} />,
  lagartija: (
    <g>
      <path d="M20 70 C30 50 50 48 64 40 C74 34 84 38 86 46 C80 46 74 50 70 56 C58 68 40 76 20 70Z" fill="#7fb34a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={78} cy={42} r={2.5} fill="#16171c" />
    </g>
  ),
  musculo: (
    <g>
      <path d="M20 70 C20 40 40 30 52 40 C60 30 80 34 80 52 C80 70 60 78 46 76 C36 74 24 78 20 70Z" fill="#f2b48c" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  puerta: (
    <g>
      <rect x={26} y={12} width={48} height={78} rx={3} fill="#9c6b48" stroke="#16171c" strokeWidth={4} />
      <circle cx={64} cy={52} r={4} fill="#e7c35a" stroke="#16171c" strokeWidth={2} />
    </g>
  ),
  moto: (
    <g>
      <circle cx={26} cy={68} r={13} fill="#fff" stroke="#16171c" strokeWidth={5} />
      <circle cx={76} cy={68} r={13} fill="#fff" stroke="#16171c" strokeWidth={5} />
      <path d="M26 68 L44 46 L66 46 L76 68 M56 46 L62 30 L72 30" fill="none" stroke="#e0453a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.marruecos - 0.05, 'hoja', 'Marruecos'],
  [ev.orejas - 0.05, 'orejotas', 'orejas gigantes'],
  [ev.fenec - 0.05, 'fenec', 'fénec', 'ok', ev.fenec + 0.2],
  [ev.camita - 0.05, 'camita', 'camita'],
  [ev.noche - 0.05, 'luna', 'de noche'],
  [ev.chilla - 0.05, 'grito', 'chilla'],
  [ev.desierto - 0.05, 'sol', 'desierto'],
  [ev.noche2 - 0.05, 'luna', 'caza de noche'],
  [ev.sillon - 0.05, 'agujero', 'sillón roto'],
  [ev.madrigueras - 0.05, 'cavar', 'madrigueras'],
  [ev.escarba - 0.05, 'agujero', 'escarba lo que sea'],
  [ev.cajon - 0.05, 'cajonArena', 'cajón con arena', 'ok', ev.madriguera],
  [ev.invierno - 0.05, 'copo', 'invierno'],
  [ev.orejas2 - 0.05, 'orejotas', 'orejas gigantes'],
  [ev.radiadores - 0.05, 'orejaCaliente', 'radiadores', 'ok', ev.radiadores + 0.3],
  [ev.desierto2 - 0.05, 'sol', 'lo salva', 'ok', ev.salva],
  [ev.croquetas2 - 0.05, 'croquetaGato', 'croquetas de gato', 'no', ev.engorda],
  [ev.insectos - 0.05, 'grillo', 'insectos'],
  [ev.huevos - 0.05, 'huevo', 'huevos'],
  [ev.feliz - 0.15, 'fenec', 'fénec feliz', 'ok', ev.feliz + 0.1],
  [ev.escapa - 0.05, 'correr', 'se escapa'],
];
const DER: Ic[] = [
  [ev.arena - 0.05, 'arena', 'color arena'],
  [ev.felicidades + 0.3, '', ''],
  [ev.croquetas - 0.05, 'croquetaGato', 'croquetas de gato', 'ok', ev.listo],
  [ev.dormir - 0.05, 'zzz', 'no te deja dormir', 'no', ev.dormir + 0.3],
  [ev.corre - 0.05, 'correr', 'corre y salta'],
  [ev.alarma - 0.05, 'despertador', 'como alarma'],
  [ev.calor - 0.05, 'termometro', 'mucho calor'],
  [ev.trabajo - 0.05, 'reloj', 'su horario', 'ok', ev.dia2],
  [ev.macetas - 0.05, 'maceta', 'macetas vacías', 'no', ev.vacias],
  [ev.cava - 0.05, 'cavar', 'él mismo cava'],
  [ev.arena3 - 0.05, 'arena', 'arena o tierra'],
  [ev.temblando - 0.05, 'temblar', 'temblando'],
  [ev.oir - 0.05, 'oido', 'no son para oír', 'no', ev.oir + 0.3],
  [ev.sueltan - 0.05, 'termometro', 'sueltan calor'],
  [ev.fria - 0.05, 'orejaFria', 'casa fría', 'no', ev.congela],
  [ev.engorda - 0.05, 'gordo', 'engorda'],
  [ev.enferma - 0.05, 'enfermo', 'se enferma'],
  [ev.lagartijas - 0.05, 'lagartija', 'lagartijas'],
  [ev.fruta - 0.05, 'fruta', 'algo de fruta'],
  [ev.proteina - 0.05, 'musculo', 'proteína', 'ok', ev.proteina + 0.4],
  [ev.puerta - 0.05, 'puerta', 'la puerta'],
  [ev.moto - 0.15, 'moto', 'ni en moto'],
];

const ROJAS = new Set([
  'marruecos', 'zorrito', 'chiquito', 'arena', 'orejas', 'grandes', 'felicidades', 'fénec', 'camita', 'croquetas', 'gato', 'listo', 'noche', 'dormir', 'corre', 'salta', 'chilla', 'alarma', 'desierto', 'calor', 'cazar',
  'trabajo', 'día', 'sillón', 'agujero', 'macetas', 'vacías', 'madrigueras', 'cava', 'escarbar', 'escarba', 'cajón', 'tierra', 'madriguera', 'invierno', 'temblando', 'bolita', 'gigantes', 'oír', 'radiadores', 'salva', 'fría', 'congela', 'engorda', 'enferma', 'insectos', 'lagartijas', 'huevos', 'fruta', 'proteína', 'feliz', 'puerta', 'escapa', 'moto',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const FenecVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enDes = ES_DES.has(tr);
  const nocheDes = tr === 'des' ? r(t, ev.cazar - 0.3, 0.6) : 0;
  const fondo = enDes ? `linear-gradient(${nocheDes > 0.5 ? '#1c2452, #4a5890 70%' : '#7ec4ef, #f6dcb0 75%'})` : '#cdd6de';
  const nocheSala = tr === 'nocheSala';
  const frio = ES_FRIO.has(tr);
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: nocheSala ? '#1f2f70' : '#9fc0ff', mixBlendMode: 'multiply', opacity: nocheSala ? 0.28 : frio ? 0.18 : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.moto + 0.1} texto="ESCAPISTA" sub="con orejas de radiador" color="#e0843a" />
      <Audio src={staticFile('fenec/voz.wav')} />
      <Audio src={staticFile('fenec/musica.wav')} />
    </AbsoluteFill>
  );
};
