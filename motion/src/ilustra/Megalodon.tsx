import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/megalodon.json';
import {Camara, G, P, Pose, Titulo, canvasTex, texNube, cil, cl, cuerpoSecciones, esf, lerp, poseCamara, r, rnd, ventana, tiemposPalabras} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, texArena, toro} from './acabado';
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
  banera1: T('bañera', 1),
  das: T('das'),
  pescado1: T('pescado', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  semana: T('semana'),
  entra: T('entra'),
  banera2: T('bañera', 2),
  es1: T('es', 1),
  nace: T('nace'),
  dos: T('dos'),
  grande: T('grande'),
  quince: T('quince'),
  largo: T('largo'),
  autobus: T('autobús'),
  pecera: T('pecera'),
  piscina: T('piscina'),
  oceano: T('océano'),
  casa: T('casa'),
  pero2: T('pero', 2),
  dientes2: T('dientes', 2),
  partes: T('partes'),
  alfombra: T('alfombra'),
  sillon: T('sillón'),
  zapato: T('zapato'),
  es2: T('tiburones') - 0.45,
  tiburones: T('tiburones'),
  cambian: T('cambian'),
  cae: T('cae'),
  viene: T('viene'),
  otro: T('otro'),
  enToda: T('toda', 2) - 0.25,
  miles: T('miles'),
  esqueleto: T('esqueleto'),
  cartilago: T('cartílago'),
  queda: T('queda'),
  sabemos: T('sabemos'),
  existio: T('existió'),
  pero3: T('pero', 3),
  pescado2: T('pescado', 2),
  llena: T('llena'),
  es3: T('cuerpo') - 0.45,
  caliente: T('caliente'),
  alrededor: T('alrededor'),
  rapido: T('rápido'),
  fuerte: T('fuerte'),
  energia: T('energía'),
  ballenas1: T('ballenas', 1),
  mordidas: T('mordidas'),
  historia: T('historia'),
  pero4: T('pero', 5),
  importante: T('importante'),
  es4: T('desapareció') - 0.9,
  desaparecio: T('desapareció'),
  tres: T('3'),
  enfrio: T('enfrió'),
  ballenas2: T('ballenas', 2),
  competidor: T('competidor'),
  blanco: T('blanco'),
  asi: T('así'),
  megalodon4: T('megalodón', 4),
  revisa: T('revisa'),
  solo: T('solo'),
  diente: T('diente'),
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
export const TioBuzo: React.FC<{t: number; anda: number; brazos: number; saluda: number; gotas?: number; susto?: number}> = ({t, anda, brazos, saluda, gotas = 0, susto = 0}) => {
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
          const ox0 = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz0 = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          const ox = lerp(ox0, -2.5 + Math.sin(t * 18 + s) * 0.08, susto);
          const oz = lerp(oz0, -0.45, susto);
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

type Tramo = 'tio' | 'banera' | 'crece' | 'dientes' | 'cambia' | 'miles' | 'fosil' | 'hambre' | 'calor' | 'ballena' | 'importante' | 'extincion' | 'final' | 'resto';
const tramo = (t: number): Tramo =>
  t < ev.pones - 0.3
    ? 'tio'
    : t < ev.es1 - 0.15
      ? 'banera'
      : t < ev.pero2 - 0.15
        ? 'crece'
        : t < ev.es2
          ? 'dientes'
          : t < ev.enToda
            ? 'cambia'
            : t < ev.esqueleto - 0.5
              ? 'miles'
              : t < ev.pero3 - 0.15
                ? 'fosil'
                : t < ev.es3
                  ? 'hambre'
                  : t < ev.ballenas1 - 0.9
                    ? 'calor'
                    : t < ev.pero4 - 0.15
                      ? 'ballena'
                      : t < ev.es4
                        ? 'importante'
                        : t < ev.asi - 0.2
                          ? 'extincion'
                          : 'final';
const enMar = (tr: Tramo) => tr === 'crece' || tr === 'cambia' || tr === 'miles' || tr === 'fosil' || tr === 'calor' || tr === 'ballena' || tr === 'importante' || tr === 'extincion';

// ---------- océano (1 unidad = 4 m) ----------
const OX = 60;
const M = 0.25; // unidades por metro
const Alga: React.FC<{t: number; i: number; h: number}> = ({t, i, h}) => (
  <group>
    {[0, 1, 2].map((k) => {
      const n = 5;
      return (
        <group key={k} position={[(k - 1) * 0.12, 0, (rnd(i + k) - 0.5) * 0.15]}>
          {Array.from({length: n}, (_, j) => {
            const sw = Math.sin(t * 1.2 + i + j * 0.5 + k) * 0.12 * (j / n);
            return <P key={j} geo={capsula(0.035, (h / n) * 0.9, 8)} color={k % 2 ? '#3f9a6a' : '#58b07a'} position={[sw, (j + 0.5) * (h / n), 0]} rotation={[0, 0, -sw]} linea={0} silueta={0.8} />;
          })}
        </group>
      );
    })}
  </group>
);
const Rayos: React.FC<{t: number; c: V3}> = ({t, c}) => (
  <group>
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[c[0] + (i - 4) * 2.6 + Math.sin(t * 0.3 + i) * 0.4, 9, c[2] - 3 - (i % 3) * 3]} rotation={[0, 0, 0.32]}>
        <planeGeometry args={[0.9 + rnd(i) * 0.9, 22]} />
        <meshBasicMaterial color="#e8f8ff" transparent opacity={0.07 + 0.03 * Math.sin(t * 0.8 + i)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    ))}
  </group>
);
const Particulas: React.FC<{t: number; c: V3}> = ({t, c}) => (
  <group>
    {Array.from({length: 60}, (_, i) => {
      const y = ((rnd(i) * 8 + t * 0.15) % 8) + 0.2;
      return (
        <sprite key={i} position={[c[0] + (rnd(i + 1) - 0.5) * 16, y, c[2] + (rnd(i + 2) - 0.5) * 14]} scale={[0.06, 0.06, 1]}>
          <spriteMaterial map={texNube()} color="#ffffff" transparent opacity={0.4} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);
const Cardumen: React.FC<{t: number; c: V3}> = ({t, c}) => (
  <group>
    {Array.from({length: 12}, (_, i) => {
      const a = t * 0.5 + (i / 12) * 1.2;
      const R = 3 + (i % 3) * 0.25;
      return (
        <group key={i} position={[c[0] + Math.cos(a) * R, c[1] + (i % 4) * 0.18 + Math.sin(t + i) * 0.05, c[2] + Math.sin(a) * R]} rotation={[0, -a - Math.PI / 2, 0]} scale={1.6}>
          <Pez />
        </group>
      );
    })}
  </group>
);
const Oceano: React.FC<{t: number}> = ({t}) => (
  <group>
    <mesh position={[OX, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[220, 220]} />
      <meshToonMaterial color="#9cc8c4" map={texArena()} gradientMap={gradienteSuaveM()} />
    </mesh>
    {Array.from({length: 16}, (_, i) => {
      const x = OX + (rnd(i) - 0.5) * 34;
      const z = (rnd(i + 7) - 0.7) * 26;
      return <P key={i} geo={esf(0.5 + rnd(i + 3) * 0.7, 14)} color={i % 2 ? '#6f8f8a' : '#7f9a8c'} position={[x, 0, z]} scale={[1.4, 0.6, 1]} />;
    })}
    {Array.from({length: 22}, (_, i) => (
      <group key={i} position={[OX + (rnd(i + 11) - 0.5) * 30, 0, (rnd(i + 13) - 0.75) * 22]}>
        <Alga t={t} i={i} h={0.8 + rnd(i + 2) * 1.4} />
      </group>
    ))}
    <Rayos t={t} c={[OX, 0, 0]} />
    <Particulas t={t} c={[OX, 0, 0]} />
  </group>
);
const Autobus: React.FC = () => (
  <group>
    <P geo={cajaR(3, 0.62, 0.66, 0.08)} color="#f4b63a" position={[0, 0.45, 0]} />
    <P geo={cajaR(2.62, 0.22, 0.68, 0.04)} color="#2c4a6a" position={[-0.1, 0.6, 0]} />
    <P geo={cajaR(0.05, 0.3, 0.56, 0.02)} color="#2c4a6a" position={[1.5, 0.58, 0]} />
    <P geo={cajaR(2.9, 0.05, 0.67, 0.02)} color="#2a2b30" position={[0, 0.3, 0]} />
    {[-1, 1].map((sx) =>
      [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cil(0.14, 0.14, 0.09, 18)} color="#222328" position={[sx * 1.0, 0.14, sz * 0.33]} rotation={[Math.PI / 2, 0, 0]} />),
    )}
    {[-1, 1].map((sz) => (
      <P key={sz} geo={esf(0.05, 10)} color="#fff1b0" position={[1.5, 0.3, sz * 0.24]} />
    ))}
    {/* algas encima: está hundido */}
    <group position={[0.4, 0.76, 0.1]} scale={0.4}>
      <Alga t={0} i={3} h={1} />
    </group>
  </group>
);
let _grad: THREE.Texture | null = null;
const gradienteSuaveM = () => {
  if (_grad) return _grad;
  const d = new Uint8Array([90, 160, 220, 255]);
  const tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  tx.minFilter = tx.magFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  _grad = tx;
  return tx;
};
const BUS: V3 = [OX + 0.2, -0.04, -0.9];

// ---------- dientes por toda la casa ----------
const Zapatilla: React.FC = () => (
  <group>
    <P geo={cajaR(0.3, 0.04, 0.11, 0.018)} color="#f6f4ee" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.27, 0.085, 0.1, 0.04)} color="#e0453a" position={[-0.005, 0.075, 0]} />
    <P geo={esf(0.05, 14)} color="#e0453a" position={[0.1, 0.06, 0]} scale={[1.2, 0.8, 1]} />
    <P geo={cajaR(0.1, 0.03, 0.08, 0.012)} color="#2a2220" position={[-0.07, 0.115, 0]} linea={0} />
    {[0, 1, 2].map((i) => (
      <P key={i} geo={cajaR(0.012, 0.006, 0.07, 0.003)} color="#ffffff" position={[0.0 + i * 0.03, 0.118 - i * 0.008, 0]} linea={0} silueta={0.5} />
    ))}
  </group>
);
type DienteCasa = {p: V3; rot: V3; t0: number; s?: number};
const DIENTES_CASA = (): DienteCasa[] => [
  {p: [-0.3, 0.012, 0.3], rot: [-Math.PI / 2, 0, 0.6], t0: ev.dientes2 - 0.1, s: 1.5},
  {p: [1.15, 0.012, 0.45], rot: [-Math.PI / 2, 0, -1.2], t0: ev.dientes2 + 0.15, s: 1.5},
  {p: [0.25, 0.012, -1.45], rot: [-Math.PI / 2, 0, 2.2], t0: ev.partes - 0.2, s: 1.5},
  {p: [0.55, 0.028, -0.25], rot: [-Math.PI / 2, 0, 0.3], t0: ev.alfombra - 0.35},
  {p: [1.25, 0.028, -0.75], rot: [-Math.PI / 2, 0, -0.9], t0: ev.alfombra - 0.2},
  {p: [1.55, 0.028, -0.2], rot: [-Math.PI / 2, 0, 2.0], t0: ev.alfombra - 0.05},
  {p: [0.85, 0.028, -0.95], rot: [-Math.PI / 2, 0, 1.2], t0: ev.alfombra + 0.1},
  {p: [-1.85, 0.56, -1.34], rot: [0.15, 0.3, 0.2], t0: ev.sillon - 0.35, s: 1.1},
  {p: [-1.3, 0.578, -1.38], rot: [-Math.PI / 2, 0, -0.5], t0: ev.sillon - 0.15},
  {p: [0.22, 0.09, 0.53], rot: [0.1, 0.5, -0.15], t0: ev.zapato - 0.45, s: 0.9},
];
const ZAP: V3 = [0.25, 0, 0.55];
const EscenaDientes: React.FC<{t: number}> = ({t}) => {
  const cam = poseCamara(
    t,
    [
      orbP(ev.pero2 - 0.15, [0.1, 0.95, -0.4], 6.2, 0.12, 0.36, 40),
      orbP(ev.alfombra - 0.45, [1.05, 0.03, -0.55], 2.5, 0.12, 0.85, 36),
      orbP(ev.sillon - 0.4, [-1.58, 0.58, -1.38], 1.8, 0.22, 0.32, 36),
      orbP(ev.zapato - 0.45, [0.25, 0.09, 0.55], 1.05, 0.55, 0.32, 34),
    ],
    0.6,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[-0.6, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida />
      <group position={[-0.75, 0, -0.85]} rotation={[0, 0.35, 0]}>
        <TioBuzo t={t} anda={0} brazos={0.2} saluda={0} susto={ventana(t, ev.partes - 0.3, ev.alfombra - 0.4, 0.25) * 0.6} />
      </group>
      <group position={ZAP} rotation={[0, 0.5, 0]}>
        <Zapatilla />
      </group>
      {DIENTES_CASA().map((d, i) => {
        const k = r(t, d.t0, 0.3);
        if (k <= 0) return null;
        const pop = k + Math.sin(k * Math.PI) * 0.35;
        return (
          <group key={i} position={d.p} rotation={d.rot} scale={0.15 * (d.s ?? 1) * pop}>
            <Diente />
          </group>
        );
      })}
    </ConAcabado>
  );
};

// ---------- ballena ----------
const SEC_B: [number, number, number, number, number?][] = [
  [-0.5, 0.012, 0.016, 0.016],
  [-0.36, 0.05, 0.06, 0.05],
  [-0.08, 0.11, 0.115, 0.12],
  [0.22, 0.12, 0.11, 0.13],
  [0.42, 0.09, 0.075, 0.1],
  [0.5, 0.03, 0.03, 0.04],
];
const geoBallena = G('ballenaCuerpo', () => {
  const segX = 80;
  const segA = 40;
  const g = cuerpoSecciones(SEC_B, {segX, segA});
  const p = g.getAttribute('position');
  const cL = new THREE.Color('#4d6280');
  const cP = new THREE.Color('#d6dee8');
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i <= segX; i++) {
    let minY = 0;
    for (let j = 0; j <= segA; j++) minY = Math.min(minY, p.getY(i * (segA + 1) + j));
    for (let j = 0; j <= segA; j++) {
      const k = i * (segA + 1) + j;
      const w = THREE.MathUtils.smoothstep(minY < 0 ? p.getY(k) / minY : 0, 0.35, 0.55);
      const c = cL.clone().lerp(cP, w);
      col.set([c.r, c.g, c.b], k * 3);
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
});
const geoAletaB = aleta('ballenaAleta', (s) => {
  s.moveTo(0.03, 0);
  s.quadraticCurveTo(0.02, 0.12, -0.06, 0.26);
  s.quadraticCurveTo(-0.04, 0.1, -0.04, 0);
  s.closePath();
}, 0.012);
const geoFluke = aleta('ballenaFluke', (s) => {
  s.moveTo(0.02, 0);
  s.quadraticCurveTo(-0.02, 0.1, -0.1, 0.17);
  s.quadraticCurveTo(-0.07, 0.06, -0.09, 0);
  s.quadraticCurveTo(-0.07, -0.06, -0.1, -0.17);
  s.quadraticCurveTo(-0.02, -0.1, 0.02, 0);
  s.closePath();
}, 0.014);
export const Ballena: React.FC<{t: number}> = ({t}) => {
  const ola = Math.sin(t * 2.2) * 0.25;
  return (
    <group>
      <P geo={geoBallena} color="#ffffff" vc umbral={50} />
      {[-1, 1].map((s) => (
        <group key={s} position={[0.2, -0.07, s * 0.1]} rotation={[s * (Math.PI / 2 + 0.5), 0, -0.3 + Math.sin(t * 2 + s) * 0.1]}>
          <P geo={geoAletaB} color="#4d6280" />
        </group>
      ))}
      <P geo={geoAletita} color="#4d6280" position={[-0.22, 0.07, 0]} scale={0.8} />
      <group position={[-0.48, 0, 0]} rotation={[0, 0, ola]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <P geo={geoFluke} color="#4d6280" />
        </group>
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={esf(0.011, 10)} color="#16171c" position={[0.36, -0.01, s * 0.085]} linea={0} />
          <P geo={capsula(0.004, 0.2, 6)} color="#2f3e52" position={[0.36, -0.045, s * 0.08]} rotation={[0, s * 0.2, Math.PI / 2 + 0.25]} linea={0} silueta={0} />
        </group>
      ))}
    </group>
  );
};

// ---------- cuerpo caliente, velocidad y caza ----------
const Burbujas: React.FC<{t: number; desde: (tt: number) => V3; n?: number; vida?: number; o?: number}> = ({t, desde, n = 16, vida = 1.4, o = 1}) => (
  <group>
    {Array.from({length: n}, (_, i) => {
      const ph = ((t / vida + i / n) % 1);
      const nac = t - ph * vida;
      const p = desde(nac);
      return <P key={i} geo={esf(0.03 + rnd(i) * 0.03, 10)} color="#d8f4ff" position={[p[0] + (rnd(i + 2) - 0.5) * 0.3, p[1] + ph * 0.9, p[2] + (rnd(i + 4) - 0.5) * 0.3]} scale={(1 - ph) * o} linea={0} silueta={0.6} sombra={false} />;
    })}
  </group>
);
const shCaza = (t: number): V3 => [OX - 7 + 0.55 * (t - ev.es3) + 7 * r(t, ev.rapido - 0.3, 2.4), 1.8, 0.2];
const B0 = () => ev.ballenas1 - 0.9;
const ballenaPos = (t: number): V3 => [OX + 3 + 0.9 * (t - B0()) + 6 * r(t, ev.historia - 0.4, 1.5), 2.6, -1.6];
const tibCaza = (t: number): V3 => {
  const w = ballenaPos(t);
  const cerca = r(t, ev.mordidas - 1.0, 0.9) * (1 - r(t, ev.historia - 0.4, 0.8));
  return [w[0] - lerp(3.9, 2.5, cerca), w[1] - 0.5, w[2] + 0.9];
};
const EscenaCaza: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam;
  let cosas: React.ReactNode;
  if (tr === 'calor') {
    const sh = shCaza(t);
    const calor = r(t, ev.caliente - 0.3, 0.5) * (0.8 + 0.2 * Math.sin(t * (t > ev.energia - 0.3 ? 14 : 4)));
    const veloz = r(t, ev.rapido - 0.3, 0.5);
    const S = 3;
    cosas = (
      <>
        <group position={sh} rotation={[0, 0, 0]} scale={S}>
          <Megalodon t={t} nada={lerp(0.8, 1.8, veloz)} />
        </group>
        {calor > 0.02 && (
          <group position={sh} scale={S * 1.06}>
            <Megalodon t={t} nada={lerp(0.8, 1.8, veloz)} o={calor * 0.4} pal={{lomo: '#ff7a2a', panza: '#ffb36a'}} />
          </group>
        )}
        {calor > 0.02 &&
          [-0.25, 0, 0.25].map((x, i) => <Sprite key={i} tex={texOndas()} pos={[sh[0] + x * S, sh[1] + 0.75 + ((t * 0.5 + i * 0.3) % 0.3), sh[2]]} escala={[0.35, 0.7]} o={calor} />)}
        {veloz > 0 && <Burbujas t={t} desde={(tt) => {
          const p = shCaza(tt);
          return [p[0] - 0.4 * S, p[1], p[2]];
        }} n={22} vida={1.0} o={veloz} />}
      </>
    );
    const k = r(t, ev.rapido - 0.3, 1.0);
    cam = orb([sh[0] + 0.1, sh[1] - 0.1, sh[2]], lerp(8.6, 10, k), lerp(0.4, 0.6, k), 0.08, 40);
  } else {
    const w = ballenaPos(t);
    const sh = tibCaza(t);
    const muerde = ventana(t, ev.mordidas - 0.5, ev.historia + 0.2, 0.15);
    const golpe = ventana(t, ev.mordidas + 0.05, ev.mordidas + 0.9, 0.1);
    cosas = (
      <>
        <group position={w} scale={3.4}>
          <Ballena t={t} />
        </group>
        <group position={sh} rotation={[0, 0.25, 0]} scale={3}>
          <Megalodon t={t} nada={1.2} boca={muerde * (golpe > 0 ? Math.abs(Math.sin(t * 12)) : 1)} />
        </group>
        {golpe > 0 &&
          [0, 1, 2].map((i) => (
            <Sprite key={i} tex={texEstrella()} pos={[w[0] - 1.5 + i * 0.25, w[1] - 0.1 + i * 0.2, w[2] + 0.8]} escala={[0.45, 0.45]} o={golpe} rot={t * 5 + i} />
          ))}
        <Burbujas t={t} desde={(tt) => {
          const p = ballenaPos(tt);
          return [p[0] - 1.6, p[1], p[2]];
        }} n={10} vida={1.4} />
      </>
    );
    const mid: V3 = [(w[0] + sh[0]) / 2, (w[1] + sh[1]) / 2, (w[2] + sh[2]) / 2];
    const k = r(t, ev.mordidas - 0.9, 0.8);
    cam = orb([mid[0] + 0.3, mid[1], mid[2]], lerp(19, 15.5, k), lerp(0.5, 0.6, k), 0.1, 40);
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={['#2f86b8', 14, 60]} />
      <LucesSuaves area={12} centro={[OX + 4, 0.5, -0.5]} dir={[0.3, 1, 0.4]} sol={1.2} cielo={2.0} tono="#d8f0ff" />
      <group position={[0, 0, 0]}>
        <Oceano t={t} />
        <group position={[12, 0, 0]}>
          <Oceano t={t + 3} />
        </group>
      </group>
      <Cardumen t={t} c={[OX + 6, 1.0, -5]} />
      {cosas}
    </ConAcabado>
  );
};

// ---------- dientes que se renuevan ----------
const SHC: V3 = [OX, 1.6, 0];
const SC = 2;
const FRENTE: V3 = [SHC[0] + SC * 0.44, SHC[1] - SC * 0.02, SHC[2]];
/** Recorrido del tiburón grande que pasa soltando dientes. */
const RUTA_T0 = () => ev.enToda - 0.3;
const rutaMiles = (t: number): V3 => [OX - 4 + (t - RUTA_T0()) * 1.6, 2.4, -0.3];
const N_LLUVIA = 34;
const lluvia = (i: number) => {
  const t0 = RUTA_T0() + 0.25 + i * 0.055;
  const desde = rutaMiles(t0);
  const ini: V3 = [desde[0] + 3 * 0.44, desde[1] - 0.1, desde[2] + (rnd(i) - 0.5) * 0.2];
  const fin: V3 = [ini[0] + (rnd(i + 3) - 0.5) * 0.6, 0.03, ini[2] + (rnd(i + 5) - 0.5) * 2.2];
  return {t0, ini, fin, giro: rnd(i + 7) * 6};
};
const FOS: V3 = [OX + 0.4, 0.04, 1.3];
const EscenaDientesMar: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const fosil = t > ev.cartilago - 0.2;
  const sueloT = (i: number) => {
    const d = lluvia(i);
    const k = cl((t - d.t0) / 1.3);
    if (k <= 0) return null;
    const p: V3 = [lerp(d.ini[0], d.fin[0], k), lerp(d.ini[1], d.fin[1], k * k), lerp(d.ini[2], d.fin[2], k)];
    const rot: V3 = k < 1 ? [d.giro + t * 3, d.giro, t * 2] : [-Math.PI / 2, 0, d.giro];
    return (
      <group key={i} position={p} rotation={rot} scale={0.13}>
        <Diente fosil={fosil && k >= 1} />
      </group>
    );
  };
  let cam;
  let tib: React.ReactNode = null;
  let extra: React.ReactNode = null;
  if (tr === 'cambia') {
    const cae = r(t, ev.cae - 0.1, 1.3);
    const hueco = t > ev.cae - 0.1;
    const avanza = r(t, ev.viene - 0.25, 0.8);
    tib = (
      <group position={SHC} scale={SC}>
        <Megalodon t={t} nada={0.25} boca={r(t, ev.tiburones - 0.3, 0.4)} hueco={hueco} avanza={avanza} />
      </group>
    );
    if (hueco) {
      const p: V3 = [FRENTE[0] + cae * 0.15, lerp(FRENTE[1], 0.05, cae * cae), FRENTE[2] + cae * 0.25];
      extra = (
        <group position={p} rotation={cae < 1 ? [cae * 4, Math.PI / 2, Math.PI + cae * 3] : [-Math.PI / 2, 0, 0.4]} scale={SC * 0.046}>
          <Diente />
        </group>
      );
    }
    cam = poseCamara(
      t,
      [
        orbP(ev.es2, [OX + 0.6, 1.5, 0], 2.6, 1.2, 0.04, 36),
        orbP(ev.cambian + 0.2, [OX + 0.7, 1.5, 0], 2.4, 1.3, 0.02, 34),
        orbP(ev.cae - 0.2, [OX + 0.9, 1.05, 0.1], 3.4, 1.15, 0.1, 38),
        orbP(ev.viene - 0.35, [OX + 0.75, 1.5, 0], 2.3, 1.32, 0.0, 34),
      ],
      0.7,
    );
  } else {
    const sh = rutaMiles(t);
    const o = tr === 'fosil' ? 1 - r(t, ev.cartilago - 0.2, 1.4) : 1;
    tib = (
      <group position={sh} scale={3}>
        <Megalodon t={t} nada={0.8} boca={0.6} o={o} />
      </group>
    );
    const brillo = r(t, ev.sabemos - 0.2, 0.4);
    extra = (
      <>
        {Array.from({length: N_LLUVIA}, (_, i) => sueloT(i))}
        <group position={FOS} rotation={[-1.2, 0.2, 0.3]} scale={0.16}>
          <Diente fosil={fosil} />
        </group>
        {brillo > 0 && <Halo pos={[FOS[0], FOS[1] + 0.1, FOS[2]]} o={brillo * (0.3 + 0.1 * Math.sin(t * 6))} escala={0.2} color="#ffe08a" />}
      </>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.enToda - 0.1, [OX - 0.5, 1.4, 0], 7.5, 0.35, 0.05, 40),
        orbP(ev.miles - 0.3, [OX + 0.5, 0.6, 0.2], 5.5, 0.35, 0.3, 40),
        orbP(ev.esqueleto - 0.4, [OX + 1.0, 1.4, 0], 7.5, 0.35, 0.12, 40),
        orbP(ev.sabemos - 0.7, [FOS[0], FOS[1] + 0.06, FOS[2]], 1.5, 0.45, 0.5, 32),
      ],
      0.9,
    );
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={['#2f86b8', 14, 60]} />
      <LucesSuaves area={10} centro={[OX, 0.5, -0.5]} dir={[0.3, 1, 0.4]} sol={1.2} cielo={2.0} tono="#d8f0ff" />
      <Oceano t={t} />
      <Cardumen t={t} c={[OX + 3, 1.4, -4]} />
      {tib}
      {extra}
    </ConAcabado>
  );
};

const EscenaMar: React.FC<{t: number}> = ({t}) => {
  // tamaño: 2 m al nacer, 16 m de grande
  const g = r(t, ev.grande - 0.25, 1.5);
  const largo = lerp(2, 16, g) * M;
  const avance = (t - ev.es1) * lerp(0.12, 0.16, g);
  const sh: V3 = [lerp(OX - 1.6, OX - 1.2, g) + avance, lerp(1.0, 1.45, g), lerp(0.4, -0.75, g)];
  const lejos = r(t, ev.oceano - 0.7, 2.2);
  const cam = poseCamara(
    t,
    [
      orbP(ev.es1 - 0.15, [OX - 1.6, 1.0, 0.4], 2.2, 0.45, 0.06, 36),
      orbP(ev.grande - 0.2, [OX - 0.3, 1.2, -0.5], 12, 0.4, 0.08, 40),
      orbP(ev.largo - 0.4, [OX + 0.35, 1.0, -0.8], 11.5, 0.28, 0.12, 40),
      orbP(ev.pecera - 0.4, [OX + 0.6, 1.3, -0.8], 12, 0.4, 0.1, 40),
      orbP(ev.oceano - 0.7, [OX + 2, 2.2, -2], 22, 0.45, 0.22, 44),
    ],
    1.0,
  );
  const c = tele(cam, 1.3);
  return (
    <ConAcabado>
      <Camara {...c} />
      <fog attach="fog" args={['#2f86b8', 14, lerp(55, 75, lejos)]} />
      <LucesSuaves area={10} centro={[OX, 0.5, -0.5]} dir={[0.3, 1, 0.4]} sol={1.2} cielo={2.0} tono="#d8f0ff" />
      <Oceano t={t} />
      <group position={BUS} rotation={[0.04, -0.12, 0.05]}>
        <Autobus />
      </group>
      <Cardumen t={t} c={[OX + 3, 1.4, -4]} />
      <group position={sh} rotation={[0, 0.15, 0]} scale={largo}>
        <Megalodon t={t} nada={1} />
      </group>
    </ConAcabado>
  );
};

// ---------- baño ----------
const BX = 20;
const TUB: V3 = [BX, 0, -0.15];
const TUB_L = 1.7;
const TUB_D = 0.82;
const TUB_H = 0.56;
const AGUA_Y = 0.44;
const PARED = 0.08;
let _azulejo: THREE.CanvasTexture | null = null;
const texAzulejo = () =>
  (_azulejo ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#f4f7f6';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? '#bfe3e4' : '#cfeaea';
          g.fillRect(i * 128 + 5, j * 128 + 5, 118, 118);
          g.fillStyle = 'rgba(255,255,255,0.45)';
          g.fillRect(i * 128 + 14, j * 128 + 12, 40, 10);
        }
    },
    [6, 3],
  ));
let _baldosa: THREE.CanvasTexture | null = null;
const texBaldosa = () =>
  (_baldosa ??= canvasTex(
    512,
    512,
    (g) => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? '#e9e4da' : '#8fb7c4';
          g.fillRect(i * 128, j * 128, 128, 128);
        }
      g.strokeStyle = 'rgba(60,70,80,0.25)';
      g.lineWidth = 4;
      for (let k = 0; k <= 4; k++) {
        g.beginPath();
        g.moveTo(k * 128, 0);
        g.lineTo(k * 128, 512);
        g.moveTo(0, k * 128);
        g.lineTo(512, k * 128);
        g.stroke();
      }
    },
    [5, 4],
  ));
const Patito: React.FC = () => (
  <group>
    <P geo={esf(0.07, 18)} color="#ffd23a" scale={[1.25, 0.8, 1]} />
    <P geo={esf(0.045, 16)} color="#ffd23a" position={[0.06, 0.07, 0]} />
    <P geo={esf(0.022, 10)} color="#f08a2a" position={[0.105, 0.065, 0]} scale={[1.3, 0.5, 1]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.008, 6)} color="#16171c" position={[0.085, 0.085, s * 0.025]} linea={0} silueta={0} />
    ))}
  </group>
);
/** Bañera hueca (se ve adentro), con agua semitransparente. */
/** Momento en que la bañera revienta (párrafo 3) y queda rota. */
const rotura = (t: number) => r(t, ev.semana + 0.55, 0.35);
const grieta = (t: number) => r(t, ev.semana + 0.15, 0.35);
const Banera: React.FC<{t: number; agua?: number}> = ({t, agua = 1}) => {
  const iL = TUB_L - PARED * 2;
  const iD = TUB_D - PARED * 2;
  const u = rotura(t);
  const gr = grieta(t) * (1 - u);
  const hy = 0.08 + TUB_H / 2;
  return (
    <group position={TUB}>
      <P geo={cajaR(TUB_L, PARED, TUB_D, 0.03)} color="#fbfaf6" position={[0, 0.12, 0]} />
      {/* paredes de las puntas: se abren hacia afuera */}
      {[-1, 1].map((s) => (
        <group key={`l${s}`} position={[(s * (TUB_L - PARED)) / 2 + s * u * 0.35, 0.08, 0]} rotation={[0, 0, -s * u * 1.35]}>
          <P geo={cajaR(PARED, TUB_H, TUB_D, 0.035)} color="#fbfaf6" position={[0, TUB_H / 2, 0]} />
        </group>
      ))}
      {/* pared de adelante: se parte en dos y cae; la de atrás se inclina */}
      {[-1, 1].map((k) => (
        <group key={`fa${k}`} position={[k * (TUB_L / 4) + k * u * 0.25, 0.08, (TUB_D - PARED) / 2 + u * 0.12]} rotation={[u * 1.45, k * u * 0.25, 0]}>
          <P geo={cajaR(TUB_L / 2 + 0.004, TUB_H, PARED, 0.035)} color="#fbfaf6" position={[0, TUB_H / 2, 0]} />
        </group>
      ))}
      <group position={[0, 0.08, -(TUB_D - PARED) / 2 - u * 0.06]} rotation={[-u * 0.35, 0, 0]}>
        <P geo={cajaR(TUB_L, TUB_H, PARED, 0.035)} color="#fbfaf6" position={[0, TUB_H / 2, 0]} />
      </group>
      {/* grietas antes de reventar */}
      {gr > 0.02 &&
        [
          [-0.05, 0.62, 0.35],
          [0.06, 0.5, -0.5],
          [-0.02, 0.38, 0.45],
          [0.1, 0.27, -0.3],
        ].map(([x, y, a], i) => (
          <P key={`g${i}`} geo={capsula(0.006, 0.12 * gr, 4)} color="#2a2220" position={[x, y, TUB_D / 2 + 0.002]} rotation={[0, 0, a]} linea={0} silueta={0} sombra={false} />
        ))}
      {/* pedazos que salen volando */}
      {u > 0 && u < 1 &&
        Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <P key={`p${i}`} geo={cajaR(0.08, 0.05, 0.06, 0.015)} color="#fbfaf6" position={[Math.cos(a) * (0.4 + u * 0.9), hy + Math.sin(u * Math.PI) * 0.5, Math.sin(a) * 0.3 + u * 0.5]} rotation={[u * 6 + i, u * 4, i]} />
          );
        })}
      {/* patas doradas */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={esf(0.06, 12)} color="#e2b54a" position={[sx * (TUB_L / 2 - 0.15), 0.05, sz * (TUB_D / 2 - 0.12)]} scale={[1, 0.9, 1]} />),
      )}
      {/* agua */}
      {agua > 0 && u < 0.4 && (
        <>
          <P geo={cajaR(iL, AGUA_Y - 0.15, iD, 0.01)} color="#7fd0f2" position={[0, 0.15 + (AGUA_Y - 0.15) / 2, 0]} opacity={0.42} linea={0} silueta={0} sombra={false} />
          <mesh position={[0, AGUA_Y + Math.sin(t * 3) * 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[iL, iD]} />
            <meshBasicMaterial color="#c8f0ff" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </>
      )}
      {/* grifo */}
      <group position={[-TUB_L / 2 + 0.12, 0.08 + TUB_H, -TUB_D / 2 + 0.08]}>
        <P geo={cil(0.025, 0.025, 0.22, 12)} color="#c8ccd4" position={[0, 0.11, 0]} />
        <P geo={capsula(0.022, 0.16, 10)} color="#c8ccd4" position={[0.08, 0.22, 0]} rotation={[0, 0, Math.PI / 2]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.035, 12)} color="#e8ecf2" position={[0, 0.16, s * 0.07]} />
        ))}
      </group>
    </group>
  );
};
const Bano: React.FC<{t: number}> = ({t}) => (
  <group>
    <Plano w={10} h={8} tex={texBaldosa()} position={[BX, 0, 1]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={10} h={4} tex={texAzulejo()} position={[BX, 2, -1.55]} />
    <Plano w={8} h={4} tex={texAzulejo()} position={[BX - 2.2, 2, 2]} rotation={[0, Math.PI / 2, 0]} />
    <Banera t={t} />
    {/* toallero con toalla */}
    <group position={[BX + 1.55, 1.25, -1.51]}>
      <P geo={cil(0.015, 0.015, 0.6, 8)} color="#c8ccd4" rotation={[0, 0, Math.PI / 2]} />
      <P geo={cajaR(0.42, 0.62, 0.05, 0.03)} color="#f07a6a" position={[0, -0.3, 0.03]} />
      <P geo={cajaR(0.42, 0.06, 0.055, 0.02)} color="#ffffff" position={[0, -0.5, 0.03]} />
    </group>
    {/* repisa con frascos */}
    <group position={[BX - 0.75, 1.15, -1.49]}>
      <P geo={cajaR(0.6, 0.04, 0.14, 0.015)} color="#f6f2ea" />
      {[
        ['#7fc8f0', -0.2, 0.18],
        ['#f2b632', -0.04, 0.14],
        ['#9ad07a', 0.12, 0.2],
      ].map(([c, x, h], i) => (
        <P key={i} geo={cajaR(0.08, h as number, 0.07, 0.025)} color={c as string} position={[x as number, 0.02 + (h as number) / 2, 0]} />
      ))}
    </group>
    {/* alfombrita */}
    <P geo={cajaR(0.9, 0.02, 0.5, 0.01)} color="#f2c0c8" position={[BX + 0.1, 0.01, 0.62]} linea={0} />
    {/* patito */}
    <group position={[TUB[0] - 0.45 + Math.sin(t * 0.8) * 0.06, AGUA_Y + 0.02 + Math.sin(t * 3) * 0.006, TUB[2] + 0.18]} rotation={[0, 0.6 + Math.sin(t) * 0.2, Math.sin(t * 2) * 0.08]}>
      <Patito />
    </group>
  </group>
);
/** Pescado chico (mira a +X). */
const Pez: React.FC = () => (
  <group>
    <P geo={esf(0.05, 16)} color="#f28a3a" scale={[1.6, 0.8, 0.5]} />
    <P geo={G('colaPez', () => new THREE.ConeGeometry(0.04, 0.06, 3))} color="#f28a3a" position={[-0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]} />
    <P geo={esf(0.009, 8)} color="#16171c" position={[0.055, 0.012, 0.018]} linea={0} silueta={0} />
  </group>
);
const TIO_B: V3 = [BX + 0.25, 0, -1.0];
const TIO_B_RY = 0;
const MANO_B: V3 = [TIO_B[0] + 0.68 * Math.sin(TIO_B_RY), 1.38, TIO_B[2] + 0.68 * Math.cos(TIO_B_RY)];
const SH_B: V3 = [TUB[0] + 0.05, AGUA_Y - 0.035, TUB[2] + 0.02];

/** Bezier simple para arcos de lanzamiento. */
const arcoP = (a: V3, b: V3, u: number, alto: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * alto, lerp(a[2], b[2], u)];

const EscenaBano: React.FC<{t: number}> = ({t}) => {
  // la cría cae a la bañera
  const cae = r(t, ev.pones - 0.05, 0.55);
  const nadaX = Math.sin(t * 1.1) * 0.22 * cae;
  const crece = r(t, ev.semana - 0.05, 0.9);
  const esc = lerp(CRIA, 2.55, crece);
  const tiembla = crece > 0 && crece < 1 ? Math.sin(t * 60) * 0.012 : 0;
  const pos: V3 =
    cae < 1
      ? arcoP(MANO_B, SH_B, cae, 0.35)
      : [SH_B[0] + nadaX * (1 - crece) + tiembla, lerp(SH_B[1] + Math.sin(t * 2) * 0.01, 0.17 + 0.095 * esc, crece), SH_B[2]];
  const rebalsa = r(t, ev.semana + 0.15, 0.5);
  const salpica = ventana(t, ev.pones + 0.45, ev.pones + 1.2, 0.15);
  // pescado
  const tiro = (t - (ev.pescado1 - 0.15)) / 0.55;
  const bocaW: V3 = [pos[0] - 0.4 * CRIA, pos[1] + 0.02, pos[2]];
  const bocaG = crece > 0.5 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 5)) : 0;
  const pez = tiro > 0 && tiro < 1 ? arcoP(MANO_B, bocaW, tiro, 0.45) : null;
  const boca = ventana(t, ev.pescado1 + 0.05, ev.pescado1 + 0.75, 0.12) * (tiro > 1 ? Math.abs(Math.sin((t - ev.pescado1) * 14)) : 1);
  const cam = poseCamara(
    t,
    [
      orbP(ev.pones - 0.3, [BX, 0.95, -0.45], 5.0, 0.3, 0.5, 40),
      orbP(ev.das - 0.3, [BX - 0.05, 0.9, -0.4], 4.7, 0.32, 0.55, 40),
      orbP(ev.listo - 0.4, [BX, 0.95, -0.45], 5.0, 0.28, 0.5, 40),
      orbP(ev.pero1 - 0.15, [BX, 0.95, -0.3], 6.2, 0.3, 0.42, 40),
      orbP(ev.semana + 0.2, [BX, 0.95, -0.25], 7.8, 0.25, 0.36, 40),
      orbP(ev.pero3 - 0.15, [BX - 0.2, 0.95, -0.25], 7.4, 0.3, 0.36, 40),
      orbP(ev.llena - 0.6, [BX - 1.0, 0.6, -0.15], 3.6, -0.55, 0.22, 38),
    ],
    0.9,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[BX, 0.6, -0.4]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Bano t={t} />
      <group position={TIO_B} rotation={[0, TIO_B_RY, 0]}>
        <group position={[0, 0, -0.25 * r(t, ev.semana + 0.1, 0.4)]} rotation={[-0.12 * r(t, ev.semana + 0.1, 0.4), 0, 0]}>
          <TioBuzo t={t} anda={0} brazos={tramo(t) === 'hambre' ? 0.7 + 0.5 * Math.abs(Math.sin((t - ev.pero3) * 8.7)) : lerp(1, 0.4, r(t, ev.pones + 0.3, 0.4)) + ventana(t, ev.pescado1 - 0.6, ev.pescado1 + 0.2, 0.2) * 0.8} saluda={0} gotas={1} susto={r(t, ev.semana + 0.1, 0.35) * (1 - r(t, ev.pero3 - 0.2, 0.2))} />
        </group>
      </group>
      <group position={pos} rotation={[0, Math.PI - 0.15 * (1 - crece) + (cae < 1 ? 0 : Math.cos(t * 1.1) * 0.2 * (1 - crece)), cae < 1 ? (cae - 1) * 0.6 : 0]} scale={esc}>
        <group>
          <Megalodon t={t} nada={lerp(0.6, 0.25, crece)} boca={tramo(t) === 'hambre' ? 0.55 + 0.45 * Math.abs(Math.sin(t * 8)) : Math.max(boca, bocaG)} />
        </group>
      </group>
      {pez && (
        <group position={pez} rotation={[0, 0, (tiro - 0.5) * -2]} scale={1.6}>
          <Pez />
        </group>
      )}
      {tramo(t) === 'hambre' &&
        Array.from({length: 8}, (_, k) => {
          const u = (t - (ev.pero3 + k * 0.36)) / 0.5;
          if (u <= 0 || u >= 1) return null;
          const bocaGr: V3 = [pos[0] - 0.44 * esc, pos[1] + 0.02 * esc, pos[2]];
          return (
            <group key={`h${k}`} position={arcoP(MANO_B, bocaGr, u, 0.5)} rotation={[0, 0, (u - 0.5) * -2.4]} scale={1.8}>
              <Pez />
            </group>
          );
        })}
      {tramo(t) === 'hambre' && (
        <group position={[BX + 1.05, 0, -1.15]}>
          <P geo={cil(0.2, 0.17, 0.3, 24)} color="#5fa8d8" position={[0, 0.15, 0]} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[(i - 1.5) * 0.08, 0.32, (i % 2) * 0.06 - 0.03]} rotation={[0, i, 0.5]} scale={1.5}>
              <Pez />
            </group>
          ))}
        </group>
      )}
      {rebalsa > 0 && (
        <>
          {Array.from({length: 18}, (_, i) => {
            const ph = (t * 1.3 + rnd(i)) % 1;
            const lado = i % 2 ? 1 : -1;
            const x0 = TUB[0] + (rnd(i + 3) - 0.5) * TUB_L * 0.9;
            return (
              <P key={`r${i}`} geo={esf(0.03, 8)} color="#9fdcf6" position={[x0, TUB_H + 0.12 - ph * (TUB_H + 0.1) + Math.sin(ph * Math.PI) * 0.12, TUB[2] + lado * (TUB_D / 2 + 0.05 + ph * 0.25)]} scale={rebalsa} linea={0} silueta={0.6} sombra={false} />
            );
          })}
          {[
            [0.4, 0.75, 0.55],
            [-0.5, 0.7, 0.45],
            [1.1, 0.25, 0.4],
          ].map(([x, z, rr], i) => (
            <mesh key={`c${i}`} position={[TUB[0] + x, 0.012, TUB[2] + z]} rotation={[-Math.PI / 2, 0, 0]} scale={rebalsa * (0.6 + 0.4 * r(t, ev.semana + 0.3 + i * 0.2, 1)) * (1 + rotura(t) * 0.9)}>
              <circleGeometry args={[rr, 28]} />
              <meshBasicMaterial color="#8fd6f4" transparent opacity={0.7} depthWrite={false} />
            </mesh>
          ))}
        </>
      )}
      {salpica > 0 &&
        Array.from({length: 10}, (_, i) => {
          const u = r(t, ev.pones + 0.45, 0.7);
          const a = (i / 10) * Math.PI * 2;
          return (
            <P key={i} geo={esf(0.025, 8)} color="#9fdcf6" position={[SH_B[0] + Math.cos(a) * (0.1 + u * 0.35), AGUA_Y + Math.sin(u * Math.PI) * (0.25 + rnd(i) * 0.15), SH_B[2] + Math.sin(a) * (0.08 + u * 0.2)]} scale={salpica} linea={0} silueta={0.6} sombra={false} />
          );
        })}
    </ConAcabado>
  );
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  if (tr === 'tio') return <EscenaTio t={t} />;
  if (tr === 'banera' || tr === 'hambre') return <EscenaBano t={t} />;
  if (tr === 'dientes') return <EscenaDientes t={t} />;
  if (tr === 'cambia' || tr === 'miles' || tr === 'fosil') return <EscenaDientesMar t={t} />;
  if (tr === 'calor' || tr === 'ballena') return <EscenaCaza t={t} />;
  if (tr === 'importante' || tr === 'extincion') return <EscenaExtincion t={t} />;
  if (tr === 'final') return <EscenaFinal t={t} />;
  return <EscenaMar t={t} />;
};

// ---------- extinción ----------
const PAL_BLANCO: Paleta = {lomo: '#8d98a3', panza: '#ffffff'};
const frioDe = (t: number) => (tramo(t) === 'extincion' ? r(t, ev.enfrio - 0.3, 1.5) : 0);
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const shFin = (t: number): V3 => [OX - 1 + 0.35 * (t - (ev.pero4 - 0.15)), 1.9, 0];
const EscenaExtincion: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const frio = frioDe(t);
  const sh = shFin(t);
  const o = tr === 'importante' ? 1 : (1 - 0.72 * r(t, ev.desaparecio - 0.2, 1.4)) * (1 - r(t, ev.competidor - 0.3, 0.8));
  const vb = r(t, ev.ballenas2 - 0.4, 3.2);
  const wb = (i: number): V3 => [OX + 4 + i * 1.5 - 12 * vb, 3.0 + i * 0.6 + 1.5 * vb, -2.5 - i * 1.2 - 9 * vb];
  const gb = r(t, ev.competidor - 0.4, 2.2);
  const blanco: V3 = [OX + 13 - 8.5 * gb, 1.7, 1.4];
  let cam;
  if (tr === 'importante') cam = orb([sh[0] + 0.2, sh[1] - 0.1, sh[2]], 9.5, lerp(0.3, 0.55, r(t, ev.pero4, 2.3)), 0.06, 40);
  else {
    const base = poseCamara(
      t,
      [
        orbP(ev.es4, [OX + 1.6, 1.9, 0], 9.5, 0.55, 0.06, 40),
        orbP(ev.enfrio - 0.4, [OX + 2.2, 2.4, -0.8], 13, 0.45, 0.14, 42),
      ],
      1.1,
    );
    const sigue = orb(blanco, 6.5, 0.5, 0.06, 38);
    const k = r(t, ev.competidor - 0.3, 1.0);
    cam = {pos: base.pos.clone().lerp(sigue.pos, k), obj: base.obj.clone().lerp(sigue.obj, k), fov: lerp(base.fov, sigue.fov, k)};
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={[mezcla('#2f86b8', '#1c4a66', frio), 14, lerp(60, 45, frio)]} />
      <LucesSuaves area={12} centro={[OX + 3, 0.5, -0.5]} dir={[0.3, 1, 0.4]} sol={lerp(1.2, 0.8, frio)} cielo={lerp(2.0, 1.4, frio)} tono={mezcla('#d8f0ff', '#b8d8f0', frio)} />
      <Oceano t={t} />
      <group position={[12, 0, 0]}>
        <Oceano t={t + 3} />
      </group>
      {tr === 'importante' && <Cardumen t={t} c={[OX + 4, 1.2, -4]} />}
      <group position={sh} scale={3}>
        <Megalodon t={t} nada={0.6} o={o} />
      </group>
      {tr === 'extincion' && vb > 0 && vb < 1 && [0, 1].map((i) => (
        <group key={i} position={wb(i)} rotation={[0.15, 0.7, 0]} scale={3.2}>
          <Ballena t={t + i} />
        </group>
      ))}
      {tr === 'extincion' && gb > 0 && (
        <group position={blanco} rotation={[0, Math.PI + 0.15, 0]} scale={1.6}>
          <Megalodon t={t} nada={1.1} pal={PAL_BLANCO} />
        </group>
      )}
      {frio > 0.02 &&
        Array.from({length: 40}, (_, i) => {
          const y = 6 - ((t * 0.5 + rnd(i) * 6) % 6);
          return <Sprite key={i} tex={texCopo()} pos={[OX + 3 + (rnd(i + 1) - 0.5) * 16, y, (rnd(i + 2) - 0.5) * 12]} escala={[0.12, 0.12]} o={frio * 0.9} rot={t + i} />;
        })}
    </ConAcabado>
  );
};

// ---------- final: solo un diente ----------
const EscenaFinal: React.FC<{t: number}> = ({t}) => {
  const poof = r(t, ev.solo - 0.1, 0.35);
  const hayTanque = t < ev.solo + 0.05;
  const humo = ventana(t, ev.solo - 0.1, ev.solo + 0.7, 0.15);
  const cam = poseCamara(
    t,
    [
      [ev.asi - 0.2, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      orbP(ev.revisa - 0.4, [TIO_X, TQ[1] + 0.05, TQ[2]], 3.9, 0.3, 0.08, 34),
      orbP(ev.solo - 0.25, [TIO_X, TQ[1] + 0.45, TQ[2]], 4.2, 0.15, 0.06, 34),
    ],
    0.7,
  );
  const centro: V3 = [TIO_X, TQ[1], TQ[2]];
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[-0.6, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida />
      <group position={[TIO_X, 0, 0]}>
        <TioBuzo t={t} anda={0} brazos={1} saluda={0} gotas={1} susto={ventana(t, ev.solo + 0.1, ev.diente + 0.8, 0.2) * 0.35} />
        {hayTanque && (
          <group position={TQ} rotation={[0, CRIA_RY, 0]} scale={1 - poof}>
            <group position={[Math.sin(t * 1.3) * 0.04, -0.02, 0]} rotation={[0, Math.sin(t * 1.3 + 1.2) * 0.12, 0]} scale={CRIA}>
              <Megalodon t={t} nada={0.5} />
            </group>
            <Tanque t={t} />
          </group>
        )}
        {poof > 0 && (
          <group position={[0, TQ[1] - 0.2, TQ[2]]} rotation={[0.1, 0, 0]} scale={0.42 * poof * (1 + Math.sin(poof * Math.PI) * 0.3)}>
            <Diente fosil />
          </group>
        )}
      </group>
      {humo > 0 &&
        Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const u = r(t, ev.solo - 0.1, 0.8);
          return (
            <P key={i} geo={esf(0.12, 14)} color="#ffffff" position={[centro[0] + Math.cos(a) * (0.15 + u * 0.4), centro[1] + Math.sin(a) * (0.12 + u * 0.28), centro[2] + 0.15]} scale={humo * (1 - u * 0.4)} linea={0} silueta={1} sombra={false} />
          );
        })}
      {humo > 0 && [0, 1, 2].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[centro[0] - 0.35 + i * 0.35, centro[1] + 0.35 + (i % 2) * 0.1, centro[2] + 0.25]} escala={[0.14, 0.14]} o={humo} rot={t * 4 + i} />)}
    </ConAcabado>
  );
};

const EscenaTio: React.FC<{t: number}> = ({t}) => {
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

Object.assign(ICONOS, {
  tiburonBlanco: (
    <g>
      <path d="M8 56 C24 30 62 26 90 46 C70 50 66 52 90 62 C62 76 26 76 8 56Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M8 56 C24 40 62 34 90 46 C60 48 30 50 8 56Z" fill="#8d98a3" />
      <path d="M40 34 L48 14 L58 32Z" fill="#8d98a3" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={72} cy={46} r={3.5} fill="#16171c" />
    </g>
  ),
  bateria: (
    <g>
      <rect x={14} y={30} width={66} height={40} rx={6} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <rect x={80} y={42} width={8} height={16} rx={2} fill="#16171c" />
      <rect x={20} y={36} width={16} height={28} rx={2} fill="#e0453a" />
      <path d="M52 34 L44 52 L54 52 L46 68" fill="none" stroke="#f2b632" strokeWidth={5} strokeLinejoin="round" />
    </g>
  ),
  rayo: (
    <g>
      <path d="M58 8 L26 54 L48 54 L38 92 L74 42 L52 42Z" fill="#ffd23a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  ballena: (
    <g>
      <path d="M8 52 C10 30 50 26 74 40 C84 46 88 56 80 62 C60 74 20 72 8 52Z" fill="#4d6280" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M14 60 C40 70 64 68 80 62" fill="none" stroke="#d6dee8" strokeWidth={5} />
      <path d="M78 40 L92 26 L90 46 L94 56Z" fill="#4d6280" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={22} cy={48} r={3} fill="#16171c" />
    </g>
  ),
  dienteFosil: (
    <g>
      <path d="M22 70 C30 50 40 30 50 10 C60 30 70 50 78 70 C62 78 38 78 22 70Z" fill="#4a4a54" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M20 70 C38 80 62 80 80 70 L76 86 C60 92 40 92 24 86Z" fill="#7a6450" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M40 40 L46 36 M54 52 L60 48" stroke="#8a8a96" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  zapato: (
    <g>
      <path d="M10 70 L10 46 C10 38 30 36 40 44 L60 56 C76 58 90 62 90 72 L90 78 L10 78Z" fill="#e0453a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M10 72 L90 72" stroke="#f6f4ee" strokeWidth={6} />
      <path d="M40 50 L48 46 M46 55 L54 50 M52 60 L60 55" stroke="#ffffff" strokeWidth={3} />
    </g>
  ),
  autobus: (
    <g>
      <rect x={8} y={30} width={84} height={44} rx={8} fill="#f4b63a" stroke="#16171c" strokeWidth={4} />
      <rect x={14} y={38} width={56} height={14} rx={3} fill="#2c4a6a" />
      <rect x={76} y={38} width={10} height={22} rx={2} fill="#2c4a6a" />
      <circle cx={28} cy={76} r={8} fill="#222328" stroke="#16171c" strokeWidth={3} />
      <circle cx={72} cy={76} r={8} fill="#222328" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  banera: (
    <g>
      <path d="M10 44 L90 44 L84 70 C80 80 20 80 16 70Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M16 50 L84 50" stroke="#7fd0f2" strokeWidth={6} />
      <path d="M24 44 L24 18 C24 10 38 10 38 18" fill="none" stroke="#16171c" strokeWidth={4} />
      <path d="M24 82 L20 90 M76 82 L80 90" stroke="#e2b54a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
});
const IZQ: Ic[] = [
  [ev.mar - 0.05, 'oceano', 'fondo del mar'],
  [ev.dientes1 - 0.05, 'diente', 'dientes enormes'],
  [ev.megalodon1 - 0.05, 'megalodon', 'megalodón', 'ok', ev.megalodon1 + 0.3],
  [ev.banera1 - 0.05, 'banera', 'en la bañera', 'ok', ev.listo],
  [ev.semana - 0.05, 'calendario', 'a la semana'],
  [ev.dos - 0.05, 'regla', 'nace: 2 metros'],
  [ev.pecera - 0.05, 'pecera', 'una pecera', 'no', ev.pecera + 0.3],
  [ev.oceano - 0.05, 'oceano', 'el océano entero', 'ok', ev.casa],
  [ev.dientes2 - 0.05, 'diente', 'dientes por todas partes'],
  [ev.sillon - 0.05, 'sillon', 'en el sillón'],
  [ev.cambian - 0.05, 'diente', 'cambia los dientes'],
  [ev.miles - 0.05, 'diente', 'suelta miles'],
  [ev.sabemos - 0.05, 'dienteFosil', 'por eso sabemos', 'ok', ev.existio + 0.2],
  [ev.pescado2 - 0.05, 'pez', 'más pescado'],
  [ev.caliente - 0.05, 'termometro', 'cuerpo caliente'],
  [ev.energia - 0.05, 'bateria', 'mucha energía'],
  [ev.mordidas - 0.05, 'mordida', 'mordida récord'],
  [ev.desaparecio - 0.05, 'calendario', 'hace 3 millones de años'],
  [ev.ballenas2 - 0.05, 'ballena', 'las ballenas se van'],
  [ev.megalodon4 - 0.05, 'megalodon', '¿un megalodón?'],
];
const DER: Ic[] = [
  [ev.cria - 0.05, 'megalodon', 'cría de tiburón'],
  [ev.mano - 0.05, 'mano', 'del tamaño de tu mano'],
  [ev.felicidades + 0.3, '', ''],
  [ev.pescado1 - 0.05, 'pez', 'un pescado', 'ok', ev.listo],
  [ev.entra - 0.05, 'banera', 'ya no entra', 'no', ev.banera2 + 0.2],
  [ev.quince - 0.05, 'regla', 'de grande: +15 m'],
  [ev.autobus - 0.05, 'autobus', 'más largo que un autobús'],
  [ev.piscina - 0.05, 'pileta', 'una piscina', 'no', ev.piscina + 0.3],
  [ev.alfombra - 0.05, 'diente', 'en la alfombra'],
  [ev.zapato - 0.05, 'zapato', 'en tu zapato'],
  [ev.viene - 0.05, 'diente', 'viene otro', 'ok', ev.otro + 0.2],
  [ev.cartilago - 0.05, 'hueso', 'esqueleto de cartílago', 'no', ev.queda + 0.2],
  [ev.llena - 0.05, 'plato', 'nunca se llena', 'no', ev.llena + 0.3],
  [ev.rapido - 0.05, 'rayo', 'rápido y fuerte'],
  [ev.ballenas1 - 0.05, 'ballena', 'comía ballenas'],
  [ev.enfrio - 0.05, 'copo', 'el mar se enfrió'],
  [ev.blanco - 0.3, 'tiburonBlanco', 'tiburón blanco'],
  [ev.diente - 0.1, 'dienteFosil', 'solo un diente', 'ok', ev.diente + 0.2],
];

const ROJAS = new Set(['expedición', 'fondo', 'mar', 'cría', 'tiburón', 'gris', 'dientes', 'tamaño', 'mano', 'felicidades', 'megalodón', 'bañera', 'pescado', 'listo', 'semana', 'entra', 'nace', 'dos', 'metros', 'quince', 'autobús', 'pecera', 'piscina', 'océano', 'entero', 'casa', 'dientes', 'partes', 'alfombra', 'sillón', 'zapato', 'tiburones', 'cambian', 'vida', 'cae', 'viene', 'otro', 'miles', 'esqueleto', 'cartílago', 'queda', 'sabemos', 'existió', 'llena', 'cuerpo', 'caliente', 'rápido', 'fuerte', 'energía', 'ballenas', 'mordidas', 'historia', 'importante', 'comida', 'desapareció', '3', 'millones', 'enfrió', 'frías', 'competidor', 'nuevo', 'blanco', 'revisa', 'bien', 'diente']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const MegalodonVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fr = frioDe(t);
  const fondo = enMar(tr)
    ? `linear-gradient(${mezcla('#4aa6d8', '#2c6a8a', fr)}, ${mezcla('#2f86b8', '#1c4a66', fr)} 45%, ${mezcla('#155a8a', '#0c2a40', fr)})`
    : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="2 METROS" color="#ffffff" o={ventana(t, ev.dos - 0.1, ev.grande - 0.2, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="+15 METROS" color="#ffd23a" o={ventana(t, ev.quince - 0.1, ev.pecera - 0.5, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="3 MILLONES DE AÑOS" color="#ffffff" o={ventana(t, ev.tres - 0.1, ev.enfrio - 0.4, 0.2)} y={430} size={88} fuente={FUENTE} />
      <Confeti t={t} t0={ev.diente} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.diente + 0.35} texto="SOLO UN DIENTE" sub="de hace 3 millones de años" color="#2f6fb0" top={380} />
      <NombreFlecha t={t} t0={ev.megalodon1 - 0.05} texto="MEGALODÓN" x={540} y={1150} desde={[700, 1080]} punta={[610, 900]} hasta={ev.pones - 0.5} />
      <Audio src={staticFile('megalodon/voz.wav')} />
      <Audio src={staticFile('megalodon/musica.wav')} />
    </AbsoluteFill>
  );
};
