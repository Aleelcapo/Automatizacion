import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/fenec.json';
import {Camara, G, P, Pose, gradienteSuave, canvasTex, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, ICONOS, Ic, Ranura, Sprite, crearSubtitulo, texOndas} from './mascotas';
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

export const Fenec: React.FC<{t: number; anda?: number; vel?: number; sentado?: number; chilla?: number; tiembla?: number; jadea?: number; mira?: number}> = ({
  t,
  anda = 0,
  vel = 10,
  sentado = 0,
  chilla = 0,
  tiembla = 0,
  jadea = 0,
  mira = 0,
}) => {
  const ciclo = t * vel;
  const temb = tiembla * Math.sin(t * 60) * 0.006;
  const resp = Math.sin(t * (jadea > 0 ? 16 : 2.5)) * (0.004 + jadea * 0.006);
  const bote = anda * Math.abs(Math.sin(ciclo)) * 0.02;
  const pata = (fase: number) => Math.sin(ciclo + fase) * 0.7 * anda;
  return (
    <group position={[temb, bote, 0]}>
      <group rotation={[0, 0, sentado * 0.55]} position={[0, sentado * 0.03, 0]}>
        {/* cuerpo */}
        <P geo={esf(0.1, 36)} color={ARENA} position={[0, 0.17, 0]} scale={[1.45, 0.95 + resp * 4, 0.92]} />
        <P geo={esf(0.08, 28)} color={CREMA} position={[0.06, 0.15, 0]} scale={[1.1, 0.95, 0.85]} silueta={0} />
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
        <group key={s} position={[0.08 - sentado * 0.02, 0.13 + sentado * 0.04, s * 0.045]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) - sentado * 0.15]}>
          <P geo={capsula(0.021, 0.085)} color={ARENA} position={[0, -0.06, 0]} />
          <P geo={esf(0.024, 14)} color={CREMA} position={[0.01, -0.115, 0]} scale={[1.4, 0.7, 1]} />
        </group>
      ))}
      {/* cabeza */}
      <group position={[0.15 - sentado * 0.04, 0.28 + sentado * 0.09 + resp, 0]} rotation={[mira * 0.3, mira * 0.5, Math.sin(t * 1.3) * 0.04]}>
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
          <group key={s} position={[-0.015, 0.045, s * 0.05]} rotation={[s * (0.62 + tiembla * 0.4), 0, -0.12 + Math.sin(t * 2 + s) * 0.03]}>
            <P geo={geoOreja} color={ARENA} scale={[0.42, 1, 1]} />
            <P geo={geoOreja} color={ROSA} position={[0.012, 0.012, 0]} scale={[0.3, 0.86, 0.78]} silueta={0} />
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

const Planta: React.FC = () => (
  <group>
    <P geo={cil(0.17, 0.12, 0.32, 32)} color="#d9805a" position={[0, 0.16, 0]} />
    <P geo={toro(0.165, 0.025)} color="#c9704c" position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} />
    {Array.from({length: 9}, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return (
        <group key={i} position={[0, 0.3, 0]} rotation={[Math.cos(a) * 0.5, a, Math.sin(a) * 0.5]}>
          <P geo={esf(0.09, 18)} color={i % 2 ? '#5fa35a' : '#4e9150'} position={[0, 0.25, 0]} scale={[0.5, 1.6, 0.2]} />
        </group>
      );
    })}
  </group>
);

const Sofa: React.FC = () => (
  <group>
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

const Mesita: React.FC<{t: number}> = ({t}) => {
  const suena = ventana(t, ev.chilla, ev.es1 + 0.3, 0.1);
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

const CAMA: [number, number, number] = [1.25, 0, -0.85];
const Camita: React.FC = () => (
  <group>
    <P geo={cil(0.3, 0.31, 0.05, 40)} color="#7fb6c8" position={[0, 0.025, 0]} />
    <P geo={toro(0.25, 0.075)} color="#8cc3d4" position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={cil(0.22, 0.22, 0.06, 40)} color="#f2ece0" position={[0, 0.07, 0]} />
  </group>
);

const Sala: React.FC<{t: number; noche: number}> = ({t, noche}) => {
  _tv ??= texVentana();
  _tvN ??= texVentanaNoche();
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
          <meshBasicMaterial map={noche > 0.5 ? _tvN : _tv} toneMapped={false} />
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
        <Sofa />
      </group>
      <group position={[-2.85, 0, -1.55]}>
        <Planta />
      </group>
      {/* alfombra */}
      <P geo={cajaR(2.4, 0.02, 1.6, 0.01)} color="#ffffff" mapa={texTela('#f3e7d2', '#e8b98a', 'huellas', [3, 2])} position={[1.0, 0.01, -0.5]} linea={0} silueta={0.5} />
      <group position={[2.35, 0, -1.55]} rotation={[0, -0.3, 0]}>
        <Mesita t={t} />
      </group>
      <group position={CAMA}>
        <Camita />
      </group>
      {/* comida de gato */}
      <group position={[1.75, 0.02, -0.45]}>
        <Cuenco />
      </group>
      <group position={[2.0, 0, -0.8]} rotation={[0, -0.6, 0]}>
        <P geo={cajaR(0.22, 0.32, 0.1, 0.03)} color="#ffffff" mapa={texBolsaGato()} position={[0, 0.16, 0]} />
      </group>
    </group>
  );
};

// ---------- desierto ----------
const DES = 40;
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
const Desierto: React.FC<{t: number; noche: number}> = ({t, noche}) => (
  <group position={[DES, 0, 0]}>
    <mesh geometry={geoDunas} receiveShadow>
      <meshToonMaterial map={texArena()} color="#ffffff" gradientMap={gradienteSuave()} />
    </mesh>
    {/* duna con madriguera */}
    <P geo={esf(1, 48)} color="#efc58a" position={[-0.6, -0.55, -0.6]} scale={[1.6, 0.9, 1.2]} silueta={1.4} linea={0} />
    <mesh position={[-0.2, 0.18, 0.34]} rotation={[-0.35, 0.25, 0]}>
      <circleGeometry args={[0.17, 40]} />
      <meshBasicMaterial color="#5a3a22" />
    </mesh>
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

// ---------- escena ----------
const TIO_X = -0.55;
const Escena: React.FC<{t: number}> = ({t}) => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const conTio = t < ev.pones - 0.3;
  const enDes = t > ev.es1 - 0.25;
  const nocheSala = !conTio && !enDes && t > ev.pero1 - 0.15;
  const nocheDes = r(t, ev.cazar - 0.3, 0.6);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const cosas = <Sala t={t} noche={nocheSala ? 1 : 0} />;

  // fénec en la sala (después del tío)
  let fp: [number, number, number] = [CAMA[0], 0.09, CAMA[2]];
  let fry = -0.9;
  let anda = 0;
  let sentado = 1;
  let salto = 0;
  if (nocheSala) {
    const u = cl01((t - ev.corre + 0.2) / (ev.salta - ev.corre));
    if (t > ev.corre - 0.2 && t < ev.salta - 0.1) {
      const a = u * Math.PI * 2.2 + Math.PI * 0.6;
      fp = [1.0 + Math.cos(a) * 0.62, 0.02, -0.5 + Math.sin(a) * 0.42];
      fry = -a - Math.PI / 2 + Math.PI;
      anda = 1;
      sentado = 0;
    } else if (t >= ev.salta - 0.1) {
      fp = [1.0 + Math.cos(Math.PI * 2.8) * 0.62, 0.02, -0.5 + Math.sin(Math.PI * 2.8) * 0.42];
      fry = -0.6;
      sentado = t > ev.chilla - 0.15 ? 1 : 0;
      salto = t < ev.chilla - 0.15 ? Math.abs(Math.sin((t - ev.salta) * 7)) * 0.3 : 0;
    } else {
      fp = [CAMA[0], 0.09, CAMA[2]];
      fry = -0.9;
      sentado = 1;
    }
  }
  const chilla = t > ev.chilla - 0.1 && t < ev.es1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 0;

  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  if (conTio) {
    const f = V(TIO_X + 0.05, 1.72, 0.7);
    const poses: Pose[] = [
      [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
      [ev.zorrito - 0.5, [f.x + 0.3, f.y + 0.02, f.z + 1.05], [f.x, f.y - 0.08, f.z], 30],
      [ev.orejas - 0.45, [f.x + 0.18, f.y + 0.2, f.z + 0.85], [f.x, f.y + 0.06, f.z], 30],
      [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
    ];
    cam = poseCamara(t, poses, 0.8);
  } else if (enDes) {
    const k = r(t, ev.es1, 4.5);
    cam = {pos: V(DES + lerp(0.9, 0.55, k), lerp(0.6, 0.4, k), lerp(2.3, 1.45, k)), obj: V(DES - 0.2, lerp(0.45, 0.28, k), 0.15), fov: 38};
  } else if (!nocheSala) {
    const k = r(t, ev.pones - 0.3, 3);
    cam = {pos: V(lerp(1.6, 1.7, k), lerp(1.05, 0.9, k), lerp(1.3, 1.05, k)), obj: V(1.5, 0.15, -0.7), fov: 38};
  } else {
    const k = r(t, ev.pero1, 4.6);
    const sigue = t > ev.corre - 0.2 ? V(fp[0], 0.2, fp[2]) : V(1.2, 0.25, -0.8);
    cam = {pos: V(lerp(0.8, 0.9, k), lerp(1.1, 0.95, k), lerp(1.9, 1.5, k)), obj: V(lerp(1.15, sigue.x, 0.45), lerp(0.35, 0.25, k), lerp(-0.7, sigue.z, 0.45)), fov: 42};
  }

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {!enDes && (
        <LucesSuaves
          area={3.6}
          centro={[0.3, 0.6, -0.6]}
          dir={nocheSala ? [0.35, 1, 0.5] : [-0.45, 1, 0.6]}
          sol={nocheSala ? 0.55 : 1.15}
          cielo={nocheSala ? 1.25 : 2.35}
          tono={nocheSala ? '#a9b8ff' : '#fff4e2'}
        />
      )}
      {enDes && (
        <LucesSuaves
          area={4}
          centro={[DES, 0.3, 0]}
          dir={[0.6, 1, -0.4]}
          sol={lerp(1.35, 0.5, nocheDes)}
          cielo={lerp(2.3, 1.2, nocheDes)}
          tono={nocheDes > 0.5 ? '#9fb2ff' : '#fff0d2'}
        />
      )}
      <PostAO radio={enDes ? 0.6 : 0.3} fuerza={0.35} />
      {!enDes && cosas}
      {enDes && <Desierto t={t} noche={nocheDes} />}
      {conTio && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.4, 0.6]} rotation={[0, -Math.PI / 2 + 0.5, 0]}>
            <Fenec t={t} sentado={1} mira={ventana(t, ev.orejas - 0.3, ev.felicidades, 0.4) * 0.3} />
          </group>
        </group>
      )}
      {!conTio && !enDes && (
        <group position={[fp[0], fp[1] + salto, fp[2]]} rotation={[0, fry, 0]}>
          <Fenec t={t} anda={anda} vel={16} sentado={sentado} chilla={chilla} />
        </group>
      )}
      {!conTio && !enDes && chilla > 0 && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[fp[0] + 0.12 + i * 0.08, fp[1] + 0.38, fp[2] + 0.12]} escala={[0.07, 0.14]} o={1} rot={-1.2} />)}
      {/* comida que sirve el tío: aparece llena */}
      {enDes && (
        <group position={[DES - 0.05, 0.0, 0.45]} rotation={[0, -0.9, 0]} scale={1}>
          <group position={[0, 0, 0]}>
            <Fenec t={t} sentado={nocheDes > 0.5 ? 0 : 1} jadea={nocheDes > 0.5 ? 0 : 1} anda={nocheDes > 0.5 ? 1 : 0} vel={9} />
          </group>
        </group>
      )}
    </ConAcabado>
  );
};
/** Aleja la cámara y cierra el lente manteniendo el encuadre: menos deformación de perspectiva, look más ilustrado. */
const tele = (c: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number}, k: number) => {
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

const IZQ: Ic[] = [
  [ev.marruecos - 0.05, 'hoja', 'Marruecos'],
  [ev.orejas - 0.05, 'orejotas', 'orejas gigantes'],
  [ev.fenec - 0.05, 'fenec', 'fénec', 'ok', ev.fenec + 0.2],
  [ev.camita - 0.05, 'camita', 'camita'],
  [ev.noche - 0.05, 'luna', 'de noche'],
  [ev.chilla - 0.05, 'grito', 'chilla'],
  [ev.desierto - 0.05, 'sol', 'desierto'],
];
const DER: Ic[] = [
  [ev.arena - 0.05, 'arena', 'color arena'],
  [ev.felicidades + 0.3, '', ''],
  [ev.croquetas - 0.05, 'croquetaGato', 'croquetas de gato', 'ok', ev.listo],
  [ev.dormir - 0.05, 'zzz', 'no te deja dormir', 'no', ev.dormir + 0.3],
  [ev.corre - 0.05, 'correr', 'corre y salta'],
  [ev.alarma - 0.05, 'despertador', 'como alarma'],
  [ev.calor - 0.05, 'termometro', 'mucho calor'],
];

const ROJAS = new Set(['marruecos', 'zorrito', 'chiquito', 'arena', 'orejas', 'grandes', 'felicidades', 'fénec', 'camita', 'croquetas', 'gato', 'listo', 'noche', 'dormir', 'corre', 'salta', 'chilla', 'alarma', 'desierto', 'calor', 'cazar']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const FenecVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const enDes = t > ev.es1 - 0.25;
  const nocheDes = r(t, ev.cazar - 0.3, 0.6);
  const fondo = enDes ? `linear-gradient(${nocheDes > 0.5 ? '#1c2452, #4a5890 70%' : '#7ec4ef, #f6dcb0 75%'})` : '#cdd6de';
  const nocheSala = t > ev.pero1 - 0.15 && !enDes;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: '#1f2f70', mixBlendMode: 'multiply', opacity: nocheSala ? 0.28 : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Audio src={staticFile('fenec/voz.wav')} />
      <Audio src={staticFile('fenec/musica.wav')} />
    </AbsoluteFill>
  );
};
