import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/zorro.json';
import {Camara, G, P, Titulo, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, Plano, PostAO, cajaR, capsula, texParedPaneles, texPisoTablas, texTela, toro} from './acabado';
import {tele} from './Fenec';
import {Jaula, JH, NombreFlecha, SelloBreve, TioCanada, V3, cortes, orb, orbP} from './Mapache';
import {FUENTE} from '../serie/tema';

export const DURACION_ZORRO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  islandia: T('islandia'),
  zorrito: T('zorrito'),
  blanquisimo: T('blanquísimo'),
  orejas: T('orejas'),
  cola: T('cola'),
  esponjosa: T('esponjosa'),
  felicidades: T('felicidades'),
  zorro1: T('zorro', 1),
  pones: T('pones'),
  camita: T('camita'),
  cuarto: T('cuarto'),
  listo: T('listo'),
  pero1: T('pero', 1),
  jadeando: T('jadeando'),
  tirado: T('tirado'),
  es1: T('abrigos') - 0.73,
  abrigos: T('abrigos'),
  calientes: T('calientes'),
  aguanta: T('aguanta'),
  setenta: T('70'),
  temblar: T('temblar'),
  casa1: T('casa', 1),
  calentita: T('calentita'),
  cocina: T('cocina'),
  necesita: T('necesita'),
  frio: T('frío'),
  clima: T('clima'),
  pero2: T('pero', 2),
  cae: T('cae'),
  pelo: T('pelo'),
  cafe1: T('café', 1),
  es3: T('cambia') - 0.21,
  cambia: T('cambia'),
  estaciones: T('estaciones'),
  invierno: T('invierno'),
  esconderse1: T('esconderse', 1),
  nieve1: T('nieve', 1),
  verano: T('verano'),
  esconderse2: T('esconderse', 2),
  rocas: T('rocas'),
  no: T('no'),
  enfermo: T('enfermo'),
  disfrazando: T('disfrazando'),
  pero3: T('pero', 3),
  encuentras: T('encuentras'),
  zapatos: T('zapatos'),
  sillon: T('sillón'),
  cama: T('cama'),
  es4: T('ártico', 2) - 0.42,
  escasea: T('escasea'),
  esconde: T('esconde'),
  sobra: T('sobra'),
  despues: T('después'),
  para4: T('para', 4),
  despensa: T('despensa'),
  pero4: T('pero', 4),
  salta1: T('salta', 1),
  cabeza1: T('cabeza', 1),
  alfombra: T('alfombra'),
  es5: T('caza') - 0.25,
  caza: T('caza'),
  ratoncitos: T('ratoncitos'),
  nieve2: T('nieve', 2),
  escucha: T('escucha'),
  salta2: T('salta', 2),
  alto: T('alto'),
  clava: T('clava'),
  cabeza2: T('cabeza', 2),
  cazar: T('cazar'),
  ahora: T('ahora'),
  entiendes: T('entiendes'),
  zorro2: T('zorro', 2),
  mejor: T('mejor'),
  verlo: T('verlo'),
  nieve3: T('nieve', 3),
  lanzandose: T('lanzándose'),
  cabeza3: T('cabeza', 3),
};

const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

// ---------- zorro ártico ----------
const BL = '#f7f8fc';
const BL2 = '#e2e7f0';
const CA = '#8a6446';
const CA2 = '#c9ab84';
const geoColaZ = G('zorroCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.07, -0.04, 0), new THREE.Vector3(-0.15, -0.06, 0), new THREE.Vector3(-0.23, -0.045, 0), new THREE.Vector3(-0.29, -0.01, 0)],
    (u) => (u > 0.88 ? lerp(0.05, 0.012, (u - 0.88) / 0.12) : 0.024 + 0.03 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)),
    48,
    16,
  ),
);

/** Zorro ártico mirando a +X, patas en y=0. cafe: 0 blanco (invierno) → 1 café (verano). */
export const Zorro: React.FC<{
  t: number;
  anda?: number;
  sienta?: number;
  echado?: number;
  jadea?: number;
  cafe?: number;
  mira?: number;
  cabeza?: number;
  escucha?: number;
  boca?: number;
  feliz?: number;
  cola?: number;
  cava?: number;
  disfraz?: number;
  agachado?: number;
  patalea?: number;
  raton?: boolean;
}> = ({t, anda = 0, sienta = 0, echado = 0, jadea = 0, cafe = 0, mira = 0, cabeza = 0, escucha = 0, boca = 0, feliz = 0, cola = 1, cava = 0, disfraz = 0, agachado = 0, patalea = 0, raton = false}) => {
  const C1 = mezcla(BL, CA, cafe);
  const C2 = mezcla(BL2, CA2, cafe);
  const cic = t * 12;
  const pata = (f: number) => Math.sin(cic + f) * 0.6 * anda + Math.sin(t * 22 + f) * 0.7 * patalea;
  const bote = anda * Math.abs(Math.sin(cic)) * 0.008 + feliz * Math.abs(Math.sin(t * 7)) * 0.01;
  const S = sienta * 0.75;
  const baja = echado * 0.07 + agachado * 0.04;
  const resp = jadea * Math.sin(t * 16) * 0.006;
  const bocaA = Math.max(boca, jadea * 0.6);
  const ladeo = escucha * (0.35 + Math.sin(t * 3) * 0.05);
  return (
    <group position={[0, bote - baja, 0]}>
      {/* patas de atrás */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-0.1, 0.1, s * 0.045]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) * (1 - sienta) - echado * 1.25 - cava * 0.2]}>
          <P geo={esf(0.04, 16)} color={C1} position={[0.005, 0.0, 0]} scale={[1.1, 1.1, 0.85]} />
          <P geo={capsula(0.021, 0.05)} color={C1} position={[0.005, -0.055, 0]} />
          <P geo={esf(0.02, 12)} color={C1} position={[0.018 + sienta * 0.02, -0.09, 0]} scale={[1.6, 0.6, 1]} />
        </group>
      ))}
      {/* cuerpo */}
      <group position={[-0.1, 0.13 + resp, 0]} rotation={[0, 0, S - agachado * 0.15]}>
        <P geo={esf(0.072, 24)} color={C1} position={[0.0, 0.0, 0]} scale={[1.1, 1, 0.95]} />
        <P geo={capsula(0.066, 0.13, 22)} color={C1} position={[0.1, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1 + jadea * Math.max(0, Math.sin(t * 16)) * 0.05, 0.92]} />
        <P geo={capsula(0.05, 0.12, 18)} color={C2} position={[0.11, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} silueta={0} />
        {/* pecho peludo */}
        <P geo={esf(0.074, 22)} color={C1} position={[0.2, 0.01, 0]} scale={[0.95, 1.05, 0.98]} />
        {[-1, 0, 1].map((k) => (
          <P key={k} geo={esf(0.03, 12)} color={C2} position={[0.25, -0.03 - Math.abs(k) * 0.01, k * 0.03]} silueta={0.6} />
        ))}
        {/* cola esponjosa */}
        <group position={[-0.07, 0.02, 0]} rotation={[Math.sin(t * 2.3) * 0.15 * cola, 0, -S + lerp(-0.4, 0.15, cola) + Math.sin(t * 1.7) * 0.07 + feliz * Math.sin(t * 12) * 0.1]}>
          <P geo={geoColaZ} color={C1} umbral={40} />
        </group>
        {/* patas de adelante */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.19, -0.03, s * 0.042]} rotation={[0, 0, -S + pata(s > 0 ? Math.PI : 0) * (1 - sienta) + echado * 1.35 + cava * Math.sin(t * 20 + s) * 0.8]}>
            <group scale={[1, 1 + sienta * 1.05, 1]}>
              <P geo={capsula(0.021, 0.06)} color={C1} position={[0, -0.05, 0]} />
            </group>
            <P geo={esf(0.019, 12)} color={C1} position={[0.012, -0.095 - sienta * 0.085, 0]} scale={[1.5, 0.6, 1]} />
          </group>
        ))}
        {/* cabeza */}
        <group position={[0.25, 0.06, 0]} rotation={[ladeo, mira, -S * 0.85 + cabeza - echado * 0.15]}>
          <P geo={esf(0.052, 24)} color={C1} position={[0.03, 0.02, 0]} scale={[1, 0.9, 1.08]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.03, 12)} color={C1} position={[0.02, -0.005, s * 0.045]} scale={[0.8, 0.9, 0.8]} silueta={0.8} />
          ))}
          {/* hocico corto */}
          <P geo={esf(0.026, 16)} color={C2} position={[0.08, -0.003, 0]} scale={[1.8, 0.72, 0.8]} />
          <P geo={esf(0.01, 10)} color="#141010" position={[0.126, 0.004, 0]} scale={[0.8, 0.8, 1.1]} />
          {bocaA > 0.05 && (
            <group position={[0.085, -0.018, 0]}>
              <P geo={esf(0.014, 10)} color="#7a2a30" scale={[1.3, 0.4 + bocaA * 0.6, 0.8]} silueta={0.5} />
              {jadea > 0.1 && <P geo={capsula(0.009, 0.025 + Math.sin(t * 16) * 0.004, 8)} color="#f27a8a" position={[0.012, -0.02, 0]} rotation={[0, 0, 0.3]} scale={[1, 1, 1.3]} />}
            </group>
          )}
          {/* ojos */}
          {[-1, 1].map((s) => (
            <group key={s}>
              {feliz > 0.5 ? (
                <P geo={G('ojoFeliz', () => new THREE.TorusGeometry(0.008, 0.0025, 6, 12, Math.PI))} color="#141010" position={[0.068, 0.028, s * 0.026]} rotation={[0, Math.PI / 2 + s * 0.4, 0]} linea={0} silueta={0} />
              ) : (
                <>
                  <P geo={esf(0.0095, 12)} color="#141010" position={[0.064, 0.026, s * 0.028]} silueta={0} linea={0} />
                  <P geo={esf(0.003, 6)} color="#ffffff" position={[0.072, 0.03, s * 0.029]} silueta={0} linea={0} sombra={false} />
                </>
              )}
            </group>
          ))}
          {/* orejas cortitas y redondas */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.01, 0.06, s * 0.033]} rotation={[s * (0.35 + escucha * 0.25), 0, 0.15 + escucha * 0.25]}>
              <P geo={esf(0.022, 12)} color={C1} position={[0, 0.006, 0]} scale={[0.45, 1.25, 0.85]} />
              <P geo={esf(0.015, 10)} color={mezcla('#c9ced8', '#5a4030', cafe)} position={[0.007, 0.004, 0]} scale={[0.3, 1.1, 0.7]} silueta={0} linea={0} />
            </group>
          ))}
          {/* disfraz: anteojos y bigote */}
          {disfraz > 0.02 && (
            <group scale={disfraz}>
              {[-1, 1].map((s) => (
                <P key={s} geo={toro(0.013, 0.003)} color="#16171c" position={[0.075, 0.027, s * 0.022]} rotation={[0, Math.PI / 2, 0]} linea={0} silueta={0} />
              ))}
              <P geo={cajaR(0.004, 0.004, 0.02, 0.001)} color="#16171c" position={[0.078, 0.028, 0]} linea={0} silueta={0} />
              {[-1, 1].map((s) => (
                <P key={s} geo={capsula(0.006, 0.02, 6)} color="#3a2416" position={[0.105, -0.008, s * 0.012]} rotation={[0, 0, Math.PI / 2 + s * 0.4]} scale={[1, 1, 1]} linea={0} silueta={0.5} />
              ))}
              <P geo={cil(0.03, 0.03, 0.03, 16)} color="#16171c" position={[0.02, 0.075, 0]} />
              <P geo={cil(0.05, 0.05, 0.005, 20)} color="#16171c" position={[0.02, 0.06, 0]} />
            </group>
          )}
          {raton && (
            <group position={[0.105, -0.02, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.8}>
              <Raton t={t} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

/** Ratoncito mirando a +X. */
const Raton: React.FC<{t: number; anda?: number}> = ({t, anda = 0}) => (
  <group position={[0, Math.abs(Math.sin(t * 18)) * 0.004 * anda, 0]}>
    <P geo={esf(0.025, 14)} color="#8a7a6a" position={[0, 0.022, 0]} scale={[1.5, 0.95, 1]} />
    <P geo={esf(0.016, 12)} color="#8a7a6a" position={[0.035, 0.026, 0]} scale={[1.3, 1, 1]} />
    <P geo={esf(0.004, 6)} color="#f28a9a" position={[0.056, 0.026, 0]} linea={0} silueta={0} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <P geo={esf(0.009, 10)} color="#c8a8a0" position={[0.028, 0.042, s * 0.011]} scale={[0.4, 1, 1]} silueta={0.5} />
        <P geo={esf(0.0035, 6)} color="#141010" position={[0.046, 0.032, s * 0.009]} linea={0} silueta={0} />
      </group>
    ))}
    <P geo={capsula(0.003, 0.06, 6)} color="#c8a8a0" position={[-0.06, 0.012, 0]} rotation={[0, Math.sin(t * 6) * 0.3, Math.PI / 2 - 0.2]} linea={0} silueta={0.4} />
  </group>
);

// ---------- cuarto ----------
const CAMITA: V3 = [-0.55, 0, -1.35];
const CAMA: V3 = [1.55, 0, -1.0];
const SILLON: V3 = [-1.55, 0, -1.15];
const ZAPATOS: V3 = [0.35, 0, -1.55];
const ALFOMBRA: V3 = [0.1, 0, -0.2];
let _vNieve: THREE.CanvasTexture | null = null;
const texVentanaNieve = () =>
  (_vNieve ??= canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#b8d8ee');
    gr.addColorStop(1, '#eef6fc');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(0, 190);
    g.quadraticCurveTo(80, 150, 150, 185);
    g.quadraticCurveTo(210, 160, 256, 175);
    g.lineTo(256, 256);
    g.lineTo(0, 256);
    g.fill();
    for (let i = 0; i < 40; i++) {
      g.beginPath();
      g.arc(rnd(i) * 256, rnd(i + 7) * 180, 2 + rnd(i + 3) * 3, 0, Math.PI * 2);
      g.fill();
    }
  }));
const Radiador: React.FC = () => (
  <group>
    {Array.from({length: 7}, (_, i) => (
      <P key={i} geo={cajaR(0.08, 0.6, 0.1, 0.035)} color="#f1ece4" position={[(i - 3) * 0.1, 0.42, 0]} />
    ))}
    <P geo={cil(0.02, 0.02, 0.72, 10)} color="#d8d2c6" position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);
const CamitaZ: React.FC = () => (
  <group>
    <P geo={cil(0.3, 0.31, 0.05, 40)} color="#e07a6a" position={[0, 0.025, 0]} />
    <P geo={toro(0.25, 0.075)} color="#ea8a7a" position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={cil(0.22, 0.22, 0.06, 40)} color="#f6ece0" position={[0, 0.07, 0]} />
  </group>
);
const Cama: React.FC = () => (
  <group>
    <P geo={cajaR(1.2, 0.3, 2.0, 0.05)} color="#8a5a3a" position={[0, 0.2, 0]} />
    <P geo={cajaR(1.14, 0.2, 1.94, 0.08)} color="#f4f0e8" position={[0, 0.44, 0]} />
    <P geo={cajaR(1.18, 0.12, 1.3, 0.06)} color="#ffffff" mapa={texTela('#6aa0d8', '#ffffff', 'lunares', [2, 2])} position={[0, 0.56, 0.32]} />
    <P geo={cajaR(0.8, 0.16, 0.38, 0.08)} color="#ffffff" position={[0, 0.6, -0.72]} />
    <P geo={cajaR(1.3, 0.95, 0.1, 0.04)} color="#7a4a2e" position={[0, 0.6, -0.98]} />
    {/* espacio oscuro debajo */}
    <mesh position={[0, 0.06, 1.001]}>
      <planeGeometry args={[1.1, 0.1]} />
      <meshBasicMaterial color="#3a2a22" />
    </mesh>
  </group>
);
const Sillon: React.FC = () => (
  <group>
    <P geo={cajaR(0.95, 0.42, 0.85, 0.1)} color="#5fa08a" position={[0, 0.21, 0]} />
    <P geo={cajaR(0.75, 0.14, 0.62, 0.07)} color="#6fb09a" position={[0.0, 0.48, 0.06]} />
    <P geo={cajaR(0.95, 0.62, 0.2, 0.09)} color="#5fa08a" position={[0, 0.65, -0.33]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.18, 0.55, 0.85, 0.08)} color="#58967f" position={[s * 0.46, 0.35, 0]} />
    ))}
  </group>
);
const Zapato: React.FC = () => (
  <group>
    <P geo={cajaR(0.3, 0.04, 0.11, 0.018)} color="#f6f4ee" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.27, 0.085, 0.1, 0.04)} color="#3a6ab0" position={[-0.005, 0.075, 0]} />
    <P geo={esf(0.05, 14)} color="#3a6ab0" position={[0.1, 0.06, 0]} scale={[1.2, 0.8, 1]} />
    <P geo={cajaR(0.1, 0.03, 0.08, 0.012)} color="#2a2220" position={[-0.07, 0.115, 0]} linea={0} />
  </group>
);
/** Pedacito de carne con hueso. */
const Carne: React.FC = () => (
  <group>
    <P geo={esf(0.04, 14)} color="#c0603a" scale={[1.4, 0.8, 1]} />
    <P geo={capsula(0.009, 0.05, 6)} color="#f4ecd8" position={[0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
    <P geo={esf(0.013, 8)} color="#f4ecd8" position={[0.09, 0, 0]} />
  </group>
);
const PezZ: React.FC = () => (
  <group>
    <P geo={esf(0.05, 16)} color="#8fb0c8" scale={[1.6, 0.7, 0.5]} />
    <P geo={G('colaPezZ', () => new THREE.ConeGeometry(0.04, 0.06, 3))} color="#8fb0c8" position={[-0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]} />
    <P geo={esf(0.009, 8)} color="#16171c" position={[0.055, 0.012, 0.018]} linea={0} silueta={0} />
  </group>
);
/** Pelos blancos que se le caen (quedan en el piso después). */
const Pelusas: React.FC<{c: V3; n: number; k: number; t: number}> = ({c, n, k, t}) => (
  <group>
    {Array.from({length: n}, (_, i) => {
      const t0 = rnd(i) * 0.7;
      const u = cl((k - t0) / 0.3);
      if (u <= 0) return null;
      const x = c[0] + (rnd(i + 3) - 0.5) * 0.5;
      const z = c[2] + (rnd(i + 5) - 0.5) * 0.4;
      const y = u < 1 ? lerp(0.25 + rnd(i + 2) * 0.1, 0.012, u) : 0.012;
      return <P key={i} geo={esf(0.022, 8)} color={BL} position={[x + Math.sin(t * 3 + i) * 0.02 * (1 - u), y, z]} scale={[1.4, 0.5, 1]} linea={0} silueta={0.6} />;
    })}
  </group>
);
const Cuarto: React.FC<{t: number; pelusas: number}> = ({t, pelusas}) => (
  <group>
    <Plano w={10} h={8} tex={texPisoTablas()} position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={10} h={3.6} tex={texParedPaneles('#e6d2b8', [10, 1])} position={[0, 1.8, -2]} />
    <Plano w={8} h={3.6} tex={texParedPaneles('#dcc8ae', [8, 1])} position={[-2.6, 1.8, 2]} rotation={[0, Math.PI / 2, 0]} />
    <P geo={cajaR(10, 0.12, 0.04, 0.015)} color="#f1ece4" position={[0, 0.06, -1.98]} linea={0} />
    {/* ventana con nieve */}
    <group position={[-0.45, 1.65, -1.97]}>
      <P geo={cajaR(1.2, 1.0, 0.08, 0.03)} color="#f6f2ea" />
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.04, 0.84]} />
        <meshBasicMaterial map={texVentanaNieve()} toneMapped={false} />
      </mesh>
      <P geo={cajaR(0.04, 0.86, 0.04, 0.01)} color="#f6f2ea" position={[0, 0, 0.06]} />
      <P geo={cajaR(1.35, 0.06, 0.18, 0.02)} color="#f6f2ea" position={[0, -0.53, 0.08]} />
    </group>
    <group position={[-0.45, 0, -1.9]}>
      <Radiador />
    </group>
    <group position={CAMITA}>
      <CamitaZ />
    </group>
    <group position={CAMA}>
      <Cama />
    </group>
    <group position={SILLON} rotation={[0, 0.45, 0]}>
      <Sillon />
    </group>
    <group position={ZAPATOS} rotation={[0, -0.3, 0]}>
      <group position={[0, 0, -0.08]}>
        <Zapato />
      </group>
      <group position={[0.03, 0, 0.08]} rotation={[0, 0.15, 0]}>
        <Zapato />
      </group>
    </group>
    <P geo={cajaR(1.9, 0.02, 1.3, 0.01)} color="#ffffff" mapa={texTela('#c8d8ec', '#e8f0fa', 'lunares', [3, 2])} position={[ALFOMBRA[0], 0.01, ALFOMBRA[2]]} linea={0} silueta={0.5} />
    {/* termómetro de pared */}
    <group position={[0.75, 1.55, -1.97]}>
      <P geo={cajaR(0.16, 0.6, 0.03, 0.03)} color="#ffffff" />
      <P geo={cajaR(0.03, 0.42, 0.02, 0.01)} color="#e8e8e8" position={[0, 0.04, 0.02]} linea={0} />
      <P geo={cajaR(0.03, 0.34, 0.02, 0.01)} color="#e0302a" position={[0, 0.0, 0.025]} linea={0} silueta={0} />
      <P geo={esf(0.035, 12)} color="#e0302a" position={[0, -0.21, 0.02]} />
    </group>
    {pelusas > 0 && <Pelusas c={[0.2, 0, -0.35]} n={16} k={pelusas} t={t} />}
  </group>
);

// ---------- tundra ----------
const TX = 40;
const Tundra: React.FC<{t: number; verano: number; nieva?: number; corte?: boolean}> = ({t, verano, nieva = 0, corte = false}) => {
  const suelo = mezcla('#f4f8fc', '#8f9460', verano);
  return (
    <group>
      {!corte && <Plano w={60} h={40} color={suelo} position={[TX, 0, -8]} rotation={[-Math.PI / 2, 0, 0]} />}
      {corte && (
        <>
          <Plano w={60} h={40} color={suelo} position={[TX, 0, -19.6]} rotation={[-Math.PI / 2, 0, 0]} />
          {/* bloque de nieve cortado: se ve el túnel del ratón */}
          <mesh position={[TX, -1, 0.4]}>
            <planeGeometry args={[60, 2]} />
            <meshBasicMaterial color="#e4eef8" toneMapped={false} />
          </mesh>
          <mesh position={[TX + 0.2, -0.16, 0.401]}>
            <planeGeometry args={[3.2, 0.1]} />
            <meshBasicMaterial color="#9fb6d0" />
          </mesh>
          {Array.from({length: 18}, (_, i) => (
            <mesh key={i} position={[TX - 3 + i * 0.4, -0.04 - (i % 3) * 0.2 - 0.25, 0.402]}>
              <planeGeometry args={[0.18, 0.02]} />
              <meshBasicMaterial color="#c8d8ea" />
            </mesh>
          ))}
          <mesh position={[TX, 0.0, 0.4]} rotation={[0, 0, 0]}>
            <planeGeometry args={[60, 0.03]} />
            <meshBasicMaterial color="#b0c4da" />
          </mesh>
        </>
      )}
      {/* lomas lejanas */}
      {[-9, -3, 3, 9, 14].map((x, i) => (
        <P key={i} geo={esf(3, 20)} color={mezcla(i % 2 ? '#eef4fa' : '#e4ecf6', i % 2 ? '#7f8a5a' : '#8a9466', verano)} position={[TX + x, -1.2, -12 - (i % 2) * 3]} scale={[1.6, 0.8, 1]} linea={0} silueta={1} />
      ))}
      {[-7, 6].map((x, i) => (
        <P key={i} geo={G('montZ', () => new THREE.ConeGeometry(4, 5, 6))} color={mezcla('#f6f9fc', '#9aa4ae', verano * 0.6)} position={[TX + x, 2.0, -16]} scale={[1.3, 1, 1]} linea={0} silueta={1} />
      ))}
      {/* montículos de nieve (invierno) o rocas (verano) */}
      {verano < 0.5 &&
        [
          [-1.4, -1.2, 0.5],
          [0.9, -1.6, 0.6],
          [2.2, -0.6, 0.4],
          [-2.4, -2.6, 0.8],
          [0.0, -3.2, 0.7],
        ].map(([x, z, s], i) => <P key={i} geo={esf(s, 18)} color="#ffffff" position={[TX + x, -s * 0.55, z]} scale={[1.6, 1, 1.1]} linea={0} silueta={1} />)}
      {verano >= 0.5 &&
        [
          [-1.3, -1.1, 0.32],
          [0.9, -1.5, 0.4],
          [0.25, -0.75, 0.2],
          [0.55, -0.6, 0.16],
          [2.2, -0.6, 0.3],
          [-2.4, -2.6, 0.55],
          [0.0, -3.2, 0.5],
          [-0.35, -0.8, 0.15],
        ].map(([x, z, s], i) => <P key={i} geo={G(`roca${i % 3}`, () => new THREE.DodecahedronGeometry(1, 0))} color={i % 2 ? '#8a8478' : '#9a9488'} position={[TX + x, s * 0.45, z]} rotation={[i, i * 2, 0]} scale={[s * 1.3, s, s]} />)}
      {verano >= 0.5 &&
        Array.from({length: 14}, (_, i) => (
          <P key={`f${i}`} geo={esf(0.05, 8)} color={i % 3 ? '#6a8a3a' : '#c8b04a'} position={[TX + (rnd(i) - 0.5) * 5, 0.02, -0.3 - rnd(i + 3) * 3]} scale={[1.4, 0.5, 1]} linea={0} silueta={0.6} />
        ))}
      {nieva > 0 &&
        Array.from({length: 46}, (_, i) => {
          const y = 3 - ((t * (0.6 + nieva * 0.8) + rnd(i) * 3) % 3);
          return <Sprite key={i} tex={texCopo()} pos={[TX + (rnd(i + 1) - 0.5) * 6 + Math.sin(t + i) * 0.2 + nieva * ((t * 0.8 + i) % 2) * 0.6, y, (rnd(i + 2) - 0.5) * 4]} escala={[0.06, 0.06]} o={nieva} rot={t + i} />;
        })}
    </group>
  );
};

// ---------- tramos ----------
type Tramo =
  | 'tio'
  | 'cuarto'
  | 'jadea'
  | 'abrigo'
  | 'frio70'
  | 'cocina'
  | 'clima'
  | 'muda'
  | 'estaciones'
  | 'invierno'
  | 'verano'
  | 'disfraz'
  | 'esconde'
  | 'escasea'
  | 'entierra'
  | 'despensa'
  | 'salta'
  | 'caza'
  | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cuarto';
  if (t < ev.es1) return 'jadea';
  if (t < ev.aguanta - 0.3) return 'abrigo';
  if (t < ev.casa1 - 0.4) return 'frio70';
  if (t < ev.necesita - 0.2) return 'cocina';
  if (t < ev.pero2 - 0.15) return 'clima';
  if (t < ev.es3) return 'muda';
  if (t < ev.invierno - 0.3) return 'estaciones';
  if (t < ev.verano - 0.3) return 'invierno';
  if (t < ev.no - 0.3) return 'verano';
  if (t < ev.pero3 - 0.15) return 'disfraz';
  if (t < ev.es4) return 'esconde';
  if (t < ev.esconde - 0.3) return 'escasea';
  if (t < ev.para4 - 0.3) return 'entierra';
  if (t < ev.pero4 - 0.15) return 'despensa';
  if (t < ev.es5) return 'salta';
  if (t < ev.ahora - 0.2) return 'caza';
  return 'final';
};
const EN_TUNDRA = new Set<Tramo>(['frio70', 'clima', 'estaciones', 'invierno', 'verano', 'escasea', 'entierra', 'caza', 'final']);
const CALOR = new Set<Tramo>(['jadea', 'cocina']);

/** Color de pelo según el momento: blanco hasta la muda, café después (en la casa). */
const cafeDe = (t: number, tr: Tramo) => {
  if (tr === 'estaciones') return 0.5 + 0.5 * Math.sin((t - ev.es3) * 2.4);
  if (tr === 'invierno' || tr === 'final' || tr === 'caza' || tr === 'frio70' || tr === 'clima' || tr === 'escasea' || tr === 'entierra') return 0;
  if (tr === 'verano') return 1;
  return t < ev.pero2 ? 0 : r(t, ev.cae - 0.1, 1.3);
};

const ESC = 1.25;
const TIO_X = -0.55;
const JQ: V3 = [0, 1.42, 0.62];
const FOX_C: V3 = [0.25, 0, -0.25];
// tundra
const SN: V3 = [TX, 0, 0];
const HOYO: V3 = [TX + 0.55, 0, -0.1];
const RAT_X = (t: number) => TX - 0.4 + 0.18 * (t - ev.es5);

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enTundra = EN_TUNDRA.has(tr);
  const z: React.ComponentProps<typeof Zorro> = {t, cafe: cafeDe(t, tr)};
  let zp: V3 = FOX_C;
  let zry = -0.4;
  let zrot: V3 = [0, 0, 0];
  let esc = ESC;
  let ver = true;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let tio: React.ReactNode = null;
  let verano = 0;
  let nieva = 0;
  let corte = false;

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const tioX = lerp(-2.7, TIO_X, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    ver = false;
    const enJ: V3 = [TIO_X + JQ[0], JQ[1], JQ[2]];
    tio = (
      <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
        <TioCanada t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} ropa="polar" />
        <group position={[JQ[0], JQ[1] - JH / 2 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), JQ[2]]}>
          <Jaula bandeja="#e0453a" />
          <group position={[0.02, 0.07, 0]} scale={1.0}>
            <Zorro t={t} sienta={r(t, ev.orejas - 0.4, 0.4)} mira={-ventana(t, ev.blanquisimo - 0.4, ev.cola - 0.3, 0.3) * 0.6 - ventana(t, ev.felicidades - 0.2, 99, 0.3) * 0.9} escucha={ventana(t, ev.orejas - 0.2, ev.cola - 0.3, 0.2)} feliz={ventana(t, ev.felicidades - 0.2, 99, 0.3)} cola={1} />
          </group>
        </group>
      </group>
    );
    const cuerpo = mas(enJ, [0.0, -0.02, 0]);
    cam = poseCamara(
      t,
      [
        [0, [-0.9, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.zorrito - 0.5, cuerpo, 2.4, 0.2, 0.12, 32),
        orbP(ev.orejas - 0.4, mas(cuerpo, [0.05, 0.08, 0]), 2.3, 0.45, 0.12, 30),
        orbP(ev.cola - 0.35, mas(cuerpo, [-0.05, -0.04, 0]), 2.4, -0.3, 0.12, 32),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.8], [-0.55, 1.25, 0], 42],
      ],
      0.75,
    );
  } else if (tr === 'cuarto') {
    const u = r(t, ev.camita - 0.4, 0.8);
    zp = [lerp(CAMITA[0] + 0.7, CAMITA[0], u), 0.07 * r(t, ev.camita + 0.3, 0.2), lerp(CAMITA[2] + 0.5, CAMITA[2], u)];
    zry = lerp(2.4, -0.6, r(t, ev.camita + 0.2, 0.4));
    z.anda = u > 0 && u < 1 ? 1 : 0;
    z.echado = r(t, ev.listo - 0.4, 0.4) * 0.6;
    z.feliz = r(t, ev.listo - 0.3, 0.3);
    cam = orb(mas(CAMITA, [0.25, 0.25, 0.2]), lerp(3.1, 2.8, r(t, ev.pones, 2)), 0.25, 0.25, 38);
  } else if (tr === 'jadea' || tr === 'cocina') {
    zp = [0.1, 0, -0.45];
    zry = -0.5;
    z.echado = 1;
    z.jadea = 1;
    z.cabeza = 0.1;
    const vap = tr === 'cocina' ? r(t, ev.calentita - 0.2, 0.4) : 0;
    extra = (
      <>
        {[0, 1, 2].map((i) => (
          <Sprite key={i} tex={texOndas()} pos={[zp[0] - 0.15 + i * 0.18, 0.4 + ((t * 0.4 + i * 0.3) % 0.25), zp[2]]} escala={[0.12, 0.22]} o={0.85} />
        ))}
        {[0, 1].map((i) => {
          const ph = (t * 1.4 + i * 0.5) % 1;
          return <P key={`g${i}`} geo={esf(0.014, 8)} color="#7fc8f0" position={[zp[0] + 0.32 + i * 0.05, 0.25 - ph * 0.2, zp[2] + 0.1]} scale={[1, 1.4, 1]} linea={0} silueta={0.6} sombra={false} />;
        })}
        {vap > 0 &&
          Array.from({length: 6}, (_, i) => {
            const ph = (t * 0.7 + i / 6) % 1;
            return <P key={`v${i}`} geo={esf(0.05, 10)} color="#ffffff" position={[zp[0] - 0.1 + (i % 3) * 0.12, 0.2 + ph * 0.6, zp[2] + (i % 2) * 0.08]} scale={vap * (0.6 + ph)} opacity={0.7 * (1 - ph)} linea={0} silueta={0} sombra={false} />;
          })}
      </>
    );
    cam =
      tr === 'jadea'
        ? poseCamara(t, [orbP(ev.pero1 - 0.15, [0.0, 0.5, -0.7], 3.6, 0.3, 0.35, 40), orbP(ev.jadeando - 0.3, mas(zp, [0.08, 0.12, 0]), 2.3, 0.35, 0.25, 36)], 0.9)
        : poseCamara(t, [orbP(ev.casa1 - 0.4, mas(zp, [0.1, 0.25, 0]), 2.6, 0.2, 0.25, 38), orbP(ev.cocina - 0.4, mas(zp, [0.15, 0.15, 0]), 1.7, 0.35, 0.25, 36)], 0.8);
  } else if (tr === 'abrigo') {
    zp = [0.1, 0, -0.45];
    zry = -0.5;
    z.echado = 1 - r(t, ev.abrigos - 0.4, 0.5);
    z.sienta = r(t, ev.abrigos - 0.2, 0.4);
    z.jadea = 1;
    const brillo = ventana(t, ev.calientes - 0.3, 99, 0.3);
    extra = brillo > 0 ? <Halo pos={[zp[0] + 0.05, 0.3, zp[2]]} o={brillo * (0.25 + 0.1 * Math.sin(t * 6))} escala={0.7} color="#ffb060" /> : null;
    cam = orb(mas(zp, [0.05, 0.25, 0]), lerp(2.5, 2.3, r(t, ev.es1, 2)), 0.35, 0.18, 36);
  } else if (tr === 'frio70' || tr === 'clima' || tr === 'escasea' || tr === 'entierra') {
    nieva = tr === 'frio70' ? 1 : 0.35;
    zp = mas(SN, [0, 0, 0]);
    zry = -0.35;
    if (tr === 'frio70') {
      z.sienta = 1;
      z.feliz = r(t, ev.temblar - 0.2, 0.3);
      z.cola = 0.6;
      cam = orb(mas(zp, [0.0, 0.3, 0]), lerp(3.0, 2.6, r(t, ev.aguanta, 2.5)), 0.3, 0.2, 38);
    } else if (tr === 'clima') {
      const u = r(t, ev.necesita - 0.2, 1.2);
      zp = [lerp(TX - 0.45, TX - 0.05, u), 0, 0];
      zry = -0.2;
      z.anda = u > 0 && u < 1 ? 1 : 0;
      z.feliz = 1;
      z.sienta = r(t, ev.clima - 0.6, 0.3) * 0.7;
      cam = orb([TX - 0.25, 0.3, 0], 4.0, 0.25, 0.2, 38);
    } else if (tr === 'escasea') {
      const u = r(t, ev.es4, 1.6);
      zp = [lerp(TX - 0.8, TX + 0.2, u), 0, -0.1];
      zry = 0;
      z.anda = u < 1 ? 1 : 0;
      z.cabeza = -0.45;
      z.cola = 0.4;
      cam = orb([TX - 0.2, 0.3, -0.1], 3.0, 0.15, 0.25, 40);
    } else {
      zp = [HOYO[0] - 0.35, 0, HOYO[2]];
      zry = 0;
      const cava = ventana(t, ev.esconde - 0.3, ev.sobra + 0.1, 0.15);
      const tapa = ventana(t, ev.despues - 0.5, 99, 0.15);
      z.cava = Math.max(cava, tapa);
      z.agachado = 1;
      z.cabeza = -0.3;
      const pez = r(t, ev.sobra - 0.1, 0.5);
      const hoyo = cl(r(t, ev.esconde - 0.3, 0.8) - r(t, ev.despues - 0.4, 0.8));
      extra = (
        <>
          <mesh position={[HOYO[0], 0.006, HOYO[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={hoyo}>
            <circleGeometry args={[0.13, 24]} />
            <meshBasicMaterial color="#9fb6d0" />
          </mesh>
          <P geo={esf(0.12, 14)} color="#ffffff" position={[HOYO[0] + 0.2, 0, HOYO[2] - 0.1]} scale={[1.2, 0.4 * Math.max(hoyo, 0.2), 1]} linea={0} silueta={0.8} />
          {pez < 1 && (
            <group position={[lerp(zp[0] + 0.3 * esc, HOYO[0], pez), lerp(0.12, -0.03, pez), HOYO[2]]} rotation={[0, 0, -pez * 1.2]}>
              <PezZ />
            </group>
          )}
          {z.cava > 0.1 &&
            Array.from({length: 8}, (_, i) => {
              const ph = (t * 2.2 + i / 8) % 1;
              return <P key={i} geo={esf(0.02, 8)} color="#ffffff" position={[zp[0] - 0.05 - ph * 0.35, Math.sin(ph * Math.PI) * 0.25, zp[2] + (rnd(i) - 0.5) * 0.2]} linea={0} silueta={0.5} sombra={false} />;
            })}
        </>
      );
      cam = orb([HOYO[0] - 0.36, 0.2, HOYO[2]], 3.2, 0.3, 0.3, 38);
    }
  } else if (tr === 'muda') {
    zp = [0.15, 0, -0.35];
    zry = -0.45;
    z.sienta = 1;
    z.mira = -0.2;
    cam = orb(mas(zp, [0.02, 0.28, 0]), lerp(2.5, 2.3, r(t, ev.pero2, 2.5)), 0.3, 0.15, 36);
  } else if (tr === 'estaciones' || tr === 'invierno' || tr === 'verano') {
    verano = tr === 'verano' ? 1 : tr === 'invierno' ? 0 : z.cafe ?? 0;
    nieva = verano < 0.5 ? 0.3 : 0;
    if (tr === 'estaciones') {
      zp = [TX, 0, 0];
      zry = -0.3;
      z.sienta = 1;
      cam = orb([TX + 0.05, 0.3, 0], 2.6, 0.25, 0.2, 38);
    } else {
      const esconde = r(t, (tr === 'invierno' ? ev.esconderse1 : ev.esconderse2) - 0.3, 0.4);
      zp = tr === 'invierno' ? [TX + 0.85, 0, -1.25] : [TX + 0.4, 0, -0.78];
      zry = tr === 'invierno' ? 0.4 : -0.2;
      z.agachado = esconde;
      z.echado = esconde * 0.5;
      z.cabeza = esconde * -0.1;
      cam = orb(tr === 'invierno' ? [TX + 0.75, 0.3, -1.15] : [TX + 0.3, 0.25, -0.75], lerp(3.2, 2.8, r(t, tr === 'invierno' ? ev.invierno : ev.verano, 2)), 0.2, 0.18, 38);
    }
  } else if (tr === 'disfraz') {
    zp = [0.15, 0, -0.35];
    zry = -0.45;
    z.sienta = 1;
    z.feliz = r(t, ev.disfrazando - 0.2, 0.3);
    z.disfraz = r(t, ev.disfrazando - 0.25, 0.35);
    cam = orb(mas(zp, [0.0, 0.28, 0]), 2.7, 0.45, 0.12, 34);
  } else if (tr === 'esconde' || tr === 'despensa') {
    const spots: [V3, number][] = [
      [mas(ZAPATOS, [0.04, 0.16, 0.06]), ev.zapatos - 0.2],
      [mas(SILLON, [0.05, 0.62, 0.12]), ev.sillon - 0.2],
      [mas(CAMA, [-0.35, 0.05, 1.1]), ev.cama - 0.2],
    ];
    extra = (
      <>
        {spots.map(([p, t0], i) => {
          const k = r(t, t0, 0.3);
          const brilla = tr === 'despensa' ? 0.5 + 0.2 * Math.sin(t * 5 + i) : ventana(t, t0, t0 + 1.0, 0.2);
          return (
            <group key={i}>
              <group position={p} rotation={[0, i * 1.3, 0]} scale={0.9 + Math.sin(k * Math.PI) * 0.4}>
                <Carne />
              </group>
              {brilla > 0 && <Halo pos={[p[0], p[1] + 0.03, p[2]]} o={brilla * 0.5} escala={0.3} color="#fff0a0" />}
            </group>
          );
        })}
      </>
    );
    if (tr === 'esconde') {
      ver = t < ev.zapatos - 0.45 || t > ev.cama + 0.6;
      zp = [0.3, 0, -0.1];
      zry = -0.6;
      z.cafe = 1;
      z.feliz = 1;
      z.sienta = 0.6;
      cam = cortes(t, [
        [ev.pero3 - 0.15, [0.1, 0.5, -0.6], 4.2, 0.12, 0.3, 42],
        [ev.zapatos - 0.45, mas(ZAPATOS, [0.05, 0.12, 0]), 1.3, 0.25, 0.3, 34],
        [ev.sillon - 0.45, mas(SILLON, [0.1, 0.5, 0.1]), 1.9, 0.45, 0.3, 36],
        [ev.cama - 0.45, mas(CAMA, [-0.35, 0.2, 1.0]), 1.6, -0.15, 0.25, 36],
      ]);
    } else {
      zp = [0.3, 0, -0.1];
      zry = -0.6;
      z.cafe = 1;
      z.feliz = 1;
      z.sienta = 0.8;
      cam = orb([0.15, 0.55, -0.7], lerp(4.6, 4.2, r(t, ev.para4, 2)), 0.1, 0.3, 42);
    }
  } else if (tr === 'salta') {
    const u = cl((t - (ev.salta1 - 0.15)) / 0.7);
    const P0: V3 = [-0.15, 0, -0.2];
    const P1: V3 = [0.22, 0, -0.2];
    if (u <= 0) {
      zp = P0;
      zry = 0;
      z.agachado = r(t, ev.pero4, 0.3);
    } else if (u < 1) {
      zp = [lerp(P0[0], P1[0], u), Math.sin(u * Math.PI) * 0.55 + (u > 0.85 ? -(u - 0.85) * 0.5 : 0), P0[2]];
      zry = 0;
      zrot = [0, 0, -u * 1.5];
    } else {
      zp = [P1[0], -0.02, P1[2]];
      zrot = [0, 0, -1.5];
      zry = 0;
      z.patalea = 1;
    }
    z.cafe = 1;
    const choque = ventana(t, ev.salta1 + 0.55, ev.alfombra + 0.6, 0.1);
    extra = choque > 0 ? [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[P1[0] + 0.15 + (i - 1) * 0.14, 0.12 + (i % 2) * 0.1, P1[2] + 0.1]} escala={[0.09, 0.09]} o={choque} rot={t * 5 + i} />) : null;
    cam = orb([-0.02, 0.35, -0.2], 3.9, 0.15, 0.22, 38);
  } else if (tr === 'caza') {
    corte = true;
    nieva = 0.25;
    const salto = cl((t - (ev.salta2 - 0.1)) / 1.05);
    const X0 = TX - 0.1;
    const XR = TX + 0.35;
    const sale = r(t, ev.cazar - 0.9, 0.35);
    if (salto <= 0) {
      zp = [X0, 0, 0.1];
      zry = 0;
      z.escucha = ventana(t, ev.escucha - 0.4, ev.salta2, 0.2);
      z.cabeza = -0.2 - z.escucha * 0.2;
      z.agachado = r(t, ev.salta2 - 0.35, 0.25);
    } else if (sale <= 0) {
      const v = Math.min(salto, 1);
      zp = [lerp(X0, XR, v), Math.sin(v * Math.PI) * 0.75 - (v > 0.8 ? (v - 0.8) * 0.9 : 0), 0.1];
      zrot = [0, 0, -Math.min(1.55, v * 2.2)];
      z.patalea = v >= 1 ? 1 : 0;
      z.cola = 1;
    } else {
      zp = [XR - 0.05, lerp(-0.15, 0, sale), 0.1];
      zrot = [0, 0, lerp(-1.55, 0, sale)];
      zry = lerp(0, -0.5, sale);
      z.raton = true;
      z.feliz = 1;
      z.sienta = sale * 0.6;
    }
    const ratX = Math.min(RAT_X(t), XR);
    const atrapado = salto >= 0.95;
    const puff = ventana(t, ev.salta2 - 0.1 + 0.9, ev.salta2 + 1.6, 0.1);
    const puff2 = ventana(t, ev.cazar - 0.95, ev.cazar - 0.3, 0.1);
    const oye = ventana(t, ev.escucha - 0.3, ev.salta2, 0.2);
    extra = (
      <>
        {!atrapado && (
          <group position={[ratX, -0.205, 0.42]}>
            <Raton t={t} anda={1} />
          </group>
        )}
        {oye > 0 && [0, 1, 2].map((i) => <Sprite key={i} tex={texOndas()} pos={[X0 + 0.32 + i * 0.07, 0.12 - i * 0.02, 0.15]} escala={[0.06, 0.12]} o={oye * (0.5 + 0.5 * Math.sin(t * 10 + i))} rot={Math.PI / 2 + 0.6} />)}
        {Math.max(puff, puff2) > 0 &&
          Array.from({length: 10}, (_, i) => {
            const a = (i / 10) * Math.PI;
            const u = puff > 0 ? r(t, ev.salta2 + 0.8, 0.6) : r(t, ev.cazar - 0.95, 0.6);
            return <P key={`p${i}`} geo={esf(0.05, 10)} color="#ffffff" position={[XR + 0.1 + Math.cos(a) * (0.05 + u * 0.3), Math.sin(a) * (0.05 + u * 0.25), 0.1]} scale={Math.max(puff, puff2) * (1 - u * 0.4)} linea={0} silueta={0.8} sombra={false} />;
          })}
      </>
    );
    cam = poseCamara(t, [orbP(ev.es5, [TX - 0.05, 0.05, 0.3], 3.6, 0.0, 0.12, 38), orbP(ev.salta2 - 0.3, [TX + 0.12, 0.25, 0.3], 3.1, 0.0, 0.12, 40), orbP(ev.cazar - 1.0, [XR - 0.05, 0.12, 0.3], 2.7, 0.05, 0.12, 36)], 0.7);
  } else {
    // final en la nieve
    nieva = 0.4;
    const J: V3 = [TX - 0.25, 0, 0.45];
    const sale = r(t, ev.ahora, 1.0);
    const salto = cl((t - (ev.lanzandose - 0.25)) / 0.9);
    const X1 = J[0] + 1.15;
    const X2 = X1 + 0.3;
    zp = [lerp(J[0], X1, sale), 0.07 * (1 - cl(sale * 2.5 - 0.6)), J[2]];
    z.anda = sale > 0 && sale < 1 ? 1 : 0;
    const mira = ventana(t, ev.zorro2 - 0.5, ev.mejor, 0.3);
    z.mira = -mira * 0.6;
    z.sienta = mira * 0.7;
    z.feliz = 1;
    zry = -mira * 1.0;
    if (salto > 0) {
      zp = [lerp(X1, X2, salto), Math.sin(salto * Math.PI) * 0.6 - (salto > 0.8 ? (salto - 0.8) * 0.8 : 0), J[2]];
      zrot = [0, 0, -Math.min(1.55, salto * 2.2)];
      z.patalea = salto >= 1 ? 1 : 0;
      z.feliz = 0;
    }
    const puff = ventana(t, ev.lanzandose - 0.25 + 0.75, ev.lanzandose + 1.4, 0.1);
    extra = (
      <>
        <group position={J}>
          <Jaula abre={r(t, ev.ahora - 0.3, 0.4)} bandeja="#e0453a" />
        </group>
        {puff > 0 &&
          Array.from({length: 10}, (_, i) => {
            const a = (i / 10) * Math.PI;
            const u = r(t, ev.lanzandose + 0.5, 0.6);
            return <P key={`p${i}`} geo={esf(0.05, 10)} color="#ffffff" position={[X2 + 0.1 + Math.cos(a) * (0.05 + u * 0.3), Math.sin(a) * (0.05 + u * 0.25), J[2]]} scale={puff * (1 - u * 0.4)} linea={0} silueta={0.8} sombra={false} />;
          })}
      </>
    );
    tio = (
      <group position={[TX - 0.8, 0, -0.15]} rotation={[0, 0.5, 0]}>
        <TioCanada t={t} anda={0} brazos={0.2} saluda={ventana(t, ev.nieve3 - 0.4, 99, 0.3)} ropa="polar" />
      </group>
    );
    cam = cortes(t, [
      [0, [TX - 0.3, 1.15, 0.2], 5.5, 0.15, 0.15, 40],
      [ev.entiendes + 0.1, [TX + 0.85, 0.22, 0.45], 2.3, -0.3, 0.12, 36],
      [ev.verlo - 0.3, [TX + 0.2, 0.95, 0.0], 7.6, 0.12, 0.2, 42],
    ]);
  }

  const luz = enTundra ? (
    <LucesSuaves area={6} centro={[TX, 0.3, -0.3]} dir={[0.4, 1, 0.6]} sol={1.15} cielo={2.4} tono={verano > 0.5 ? '#fff0d0' : '#f0f6ff'} />
  ) : (
    <LucesSuaves area={4} centro={[0, 0.4, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono={CALOR.has(tr) ? '#ffe2c0' : '#fff4e2'} />
  );
  const pelusas = !enTundra && t > ev.cae - 0.2 ? cl((t - (ev.cae - 0.2)) / 1.6) : 0;
  return (
    <ConAcabado>
      <Camara {...tele(cam, enTundra ? 1.5 : 1.9)} />
      {luz}
      <PostAO radio={0.45} fuerza={0.35} />
      {!enTundra && <Cuarto t={t} pelusas={pelusas} />}
      {enTundra && <Tundra t={t} verano={verano} nieva={nieva} corte={corte} />}
      {tio}
      {ver && (
        <group position={zp} rotation={[0, zry, 0]}>
          <group rotation={zrot} scale={esc}>
            <Zorro {...z} />
          </group>
        </group>
      )}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  zorro: (
    <g>
      <path d="M24 40 L22 18 L40 30Z M76 40 L78 18 L60 30Z" fill="#f7f8fc" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={54} rx={30} ry={24} fill="#f7f8fc" stroke="#16171c" strokeWidth={4} />
      <path d="M38 64 C44 76 56 76 62 64" fill="#e2e7f0" stroke="#16171c" strokeWidth={3} />
      <circle cx={40} cy={50} r={4} fill="#16171c" />
      <circle cx={60} cy={50} r={4} fill="#16171c" />
      <ellipse cx={50} cy={64} rx={5} ry={4} fill="#16171c" />
    </g>
  ),
  zorroCafe: (
    <g>
      <path d="M24 40 L22 18 L40 30Z M76 40 L78 18 L60 30Z" fill="#8a6446" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={54} rx={30} ry={24} fill="#8a6446" stroke="#16171c" strokeWidth={4} />
      <path d="M38 64 C44 76 56 76 62 64" fill="#c9ab84" stroke="#16171c" strokeWidth={3} />
      <circle cx={40} cy={50} r={4} fill="#16171c" />
      <circle cx={60} cy={50} r={4} fill="#16171c" />
      <ellipse cx={50} cy={64} rx={5} ry={4} fill="#16171c" />
    </g>
  ),
  colaEsponja: (
    <g>
      <path d="M12 74 C26 92 70 90 88 38 C92 26 76 18 70 30 C60 58 40 66 22 60Z" fill="#f7f8fc" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  orejaCorta: (
    <g>
      <path d="M26 80 C20 50 30 26 50 22 C70 26 80 50 74 80Z" fill="#f7f8fc" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M38 74 C36 52 42 38 50 36 C58 38 64 52 62 74Z" fill="#c9ced8" />
    </g>
  ),
  menos70: (
    <g>
      <rect x={42} y={10} width={16} height={62} rx={8} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <rect x={46} y={52} width={8} height={20} fill="#2f6fe0" />
      <circle cx={50} cy={78} r={12} fill="#2f6fe0" stroke="#16171c" strokeWidth={4} />
      <path d="M70 26 L86 26 M78 18 L78 34" stroke="#16171c" strokeWidth={0} />
      <path d="M68 30 L84 30" stroke="#2f6fe0" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  calor: (
    <g>
      <rect x={42} y={10} width={16} height={62} rx={8} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <rect x={46} y={18} width={8} height={54} fill="#e0302a" />
      <circle cx={50} cy={78} r={12} fill="#e0302a" stroke="#16171c" strokeWidth={4} />
      <path d="M72 30 C78 24 66 18 72 12 M82 34 C88 28 76 22 82 16" stroke="#ff8a1c" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  nieve: (
    <g>
      <path d="M8 70 C24 54 40 62 52 56 C66 48 80 58 92 52 L92 88 L8 88Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={30} cy={26} r={5} fill="#9fd0f4" />
      <circle cx={60} cy={18} r={4} fill="#9fd0f4" />
      <circle cx={76} cy={34} r={5} fill="#9fd0f4" />
    </g>
  ),
  disfraz: (
    <g>
      <circle cx={34} cy={42} r={14} fill="#dff4fb" stroke="#16171c" strokeWidth={5} />
      <circle cx={66} cy={42} r={14} fill="#dff4fb" stroke="#16171c" strokeWidth={5} />
      <path d="M48 42 L52 42" stroke="#16171c" strokeWidth={5} />
      <path d="M26 72 C36 60 46 66 50 70 C54 66 64 60 74 72 C64 74 56 72 50 76 C44 72 36 74 26 72Z" fill="#3a2416" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  despensa: (
    <g>
      <rect x={16} y={10} width={68} height={80} rx={6} fill="#c98a4a" stroke="#16171c" strokeWidth={4} />
      <path d="M16 38 L84 38 M16 64 L84 64" stroke="#16171c" strokeWidth={4} />
      <rect x={24} y={20} width={14} height={16} rx={3} fill="#e0453a" />
      <rect x={46} y={46} width={14} height={16} rx={3} fill="#f2c14e" />
      <circle cx={68} cy={28} r={7} fill="#7fbf4a" />
      <circle cx={34} cy={76} r={7} fill="#e0453a" />
    </g>
  ),
  raton: (
    <g>
      <ellipse cx={46} cy={60} rx={26} ry={16} fill="#8a7a6a" stroke="#16171c" strokeWidth={4} />
      <circle cx={68} cy={44} r={10} fill="#c8a8a0" stroke="#16171c" strokeWidth={3} />
      <circle cx={74} cy={58} r={3} fill="#16171c" />
      <path d="M20 62 C8 60 8 76 18 80" stroke="#c8a8a0" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  clavado: (
    <g>
      <path d="M8 66 C30 56 70 56 92 66 L92 90 L8 90Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <path d="M50 60 L40 30 C36 18 60 14 62 26 L58 60Z" fill="#f7f8fc" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M60 24 C76 10 90 18 84 30" stroke="#16171c" strokeWidth={4} fill="#f7f8fc" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.islandia - 0.05, 'copo', 'de Islandia'],
  [ev.orejas - 0.05, 'orejaCorta', 'orejas cortitas'],
  [ev.zorro1 - 0.05, 'zorro', 'zorro ártico', 'ok', ev.zorro1 + 0.3],
  [ev.camita - 0.05, 'camita', 'una camita', 'ok', ev.listo],
  [ev.jadeando - 0.05, 'calor', 'jadeando', 'no', ev.tirado],
  [ev.abrigos - 0.05, 'menos70', 'abrigo calentito'],
  [ev.calentita - 0.05, 'calor', 'se cocina', 'no', ev.cocina + 0.2],
  [ev.clima + 0.5, '', ''],
  [ev.cae - 0.05, 'zorro', 'se le cae el pelo'],
  [ev.cambia - 0.05, 'calendario', 'cambia con las estaciones'],
  [ev.nieve1 - 0.15, 'nieve', 'blanco en la nieve', 'ok', ev.nieve1 + 0.2],
  [ev.enfermo - 0.1, 'enfermo', 'no está enfermo', 'no', ev.enfermo + 0.25],
  [ev.zapatos - 0.05, 'zapato', 'en tus zapatos'],
  [ev.cama - 0.05, 'cama', 'debajo de la cama'],
  [ev.esconde - 0.05, 'cavar', 'esconde lo que sobra'],
  [ev.salta1 - 0.05, 'saltar', 'salta de cabeza'],
  [ev.ratoncitos - 0.05, 'raton', 'ratoncitos'],
  [ev.salta2 - 0.05, 'saltar', 'salta alto'],
  [ev.nieve3 - 0.1, 'nieve', 'en la nieve', 'ok', ev.nieve3 + 0.25],
];
const DER: Ic[] = [
  [ev.blanquisimo - 0.05, 'zorro', 'blanquísimo'],
  [ev.cola - 0.05, 'colaEsponja', 'cola esponjosa'],
  [ev.felicidades + 0.3, '', ''],
  [ev.cuarto - 0.05, 'casa', 'en tu cuarto', 'ok', ev.listo],
  [ev.tirado - 0.05, 'triste', 'tirado en el piso'],
  [ev.setenta - 0.05, 'copo', '70 bajo cero', 'ok', ev.temblar],
  [ev.frio - 0.05, 'hielo', 'frío de verdad', 'ok', ev.clima - 0.3],
  [ev.cafe1 - 0.05, 'zorroCafe', 'se pone café'],
  [ev.verano - 0.05, 'piedras', 'café en las rocas', 'ok', ev.rocas + 0.2],
  [ev.disfrazando - 0.1, 'disfraz', 'se disfraza', 'ok', ev.disfrazando + 0.3],
  [ev.sillon - 0.05, 'sillon', 'en el sillón'],
  [ev.escasea - 0.05, 'plato', 'la comida escasea', 'no', ev.escasea + 0.3],
  [ev.despensa - 0.1, 'despensa', 'una despensa', 'ok', ev.despensa + 0.2],
  [ev.alfombra - 0.05, 'golpe', 'contra la alfombra', 'no', ev.alfombra + 0.3],
  [ev.escucha - 0.05, 'oido', 'los escucha'],
  [ev.clava - 0.05, 'clavado', 'de cabeza', 'ok', ev.cabeza2 + 0.2],
  [ev.cazar + 0.5, '', ''],
  [ev.lanzandose - 0.05, 'clavado', 'de cabeza'],
];

const ROJAS = new Set([
  'islandia', 'zorrito', 'blanquísimo', 'orejas', 'cortitas', 'cola', 'esponjosa', 'felicidades', 'zorro', 'ártico', 'camita', 'cuarto', 'listo', 'días', 'jadeando', 'tirado', 'piso', 'abrigos', 'calientes', 'mundo',
  '70', 'grados', 'cero', 'temblar', 'calentita', 'cocina', 'frío', 'verdad', 'clima', 'cae', 'pelo', 'blanco', 'café', 'abrigo', 'estaciones', 'invierno', 'nieve', 'verano', 'rocas', 'enfermo', 'disfrazando',
  'comida', 'escondida', 'zapatos', 'sillón', 'cama', 'escasea', 'esconde', 'sobra', 'después', 'despensa', 'salta', 'cabeza', 'alfombra', 'caza', 'ratoncitos', 'escucha', 'alto', 'clava', 'cazar', 'lanzándose',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const ZorroVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const tundra = EN_TUNDRA.has(tr);
  const fondo = tundra ? (tr === 'verano' ? 'linear-gradient(#8fd0ef, #e8f0e0 75%)' : 'linear-gradient(#b8d8ee, #f4f8fc 75%)') : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  const calor = CALOR.has(tr) ? 0.35 + 0.1 * Math.sin(t * 4) : 0;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      {calor > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,140,40,0) 40%, rgba(255,110,30,0.55) 100%)', opacity: calor * 2}} />}
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="-70 °C" color="#2f6fe0" o={ventana(t, ev.setenta - 0.1, ev.casa1 - 0.5, 0.2)} y={430} size={150} fuente={FUENTE} />
      <Titulo texto="¡SE COCINA!" color="#e0453a" o={ventana(t, ev.cocina - 0.15, ev.necesita - 0.3, 0.15)} y={430} size={120} fuente={FUENTE} />
      <Confeti t={t} t0={ev.cabeza3 + 0.2} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <SelloBreve t={t} t0={ev.clima} t1={ev.pero2 - 0.25} texto="¡SU CLIMA!" color="#2f6fe0" top={430} />
      <SelloBreve t={t} t0={ev.cazar} t1={ev.ahora - 0.25} texto="¡ASÍ CAZA!" color="#e0453a" top={430} />
      <Sello t={t} t0={ev.cabeza3 + 0.3} texto="EN LA NIEVE" sub="lanzándose de cabeza" color="#2f6fe0" top={380} />
      <NombreFlecha t={t} t0={ev.zorro1 - 0.05} texto="ZORRO ÁRTICO" x={540} y={1150} desde={[720, 1090]} punta={[600, 930]} hasta={ev.pones - 0.5} />
      <Audio src={staticFile('zorro/voz.wav')} />
      <Audio src={staticFile('zorro/musica.wav')} />
    </AbsoluteFill>
  );
};
