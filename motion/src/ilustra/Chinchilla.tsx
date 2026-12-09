import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/chinchilla.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, gradienteSuave, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, cajaR, capsula, texArena, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_CHINCHILLA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  chile: T('chile'),
  bolita: T('bolita'),
  gris: T('gris'),
  suavecito: T('suavecito'),
  orejas: T('orejas'),
  redondas: T('redondas'),
  cola: T('cola'),
  ardilla: T('ardilla'),
  felicidades: T('felicidades'),
  chinchilla1: T('chinchilla', 1),
  metes: T('metes'),
  jaula: T('jaula'),
  sala: T('sala'),
  banas: T('bañas'),
  champu: T('champú'),
  listo: T('listo'),
  pero1: T('pero', 1),
  dias: T('días'),
  manchas: T('manchas'),
  peladas: T('peladas'),
  huele: T('huele'),
  humedad: T('humedad'),
  es1: T('es', 1),
  denso: T('denso'),
  tierra: T('tierra'),
  cada: T('cada'),
  poro: T('poro'),
  salen2: T('salen', 2),
  cincuenta: T('50'),
  pelos: T('pelos'),
  agua2: T('agua', 2),
  atrapada: T('atrapada'),
  hongos: T('hongos'),
  por: T('por'),
  agua3: T('agua', 3),
  revuelca: T('revuelca'),
  polvo: T('polvo'),
  ceniza: T('ceniza'),
  volcan: T('volcán'),
  bano: T('baño'),
  pero2: T('pero', 2),
  verano: T('verano'),
  tirada: T('tirada'),
  respirando: T('respirando'),
  es2: T('viene') - 0.24,
  alto: T('alto'),
  andes: T('andes'),
  frio: T('frío'),
  abrigo: T('abrigo'),
  pasando: T('pasando'),
  veinticinco: T('25'),
  grados: T('grados'),
  morir: T('morir'),
  calor: T('calor'),
  necesita1: T('necesita', 1),
  fresco: T('fresco'),
  clima: T('clima'),
  pero3: T('pero', 3),
  agarras: T('agarras'),
  queda: T('queda', 2),
  mechon: T('mechón'),
  mano: T('mano'),
  es3: T('zorro') - 0.6,
  zorro: T('zorro'),
  atrapa: T('atrapa'),
  suelta: T('suelta'),
  escapa: T('escapa'),
  enferma: T('enferma'),
  asusto: T('asustó'),
  pero4: T('pero', 4),
  muerde: T('muerde'),
  barrotes: T('barrotes'),
  cables: T('cables'),
  muebles: T('muebles'),
  es4: T('dientes') - 0.37,
  dientes: T('dientes'),
  crecer: T('crecer'),
  heno: T('heno'),
  ramitas: T('ramitas'),
  gastarlos: T('gastarlos'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  preparate: T('prepárate'),
  quince: T('15'),
  anos: T('años'),
};

type V3 = [number, number, number];
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.round(cl(k) * 10) / 10).getHexString();
const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const arcoP = (a: V3, b: V3, u: number, alto: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * alto, lerp(a[2], b[2], u)];
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- chinchilla ----------
const GRIS = '#a9b2bd';
const GRIS2 = '#87909c';
const CREMA = '#f3efe7';
const ROSA = '#f2a6a2';
const PIEL = '#f6c9c0';
const DIENTE = '#f0a030';

const geoColaCh = G('chCola', () =>
  tuboAhusado(
    [new THREE.Vector3(-0.3, 0.2, 0), new THREE.Vector3(-0.5, 0.26, 0), new THREE.Vector3(-0.64, 0.44, 0), new THREE.Vector3(-0.62, 0.66, 0), new THREE.Vector3(-0.5, 0.8, 0)],
    (u) => 0.05 + 0.08 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.85),
    48,
    18,
  ),
);
/** Punto de la superficie del cuerpo (elipsoide) por ángulos: th desde arriba, ph alrededor. */
const CUERPO_C: V3 = [-0.04, 0.36, 0];
const CUERPO_R: V3 = [0.38, 0.34, 0.3];
const enCuerpo = (th: number, ph: number, k = 0.96): V3 => [
  CUERPO_C[0] + CUERPO_R[0] * Math.sin(th) * Math.cos(ph) * k,
  CUERPO_C[1] + CUERPO_R[1] * Math.cos(th) * k,
  CUERPO_C[2] + CUERPO_R[2] * Math.sin(th) * Math.sin(ph) * k,
];
const MANCHAS: [number, number, number][] = [
  [0.9, 1.7, 0.085],
  [1.4, 2.4, 0.07],
  [0.75, -1.5, 0.08],
  [1.35, -2.2, 0.07],
  [0.5, 2.9, 0.06],
  [1.5, 1.1, 0.06],
];

const COLA_PUFF: [number, number, number][] = [
  [-0.52, 0.3, 0.09],
  [-0.64, 0.42, 0.1],
  [-0.7, 0.56, 0.1],
  [-0.66, 0.7, 0.09],
  [-0.56, 0.36, 0.07],
  [-0.6, 0.62, 0.075],
];
export type EstadoCh = {
  mira?: number;
  alza?: number;
  anda?: number;
  mojado?: number;
  pelado?: number;
  hongos?: number;
  calva?: number;
  jadea?: number;
  tirada?: number;
  roe?: number;
  dientes?: number;
  polvo?: number;
  calor?: number;
  tiembla?: number;
  chilla?: number;
  esponja?: number;
  orejas?: number;
  cola?: number;
};

/** Chinchilla mirando a +X, largo ~1, apoyada en y=0. */
export const Chinchilla: React.FC<{t: number; e?: EstadoCh}> = ({t, e = {}}) => {
  const {mira = 0, alza = 0, anda = 0, mojado = 0, pelado = 0, hongos = 0, calva = 0, jadea = 0, tirada = 0, roe = 0, dientes = 1, polvo = 0, calor = 0, tiembla = 0, chilla = 0, esponja = 0, orejas = 0, cola = 0} = e;
  let base = mezcla(GRIS, '#6c7580', mojado);
  base = mezcla(base, '#c4c6c8', polvo);
  base = mezcla(base, '#e3948a', calor * 0.7);
  const oscuro = mezcla(mezcla(GRIS2, '#59616c', mojado), '#d67a6e', calor * 0.6);
  const crema = mezcla(CREMA, '#c9c6c0', mojado);
  const flaco = 1 - 0.16 * mojado + 0.08 * esponja;
  const temb = tiembla * Math.sin(t * 55) * 0.012;
  const resp = Math.sin(t * (jadea > 0.05 ? 18 : 2.6)) * (0.01 + jadea * 0.035);
  const bote = anda * Math.abs(Math.sin(t * 11)) * 0.12;
  const pata = (f: number) => Math.sin(t * 11 + f) * 0.6 * anda;
  const nod = roe * Math.sin(t * 34) * 0.1;
  const boca = Math.max(chilla, jadea * (0.5 + 0.5 * Math.abs(Math.sin(t * 18))), roe * 0.6);
  const ojoCerrado = jadea > 0.5 ? 0.5 : 1;
  return (
    <group position={[temb, bote, 0]}>
      <group position={[0, 0.34 - tirada * 0.06, 0]} rotation={[tirada * 1.38, 0, 0]}>
        <group position={[0, -0.34, 0]}>
          {/* cuerpo */}
          <P geo={esf(1, 40)} color={base} position={CUERPO_C} scale={[CUERPO_R[0] * flaco, CUERPO_R[1] * (1 + resp), CUERPO_R[2] * flaco]} />
          <P geo={esf(1, 32)} color={crema} position={[0.12, 0.3, 0]} scale={[0.26 * flaco, 0.26 * (1 + resp), 0.25 * flaco]} silueta={0} linea={0} />
          {/* lomo esponjoso */}
          {[0, 1, 2].map((i) => (
            <P key={i} geo={esf(1, 24)} color={base} position={[-0.2 + i * 0.12, 0.6 - i * 0.02, 0]} scale={[0.17 * flaco, 0.12, 0.2 * flaco]} silueta={0} linea={0} />
          ))}
          {/* ancas */}
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(1, 28)} color={base} position={[-0.14, 0.25, s * 0.16 * flaco]} scale={[0.22 * flaco, 0.2, 0.16 * flaco]} />
          ))}
          {/* manchas peladas + hongos */}
          {pelado > 0.02 &&
            MANCHAS.map(([th, ph, rr], i) => {
              const p = enCuerpo(th, ph, 0.93 * flaco);
              return (
                <group key={i}>
                  <P geo={esf(rr, 18)} color={PIEL} position={p} scale={pelado} silueta={0.6} linea={0} sombra={false} />
                  {hongos > 0.02 &&
                    [0, 1, 2, 3].map((k) => {
                      const a = (k / 4) * Math.PI * 2 + i;
                      const q = enCuerpo(th + Math.cos(a) * 0.22, ph + Math.sin(a) * 0.28, 0.97 * flaco);
                      return <P key={k} geo={esf(0.03, 10)} color={k % 2 ? '#8fb85a' : '#6f9a45'} position={q} scale={hongos * (0.8 + 0.4 * rnd(i * 7 + k))} silueta={0.5} linea={0} sombra={false} />;
                    })}
                </group>
              );
            })}
          {calva > 0.02 && <P geo={esf(0.11, 18)} color={PIEL} position={enCuerpo(0.55, 1.5, 0.95 * flaco)} scale={[calva, calva * 0.8, calva]} silueta={0.6} linea={0} sombra={false} />}
          {/* patas traseras */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.02, 0.05, s * 0.18 * flaco]} rotation={[0, 0, pata(s > 0 ? Math.PI : 0)]}>
              <P geo={capsula(0.045, 0.14, 12)} color={crema} position={[0.03, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} />
            </group>
          ))}
          {/* cola de ardilla */}
          <group position={[-0.3, 0.2, 0]} rotation={[Math.sin(t * 2.4) * 0.12 + cola * Math.sin(t * 14) * 0.35, 0, -tirada * 0.6]}>
            <group position={[0.3, -0.2, 0]}>
              <P geo={geoColaCh} color={oscuro} scale={[1, 1, 1 - mojado * 0.35]} />
              <P geo={esf(0.06, 16)} color={oscuro} position={[-0.5, 0.8, 0]} scale={[1, 1, 1 - mojado * 0.35]} />
              {COLA_PUFF.map(([x, y, rr], i) => (
                <P key={i} geo={esf(rr, 16)} color={i % 2 ? oscuro : base} position={[x, y, 0]} scale={[1, 1, (1 - mojado * 0.45) * 0.85]} silueta={i < 4 ? 1 : 0} linea={0} />
              ))}
            </group>
          </group>
          {/* patitas delanteras */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.26, 0.16, s * 0.085]} rotation={[0, 0, pata(s > 0 ? 0 : Math.PI) + roe * 0.9]}>
              <P geo={capsula(0.03, 0.08, 10)} color={crema} position={[0, -0.06, 0]} />
            </group>
          ))}
        </group>
      </group>
      {/* cabeza */}
      <group position={[0.3 - tirada * 0.02, 0.6 + resp * 0.5 - tirada * 0.32, tirada * 0.2]} rotation={[tirada * 1.2, mira, alza + nod]}>
        <P geo={esf(0.27, 40)} color={base} scale={[1.02 * flaco, 0.94, 1.0 * flaco]} />
        {/* cachetes esponjosos */}
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.11, 20)} color={base} position={[0.08, -0.1, s * 0.17 * flaco]} silueta={0} linea={0} />
        ))}
        <P geo={esf(0.13, 24)} color={crema} position={[0.17, -0.09, 0]} scale={[1, 0.75, 1.1]} />
        <P geo={esf(0.03, 12)} color={ROSA} position={[0.295, -0.04, 0]} scale={[0.8, 0.8, 1.1]} />
        {/* boca */}
        {boca > 0.05 && <P geo={esf(0.035, 12)} color="#7a3036" position={[0.255, -0.14, 0]} scale={[0.6, boca, 1]} silueta={0} linea={0} />}
        {/* dientes naranjas */}
        {[-1, 1].map((s) => {
          const L = 0.06 * dientes;
          return <P key={s} geo={cajaR(0.022, 1, 0.026, 0.006)} color={DIENTE} position={[0.27, -0.125 - L / 2, s * 0.014]} scale={[1, L, 1]} linea={0} silueta={0.6} />;
        })}
        {/* bigotes */}
        {[-1, 1].map((s) =>
          [-1, 0, 1].map((k) => (
            <group key={`${s}${k}`} position={[0.24, -0.07, s * 0.06]} rotation={[s * 1.35, 0, -0.45 + k * 0.3]}>
              <P geo={capsula(0.0035, 0.3, 4)} color="#3a3436" position={[0, 0.15, 0]} linea={0} silueta={0} sombra={false} />
            </group>
          )),
        )}
        {/* ojos */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.15, 0.04, s * 0.15]} rotation={[0, s * -0.65, 0]}>
            <P geo={esf(0.062, 24)} color="#141114" scale={[0.7, ojoCerrado, 1]} silueta={0.7} />
            <P geo={esf(0.018, 10)} color="#ffffff" position={[0.035, 0.025, s * 0.005]} silueta={0} linea={0} sombra={false} />
            <P geo={esf(0.008, 8)} color="#ffffff" position={[0.04, -0.02, s * -0.012]} silueta={0} linea={0} sombra={false} />
          </group>
        ))}
        {/* orejas redondas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[-0.06, 0.2, s * 0.13]} rotation={[s * (0.42 + mojado * 0.5 + orejas * Math.sin(t * 16) * 0.15), s * 0.55, -0.25 - mojado * 0.4]}>
            <P geo={esf(0.17, 28)} color={base} position={[0, 0.13, 0]} scale={[0.3, 1, 0.9]} />
            <P geo={esf(0.17, 24)} color="#e7aaa8" position={[0.03, 0.13, 0]} scale={[0.15, 0.82, 0.72]} silueta={0} linea={0} />
          </group>
        ))}
      </group>
      {/* gotas si está mojada */}
      {mojado > 0.3 &&
        [0, 1, 2, 3, 4].map((i) => {
          const ph = (t * 1.1 + i * 0.21) % 1;
          return <P key={i} geo={esf(0.025, 8)} color="#7fc8f0" position={[-0.3 + i * 0.15, 0.25 - ph * 0.3, (i % 2 ? 1 : -1) * 0.27]} scale={[1, 1.4, 1]} linea={0} silueta={0.6} sombra={false} />;
        })}
    </group>
  );
};

// ---------- mechón de pelo ----------
const Mechon: React.FC<{o?: number}> = ({o = 1}) => (
  <group scale={o}>
    {Array.from({length: 7}, (_, i) => (
      <P key={i} geo={esf(0.022, 10)} color={i % 2 ? GRIS : '#c3c9d1'} position={[(rnd(i) - 0.5) * 0.05, (rnd(i + 3) - 0.5) * 0.03, (rnd(i + 6) - 0.5) * 0.05]} silueta={0.6} linea={0} />
    ))}
    {Array.from({length: 9}, (_, i) => (
      <group key={`h${i}`} rotation={[rnd(i + 9) * 3, rnd(i + 11) * 3, rnd(i + 13) * 3]}>
        <P geo={capsula(0.003, 0.07, 4)} color={GRIS2} position={[0, 0.035, 0]} linea={0} silueta={0} sombra={false} />
      </group>
    ))}
  </group>
);

// ---------- tío Claudio con poncho y chullo ----------
let _poncho: THREE.CanvasTexture | null = null;
const texPoncho = () =>
  (_poncho ??= canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = '#c63d2f';
      g.fillRect(0, 0, 256, 256);
      const banda = (y: number, h: number, c: string) => {
        g.fillStyle = c;
        g.fillRect(0, y, 256, h);
      };
      banda(40, 16, '#f2b632');
      banda(62, 6, '#2b2a33');
      banda(150, 10, '#2f6f8c');
      banda(166, 6, '#f6f0e0');
      banda(210, 18, '#f2b632');
      g.fillStyle = '#f6f0e0';
      for (let x = 0; x < 256; x += 32) {
        g.beginPath();
        g.moveTo(x, 110);
        g.lineTo(x + 16, 92);
        g.lineTo(x + 32, 110);
        g.lineTo(x + 16, 128);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#2b2a33';
      for (let x = 0; x < 256; x += 32) {
        g.beginPath();
        g.arc(x + 16, 110, 5, 0, Math.PI * 2);
        g.fill();
      }
    },
    [3, 1],
  ));
let _chullo: THREE.CanvasTexture | null = null;
const texChullo = () =>
  (_chullo ??= canvasTex(
    128,
    128,
    (g) => {
      g.fillStyle = '#2f6f8c';
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#f6f0e0';
      g.fillRect(0, 70, 128, 10);
      g.fillStyle = '#e0453a';
      for (let x = 0; x < 128; x += 16) {
        g.beginPath();
        g.moveTo(x, 100);
        g.lineTo(x + 8, 86);
        g.lineTo(x + 16, 100);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#f2b632';
      g.fillRect(0, 30, 128, 8);
    },
    [4, 1],
  ));
const PIEL_T = '#f0b694';
/** Posición local de la mano del tío (sin saludo), para poner cosas en sus manos. */
const manoTio = (brazos: number, junta: number, s: number): V3 => {
  const ox = -1.25 * brazos;
  const oz = s * (0.12 - 0.35 * junta);
  const L = 0.72;
  return [s * 0.37 + L * Math.sin(oz), 1.64 - L * Math.cos(oz) * Math.cos(ox), -L * Math.cos(oz) * Math.sin(ox)];
};
export const TioAndino: React.FC<{t: number; anda: number; brazos: number; saluda: number; junta?: number; nariz?: number; abanica?: number; canas?: number; mira?: number; baja?: number; frota?: number}> = ({
  t,
  anda,
  brazos,
  saluda,
  junta = 0,
  nariz = 0,
  abanica = 0,
  canas = 0,
  mira = 0,
  baja = 0,
  frota = 0,
}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const resp = Math.sin(t * 2.2) * 0.008;
  const PANT = '#4a4038';
  const MANGA = '#5a4a72';
  const bigote = mezcla('#4b3326', '#dcdcdc', canas);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color={PANT} position={[0, -0.43, 0]} />
          <P geo={cajaR(0.2, 0.15, 0.34, 0.06)} color="#5a3e2a" position={[0, -0.87, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.3, 0.4, 24)} color={MANGA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {/* poncho */}
        <P geo={G('poncho', () => new THREE.CylinderGeometry(0.29, 0.62, 0.66, 48, 1))} color="#ffffff" mapa={texPoncho()} position={[0, 1.37, 0]} scale={[1, 1, 0.82]} />
        {Array.from({length: 30}, (_, i) => {
          const a = (i / 30) * Math.PI * 2;
          return <P key={i} geo={cil(0.012, 0.008, 0.08, 5)} color="#f2b632" position={[Math.cos(a) * 0.6, 1.0, Math.sin(a) * 0.6 * 0.82]} linea={0} silueta={0.5} sombra={false} />;
        })}
        {/* bufanda */}
        <P geo={toro(0.17, 0.06)} color="#2f8c64" position={[0, 1.73, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={cajaR(0.1, 0.32, 0.04, 0.02)} color="#2f8c64" position={[0.1, 1.55, 0.25]} rotation={[0.15, 0, 0.08]} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          let ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          let oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * (0.12 - 0.35 * junta) + s * paso * 0.4 * (1 - brazos);
          if (frota > 0) oz += s * -0.05 * Math.sin(t * 20) * frota;
          if (s < 0 && nariz > 0) {
            ox = lerp(ox, -2.35, nariz);
            oz = lerp(oz, 0.62, nariz);
          }
          if (s > 0 && abanica > 0) {
            ox = lerp(ox, -2.1 + Math.sin(t * 15) * 0.12, abanica);
            oz = lerp(oz, -0.55 + Math.sin(t * 15) * 0.3, abanica);
          }
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + (oz - s * 0.12)]}>
              <P geo={capsula(0.085, 0.3)} color={MANGA} position={[0, -0.18, 0]} />
              <P geo={capsula(0.068, 0.26)} color={MANGA} position={[0, -0.5, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL_T} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0, 2.04, 0]} rotation={[baja * 0.35, mira, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL_T} scale={[1, 1.02, 0.96]} />
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color={bigote} position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.4} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color={bigote} position={[s * 0.1, 0.15, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* chullo */}
          <P geo={G('chullo', () => new THREE.SphereGeometry(0.318, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.46))} color="#ffffff" mapa={texChullo()} position={[0, 0.03, -0.01]} rotation={[-0.2, 0, 0]} />
          <P geo={toro(0.3, 0.03)} color="#f6f0e0" position={[0, 0.07, -0.02]} rotation={[Math.PI / 2 - 0.2, 0, 0]} linea={0} />
          <P geo={esf(0.075, 18)} color="#e0453a" position={[0, 0.36, -0.07]} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.27, -0.02, -0.02]} rotation={[0, 0, s * 0.12]}>
              <P geo={cajaR(0.05, 0.2, 0.16, 0.025)} color="#2f6f8c" position={[0, -0.08, 0]} />
              <P geo={capsula(0.012, 0.18, 6)} color="#f2b632" position={[0, -0.3, 0]} />
              <P geo={esf(0.04, 12)} color="#e0453a" position={[0, -0.42, 0]} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- transportadora ----------
const TR_L = 0.62;
const TR_H = 0.4;
const TR_D = 0.42;
const Transportadora: React.FC<{abre?: number}> = ({abre = 0}) => {
  const azul = '#4f9fd0';
  const crema = '#efe6d2';
  const e = 0.03;
  return (
    <group>
      {/* piso, techo, fondo y costados: caja hueca abierta adelante */}
      <P geo={cajaR(TR_L, e, TR_D, 0.012)} color={crema} position={[0, -TR_H / 2 + e / 2, 0]} />
      <P geo={cajaR(TR_L, TR_H * 0.18, TR_D, 0.04)} color={azul} position={[0, TR_H / 2 - TR_H * 0.09, 0]} />
      <P geo={cajaR(TR_L, TR_H, e, 0.012)} color={crema} position={[0, 0, -TR_D / 2 + e / 2]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={cajaR(e, TR_H * 0.55, TR_D, 0.012)} color={crema} position={[(s * (TR_L - e)) / 2, -TR_H * 0.225, 0]} />
          <P geo={cajaR(e, TR_H * 0.45, TR_D, 0.012)} color={azul} position={[(s * (TR_L - e)) / 2, TR_H * 0.225, 0]} />
          {[0, 1, 2].map((i) => (
            <P key={i} geo={capsula(0.012, 0.16, 6)} color="#263848" position={[s * (TR_L / 2 + 0.001), 0.06, (i - 1) * 0.1]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
          ))}
        </group>
      ))}
      <P geo={cajaR(TR_L + 0.02, 0.025, TR_D + 0.02, 0.01)} color="#2f5d7c" position={[0, TR_H * 0.05, 0]} linea={0} />
      {/* manija */}
      <P geo={G('manijaTr', () => new THREE.TorusGeometry(0.11, 0.018, 12, 32, Math.PI))} color="#2f5d7c" position={[0, TR_H / 2, 0]} />
      {/* marco del frente */}
      {[-1, 1].map((s) => (
        <P key={`fh${s}`} geo={cajaR(TR_L, 0.04, 0.03, 0.01)} color={s > 0 ? azul : crema} position={[0, s * (TR_H / 2 - 0.02), TR_D / 2 - 0.015]} />
      ))}
      {/* puerta de rejilla (bisagra a la izquierda) */}
      <group position={[-TR_L / 2 + 0.03, 0, TR_D / 2 + 0.005]} rotation={[0, -abre * 1.7, 0]}>
        <group position={[TR_L / 2 - 0.03, 0, 0]}>
          {[-1, 1].map((s) => (
            <P key={`h${s}`} geo={cajaR(TR_L - 0.06, 0.02, 0.02, 0.008)} color="#c8ccd4" position={[0, s * (TR_H / 2 - 0.05), 0]} linea={0} silueta={0.6} />
          ))}
          {[-1, 1].map((s) => (
            <P key={`v${s}`} geo={cajaR(0.02, TR_H - 0.1, 0.02, 0.008)} color="#c8ccd4" position={[s * (TR_L / 2 - 0.04), 0, 0]} linea={0} silueta={0.6} />
          ))}
          {Array.from({length: 8}, (_, i) => (
            <P key={i} geo={cil(0.005, 0.005, TR_H - 0.1, 6)} color="#d4d8de" position={[lerp(-TR_L / 2 + 0.08, TR_L / 2 - 0.08, i / 7), 0, 0]} linea={0} silueta={0.45} sombra={false} />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- sala: jaula y utilería ----------
const JAULA: V3 = [-0.35, 0, -1.55];
const JW = 0.74;
const JD = 0.46;
const JH = 0.7;
const JY = 0.46; // piso interior (mundo)
const PUERTA_X = 0.12;
const PUERTA_W = 0.26;
const PUERTA_H = 0.26;
type EstJaula = {puerta?: number; bano?: number; heno?: number; ramas?: number; mordida?: number; sol?: number};
const Barra: React.FC<{x: number; z: number; y0: number; y1: number}> = ({x, z, y0, y1}) => (
  <P geo={cil(0.0045, 0.0045, y1 - y0, 6)} color="#c9ced6" position={[x, (y0 + y1) / 2, z]} linea={0} silueta={0.45} sombra={false} />
);
const BanoPolvo: React.FC<{k: number}> = ({k}) =>
  k <= 0.01 ? null : (
    <group scale={k}>
      <P geo={G('banoPolvo', () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.19, 0), new THREE.Vector2(0.21, 0.13), new THREE.Vector2(0.2, 0.135), new THREE.Vector2(0.18, 0.012), new THREE.Vector2(0, 0.012)], 40))} color="#bfe3ef" opacity={0.55} linea={0.8} silueta={0} />
      <P geo={toro(0.205, 0.01)} color="#8fc3d8" position={[0, 0.132, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
      <P geo={cil(0.185, 0.18, 0.05, 36)} color="#d2cdc4" position={[0, 0.035, 0]} linea={0} silueta={0} />
      {Array.from({length: 10}, (_, i) => (
        <P key={i} geo={esf(0.025, 8)} color="#c4beb4" position={[(rnd(i) - 0.5) * 0.26, 0.06, (rnd(i + 4) - 0.5) * 0.26]} scale={[1.6, 0.5, 1.6]} linea={0} silueta={0} />
      ))}
    </group>
  );
const Heno: React.FC<{k: number; n?: number}> = ({k, n = 26}) =>
  k <= 0.01 ? null : (
    <group scale={k}>
      <P geo={esf(0.1, 16)} color="#d6b458" scale={[1.4, 0.45, 1]} silueta={0.6} />
      {Array.from({length: n}, (_, i) => (
        <group key={i} position={[(rnd(i) - 0.5) * 0.2, 0.03 + rnd(i + 2) * 0.03, (rnd(i + 5) - 0.5) * 0.14]} rotation={[rnd(i + 7) * 1.2 - 0.6, rnd(i + 8) * 3, Math.PI / 2 + rnd(i + 9) * 0.8 - 0.4]}>
          <P geo={capsula(0.005, 0.16, 4)} color={i % 3 ? '#e2c46a' : '#c9a548'} linea={0} silueta={0.4} sombra={false} />
        </group>
      ))}
    </group>
  );
const Ramitas: React.FC<{k: number}> = ({k}) =>
  k <= 0.01 ? null : (
    <group scale={k}>
      {[
        [0, 0, 0.3, 0.22],
        [0.05, 0.04, -0.4, 0.18],
        [-0.04, 0.02, 1.2, 0.2],
      ].map(([x, z, a, L], i) => (
        <group key={i} position={[x, 0.014, z]} rotation={[0, a, Math.PI / 2]}>
          <P geo={capsula(0.012, L, 6)} color={i % 2 ? '#8a5a36' : '#a06a40'} />
          <P geo={capsula(0.006, 0.05, 4)} color="#8a5a36" position={[0.015, L * 0.2, 0]} rotation={[0, 0, -0.8]} linea={0} />
        </group>
      ))}
    </group>
  );
const Jaula: React.FC<{e?: EstJaula}> = ({e = {}}) => {
  const {puerta = 0, bano = 0, heno = 0, ramas = 0, mordida = 0} = e;
  const y0 = JY;
  const y1 = JY + JH;
  const barras: React.ReactNode[] = [];
  const nx = 17;
  for (let i = 0; i < nx; i++) {
    const x = lerp(-JW / 2 + 0.02, JW / 2 - 0.02, i / (nx - 1));
    barras.push(<Barra key={`b${i}`} x={x} z={-JD / 2} y0={y0} y1={y1} />);
    const enPuerta = x > PUERTA_X - PUERTA_W / 2 && x < PUERTA_X + PUERTA_W / 2;
    const mord = i === nx - 3;
    if (enPuerta) barras.push(<Barra key={`f${i}`} x={x} z={JD / 2} y0={y0 + PUERTA_H + 0.02} y1={y1} />);
    else if (mord && mordida > 0) {
      barras.push(<Barra key={`f${i}`} x={x} z={JD / 2} y0={y0} y1={y0 + 0.17} />);
      barras.push(<Barra key={`g${i}`} x={x} z={JD / 2} y0={y0 + 0.25} y1={y1} />);
      barras.push(<P key={`m${i}`} geo={cil(0.0045, 0.0045, 0.08, 6)} color="#9aa0a8" position={[x + 0.012 * mordida, y0 + 0.21, JD / 2 + 0.02 * mordida]} rotation={[0.5 * mordida, 0, 0.6 * mordida]} linea={0} silueta={0.45} sombra={false} />);
    } else barras.push(<Barra key={`f${i}`} x={x} z={JD / 2} y0={y0} y1={y1} />);
  }
  const nz = 10;
  for (let i = 0; i < nz; i++) {
    const z = lerp(-JD / 2 + 0.02, JD / 2 - 0.02, i / (nz - 1));
    barras.push(<Barra key={`l${i}`} x={-JW / 2} z={z} y0={y0} y1={y1} />);
    barras.push(<Barra key={`r${i}`} x={JW / 2} z={z} y0={y0} y1={y1} />);
  }
  const marco = '#9aa3ad';
  return (
    <group position={JAULA}>
      {/* mueble de apoyo */}
      <P geo={cajaR(JW + 0.08, 0.38, JD + 0.06, 0.03)} color="#b98258" position={[0, 0.19, 0]} />
      {[-1, 1].map((s) => (
        <P key={s} geo={cajaR(JW / 2 - 0.04, 0.3, 0.01, 0.005)} color="#c99468" position={[s * (JW / 4 + 0.01), 0.19, JD / 2 + 0.035]} linea={0.6} />
      ))}
      {[-1, 1].map((s) => (
        <P key={`p${s}`} geo={esf(0.016, 10)} color="#e9d2a0" position={[s * 0.06, 0.2, JD / 2 + 0.045]} />
      ))}
      {/* bandeja y viruta */}
      <P geo={cajaR(JW + 0.04, 0.08, JD + 0.04, 0.02)} color="#e7dcc4" position={[0, 0.42, 0]} />
      <P geo={cajaR(JW - 0.02, 0.012, JD - 0.02, 0.004)} color="#ead29c" position={[0, JY + 0.002, 0]} linea={0} silueta={0} />
      {/* marco de alambre */}
      {[y0 + 0.005, y0 + JH / 2, y1].map((y, k) => (
        <group key={k}>
          {[-1, 1].map((s) => (
            <P key={`x${s}`} geo={cajaR(JW + 0.012, 0.014, 0.014, 0.005)} color={marco} position={[0, y, (s * JD) / 2]} linea={0} silueta={0.5} sombra={false} />
          ))}
          {[-1, 1].map((s) => (
            <P key={`z${s}`} geo={cajaR(0.014, 0.014, JD + 0.012, 0.005)} color={marco} position={[(s * JW) / 2, y, 0]} linea={0} silueta={0.5} sombra={false} />
          ))}
        </group>
      ))}
      {barras}
      {/* techo */}
      {Array.from({length: 9}, (_, i) => (
        <P key={`t${i}`} geo={cil(0.0045, 0.0045, JW, 6)} color="#c9ced6" position={[0, y1, lerp(-JD / 2, JD / 2, i / 8)]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.45} sombra={false} />
      ))}
      {/* puerta abatible (bisagra abajo) */}
      <group position={[PUERTA_X, y0 + 0.01, JD / 2 + 0.006]} rotation={[puerta * 1.45, 0, 0]}>
        <P geo={cajaR(PUERTA_W + 0.01, 0.012, 0.012, 0.004)} color={marco} position={[0, PUERTA_H, 0]} linea={0} silueta={0.5} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.012, PUERTA_H, 0.012, 0.004)} color={marco} position={[(s * PUERTA_W) / 2, PUERTA_H / 2, 0]} linea={0} silueta={0.5} />
        ))}
        {Array.from({length: 6}, (_, i) => (
          <P key={i} geo={cil(0.0045, 0.0045, PUERTA_H, 6)} color="#c9ced6" position={[lerp(-PUERTA_W / 2 + 0.03, PUERTA_W / 2 - 0.03, i / 5), PUERTA_H / 2, 0]} linea={0} silueta={0.45} sombra={false} />
        ))}
      </group>
      {/* repisa */}
      <P geo={cajaR(0.24, 0.025, 0.2, 0.008)} color="#c08a5a" position={[0.235, y0 + 0.36, -0.12]} />
      {/* casita */}
      <group position={[-0.23, y0, -0.1]}>
        <P geo={cajaR(0.24, 0.17, 0.2, 0.015)} color="#c8935e" position={[0, 0.085, 0]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.17, 0.02, 0.23, 0.008)} color="#9a6236" position={[s * 0.065, 0.2, 0]} rotation={[0, 0, -s * 0.6]} />
        ))}
        <mesh position={[0.04, 0.07, 0.101]}>
          <circleGeometry args={[0.055, 24]} />
          <meshBasicMaterial color="#3a2618" />
        </mesh>
      </group>
      {/* bebedero */}
      <group position={[0.05, y0 + 0.36, -JD / 2 - 0.035]}>
        <P geo={capsula(0.035, 0.16, 16)} color="#bfe8ff" opacity={0.6} linea={0.6} silueta={0} />
        <P geo={cil(0.038, 0.038, 0.05, 16)} color="#e0453a" position={[0, -0.12, 0]} />
        <P geo={cil(0.008, 0.006, 0.12, 8)} color="#c8ccd4" position={[0, -0.18, 0.04]} rotation={[0.6, 0, 0]} />
      </group>
      {/* baño de polvo */}
      <group position={[0.15, y0, 0.03]}>
        <BanoPolvo k={bano} />
      </group>
      {/* henera en la pared izquierda */}
      {heno > 0.01 && (
        <group position={[-JW / 2 + 0.06, y0 + 0.32, 0.12]} scale={heno}>
          <P geo={cajaR(0.08, 0.16, 0.18, 0.02)} color="#9aa3ad" opacity={0.0001} linea={0.8} silueta={0} />
          {[-1, 0, 1].map((k) => (
            <P key={k} geo={cil(0.004, 0.004, 0.16, 5)} color="#9aa3ad" position={[0.04, 0, k * 0.07]} linea={0} silueta={0.4} />
          ))}
          <group position={[0, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.8}>
            <Heno k={1} n={18} />
          </group>
        </group>
      )}
      {/* ramitas en el piso */}
      <group position={[-0.05, y0, 0.12]}>
        <Ramitas k={ramas} />
      </group>
    </group>
  );
};
const JC = (x: number, z: number): V3 => [JAULA[0] + x, JY, JAULA[2] + z];
const JAULA_CENTRO: V3 = [JAULA[0], 0.75, JAULA[2]];

/** Termómetro de pared. */
const TERMO: V3 = [0.2, 0.92, -1.965];
const Termometro: React.FC<{temp: number}> = ({temp}) => {
  const h = (cl((temp - 5) / 35) * 0.42);
  const c = mezcla('#3a8ee0', '#e0302a', (temp - 16) / 9);
  return (
    <group position={TERMO}>
      <P geo={cajaR(0.17, 0.64, 0.03, 0.03)} color="#fbf7ee" />
      <P geo={cajaR(0.04, 0.5, 0.02, 0.018)} color="#eef6fa" position={[0, 0.03, 0.02]} linea={0.6} />
      <P geo={esf(0.045, 16)} color={c} position={[0, -0.25, 0.025]} />
      <P geo={cajaR(0.022, Math.max(0.01, h), 0.022, 0.01)} color={c} position={[0, -0.22 + h / 2, 0.028]} linea={0} silueta={0} />
      {Array.from({length: 8}, (_, i) => (
        <P key={i} geo={cajaR(i % 2 ? 0.02 : 0.035, 0.006, 0.006, 0.002)} color="#3a3436" position={[-0.045, -0.2 + i * 0.055, 0.02]} linea={0} silueta={0} />
      ))}
      {/* marca roja en 25° */}
      <P geo={cajaR(0.05, 0.01, 0.008, 0.003)} color="#e0302a" position={[0.045, -0.22 + (20 / 35) * 0.42, 0.02]} linea={0} silueta={0} />
    </group>
  );
};

/** Aire acondicionado de pared. */
const AC: V3 = [JAULA[0], 2.0, -1.9];
const Aire: React.FC<{t: number; on: number}> = ({t, on}) => (
  <group>
    <group position={AC}>
      <P geo={cajaR(0.74, 0.25, 0.2, 0.05)} color="#f6f6f2" />
      <P geo={cajaR(0.62, 0.03, 0.06, 0.012)} color="#e4e6e8" position={[0, -0.12, 0.08]} rotation={[-0.2 - on * 0.6, 0, 0]} linea={0.6} />
      <P geo={esf(0.012, 8)} color={on > 0.5 ? '#3cdc6a' : '#8a8f96'} position={[0.28, 0.04, 0.101]} linea={0} silueta={0} />
      {[0, 1, 2].map((i) => (
        <P key={i} geo={cajaR(0.5, 0.006, 0.004, 0.002)} color="#d0d4d8" position={[0, 0.06 - i * 0.03, 0.101]} linea={0} silueta={0} />
      ))}
    </group>
    {on > 0.02 &&
      Array.from({length: 10}, (_, i) => {
        const ph = (t * 0.7 + i / 10) % 1;
        const x = AC[0] + (rnd(i) - 0.5) * 0.6;
        return (
          <group key={i} position={[x, AC[1] - 0.15 - ph * 1.1, AC[2] + 0.15 + ph * 0.55]} rotation={[0.5, 0, 0]}>
            <P geo={capsula(0.012, 0.18, 6)} color="#bfe8ff" opacity={on * 0.6 * Math.sin(ph * Math.PI)} linea={0} silueta={0} sombra={false} />
          </group>
        );
      })}
    {on > 0.02 &&
      Array.from({length: 8}, (_, i) => {
        const ph = (t * 0.5 + i / 8) % 1;
        return <Sprite key={`c${i}`} tex={texCopo()} pos={[AC[0] + (rnd(i + 3) - 0.5) * 0.7, AC[1] - 0.2 - ph * 1.2, AC[2] + 0.2 + ph * 0.7]} escala={[0.05, 0.05]} o={on * Math.sin(ph * Math.PI)} rot={t + i} />;
      })}
  </group>
);

/** Lámpara de pie con su cable hasta el enchufe. */
const LAMPARA: V3 = [1.45, 0, -1.78];
const CABLE_PTS: V3[] = [
  [1.42, 0.012, -1.7],
  [1.22, 0.012, -1.45],
  [0.92, 0.012, -1.38],
  [0.62, 0.012, -1.52],
  [0.4, 0.012, -1.8],
  [0.33, 0.012, -1.965],
  [0.33, 0.2, -1.975],
];
const CORTE_U = 0.6;
const geoCable = (a: number, b: number) =>
  G(`cable|${a}|${b}`, () => {
    const curva = new THREE.CatmullRomCurve3(CABLE_PTS.map((p) => new THREE.Vector3(...p)));
    const pts = Array.from({length: 40}, (_, i) => curva.getPointAt(lerp(a, b, i / 39)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.009, 8, false);
  });
const puntoCable = (u: number): V3 => {
  const curva = new THREE.CatmullRomCurve3(CABLE_PTS.map((p) => new THREE.Vector3(...p)));
  const p = curva.getPointAt(u);
  return [p.x, p.y, p.z];
};
const Lampara: React.FC<{cortado: number}> = ({cortado}) => (
  <group>
    <group position={LAMPARA}>
      <P geo={cil(0.13, 0.15, 0.03, 32)} color="#3a3436" position={[0, 0.015, 0]} />
      <P geo={cil(0.014, 0.014, 1.4, 10)} color="#3a3436" position={[0, 0.72, 0]} />
      <P geo={cil(0.12, 0.2, 0.24, 32)} color="#f6e7c6" position={[0, 1.5, 0]} />
      {cortado < 0.5 && <Halo pos={[0, 1.42, 0.05]} o={0.55} escala={0.7} color="#ffe6a0" />}
    </group>
    {cortado < 0.5 ? (
      <P geo={geoCable(0, 1)} color="#f4f2ee" linea={0} silueta={0.8} />
    ) : (
      <>
        <P geo={geoCable(0, CORTE_U - 0.018)} color="#f4f2ee" linea={0} silueta={0.8} />
        <P geo={geoCable(CORTE_U + 0.018, 1)} color="#f4f2ee" linea={0} silueta={0.8} />
        {[-1, 1].map((s) => (
          <P key={s} geo={esf(0.006, 6)} color="#e08a3a" position={puntoCable(CORTE_U + s * 0.018)} linea={0} silueta={0} />
        ))}
      </>
    )}
    <P geo={cajaR(0.08, 0.11, 0.02, 0.01)} color="#fbf7ee" position={[0.33, 0.22, -1.99]} />
  </group>
);

/** Silla de madera (mira a +Z); la pata delantera izquierda puede estar mordida. */
const SILLA: V3 = [0.95, 0, -0.95];
const SILLA_RY = -0.25;
const PATA_MORD: V3 = [-0.17, 0, 0.17];
const Silla: React.FC<{mordida: number}> = ({mordida}) => {
  const madera = '#b4784a';
  return (
    <group position={SILLA} rotation={[0, SILLA_RY, 0]}>
      <P geo={cajaR(0.42, 0.05, 0.42, 0.015)} color={madera} position={[0, 0.47, 0]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => {
          const esta = sx < 0 && sz > 0 && mordida > 0;
          const x = sx * 0.17;
          const z = sz * 0.17;
          if (!esta) return <P key={`${sx}${sz}`} geo={cajaR(0.045, 0.46, 0.045, 0.012)} color="#9b6236" position={[x, 0.23, z]} />;
          return (
            <group key={`${sx}${sz}`}>
              <P geo={cajaR(0.045, 0.1, 0.045, 0.01)} color="#9b6236" position={[x, 0.05, z]} />
              <P geo={cajaR(0.045 - 0.025 * mordida, 0.08, 0.045 - 0.02 * mordida, 0.008)} color="#e7c08a" position={[x + 0.008 * mordida, 0.14, z - 0.006 * mordida]} />
              <P geo={cajaR(0.045, 0.28, 0.045, 0.01)} color="#9b6236" position={[x, 0.32, z]} />
            </group>
          );
        }),
      )}
      {[-1, 1].map((s) => (
        <P key={s} geo={cajaR(0.04, 0.5, 0.04, 0.012)} color="#9b6236" position={[s * 0.17, 0.72, -0.19]} />
      ))}
      {[0.6, 0.78, 0.94].map((y) => (
        <P key={y} geo={cajaR(0.36, 0.05, 0.025, 0.01)} color={madera} position={[0, y, -0.19]} />
      ))}
    </group>
  );
};
const enSilla = (p: V3): V3 => {
  const c = Math.cos(SILLA_RY);
  const s = Math.sin(SILLA_RY);
  return [SILLA[0] + p[0] * c + p[2] * s, SILLA[1] + p[1], SILLA[2] - p[0] * s + p[2] * c];
};

/** Mesa de trabajo (bañar, revisar, dientes). */
const MESA: V3 = [1.9, 0, -0.5];
const MESA_Y = 0.8;
const Mesa: React.FC = () => (
  <group position={MESA}>
    <P geo={cajaR(0.84, 0.05, 0.56, 0.02)} color="#c08a5a" position={[0, MESA_Y - 0.025, 0]} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.05, MESA_Y - 0.05, 0.05, 0.012)} color="#9b6236" position={[sx * 0.36, (MESA_Y - 0.05) / 2, sz * 0.23]} />))}
  </group>
);
const Palangana: React.FC<{t: number; espuma: number}> = ({t, espuma}) => (
  <group>
    <P geo={G('palangana', () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0.27, 0.14), new THREE.Vector2(0.26, 0.145), new THREE.Vector2(0.19, 0.012), new THREE.Vector2(0, 0.012)], 44))} color="#5fb3e0" />
    <P geo={toro(0.265, 0.012)} color="#4a9ccc" position={[0, 0.142, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
    <P geo={cil(0.245, 0.215, 0.09, 40)} color="#8fd6f4" position={[0, 0.055, 0]} opacity={0.55} linea={0} silueta={0} sombra={false} />
    {espuma > 0.01 &&
      Array.from({length: 22}, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const rr = 0.1 + rnd(i) * 0.13;
        return <P key={i} geo={esf(0.03 + rnd(i + 3) * 0.035, 12)} color="#ffffff" position={[Math.cos(a) * rr, 0.12 + rnd(i + 5) * 0.06, Math.sin(a) * rr]} scale={espuma * (1 + 0.08 * Math.sin(t * 6 + i))} linea={0} silueta={0.7} />;
      })}
  </group>
);
const Champu: React.FC<{aprieta: number}> = ({aprieta}) => (
  <group>
    <P geo={cajaR(0.08, 0.2, 0.055, 0.025)} color="#f07aa8" position={[0, 0.1, 0]} scale={[1 - aprieta * 0.25, 1, 1]} />
    <P geo={cil(0.022, 0.026, 0.04, 12)} color="#ffffff" position={[0, 0.22, 0]} />
    <P geo={cajaR(0.05, 0.07, 0.004, 0.01)} color="#ffffff" position={[0, 0.1, 0.03]} linea={0} silueta={0} />
  </group>
);
const Lupa: React.FC = () => (
  <group>
    <P geo={toro(0.12, 0.014)} color="#2a2220" rotation={[Math.PI / 2, 0, 0]} />
    <P geo={cil(0.118, 0.118, 0.008, 36)} color="#d8f2ff" opacity={0.35} linea={0} silueta={0} sombra={false} />
    <P geo={capsula(0.018, 0.18, 10)} color="#8a5a36" position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);

// ---------- Andes ----------
const AX = 40;
const montana = (r0: number, h: number) => G(`mont|${r0}|${h}`, () => new THREE.ConeGeometry(r0, h, 11, 1));
const ROCA: V3 = [AX, 0, 0];
const ROCA_Y = 0.42;
const GRIETA: V3 = [AX + 1.05, 0, -0.3];
const Roca: React.FC<{s: V3; c?: string; i?: number}> = ({s, c = '#8d8378', i = 0}) => <P geo={G(`roca${i % 3}`, () => {
  const g = new THREE.SphereGeometry(1, 28, 18);
  const p = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) {
    v.set(p.getX(k), p.getY(k), p.getZ(k));
    const f = 1 + 0.12 * Math.sin(v.x * 3.1 + i) * Math.cos(v.z * 2.7 + i * 2) + 0.06 * Math.sin(v.y * 5 + v.x * 4 + i);
    p.setXYZ(k, v.x * f, Math.max(-0.15, v.y * (v.y > 0.55 ? 0.85 + 0.15 * (1 - v.y) : 1)) * f, v.z * f);
  }
  g.computeVertexNormals();
  return g;
})} color={c} scale={s} linea={0} umbral={60} />;
const Ichu: React.FC<{i: number}> = ({i}) => (
  <group>
    {Array.from({length: 9}, (_, k) => {
      const a = (k / 9) * Math.PI * 2;
      return <P key={k} geo={G('ichu', () => new THREE.ConeGeometry(0.018, 0.4, 5))} color={k % 2 ? '#d9b65a' : '#c9a24a'} position={[Math.cos(a) * 0.04, 0.18, Math.sin(a) * 0.04]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35 + rnd(i + k) * 0.1]} linea={0} silueta={0.5} />;
    })}
  </group>
);
const Andes: React.FC<{t: number; nieve: number}> = ({t, nieve}) => (
  <group>
    <mesh position={[AX, 0, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[140, 80]} />
      <meshToonMaterial color="#b9b08c" map={texArena()} gradientMap={gradienteSuave()} />
    </mesh>
    {[
      [-22, -62, 14, 17],
      [-6, -70, 18, 23],
      [12, -64, 15, 19],
      [30, -72, 19, 24],
      [-38, -70, 16, 19],
      [4, -34, 8, 6],
      [-14, -30, 7, 4.5],
      [18, -32, 8, 5.5],
    ].map(([x, z, r0, h], i) => (
      <group key={i} position={[AX + x, h / 2 - 0.2, z]} rotation={[0, i, 0]}>
        <P geo={montana(r0, h)} color={i < 5 ? '#9c9cb2' : '#b0a080'} linea={0} umbral={60} />
        {i < 5 && <P geo={montana(r0 * 0.38, h * 0.38)} color="#f6f8fc" position={[0, h * 0.31 + 0.02, 0]} scale={1.03} linea={0} umbral={60} />}
      </group>
    ))}
    <group position={ROCA}>
      <Roca s={[0.75, 0.5, 0.6]} i={0} />
    </group>
    <group position={[AX - 0.7, 0, -0.6]}>
      <Roca s={[0.45, 0.35, 0.4]} i={1} c="#968b7e" />
    </group>
    <group position={[GRIETA[0] - 0.32, 0, GRIETA[2]]}>
      <Roca s={[0.38, 0.55, 0.42]} i={2} c="#887d72" />
    </group>
    <group position={[GRIETA[0] + 0.32, 0, GRIETA[2] - 0.05]}>
      <Roca s={[0.4, 0.62, 0.45]} i={1} c="#8d8378" />
    </group>
    <mesh position={[GRIETA[0], 0.2, GRIETA[2] + 0.18]}>
      <planeGeometry args={[0.26, 0.42]} />
      <meshBasicMaterial color="#2a2422" />
    </mesh>
    {Array.from({length: 14}, (_, i) => (
      <group key={i} position={[AX + (rnd(i) - 0.5) * 7, 0, -1.2 - rnd(i + 5) * 5]}>
        <Roca s={[0.15 + rnd(i + 2) * 0.3, 0.1 + rnd(i + 3) * 0.2, 0.15 + rnd(i + 4) * 0.25]} i={i} c={i % 2 ? '#968b7e' : '#7f766c'} />
      </group>
    ))}
    {Array.from({length: 18}, (_, i) => (
      <group key={`i${i}`} position={[AX + (rnd(i + 30) - 0.5) * 6, 0, 0.8 - rnd(i + 40) * 5]} scale={0.8 + rnd(i) * 0.6}>
        <Ichu i={i} />
      </group>
    ))}
    {nieve > 0.02 &&
      Array.from({length: 50}, (_, i) => {
        const y = 3 - ((t * 0.45 + rnd(i) * 3) % 3);
        return <Sprite key={`n${i}`} tex={texCopo()} pos={[AX + (rnd(i + 1) - 0.5) * 4 + Math.sin(t + i) * 0.1, y, (rnd(i + 2) - 0.5) * 3]} escala={[0.06, 0.06]} o={nieve * 0.9} rot={t + i} />;
      })}
  </group>
);

// ---------- zorro culpeo ----------
const geoColaZ = G('zCola', () =>
  tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.18, -0.08, 0), new THREE.Vector3(-0.38, -0.12, 0), new THREE.Vector3(-0.55, -0.08, 0)], (u) => 0.035 + 0.07 * Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.9), 36, 16),
);
const geoHocico = G('zHocico', () => {
  const g = new THREE.ConeGeometry(0.075, 0.24, 20);
  g.rotateZ(-Math.PI / 2);
  g.translate(0.12, 0, 0);
  return g;
});
const geoOrejaZ = G('zOreja', () => {
  const g = new THREE.ConeGeometry(0.06, 0.16, 16);
  g.translate(0, 0.08, 0);
  return g;
});
const Zorro: React.FC<{t: number; anda?: number; agacha?: number; boca?: number; sacude?: number; mechon?: number}> = ({t, anda = 0, agacha = 0, boca = 0, sacude = 0, mechon = 0}) => {
  const ROJ = '#b9784a';
  const LOM = '#8b7d70';
  const CR = '#f0e6d6';
  const pata = (f: number) => Math.sin(t * 12 + f) * 0.6 * anda;
  const giro = Math.sin(t * 22) * 0.4 * sacude;
  return (
    <group position={[0, -agacha * 0.12, 0]}>
      <P geo={esf(1, 32)} color={LOM} position={[0, 0.5, 0]} scale={[0.36, 0.17, 0.15]} />
      <P geo={esf(1, 28)} color={CR} position={[0.06, 0.44, 0]} scale={[0.28, 0.12, 0.12]} silueta={0} linea={0} />
      <P geo={esf(1, 24)} color={ROJ} position={[0.22, 0.5, 0]} scale={[0.16, 0.15, 0.14]} />
      {[
        [0.22, 1, 0],
        [0.22, -1, Math.PI],
        [-0.24, 1, Math.PI],
        [-0.24, -1, 0],
      ].map(([x, s, f], i) => (
        <group key={i} position={[x, 0.42, s * 0.08]} rotation={[0, 0, pata(f) + (x < 0 ? agacha * 0.5 : -agacha * 0.4)]}>
          <P geo={capsula(0.035, 0.3, 10)} color={ROJ} position={[0, -0.18, 0]} />
          <P geo={esf(0.04, 10)} color="#3a2e28" position={[0.015, -0.36, 0]} scale={[1.3, 0.7, 1]} />
        </group>
      ))}
      <group position={[-0.32, 0.52, 0]} rotation={[0, 0, 0.35 + Math.sin(t * 3) * 0.1]}>
        <P geo={geoColaZ} color={LOM} />
        <P geo={esf(0.06, 14)} color="#2a2422" position={[-0.55, -0.08, 0]} scale={[1.1, 0.8, 0.8]} silueta={0} />
      </group>
      <group position={[0.36, 0.64 - agacha * 0.05, 0]} rotation={[giro, 0, -0.1 - agacha * 0.2]}>
        <P geo={esf(0.13, 28)} color={ROJ} />
        <P geo={geoHocico} color={ROJ} position={[0.06, -0.03, 0]} />
        <group position={[0.06, -0.06, 0]} rotation={[0, 0, -boca * 0.45]}>
          <P geo={geoHocico} color={CR} scale={[0.95, 0.45, 0.8]} />
        </group>
        <P geo={esf(0.025, 10)} color="#1a1414" position={[0.3, -0.02, 0]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.026, 12)} color="#1a1414" position={[0.08, 0.05, s * 0.085]} silueta={0.5} />
            <P geo={esf(0.008, 6)} color="#ffffff" position={[0.098, 0.06, s * 0.09]} silueta={0} linea={0} sombra={false} />
            <group position={[-0.03, 0.09, s * 0.07]} rotation={[s * 0.35, 0, -0.15]}>
              <P geo={geoOrejaZ} color={ROJ} scale={[0.5, 1, 1]} />
            </group>
          </group>
        ))}
        {mechon > 0.02 && (
          <group position={[0.28, -0.07, 0]} scale={1.6}>
            <Mechon o={mechon} />
          </group>
        )}
      </group>
    </group>
  );
};

// ---------- piel en aumento ----------
const MX = 80;
const N_PELOS = 56;
const pelo = (i: number) => {
  const a = i * 2.39996;
  const k = Math.sqrt((i + 0.5) / N_PELOS);
  return {a, tilt: 0.05 + k * 0.42, off: k * 0.07, t0: lerp(ev.salen2 - 0.15, ev.pelos + 0.15, i / (N_PELOS - 1)), c: ['#a9b2bd', '#8a939f', '#c4cad2', '#6f7884'][i % 4], L: 1.05 + rnd(i) * 0.3};
};
const PoroCercano: React.FC<{n: number; L: number}> = ({n, L}) => (
  <group>
    <P geo={cil(0.06, 0.06, 0.01, 18)} color="#b77d74" linea={0} silueta={0} />
    {Array.from({length: n}, (_, i) => {
      const a = i * 2.39996;
      const k = Math.sqrt((i + 0.5) / n);
      return (
        <group key={i} position={[Math.cos(a) * k * 0.04, 0, Math.sin(a) * k * 0.04]} rotation={[Math.sin(a) * k * 0.4, 0, -Math.cos(a) * k * 0.4]}>
          <P geo={capsula(0.012, L, 5)} color={i % 2 ? '#9aa3ad' : '#7f8894'} position={[0, L / 2, 0]} linea={0} silueta={0.5} sombra={false} />
        </group>
      );
    })}
  </group>
);
const OTROS_POROS: V3[] = [
  [-0.9, 0, -0.5],
  [0.85, 0, -0.6],
  [-0.5, 0, -1.4],
  [0.4, 0, -1.5],
  [1.4, 0, -1.3],
  [-1.5, 0, -1.2],
  [-1.2, 0, 0.4],
  [1.2, 0, 0.3],
];
const GOTAS = Array.from({length: 9}, (_, i) => {
  const a = i * 2.1;
  const rr = 0.05 + rnd(i) * 0.18;
  return {p: [MX + Math.cos(a) * rr, 0.3 + rnd(i + 4) * 0.55, Math.sin(a) * rr] as V3, t0: ev.agua2 - 0.1 + i * 0.09};
});
const EscenaPiel: React.FC<{t: number}> = ({t}) => {
  const hongo = r(t, ev.hongos - 0.45, 0.8);
  const cam = poseCamara(
    t,
    [
      orbP(ev.cada - 0.35, [MX, 0.45, -0.3], 5.2, 0.35, 0.55, 40),
      orbP(ev.salen2 - 0.4, [MX, 0.62, 0], 3.3, 0.3, 0.12, 40),
      orbP(ev.agua2 - 0.4, [MX, 0.55, 0], 3.0, 0.45, 0.22, 40),
      orbP(ev.hongos - 0.6, [MX, 0.35, 0], 2.6, 0.55, 0.28, 40),
    ],
    0.9,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.5)} />
      <fog attach="fog" args={['#e9c3b8', 8, 22]} />
      <LucesSuaves area={4} centro={[MX, 0.4, 0]} dir={[0.4, 1, 0.6]} sol={1.3} cielo={2.0} tono="#fff0e6" />
      <P geo={cajaR(9, 0.6, 7, 0.25)} color="#f1c6b6" position={[MX, -0.3, -1.5]} linea={0} silueta={0} />
      {/* pliegues de la piel */}
      {Array.from({length: 7}, (_, i) => (
        <P key={i} geo={capsula(0.03, 1.2 + rnd(i) * 1.2, 8)} color="#e9b3a3" position={[MX + (rnd(i + 3) - 0.5) * 5, 0.005, -0.4 - rnd(i + 6) * 3]} rotation={[Math.PI / 2, 0, rnd(i + 9) * 3]} scale={[1, 1, 0.3]} linea={0} silueta={0} sombra={false} />
      ))}
      {OTROS_POROS.map((p, i) => (
        <group key={i} position={mas([MX, 0.002, 0], p)}>
          <PoroCercano n={14} L={0.9 + rnd(i) * 0.3} />
        </group>
      ))}
      {/* el poro principal */}
      <P geo={cil(0.1, 0.1, 0.012, 24)} color="#a8655c" position={[MX, 0.003, 0]} linea={0} silueta={0} />
      {Array.from({length: N_PELOS}, (_, i) => {
        const h = pelo(i);
        const k = r(t, h.t0, 0.3);
        if (k <= 0.01) return null;
        return (
          <group key={i} position={[MX + Math.cos(h.a) * h.off, 0.005, Math.sin(h.a) * h.off]} rotation={[Math.sin(h.a) * h.tilt, 0, -Math.cos(h.a) * h.tilt]}>
            <P geo={capsula(0.013, h.L, 5)} color={h.c} position={[0, (h.L * k) / 2, 0]} scale={[1, k, 1]} linea={0} silueta={0.6} sombra={false} />
          </group>
        );
      })}
      {/* gotas de agua atrapadas */}
      {GOTAS.map((g, i) => {
        const u = cl((t - g.t0) / 0.5);
        if (u <= 0) return null;
        const y = u < 1 ? lerp(2.4, g.p[1], u * u) : g.p[1] + Math.sin(t * 7 + i) * 0.01;
        const col = mezcla('#7fc8f0', '#9cc070', hongo * 0.6);
        return <P key={i} geo={esf(0.055, 14)} color={col} position={[g.p[0], y, g.p[2]]} scale={[1, u < 1 ? 1.3 : 1, 1]} opacity={0.85} linea={0} silueta={0} sombra={false} />;
      })}
      {/* hongos */}
      {hongo > 0.01 &&
        Array.from({length: 16}, (_, i) => {
          const a = i * 1.7;
          const rr = 0.08 + rnd(i) * 0.2;
          const y = i < 9 ? 0.02 : 0.15 + rnd(i + 3) * 0.4;
          return (
            <group key={i} position={[MX + Math.cos(a) * rr, y, Math.sin(a) * rr]} scale={hongo * (0.7 + rnd(i + 5) * 0.6)}>
              {[0, 1, 2, 3].map((k) => (
                <P key={k} geo={esf(0.035, 10)} color={k % 2 ? '#8fbf5a' : '#6fa043'} position={[Math.cos(k * 1.6) * 0.03, k * 0.012, Math.sin(k * 1.6) * 0.03]} linea={0} silueta={0.6} sombra={false} />
              ))}
            </group>
          );
        })}
    </ConAcabado>
  );
};

// ---------- tramos ----------
type Tramo = 'tio' | 'jaula' | 'bano' | 'humedad' | 'pelo' | 'poro' | 'polvo' | 'verano' | 'andes' | 'calor' | 'fresco' | 'agarra' | 'zorro' | 'muerde' | 'dientes' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.metes - 0.3) return 'tio';
  if (t < ev.banas - 0.35) return 'jaula';
  if (t < ev.pero1 - 0.12) return 'bano';
  if (t < ev.es1 - 0.1) return 'humedad';
  if (t < ev.cada - 0.35) return 'pelo';
  if (t < ev.por - 0.2) return 'poro';
  if (t < ev.pero2 - 0.12) return 'polvo';
  if (t < ev.es2 - 0.1) return 'verano';
  if (t < ev.pasando - 0.2) return 'andes';
  if (t < ev.necesita1 - 0.2) return 'calor';
  if (t < ev.pero3 - 0.12) return 'fresco';
  if (t < ev.es3 - 0.1) return 'agarra';
  if (t < ev.pero4 - 0.12) return 'zorro';
  if (t < ev.es4 - 0.1) return 'muerde';
  if (t < ev.ahora - 0.2) return 'dientes';
  return 'final';
};

/** Estado de la casa que se arrastra de escena en escena (coherencia). */
const casa = (t: number) => ({
  bano: t > ev.agua3 ? r(t, ev.agua3 - 0.1, 0.35) : 0,
  mordida: r(t, ev.barrotes + 0.1, 0.25),
  cortado: t > ev.cables + 0.35 ? 1 : 0,
  silla: r(t, ev.muebles + 0.2, 0.25),
  heno: t > ev.ahora - 0.2 ? 1 : 0,
  ramas: t > ev.ahora - 0.2 ? 1 : 0,
  ac: t > ev.necesita1 ? r(t, ev.necesita1, 0.4) : 0,
  calva: r(t, ev.queda - 0.05, 0.25),
});

const Sala2: React.FC<{t: number; temp: number; puerta?: number; sinLampara?: boolean}> = ({t, temp, puerta = 0}) => {
  const c = casa(t);
  return (
    <>
      <Sala t={t} noche={0} sinCama sinComida />
      <Jaula e={{puerta, bano: c.bano, mordida: c.mordida, heno: c.heno, ramas: c.ramas}} />
      <Termometro temp={temp} />
      <Aire t={t} on={c.ac} />
      <Lampara cortado={c.cortado} />
      <Silla mordida={c.silla} />
      <Mesa />
    </>
  );
};

const LucesCasa: React.FC<{calor?: number}> = ({calor = 0}) => (
  <>
    <LucesSuaves area={4} centro={[0.3, 0.8, -1.0]} dir={[0.5, 1, 0.6]} sol={lerp(1.25, 1.7, calor)} cielo={lerp(2.3, 2.0, calor)} tono={mezcla('#fff4e2', '#ffd29a', calor)} />
    <PostAO radio={0.4} fuerza={0.35} />
  </>
);

// ---------- escenas ----------
const TIO1: V3 = [0.55, 0, -0.55];
const EscenaTio: React.FC<{t: number}> = ({t}) => {
  const camina = r(t, -0.6, 2.8);
  const tioX = lerp(-0.95, TIO1[0], camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 1.9, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.metes, 0.3);
  const ladeo = ventana(t, ev.cola - 0.35, ev.felicidades - 0.1, 0.35);
  const mano = manoTio(1, 0.5, 1);
  const TQ: V3 = [0, mano[1] + 0.04, mano[2]];
  const centro: V3 = [TIO1[0], TQ[1], TIO1[2] + TQ[2]];
  const cam = poseCamara(
    t,
    [
      [0, [0.2, 1.5, 5.0], [-0.15, 1.2, -0.5], 42],
      orbP(ev.bolita - 0.5, centro, 2.4, 0.15, 0.08, 34),
      orbP(ev.cola - 0.4, centro, 2.5, 0.35, 0.1, 34),
      [ev.felicidades - 0.25, [0.75, 1.5, 4.0], [0.55, 1.18, -0.55], 42],
    ],
    0.8,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} />
      <group position={[tioX, 0, TIO1[2]]} rotation={[0, giro, 0]}>
        <TioAndino t={t} anda={t < 2.2 ? 1 : 0} brazos={1} saluda={saluda} junta={0.5} />
        <group position={[TQ[0], TQ[1] + (t < 2.2 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), TQ[2]]}>
          <group position={[0, -TR_H / 2 + 0.03, 0]} rotation={[0, -Math.PI / 2 + ladeo * 1.25, 0]} scale={0.32}>
            <Chinchilla t={t} e={{orejas: ventana(t, ev.orejas - 0.2, ev.cola, 0.2), cola: ladeo, mira: Math.sin(t * 1.3) * 0.15, chilla: ventana(t, ev.chinchilla1 - 0.05, ev.chinchilla1 + 0.6, 0.1)}} />
          </group>
          <Transportadora />
        </group>
      </group>
    </ConAcabado>
  );
};

const TRANSP: V3 = [-1.12, TR_H / 2, -1.05];
const TRANSP_RY = 0.75;
const EscenaJaula: React.FC<{t: number}> = ({t}) => {
  const u = cl((t - (ev.jaula - 0.15)) / 0.6);
  const desde: V3 = [TRANSP[0] + 0.05, 0.02, TRANSP[2] + 0.02];
  const hasta = JC(PUERTA_X, 0.02);
  const pos = u <= 0 ? desde : u < 1 ? arcoP(desde, hasta, u, 0.35) : hasta;
  const puerta = ventana(t, ev.metes - 0.4, ev.sala + 0.35, 0.3);
  const cam = poseCamara(t, [orbP(ev.metes - 0.3, [JAULA[0] - 0.4, 0.62, JAULA[2] + 0.25], 4.1, 0.0, 0.16, 40), orbP(ev.sala, [JAULA[0] - 0.3, 0.68, JAULA[2] + 0.2], 3.8, 0.02, 0.14, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} puerta={puerta} />
      <group position={TRANSP} rotation={[0, TRANSP_RY, 0]}>
        <Transportadora abre={ventana(t, ev.metes - 0.5, 99, 0.3)} />
      </group>
      <group position={pos} rotation={[0, u < 1 ? -0.2 : -0.75 + Math.sin(t * 1.3) * 0.2, 0]} scale={0.32}>
        <Chinchilla t={t} e={{anda: u > 0 && u < 1 ? 0.6 : 0}} />
      </group>
    </ConAcabado>
  );
};

const TIO_M: V3 = [MESA[0], 0, MESA[2] - 0.62];
const EN_MESA: V3 = [MESA[0], MESA_Y, MESA[2] - 0.08];
const EscenaBano: React.FC<{t: number}> = ({t}) => {
  const listo = r(t, ev.listo - 0.25, 0.3);
  const frota = ventana(t, ev.banas - 0.1, ev.listo - 0.2, 0.2);
  const espuma = r(t, ev.champu - 0.1, 0.4) * (1 - listo);
  const cam = poseCamara(t, [orbP(ev.banas - 0.4, [MESA[0] - 0.05, 1.3, MESA[2] - 0.3], 4.7, -0.15, 0.08, 40), orbP(ev.listo - 0.3, [MESA[0] - 0.05, 1.28, MESA[2] - 0.3], 4.5, -0.25, 0.1, 40)], 0.8);
  const mojado = r(t, ev.banas, 0.4);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} />
      <group position={TIO_M}>
        <TioAndino t={t} anda={0} brazos={lerp(0.5, 0.35, listo)} saluda={0} junta={0.8} frota={frota} />
      </group>
      <group position={EN_MESA}>
        <group position={[0, 0, 0]} scale={1 - listo}>
          <Palangana t={t} espuma={espuma} />
        </group>
        <group position={[0, listo < 1 ? 0.04 : 0, 0]} rotation={[0, -Math.PI * 0.5 + 0.35, 0]} scale={0.32}>
          <Chinchilla t={t} e={{mojado, tiembla: listo * 0.6, orejas: frota * 0.5}} />
        </group>
        <group position={[0.32, 0, 0.12]} rotation={[0, -0.4, ventana(t, ev.champu - 0.3, ev.champu + 0.4, 0.15) * -1.6]}>
          <Champu aprieta={ventana(t, ev.champu - 0.1, ev.champu + 0.4, 0.1)} />
        </group>
        {frota > 0.05 &&
          Array.from({length: 8}, (_, i) => {
            const ph = (t * 0.6 + i / 8) % 1;
            return <P key={i} geo={esf(0.025 + rnd(i) * 0.02, 10)} color="#eaf8ff" position={[(rnd(i + 1) - 0.5) * 0.4, 0.15 + ph * 0.6, (rnd(i + 2) - 0.5) * 0.3]} scale={frota * Math.sin(ph * Math.PI)} opacity={0.8} linea={0} silueta={0} sombra={false} />;
          })}
      </group>
    </ConAcabado>
  );
};

/** Chinchilla en la jaula: posición libre (adelante a la izquierda). */
const EN_JAULA: V3 = JC(-0.08, 0.1);
const EscenaHumedad: React.FC<{t: number}> = ({t}) => {
  const pel = r(t, ev.manchas - 0.2, 0.5);
  const olor = r(t, ev.huele - 0.2, 0.4);
  const TIO_H: V3 = [0.55, 0, -0.95];
  const cam = poseCamara(t, [orbP(ev.pero1 - 0.12, [JAULA[0] + 0.05, 0.72, JAULA[2]], 2.7, 0.15, 0.14, 40), orbP(ev.huele - 0.45, [-0.05, 1.15, -1.25], 5.0, 0.05, 0.1, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} />
      <group position={EN_JAULA} rotation={[0, -0.7, 0]} scale={0.32}>
        <Chinchilla t={t} e={{pelado: pel, hongos: pel * 0.6, mira: 0.4, tiembla: 0.1}} />
      </group>
      {olor > 0.02 &&
        [0, 1, 2].map((i) => {
          const ph = (t * 0.5 + i / 3) % 1;
          return <Sprite key={i} tex={texOndasVerdes()} pos={[EN_JAULA[0] - 0.1 + i * 0.1, EN_JAULA[1] + 0.25 + ph * 0.35, EN_JAULA[2] + 0.1]} escala={[0.12, 0.24]} o={olor * Math.sin(ph * Math.PI)} />;
        })}
      <group position={TIO_H} rotation={[0, -0.55, 0]}>
        <TioAndino t={t} anda={0} brazos={0} saluda={0} nariz={r(t, ev.huele - 0.1, 0.3)} mira={0.2} />
      </group>
    </ConAcabado>
  );
};
let _ondasV: THREE.CanvasTexture | null = null;
const texOndasVerdes = () => {
  if (_ondasV) return _ondasV;
  _ondasV = canvasTex(128, 256, (g) => {
    g.clearRect(0, 0, 128, 256);
    g.lineCap = 'round';
    for (const x0 of [64]) {
      for (const [c, w] of [
        ['#16171c', 16],
        ['#8fcf5a', 9],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let y = 230; y > 30; y -= 4) g.lineTo(x0 + Math.sin(y / 20) * 16, y);
        g.stroke();
      }
    }
  });
  return _ondasV;
};

const EscenaPelo: React.FC<{t: number}> = ({t}) => {
  const p0 = ev.es1 - 0.1;
  const k = r(t, ev.denso - 0.6, 1.2);
  const lupa: V3 = [EN_MESA[0] + lerp(0.35, -0.02, k), EN_MESA[1] + 0.4 + Math.sin(t * 2) * 0.01, EN_MESA[2] + 0.12];
  const cam = poseCamara(
    t,
    [
      orbP(p0, [EN_MESA[0], EN_MESA[1] + 0.2, EN_MESA[2]], 1.6, 0.1, 0.22, 40),
      orbP(ev.denso - 0.3, [EN_MESA[0] - 0.02, EN_MESA[1] + 0.3, EN_MESA[2]], 1.3, 0.05, 0.3, 40),
      orbP(ev.tierra + 0.25, [lupa[0], lupa[1] - 0.1, lupa[2]], 0.45, 0.05, 0.55, 40),
    ],
    0.9,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} />
      <group position={EN_MESA} rotation={[0, -0.75, 0]} scale={0.32}>
        <Chinchilla t={t} e={{pelado: 1, hongos: 0.6, mira: 0.5}} />
      </group>
      <group position={lupa} rotation={[0, 0.3, 0]}>
        <Lupa />
      </group>
    </ConAcabado>
  );
};

const EscenaPolvo: React.FC<{t: number}> = ({t}) => {
  const salta = cl((t - (ev.revuelca - 0.35)) / 0.35);
  const bano = JC(0.15, 0.03);
  const pos: V3 = salta <= 0 ? EN_JAULA : salta < 1 ? arcoP(EN_JAULA, [bano[0], bano[1] + 0.05, bano[2]], salta, 0.15) : [bano[0], bano[1] + 0.05, bano[2]];
  const rueda = t > ev.revuelca - 0.05 && t < ev.bano - 0.3 ? (t - (ev.revuelca - 0.05)) * 7 : 0;
  const revolcando = ventana(t, ev.revuelca - 0.05, ev.bano - 0.3, 0.15);
  const sana = r(t, ev.ceniza, 1.2);
  const nube = ventana(t, ev.revuelca, ev.bano, 0.3);
  const cam = poseCamara(t, [orbP(ev.por - 0.2, [JAULA[0], 0.75, JAULA[2]], 3.0, 0.0, 0.16, 40), orbP(ev.revuelca - 0.5, [JAULA[0] + 0.02, 0.72, JAULA[2]], 2.8, 0.03, 0.2, 40), orbP(ev.bano - 0.4, [JAULA[0], 0.75, JAULA[2]], 2.9, 0.0, 0.15, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={20} />
      <Halo pos={[bano[0], bano[1] + 0.12, bano[2] + 0.1]} o={ventana(t, ev.agua3 - 0.1, ev.agua3 + 0.6, 0.2) * 0.5} escala={0.6} />
      <group position={pos} rotation={[0, salta < 1 ? -0.3 : -0.6, 0]}>
        <group position={[0, 0.11, 0]} rotation={[rueda, 0, 0]}>
          <group position={[0, -0.11, 0]} scale={0.32}>
            <Chinchilla t={t} e={{pelado: 1 - sana, hongos: 0.6 * (1 - sana), polvo: revolcando * 0.8 + r(t, ev.bano - 0.3, 0.3) * 0.15, mira: 0.4, esponja: sana}} />
          </group>
        </group>
      </group>
      {nube > 0.01 &&
        Array.from({length: 18}, (_, i) => {
          const ph = (t * 1.2 + i / 18) % 1;
          const a = i * 2.3;
          return <P key={i} geo={esf(0.06 + rnd(i) * 0.05, 12)} color="#bdb6aa" position={[bano[0] + Math.cos(a) * (0.08 + ph * 0.3), bano[1] + 0.12 + ph * 0.5, bano[2] + 0.05 + Math.sin(a) * (0.06 + ph * 0.18)]} scale={nube * (0.6 + ph * 1.2)} opacity={0.9 * (1 - ph * 0.8)} linea={0} silueta={ph < 0.6 ? 0.6 : 0} sombra={false} />;
        })}
      {t > ev.bano - 0.2 && [0, 1, 2].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[bano[0] - 0.15 + i * 0.15, bano[1] + 0.35 + (i % 2) * 0.06, bano[2] + 0.12]} escala={[0.07, 0.07]} o={ventana(t, ev.bano - 0.2, ev.pero2, 0.15)} rot={t * 3 + i} />)}
    </ConAcabado>
  );
};

/** Rayos de sol por la ventana. */
const RayosSol: React.FC<{o: number}> = ({o}) =>
  o <= 0.01 ? null : (
    <group>
      <Halo pos={[0.6, 1.95, -1.9]} o={o * 0.9} escala={1.2} color="#ffcf5a" />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.35 - i * 0.18, 1.2, -1.45]} rotation={[-0.6, 0, 0.45]}>
          <planeGeometry args={[0.18, 1.6]} />
          <meshBasicMaterial color="#ffe29a" transparent opacity={o * 0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );

/** Cuarto: verano, calor a 25° y cuarto fresco con aire. */
const EscenaCuarto: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let temp = 20;
  let tirada = 0;
  let jadea = 0;
  let calor = 0;
  let sol = 0;
  let cam;
  if (tr === 'verano') {
    temp = 31;
    tirada = r(t, ev.verano - 0.1, 0.3);
    jadea = r(t, ev.respirando - 0.2, 0.3);
    calor = 0.5;
    sol = 1;
    cam = poseCamara(t, [orbP(ev.pero2 - 0.12, [JAULA[0] + 0.25, 0.85, JAULA[2]], 3.3, 0.15, 0.14, 40), orbP(ev.tirada - 0.3, [JAULA[0] + 0.12, 0.72, JAULA[2]], 2.7, 0.12, 0.16, 40)], 0.8);
  } else if (tr === 'calor') {
    temp = lerp(15, 27.5, r(t, ev.pasando - 0.1, ev.grados - ev.pasando + 0.4));
    calor = r(t, ev.morir - 0.3, 0.5);
    tirada = calor;
    jadea = calor;
    sol = r(t, ev.pasando, 1.0);
    cam = poseCamara(t, [orbP(ev.pasando - 0.2, [JAULA[0] + 0.3, 0.85, JAULA[2]], 3.4, 0.15, 0.12, 40), orbP(ev.morir - 0.4, [JAULA[0] + 0.12, 0.72, JAULA[2]], 2.7, 0.12, 0.16, 40)], 0.8);
  } else {
    const enfria = r(t, ev.necesita1 + 0.3, 1.6);
    temp = lerp(27.5, 18, enfria);
    calor = 1 - r(t, ev.necesita1 + 0.3, 1.0);
    tirada = 1 - r(t, ev.fresco - 0.1, 0.5);
    jadea = calor;
    sol = 1 - enfria;
    cam = poseCamara(t, [orbP(ev.necesita1 - 0.2, [JAULA[0] + 0.2, 1.25, JAULA[2]], 3.9, 0.15, 0.1, 40), orbP(ev.clima - 0.6, [JAULA[0] + 0.15, 0.85, JAULA[2]], 3.0, 0.15, 0.14, 40)], 0.9);
  }
  const ondas = Math.max(calor, tr === 'verano' ? 1 : 0);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa calor={sol} />
      <Sala2 t={t} temp={temp} />
      <RayosSol o={sol} />
      <group position={EN_JAULA} rotation={[0, -0.6, 0]} scale={0.32}>
        <Chinchilla t={t} e={{tirada, jadea, calor: calor * 0.8, calva: 0}} />
      </group>
      {ondas > 0.02 && [-1, 0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[EN_JAULA[0] + i * 0.09, EN_JAULA[1] + 0.3 + ((t * 0.4 + i * 0.3) % 0.2), EN_JAULA[2] + 0.12]} escala={[0.08, 0.16]} o={ondas} />)}
      {tr === 'fresco' && t > ev.clima - 0.3 && [0, 1].map((i) => <Sprite key={`e${i}`} tex={texEstrella()} pos={[EN_JAULA[0] - 0.08 + i * 0.18, EN_JAULA[1] + 0.32, EN_JAULA[2] + 0.12]} escala={[0.06, 0.06]} o={ventana(t, ev.clima - 0.3, ev.pero3, 0.15)} rot={t * 3 + i} />)}
    </ConAcabado>
  );
};

const EscenaAndes: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const nieve = tr === 'andes' ? r(t, ev.frio - 0.4, 0.6) : 0.4;
  const ch: V3 = [ROCA[0], ROCA_Y, ROCA[2]];
  if (tr === 'andes') {
    const cam = poseCamara(
      t,
      [
        orbP(ev.es2 - 0.1, [AX + 0.2, 1.5, -2], 12, 0.15, 0.12, 44),
        orbP(ev.frio - 0.6, [ch[0], ch[1] + 0.3, ch[2]], 2.6, 0.25, 0.12, 40),
        orbP(ev.abrigo - 0.3, [ch[0], ch[1] + 0.2, ch[2]], 1.5, 0.3, 0.14, 38),
      ],
      1.0,
    );
    return (
      <ConAcabado>
        <Camara {...tele(cam, 1.3)} />
        <fog attach="fog" args={['#cfe2f2', 20, 95]} />
        <LucesSuaves area={6} centro={[AX, 0.5, 0]} dir={[0.4, 1, 0.5]} sol={1.4} cielo={2.1} tono="#eef6ff" />
        <Andes t={t} nieve={nieve} />
        <group position={ch} rotation={[0, -0.9, 0]} scale={0.4}>
          <Chinchilla t={t} e={{esponja: r(t, ev.abrigo - 0.2, 0.4) * 0.8, mira: 0.3, orejas: 0.2}} />
        </group>
      </ConAcabado>
    );
  }
  // el zorro
  const acecha = r(t, ev.es3 - 0.1, ev.atrapa - ev.es3 - 0.25);
  const salto = cl((t - (ev.atrapa - 0.35)) / 0.45);
  const z0: V3 = [AX - 1.25, 0, 0.25];
  const z1: V3 = [AX - 0.75, 0, 0.15];
  const zFin: V3 = [ROCA[0] - 0.25, ROCA_Y - 0.08, ROCA[2] + 0.05];
  const zpos: V3 = salto <= 0 ? [lerp(z0[0], z1[0], acecha), 0, lerp(z0[2], z1[2], acecha)] : salto < 1 ? arcoP(z1, zFin, salto, 0.5) : zFin;
  const huye = cl((t - (ev.suelta + 0.1)) / 0.7);
  const escondido: V3 = [GRIETA[0], 0.02, GRIETA[2] + 0.18];
  const chp: V3 = huye <= 0 ? ch : huye < 1 ? arcoP(ch, escondido, huye, 0.4) : escondido;
  const mechon = r(t, ev.suelta - 0.05, 0.2);
  const asusto = r(t, ev.escapa + 0.3, 0.3);
  const cam = poseCamara(
    t,
    [
      orbP(ev.es3 - 0.1, [AX - 0.5, 0.5, 0.1], 4.6, 0.15, 0.14, 40),
      orbP(ev.atrapa - 0.3, [AX - 0.2, 0.55, 0.05], 4.0, 0.1, 0.14, 40),
      orbP(ev.escapa - 0.3, [AX + 0.4, 0.45, -0.05], 4.2, 0.05, 0.12, 40),
      orbP(ev.enferma - 0.4, [GRIETA[0] - 0.05, 0.36, GRIETA[2] + 0.2], 2.3, 0.0, 0.14, 38),
    ],
    0.6,
  );
  const sacude = ventana(t, ev.escapa, ev.asusto + 0.3, 0.2);
  const vaSe = r(t, ev.asusto - 0.3, 1.5);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={['#cfe2f2', 20, 95]} />
      <LucesSuaves area={6} centro={[AX, 0.5, 0]} dir={[0.4, 1, 0.5]} sol={1.4} cielo={2.1} tono="#eef6ff" />
      <Andes t={t} nieve={0} />
      <group position={[zpos[0] - vaSe * 1.5, zpos[1], zpos[2]]} rotation={[0, vaSe > 0 ? Math.PI : salto > 0 && salto < 1 ? 0 : 0.05, salto > 0 && salto < 1 ? (0.5 - salto) * 0.6 : 0]} scale={0.85}>
        <Zorro t={t} anda={salto <= 0 ? 0.35 : vaSe > 0 ? 0.8 : 0} agacha={salto <= 0 ? acecha : 0} boca={ventana(t, ev.atrapa - 0.3, ev.suelta + 0.3, 0.1)} sacude={sacude} mechon={mechon} />
      </group>
      {huye < 1 || t < ev.enferma + 2 ? (
        <group position={huye >= 1 ? [chp[0] - 0.06 * asusto, chp[1], chp[2] + 0.05 * asusto] : chp} rotation={[0, huye > 0 && huye < 1 ? 0.2 : huye >= 1 ? -Math.PI / 2 : -1.0, 0]} scale={0.4}>
          <Chinchilla t={t} e={{calva: mechon, anda: huye > 0 && huye < 1 ? 1 : 0, tiembla: asusto, mira: huye >= 1 ? 0.3 : 0, orejas: asusto * 0.5}} />
        </group>
      ) : null}
      {mechon > 0 && t < ev.suelta + 0.6 &&
        Array.from({length: 6}, (_, i) => {
          const u = r(t, ev.suelta, 0.6);
          return <P key={i} geo={esf(0.02, 8)} color="#c3c9d1" position={[ch[0] + (rnd(i) - 0.5) * 0.3 * u, ch[1] + 0.15 + u * 0.3 - u * u * 0.3, ch[2] + (rnd(i + 2) - 0.5) * 0.3 * u]} linea={0} silueta={0.6} sombra={false} />;
        })}
      {asusto > 0.02 && <Sprite tex={texExclama()} pos={[escondido[0] + 0.05, escondido[1] + 0.42, escondido[2] + 0.1]} escala={[0.12, 0.2]} o={asusto} />}
    </ConAcabado>
  );
};
let _excl: THREE.CanvasTexture | null = null;
const texExclama = () =>
  (_excl ??= canvasTex(128, 200, (g) => {
    g.clearRect(0, 0, 128, 200);
    g.font = '900 170px sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 14;
    g.strokeStyle = '#16171c';
    g.strokeText('!', 64, 165);
    g.fillStyle = '#ffd23a';
    g.fillText('!', 64, 165);
  }));

const EscenaAgarra: React.FC<{t: number}> = ({t}) => {
  const agarra = r(t, ev.agarras - 0.3, 0.35);
  const salto = cl((t - (ev.queda - 0.25)) / 0.6);
  const desde: V3 = EN_MESA;
  const piso: V3 = [MESA[0] + 0.75, 0.01, MESA[2] + 0.25];
  const pos: V3 = salto <= 0 ? desde : salto < 1 ? arcoP(desde, piso, salto, 0.25) : [piso[0] + (t - (ev.queda + 0.35)) * 0.8, 0.01, piso[2]];
  const mano = manoTio(lerp(0.3, 0.45, agarra), 1, 1);
  const tuft: V3 = [TIO_M[0] + mano[0] - 0.02, mano[1] + 0.06, TIO_M[2] + mano[2] + 0.02];
  const tiene = r(t, ev.queda - 0.25, 0.2);
  const mira = r(t, ev.mechon - 0.3, 0.4);
  const cam = poseCamara(t, [orbP(ev.pero3 - 0.12, [MESA[0] + 0.15, 1.18, MESA[2] - 0.3], 4.2, -0.12, 0.08, 40), orbP(ev.mechon - 0.4, [MESA[0] + 0.15, 1.25, MESA[2] - 0.3], 4.0, -0.18, 0.1, 40)], 0.8);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={18} />
      <group position={TIO_M}>
        <TioAndino t={t} anda={0} brazos={lerp(0.3, 0.45, agarra) + mira * 0.25} saluda={0} junta={1 - mira * 0.4} baja={mira} />
      </group>
      {salto < 1.4 && (
        <group position={pos} rotation={[0, salto > 0 ? -0.3 : -0.6, 0]} scale={0.32}>
          <Chinchilla t={t} e={{calva: tiene, anda: salto > 0.9 ? 1 : 0, tiembla: agarra * (1 - tiene) * 0.4, mira: 0.3}} />
        </group>
      )}
      {tiene > 0.01 && (
        <group position={[tuft[0], tuft[1] + mira * 0.1, tuft[2]]} scale={1.3}>
          <Mechon o={tiene} />
        </group>
      )}
    </ConAcabado>
  );
};

const EscenaMuerde: React.FC<{t: number}> = ({t}) => {
  const c = casa(t);
  let cam;
  let chp: V3;
  let ry: number;
  let alza = 0;
  let chispa = 0;
  let astillas = 0;
  let chipP: V3 = [0, 0, 0];
  if (t < ev.cables - 0.25) {
    const x = lerp(-JW / 2 + 0.02, JW / 2 - 0.02, 14 / 16);
    chp = JC(x - 0.02, JD / 2 - 0.13);
    ry = -Math.PI / 2 + 0.3;
    alza = 0.35;
    cam = orb([JAULA[0] + 0.1, 0.72, JAULA[2]], 2.6, 0.3, 0.12, 40);
    chipP = [JAULA[0] + x, JY + 0.21, JAULA[2] + JD / 2];
    astillas = ventana(t, ev.barrotes - 0.1, ev.cables - 0.25, 0.1);
  } else if (t < ev.muebles - 0.25) {
    const p = puntoCable(CORTE_U);
    chp = [p[0] - 0.02, 0, p[2] - 0.2];
    ry = -Math.PI / 2 + 0.3;
    cam = orb([p[0] + 0.02, 0.13, p[2] - 0.1], 1.4, -0.35, 0.32, 38);
    chispa = ventana(t, ev.cables + 0.3, ev.cables + 0.75, 0.08);
    chipP = [p[0], 0.05, p[2]];
  } else {
    const leg = enSilla(PATA_MORD);
    chp = [leg[0] + 0.24, 0, leg[2] + 0.08];
    ry = Math.PI + 0.3;
    alza = 0.25;
    cam = orb([leg[0] - 0.05, 0.22, leg[2]], 1.7, -0.45, 0.2, 38);
    astillas = ventana(t, ev.muebles + 0.05, ev.es4, 0.1);
    chipP = [leg[0], 0.14, leg[2]];
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={18} />
      <group position={chp} rotation={[0, ry, 0]} scale={0.32}>
        <Chinchilla t={t} e={{roe: 1, alza, calva: c.calva, tiembla: chispa}} />
      </group>
      {chispa > 0.01 && [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[chipP[0] + (i - 1) * 0.06, chipP[1] + 0.05 + (i % 2) * 0.05, chipP[2] + 0.05]} escala={[0.09, 0.09]} o={chispa} rot={t * 8 + i} />)}
      {astillas > 0.01 &&
        Array.from({length: 7}, (_, i) => {
          const ph = (t * 2.2 + i / 7) % 1;
          return <P key={i} geo={cajaR(0.02, 0.006, 0.012, 0.002)} color={t < ev.cables ? '#b8bec6' : '#e7c08a'} position={[chipP[0] + (rnd(i) - 0.5) * 0.15 * ph, chipP[1] + Math.sin(ph * Math.PI) * 0.12 - ph * 0.1, chipP[2] + 0.05 + ph * 0.12]} rotation={[ph * 9, i, ph * 6]} scale={astillas} linea={0} silueta={0.5} sombra={false} />;
        })}
    </ConAcabado>
  );
};

const EscenaDientes: React.FC<{t: number}> = ({t}) => {
  const crece = r(t, ev.dientes - 0.1, 1.6);
  const gasta = r(t, ev.ramitas + 0.3, 1.1);
  const dientes = lerp(1, lerp(2.7, 1, gasta), crece);
  const heno = r(t, ev.heno - 0.1, 0.3);
  const ramas = r(t, ev.ramitas - 0.1, 0.3);
  const roe = ventana(t, ev.ramitas + 0.25, ev.ahora, 0.15);
  const c = casa(t);
  const cam = poseCamara(
    t,
    [
      orbP(ev.es4 - 0.1, [EN_MESA[0], EN_MESA[1] + 0.2, EN_MESA[2]], 1.25, 0.0, 0.08, 38),
      orbP(ev.crecer - 0.3, [EN_MESA[0] + 0.02, EN_MESA[1] + 0.17, EN_MESA[2]], 0.95, 0.12, 0.04, 36),
      orbP(ev.heno - 0.35, [EN_MESA[0] + 0.05, EN_MESA[1] + 0.15, EN_MESA[2] + 0.05], 1.5, 0.1, 0.22, 40),
    ],
    0.8,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={18} />
      <group position={EN_MESA} rotation={[0, -Math.PI / 2 + roe * 0.6, 0]} scale={0.32}>
        <Chinchilla t={t} e={{dientes, roe, calva: c.calva, alza: roe * 0.15}} />
      </group>
      <group position={[EN_MESA[0] - 0.2, EN_MESA[1], EN_MESA[2] + 0.05]}>
        <Heno k={heno} />
      </group>
      <group position={[EN_MESA[0] + 0.2, EN_MESA[1], EN_MESA[2] + 0.12]}>
        <Ramitas k={ramas} />
      </group>
    </ConAcabado>
  );
};

const EscenaFinal: React.FC<{t: number}> = ({t}) => {
  const c = casa(t);
  const brinco = (t - ev.feliz + 0.25) % 0.9;
  const salto = t > ev.feliz - 0.25 && t < ev.anos + 1 ? Math.max(0, Math.sin((brinco / 0.9) * Math.PI)) : 0;
  const canas = r(t, ev.quince - 0.1, 1.0);
  const TIO_F: V3 = [0.6, 0, -1.4];
  const cam = poseCamara(t, [orbP(ev.ahora - 0.2, [0.1, 1.1, -1.45], 5.2, 0.05, 0.1, 40), orbP(ev.preparate - 0.4, [0.12, 1.2, -1.45], 5.4, 0.08, 0.1, 40)], 1.0);
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesCasa />
      <Sala2 t={t} temp={18} />
      <group position={[EN_JAULA[0], EN_JAULA[1] + salto * 0.16, EN_JAULA[2]]} rotation={[0, -0.6 - salto * 0.8, salto * 0.3]} scale={0.32}>
        <Chinchilla t={t} e={{calva: c.calva * 0.7, mira: 0.3, cola: salto, orejas: salto * 0.4}} />
      </group>
      <group position={TIO_F} rotation={[0, -0.45, 0]}>
        <TioAndino t={t} anda={0} brazos={0} saluda={ventana(t, ev.feliz - 0.2, ev.preparate, 0.3)} canas={canas} />
      </group>
    </ConAcabado>
  );
};

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  if (tr === 'tio') return <EscenaTio t={t} />;
  if (tr === 'jaula') return <EscenaJaula t={t} />;
  if (tr === 'bano') return <EscenaBano t={t} />;
  if (tr === 'humedad') return <EscenaHumedad t={t} />;
  if (tr === 'pelo') return <EscenaPelo t={t} />;
  if (tr === 'poro') return <EscenaPiel t={t} />;
  if (tr === 'polvo') return <EscenaPolvo t={t} />;
  if (tr === 'verano' || tr === 'calor' || tr === 'fresco') return <EscenaCuarto t={t} />;
  if (tr === 'andes' || tr === 'zorro') return <EscenaAndes t={t} />;
  if (tr === 'agarra') return <EscenaAgarra t={t} />;
  if (tr === 'muerde') return <EscenaMuerde t={t} />;
  if (tr === 'dientes') return <EscenaDientes t={t} />;
  return <EscenaFinal t={t} />;
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  chinchilla: (
    <g>
      <path d="M70 76 C88 70 92 44 82 30 C90 46 84 64 70 70Z" fill="#87909c" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={48} cy={64} rx={26} ry={22} fill="#a9b2bd" stroke="#16171c" strokeWidth={4} />
      <circle cx={30} cy={22} r={13} fill="#a9b2bd" stroke="#16171c" strokeWidth={4} />
      <circle cx={56} cy={20} r={13} fill="#a9b2bd" stroke="#16171c" strokeWidth={4} />
      <circle cx={30} cy={22} r={7} fill="#e7aaa8" />
      <circle cx={56} cy={20} r={7} fill="#e7aaa8" />
      <circle cx={42} cy={44} r={20} fill="#a9b2bd" stroke="#16171c" strokeWidth={4} />
      <circle cx={34} cy={42} r={4.5} fill="#16171c" />
      <circle cx={50} cy={42} r={4.5} fill="#16171c" />
      <circle cx={42} cy={52} r={3} fill="#f2a6a2" />
      <path d="M22 52 L8 50 M22 55 L8 58 M62 52 L76 50 M62 55 L76 58" stroke="#3a3436" strokeWidth={2} />
    </g>
  ),
  chile: (
    <g>
      <rect x={10} y={22} width={80} height={56} rx={6} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <rect x={12} y={50} width={76} height={26} fill="#d52b1e" />
      <rect x={12} y={24} width={30} height={26} fill="#0039a6" />
      <path d="M27 30 L29.5 36 L36 36 L31 40 L33 46 L27 42 L21 46 L23 40 L18 36 L24.5 36Z" fill="#ffffff" />
      <rect x={10} y={22} width={80} height={56} rx={6} fill="none" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  champu: (
    <g>
      <rect x={30} y={30} width={40} height={60} rx={12} fill="#f07aa8" stroke="#16171c" strokeWidth={4} />
      <rect x={40} y={16} width={20} height={16} rx={4} fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <circle cx={76} cy={24} r={8} fill="#eaf8ff" stroke="#16171c" strokeWidth={3} />
      <circle cx={84} cy={42} r={5} fill="#eaf8ff" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  manchas: (
    <g>
      <ellipse cx={50} cy={54} rx={38} ry={30} fill="#a9b2bd" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={36} cy={48} rx={10} ry={8} fill="#f6c9c0" stroke="#16171c" strokeWidth={2} />
      <ellipse cx={62} cy={62} rx={9} ry={7} fill="#f6c9c0" stroke="#16171c" strokeWidth={2} />
      <circle cx={46} cy={42} r={3} fill="#7fae4a" />
      <circle cx={68} cy={56} r={3} fill="#7fae4a" />
    </g>
  ),
  medalla: (
    <g>
      <path d="M36 10 L50 40 L64 10Z" fill="#e0453a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={60} r={26} fill="#ffd23a" stroke="#16171c" strokeWidth={4} />
      <text x={50} y={71} textAnchor="middle" fontSize={30} fontWeight={900} fill="#16171c" fontFamily="sans-serif">1</text>
    </g>
  ),
  poro: (
    <g>
      <rect x={10} y={70} width={80} height={18} rx={6} fill="#f1c6b6" stroke="#16171c" strokeWidth={4} />
      {Array.from({length: 11}, (_, i) => (
        <path key={i} d={`M50 72 L${16 + i * 6.8} ${14 + Math.abs(i - 5) * 4}`} stroke={i % 2 ? '#7f8894' : '#a9b2bd'} strokeWidth={3.5} strokeLinecap="round" />
      ))}
    </g>
  ),
  volcan: (
    <g>
      <path d="M10 86 L38 36 L62 36 L90 86Z" fill="#8a7a6c" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M38 36 L44 46 L50 40 L56 46 L62 36Z" fill="#e0453a" />
      <circle cx={46} cy={22} r={9} fill="#c4beb4" stroke="#16171c" strokeWidth={3} />
      <circle cx={60} cy={16} r={7} fill="#c4beb4" stroke="#16171c" strokeWidth={3} />
      <circle cx={34} cy={14} r={6} fill="#c4beb4" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  banoPolvo: (
    <g>
      <path d="M14 46 L86 46 L78 80 C74 88 26 88 22 80Z" fill="#bfe3ef" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M18 56 L82 56 L78 72 L22 72Z" fill="#d2cdc4" />
      <circle cx={36} cy={32} r={8} fill="#dcd8d0" stroke="#16171c" strokeWidth={3} />
      <circle cx={54} cy={26} r={10} fill="#dcd8d0" stroke="#16171c" strokeWidth={3} />
      <circle cx={70} cy={34} r={7} fill="#dcd8d0" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
  montana: (
    <g>
      <path d="M6 86 L38 22 L56 54 L68 36 L94 86Z" fill="#8f8a9a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M38 22 L46 38 L40 34 L32 40Z M68 36 L76 50 L70 46 L62 48Z" fill="#ffffff" />
    </g>
  ),
  abrigo: (
    <g>
      <path d="M30 14 L50 24 L70 14 L88 30 L80 48 L74 44 L74 88 L26 88 L26 44 L20 48 L12 30Z" fill="#a9b2bd" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M50 24 L50 88" stroke="#16171c" strokeWidth={3} />
      <circle cx={42} cy={44} r={3} fill="#16171c" />
      <circle cx={42} cy={62} r={3} fill="#16171c" />
    </g>
  ),
  aireAc: (
    <g>
      <rect x={10} y={20} width={80} height={30} rx={8} fill="#f6f6f2" stroke="#16171c" strokeWidth={4} />
      <path d="M18 42 L82 42" stroke="#16171c" strokeWidth={3} />
      <path d="M26 58 C22 68 32 74 28 84 M50 58 C46 68 56 74 52 84 M74 58 C70 68 80 74 76 84" fill="none" stroke="#5fc1ff" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  zorro: (
    <g>
      <path d="M22 16 L34 40 L16 44Z M78 16 L66 40 L84 44Z" fill="#b9784a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M16 42 C16 30 84 30 84 42 C84 58 62 72 50 88 C38 72 16 58 16 42Z" fill="#b9784a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 56 C40 62 46 72 50 88 C54 72 60 62 70 56 C62 66 38 66 30 56Z" fill="#f0e6d6" />
      <circle cx={36} cy={46} r={4} fill="#16171c" />
      <circle cx={64} cy={46} r={4} fill="#16171c" />
      <circle cx={50} cy={84} r={5} fill="#16171c" />
    </g>
  ),
  mechon: (
    <g>
      <path d="M22 70 C30 40 60 30 80 40 C70 48 74 60 62 66 C50 72 40 66 22 70Z" fill="#a9b2bd" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 64 L20 80 M40 64 L36 84 M52 66 L54 84" stroke="#87909c" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  silla: (
    <g>
      <path d="M28 14 L36 14 L36 50 L66 50 L66 14 L74 14 L74 56 L28 56Z" fill="#b4784a" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <rect x={22} y={52} width={58} height={10} rx={3} fill="#c08a5a" stroke="#16171c" strokeWidth={4} />
      <path d="M28 62 L28 90 M74 62 L74 90" stroke="#16171c" strokeWidth={8} strokeLinecap="round" />
      <path d="M28 62 L28 90 M74 62 L74 90" stroke="#9b6236" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  dientesNaranja: (
    <g>
      <path d="M20 30 C34 18 66 18 80 30 C72 40 28 40 20 30Z" fill="#f2a6a2" stroke="#16171c" strokeWidth={4} />
      <rect x={36} y={34} width={13} height={46} rx={4} fill="#f0a030" stroke="#16171c" strokeWidth={4} />
      <rect x={51} y={34} width={13} height={46} rx={4} fill="#f0a030" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  heno: (
    <g>
      <ellipse cx={50} cy={70} rx={38} ry={16} fill="#d6b458" stroke="#16171c" strokeWidth={4} />
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={`M${20 + i * 7} 70 L${14 + i * 9} ${30 + (i % 3) * 8}`} stroke={i % 2 ? '#c9a548' : '#e2c46a'} strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  ),
  ramitas: (
    <g>
      <path d="M14 76 L86 34 M60 49 L70 26 M34 64 L28 46" stroke="#16171c" strokeWidth={11} strokeLinecap="round" />
      <path d="M14 76 L86 34 M60 49 L70 26 M34 64 L28 46" stroke="#a06a40" strokeWidth={6} strokeLinecap="round" />
      <path d="M18 40 L80 82" stroke="#16171c" strokeWidth={11} strokeLinecap="round" />
      <path d="M18 40 L80 82" stroke="#8a5a36" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  barrotes: (
    <g>
      <rect x={14} y={14} width={72} height={72} rx={6} fill="none" stroke="#16171c" strokeWidth={5} />
      {[28, 42, 58, 72].map((x) => (
        <path key={x} d={`M${x} 16 L${x} 84`} stroke="#9aa3ad" strokeWidth={5} />
      ))}
      <path d="M58 44 L62 50 L56 56" fill="none" stroke="#e0453a" strokeWidth={4} />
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
  [ev.chile - 0.05, 'chile', 'de Chile'],
  [ev.orejas - 0.05, 'chinchilla', 'orejas redondas'],
  [ev.chinchilla1 - 0.05, 'chinchilla', 'chinchilla', 'ok', ev.chinchilla1 + 0.3],
  [ev.jaula - 0.05, 'jaula', 'una jaula', 'ok', ev.sala],
  [ev.dias - 0.05, 'calendario', 'a los días'],
  [ev.huele - 0.05, 'olor', 'huele a humedad'],
  [ev.denso - 0.05, 'medalla', 'el pelo más denso'],
  [ev.agua2 - 0.05, 'gota', 'el agua queda atrapada'],
  [ev.agua3 - 0.25, 'gota', 'baño con agua', 'no', ev.agua3],
  [ev.ceniza - 0.05, 'volcan', 'como ceniza de volcán'],
  [ev.verano - 0.05, 'sol', 'en verano'],
  [ev.andes - 0.05, 'montana', 'los Andes'],
  [ev.abrigo - 0.05, 'abrigo', 'su abrigo de pelo'],
  [ev.morir - 0.05, 'calavera', 'se puede morir'],
  [ev.fresco - 0.05, 'aireAc', 'un cuarto fresco', 'ok', ev.clima],
  [ev.agarras - 0.05, 'mano', 'la agarras'],
  [ev.zorro - 0.05, 'zorro', 'un zorro'],
  [ev.enferma - 0.05, 'enfermo', 'enferma', 'no', ev.enferma + 0.3],
  [ev.barrotes - 0.05, 'barrotes', 'los barrotes'],
  [ev.muebles - 0.05, 'silla', 'los muebles'],
  [ev.heno - 0.05, 'heno', 'heno', 'ok', ev.heno + 0.3],
  [ev.feliz - 0.05, 'chinchilla', 'chinchilla feliz', 'ok', ev.feliz + 0.3],
];
const DER: Ic[] = [
  [ev.gris - 0.05, 'chinchilla', 'bolita gris'],
  [ev.cola - 0.05, 'ardilla', 'cola de ardilla'],
  [ev.felicidades + 0.3, '', ''],
  [ev.champu - 0.05, 'champu', 'agua y champú', 'ok', ev.listo],
  [ev.manchas - 0.05, 'manchas', 'manchas peladas'],
  [ev.poro - 0.05, 'poro', '+50 pelos por poro'],
  [ev.hongos - 0.05, 'hongo', 'hongos'],
  [ev.polvo - 0.05, 'banoPolvo', 'baño de polvo', 'ok', ev.bano],
  [ev.respirando - 0.05, 'termometro', 'respira rápido'],
  [ev.frio - 0.05, 'copo', 'hace frío'],
  [ev.veinticinco - 0.05, 'termometro', 'más de 25°'],
  [ev.clima - 0.05, 'copo', 'su clima', 'ok', ev.clima + 0.3],
  [ev.mechon - 0.05, 'mechon', 'un mechón de pelo'],
  [ev.suelta - 0.05, 'mechon', 'suelta el pelo'],
  [ev.asusto - 0.05, 'temblar', 'se asustó'],
  [ev.cables - 0.05, 'cable', 'los cables'],
  [ev.crecer - 0.05, 'dientesNaranja', 'dientes que crecen'],
  [ev.ramitas - 0.05, 'ramitas', 'ramitas', 'ok', ev.ramitas + 0.3],
  [ev.quince - 0.05, 'calendario', '+15 años'],
];

const ROJAS = new Set(['chile', 'bolita', 'gris', 'pelo', 'suavecito', 'orejas', 'redondas', 'cola', 'ardilla', 'felicidades', 'chinchilla', 'jaula', 'sala', 'bañas', 'agua', 'champú', 'listo', 'días', 'manchas', 'peladas', 'huele', 'humedad', 'denso', 'tierra', 'poro', '50', 'pelos', 'atrapada', 'hongos', 'baña', 'revuelca', 'polvo', 'especial', 'ceniza', 'volcán', 'baño', 'verano', 'tirada', 'rápido', 'andes', 'frío', 'abrigo', '25', 'grados', 'morir', 'calor', 'cuarto', 'fresco', 'clima', 'agarras', 'mechón', 'mano', 'zorro', 'atrapa', 'suelta', 'escapa', 'enferma', 'asustó', 'muerde', 'barrotes', 'cables', 'muebles', 'dientes', 'crecer', 'heno', 'ramitas', 'gastarlos', 'feliz', '15', 'años']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const ChinchillaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo =
    tr === 'andes' || tr === 'zorro'
      ? 'linear-gradient(#6fb2e6, #bfe0f6 55%, #e8f2f8)'
      : tr === 'poro'
        ? 'linear-gradient(#f6d6cc, #e9b8aa)'
        : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  const nPelos = Math.round(N_PELOS * cl((t - (ev.salen2 - 0.15)) / (ev.pelos + 0.3 - ev.salen2)));
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 140, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto={nPelos >= 50 ? '+50 PELOS' : `${nPelos} PELOS`} color="#ffffff" o={ventana(t, ev.salen2 - 0.2, ev.agua2 - 0.2, 0.2)} y={430} size={120} fuente={FUENTE} />
      <Titulo texto={`${t < ev.necesita1 ? Math.round(lerp(15, 27.5, r(t, ev.pasando - 0.1, ev.grados - ev.pasando + 0.4))) : Math.round(lerp(27.5, 18, r(t, ev.necesita1 + 0.3, 1.6)))}°`} color={t < ev.necesita1 + 0.8 && t > ev.veinticinco - 0.1 ? '#e0302a' : '#2f6fe0'} o={ventana(t, ev.pasando - 0.1, ev.clima + 0.3, 0.2)} y={430} size={150} fuente={FUENTE} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.anos + 0.1} texto="+15 AÑOS" sub="de compañía" color="#7a5ab0" top={420} />
      <NombreFlecha t={t} t0={ev.chinchilla1 - 0.05} texto="CHINCHILLA" x={540} y={1150} desde={[720, 1080]} punta={[620, 900]} hasta={ev.metes - 0.5} />
      <Audio src={staticFile('chinchilla/voz.wav')} />
      <Audio src={staticFile('chinchilla/musica.wav')} />
    </AbsoluteFill>
  );
};
