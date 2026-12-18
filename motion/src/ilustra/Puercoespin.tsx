import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/puercoespin.json';
import {Camara, G, P, Pose, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {ConAcabado, LucesSuaves, PostAO, Plano as PlanoPiso, cajaR, capsula, toro} from './acabado';
import {tele} from './Fenec';
import {Patio, texPasto2} from './Capibara';
import {Polvo, Impacto, LineasVel, Tinte} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {Sprite, texEstrella} from './mascotas';
import {Auch, CasitaPerro, Globo, Hueso, Lupa, Ondas, Perro, Tacha, TioViaje, encuadrar, poseDe, proyectar, puntosCaja, puntosTio} from './piezasViaje';

export const DURACION_PUERCOESPIN = (datos as any).duration as number;
const T = tiemposPalabras(datos);

export const ev = {
  tanzania: T('tanzania'),
  animal: T('animal'),
  cresta: T('cresta'),
  duros: T('duros'),
  suena: T('suena'),
  sonajero: T('sonajero'),
  camina: T('camina'),
  felicidades: T('felicidades'),
  nombre: T('puercoespín', 1),
  pones: T('pones'),
  jardin: T('jardín'),
  verduras: T('verduras'),
  listo: T('listo'),
  pero1: T('pero', 1),
  perro1: T('perro', 1),
  acerca: T('acerca'),
  pz2: T('puercoespín', 2),
  vuelta: T('vuelta'),
  corre: T('corre'),
  atras1: T('atrás', 1),
  es1: T('es', 1) - 0.12,
  lanza: T('lanza'),
  ataca: T('ataca'),
  espaldas: T('espaldas'),
  clavan: T('clavan'),
  sueltan: T('sueltan'),
  piel: T('piel'),
  quedan: T('quedan'),
  perro2: T('perro', 2),
  el: T('él'),
  ese: T('ese'),
  ataque: T('ataque'),
  pero2: T('pero', 2),
  escuchas: T('escuchas'),
  maracas: T('maracas'),
  es2: T('cola') - 0.5,
  cola: T('cola'),
  huecas: T('huecas'),
  enoja: T('enoja'),
  sacude: T('sacude'),
  cascabel: T('cascabel'),
  decir: T('decir'),
  acerques: T('acerques'),
  esa: T('esa'),
  alarma: T('alarma'),
  pero3: T('pero', 3),
  royendo: T('royendo'),
  hueso: T('hueso'),
  es3: T('puercoespín', 4) - 0.45,
  come: T('come'),
  raices: T('raíces'),
  frutas: T('frutas'),
  cortezas: T('cortezas'),
  roe: T('roe'),
  calcio: T('calcio'),
  afila: T('afila'),
  dientes: T('dientes'),
  nunca: T('nunca'),
  crecer1: T('crecer', 1),
  pero5: T('pero', 5),
  pierde: T('pierde'),
  vuelven: T('vuelven'),
  es4: T('púa') - 0.4,
  caida: T('caída'),
  herida: T('herida'),
  repuesto: T('repuesto'),
  semanas: T('semanas'),
  nueva: T('nueva'),
  asi2: T('así', 2),
  miedo1: T('miedo', 1),
  dispare: T('dispare'),
  tenle: T('tenle'),
  camine: T('camine'),
  atras2: T('atrás', 2),
};

// ---------- puercoespín crestado africano (mira a +X, patas en y=0, largo ~0.95) ----------
const PELO = '#2a2624';
const PELO2 = '#3a3430';
type Pua = {base: THREE.Vector3; nrm: THREE.Vector3; largo: number};
const PUAS: Pua[] = (() => {
  const out: Pua[] = [];
  for (let c = 0; c < 8; c++) {
    const x = 0.16 - c * 0.065;
    const n = c < 2 ? 4 : 5;
    for (let k = 0; k < n; k++) {
      const phi = ((k - (n - 1) / 2) / ((n - 1) / 2)) * (c < 2 ? 0.8 : 1.15) + (rnd(c * 7 + k) - 0.5) * 0.15;
      const sx = Math.sqrt(Math.max(0, 1 - (x / 0.33) ** 2));
      out.push({
        base: new THREE.Vector3(x, 0.22 + 0.18 * sx * Math.cos(phi), 0.19 * sx * Math.sin(phi)),
        nrm: new THREE.Vector3(0.25, Math.cos(phi), Math.sin(phi) * 1.1).normalize(),
        largo: 0.26 + rnd(c * 3 + k * 5) * 0.12 + (c > 3 ? 0.06 : 0),
      });
    }
  }
  return out;
})();
/** Púas que se le caen en el ataque (y vuelven a crecer). */
const PERDIDAS = [9, 14, 21, 27];
const Y = new THREE.Vector3(0, 1, 0);
const quatPua = (p: Pua, erizo: number) => {
  const d = p.nrm.clone().multiplyScalar(0.35 + 0.55 * erizo).add(new THREE.Vector3(-1, 0.05, 0).multiplyScalar(1 - 0.55 * erizo)).normalize();
  return new THREE.Quaternion().setFromUnitVectors(Y, d);
};
export const Puercoespin: React.FC<{
  t: number;
  camina?: number;
  erizo?: number;
  sacude?: number;
  faltan?: number;
  crece?: number;
  roe?: number;
  dientes?: number;
  olfatea?: number;
}> = ({t, camina = 0, erizo = 0, sacude = 0, faltan = 0, crece = 1, roe = 0, dientes = 1, olfatea = 0}) => {
  const paso = (f: number) => Math.sin(t * 14 + f) * 0.6 * camina;
  const cab = roe * Math.sin(t * 16) * 0.12 + olfatea * Math.sin(t * 10) * 0.06 - roe * 0.25;
  const er = cl(erizo);
  const tiembla = sacude * Math.sin(t * 46) * 0.35;
  return (
    <group>
      {/* patas */}
      {[
        [0.16, 0],
        [-0.16, 1.5],
      ].map(([x, f]) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.1, s * 0.11]} rotation={[0, 0, paso(f + (s > 0 ? Math.PI : 0))]}>
            <P geo={capsula(0.035, 0.06, 8)} color={PELO2} position={[0, -0.05, 0]} />
            <P geo={esf(0.035, 8)} color="#4a403a" position={[0.015, -0.09, 0]} scale={[1.4, 0.6, 1]} />
          </group>
        )),
      )}
      {/* cuerpo */}
      <P geo={esf(0.2, 26)} color={PELO} position={[-0.02, 0.22, 0]} scale={[1.6, 0.98, 1.02]} />
      {/* púas blancas y negras */}
      {PUAS.map((p, i) => {
        const perdida = PERDIDAS.includes(i);
        const k = perdida ? lerp(1, crece, faltan > 0 ? 1 : 0) * (faltan > 0 ? 1 : 1) : 1;
        const s = (perdida ? (faltan > 0 ? crece : 1) : 1) * (1 + er * 0.15);
        if (s < 0.03) return null;
        void k;
        const L = p.largo * s;
        return (
          <group key={i} position={p.base} quaternion={quatPua(p, er)}>
            <P geo={cil(0.008, 0.01, L * 0.55, 6)} color="#1e1a18" position={[0, L * 0.275, 0]} linea={0} silueta={0.55} />
            <P geo={cil(0.0075, 0.008, L * 0.3, 6)} color="#f4efe4" position={[0, L * 0.7, 0]} linea={0} silueta={0.55} />
            <P geo={G('puntaPua', () => new THREE.ConeGeometry(0.0075, 0.05, 6))} color="#f4efe4" position={[0, L * 0.85 + 0.025, 0]} scale={[1, s, 1]} linea={0} silueta={0.55} />
          </group>
        );
      })}
      {/* cola sonajero: púas huecas */}
      <group position={[-0.32, 0.22, 0]} rotation={[tiembla, 0, 0.9 + er * 0.3]}>
        {Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <group key={i} rotation={[Math.cos(a) * 0.45, 0, Math.sin(a) * 0.3]}>
              <P geo={cil(0.016, 0.012, 0.13, 10)} color="#f4efe4" position={[0, 0.07, 0]} linea={0} silueta={0.8} />
              <P geo={cil(0.011, 0.011, 0.005, 10)} color="#3a2a24" position={[0, 0.136, 0]} linea={0} silueta={0} />
            </group>
          );
        })}
      </group>
      {/* cabeza */}
      <group position={[0.28, 0.21, 0]} rotation={[0, 0, -cab]}>
        <P geo={esf(0.11, 20)} color={PELO} scale={[1.25, 1, 0.95]} />
        <P geo={esf(0.065, 16)} color={PELO2} position={[0.11, -0.03, 0]} scale={[1.2, 0.85, 0.9]} />
        <P geo={esf(0.025, 10)} color="#141010" position={[0.185, -0.025, 0]} linea={0} silueta={0.5} />
        {/* dientes naranjas que nunca dejan de crecer */}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.012, 0.04, 0.014, 0.004)} color="#f09a2a" position={[0.16, -0.08 - (dientes - 1) * 0.015, s * 0.009]} scale={[1, dientes, 1]} linea={0} silueta={0.6} />
        ))}
        {[-1, 1].map((s) => (
          <group key={`o${s}`}>
            <P geo={esf(0.016, 10)} color="#0e0c0c" position={[0.07, 0.035, s * 0.07]} linea={0} silueta={0} />
            <P geo={esf(0.005, 6)} color="#ffffff" position={[0.08, 0.042, s * 0.078]} linea={0} silueta={0} sombra={false} />
            <P geo={esf(0.022, 8)} color="#4a3e38" position={[-0.03, 0.08, s * 0.08]} scale={[0.6, 1, 0.8]} />
          </group>
        ))}
      </group>
      {/* cresta de pelos duros en la nuca */}
      {Array.from({length: 16}, (_, i) => {
        const x = 0.24 - (i % 8) * 0.035;
        const z = (i < 8 ? -1 : 1) * 0.02;
        const ang = lerp(1.15, 0.45, er) + (rnd(i) - 0.5) * 0.25;
        const L = 0.2 + rnd(i + 4) * 0.08;
        return (
          <group key={`c${i}`} position={[x, 0.33 - (i % 8) * 0.004, z]} rotation={[z * 4, 0, ang]}>
            <P geo={capsula(0.006, L, 4)} color={i % 3 ? '#e8e2d6' : '#bdb6aa'} position={[0, L / 2, 0]} linea={0} silueta={0.5} />
          </group>
        );
      })}
    </group>
  );
};

// ---------- utilería ----------
/** Jaula de transporte de alambre (ancho 0.95 en X). */
const JW = 0.95;
const JH = 0.55;
const JD = 0.52;
const JaulaAlambre: React.FC<{puerta?: number}> = ({puerta = 0}) => {
  const MET = '#9aa4b0';
  return (
    <group>
      <P geo={cajaR(JW, 0.06, JD, 0.02)} color="#3a6ab0" position={[0, 0.03, 0]} />
      {[0, JH].map((y) => (
        <group key={y}>
          {[-1, 1].map((s) => (
            <P key={`x${s}`} geo={cil(0.008, 0.008, JW, 6)} color={MET} position={[0, y + 0.02, s * (JD / 2)]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.6} />
          ))}
          {[-1, 1].map((s) => (
            <P key={`z${s}`} geo={cil(0.008, 0.008, JD, 6)} color={MET} position={[s * (JW / 2), y + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.6} />
          ))}
        </group>
      ))}
      {[-1, 1].map((sz) =>
        Array.from({length: 10}, (_, i) => <P key={`v${sz}${i}`} geo={cil(0.006, 0.006, JH, 5)} color={MET} position={[-JW / 2 + 0.03 + i * ((JW - 0.06) / 9), JH / 2 + 0.02, sz * (JD / 2)]} linea={0} silueta={0.5} />),
      )}
      {Array.from({length: 5}, (_, i) => (
        <P key={`a${i}`} geo={cil(0.006, 0.006, JH, 5)} color={MET} position={[-JW / 2, JH / 2 + 0.02, -JD / 2 + 0.05 + i * ((JD - 0.1) / 4)]} linea={0} silueta={0.5} />
      ))}
      {Array.from({length: 7}, (_, i) => (
        <P key={`t${i}`} geo={cil(0.006, 0.006, JD, 5)} color={MET} position={[-JW / 2 + 0.06 + i * ((JW - 0.12) / 6), JH + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0.5} />
      ))}
      {/* puerta en +X */}
      <group position={[JW / 2, 0.02, JD / 2]} rotation={[0, puerta * 1.6, 0]}>
        {Array.from({length: 5}, (_, i) => (
          <P key={`p${i}`} geo={cil(0.006, 0.006, JH, 5)} color="#7a8490" position={[0, JH / 2, -0.05 - i * ((JD - 0.1) / 4)]} linea={0} silueta={0.5} />
        ))}
      </group>
      {/* asa */}
      <P geo={toro(0.09, 0.016)} color="#3a6ab0" position={[0, JH + 0.07, 0]} rotation={[0, 0, 0]} scale={[1.3, 0.7, 1]} />
    </group>
  );
};
const PlatoVerduras: React.FC<{n: number}> = ({n}) => (
  <group>
    <P geo={cil(0.16, 0.12, 0.05, 24)} color="#e8e2d6" position={[0, 0.025, 0]} />
    {n > 0.01 && (
      <group scale={n}>
        <P geo={esf(0.06, 12)} color="#6ab04a" position={[-0.05, 0.07, 0.02]} scale={[1.2, 0.6, 1]} />
        <P geo={G('zanahoria', () => new THREE.ConeGeometry(0.025, 0.16, 10))} color="#f08a2a" position={[0.05, 0.07, -0.02]} rotation={[0, 0.4, Math.PI / 2 + 0.2]} />
        <P geo={esf(0.035, 10)} color="#d8402e" position={[0.02, 0.07, 0.07]} />
        <P geo={esf(0.05, 12)} color="#8ac05a" position={[0.06, 0.06, 0.06]} scale={[1, 0.5, 1]} />
      </group>
    )}
  </group>
);
/** Púa suelta tirada en el pasto. */
const PuaSuelta: React.FC = () => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <P geo={cil(0.008, 0.01, 0.17, 6)} color="#1e1a18" position={[0, 0.085, 0]} linea={0} silueta={0.6} />
    <P geo={cil(0.0075, 0.008, 0.1, 6)} color="#f4efe4" position={[0, 0.22, 0]} linea={0} silueta={0.6} />
    <P geo={G('puntaPua', () => new THREE.ConeGeometry(0.0075, 0.05, 6))} color="#f4efe4" position={[0, 0.295, 0]} linea={0} silueta={0.6} />
  </group>
);
/** Raíz, fruta y corteza que aparecen frente al puercoespín. */
const Comida: React.FC<{raiz: number; fruta: number; corteza: number}> = ({raiz, fruta, corteza}) => (
  <group>
    {raiz > 0.01 && (
      <group position={[0, 0, 0.18]} scale={raiz}>
        <P geo={G('raiz', () => new THREE.ConeGeometry(0.035, 0.22, 8))} color="#c8a070" position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} />
        <P geo={capsula(0.006, 0.08, 4)} color="#a8805a" position={[-0.12, 0.02, 0.02]} rotation={[0.4, 0, 1.2]} linea={0} />
      </group>
    )}
    {fruta > 0.01 && (
      <group position={[0.05, 0, 0]} scale={fruta}>
        <P geo={esf(0.055, 14)} color="#f2b02a" position={[0, 0.055, 0]} />
        <P geo={capsula(0.006, 0.03, 4)} color="#5a8a3a" position={[0, 0.115, 0]} linea={0} />
      </group>
    )}
    {corteza > 0.01 && (
      <group position={[-0.02, 0, -0.18]} scale={corteza}>
        <P geo={cajaR(0.24, 0.035, 0.08, 0.015)} color="#7a5236" position={[0, 0.02, 0]} rotation={[0, 0.3, 0.05]} />
      </group>
    )}
  </group>
);

// ---------- cámaras ----------
type V3 = [number, number, number];
type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
const TELE = 1.9;
const frente = (p: V3, a: number, d: number, y = 0): V3 => [p[0] + Math.cos(a) * d, p[1] + y, p[2] - Math.sin(a) * d];
const aMundo = (p: V3, a: number, l: V3): V3 => [p[0] + l[0] * Math.cos(a) + l[2] * Math.sin(a), p[1] + l[1], p[2] - l[0] * Math.sin(a) + l[2] * Math.cos(a)];
const puntosPz = (p: V3, a: number, erizo = 0): V3[] =>
  (
    [
      [0.5, 0.15, 0],
      [-0.7, 0.3, 0],
      [-0.6, 0.55, 0],
      [-0.3, 0.02, 0.15],
      [0.2, 0.02, -0.15],
      [-0.05, 0.62 + erizo * 0.12, 0],
      [-0.05, 0.3, 0.3 + erizo * 0.1],
      [-0.05, 0.3, -0.3 - erizo * 0.1],
    ] as V3[]
  ).map((l) => aMundo(p, a, l));
const puntosPerro = (p: V3, a: number): V3[] => puntosCaja(p, 1.0, 0.75, 0.35, a);
const enc = (t: number, pts: V3[], az: number, el: number, fov = 36, o: Parameters<typeof encuadrar>[4] = {}): Pose => poseDe(t, encuadrar(pts, az, el, fov, o)) as Pose;
const camDe = (pts: V3[], az: number, el: number, fov = 36, o: Parameters<typeof encuadrar>[4] = {}): Cam => encuadrar(pts, az, el, fov, o);
const mezclaCam = (a: Cam, b: Cam, k: number): Cam => ({pos: a.pos.clone().lerp(b.pos, k), obj: a.obj.clone().lerp(b.obj, k), fov: lerp(a.fov, b.fov, k)});

// posiciones del jardín
const TIO_FIN: V3 = [-0.7, 0, 0.1];
const PZ: V3 = [-0.25, 0, 0.75];
const PZ_A = -0.35;
const PLATO: V3 = frente(PZ, PZ_A, 0.62);
const PERRO_FIN: V3 = [1.25, 0, 0.75];
const PZ_ATAQUE: V3 = [0.3, 0, 0.75];
const SUELTAS: V3[] = [
  [0.62, 0, 0.92],
  [0.5, 0, 0.6],
];
const CASITA: V3 = [-1.95, 0, -1.0];
const PZ_HUESO: V3 = [-0.2, 0, 0.55];
const PZ_HUESO_A = -0.3;
const PERRO_HUESO: V3 = [-1.45, 0, 0.05];
const JAULA_P: V3 = [-2.25, 0, 0.25];
const PZ_NOCHE: V3 = [-0.1, 0, 0.6];
const PZ_NOCHE_A = 0.3;

type Tramo = 'tio' | 'jardin' | 'perro' | 'ataque' | 'noche' | 'hueso' | 'dientes' | 'repuesto' | 'final';
export const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'jardin';
  if (t < ev.es1) return 'perro';
  if (t < ev.pero2 - 0.15) return 'ataque';
  if (t < ev.pero3 - 0.15) return 'noche';
  if (t < ev.es3) return 'hueso';
  if (t < ev.pero5 - 0.15) return 'dientes';
  if (t < ev.asi2 - 0.1) return 'repuesto';
  return 'final';
};
const deNoche = (tr: Tramo) => tr === 'noche';
/** Púas que faltan: se caen al clavarse en el perro y vuelven a crecer al final. */
const estadoPuas = (t: number) => ({faltan: t > ev.sueltan - 0.1 ? 1 : 0, crece: t < ev.sueltan - 0.1 ? 1 : t < ev.vuelven - 0.3 ? 0 : r(t, ev.vuelven - 0.3, ev.nueva - ev.vuelven + 0.3)});
const vendado = (t: number) => t > ev.pero2 - 0.2;

type Plano = {cam: Cam; cosas: React.ReactNode; luz: React.ReactNode; jaula: {pos: V3; rot: number; puerta: number} | null; plato: number; pz?: {p: V3; a: number}; perro?: {p: V3; a: number}};
const LUZ_DIA = <LucesSuaves area={6} centro={[0, 0.5, 0.4]} dir={[0.5, 1, 0.7]} sol={1.35} cielo={2.2} tono="#fff4e2" />;
export const plano = (t: number): Plano => {
  const tr = tramo(t);
  let cam: Cam;
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = LUZ_DIA;
  let jaula: Plano['jaula'] = tr === 'jardin' || tr === 'perro' || tr === 'ataque' ? {pos: JAULA_P, rot: 0.3, puerta: 1} : null;
  let plato = 1;
  let pz: Plano['pz'];
  let perro: Plano['perro'];
  const {faltan, crece} = estadoPuas(t);

  if (tr === 'tio') {
    const camina = r(t, 0, 2.4);
    const pos: V3 = [lerp(-2.6, TIO_FIN[0], camina), 0, TIO_FIN[2]];
    const giro = lerp(Math.PI / 2, 0, r(t, 2.2, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const anda = ventana(t, ev.suena - 0.2, ev.felicidades - 0.2, 0.2);
    const jy = 1.0 + (t < 2.4 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0);
    jaula = null;
    plato = 0;
    const jp: V3 = [pos[0] + Math.sin(giro) * 0.62, jy, pos[2] + Math.cos(giro) * 0.62];
    pz = {p: [jp[0], jy + 0.06, jp[2]], a: giro - Math.PI / 2 + 0.35 * (1 - r(t, 2.2, 0.7))};
    cosas = (
      <>
        <group position={pos} rotation={[0, giro, 0]}>
          <TioViaje t={t} traje="safari" anda={t < 2.4 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, jy, 0.62]} rotation={[0, -Math.PI / 2, 0]}>
            <JaulaAlambre />
          </group>
        </group>
        <group position={pz.p} rotation={[0, pz.a, 0]}>
          <Puercoespin t={t} camina={anda} erizo={ventana(t, ev.cresta - 0.3, ev.suena, 0.3) * 0.7} sacude={anda} />
        </group>
      </>
    );
    const grupo = [...puntosTio(TIO_FIN), ...puntosCaja([TIO_FIN[0], 1.0, TIO_FIN[2] + 0.62], JD + 0.1, JH + 0.15, JW + 0.1)];
    cam = poseCamara(
      t,
      [
        enc(0, [...grupo, ...puntosTio([-2.6, 0, TIO_FIN[2]])], 0.12, 0.12, 40),
        enc(ev.animal - 0.5, grupo, 0.15, 0.15, 36),
        enc(ev.cresta - 0.3, grupo, 0.55, 0.2, 36),
        enc(ev.suena - 0.3, grupo, -0.35, 0.18, 36),
        enc(ev.felicidades - 0.25, grupo, 0.05, 0.12, 40),
      ],
      0.6,
    );
  } else if (tr === 'jardin' || tr === 'perro' || tr === 'ataque') {
    // en el jardín: come verduras, llega el perro, ataque de espaldas
    const sale = r(t, ev.pones - 0.3, 1.5);
    const desde: V3 = frente(JAULA_P, 0.3, 0.6);
    let p: V3 = [lerp(desde[0], PZ[0], sale), 0, lerp(desde[2], PZ[2], sale)];
    let a = PZ_A;
    let camina = sale > 0 && sale < 1 ? 1 : 0;
    let erizo = 0;
    let olf = tr === 'jardin' && t > ev.verduras ? 0.6 : 0;
    // perro
    const llega = r(t, ev.perro1 - 0.6, 1.3);
    let dp: V3 = [lerp(3.0, PERRO_FIN[0], llega), 0, PERRO_FIN[2]];
    let da = Math.PI;
    let dAnda = llega > 0 && llega < 1 ? 1 : 0;
    let pinchado = 0;
    let dSusto = 0;
    let dCorre = 0;
    let gime = 0;
    if (tr !== 'jardin') {
      erizo = r(t, ev.acerca - 0.2, 0.4);
      const gira = r(t, ev.vuelta - 0.5, 0.5);
      a = lerp(PZ_A, Math.PI, gira);
      const atras = tr === 'perro' ? r(t, ev.corre - 0.1, 0.9) * 0.15 : r(t, ev.ataca - 0.2, ev.clavan - ev.ataca + 0.2);
      p = [lerp(PZ[0], PZ_ATAQUE[0], atras), 0, PZ[2]];
      camina = (gira > 0 && gira < 1) || (atras > 0 && atras < 1) ? 1 : 0;
      olf = 0;
      if (tr === 'ataque') {
        const rebota = r(t, ev.clavan + 0.05, 0.4);
        p = [p[0] - rebota * 0.15, 0, p[2]];
        pinchado = r(t, ev.clavan - 0.05, 0.15);
        dSusto = r(t, ev.clavan - 0.05, 0.2);
        gime = ventana(t, ev.clavan, ev.perro2 + 0.4, 0.15);
        const huye = r(t, ev.perro2 + 0.4, 1.0);
        da = lerp(Math.PI, 0, r(t, ev.perro2 + 0.2, 0.4));
        dp = [PERRO_FIN[0] + huye * 2.6, 0, PERRO_FIN[2] - huye * 0.4];
        dCorre = huye > 0 && huye < 1 ? 1 : 0;
        dAnda = 0;
      }
    }
    pz = {p, a};
    perro = llega > 0 && dp[0] < 3.5 ? {p: dp, a: da} : undefined;
    plato = tr === 'jardin' ? r(t, ev.verduras - 0.3, 0.3) : 1;
    cosas = (
      <>
        <group position={p} rotation={[0, a, 0]}>
          <Puercoespin t={t} camina={camina} erizo={erizo} faltan={faltan} crece={crece} olfatea={olf} sacude={tr !== 'jardin' ? erizo * 0.5 : 0} />
        </group>
        {perro && (
          <group position={dp} rotation={[0, da, 0]}>
            <Perro t={t} anda={dAnda} olfatea={tr === 'perro' && llega >= 1 ? 1 : 0} pinchado={pinchado} susto={dSusto} corre={dCorre} gime={gime} cola={dSusto > 0.5 ? 0 : 1} />
          </group>
        )}
        {tr === 'ataque' && t > ev.sueltan - 0.1 && SUELTAS.map((s, i) => (
          <group key={i} position={[s[0], 0.012 + Math.max(0, 0.3 - (t - ev.sueltan) * 1.2) * (i + 1) * 0.5, s[2]]} rotation={[0, i * 1.3 + 0.4, 0]}>
            <PuaSuelta />
          </group>
        ))}
      </>
    );
    const solo = puntosPz(PZ, PZ_A);
    const conPlato = [...solo, ...puntosCaja(PLATO, 0.35, 0.15, 0.35)];
    const duo = [...puntosPz(PZ_ATAQUE, Math.PI, 1), ...puntosPz(PZ, PZ_A), ...puntosPerro(PERRO_FIN, Math.PI)];
    if (tr === 'jardin') cam = poseCamara(t, [enc(ev.pones - 0.3, [...solo, ...puntosCaja(JAULA_P, JW + 0.1, JH + 0.1, JD + 0.1, 0.3)], 0.2, 0.25, 38), enc(ev.verduras - 0.5, conPlato, PZ_A + 0.95, 0.3, 36)], 0.7);
    else if (tr === 'perro') cam = poseCamara(t, [enc(ev.pero1 - 0.15, [...conPlato, ...puntosPerro(PERRO_FIN, Math.PI)], 0.25, 0.22, 38), enc(ev.vuelta - 0.5, duo, 0.15, 0.2, 38)], 0.7);
    else
      cam = poseCamara(
        t,
        [
          enc(ev.es1, duo, 0.15, 0.2, 38),
          enc(ev.lanza - 0.3, puntosPz(PZ, Math.PI, 1), -0.6, 0.25, 34),
          enc(ev.ataca - 0.4, duo, 0.35, 0.18, 38),
          enc(ev.quedan - 0.3, [...puntosPerro(PERRO_FIN, Math.PI), ...puntosPz(PZ_ATAQUE, Math.PI, 1)], -0.35, 0.15, 36),
          enc(ev.perro2 + 0.3, [...puntosPz(PZ_ATAQUE, Math.PI, 1), ...SUELTAS.map((s) => s as V3), [PERRO_FIN[0] + 2.0, 0.6, PERRO_FIN[2]] as V3], 0.25, 0.2, 38),
          enc(ev.ese - 0.3, [...puntosPz([PZ_ATAQUE[0] - 0.15, 0, PZ[2]], Math.PI, 1), ...SUELTAS], -0.5, 0.2, 34),
        ],
        0.6,
      );
  } else if (tr === 'noche') {
    luz = <LucesSuaves area={6} centro={[0, 0.5, 0.4]} dir={[0.3, 1, 0.8]} sol={0.45} cielo={0.55} tono="#8fa0ff" />;
    const enoja = Math.max(ventana(t, ev.pero2, ev.es2, 0.3), ventana(t, ev.enoja - 0.4, ev.esa, 0.3));
    const sac = Math.max(ventana(t, ev.maracas - 0.6, ev.es2 + 0.2, 0.2), ventana(t, ev.sacude - 0.2, ev.acerques + 0.3, 0.2));
    pz = {p: PZ_NOCHE, a: PZ_NOCHE_A};
    const dLlega = ventana(t, ev.decir - 0.9, ev.alarma + 0.3, 0.6);
    const dRetro = r(t, ev.acerques - 0.3, 0.6);
    const dp: V3 = [lerp(2.6, 1.15, dLlega) + dRetro * 0.4, 0, 0.75];
    perro = dLlega > 0.01 ? {p: dp, a: Math.PI} : undefined;
    cosas = (
      <>
        <group position={PZ_NOCHE} rotation={[0, PZ_NOCHE_A, 0]}>
          <Puercoespin t={t} erizo={enoja} sacude={sac} faltan={faltan} crece={crece} />
        </group>
        {perro && (
          <group position={dp} rotation={[0, Math.PI, 0]}>
            <Perro t={t} anda={dLlega > 0 && dLlega < 1 ? 1 : dRetro > 0 && dRetro < 1 ? 1 : 0} susto={dRetro} venda cola={0.3} />
          </group>
        )}
        {SUELTAS.map((s, i) => (
          <group key={i} position={[s[0], 0.012, s[2]]} rotation={[0, i * 1.3 + 0.4, 0]}>
            <PuaSuelta />
          </group>
        ))}
      </>
    );
    const solo = puntosPz(PZ_NOCHE, PZ_NOCHE_A, 1);
    cam = poseCamara(
      t,
      [
        enc(ev.pero2 - 0.15, solo, PZ_NOCHE_A + 0.7, 0.3, 38),
        enc(ev.es2, solo, PZ_NOCHE_A - 0.6, 0.25, 34),
        enc(ev.sacude - 0.3, solo, PZ_NOCHE_A - 0.3, 0.2, 34),
        enc(ev.decir - 0.6, [...solo, ...puntosPerro([1.2, 0, 0.75], Math.PI)], 0.2, 0.2, 38),
        enc(ev.esa - 0.3, solo, PZ_NOCHE_A + 0.6, 0.25, 34),
      ],
      0.6,
    );
  } else if (tr === 'hueso' || tr === 'dientes') {
    const roe = tr === 'hueso' ? r(t, ev.pero3 - 0.1, 0.3) : Math.max(ventana(t, ev.roe - 0.2, ev.calcio + 0.6, 0.2), ventana(t, ev.afila - 0.2, ev.crecer1 + 0.4, 0.2));
    const come = tr === 'dientes' ? ventana(t, ev.come - 0.2, ev.roe - 0.3, 0.2) : 0;
    const dientes = tr === 'dientes' ? 1 + r(t, ev.nunca - 0.2, 1.0) * 0.6 * (1 - r(t, ev.pero5 - 0.6, 0.4)) : 1;
    pz = {p: PZ_HUESO, a: PZ_HUESO_A};
    perro = tr === 'hueso' ? {p: PERRO_HUESO, a: 0.3} : undefined;
    const comida = frente(PZ_HUESO, PZ_HUESO_A, 0.5);
    cosas = (
      <>
        <group position={PZ_HUESO} rotation={[0, PZ_HUESO_A, 0]}>
          <Puercoespin t={t} roe={Math.max(roe, come)} dientes={dientes} faltan={faltan} crece={crece} />
        </group>
        <group position={[...frente(PZ_HUESO, PZ_HUESO_A, 0.47, 0.02)] as V3} rotation={[0, PZ_HUESO_A + 0.6, Math.sin(t * 16) * 0.05 * roe]}>
          <Hueso mordido={tr === 'dientes' ? r(t, ev.roe, 3) * 0.5 : r(t, ev.royendo, 2.5) * 0.3} />
        </group>
        {tr === 'dientes' && (
          <group position={[comida[0] + 0.1, 0, comida[2] + 0.05]} rotation={[0, PZ_HUESO_A, 0]}>
            <Comida raiz={r(t, ev.raices - 0.25, 0.25) * (1 - r(t, ev.roe - 0.4, 0.3))} fruta={r(t, ev.frutas - 0.25, 0.25) * (1 - r(t, ev.roe - 0.4, 0.3))} corteza={r(t, ev.cortezas - 0.25, 0.25) * (1 - r(t, ev.roe - 0.4, 0.3))} />
          </group>
        )}
        {tr === 'hueso' && (
          <group position={PERRO_HUESO} rotation={[0, 0.3, 0]}>
            <Perro t={t} venda cola={0.2} susto={0.3} />
          </group>
        )}
      </>
    );
    const solo = puntosPz(PZ_HUESO, PZ_HUESO_A);
    const conPerro = [...solo, ...puntosPerro(PERRO_HUESO, 0.3)];
    cam =
      tr === 'hueso'
        ? poseCamara(t, [enc(ev.pero3 - 0.15, conPerro, 0.25, 0.22, 38), enc(ev.hueso - 0.4, conPerro, 0.1, 0.2, 36)], 0.7)
        : poseCamara(
            t,
            [
              enc(ev.es3, [...solo, ...puntosCaja(comida, 0.4, 0.12, 0.5)], PZ_HUESO_A + 0.9, 0.3, 36),
              enc(ev.roe - 0.3, solo, PZ_HUESO_A + 1.1, 0.15, 34),
              enc(ev.afila - 0.4, solo, PZ_HUESO_A + 1.35, 0.1, 34),
            ],
            0.6,
          );
  } else if (tr === 'repuesto') {
    pz = {p: PZ, a: 0.2};
    const levanta = ventana(t, ev.caida - 0.3, ev.repuesto + 0.6, 0.3);
    cosas = (
      <>
        <group position={PZ} rotation={[0, 0.2, 0]}>
          <Puercoespin t={t} faltan={faltan} crece={crece} erizo={0.25} />
        </group>
        {crece > 0.02 &&
          crece < 0.98 &&
          PERDIDAS.map((i, k) => {
            const b = PUAS[i].base;
            const q = aMundo(PZ, 0.2, [b.x - 0.05, b.y + 0.18, b.z]);
            return <Sprite key={`b${k}`} tex={texEstrella()} pos={q} escala={[0.09, 0.09]} o={Math.sin(crece * Math.PI)} rot={t * 4 + k} />;
          })}
        {SUELTAS.map((s, i) => (
          <group key={i} position={[s[0], 0.012 + (i === 0 ? levanta * 0.25 : 0), s[2]]} rotation={[0, i * 1.3 + 0.4, i === 0 ? levanta * 0.6 : 0]}>
            <PuaSuelta />
          </group>
        ))}
      </>
    );
    const solo = puntosPz(PZ, 0.2);
    cam = poseCamara(
      t,
      [
        enc(ev.pero5 - 0.15, solo, -0.5, 0.45, 34),
        enc(ev.es4, [...solo, ...SUELTAS], 0.35, 0.35, 36),
        enc(ev.semanas - 0.4, solo, -0.35, 0.4, 34),
      ],
      0.7,
    );
  } else {
    // final: el tío de visita; el puercoespín camina hacia atrás y el tío sale corriendo
    const TIO_F: V3 = [-1.05, 0, 0.35];
    const atras = r(t, ev.tenle - 0.2, 1.6);
    const huye = r(t, ev.camine - 0.1, 1.4);
    const tio: V3 = [TIO_F[0] - huye * 1.1, 0, TIO_F[2]];
    const p: V3 = [lerp(0.55, -0.1, atras), 0, 0.8];
    pz = {p, a: 0};
    cosas = (
      <>
        <group position={tio} rotation={[0, lerp(0.2, -Math.PI / 2 + 0.3, r(t, ev.camine - 0.2, 0.3)), 0]}>
          <TioViaje t={t} traje="safari" anda={huye > 0 && huye < 1 ? 1 : 0} corre={huye > 0 && huye < 1 ? 1 : 0} brazos={0} saluda={0} cubre={ventana(t, ev.miedo1 - 0.3, ev.tenle - 0.1, 0.25)} susto={r(t, ev.tenle - 0.3, 0.3)} />
        </group>
        <group position={p} rotation={[0, 0, 0]}>
          <Puercoespin t={t} camina={atras > 0 && atras < 1 ? 1 : 0} erizo={0.6} faltan={faltan} crece={crece} sacude={atras > 0 && atras < 1 ? 0.6 : 0} />
        </group>
      </>
    );
    cam = poseCamara(
      t,
      [
        enc(ev.asi2 - 0.1, [...puntosTio(TIO_F), ...puntosPz([0.55, 0, 0.8], 0)], 0.15, 0.15, 38),
        enc(ev.camine - 0.4, [...puntosTio([TIO_F[0] - 1.1, 0, TIO_F[2]]), ...puntosTio(TIO_F), ...puntosPz([-0.1, 0, 0.8], 0)], 0.15, 0.15, 40),
      ],
      0.8,
    );
  }
  return {cam, cosas, luz, jaula, plato, pz, perro};
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const {cam, cosas, luz, jaula, plato} = plano(t);
  const noche = deNoche(tr);
  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam, TELE)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      <PlanoPiso w={90} h={90} tex={texPasto2()} position={[0, -0.004, -10]} rotation={[-Math.PI / 2, 0, 0]} />
      <Patio t={t} pileta={false} marcas={[0, 0, 0]} />
      {noche && (
        <mesh position={[0, 3, -5.9]}>
          <planeGeometry args={[30, 10]} />
          <meshBasicMaterial color="#1e2a58" toneMapped={false} />
        </mesh>
      )}
      <group position={CASITA} rotation={[0, 0.35, 0]}>
        <CasitaPerro />
      </group>
      {/* cantero de flores */}
      {Array.from({length: 7}, (_, i) => (
        <group key={i} position={[-0.5 + i * 0.28, 0, -1.6 + rnd(i) * 0.15]}>
          <P geo={capsula(0.008, 0.25, 4)} color="#5a9a4a" position={[0, 0.13, 0]} linea={0} />
          <P geo={esf(0.05, 10)} color={['#e8584a', '#f2c84a', '#e88ac8'][i % 3]} position={[0, 0.28, 0]} />
        </group>
      ))}
      {jaula && (
        <group position={jaula.pos} rotation={[0, jaula.rot, 0]}>
          <JaulaAlambre puerta={jaula.puerta} />
        </group>
      )}
      {plato > 0.01 && (tr === 'jardin' || tr === 'perro' || tr === 'ataque' || tr === 'noche') && (
        <group position={PLATO} scale={1}>
          <PlatoVerduras n={tr === 'jardin' ? plato : 1} />
        </group>
      )}
      {cosas}
      <Efectos3D t={t} tr={tr} />
    </ConAcabado>
  );
};

const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr === 'tio')
    return (
      <>
        {[0.4, 0.95, 1.5, 2.05].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.6, TIO_FIN[0], r(s, 0, 2.4)) + (i % 2 ? 0.15 : -0.15), 0, TIO_FIN[2]]} n={4} radio={0.12} color="#e8f0d4" />
        ))}
      </>
    );
  if (tr === 'perro')
    return (
      <>
        <Polvo t={t} t0={ev.perro1 - 0.2} pos={[2.2, 0, PERRO_FIN[2]]} n={5} radio={0.15} color="#e8f0d4" />
        <Polvo t={t} t0={ev.corre} pos={[PZ[0] - 0.2, 0, PZ[2]]} n={6} radio={0.2} color="#e8f0d4" />
      </>
    );
  if (tr === 'ataque')
    return (
      <>
        <Polvo t={t} t0={ev.ataca} pos={[PZ[0] + 0.1, 0, PZ[2]]} n={7} radio={0.25} color="#e8f0d4" />
        <Polvo t={t} t0={ev.clavan - 0.05} pos={[0.65, 0.1, PZ[2]]} n={9} radio={0.3} color="#ffffff" />
        <Polvo t={t} t0={ev.perro2 + 0.45} pos={[PERRO_FIN[0] + 0.3, 0, PERRO_FIN[2]]} n={8} radio={0.3} color="#e8f0d4" />
      </>
    );
  if (tr === 'final') return <Polvo t={t} t0={ev.camine} pos={[-1.2, 0, 0.35]} n={8} radio={0.3} color="#e8f0d4" />;
  return null;
};

// ---------- capa 2D ----------
const SubChico = crearSubtituloChico(datos);
const enPantalla = (t: number, t0: number, t1: number, local: V3): [number, number] | null => {
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const pl = plano(t);
  if (!pl.pz) return null;
  return proyectar(pl.cam, aMundo(pl.pz.p, pl.pz.a, local), TELE);
};
const enPantallaPerro = (t: number, local: V3): [number, number] | null => {
  const pl = plano(t);
  if (!pl.perro) return null;
  return proyectar(pl.cam, aMundo(pl.perro.p, pl.perro.a, local), TELE);
};
const Fijo: React.FC<{t: number; t0: number; local: V3; perro?: boolean; hijo: (x: number, y: number) => React.ReactNode}> = ({t, t0, local, perro, hijo}) => {
  if (t < t0 - 0.05 || t > t0 + 1.5) return null;
  const q = perro ? enPantallaPerro(t0, local) : enPantalla(t0, t0, t0, local);
  if (!q) return null;
  return <>{hijo(q[0], q[1])}</>;
};
/** Lupa con las púas huecas de la cola. */
const LupaHuecas: React.FC<{t: number}> = ({t}) => {
  const t0 = ev.cola - 0.2;
  const t1 = ev.enoja - 0.3;
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  return (
    <Lupa t={t} t0={t0} t1={t1} x={540} y={400} r={240} punta={enPantalla(t, t0, t1, [-0.42, 0.3, 0])}>
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`rotate(${-35 + k * 25} 100 175)`}>
          <rect x={86} y={40} width={28} height={112} rx={6} fill="#f4efe4" stroke="#16171c" strokeWidth={4} />
          <ellipse cx={100} cy={42} rx={14} ry={7} fill="#3a2a24" stroke="#16171c" strokeWidth={3} />
          <rect x={95} y={52} width={10} height={86} fill="#d8d0c0" opacity={0.7} />
        </g>
      ))}
      <text x={100} y={178} textAnchor="middle" fontSize={26} fontWeight={900} fontFamily="sans-serif" fill="#1f6fd6">huecas</text>
    </Lupa>
  );
};
/** Lupa con los dientes naranjas: se afilan y crecen. */
const LupaDientes: React.FC<{t: number}> = ({t}) => {
  const t0 = ev.afila - 0.25;
  const t1 = ev.crecer1 + 0.4;
  if (t < t0 - 0.05 || t > t1 + 0.3) return null;
  const crece = r(t, ev.nunca - 0.2, 1.0);
  const L = lerp(70, 105, crece);
  const lima = ventana(t, ev.afila - 0.1, ev.dientes + 0.5, 0.15) * Math.sin(t * 30);
  return (
    <Lupa t={t} t0={t0} t1={t1} x={540} y={400} r={240} punta={enPantalla(t, t0, t1, [0.44, 0.13, 0])}>
      <ellipse cx={100} cy={40} rx={100} ry={70} fill="#3a3430" />
      <ellipse cx={100} cy={70} rx={60} ry={30} fill="#2a2624" />
      {[-1, 1].map((s) => (
        <rect key={s} x={100 + s * 17 - 15} y={78} width={30} height={L} rx={7} fill="#f09a2a" stroke="#16171c" strokeWidth={4} />
      ))}
      <line x1={70 + lima * 4} y1={78 + L - 6} x2={130 + lima * 4} y2={78 + L - 6} stroke="#ffffff" strokeWidth={3} opacity={Math.abs(lima)} />
      <g>
        <line x1={150} y1={80} x2={150} y2={78 + L} stroke="#d8402e" strokeWidth={5} />
        <line x1={140} y1={80} x2={160} y2={80} stroke="#d8402e" strokeWidth={5} />
        <line x1={140} y1={78 + L} x2={160} y2={78 + L} stroke="#d8402e" strokeWidth={5} />
      </g>
    </Lupa>
  );
};

const PuercoespinBase: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = deNoche(tr) ? 'linear-gradient(#1e2a58, #3a4a80 70%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  const fin = DURACION_PUERCOESPIN;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 160, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.55 * ventana(t, ev.pero2 - 0.2, ev.pero3 - 0.15, 0.4)} color="rgba(40,60,170,0.95)" />
      <Papel />
      {/* llegada */}
      <Globo t={t} t0={ev.cresta - 0.05} t1={ev.suena - 0.3} x={540} y={340} texto="cresta de pelos duros" size={50} punta={enPantalla(t, ev.cresta - 0.05, ev.suena, [0.12, 0.5, 0])} />
      <Ondas t={t} t0={ev.suena - 0.1} t1={ev.felicidades - 0.2} x={proyPz(t, ev.suena, [-0.35, 0.3, 0])[0]} y={proyPz(t, ev.suena, [-0.35, 0.3, 0])[1]} r={150} />
      <Globo t={t} t0={ev.sonajero - 0.2} t1={ev.felicidades - 0.3} x={540} y={340} texto="suena como sonajero" size={50} />
      {/* perro y ataque */}
      <LineasVel t={t} t0={ev.corre - 0.1} t1={ev.es1} y={proyPz(t, ev.corre, [0, 0.3, 0])[1]} alto={300} dir={-1} />
      <Globo t={t} t0={ev.lanza - 0.3} t1={ev.ataca - 0.3} x={540} y={340} texto="no lanza las púas" color="#d8402e" />
      <Fijo t={t} t0={ev.lanza - 0.1} local={[-0.1, 0.75, 0]} hijo={(x, y) => <Tacha t={t} t0={ev.lanza - 0.1} t1={ev.ataca - 0.35} x={x} y={y} r={90} />} />
      <LineasVel t={t} t0={ev.ataca - 0.1} t1={ev.clavan} y={proyPz(t, ev.ataca + 0.4, [0, 0.3, 0])[1]} alto={300} dir={-1} />
      <Fijo t={t} t0={ev.clavan - 0.05} local={[-0.5, 0.3, 0]} hijo={(x, y) => <Impacto t={t} t0={ev.clavan - 0.05} x={x} y={y} r={140} color="#fff4a0" />} />
      <Fijo t={t} t0={ev.clavan + 0.1} perro local={[0.5, 0.55, 0]} hijo={(x, y) => <Auch t={t} t0={ev.clavan + 0.1} t1={ev.sueltan + 0.5} x={Math.min(820, x + 80)} y={y - 260} texto="¡AUCH!" size={90} />} />
      <Globo t={t} t0={ev.sueltan - 0.2} t1={ev.quedan - 0.3} x={540} y={340} texto="se sueltan de su piel" size={50} />
      <Fijo t={t} t0={ev.quedan - 0.1} perro local={[0.62, 0.52, 0]} hijo={(x, y) => <Impacto t={t} t0={ev.quedan - 0.1} x={x} y={y} r={90} color="#ffb0a0" />} />
      <LineasVel t={t} t0={ev.perro2 + 0.4} t1={ev.ese - 0.2} y={900} alto={300} dir={1} />
      <Rotulo t={t} t0={ev.ese - 0.05} t1={ev.pero2 - 0.35} chico="su" grande="ataque" />
      {/* noche: maracas y alarma */}
      <Ondas t={t} t0={ev.maracas - 0.5} t1={ev.es2} x={proyPz(t, ev.maracas, [-0.42, 0.3, 0])[0]} y={proyPz(t, ev.maracas, [-0.42, 0.3, 0])[1]} r={170} color="#fff4a0" />
      <LupaHuecas t={t} />
      <Ondas t={t} t0={ev.sacude - 0.1} t1={ev.acerques + 0.2} x={proyPz(t, ev.cascabel, [-0.42, 0.3, 0])[0]} y={proyPz(t, ev.cascabel, [-0.42, 0.3, 0])[1]} r={170} color="#fff4a0" />
      <Globo t={t} t0={ev.decir - 0.1} t1={ev.esa - 0.3} x={540} y={340} texto="¡no te acerques!" color="#d8402e" />
      <Rotulo t={t} t0={ev.esa - 0.05} t1={ev.pero3 - 0.35} chico="su" grande="alarma" />
      {/* hueso, comida y dientes */}
      <Globo t={t} t0={ev.raices - 0.2} t1={ev.frutas - 0.15} x={540} y={340} texto="raíces" />
      <Globo t={t} t0={ev.frutas - 0.1} t1={ev.cortezas - 0.15} x={540} y={340} texto="frutas" />
      <Globo t={t} t0={ev.cortezas - 0.1} t1={ev.roe - 0.4} x={540} y={340} texto="cortezas" />
      <Globo t={t} t0={ev.calcio - 0.2} t1={ev.afila - 0.4} x={540} y={340} texto="calcio para las púas" size={50} />
      <LupaDientes t={t} />
      {/* repuesto */}
      <Globo t={t} t0={ev.pierde - 0.2} t1={ev.es4 - 0.1} x={540} y={340} texto="vuelven a crecer" color="#2a8a4a" punta={enPantalla(t, ev.pierde - 0.2, ev.es4, [-0.12, 0.55, 0.1])} />
      <Globo t={t} t0={ev.caida - 0.3} t1={ev.repuesto - 0.3} x={540} y={340} texto="no es una herida" punta={puntoMundo(t, ev.caida - 0.3, ev.repuesto, [SUELTAS[0][0], 0.06, SUELTAS[0][2]])} />
      <Globo t={t} t0={ev.repuesto - 0.15} t1={ev.semanas - 0.4} x={540} y={340} texto="es un repuesto" color="#2a8a4a" />
      <Globo t={t} t0={ev.semanas - 0.3} t1={ev.asi2 - 0.3} x={540} y={340} texto="en pocas semanas" />
      {/* final */}
      <Fijo t={t} t0={ev.dispare - 0.1} local={[-0.05, 0.75, 0]} hijo={(x, y) => <Tacha t={t} t0={ev.dispare - 0.1} t1={ev.tenle - 0.3} x={x} y={y} r={90} />} />
      <LineasVel t={t} t0={ev.camine - 0.1} t1={fin} y={proyPz(t, ev.camine, [0, 0.3, 0])[1]} alto={260} dir={1} />
      <Rotulo t={t} t0={ev.atras2 - 0.5} t1={fin} chico="camina hacia" grande="atrás" color="#d8402e" top={1420} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.nombre - 0.05} t1={ev.pones - 0.4} chico="un" grande="puercoespín" top={300} />
      <Audio src={staticFile('puercoespin/voz.wav')} />
      <Audio src={staticFile('puercoespin/musica.wav')} />
      <Audio src={staticFile('puercoespin/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
/** Punto del mundo en pantalla (para flechas a cosas sueltas). */
const puntoMundo = (t: number, t0: number, t1: number, v: V3): [number, number] | null => (t < t0 - 0.05 || t > t1 + 0.3 ? null : proyectar(plano(t).cam, v, TELE));
/** Proyección fija (tomada en el instante t0) de un punto del puercoespín. */
const proyPz = (t: number, t0: number, local: V3): [number, number] => {
  void t;
  const pl = plano(t0);
  if (!pl.pz) return [540, 900];
  return proyectar(pl.cam, aMundo(pl.pz.p, pl.pz.a, local), TELE);
};
export const PuercoespinIlustrado: React.FC = () => <PuercoespinBase />;
