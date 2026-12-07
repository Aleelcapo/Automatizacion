import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/megalodon.json';
import {Camara, G, P, Pose, cil, cl, cuerpoSecciones, esf, lerp, poseCamara, r, ventana, tiemposPalabras} from './kit';
import {Confeti, ICONOS, Ic, Ranura, crearSubtitulo} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, cajaR, capsula, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_MEGALODON = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  expedicion: T('expedición'),
  mar: T('mar'),
  cria: T('cría'),
  tiburon: T('tiburón', 1),
  gris: T('gris'),
  dientes1: T('dientes', 1),
  mano: T('mano'),
  felicidades: T('felicidades'),
  megalodon1: T('megalodón', 1),
  pones: T('pones'),
};

// ---------- megalodón ----------
type Paleta = {lomo: string; panza: string};
const PAL_MEGA: Paleta = {lomo: '#7b8794', panza: '#eef0ea'};
const DIENTE = '#fbf6e6';
const RAIZ = '#e6d6b4';
const BOCA = '#7a2e36';

/** Secciones del cuerpo a lo largo de X (hocico en +X). [x, medio ancho, arriba, abajo] */
const SEC: [number, number, number, number, number?][] = [
  [-0.36, 0.012, 0.018, 0.018],
  [-0.22, 0.045, 0.06, 0.05],
  [-0.02, 0.095, 0.11, 0.095],
  [0.18, 0.1, 0.105, 0.085],
  [0.32, 0.085, 0.085, 0.055],
  [0.44, 0.052, 0.058, 0.03],
  [0.5, 0.012, 0.022, 0.008],
];
/** Cuerpo con lomo gris y panza clara (colores por vértice, por anillo). */
const geoCuerpo = (pal: Paleta) =>
  G(`megaCuerpo|${pal.lomo}|${pal.panza}`, () => {
    const segX = 90;
    const segA = 40;
    const g = cuerpoSecciones(SEC, {segX, segA});
    const p = g.getAttribute('position');
    const cL = new THREE.Color(pal.lomo);
    const cP = new THREE.Color(pal.panza);
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i <= segX; i++) {
      let minY = 0;
      for (let j = 0; j <= segA; j++) minY = Math.min(minY, p.getY(i * (segA + 1) + j));
      for (let j = 0; j <= segA; j++) {
        const k = i * (segA + 1) + j;
        const s = minY < 0 ? p.getY(k) / minY : 0;
        const w = THREE.MathUtils.smoothstep(s, 0.2, 0.42);
        const c = cL.clone().lerp(cP, w);
        col.set([c.r, c.g, c.b], k * 3);
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  });
/** Fondo de la boca a lo largo del cuerpo (lo que mide "abajo" en x). */
const abajo = (x: number) => {
  for (let i = 0; i < SEC.length - 1; i++) if (x >= SEC[i][0] && x <= SEC[i + 1][0]) return lerp(SEC[i][3], SEC[i + 1][3], (x - SEC[i][0]) / (SEC[i + 1][0] - SEC[i][0]));
  return 0.01;
};

const aleta = (k: string, f: (s: THREE.Shape) => void, prof = 0.012) =>
  G(k, () => {
    const s = new THREE.Shape();
    f(s);
    const g = new THREE.ExtrudeGeometry(s, {depth: prof, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 16});
    g.translate(0, 0, -prof / 2);
    return g;
  });
const geoCola = aleta('megaCola', (s) => {
  s.moveTo(0.03, 0.025);
  s.quadraticCurveTo(-0.03, 0.09, -0.13, 0.18);
  s.quadraticCurveTo(-0.09, 0.07, -0.075, 0.0);
  s.quadraticCurveTo(-0.09, -0.05, -0.12, -0.12);
  s.quadraticCurveTo(-0.04, -0.06, 0.03, -0.02);
  s.closePath();
});
const geoDorsal = aleta('megaDorsal', (s) => {
  s.moveTo(0.08, -0.01);
  s.quadraticCurveTo(0.045, 0.09, -0.035, 0.14);
  s.quadraticCurveTo(-0.025, 0.06, -0.07, -0.01);
  s.closePath();
});
const geoPectoral = aleta('megaPectoral', (s) => {
  s.moveTo(0.05, 0);
  s.quadraticCurveTo(0.02, 0.1, -0.08, 0.18);
  s.quadraticCurveTo(-0.045, 0.07, -0.05, 0);
  s.closePath();
});
const geoAletita = aleta('megaAletita', (s) => {
  s.moveTo(0.03, -0.005);
  s.quadraticCurveTo(0.015, 0.04, -0.02, 0.055);
  s.quadraticCurveTo(-0.015, 0.02, -0.035, -0.005);
  s.closePath();
}, 0.008);
const geoMandibula = G('megaMandibula', () =>
  cuerpoSecciones(
    [
      [0, 0.07, 0.018, 0.026],
      [0.08, 0.06, 0.014, 0.024],
      [0.15, 0.022, 0.008, 0.01],
    ],
    {segX: 30, segA: 28},
  ),
);

/** Diente triangular de megalodón (alto 1, ancho 1, base en y=0, punta en +Y). */
const geoHoja = G('dienteHoja', () => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0.06);
  s.quadraticCurveTo(-0.3, 0.5, 0, 1);
  s.quadraticCurveTo(0.3, 0.5, 0.5, 0.06);
  s.quadraticCurveTo(0, -0.1, -0.5, 0.06);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 14});
  g.translate(0, 0, -0.06);
  return g;
});
const geoRaiz = G('dienteRaiz', () => {
  const s = new THREE.Shape();
  s.moveTo(-0.53, 0.04);
  s.quadraticCurveTo(0, 0.32, 0.53, 0.04);
  s.quadraticCurveTo(0.3, -0.16, 0, -0.16);
  s.quadraticCurveTo(-0.3, -0.16, -0.53, 0.04);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 14});
  g.translate(0, 0, -0.08);
  return g;
});
export const Diente: React.FC<{fosil?: boolean; o?: number; linea?: number}> = ({fosil, o = 1, linea = 1}) => (
  <group>
    <P geo={geoHoja} color={fosil ? '#4a4a54' : DIENTE} opacity={o} linea={linea} silueta={linea} umbral={40} />
    <P geo={geoRaiz} color={fosil ? '#7a6450' : RAIZ} opacity={o} linea={linea} silueta={linea} umbral={40} />
  </group>
);

/** Filas de dientes: arco frontal de la boca. */
const N_DIENTES = 9;
const arco = (i: number) => lerp(-1.2, 1.2, i / (N_DIENTES - 1));

/** Megalodón mirando a +X, largo 1 (x de -0.5 a 0.5), centro del cuerpo en el origen. */
export const Megalodon: React.FC<{
  t: number;
  boca?: number;
  nada?: number;
  pal?: Paleta;
  o?: number;
  hueco?: boolean;
  avanza?: number;
}> = ({t, boca = 0, nada = 1, pal = PAL_MEGA, o = 1, hueco = false, avanza = 0}) => {
  const oq = Math.round(o * 20) / 20;
  if (oq <= 0) return null;
  const ln = oq < 1 ? 0 : 1;
  const ola = Math.sin(t * 5) * 0.28 * nada;
  const cuerpoGiro = Math.sin(t * 5 - 0.8) * 0.05 * nada;
  const abre = boca * 0.5;
  return (
    <group rotation={[0, cuerpoGiro, 0]}>
      <P geo={geoCuerpo(pal)} color="#ffffff" vc opacity={oq} linea={ln} silueta={ln} umbral={50} />
      {/* aleta dorsal y segunda dorsal */}
      <P geo={geoDorsal} color={pal.lomo} position={[0.02, 0.095, 0]} opacity={oq} linea={ln} silueta={ln} />
      <P geo={geoAletita} color={pal.lomo} position={[-0.24, 0.045, 0]} opacity={oq} linea={ln} silueta={ln} />
      {/* pectorales */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.16, -0.055, s * 0.065]} rotation={[s * (Math.PI / 2 + 0.45), 0, -0.15]}>
          <P geo={geoPectoral} color={pal.lomo} opacity={oq} linea={ln} silueta={ln} />
        </group>
      ))}
      {/* aletitas de abajo */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-0.12, -0.05, s * 0.03]} rotation={[s * (Math.PI / 2 + 0.6), 0, 0]}>
          <P geo={geoAletita} color={pal.lomo} opacity={oq} linea={ln} silueta={ln} />
        </group>
      ))}
      {/* cola que bate */}
      <group position={[-0.33, 0, 0]} rotation={[0, ola, 0]}>
        <P geo={geoCola} color={pal.lomo} opacity={oq} linea={ln} silueta={ln} />
      </group>
      {/* branquias */}
      {[-1, 1].map((s) =>
        [0, 1, 2, 3, 4].map((i) => (
          <P key={`${s}${i}`} geo={capsula(0.0035, 0.045, 6)} color="#56606c" position={[0.235 + i * 0.016, -0.005, s * (0.086 - i * 0.0015)]} rotation={[0, 0, 0.12]} opacity={oq} linea={0} silueta={0} sombra={false} />
        )),
      )}
      {/* ojos */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.405, 0.02, s * 0.047]}>
          <P geo={esf(0.011, 14)} color="#16171c" opacity={oq} linea={0} silueta={ln * 0.6} />
          <P geo={esf(0.0035, 8)} color="#ffffff" position={[0.004, 0.004, s * 0.008]} opacity={oq} linea={0} silueta={0} sombra={false} />
        </group>
      ))}
      {/* interior de la boca */}
      {boca > 0.02 && <P geo={esf(1, 20)} color={BOCA} position={[0.375, -0.04 - abre * 0.02, 0]} scale={[0.07, 0.01 + abre * 0.035, 0.05]} opacity={oq} linea={0} silueta={0} sombra={false} />}
      {/* dientes de arriba: fila del frente y fila de reemplazo */}
      {Array.from({length: N_DIENTES}, (_, i) => {
        const a = arco(i);
        const x = 0.355 + 0.085 * Math.cos(a);
        const z = 0.058 * Math.sin(a);
        const tam = 0.046 * (1 - Math.abs(a) * 0.3);
        const centro = i === (N_DIENTES - 1) / 2;
        const xr = 0.355 + 0.065 * Math.cos(a);
        const zr = 0.044 * Math.sin(a);
        const k = centro ? avanza : 0;
        return (
          <group key={i}>
            {!(centro && hueco && avanza <= 0) && (
              <group position={[centro && hueco ? lerp(xr, x, k) : x, -abajo(x) + 0.01, centro && hueco ? lerp(zr, z, k) : z]} rotation={[0, Math.PI / 2 - a, Math.PI]} scale={centro && hueco ? lerp(0.75, 1, k) * tam : tam}>
                <Diente o={oq} linea={0.6 * ln} />
              </group>
            )}
            {boca > 0.3 && (
              <group position={[xr, -abajo(xr) + 0.016, zr]} rotation={[0.35, Math.PI / 2 - a, Math.PI]} scale={tam * 0.72}>
                <Diente o={oq} linea={0.5 * ln} />
              </group>
            )}
          </group>
        );
      })}
      {/* mandíbula de abajo con su fila de dientes */}
      <group position={[0.3, -0.042, 0]} rotation={[0, 0, -abre]}>
        <P geo={geoMandibula} color={pal.panza} opacity={oq} linea={ln} silueta={ln} umbral={50} />
        {Array.from({length: N_DIENTES}, (_, i) => {
          const a = arco(i);
          const tam = 0.036 * (1 - Math.abs(a) * 0.3);
          return (
            <group key={i} position={[0.07 + 0.072 * Math.cos(a), 0.012, 0.05 * Math.sin(a)]} rotation={[0, Math.PI / 2 - a, 0]} scale={tam}>
              <Diente o={oq} linea={0.6 * ln} />
            </group>
          );
        })}
      </group>
    </group>
  );
};


// ---------- tío Claudio con traje de buzo ----------
const NEO = '#24384a';
const NEO2 = '#f2b632';
export const TioBuzo: React.FC<{t: number; anda: number; brazos: number; saluda: number; gotas?: number}> = ({t, anda, brazos, saluda, gotas = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color={NEO} position={[0, -0.43, 0]} />
          <P geo={capsula(0.012, 0.6, 6)} color={NEO2} position={[s * 0.1, -0.43, 0]} linea={0} silueta={0} />
          {/* aleta de buzo */}
          <P geo={cajaR(0.22, 0.05, 0.62, 0.025)} color={NEO2} position={[0, -0.9, 0.2]} rotation={[0.06, 0, 0]} />
          <P geo={cajaR(0.2, 0.1, 0.18, 0.04)} color="#1a2733" position={[0, -0.86, 0.02]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* torso de neopreno */}
        <P geo={capsula(0.31, 0.42, 24)} color={NEO} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={capsula(0.03, 0.5, 8)} color={NEO2} position={[s * 0.29, 1.38, 0.02]} scale={[1, 1, 0.8]} linea={0} />
        ))}
        <P geo={cajaR(0.02, 0.5, 0.02, 0.008)} color="#c8ccd4" position={[0, 1.42, 0.265]} linea={0} silueta={0} />
        {/* cinturón de plomos */}
        <P geo={toro(0.3, 0.04)} color="#1a1b20" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        <P geo={cajaR(0.11, 0.08, 0.03, 0.01)} color="#c8ccd4" position={[0, 1.0, 0.27]} />
        {/* tanque en la espalda */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.1, 1.42, -0.33]}>
            <P geo={capsula(0.1, 0.42, 20)} color={NEO2} />
            <P geo={cil(0.03, 0.03, 0.08, 10)} color="#9aa0a8" position={[0, 0.33, 0]} />
          </group>
        ))}
        <P geo={capsula(0.018, 0.3, 8)} color="#1a1b20" position={[0.2, 1.88, -0.2]} rotation={[0.9, 0, -0.3]} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.085, 0.3)} color={NEO} position={[0, -0.18, 0]} />
              <P geo={capsula(0.068, 0.26)} color={NEO} position={[0, -0.5, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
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
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
            </group>
          ))}
          {/* capucha de neopreno */}
          <P geo={G('capucha', () => new THREE.SphereGeometry(0.315, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.42))} color={NEO} position={[0, 0.01, -0.01]} rotation={[-0.35, 0, 0]} />
          {/* máscara de buceo subida a la frente */}
          <group position={[0, 0.2, 0.22]} rotation={[-0.75, 0, 0]}>
            <P geo={cajaR(0.34, 0.15, 0.07, 0.05)} color="#1a1b20" />
            <P geo={cajaR(0.29, 0.1, 0.02, 0.035)} color="#9fd8f2" position={[0, 0, 0.035]} linea={0} />
            <P geo={esf(0.012, 6)} color="#ffffff" position={[-0.08, 0.025, 0.05]} linea={0} silueta={0} sombra={false} />
          </group>
          <P geo={toro(0.3, 0.018)} color="#1a1b20" position={[0, 0.12, -0.02]} rotation={[Math.PI / 2 - 0.5, 0, 0]} linea={0} />
          {/* snorkel */}
          <P geo={capsula(0.02, 0.36, 8)} color={NEO2} position={[0.3, 0.15, 0.02]} rotation={[0, 0, -0.12]} />
        </group>
      </group>
      {/* gotitas que caen del traje */}
      {gotas > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (t * 0.9 + i * 0.27) % 1;
          return <P key={i} geo={esf(0.018, 8)} color="#7fc8f0" position={[(i - 1.5) * 0.18, 1.0 - ph * 0.95, 0.2 + (i % 2) * 0.1]} scale={[1, 1.4, 1]} linea={0} silueta={0.6} sombra={false} />;
        })}
    </group>
  );
};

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
const TIO_X = -0.55;
const CRIA = 0.68; // largo de la cría (m)
const CRIA_RY = -0.25;
const TQ: V3 = [0, 1.57, 0.66]; // centro del tanque, relativo al tío
const TQ_L = 0.92;
const TQ_H = 0.38;
const TQ_D = 0.4;
/** Tanque de transporte: vidrio con marco, agua adentro y manijas. */
const Tanque: React.FC<{t: number}> = ({t}) => {
  const ola = Math.sin(t * 3) * 0.006;
  const marco = '#2f5d7c';
  const bordes: [V3, V3][] = [];
  for (const sy of [-1, 1])
    for (const sz of [-1, 1]) bordes.push([[0, (sy * TQ_H) / 2, (sz * TQ_D) / 2], [TQ_L + 0.03, 0.03, 0.03]]);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) bordes.push([[(sx * TQ_L) / 2, 0, (sz * TQ_D) / 2], [0.03, TQ_H + 0.03, 0.03]]);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) bordes.push([[(sx * TQ_L) / 2, (sy * TQ_H) / 2, 0], [0.03, 0.03, TQ_D + 0.03]]);
  return (
    <group>
      {/* agua */}
      <P geo={cajaR(TQ_L - 0.03, TQ_H * 0.8, TQ_D - 0.03, 0.01)} color="#6cc4ec" position={[0, -TQ_H * 0.09 + ola, 0]} opacity={0.4} linea={0} silueta={0} sombra={false} />
      {/* superficie del agua */}
      <mesh position={[0, TQ_H * 0.31 + ola, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TQ_L - 0.03, TQ_D - 0.03]} />
        <meshBasicMaterial color="#bfe9ff" transparent opacity={0.45} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* vidrio */}
      <P geo={cajaR(TQ_L, TQ_H, TQ_D, 0.012)} color="#e6f6ff" opacity={0.16} linea={0} silueta={0} sombra={false} />
      {/* fondo */}
      <P geo={cajaR(TQ_L + 0.02, 0.025, TQ_D + 0.02, 0.008)} color={marco} position={[0, -TQ_H / 2, 0]} />
      {bordes.map(([pos, tam], i) => (
        <P key={i} geo={cajaR(tam[0], tam[1], tam[2], 0.012)} color={marco} position={pos} linea={0} silueta={0.8} />
      ))}
      {/* manijas */}
      {[-1, 1].map((s) => (
        <P key={s} geo={toro(0.07, 0.016)} color="#1a1b20" position={[s * (TQ_L / 2 + 0.02), TQ_H / 2 - 0.04, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.7, 1]} />
      ))}
      {/* reflejo del vidrio */}
      {[-0.32, -0.22].map((x, i) => (
        <mesh key={i} position={[x, 0.02, TQ_D / 2 + 0.002]} rotation={[0, 0, -0.5]}>
          <planeGeometry args={[0.03 - i * 0.012, TQ_H * 0.9]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
/** Punto del cuerpo de la cría (coordenadas del modelo) → mundo, con el tío en TIO_X mirando a +Z. */
const enBrazos = (lx: number, ly: number): V3 => [TIO_X + Math.cos(CRIA_RY) * lx * CRIA, TQ[1] + ly * CRIA, TQ[2] - Math.sin(CRIA_RY) * lx * CRIA];

type Tramo = 'tio' | 'resto';
const tramo = (t: number): Tramo => (t < ev.pones - 0.3 ? 'tio' : 'resto');

const Escena: React.FC<{t: number}> = ({t}) => {
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const boca = ventana(t, ev.dientes1 - 0.25, ev.felicidades + 0.1, 0.25) * (0.75 + 0.25 * Math.sin(t * 6));
  const cuerpo = enBrazos(0, 0);
  const cam = poseCamara(
    t,
    [
      [0, [-0.7, 1.6, 5.4], [-1.2, 1.2, 0], 42],
      orbP(ev.cria - 0.5, cuerpo, 3.1, 0.5, 0.1, 34),
      orbP(ev.dientes1 - 0.35, enBrazos(-0.04, -0.02), 3.1, 0.95, 0.04, 30),
      [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
    ],
    0.8,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[-0.6, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida />
      <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
        <TioBuzo t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} gotas={1} />
        <group position={[TQ[0], TQ[1] + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), TQ[2]]} rotation={[0, CRIA_RY, 0]}>
          <group position={[Math.sin(t * 1.3) * 0.04, -0.02, 0]} rotation={[0, Math.sin(t * 1.3 + 1.2) * 0.12, 0]} scale={CRIA}>
            <Megalodon t={t} nada={0.5 + boca * 0.3} boca={boca} />
          </group>
          <Tanque t={t} />
        </group>
      </group>
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  megalodon: (
    <g>
      <path d="M8 56 C24 30 62 26 90 46 C70 50 66 52 90 62 C62 76 26 76 8 56Z" fill="#7b8794" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M40 34 L48 14 L58 32Z" fill="#7b8794" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M62 56 C70 60 78 60 88 56" fill="none" stroke="#16171c" strokeWidth={3} />
      <path d="M66 56 L68 61 L71 56 L74 61 L77 56 L80 60 L83 56" fill="#ffffff" stroke="#16171c" strokeWidth={1.5} />
      <circle cx={72} cy={46} r={3.5} fill="#16171c" />
    </g>
  ),
  diente: (
    <g>
      <path d="M22 70 C30 50 40 30 50 10 C60 30 70 50 78 70 C62 78 38 78 22 70Z" fill="#fbf6e6" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M20 70 C38 80 62 80 80 70 L76 86 C60 92 40 92 24 86Z" fill="#e6d6b4" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  oceano: (
    <g>
      <rect x={8} y={18} width={84} height={66} rx={10} fill="#3f9ad0" stroke="#16171c" strokeWidth={4} />
      <path d="M8 36 C20 28 30 44 42 36 C54 28 64 44 76 36 C84 30 88 34 92 36" fill="none" stroke="#ffffff" strokeWidth={4} />
      <path d="M8 58 C20 50 30 66 42 58 C54 50 64 66 76 58 C84 52 88 56 92 58" fill="none" stroke="#bfe6ff" strokeWidth={4} />
    </g>
  ),
});


/** Flecha corta que apunta al animal y nombre que salta con rebote. */
const NombreFlecha: React.FC<{t: number; t0: number; texto: string; x: number; y: number; desde: [number, number]; punta: [number, number]}> = ({t, t0, texto, x, y, desde, punta}) => {
  const dt = t - t0;
  if (dt < 0) return null;
  const traza = cl(dt / 0.3);
  const k = cl((dt - 0.18) / 0.45);
  const rebote = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 2.2) * Math.exp(-k * 4) * 0.45 - (1 - k) * (1 - k) * 0.9;
  const fuera = 1 - cl((dt - 2.4) / 0.3);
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
        {traza >= 1 && (() => {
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
  [ev.mar - 0.05, 'oceano', 'fondo del mar'],
  [ev.dientes1 - 0.05, 'diente', 'dientes enormes'],
  [ev.megalodon1 - 0.05, 'megalodon', 'megalodón', 'ok', ev.megalodon1 + 0.3],
];
const DER: Ic[] = [
  [ev.cria - 0.05, 'megalodon', 'cría de tiburón'],
  [ev.mano - 0.05, 'mano', 'del tamaño de tu mano'],
  [ev.felicidades + 0.3, '', ''],
];

const ROJAS = new Set(['expedición', 'fondo', 'mar', 'cría', 'tiburón', 'gris', 'dientes', 'tamaño', 'mano', 'felicidades', 'megalodón']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const MegalodonVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  void tramo;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#a9dcf4, #e8f4f8 75%)'}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <NombreFlecha t={t} t0={ev.megalodon1 - 0.05} texto="MEGALODÓN" x={540} y={1150} desde={[700, 1080]} punta={[610, 900]} />
      <Audio src={staticFile('megalodon/voz.wav')} />
      <Audio src={staticFile('megalodon/musica.wav')} />
    </AbsoluteFill>
  );
};
