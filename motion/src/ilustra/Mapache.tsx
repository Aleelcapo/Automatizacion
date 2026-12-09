import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/mapache.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, Plano, PostAO, cajaR, capsula, texParedPaneles, texPisoTablas, texTela, toro} from './acabado';
import {tele} from './Fenec';
import {Patio} from './Capibara';
import {FUENTE} from '../serie/tema';

export const DURACION_MAPACHE = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  canada: T('canadá'),
  bicho: T('bicho'),
  antifaz: T('antifaz'),
  cola: T('cola'),
  anillos: T('anillos'),
  manitas: T('manitas'),
  persona: T('persona'),
  felicidades: T('felicidades'),
  mapache1: T('mapache', 1),
  pones: T('pones'),
  patio: T('patio'),
  sobras: T('sobras'),
  listo: T('listo'),
  pero1: T('pero', 1),
  manana: T('mañana'),
  refri1: T('refrigerador', 1),
  abierto: T('abierto'),
  cocina: T('cocina'),
  patas: T('patas'),
  arriba: T('arriba'),
  es1: T('manos', 1) - 0.36,
  manos: T('manos', 1),
  nervios: T('nervios'),
  yemas: T('yemas'),
  dedos: T('dedos'),
  abre: T('abre'),
  frascos: T('frascos'),
  picaportes: T('picaportes'),
  cierres: T('cierres'),
  candados: T('candados'),
  para: T('para'),
  casa: T('casa'),
  rompe: T('rompecabezas'),
  juego: T('juego'),
  pero2: T('pero', 2),
  metiendo: T('metiendo'),
  agua: T('agua'),
  lavara: T('lavara'),
  es3: T('lavando') - 0.6,
  lavando: T('lavando'),
  mojadas: T('mojadas'),
  siente: T('siente'),
  toca: T('toca'),
  revisa: T('revisa'),
  comerla: T('comérsela'),
  pero3: T('pero', 3),
  noche1: T('noche', 1),
  dormir: T('dormir'),
  es4: T('sale') - 0.65,
  sale: T('sale'),
  duermes: T('duermes'),
  explorando: T('explorando'),
  vaciando: T('vaciando'),
  basura: T('basura'),
  pero4: T('pero', 4),
  grande: T('grande'),
  muerde: T('muerde'),
  grune: T('gruñe'),
  es5: T('crece') - 0.38,
  crece: T('crece'),
  bebe: T('bebé'),
  jugueton: T('juguetón'),
  vuelve: T('vuelve', 2),
  salvaje: T('salvaje'),
  territorial: T('territorial'),
  fuerte: T('fuerte'),
  lugares: T('lugares'),
  ilegal: T('ilegal'),
  ahora: T('ahora'),
  entiendes: T('entiendes'),
  mapache3: T('mapache', 3),
  mejor: T('mejor', 2),
  bosque: T('bosque'),
  lejos: T('lejos'),
  refri2: T('refrigerador', 2),
};

export type V3 = [number, number, number];
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- mapache ----------
const PELO = '#8f8b84';
const PELO_C = '#c8c2b6';
const NEGRO = '#2a2522';
const BLANCO = '#f4f0e8';
let _anillos: THREE.CanvasTexture | null = null;
const texAnillos = () =>
  (_anillos ??= canvasTex(
    256,
    32,
    (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#c9c3b6' : '#2e2925';
        g.fillRect(i * 32, 0, 32, 32);
      }
    },
    [1.5, 1],
  ));
const geoColaM = G('mapCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.07, -0.025, 0), new THREE.Vector3(-0.15, -0.045, 0), new THREE.Vector3(-0.23, -0.04, 0), new THREE.Vector3(-0.29, -0.015, 0)],
    (u) => (u > 0.92 ? lerp(0.034, 0.012, (u - 0.92) / 0.08) : 0.022 + 0.014 * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.7)),
    48,
    14,
  ),
);

/** Mano negra con cinco deditos (apunta a -Y). */
const ManoM: React.FC = () => (
  <group>
    <P geo={esf(0.017, 12)} color={NEGRO} scale={[1.1, 0.75, 1.25]} />
    {[-2, -1, 0, 1, 2].map((k) => (
      <P key={k} geo={capsula(0.0046, 0.016, 6)} color={NEGRO} position={[0.004 * (2 - Math.abs(k)) * 0.5, -0.017, k * 0.0072]} rotation={[k * 0.28, 0, 0.15]} linea={0} silueta={0.7} />
    ))}
  </group>
);

/** Mapache mirando a +X, patas en y=0. */
export const Mapache: React.FC<{
  t: number;
  anda?: number;
  sienta?: number;
  manos?: number;
  alza?: number;
  frota?: number;
  mira?: number;
  cabeza?: number;
  boca?: number;
  mastica?: number;
  enojo?: number;
  feliz?: number;
  cola?: number;
  brillo?: number;
  olfatea?: number;
}> = ({t, anda = 0, sienta = 0, manos = 0, alza = 0, frota = 0, mira = 0, cabeza = 0, boca = 0, mastica = 0, enojo = 0, feliz = 0, cola = 1, brillo = 0, olfatea = 0}) => {
  const cic = t * 11;
  const pata = (f: number) => Math.sin(cic + f) * 0.55 * anda;
  const bote = anda * Math.abs(Math.sin(cic)) * 0.008 + feliz * Math.abs(Math.sin(t * 7)) * 0.012;
  const S = sienta * 1.15;
  const bocaA = Math.max(boca, mastica * (0.3 + 0.3 * Math.abs(Math.sin(t * 14))));
  const hoc = olfatea * Math.sin(t * 9) * 0.18;
  return (
    <group position={[enojo * Math.sin(t * 40) * 0.002, bote - sienta * 0.03, 0]}>
      {/* patas de atrás: pie largo y plano */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-0.085 + sienta * 0.03, 0.1, s * 0.058]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) * (1 - sienta)]}>
          <P geo={esf(0.042, 16)} color={PELO} position={[0, 0.0, 0]} scale={[1.1, 1.15, 0.8]} />
          <P geo={capsula(0.02, 0.05)} color={NEGRO} position={[0.005, -0.055, 0]} />
          <P geo={esf(0.02, 12)} color={NEGRO} position={[0.03 + sienta * 0.02, -0.093, 0]} scale={[2.0, 0.5, 1]} />
        </group>
      ))}
      {/* cuerpo: gira en la cadera para sentarse */}
      <group position={[-0.09, 0.125, 0]} rotation={[0, 0, S]}>
        <P geo={esf(0.088, 26)} color={PELO} position={[0.0, 0.015, 0]} scale={[1.12, 1.0, 0.95]} />
        <P geo={capsula(0.072, 0.13, 24)} color={PELO} position={[0.1, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.92]} />
        <P geo={capsula(0.052, 0.12, 18)} color={PELO_C} position={[0.11, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} silueta={0} />
        <P geo={esf(0.068, 22)} color={PELO} position={[0.18, -0.005, 0]} scale={[1, 1, 0.92]} />
        {/* cola anillada y peluda */}
        <group position={[-0.085, 0.02, 0]} rotation={[Math.sin(t * 2.1) * 0.12 * cola, 0, -S + lerp(-0.35, 0.25, cola) + Math.sin(t * 1.6) * 0.06]}>
          <P geo={geoColaM} color="#ffffff" mapa={texAnillos()} />
        </group>
        {/* patas de adelante con manitas */}
        {[-1, 1].map((s) => {
          const fr = frota * Math.sin(t * 16 + (s > 0 ? 0 : Math.PI)) * 0.25;
          const rz = -S * (1 - manos) + pata(s > 0 ? Math.PI : 0) * (1 - sienta) + alza * 1.3 + fr;
          return (
            <group key={s} position={[0.185, -0.025, s * 0.048]} rotation={[s * (manos * sienta * 0.25 - frota * 0.15), 0, rz]}>
              <P geo={capsula(0.02, 0.055)} color={PELO} position={[0, -0.035, 0]} />
              <P geo={capsula(0.016, 0.03)} color={NEGRO} position={[0, -0.075, 0]} />
              <group position={[0.004, -0.1, 0]}>
                <ManoM />
              </group>
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0.235, 0.045, 0]} rotation={[0, mira, -S * 0.9 + cabeza - olfatea * 0.2]}>
          <P geo={esf(0.058, 26)} color={PELO} position={[0.045, 0.02, 0]} scale={[1, 0.88, 1.1]} />
          {/* mejillas blancas peludas */}
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.03, 14)} color={BLANCO} position={[0.07, -0.008, s * 0.042]} scale={[0.9, 0.85, 1]} silueta={0.8} />
          ))}
          {/* hocico */}
          <group rotation={[0, hoc, 0]}>
            <P geo={esf(0.03, 16)} color={BLANCO} position={[0.105, -0.008, 0]} scale={[1.35, 0.78, 0.9]} />
            <P geo={esf(0.011, 10)} color="#141010" position={[0.146, -0.002, 0]} scale={[0.8, 0.85, 1.1]} />
            <P geo={capsula(0.009, 0.04, 6)} color="#4a4540" position={[0.088, 0.03, 0]} rotation={[0, 0, Math.PI / 2 - 0.35]} linea={0} silueta={0} />
            {bocaA > 0.04 && (
              <group position={[0.11, -0.03, 0]}>
                <P geo={esf(0.017, 10)} color="#8a2f30" scale={[1.3, 0.4 + bocaA, 0.8]} silueta={0.6} />
                {[-1, 1].map((s) => (
                  <P key={s} geo={G('colmilloM', () => new THREE.ConeGeometry(0.0035, 0.013, 6))} color="#ffffff" position={[0.012, 0.009 * (0.4 + bocaA), s * 0.008]} rotation={[0, 0, Math.PI]} silueta={0.4} linea={0} />
                ))}
              </group>
            )}
          </group>
          {/* antifaz negro, cejas blancas y ojos */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.026, 16)} color={NEGRO} position={[0.083, 0.014, s * 0.032]} rotation={[0, s * 0.35, 0]} scale={[0.55, 0.72, 1.3]} silueta={0.6} />
              <P geo={esf(0.017, 12)} color={BLANCO} position={[0.086, 0.04, s * 0.028]} rotation={[0, s * 0.3, enojo * s * 0.5]} scale={[0.45, 0.42, 1.2]} silueta={0.5} linea={0} />
              <P geo={esf(0.0095, 12)} color={brillo > 0.5 ? '#d9ff8a' : '#120e0c'} position={[0.097, 0.016, s * 0.028]} silueta={0} linea={0} />
              <P geo={esf(0.003, 6)} color="#ffffff" position={[0.105, 0.02, s * 0.029]} silueta={0} linea={0} sombra={false} />
              {/* oreja redonda con borde blanco */}
              <group position={[0.02, 0.058, s * 0.042]} rotation={[s * 0.35, 0, 0.1]}>
                <P geo={esf(0.022, 14)} color={BLANCO} scale={[0.4, 1, 0.95]} />
                <P geo={esf(0.016, 12)} color="#5a544c" position={[0.006, -0.003, 0]} scale={[0.3, 0.9, 0.8]} silueta={0} linea={0} />
              </group>
            </group>
          ))}
          {feliz > 0.3 && <P geo={G('sonrisaM', () => new THREE.TorusGeometry(0.012, 0.0025, 6, 16, Math.PI))} color="#2a1810" position={[0.128, -0.022, 0]} rotation={[0, Math.PI / 2, Math.PI]} linea={0} silueta={0} />}
        </group>
      </group>
    </group>
  );
};

/** Dónde quedan las manos del mapache (punto medio entre ambas), en el mundo. */
const manoLocal = (sienta: number, manos: number, alza: number): [number, number] => {
  const S = sienta * 1.15;
  const py = 0.125 - sienta * 0.03;
  const sx = -0.09 + 0.185 * Math.cos(S) + 0.025 * Math.sin(S);
  const sy = py + 0.185 * Math.sin(S) - 0.025 * Math.cos(S);
  const a = S - S * (1 - manos) + alza * 1.3;
  return [sx + Math.sin(a) * 0.115, sy - Math.cos(a) * 0.115];
};
const enMano = (mp: [number, number, number], mry: number, esc: number, sienta: number, manos: number, alza: number): [number, number, number] => {
  const [x, y] = manoLocal(sienta, manos, alza);
  return [mp[0] + x * esc * Math.cos(mry), mp[1] + y * esc, mp[2] - x * esc * Math.sin(mry)];
};

// ---------- tío Claudio vestido para Canadá ----------
let _cuadros: THREE.CanvasTexture | null = null;
const texCuadros = () =>
  (_cuadros ??= canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = '#c8322c';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(25,18,18,0.75)';
      for (let i = 0; i < 4; i++) {
        g.fillRect(i * 64 + 16, 0, 26, 256);
        g.fillRect(0, i * 64 + 16, 256, 26);
      }
      g.fillStyle = 'rgba(25,18,18,0.35)';
      for (let i = 0; i < 4; i++) {
        g.fillRect(i * 64 + 50, 0, 5, 256);
        g.fillRect(0, i * 64 + 50, 256, 5);
      }
    },
    [2, 2],
  ));
let _pijama: THREE.CanvasTexture | null = null;
const texPijama = () => (_pijama ??= texTela('#8fb8e8', '#ffffff', 'rayas', [3, 3]));
type Ropa = 'canada' | 'pijama' | 'polar';
export const TioCanada: React.FC<{t: number; anda: number; brazos: number; saluda: number; susto?: number; ropa?: Ropa}> = ({t, anda, brazos, saluda, susto = 0, ropa = 'canada'}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const pij = ropa === 'pijama';
  const polar = ropa === 'polar';
  const SACO = polar ? '#2f7fd0' : '#ffffff';
  const mapaSaco = polar ? undefined : pij ? texPijama() : texCuadros();
  const PANT = pij ? '#8fb8e8' : polar ? '#3a3f4a' : '#3d5a80';
  const gordo = polar ? 1.1 : 1;
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color={PANT} position={[0, -0.43, 0]} mapa={pij ? texPijama() : undefined} />
          {!pij && <P geo={cajaR(0.22, 0.22, 0.36, 0.07)} color={polar ? '#2a2b30' : '#7a4a26'} position={[0, -0.84, 0.07]} />}
          {polar && <P geo={toro(0.11, 0.04)} color="#f4efe4" position={[0, -0.72, 0.03]} rotation={[Math.PI / 2, 0, 0]} />}
          {!pij && <P geo={cajaR(0.23, 0.05, 0.37, 0.02)} color="#3a2416" position={[0, -0.93, 0.07]} linea={0} />}
          {pij && <P geo={esf(0.1, 14)} color={PIEL} position={[0, -0.88, 0.05]} scale={[1, 0.6, 1.5]} />}
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* torso: camisa leñadora a cuadros o pijama */}
        <P geo={capsula(0.31, 0.42, 24)} color={SACO} mapa={mapaSaco} position={[0, 1.38, 0]} scale={[gordo, 1, 0.86 * gordo]} />
        {polar &&
          [1.18, 1.38, 1.58].map((y, i) => <P key={i} geo={toro(0.322, 0.012)} color="#2468b0" position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.95, 1]} linea={0} silueta={0} />)}
        {polar && <P geo={cajaR(0.03, 0.66, 0.03, 0.01)} color="#c8ccd4" position={[0, 1.38, 0.3]} linea={0} silueta={0} />}
        {!pij && !polar && (
          <>
            <P geo={cajaR(0.03, 0.62, 0.03, 0.01)} color="#2a1c18" position={[0, 1.38, 0.27]} linea={0} silueta={0} />
            {[1.6, 1.42, 1.24].map((y, i) => (
              <P key={i} geo={esf(0.02, 10)} color="#e9d9b8" position={[0.035, y, 0.27]} linea={0} silueta={0.5} />
            ))}
            {/* bufanda */}
            <P geo={toro(0.2, 0.065)} color="#f2c14e" position={[0, 1.76, 0.02]} rotation={[Math.PI / 2 - 0.1, 0, 0]} />
            <P geo={cajaR(0.13, 0.32, 0.05, 0.025)} color="#f2c14e" position={[0.12, 1.58, 0.26]} rotation={[0.1, 0, 0.12]} />
          </>
        )}
        {pij &&
          [1.58, 1.42, 1.26].map((y, i) => <P key={i} geo={esf(0.02, 10)} color="#ffffff" position={[0, y, 0.272]} linea={0} silueta={0.5} />)}
        <P geo={toro(0.3, 0.045)} color={pij ? '#6f98c8' : '#3a2a20'} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ox0 = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz0 = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          const ox = lerp(ox0, -2.5 + Math.sin(t * 18 + s) * 0.08, susto);
          const oz = lerp(oz0, -0.45, susto);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.085 * gordo, 0.3)} color={SACO} mapa={mapaSaco} position={[0, -0.18, 0]} />
              <P geo={capsula(0.07 * gordo, 0.26)} color={SACO} mapa={mapaSaco} position={[0, -0.5, 0]} />
              {pij ? <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} /> : <P geo={esf(0.09, 18)} color={polar ? '#e0453a' : '#5a3a26'} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.85]} />}
            </group>
          );
        })}
        {/* cabeza */}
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
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + susto * 0.25, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + susto * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {polar ? (
            <>
              {/* capucha de parka con borde de piel */}
              <P geo={G('capuchaParka', () => new THREE.SphereGeometry(0.37, 32, 20, Math.PI, Math.PI))} color={SACO} position={[0, 0.03, 0.1]} scale={[1, 1.06, 1.25]} doble />
              <P geo={toro(0.3, 0.075)} color="#f4efe4" position={[0, 0.03, 0.13]} scale={[0.95, 1.08, 1]} />
              <P geo={toro(0.24, 0.07)} color="#e0453a" position={[0, -0.27, 0.02]} rotation={[Math.PI / 2 - 0.15, 0, 0]} />
            </>
          ) : pij ? (
            <>
              {/* gorro de dormir */}
              <P geo={G('gorroDormir', () => new THREE.ConeGeometry(0.29, 0.55, 28, 1, true))} color="#8fb8e8" position={[0, 0.34, -0.08]} rotation={[-0.7, 0, 0]} doble />
              <P geo={toro(0.27, 0.05)} color="#ffffff" position={[0, 0.16, -0.01]} rotation={[Math.PI / 2 - 0.25, 0, 0]} />
              <P geo={esf(0.07, 14)} color="#ffffff" position={[0, 0.46, -0.36]} />
            </>
          ) : (
            <>
              {/* gorro de lana con pompón */}
              <P geo={G('gorroLana', () => new THREE.SphereGeometry(0.31, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5))} color="#c8322c" position={[0, 0.07, 0]} scale={[1, 1.05, 1]} />
              <P geo={toro(0.295, 0.055)} color="#f4efe4" position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} />
              <P geo={esf(0.08, 14)} color="#f4efe4" position={[0, 0.42, 0]} />
            </>
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- jaula de transporte ----------
export const JW = 0.66;
export const JH = 0.44;
export const JD = 0.44;
const BARRA = '#c3c7cf';
/** Jaula de alambre con bandeja azul y manija. Puerta en +X, bisagra abajo. */
export const Jaula: React.FC<{abre?: number; bandeja?: string}> = ({abre = 0, bandeja = '#3f7fc8'}) => {
  const barrasX = 9;
  const barrasZ = 6;
  return (
    <group>
      <P geo={cajaR(JW + 0.04, 0.07, JD + 0.04, 0.02)} color={bandeja} position={[0, 0.035, 0]} />
      {/* esquinas y marcos */}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cil(0.008, 0.008, JH, 6)} color={BARRA} position={[(sx * JW) / 2, JH / 2, (sz * JD) / 2]} linea={0} silueta={0.9} />))}
      {[-1, 1].map((sz) => <P key={`t${sz}`} geo={cil(0.008, 0.008, JW, 6)} color={BARRA} position={[0, JH, (sz * JD) / 2]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.9} />)}
      {[-1, 1].map((sx) => <P key={`u${sx}`} geo={cil(0.008, 0.008, JD, 6)} color={BARRA} position={[(sx * JW) / 2, JH, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.9} />)}
      {/* barras de los costados largos */}
      {[-1, 1].map((sz) =>
        Array.from({length: barrasX}, (_, i) => <P key={`b${sz}${i}`} geo={cil(0.0045, 0.0045, JH, 5)} color={BARRA} position={[-JW / 2 + ((i + 1) * JW) / (barrasX + 1), JH / 2, (sz * JD) / 2]} linea={0} silueta={0.6} sombra={false} />),
      )}
      {/* techo */}
      {Array.from({length: barrasX}, (_, i) => <P key={`c${i}`} geo={cil(0.0045, 0.0045, JD, 5)} color={BARRA} position={[-JW / 2 + ((i + 1) * JW) / (barrasX + 1), JH, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.6} sombra={false} />)}
      {/* fondo (-X) */}
      {Array.from({length: barrasZ}, (_, i) => <P key={`f${i}`} geo={cil(0.0045, 0.0045, JH, 5)} color={BARRA} position={[-JW / 2, JH / 2, -JD / 2 + ((i + 1) * JD) / (barrasZ + 1)]} linea={0} silueta={0.6} sombra={false} />)}
      {/* puerta (+X): bisagra vertical en la esquina de adelante; al abrir queda pegada al costado */}
      <group position={[JW / 2 + 0.012, 0.07, JD / 2 + 0.012]} rotation={[0, -abre * 2.95, 0]}>
        {Array.from({length: barrasZ}, (_, i) => <P key={`p${i}`} geo={cil(0.0045, 0.0045, JH - 0.07, 5)} color={BARRA} position={[0, (JH - 0.07) / 2, -JD + ((i + 1) * JD) / (barrasZ + 1)]} linea={0} silueta={0.6} sombra={false} />)}
        <P geo={cil(0.008, 0.008, JD, 6)} color={BARRA} position={[0, JH - 0.07, -JD / 2]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.9} />
        <P geo={cajaR(0.03, 0.05, 0.04, 0.01)} color="#e0453a" position={[0.01, JH - 0.12, -JD + 0.03]} />
      </group>
      {/* manija */}
      <P geo={G('manijaJ', () => new THREE.TorusGeometry(0.09, 0.014, 8, 24, Math.PI))} color="#2a2b30" position={[0, JH, 0]} />
    </group>
  );
};

// ---------- utilería del patio ----------
const PlatoSobras: React.FC<{quedan: number}> = ({quedan}) => (
  <group>
    <P geo={cil(0.17, 0.13, 0.03, 32)} color="#f4efe6" position={[0, 0.015, 0]} />
    <P geo={toro(0.155, 0.012)} color="#e0453a" position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
    {quedan > 0.5 && (
      <>
        {/* pata de pollo */}
        <group position={[-0.05, 0.05, 0.03]} rotation={[0, 0.6, 0]}>
          <P geo={esf(0.04, 14)} color="#c98a4a" scale={[1.4, 0.8, 1]} />
          <P geo={capsula(0.01, 0.06, 6)} color="#f4ecd8" position={[0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
          <P geo={esf(0.014, 8)} color="#f4ecd8" position={[0.105, 0, 0]} />
        </group>
        {/* pedazo de pizza */}
        <group position={[0.06, 0.035, -0.04]} rotation={[0, -0.5, 0]}>
          <P geo={G('pizza', () => new THREE.CylinderGeometry(0.09, 0.09, 0.015, 3, 1, false, 0, Math.PI / 3))} color="#f2c14e" />
          <P geo={esf(0.012, 8)} color="#c8322c" position={[0.04, 0.009, 0.02]} scale={[1, 0.4, 1]} linea={0} />
        </group>
        {/* corazón de manzana */}
        <group position={[0.04, 0.06, 0.07]}>
          <P geo={cil(0.016, 0.016, 0.04, 12)} color="#f4ecd0" />
          <P geo={esf(0.026, 12)} color="#e0453a" position={[0, 0.03, 0]} scale={[1, 0.5, 1]} />
          <P geo={esf(0.026, 12)} color="#e0453a" position={[0, -0.03, 0]} scale={[1, 0.5, 1]} />
        </group>
      </>
    )}
    {quedan <= 0.5 && <P geo={capsula(0.008, 0.07, 6)} color="#f4ecd8" position={[0, 0.04, 0]} rotation={[0, 0.5, Math.PI / 2]} />}
  </group>
);
const Palangana: React.FC<{t: number; ondas: number}> = ({t, ondas}) => (
  <group>
    <P geo={G('palangana', () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0.27, 0.12), new THREE.Vector2(0.255, 0.125), new THREE.Vector2(0.19, 0.015), new THREE.Vector2(0, 0.015)], 40))} color="#4fb0a8" doble />
    <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.245, 40]} />
      <meshBasicMaterial color="#9fdcf6" transparent opacity={0.75} depthWrite={false} />
    </mesh>
    {ondas > 0 &&
      [0, 1, 2].map((i) => {
        const ph = (t * 1.2 + i / 3) % 1;
        return (
          <mesh key={i} position={[0.05, 0.097, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.03 + ph * 0.2}>
            <ringGeometry args={[0.9, 1, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={(1 - ph) * 0.7 * ondas} depthWrite={false} />
          </mesh>
        );
      })}
  </group>
);
const Fresa: React.FC<{mordida?: number}> = ({mordida = 0}) =>
  mordida >= 1 ? null : (
    <group scale={1 - mordida * 0.6}>
      <P geo={G('fresa', () => new THREE.SphereGeometry(0.022, 14, 10).scale(1, 1.25, 1))} color="#e0302a" />
      {[0, 1, 2, 3, 4].map((k) => (
        <P key={k} geo={esf(0.008, 6)} color="#3fae4a" position={[Math.cos(k * 1.26) * 0.008, 0.026, Math.sin(k * 1.26) * 0.008]} scale={[1.8, 0.4, 0.8]} rotation={[0, -k * 1.26, 0]} linea={0} silueta={0.5} />
      ))}
    </group>
  );
const Maceta: React.FC<{rota: number}> = ({rota}) => {
  if (rota <= 0)
    return (
      <group>
        <P geo={cil(0.13, 0.1, 0.22, 24)} color="#c8693a" position={[0, 0.11, 0]} />
        <P geo={toro(0.13, 0.02)} color="#b85a2e" position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} />
        {[0, 1, 2, 3, 4].map((k) => (
          <P key={k} geo={esf(0.06, 10)} color={k % 2 ? '#5fa35a' : '#4f9a4a'} position={[Math.cos(k * 1.3) * 0.06, 0.3 + (k % 2) * 0.05, Math.sin(k * 1.3) * 0.06]} />
        ))}
        <P geo={esf(0.035, 10)} color="#f26a8a" position={[0.03, 0.4, 0.02]} />
      </group>
    );
  const u = Math.min(1, rota);
  return (
    <group>
      {Array.from({length: 6}, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <P key={i} geo={cajaR(0.09, 0.08, 0.03, 0.01)} color="#c8693a" position={[Math.cos(a) * (0.05 + u * 0.18), 0.02 + Math.sin(u * Math.PI) * 0.15, Math.sin(a) * (0.05 + u * 0.18)]} rotation={[u * 3 + i, a, u * 2]} />;
      })}
      <P geo={esf(0.12, 14)} color="#6a4a32" position={[0.05, 0.02, 0]} scale={[1.4, 0.3, 1.1]} linea={0} />
      <group position={[0.12, 0.04, 0.05]} rotation={[0, 0, -1.3]}>
        {[0, 1, 2].map((k) => (
          <P key={k} geo={esf(0.06, 10)} color={k % 2 ? '#5fa35a' : '#4f9a4a'} position={[Math.cos(k * 2) * 0.05, 0.08, Math.sin(k * 2) * 0.05]} />
        ))}
      </group>
    </group>
  );
};
const Pelota: React.FC = () => (
  <group>
    <P geo={esf(0.05, 20)} color="#ffffff" mapa={texTela('#f2c14e', '#e0453a', 'rayas', [2, 1])} />
  </group>
);
/** Mano humana (la tuya) con dedos; muñeca en el origen, dedos hacia +X. */
const ManoH: React.FC<{abre?: number}> = ({abre = 1}) => {
  const PIEL = '#f0b694';
  return (
    <group>
      <P geo={capsula(0.045, 0.5)} color="#5f86c8" position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.06, 18)} color={PIEL} position={[0.04, 0, 0]} scale={[1.1, 0.5, 1]} />
      {[-1.5, -0.5, 0.5, 1.5].map((k, i) => (
        <P key={i} geo={capsula(0.014, 0.06 - Math.abs(k) * 0.008, 8)} color={PIEL} position={[0.12 - Math.abs(k) * 0.006, 0, k * 0.03]} rotation={[0, 0, Math.PI / 2 - (1 - abre) * 0.9]} />
      ))}
      <P geo={capsula(0.015, 0.04, 8)} color={PIEL} position={[0.05, 0, 0.07]} rotation={[0, -0.8, Math.PI / 2]} />
    </group>
  );
};

// ---------- cocina ----------
const KX = 20;
const MES_H = 1.05;
const FRIDGE: V3 = [KX - 1.6, 0, -1.15];
const JARRO: V3 = [KX - 0.55, MES_H, -1.2];
const DESPENSA: V3 = [KX + 2.05, 0, -1.6];
const MOCHILA: V3 = [KX + 1.9, 0, 0.35];
const GABINETE: V3 = [KX + 0.75, 0, -0.9];
const TACHO: V3 = [KX - 0.75, 0, -0.55];
const SILLA: V3 = [KX + 0.25, 0, 0.35];
let _baldosa: THREE.CanvasTexture | null = null;
const texBaldosa = () =>
  (_baldosa ??= canvasTex(
    256,
    256,
    (g) => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? '#f1ece2' : '#c86a4a';
          g.fillRect(i * 64, j * 64, 64, 64);
        }
    },
    [6, 5],
  ));
let _azul: THREE.CanvasTexture | null = null;
const texAzulejoK = () =>
  (_azul ??= canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = '#f6f3ec';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? '#d6eef0' : '#e6f5f4';
          g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
        }
    },
    [10, 3],
  ));
let _vDia: THREE.CanvasTexture | null = null;
let _vNoche: THREE.CanvasTexture | null = null;
const texVentanaK = (noche: boolean) =>
  noche
    ? (_vNoche ??= canvasTex(256, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, '#0e1838');
        gr.addColorStop(1, '#2a3a6a');
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#fff6c8';
        g.beginPath();
        g.arc(170, 80, 34, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#16224a';
        g.beginPath();
        g.arc(186, 70, 30, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffffff';
        for (let i = 0; i < 26; i++) g.fillRect(rnd(i) * 256, rnd(i + 9) * 150, 3, 3);
        g.fillStyle = '#16241c';
        g.fillRect(0, 200, 256, 56);
      }))
    : (_vDia ??= canvasTex(256, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, '#8fd0f4');
        gr.addColorStop(1, '#e8f6ff');
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(70, 80, 26, 0, Math.PI * 2);
        g.arc(100, 72, 30, 0, Math.PI * 2);
        g.arc(130, 84, 22, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#6fae5a';
        g.fillRect(0, 200, 256, 56);
      }));

const Refri: React.FC<{abre: number; noche?: boolean}> = ({abre, noche}) => (
  <group>
    <P geo={cajaR(0.9, 2.1, 0.8, 0.06)} color="#eef2f4" position={[0, 1.05, 0]} />
    {/* interior */}
    <mesh position={[0, 1.05, 0.401]}>
      <planeGeometry args={[0.8, 2.0]} />
      <meshBasicMaterial color={noche ? '#d8e6c8' : '#fbf6dc'} toneMapped={false} />
    </mesh>
    {[0.45, 0.95, 1.45].map((y) => (
      <P key={y} geo={cajaR(0.8, 0.02, 0.1, 0.005)} color="#cfe6ee" position={[0, y, 0.36]} linea={0} silueta={0.6} />
    ))}
    {/* cosas adentro */}
    <P geo={cajaR(0.1, 0.22, 0.08, 0.02)} color="#ffffff" position={[-0.25, 1.07, 0.37]} />
    <P geo={cil(0.05, 0.05, 0.18, 14)} color="#7fbf4a" position={[0.0, 1.55, 0.37]} />
    <P geo={esf(0.06, 12)} color="#e0453a" position={[0.22, 1.51, 0.37]} />
    <P geo={cajaR(0.2, 0.08, 0.08, 0.02)} color="#f2c14e" position={[0.15, 0.5, 0.37]} />
    {/* puerta: bisagra a la izquierda */}
    <group position={[-0.45, 0, 0.42]} rotation={[0, -abre * 1.45, 0]}>
      <P geo={cajaR(0.9, 2.08, 0.07, 0.04)} color="#f4f7f8" position={[0.45, 1.05, 0]} />
      <P geo={cajaR(0.04, 0.5, 0.05, 0.015)} color="#9aa0a8" position={[0.8, 1.2, 0.05]} />
      <P geo={cajaR(0.75, 0.02, 0.1, 0.005)} color="#cfe6ee" position={[0.45, 0.8, -0.07]} linea={0} silueta={0.6} />
      <P geo={cajaR(0.75, 0.02, 0.1, 0.005)} color="#cfe6ee" position={[0.45, 1.3, -0.07]} linea={0} silueta={0.6} />
      {/* imanes */}
      <P geo={esf(0.035, 10)} color="#e0453a" position={[0.25, 1.6, 0.04]} scale={[1, 1, 0.4]} />
      <P geo={cajaR(0.16, 0.2, 0.01, 0.005)} color="#ffffff" position={[0.5, 1.55, 0.04]} />
    </group>
  </group>
);
const Frasco: React.FC<{tapa: number}> = ({tapa}) => (
  <group>
    <P geo={cil(0.08, 0.08, 0.2, 24)} color="#e6f6ff" opacity={0.45} linea={0} silueta={0} sombra={false} />
    <P geo={cil(0.078, 0.078, 0.14, 24)} color="#c98a4a" position={[0, -0.025, 0]} linea={0} silueta={0} />
    {[0, 1, 2].map((k) => (
      <P key={k} geo={cil(0.03, 0.03, 0.012, 14)} color="#9a6236" position={[Math.cos(k * 2) * 0.03, 0.05, Math.sin(k * 2) * 0.03]} rotation={[0.3, 0, 0.2]} linea={0} silueta={0.6} />
    ))}
    <P geo={cil(0.082, 0.082, 0.2, 24)} color="#e6f6ff" opacity={0.2} linea={0} silueta={0} sombra={false} />
    <group position={[tapa > 0.6 ? 0.14 * (tapa - 0.6) / 0.4 : 0, 0.11 + Math.min(tapa, 0.6) * 0.08 - (tapa > 0.6 ? 0.2 * (tapa - 0.6) / 0.4 : 0), 0]} rotation={[0, tapa * 9, tapa > 0.6 ? (tapa - 0.6) * 3 : 0]}>
      <P geo={cil(0.088, 0.088, 0.035, 24)} color="#e0453a" />
    </group>
  </group>
);
const Mochila: React.FC<{abre: number}> = ({abre}) => (
  <group>
    <P geo={cajaR(0.34, 0.4, 0.2, 0.08)} color="#2f8f7a" position={[0, 0.2, 0]} />
    <P geo={cajaR(0.24, 0.16, 0.06, 0.04)} color="#2a7a68" position={[0, 0.13, 0.11]} />
    {/* tapa de arriba que se abre */}
    <group position={[0, 0.4, -0.1]} rotation={[-abre * 1.6, 0, 0]}>
      <P geo={cajaR(0.33, 0.04, 0.2, 0.02)} color="#33a088" position={[0, 0, 0.1]} />
    </group>
    {/* cierre */}
    <P geo={cajaR(0.3, 0.012, 0.012, 0.004)} color="#f2c14e" position={[0, 0.4, 0.1]} linea={0} silueta={0.4} />
    <P geo={cajaR(0.03, 0.05, 0.012, 0.006)} color="#c8ccd4" position={[lerp(-0.14, 0.14, abre), 0.38, 0.11]} />
    {abre > 0.5 && (
      <>
        <P geo={cajaR(0.12, 0.16, 0.05, 0.02)} color="#f2a03a" position={[-0.05, 0.45, 0]} rotation={[0, 0, 0.3]} />
        <P geo={esf(0.04, 10)} color="#e0453a" position={[0.08, 0.42, 0]} />
      </>
    )}
  </group>
);
const Silla: React.FC = () => (
  <group>
    <P geo={cajaR(0.46, 0.05, 0.46, 0.02)} color="#c98a4a" position={[0, 0.5, 0]} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cil(0.022, 0.018, 0.5, 10)} color="#a8703a" position={[sx * 0.19, 0.25, sz * 0.19]} />))}
    <P geo={cajaR(0.46, 0.5, 0.04, 0.02)} color="#c98a4a" position={[0, 0.78, -0.21]} />
  </group>
);
const Tacho: React.FC<{cae: number}> = ({cae}) => (
  <group>
    <group rotation={[cae * 1.5, 0, 0]}>
      <P geo={cil(0.17, 0.15, 0.48, 24)} color="#9aa0a8" position={[0, 0.24, 0]} />
      <P geo={toro(0.17, 0.015)} color="#7a8088" position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
    </group>
    <group position={[0, 0.5 * (1 - cae) + 0.03 * cae, 0.25 * cae + 0.3 * cae]} rotation={[cae * 2.2, 0, cae * 0.6]}>
      <P geo={cil(0.18, 0.18, 0.04, 24)} color="#7a8088" />
    </group>
    {cae > 0.4 &&
      Array.from({length: 12}, (_, i) => {
        const k = cl((cae - 0.4) / 0.6);
        return (
          <P key={i} geo={i % 3 === 0 ? esf(0.04, 10) : i % 3 === 1 ? cil(0.03, 0.03, 0.08, 10) : cajaR(0.08, 0.02, 0.06, 0.008)} color={['#f2f0e8', '#e0453a', '#7fbf4a', '#c8a070', '#9aa0a8'][i % 5]} position={[(rnd(i) - 0.5) * 0.7 * k, 0.025, 0.35 + rnd(i + 3) * 0.6 * k]} rotation={[i % 3 === 1 ? Math.PI / 2 : 0, rnd(i) * 3, 0]} />
        );
      })}
  </group>
);
const PuertaDespensa: React.FC<{abre: number; baja: number}> = ({abre, baja}) => (
  <group>
    <mesh position={[0, 1.0, 0.01]}>
      <planeGeometry args={[0.82, 1.96]} />
      <meshBasicMaterial color="#3a2c22" />
    </mesh>
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.07, 2.06, 0.06, 0.015)} color="#f6f2ea" position={[s * 0.45, 1.03, 0.02]} />
    ))}
    <P geo={cajaR(0.97, 0.07, 0.06, 0.015)} color="#f6f2ea" position={[0, 2.04, 0.02]} />
    {/* puerta: bisagra a la derecha, abre hacia adentro */}
    <group position={[0.41, 0, 0.03]} rotation={[0, abre * 1.3, 0]}>
      <P geo={cajaR(0.82, 1.96, 0.045, 0.02)} color="#9c6b48" position={[-0.41, 0.98, 0]} />
      {[0.55, 1.4].map((y) => (
        <P key={y} geo={cajaR(0.6, 0.55, 0.01, 0.01)} color="#a8774f" position={[-0.41, y, 0.025]} />
      ))}
      {/* picaporte de palanca */}
      <group position={[-0.72, 1.0, 0.05]} rotation={[0, 0, -baja * 0.6]}>
        <P geo={esf(0.03, 12)} color="#e7c35a" />
        <P geo={capsula(0.016, 0.1, 8)} color="#e7c35a" position={[0.06, 0, 0.02]} rotation={[0, 0, Math.PI / 2]} />
      </group>
    </group>
  </group>
);
const Candado: React.FC<{abre: number}> = ({abre}) => (
  <group>
    <P geo={cajaR(0.08, 0.07, 0.03, 0.012)} color="#e7c35a" />
    <P geo={esf(0.008, 8)} color="#3a2c22" position={[0, -0.005, 0.016]} linea={0} silueta={0} />
    <group position={[0, 0.035 + abre * 0.035, 0]}>
      <P geo={G('arcoCandado', () => new THREE.TorusGeometry(0.026, 0.007, 8, 20, Math.PI))} color="#c8ccd4" />
    </group>
  </group>
);
/** Pieza de rompecabezas (extruida). */
const geoPieza = G('piezaPuzzle', () => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.5);
  s.lineTo(-0.12, -0.5);
  s.absarc(0, -0.5, 0.14, Math.PI, 0, true);
  s.lineTo(0.5, -0.5);
  s.lineTo(0.5, -0.12);
  s.absarc(0.5, 0, 0.14, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(0.5, 0.5);
  s.lineTo(0.12, 0.5);
  s.absarc(0, 0.5, 0.14, 0, Math.PI, false);
  s.lineTo(-0.5, 0.5);
  s.lineTo(-0.5, 0.12);
  s.absarc(-0.5, 0, 0.14, Math.PI / 2, -Math.PI / 2, true);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.18, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 14});
  g.translate(0, 0, -0.09);
  return g;
});
const Olla: React.FC<{t: number; golpe: number}> = ({t, golpe}) => (
  <group>
    <P geo={cil(0.14, 0.13, 0.16, 24)} color="#9aa0a8" position={[0, 0.08, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.06, 0.02, 0.03, 0.008)} color="#2a2b30" position={[s * 0.16, 0.14, 0]} />
    ))}
    <group position={[0.2, 0.25 + Math.abs(Math.sin(t * 14)) * 0.08 * golpe, 0.05]} rotation={[0, 0, 1.2 + Math.sin(t * 14) * 0.3 * golpe]}>
      <P geo={cil(0.15, 0.15, 0.02, 24)} color="#b8bec6" />
      <P geo={esf(0.02, 8)} color="#2a2b30" position={[0, 0.02, 0]} />
    </group>
  </group>
);

const Cocina: React.FC<{t: number; noche: boolean; tacho: number}> = ({t, noche, tacho}) => {
  const fr = (a: number, d = 0.5) => r(t, a, d);
  return (
    <group>
      <Plano w={9} h={7} tex={texBaldosa()} position={[KX, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} />
      <Plano w={9} h={3.4} tex={texAzulejoK()} position={[KX, 1.7, -1.6]} />
      <Plano w={7} h={3.4} tex={texParedPaneles('#e8d9b8', [7, 1])} position={[KX - 2.5, 1.7, 1.9]} rotation={[0, Math.PI / 2, 0]} />
      {/* ventana sobre la pileta */}
      <group position={[KX + 0.35, 1.85, -1.58]}>
        <P geo={cajaR(1.0, 0.8, 0.06, 0.02)} color="#f6f2ea" />
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.86, 0.66]} />
          <meshBasicMaterial map={texVentanaK(noche)} toneMapped={false} />
        </mesh>
        <P geo={cajaR(0.03, 0.66, 0.03, 0.01)} color="#f6f2ea" position={[0, 0, 0.05]} />
      </group>
      {/* mesada con gabinetes */}
      <P geo={cajaR(2.5, MES_H - 0.05, 0.68, 0.02)} color="#f1ece4" position={[KX + 0.15, (MES_H - 0.05) / 2, -1.25]} />
      <P geo={cajaR(2.56, 0.05, 0.74, 0.015)} color="#6f747c" position={[KX + 0.15, MES_H - 0.025, -1.24]} />
      {[-0.85, -0.25, 0.35].map((x, i) => (
        <group key={i}>
          <P geo={cajaR(0.56, 0.82, 0.03, 0.012)} color="#7fb0c8" position={[KX + x, 0.47, -0.9]} />
          <P geo={esf(0.02, 8)} color="#e7c35a" position={[KX + x + 0.2, 0.75, -0.88]} />
        </group>
      ))}
      {/* gabinete con candado */}
      <group position={GABINETE}>
        <group position={[-0.28, 0, 0]} rotation={[0, -fr(ev.candados + 0.25, 0.4) * 1.6, 0]}>
          <P geo={cajaR(0.56, 0.82, 0.03, 0.012)} color="#7fb0c8" position={[0.28, 0.47, 0]} />
          <P geo={cajaR(0.06, 0.04, 0.02, 0.006)} color="#c8ccd4" position={[0.5, 0.43, 0.02]} />
        </group>
        {(() => {
          const ab = fr(ev.candados - 0.05, 0.25);
          const cae = fr(ev.candados + 0.3, 0.4);
          return (
            <group position={[0.24 + cae * 0.1, 0.4 - cae * 0.37, 0.05 + cae * 0.12]} rotation={[0, 0, cae * 1.4]}>
              <Candado abre={ab} />
            </group>
          );
        })()}
      </group>
      {/* pileta */}
      <P geo={cajaR(0.6, 0.02, 0.4, 0.01)} color="#c8ccd4" position={[KX + 0.35, MES_H + 0.005, -1.25]} linea={0} />
      <group position={[KX + 0.35, MES_H, -1.5]}>
        <P geo={cil(0.02, 0.02, 0.3, 10)} color="#c8ccd4" position={[0, 0.15, 0]} />
        <P geo={capsula(0.018, 0.14, 8)} color="#c8ccd4" position={[0, 0.3, 0.07]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
      {/* alacenas de arriba (abiertas) */}
      {[-0.7, 0.95].map((x, i) => (
        <group key={i} position={[KX + x, 2.2, -1.42]}>
          <P geo={cajaR(0.7, 0.7, 0.36, 0.015)} color="#f1ece4" />
          <mesh position={[0, 0, 0.181]}>
            <planeGeometry args={[0.64, 0.64]} />
            <meshBasicMaterial color="#5a4636" />
          </mesh>
          <P geo={cil(0.06, 0.06, 0.16, 14)} color={i ? '#f2c14e' : '#e0453a'} position={[-0.12, -0.2, 0.05]} />
          <group position={[0.35, 0, 0.19]} rotation={[0, 1.4, 0]}>
            <P geo={cajaR(0.7, 0.7, 0.03, 0.012)} color="#7fb0c8" position={[-0.35, 0, 0]} />
          </group>
        </group>
      ))}
      <group position={FRIDGE}>
        <Refri abre={1} noche={noche} />
      </group>
      <group position={JARRO}>
        <Frasco tapa={fr(ev.frascos - 0.25, 0.7)} />
      </group>
      <group position={DESPENSA}>
        <PuertaDespensa abre={fr(ev.picaportes + 0.15, 0.5)} baja={ventana(t, ev.picaportes - 0.35, ev.picaportes + 0.6, 0.2)} />
      </group>
      <group position={MOCHILA} rotation={[0, -0.3, 0]}>
        <Mochila abre={fr(ev.cierres - 0.15, 0.5)} />
      </group>
      {/* desorden de la mañana: sigue ahí en las escenas siguientes */}
      <group position={SILLA} rotation={[Math.PI, 0.5, 0]}>
        <group position={[0, -0.82, 0]}>
          <Silla />
        </group>
      </group>
      <mesh position={[FRIDGE[0] + 0.25, 0.006, -0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.32, 28]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.92} depthWrite={false} />
      </mesh>
      <group position={[FRIDGE[0] + 0.45, 0, -0.45]} rotation={[0, 0.5, Math.PI / 2]}>
        <P geo={cajaR(0.1, 0.22, 0.08, 0.02)} color="#ffffff" position={[0, -0.04, 0]} />
        <P geo={cajaR(0.1, 0.03, 0.08, 0.01)} color="#3f7fc8" position={[0, -0.12, 0]} linea={0} />
      </group>
      {[
        [-0.15, 0.0],
        [0.1, 0.15],
        [-0.3, 0.3],
      ].map(([x, z], i) => (
        <group key={i} position={[FRIDGE[0] + 0.9 + x, 0.008, z - 0.15]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.06, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <P geo={esf(0.025, 10)} color="#f2b632" position={[0, 0.005, 0]} scale={[1, 0.5, 1]} linea={0} />
          <P geo={G('cascara', () => new THREE.SphereGeometry(0.03, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2))} color="#fbf6ea" position={[0.07, 0.0, 0.03]} rotation={[0.5, i, 0.4]} doble />
        </group>
      ))}
      <group position={[KX - 0.4, 0, 0.05]} rotation={[0, 0.8, Math.PI / 2]}>
        <P geo={cajaR(0.26, 0.36, 0.08, 0.02)} color="#f2a03a" position={[0, -0.04, 0]} />
      </group>
      {Array.from({length: 18}, (_, i) => (
        <P key={i} geo={esf(0.018, 6)} color="#e8b84a" position={[KX - 0.3 + rnd(i) * 0.5, 0.01, 0.15 + rnd(i + 4) * 0.4]} scale={[1, 0.5, 1]} linea={0} silueta={0.5} />
      ))}
      {[0, 1].map((i) => (
        <P key={i} geo={cil(0.05, 0.05, 0.11, 14)} color={i ? '#7fbf4a' : '#e0453a'} position={[KX - 0.95 + i * 0.25, 0.05, 0.2 + i * 0.1]} rotation={[Math.PI / 2, 0, i]} />
      ))}
      <P geo={esf(0.05, 12)} color="#e0453a" position={[KX - 1.2, 0.05, 0.4]} />
      <group position={TACHO}>
        <Tacho cae={tacho} />
      </group>
    </group>
  );
};

// ---------- dormitorio ----------
const DX = 40;
const Dormitorio: React.FC = () => (
  <group>
    <Plano w={8} h={6} tex={texPisoTablas()} position={[DX, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={8} h={3.4} tex={texParedPaneles('#b8c4e0', [8, 1])} position={[DX, 1.7, -1.75]} />
    <Plano w={6} h={3.4} tex={texParedPaneles('#aebbd8', [6, 1])} position={[DX - 2.2, 1.7, 1.2]} rotation={[0, Math.PI / 2, 0]} />
    {/* ventana con luna */}
    <group position={[DX + 1.25, 1.75, -1.73]}>
      <P geo={cajaR(0.9, 0.9, 0.06, 0.02)} color="#f6f2ea" />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[0.76, 0.76]} />
        <meshBasicMaterial map={texVentanaK(true)} toneMapped={false} />
      </mesh>
      <P geo={cajaR(0.03, 0.76, 0.03, 0.01)} color="#f6f2ea" position={[0, 0, 0.05]} />
    </group>
    {/* cama */}
    <P geo={cajaR(1.4, 0.35, 2.45, 0.05)} color="#8a5a3a" position={[DX, 0.2, -0.45]} />
    <P geo={cajaR(1.34, 0.2, 2.38, 0.08)} color="#f4f0e8" position={[DX, 0.46, -0.45]} />
    <P geo={cajaR(1.5, 1.1, 0.1, 0.04)} color="#7a4a2e" position={[DX, 0.75, -1.68]} />
    <P geo={cajaR(0.9, 0.2, 0.5, 0.1)} color="#ffffff" position={[DX, 0.62, -1.3]} />
    {/* mesa de luz */}
    <group position={[DX - 1.05, 0, -1.4]}>
      <P geo={cajaR(0.5, 0.55, 0.45, 0.03)} color="#a8703a" position={[0, 0.275, 0]} />
      <P geo={cil(0.08, 0.1, 0.05, 16)} color="#2a2b30" position={[0, 0.58, 0]} />
      <P geo={cil(0.015, 0.015, 0.3, 8)} color="#2a2b30" position={[0, 0.75, 0]} />
      <P geo={cil(0.1, 0.16, 0.18, 20)} color="#f2c14e" position={[0, 0.95, 0]} />
    </group>
    <P geo={cajaR(1.2, 0.02, 0.9, 0.01)} color="#ffffff" mapa={texTela('#e0b0b8', '#f4e0e4', 'lunares', [2, 2])} position={[DX + 1.1, 0.01, 0.6]} linea={0} silueta={0.5} />
  </group>
);

// ---------- bosque ----------
const BX = 60;
const Pino: React.FC<{h: number; i: number}> = ({h, i}) => (
  <group>
    <P geo={cil(0.06 * h, 0.09 * h, h * 0.5, 10)} color="#6b4a2b" position={[0, h * 0.25, 0]} />
    {[0, 1, 2, 3].map((k) => (
      <P key={k} geo={G(`cono${k}`, () => new THREE.ConeGeometry(0.55 - k * 0.1, 0.62, 12))} color={(i + k) % 2 ? '#2f6a44' : '#3a7a4e'} position={[0, h * (0.35 + k * 0.17), 0]} scale={h} />
    ))}
  </group>
);
const PINOS: [number, number, number, number][] = [
  [-2.2, -1.6, 3.4, 0],
  [-1.1, -2.4, 4.0, 1],
  [0.4, -1.9, 3.2, 2],
  [1.6, -2.8, 4.2, 3],
  [2.7, -1.5, 3.0, 4],
  [3.6, -2.6, 3.8, 5],
  [-3.2, -2.9, 3.6, 6],
  [0.9, -3.8, 4.5, 7],
  [-0.6, -4.2, 4.2, 8],
  [2.3, -4.6, 4.6, 9],
  [4.6, -1.0, 3.2, 10],
  [-3.6, -0.5, 3.0, 11],
  [3.4, 0.4, 2.6, 12],
  [-2.8, 1.0, 2.4, 13],
  [4.2, -4.0, 4.4, 14],
  [-1.8, -5.5, 4.8, 15],
];
const Bosque: React.FC<{t: number}> = ({t}) => (
  <group>
    <Plano w={30} h={30} color="#7aa860" position={[BX, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} />
    <mesh position={[BX, 6, -12]}>
      <planeGeometry args={[60, 20]} />
      <meshBasicMaterial color="#bfe2f4" toneMapped={false} />
    </mesh>
    {/* montañas */}
    {[-8, -2, 5, 11].map((x, i) => (
      <P key={i} geo={G('montana', () => new THREE.ConeGeometry(4, 5, 5))} color={i % 2 ? '#8fa8c0' : '#9cb4ca'} position={[BX + x, 2.0, -11]} scale={[1.2, 1 + (i % 2) * 0.3, 1]} linea={0} silueta={1} />
    ))}
    {PINOS.map(([x, z, h, i]) => (
      <group key={i} position={[BX + x, 0, z]}>
        <Pino h={h * 0.75} i={i} />
      </group>
    ))}
    {/* rocas y helechos */}
    {[
      [-0.9, -0.6, 0.25],
      [1.5, -0.3, 0.18],
      [-1.8, 0.5, 0.3],
    ].map(([x, z, s], i) => (
      <P key={i} geo={esf(s, 12)} color={i % 2 ? '#9a9890' : '#8a8880'} position={[BX + x, s * 0.4, z]} scale={[1.4, 0.8, 1]} />
    ))}
    {Array.from({length: 10}, (_, i) => (
      <group key={i} position={[BX + (rnd(i) - 0.5) * 7, 0, -0.5 - rnd(i + 3) * 2.5]} rotation={[0, rnd(i) * 3, 0]}>
        {[0, 1, 2, 3, 4].map((k) => (
          <P key={k} geo={capsula(0.03, 0.3, 6)} color="#4f8f3e" position={[Math.cos(k * 1.25) * 0.08, 0.12, Math.sin(k * 1.25) * 0.08]} rotation={[Math.sin(k * 1.25) * 0.7, 0, -Math.cos(k * 1.25) * 0.7]} linea={0} silueta={0.7} />
        ))}
      </group>
    ))}
    {/* arroyo */}
    <mesh position={[BX + 0.5, 0.005, 1.2]} rotation={[-Math.PI / 2, 0, 0.15]}>
      <planeGeometry args={[14, 0.6]} />
      <meshBasicMaterial color="#8fd0ee" />
    </mesh>
    {void t}
  </group>
);

// ---------- tramos ----------
type Tramo = 'tio' | 'patio' | 'cocina' | 'manos' | 'abre' | 'rompe' | 'agua' | 'toca' | 'noche' | 'explora' | 'muerde' | 'salvaje' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'patio';
  if (t < ev.es1) return 'cocina';
  if (t < ev.abre - 0.3) return 'manos';
  if (t < ev.para - 0.25) return 'abre';
  if (t < ev.pero2 - 0.15) return 'rompe';
  if (t < ev.es3) return 'agua';
  if (t < ev.pero3 - 0.15) return 'toca';
  if (t < ev.es4) return 'noche';
  if (t < ev.pero4 - 0.15) return 'explora';
  if (t < ev.es5) return 'muerde';
  if (t < ev.ahora - 0.2) return 'salvaje';
  return 'final';
};
const EN_PATIO = new Set<Tramo>(['tio', 'patio', 'agua', 'toca', 'muerde', 'salvaje']);
const EN_COCINA = new Set<Tramo>(['cocina', 'manos', 'abre', 'rompe', 'explora']);
const NOCHE = new Set<Tramo>(['noche', 'explora']);

export const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
export const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
/** Corte seco: elige el último plano cuyo tiempo ya pasó (con un leve empuje dentro del plano). */
export const cortes = (t: number, planos: [number, V3, number, number, number, number][]): Cam => {
  let p = planos[0];
  for (const q of planos) if (t >= q[0]) p = q;
  const [t0, o, d, az, el, fov] = p;
  return orb(o, d * (1 - 0.04 * cl((t - t0) / 1.2)), az, el, fov);
};

// patio
const TIO_X = -0.55;
const JAULA_P: V3 = [-0.95, 0, 0.35];
const PLATO: V3 = [0.35, 0, 0.5];
const PALANGANA: V3 = [0.95, 0, 0.15];
const MACETA: V3 = [1.25, 0, -0.55];
const ESC = 1.0;
const ESC_G = 1.45;
const JQ: V3 = [0, 1.42, 0.62]; // jaula en brazos, relativa al tío

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enPatio = EN_PATIO.has(tr);
  const enCocina = EN_COCINA.has(tr);
  const noche = NOCHE.has(tr);
  const m: React.ComponentProps<typeof Mapache> = {t};
  let mp: V3 = [0, 0, 0];
  let mry = 0;
  let esc = ESC;
  let verMapache = true;
  let cam: Cam;
  let extra: React.ReactNode = null;
  let tio: React.ReactNode = null;
  let jaulaSuelo = enPatio && tr !== 'tio';
  let tioInterior = false;
  const fr = (a: number, d = 0.5) => r(t, a, d);

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const tioX = lerp(-2.7, TIO_X, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    verMapache = false;
    const enJ: V3 = [TIO_X + JQ[0], JQ[1], JQ[2]];
    // el mapache se para y agarra los barrotes al decir "manitas"
    const agarra = r(t, ev.manitas - 0.35, 0.35);
    tio = (
      <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
        <TioCanada t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[JQ[0], JQ[1] - JH / 2 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), JQ[2]]}>
          <Jaula />
          <group position={[lerp(-0.02, 0.1, agarra), 0.07, 0]} scale={0.95}>
            <Mapache t={t} sienta={lerp(0.15, 1, agarra)} manos={agarra} mira={-ventana(t, ev.antifaz - 0.4, ev.cola - 0.3, 0.3) * 0.5 - ventana(t, ev.felicidades - 0.2, 99, 0.3) * 0.9} cola={1} olfatea={ventana(t, ev.bicho - 0.3, ev.antifaz - 0.4, 0.3)} />
          </group>
        </group>
      </group>
    );
    const cuerpo = mas(enJ, [0.05, -0.02, 0]);
    cam = poseCamara(
      t,
      [
        [0, [-0.9, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.bicho - 0.5, cuerpo, 2.3, 0.15, 0.12, 34),
        orbP(ev.antifaz - 0.4, mas(cuerpo, [0.02, 0.06, 0]), 2.4, 0.55, 0.06, 30),
        orbP(ev.cola - 0.35, mas(cuerpo, [-0.06, -0.04, 0]), 2.5, -0.3, 0.12, 32),
        orbP(ev.manitas - 0.35, mas(cuerpo, [0.04, 0.1, 0]), 2.4, 0.25, 0.05, 30),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.8], [-0.55, 1.25, 0], 42],
      ],
      0.75,
    );
    void enJ;
  } else if (tr === 'patio') {
    const sale = r(t, ev.pones + 0.2, 1.2);
    const u = r(t, ev.sobras - 0.6, 0.9);
    mp = [lerp(JAULA_P[0] + 0.45, PLATO[0] - 0.24, u), 0.07 * (1 - sale), lerp(JAULA_P[2], PLATO[2] - 0.02, u)];
    mp = sale < 1 ? [lerp(JAULA_P[0], JAULA_P[0] + 0.45, sale), 0.07 * (1 - cl(sale * 3 - 1.5)), JAULA_P[2]] : mp;
    mry = 0;
    m.anda = sale > 0 && sale < 1 ? 1 : u > 0 && u < 1 ? 1 : 0;
    m.sienta = r(t, ev.listo - 0.6, 0.4);
    m.manos = m.sienta;
    m.mastica = m.sienta;
    m.olfatea = u >= 1 ? 1 - m.sienta : 0;
    extra = (
      <group position={enMano(mp, mry, esc, m.sienta, m.manos, 0)}>
        {m.sienta > 0.5 && (
          <group scale={1.6}>
            <P geo={esf(0.03, 12)} color="#c98a4a" scale={[1.4, 0.8, 1]} />
          </group>
        )}
      </group>
    );
    cam = cortes(t, [
      [0, [-0.33, 0.3, 0.4], 5.0, 0.12, 0.28, 40],
      [ev.listo - 0.7, mas(PLATO, [-0.14, 0.2, 0]), 2.75, 0.3, 0.25, 38],
    ]);
  } else if (tr === 'cocina') {
    mp = [FRIDGE[0] + 0.25, 0, -0.42];
    mry = -Math.PI / 2 + 0.5;
    m.sienta = 1;
    m.manos = 1;
    m.mastica = 1;
    m.feliz = 0.4;
    m.mira = 0.3;
    tioInterior = true;
    extra = (
      <group position={enMano(mp, mry, esc, 1, 1, 0)}>
        <P geo={esf(0.035, 12)} color="#c98a4a" scale={[1.4, 0.8, 1]} />
        <P geo={capsula(0.008, 0.05, 6)} color="#f4ecd8" position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
      </group>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.pero1 - 0.15, [KX - 0.9, 0.8, -0.6], 4.6, 0.2, 0.3, 42),
        orbP(ev.refri1 - 0.3, mas(FRIDGE, [0.35, 0.75, 0.55]), 2.7, 0.3, 0.2, 40),
        orbP(ev.cocina - 0.3, [KX - 0.4, 0.8, -0.4], 6.2, 0.05, 0.38, 42),
      ],
      0.8,
    );
  } else if (tr === 'manos') {
    // sentado en la mesada mostrando las manos, al lado de tu mano
    mp = [KX - 0.25, MES_H, -1.15];
    mry = -Math.PI / 2 + 0.45;
    esc = 1.1;
    m.sienta = 1;
    m.manos = 1;
    m.alza = 0.35;
    m.mira = 0.25;
    m.feliz = 0.5;
    const brillo = r(t, ev.nervios - 0.3, 0.4);
    const pulso = brillo * (0.55 + 0.25 * Math.sin(t * 9));
    const puntas: V3[] = [];
    for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) puntas.push([mp[0] + 0.09 * esc + s * 0.0 + k * 0.008, MES_H + 0.31 * esc, mp[2] + 0.13 * esc + s * 0.055 * esc]);
    const manoH: V3 = [KX + 0.3, MES_H + 0.22, -0.95];
    extra = (
      <>
        <group position={manoH} rotation={[0, Math.PI - 0.5, 0.25]}>
          <ManoH />
        </group>
        {brillo > 0 &&
          [0, 1, 2, 3].map((i) => (
            <Halo key={`h${i}`} pos={[manoH[0] - 0.12 * Math.cos(0.5) + (i - 1.5) * 0.02, manoH[1] + 0.02 + (i - 1.5) * 0.0, manoH[2] + 0.06 + (i - 1.5) * 0.028]} o={pulso} escala={0.05} color="#ffe28a" />
          ))}
        {brillo > 0 && [-1, 1].map((s) => <Halo key={`m${s}`} pos={[mp[0] + 0.05 * esc + s * 0.05, MES_H + 0.3 * esc, mp[2] + 0.17 * esc]} o={pulso} escala={0.07} color="#ffe28a" />)}
        {brillo > 0 && [0, 1, 2].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[mp[0] + 0.12 + i * 0.12, MES_H + 0.42 + (i % 2) * 0.06, mp[2] + 0.12]} escala={[0.05, 0.05]} o={brillo * (0.6 + 0.4 * Math.sin(t * 7 + i))} rot={t * 2 + i} />)}
        {void puntas}
      </>
    );
    cam = poseCamara(t, [orbP(ev.es1, mas(mp, [0.25, 0.25, 0.2]), 2.3, 0.15, 0.15, 36), orbP(ev.yemas - 0.4, mas(mp, [0.22, 0.27, 0.2]), 1.85, 0.12, 0.1, 32)], 0.8);
    tioInterior = true;
  } else if (tr === 'abre' || tr === 'rompe') {
    tioInterior = true;
    if (tr === 'rompe') {
      mp = [KX + 0.1, MES_H, -1.15];
      mry = -Math.PI / 2 + 0.2;
      m.sienta = 1;
      m.feliz = 1;
      m.manos = 0.6;
      m.alza = ventana(t, ev.juego - 0.4, 99, 0.2) * 1.2;
      const piezas: [V3, string][] = [
        [mas(JARRO, [0, 0.4, 0.1]), '#e0453a'],
        [[DESPENSA[0] - 0.2, 1.5, DESPENSA[2] + 0.3], '#2f6fe0'],
        [mas(MOCHILA, [0, 0.75, 0]), '#3cb54a'],
        [mas(GABINETE, [0.2, 1.0, 0.25]), '#ffd23a'],
      ];
      extra = piezas.map(([p, c], i) => {
        const k = r(t, ev.rompe - 0.3 + i * 0.15, 0.3);
        if (k <= 0) return null;
        const pop = k + Math.sin(k * Math.PI) * 0.4;
        return (
          <group key={i} position={[p[0], p[1] + Math.sin(t * 3 + i) * 0.03, p[2]]} rotation={[0.1, Math.sin(t * 2 + i) * 0.4, 0.2 * i]} scale={0.2 * pop}>
            <P geo={geoPieza} color={c} umbral={40} />
          </group>
        );
      });
      cam = orb([KX + 0.25, 0.95, -0.6], lerp(7.4, 6.8, r(t, ev.para, 3)), 0.12, 0.25, 42);
    } else {
      // cuatro cosas que abre, una tras otra
      const est = t < ev.picaportes - 0.45 ? 0 : t < ev.cierres - 0.45 ? 1 : t < ev.candados - 0.45 ? 2 : 3;
      if (est === 0) {
        mp = [JARRO[0] - 0.24, MES_H, JARRO[2] + 0.02];
        mry = 0;
        m.sienta = 1;
        m.manos = 1;
        m.frota = r(t, ev.frascos - 0.3, 0.2) * (1 - r(t, ev.frascos + 0.3, 0.2));
        m.feliz = r(t, ev.frascos + 0.3, 0.2);
        cam = orb(mas(JARRO, [-0.15, 0.2, 0]), 2.15, 0.2, 0.12, 34);
      } else if (est === 1) {
        // colgado del picaporte
        const cuelga = ventana(t, ev.picaportes - 0.4, ev.picaportes + 0.5, 0.15);
        mp = [DESPENSA[0] - 0.29, lerp(0, 0.64, cuelga), DESPENSA[2] + 0.2];
        mry = Math.PI / 2;
        m.sienta = 1;
        m.manos = 1;
        m.alza = cuelga;
        m.anda = 1 - cuelga;
        cam = orb([DESPENSA[0] - 0.3, 0.85, DESPENSA[2] + 0.3], 2.2, 0.25, 0.1, 38);
      } else if (est === 2) {
        mp = [MOCHILA[0] + 0.36, 0, MOCHILA[2] + 0.12];
        mry = Math.PI + 0.5;
        m.sienta = 1;
        m.manos = 1;
        m.alza = 0.4;
        m.feliz = r(t, ev.cierres + 0.4, 0.3);
        cam = orb(mas(MOCHILA, [0.15, 0.25, 0.1]), 2.1, 0.3, 0.22, 36);
      } else {
        mp = [GABINETE[0] + 0.22, 0, GABINETE[2] + 0.33];
        mry = Math.PI / 2 + 0.05;
        m.sienta = 1;
        m.manos = 1;
        m.alza = 0.95;
        m.frota = ventana(t, ev.candados - 0.4, ev.candados + 0.1, 0.1);
        m.feliz = r(t, ev.candados + 0.3, 0.3);
        cam = orb(mas(GABINETE, [0.2, 0.35, 0.3]), 2.1, 0.45, 0.15, 36);
      }
    }
  } else if (tr === 'agua' || tr === 'toca') {
    mp = [PALANGANA[0] - 0.22, 0, PALANGANA[2] + 0.02];
    mry = 0;
    m.sienta = 1;
    m.manos = 1;
    const dentro = tr === 'agua' ? r(t, ev.metiendo - 0.2, 0.4) : ventana(t, ev.es3 - 0.5, ev.revisa - 0.35, 0.3);
    m.alza = -0.5 * dentro;
    m.sienta = lerp(1, 0.7, dentro);
    m.frota = dentro;
    m.cabeza = -0.15 * dentro;
    const revisa = tr === 'toca' ? r(t, ev.revisa - 0.35, 0.35) : 0;
    m.alza = lerp(m.alza, 0.7, revisa);
    m.cabeza = lerp(m.cabeza, 0.1, revisa);
    const come = r(t, ev.comerla - 0.1, 0.3);
    m.mastica = come;
    m.feliz = come;
    m.sienta = lerp(m.sienta ?? 1, 1, revisa);
    const fresaP: V3 = mas(enMano(mp, mry, esc, m.sienta, 1, m.alza), [0.012, -0.012 + 0.025 * revisa, 0]);
    if (dentro > 0.5) fresaP[0] += Math.sin(t * 16) * 0.008;
    const jabon = tr === 'agua' ? r(t, ev.lavara - 0.5, 0.3) : 1 - r(t, ev.lavando - 0.3, 0.3);
    extra = (
      <>
        <group position={PALANGANA}>
          <Palangana t={t} ondas={dentro} />
        </group>
        <group position={fresaP} rotation={[0, t * (revisa > 0 && come < 0.5 ? 2 : 0), 0]}>
          <Fresa mordida={come} />
        </group>
        {jabon > 0.02 &&
          Array.from({length: 8}, (_, i) => {
            const ph = (t * 0.6 + rnd(i)) % 1;
            return (
              <mesh key={i} position={[PALANGANA[0] + (rnd(i + 2) - 0.5) * 0.4, 0.15 + ph * 0.4, PALANGANA[2] + (rnd(i + 5) - 0.5) * 0.3]} scale={jabon * (0.03 + rnd(i) * 0.03)}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshBasicMaterial color="#e8f6ff" transparent opacity={0.6} depthWrite={false} />
              </mesh>
            );
          })}
        {tr === 'toca' && r(t, ev.mojadas - 0.3, 0.3) > 0 && t < ev.revisa - 0.3 && [0, 1].map((s) => <Halo key={s} pos={[mp[0] + 0.22, 0.12, mp[2] + (s ? 0.055 : -0.055)]} o={0.5 + 0.2 * Math.sin(t * 9)} escala={0.09} color="#ffe28a" />)}
        {tr === 'toca' && revisa > 0 && come < 0.5 && <Halo pos={[fresaP[0], fresaP[1] + 0.02, fresaP[2]]} o={revisa * 0.4} escala={0.12} color="#ffffff" />}
      </>
    );
    cam =
      tr === 'agua'
        ? poseCamara(t, [orbP(ev.pero2 - 0.15, mas(PALANGANA, [-0.45, 0.5, 0]), 3.6, 0.35, 0.2, 40), orbP(ev.metiendo - 0.3, mas(PALANGANA, [-0.15, 0.18, 0]), 1.6, 0.45, 0.25, 36)], 0.8)
        : poseCamara(
            t,
            [
              orbP(ev.es3, mas(PALANGANA, [-0.15, 0.18, 0]), 1.5, 0.4, 0.25, 36),
              orbP(ev.mojadas - 0.4, mas(mp, [0.12, 0.13, 0]), 1.3, 0.55, 0.4, 32),
              orbP(ev.revisa - 0.4, mas(mp, [0.0, 0.22, 0]), 1.75, 0.7, 0.1, 32),
            ],
            0.7,
          );
  } else if (tr === 'noche') {
    mp = [DX + 1.05, 0, 0.25];
    mry = Math.PI - 0.6;
    m.sienta = 1;
    m.manos = 1;
    m.alza = 0.3 + Math.abs(Math.sin(t * 14)) * 0.3;
    m.brillo = 1;
    m.feliz = 1;
    m.mira = -0.6;
    const ruido = ventana(t, ev.noche1 - 0.2, 99, 0.2);
    extra = (
      <>
        <group position={[DX + 0.85, 0, 0.42]}>
          <Olla t={t} golpe={1} />
        </group>
        {ruido > 0 && [0, 1, 2].map((i) => <Sprite key={i} tex={texOndas()} pos={[DX - 0.35 + i * 0.3, 1.05 + (i % 2) * 0.12, -1.0]} escala={[0.14, 0.26]} o={ruido * (0.6 + 0.4 * Math.sin(t * 12 + i))} rot={0.2 * (i - 1)} />)}
      </>
    );
    tio = (
      <group position={[DX, 0.8, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <TioCanada t={t} anda={0} brazos={0} saluda={0} ropa="pijama" />
      </group>
    );
    cam = poseCamara(t, [orbP(ev.pero3 - 0.15, [DX + 0.4, 0.5, -0.4], 4.0, 0.55, 0.62, 42), orbP(ev.dormir - 0.4, [DX + 0.45, 0.5, -0.4], 3.6, 0.6, 0.6, 42)], 0.8);
  } else if (tr === 'explora') {
    const u = r(t, ev.es4, 2.0);
    const v = r(t, ev.explorando - 0.4, 0.9);
    mp = [lerp(KX - 2.1, KX - 1.25, u), 0, lerp(0.5, -0.1, u)];
    mp = [lerp(mp[0], TACHO[0] - 0.3, v), 0, lerp(mp[2], TACHO[2] + 0.02, v)];
    mry = v > 0 ? lerp(0.6, 0.05, cl(v * 1.5)) : 0.6;
    m.anda = (u > 0 && u < 1) || (v > 0 && v < 1) ? 1 : 0;
    m.olfatea = t > ev.duermes - 0.2 && v < 1 ? 1 : 0;
    m.brillo = 1;
    const vac = r(t, ev.vaciando - 0.1, 0.5);
    m.sienta = vac > 0 ? lerp(0, 1, vac) : 0;
    m.manos = vac;
    m.alza = vac * 0.8;
    m.feliz = r(t, ev.basura, 0.3);
    tioInterior = true;
    cam = poseCamara(t, [orbP(ev.es4, [KX - 1.6, 0.4, 0.1], 3.2, 0.35, 0.22, 40), orbP(ev.explorando - 0.5, mas(TACHO, [-0.05, 0.3, 0.4]), 2.6, 0.3, 0.25, 40)], 0.9);
  } else if (tr === 'muerde') {
    mp = [0.1, 0, 0.2];
    mry = -0.6;
    esc = ESC_G;
    const muerde = r(t, ev.muerde - 0.15, 0.12);
    m.sienta = 0.4;
    m.enojo = r(t, ev.grande - 0.2, 0.3);
    m.boca = Math.max(muerde * (1 - r(t, ev.muerde + 0.4, 0.2)), r(t, ev.grune - 0.15, 0.2) * (0.8 + 0.2 * Math.sin(t * 25)));
    m.cabeza = muerde * 0.2;
    const retira = r(t, ev.muerde + 0.05, 0.25);
    const manoP: V3 = [mp[0] + lerp(0.62, 1.1, retira), 0.3 + retira * 0.2 + (retira > 0 && retira < 1 ? Math.sin(t * 40) * 0.01 : 0), mp[2] + lerp(0.2, 0.5, retira)];
    const golpe = ventana(t, ev.muerde, ev.muerde + 0.6, 0.1);
    const ondas = ventana(t, ev.grune - 0.15, 99, 0.15);
    extra = (
      <>
        <group position={manoP} rotation={[0, Math.PI + 0.35, 0]}>
          <ManoH abre={1 - retira * 0.6} />
        </group>
        {golpe > 0 && [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[manoP[0] - 0.08 + i * 0.07, manoP[1] + 0.1 + (i % 2) * 0.05, manoP[2] + 0.05]} escala={[0.09, 0.09]} o={golpe} rot={t * 5 + i} />)}
        {ondas > 0 && [0, 1, 2].map((i) => <Sprite key={`o${i}`} tex={texOndas()} pos={[mp[0] + 0.35 + i * 0.08, 0.45 + i * 0.03, mp[2] + 0.15]} escala={[0.08, 0.16]} o={ondas} rot={-1.2} />)}
      </>
    );
    cam = poseCamara(t, [orbP(ev.pero4 - 0.15, [mp[0] + 0.3, 0.3, mp[2] + 0.1], 2.6, 0.3, 0.18, 38), orbP(ev.muerde - 0.5, [mp[0] + 0.3, 0.3, mp[2] + 0.15], 2.3, 0.35, 0.15, 36)], 0.8);
  } else if (tr === 'salvaje') {
    const crece = r(t, ev.vuelve - 0.1, 0.6);
    esc = lerp(0.72, ESC_G, crece);
    const va = r(t, ev.fuerte - 0.75, 0.5);
    const BASE: V3 = [0.15, 0, 0.25];
    const fin: V3 = [MACETA[0] - 0.45, 0, MACETA[2] + 0.22];
    mp = [lerp(BASE[0], fin[0], va), 0, lerp(BASE[2], fin[2], va)];
    mry = crece < 1 ? -0.45 : va > 0 && va < 1 ? 0.65 : va >= 1 ? 0.35 : -0.45;
    m.anda = va > 0 && va < 1 ? 1 : 0;
    const bebe = 1 - crece;
    m.sienta = bebe > 0 ? 0.55 * bebe : t > ev.territorial - 0.3 && va <= 0 ? 0.5 : 0;
    m.manos = bebe;
    m.alza = bebe * (0.15 + 0.25 * Math.abs(Math.sin(t * 5)));
    m.feliz = bebe;
    m.enojo = crece;
    m.boca = crece * r(t, ev.salvaje - 0.25, 0.2) * (0.7 + 0.3 * Math.sin(t * 20));
    const golpeP = t > ev.fuerte - 0.1 ? 1 : 0;
    m.alza = lerp(m.alza, 0.9, golpeP * ventana(t, ev.fuerte - 0.15, ev.fuerte + 0.4, 0.1));
    m.manos = Math.max(m.manos ?? 0, golpeP);
    m.sienta = Math.max(m.sienta, golpeP * 0.4);
    const pel = Math.sin((t - ev.es5) * 4.5);
    const pelota: V3 = [mp[0] + (0.3 + 0.08 * pel) * esc * Math.cos(mry), 0.05, mp[2] - (0.3 + 0.08 * pel) * esc * Math.sin(mry)];
    const rompe = t > ev.fuerte + 0.05 ? r(t, ev.fuerte + 0.05, 0.45) + 0.001 : 0;
    const humo = ventana(t, ev.vuelve - 0.15, ev.vuelve + 0.6, 0.15);
    const ondas = crece > 0.5 && t > ev.salvaje - 0.25 ? 1 : 0;
    const anillo = ventana(t, ev.territorial - 0.3, ev.fuerte - 0.1, 0.2);
    extra = (
      <>
        {bebe > 0.05 && (
          <group position={pelota} rotation={[0, 0, -t * 6]} scale={bebe}>
            <Pelota />
          </group>
        )}
        {humo > 0 &&
          Array.from({length: 8}, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const u = r(t, ev.vuelve - 0.15, 0.7);
            return <P key={i} geo={esf(0.08, 12)} color="#ffffff" position={[mp[0] + 0.15 + Math.cos(a) * (0.1 + u * 0.35), 0.22 + Math.sin(a) * (0.08 + u * 0.18), mp[2] + 0.15]} scale={humo * (1 - u * 0.4)} linea={0} silueta={1} sombra={false} />;
          })}
        {ondas > 0 && [0, 1, 2].map((i) => <Sprite key={`o${i}`} tex={texOndas()} pos={[mp[0] + 0.45 + i * 0.08, 0.55 + i * 0.03, mp[2] + 0.1]} escala={[0.08, 0.16]} o={1} rot={-1.2} />)}
        {rompe > 0 && rompe < 1 && [0, 1, 2].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[MACETA[0] - 0.1 + i * 0.12, 0.35 + (i % 2) * 0.1, MACETA[2] + 0.1]} escala={[0.1, 0.1]} o={1 - rompe} rot={t * 5 + i} />)}
        {anillo > 0 && (
          <mesh position={[BASE[0] + 0.15, 0.004, BASE[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.62, 0.68, 48]} />
            <meshBasicMaterial color="#e0453a" transparent opacity={0.75 * anillo} depthWrite={false} />
          </mesh>
        )}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.es5, [BASE[0] + 0.15, 0.15, BASE[2] + 0.05], 1.7, 0.25, 0.22, 36),
        orbP(ev.vuelve - 0.3, [BASE[0] + 0.02, 0.3, BASE[2]], 2.8, 0.25, 0.18, 38),
        orbP(ev.territorial - 0.4, [BASE[0] + 0.15, 0.3, BASE[2]], 3.2, 0.25, 0.42, 40),
        orbP(ev.fuerte - 0.75, [MACETA[0] - 0.6, 0.35, MACETA[2] + 0.25], 3.7, 0.2, 0.22, 38),
        orbP(ev.lugares - 0.5, [MACETA[0] - 0.6, 0.35, MACETA[2] + 0.25], 3.9, 0.3, 0.22, 40),
      ],
      0.8,
    );
  } else {
    // final en el bosque
    const sale = r(t, ev.ahora, 1.0);
    const vaUno = r(t, ev.mejor - 0.2, 0.7);
    const vaDos = r(t, ev.bosque - 0.3, 2.2);
    const J: V3 = [BX - 0.2, 0, 0.5];
    mp = [lerp(J[0], J[0] + 1.2, sale), 0.07 * (1 - cl(sale * 2.5 - 0.6)), J[2]];
    mp = vaDos > 0 ? [lerp(mp[0], BX + 1.5, vaDos), 0, lerp(mp[2], -1.8, vaDos)] : mp;
    mry = vaDos > 0 ? lerp(0, 0.95, cl(vaDos * 4)) : 0;
    m.anda = (sale > 0 && sale < 1) || (vaDos > 0 && vaDos < 1) ? 1 : 0;
    const mira = ventana(t, ev.mapache3 - 0.5, ev.mejor - 0.1, 0.3);
    m.mira = -mira * 0.9;
    m.sienta = mira * 0.6 * (1 - vaUno);
    m.feliz = 1;
    jaulaSuelo = false;
    extra = (
      <group position={J}>
        <Jaula abre={r(t, ev.ahora - 0.1, 0.4)} />
      </group>
    );
    tio = (
      <group position={[BX - 0.85, 0, -0.1]} rotation={[0, 0.5, 0]}>
        <TioCanada t={t} anda={0} brazos={0.2} saluda={ventana(t, ev.bosque - 0.4, 99, 0.3)} />
      </group>
    );
    cam = cortes(t, [
      [0, [BX - 0.35, 1.15, 0.2], 5.5, 0.15, 0.15, 40],
      [ev.entiendes + 0.2, [BX + 0.9, 0.22, 0.5], 2.3, -0.3, 0.12, 36],
      [ev.bosque - 0.5, [BX + 0.15, 1.1, -0.5], 7.2, 0.12, 0.2, 42],
    ]);
    if (t > ev.lejos - 0.3) {
      const k = r(t, ev.lejos - 0.3, 1.2);
      const b2 = orb([BX + 0.25, 1.4, -0.9], 9.0, 0.1, 0.26, 44);
      cam = {pos: cam.pos.clone().lerp(b2.pos, k), obj: cam.obj.clone().lerp(b2.obj, k), fov: lerp(cam.fov, b2.fov, k)};
    }
  }

  const luz = noche ? (
    <LucesSuaves area={4} centro={[tr === 'noche' ? DX : KX - 0.6, 0.6, -0.6]} dir={[0.5, 1, 0.6]} sol={0.4} cielo={0.75} tono="#8fa2f0" />
  ) : tr === 'final' ? (
    <LucesSuaves area={6} centro={[BX, 0.5, -0.5]} dir={[0.5, 1, 0.5]} sol={1.25} cielo={2.3} tono="#fff2d8" />
  ) : enCocina ? (
    <LucesSuaves area={4} centro={[KX - 0.3, 0.6, -0.6]} dir={[0.5, 1, 0.6]} sol={1.2} cielo={2.3} tono="#fff4e2" />
  ) : (
    <LucesSuaves area={4} centro={[-0.2, 0.4, -0.3]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
  );
  const tachoCae = t > ev.vaciando - 0.1 ? r(t, ev.vaciando - 0.1, 0.5) : 0;
  const macetaRota = tr === 'salvaje' && t > ev.fuerte + 0.05 ? r(t, ev.fuerte + 0.05, 0.45) + 0.001 : 0;
  const plato = tr === 'patio' ? (t > ev.listo - 0.4 ? 0 : 1) : 0;

  return (
    <ConAcabado>
      <Camara {...tele(cam, tr === 'final' ? 1.4 : 1.9)} />
      {luz}
      <PostAO radio={0.45} fuerza={0.35} />
      {enPatio && <Patio t={t} pileta={false} marcas={[0, 0, 0]} />}
      {enPatio && tr !== 'tio' && (
        <group position={PLATO}>
          <PlatoSobras quedan={plato} />
        </group>
      )}
      {enPatio && tr !== 'tio' && tr !== 'agua' && tr !== 'toca' && (
        <group position={PALANGANA}>
          <Palangana t={t} ondas={0} />
        </group>
      )}
      {enPatio && (
        <group position={MACETA}>
          <Maceta rota={macetaRota} />
        </group>
      )}
      {jaulaSuelo && (
        <group position={JAULA_P}>
          <Jaula abre={tr === 'patio' ? r(t, ev.pones - 0.1, 0.4) : 1} />
        </group>
      )}
      {enCocina && <Cocina t={t} noche={noche} tacho={tachoCae} />}
      {tr === 'noche' && <Dormitorio />}
      {tr === 'noche' && <P geo={cajaR(1.42, 0.5, 1.8, 0.16)} color="#ffffff" mapa={texTela('#5f86c8', '#f2c14e', 'lunares', [2, 3])} position={[DX, 0.74, 0.08]} />}
      {tr === 'final' && <Bosque t={t} />}
      {tio}
      {verMapache && (
        <group position={mp} rotation={[0, mry, 0]} scale={esc}>
          <Mapache {...m} />
        </group>
      )}
      {extra}
      {void tioInterior}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  mapache: (
    <g>
      <path d="M22 36 L28 14 L42 30Z M78 36 L72 14 L58 30Z" fill="#8f8b84" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={56} rx={32} ry={26} fill="#8f8b84" stroke="#16171c" strokeWidth={4} />
      <path d="M20 52 C30 40 42 46 50 52 C58 46 70 40 80 52 C72 62 60 60 50 56 C40 60 28 62 20 52Z" fill="#2a2522" />
      <ellipse cx={50} cy={72} rx={14} ry={10} fill="#f4f0e8" stroke="#16171c" strokeWidth={3} />
      <circle cx={38} cy={52} r={4} fill="#ffffff" />
      <circle cx={62} cy={52} r={4} fill="#ffffff" />
      <ellipse cx={50} cy={68} rx={5} ry={4} fill="#16171c" />
      <path d="M32 40 C38 36 44 38 46 42 M68 40 C62 36 56 38 54 42" stroke="#f4f0e8" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  colaAnillos: (
    <g>
      <path d="M14 70 C30 86 70 86 86 30" fill="none" stroke="#16171c" strokeWidth={22} strokeLinecap="round" />
      <path d="M14 70 C30 86 70 86 86 30" fill="none" stroke="#c9c3b6" strokeWidth={15} strokeLinecap="round" />
      <path d="M14 70 C30 86 70 86 86 30" fill="none" stroke="#2e2925" strokeWidth={15} strokeDasharray="10 10" />
    </g>
  ),
  manita: (
    <g>
      <ellipse cx={50} cy={62} rx={20} ry={16} fill="#2a2522" stroke="#16171c" strokeWidth={3} />
      {[-2, -1, 0, 1, 2].map((k) => (
        <path key={k} d={`M${50 + k * 8} 52 L${50 + k * 13} ${24 + Math.abs(k) * 6}`} stroke="#2a2522" strokeWidth={8} strokeLinecap="round" />
      ))}
    </g>
  ),
  sobras: (
    <g>
      <ellipse cx={50} cy={66} rx={38} ry={14} fill="#f4efe6" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={40} cy={58} rx={14} ry={9} fill="#c98a4a" stroke="#16171c" strokeWidth={3} />
      <path d="M52 58 L70 60" stroke="#f4ecd8" strokeWidth={6} strokeLinecap="round" />
      <path d="M56 52 L76 46 L70 60Z" fill="#f2c14e" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  refri: (
    <g>
      <rect x={28} y={8} width={44} height={84} rx={6} fill="#eef2f4" stroke="#16171c" strokeWidth={4} />
      <path d="M28 38 L72 38" stroke="#16171c" strokeWidth={4} />
      <path d="M62 18 L62 30 M62 46 L62 62" stroke="#9aa0a8" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  refriAbierto: (
    <g>
      <rect x={34} y={8} width={44} height={84} rx={6} fill="#fbf6dc" stroke="#16171c" strokeWidth={4} />
      <path d="M38 34 L74 34 M38 58 L74 58" stroke="#9fc8d8" strokeWidth={4} />
      <path d="M34 8 L12 18 L12 82 L34 92Z" fill="#eef2f4" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={48} cy={48} r={6} fill="#e0453a" />
    </g>
  ),
  frasco: (
    <g>
      <rect x={26} y={30} width={48} height={58} rx={10} fill="#dff4fb" stroke="#16171c" strokeWidth={4} />
      <rect x={30} y={52} width={40} height={32} rx={6} fill="#c98a4a" />
      <rect x={22} y={14} width={56} height={14} rx={4} fill="#e0453a" stroke="#16171c" strokeWidth={4} transform="rotate(-14 50 20)" />
    </g>
  ),
  picaporte: (
    <g>
      <rect x={20} y={10} width={44} height={84} rx={4} fill="#9c6b48" stroke="#16171c" strokeWidth={4} />
      <circle cx={54} cy={52} r={7} fill="#e7c35a" stroke="#16171c" strokeWidth={3} />
      <path d="M54 52 L86 60" stroke="#16171c" strokeWidth={10} strokeLinecap="round" />
      <path d="M54 52 L86 60" stroke="#e7c35a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  cierre: (
    <g>
      <rect x={14} y={30} width={72} height={52} rx={14} fill="#2f8f7a" stroke="#16171c" strokeWidth={4} />
      <path d="M20 40 L80 40" stroke="#f2c14e" strokeWidth={5} strokeDasharray="5 3" />
      <rect x={56} y={36} width={10} height={20} rx={3} fill="#c8ccd4" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  candado: (
    <g>
      <path d="M34 46 L34 30 C34 12 66 12 66 30 L66 24" fill="none" stroke="#9aa0a8" strokeWidth={8} strokeLinecap="round" />
      <rect x={22} y={44} width={56} height={44} rx={8} fill="#e7c35a" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={64} r={6} fill="#16171c" />
    </g>
  ),
  rompecabezas: (
    <g>
      <path d="M20 30 L40 30 C38 20 52 16 52 26 C52 30 50 30 50 30 L70 30 L70 50 C80 48 84 62 74 62 L70 62 L70 82 L20 82 L20 62 C30 64 30 48 20 50Z" fill="#2f6fe0" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  jabon: (
    <g>
      <rect x={18} y={46} width={56} height={34} rx={12} fill="#f2a7c8" stroke="#16171c" strokeWidth={4} />
      <circle cx={70} cy={30} r={10} fill="#e8f6ff" stroke="#16171c" strokeWidth={3} />
      <circle cx={84} cy={46} r={6} fill="#e8f6ff" stroke="#16171c" strokeWidth={3} />
      <circle cx={52} cy={26} r={7} fill="#e8f6ff" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  fresa: (
    <g>
      <path d="M50 88 C24 70 22 40 34 34 C42 30 46 34 50 36 C54 34 58 30 66 34 C78 40 76 70 50 88Z" fill="#e0302a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M36 32 L50 20 L64 32 L50 38Z" fill="#3fae4a" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={40 + (k % 3) * 10} cy={50 + Math.floor(k / 3) * 14} r={2} fill="#ffd23a" />
      ))}
    </g>
  ),
  lupa: (
    <g>
      <circle cx={42} cy={42} r={22} fill="#dff4fb" stroke="#16171c" strokeWidth={6} />
      <path d="M58 58 L84 84" stroke="#16171c" strokeWidth={10} strokeLinecap="round" />
    </g>
  ),
  olla: (
    <g>
      <path d="M20 44 L80 44 L74 84 L26 84Z" fill="#9aa0a8" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={34} rx={34} ry={8} fill="#b8bec6" stroke="#16171c" strokeWidth={4} transform="rotate(-18 50 34)" />
      <path d="M14 20 L22 26 M86 14 L78 22 M50 8 L50 16" stroke="#e0453a" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  pino: (
    <g>
      <path d="M50 8 L78 46 L64 46 L84 72 L16 72 L36 46 L22 46Z" fill="#3a7a4e" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <rect x={44} y={72} width={12} height={18} fill="#6b4a2b" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  pelotita: (
    <g>
      <circle cx={50} cy={52} r={30} fill="#f2c14e" stroke="#16171c" strokeWidth={4} />
      <path d="M24 38 C40 50 60 50 76 38 M24 66 C40 54 60 54 76 66" stroke="#e0453a" strokeWidth={6} fill="none" />
    </g>
  ),
});

/** Flecha corta que apunta al animal y nombre que salta con rebote. */
export const NombreFlecha: React.FC<{t: number; t0: number; texto: string; x: number; y: number; desde: [number, number]; punta: [number, number]; hasta: number}> = ({t, t0, texto, x, y, desde, punta, hasta}) => {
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

const IZQ: Ic[] = [
  [ev.canada - 0.05, 'pino', 'de Canadá'],
  [ev.antifaz - 0.05, 'antifaz', 'antifaz negro'],
  [ev.manitas - 0.05, 'manita', 'manitas de persona'],
  [ev.mapache1 - 0.05, 'mapache', 'mapache', 'ok', ev.mapache1 + 0.3],
  [ev.sobras - 0.05, 'sobras', 'sobras de comida', 'ok', ev.listo],
  [ev.refri1 - 0.05, 'refriAbierto', 'refri abierto', 'no', ev.abierto + 0.2],
  [ev.manos - 0.05, 'manita', 'sus manos'],
  [ev.abre - 0.05, 'frasco', 'abre frascos'],
  [ev.cierres - 0.05, 'cierre', 'cierres'],
  [ev.rompe - 0.1, 'rompecabezas', 'un rompecabezas'],
  [ev.metiendo - 0.05, 'fresa', 'comida al agua'],
  [ev.lavando - 0.15, 'jabon', 'no la lava', 'no', ev.lavando + 0.15],
  [ev.revisa - 0.05, 'lupa', 'revisa la comida', 'ok', ev.comerla],
  [ev.noche1 - 0.05, 'zzz', 'no te deja dormir', 'no', ev.dormir + 0.1],
  [ev.duermes - 0.05, 'zzz', 'mientras duermes'],
  [ev.muerde - 0.05, 'mordida', 'te muerde', 'no', ev.muerde + 0.3],
  [ev.bebe - 0.05, 'pelotita', 'bebé juguetón'],
  [ev.territorial - 0.05, 'cerca', 'territorial'],
  [ev.ilegal - 0.15, 'ilegal', 'es ilegal', 'no', ev.ilegal + 0.2],
  [ev.bosque - 0.1, 'pino', 'en el bosque', 'ok', ev.bosque + 0.25],
];
const DER: Ic[] = [
  [ev.bicho - 0.05, 'mapache', 'bicho gris'],
  [ev.cola - 0.05, 'colaAnillos', 'cola con anillos'],
  [ev.felicidades + 0.3, '', ''],
  [ev.patio - 0.05, 'casa', 'en el patio', 'ok', ev.listo],
  [ev.cocina - 0.05, 'sillon', 'patas arriba', 'no', ev.arriba + 0.2],
  [ev.yemas - 0.05, 'mano', 'como tus dedos'],
  [ev.picaportes - 0.05, 'picaporte', 'picaportes'],
  [ev.candados - 0.05, 'candado', 'candados', 'ok', ev.candados + 0.4],
  [ev.juego + 0.6, '', ''],
  [ev.agua - 0.05, 'agua', 'en el agua'],
  [ev.mojadas - 0.05, 'manita', 'manos mojadas', 'ok', ev.toca],
  [ev.dormir - 0.05, 'olla', 'ruido de noche'],
  [ev.sale - 0.05, 'luna', 'sale de noche'],
  [ev.basura - 0.05, 'basura', 'vacía la basura', 'no', ev.basura + 0.3],
  [ev.grune - 0.05, 'colmillos', 'te gruñe', 'no', ev.grune + 0.3],
  [ev.salvaje - 0.05, 'colmillos', 'salvaje'],
  [ev.fuerte - 0.05, 'golpe', 'fuerte'],
  [ev.refri2 - 0.05, 'refri', 'lejos del refri', 'ok', ev.refri2 + 0.4],
];

const ROJAS = new Set([
  'canadá', 'bicho', 'gris', 'antifaz', 'negro', 'cola', 'anillos', 'manitas', 'persona', 'felicidades', 'mapache', 'patio', 'sobras', 'comida', 'listo', 'mañana', 'refrigerador', 'abierto', 'cocina', 'patas', 'arriba',
  'manos', 'nervios', 'yemas', 'dedos', 'frascos', 'picaportes', 'cierres', 'candados', 'casa', 'rompecabezas', 'juego', 'agua', 'lavara', 'lavando', 'mojadas', 'siente', 'toca', 'revisa', 'noche', 'dormir',
  'explorando', 'basura', 'grande', 'muerde', 'gruñe', 'crece', 'bebé', 'juguetón', 'salvaje', 'territorial', 'fuerte', 'ilegal', 'bosque', 'lejos',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

/** Sello que aparece y se va. */
export const SelloBreve: React.FC<{t: number; t0: number; t1: number; texto: string; color: string; top: number}> = ({t, t0, t1, texto, color, top}) => {
  if (t > t1 + 0.25 || t < t0 - 0.1) return null;
  return (
    <div style={{opacity: 1 - cl((t - t1) / 0.25)}}>
      <Sello t={t} t0={t0} texto={texto} color={color} top={top} />
    </div>
  );
};

export const MapacheVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = NOCHE.has(tr) ? 'linear-gradient(#0e1838, #2a3a6a 75%)' : tr === 'final' ? 'linear-gradient(#8fd0ef, #e8f4f0 75%)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="¡ILEGAL!" color="#e0453a" o={ventana(t, ev.ilegal - 0.1, ev.ahora - 0.3, 0.15)} y={430} size={130} fuente={FUENTE} />
      <Confeti t={t} t0={ev.refri2 + 0.2} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <SelloBreve t={t} t0={ev.juego} t1={ev.pero2 - 0.25} texto="¡SU JUEGO!" color="#2f6fe0" top={430} />
      <Sello t={t} t0={ev.refri2 + 0.35} texto="EN EL BOSQUE" sub="lejos de tu refri" color="#2f9e44" top={380} />
      <NombreFlecha t={t} t0={ev.mapache1 - 0.05} texto="MAPACHE" x={540} y={1150} desde={[720, 1090]} punta={[600, 930]} hasta={ev.pones - 0.5} />
      <Audio src={staticFile('mapache/voz.wav')} />
      <Audio src={staticFile('mapache/musica.wav')} />
    </AbsoluteFill>
  );
};
