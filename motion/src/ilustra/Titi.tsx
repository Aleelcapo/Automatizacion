import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/titi.json';
import {Camara, G, P, Pose, canvasTex, cil, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, Cuenco, LucesSuaves, PostAO, Tio2, cajaR, capsula} from './acabado';
import {Sala, tele} from './Fenec';
import {SEL, Selva, Trepador, enRama} from './selva';

export const DURACION_TITI = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  brasil: T('brasil'),
  monito: T('monito'),
  ardilla: T('ardilla'),
  mechones: T('mechones'),
  audifonos: T('audífonos'),
  felicidades: T('felicidades'),
  titi: T('tití', 1),
  pones: T('pones'),
  cuarto: T('cuarto'),
  platano: T('plátano', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  grita: T('grita'),
  sales: T('sales'),
  casa: T('casa', 1),
  es1: T('selva', 1) - 0.4,
  familias: T('familias'),
  abrazado: T('abrazado'),
  solo: T('solo', 1),
  desespera: T('desespera'),
  familia: T('familia', 1),
  alcanzas: T('alcanzas'),
  pero2: T('pero', 2),
  huele: T('huele'),
  raro: T('raro'),
  es2: T('frota') - 0.4,
  frota: T('frota'),
  orina: T('orina'),
  muebles: T('muebles'),
  marca: T('marca'),
  olor: T('olor'),
  suciedad: T('suciedad'),
  firma: T('firma'),
  pero3: T('pero', 3),
  doblan: T('doblan'),
  huesos: T('huesos', 1),
  es3: T('sol', 1) - 0.8,
  sol: T('sol', 1),
  lampara: T('lámpara'),
  especial: T('especial'),
  fuertes: T('fuertes'),
  ventana: T('ventana'),
  llega: T('llega'),
  sol2: T('sol', 2),
  pero4: T('pero', 4),
  platano2: T('plátano', 2),
  es4: T('naturaleza') - 0.4,
  insectos: T('insectos'),
  frutas: T('frutas'),
  goma: T('goma'),
  arboles: T('árboles'),
  dulces: T('dulces'),
  enferma: T('enferma'),
  pero5: T('pero', 5),
  importante: T('importante'),
  es5: T('monos') - 0.4,
  enfermedades: T('enfermedades'),
  ellos: T('ellos'),
  ilegal: T('ilegal'),
  ahora: T('ahora'),
  feliz: T('feliz'),
  aunque: T('aunque'),
  selva2: T('selva', 2),
  familia2: T('familia', 2),
};

// ---------- tití ----------
const GRIS = '#8f857a';
const OSC = '#4a3c32';
const CARA = '#e2d2bc';
let _anillos: THREE.CanvasTexture | null = null;
const texAnillos = () =>
  (_anillos ??= canvasTex(
    256,
    32,
    (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#d8d0c4' : '#4e443c';
        g.fillRect(i * 32, 0, 32, 32);
      }
    },
    [2, 1],
  ));
const geoCola = G('tiCola', () =>
  tuboAhusado(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.06, -0.04, 0), new THREE.Vector3(-0.1, -0.12, 0.01), new THREE.Vector3(-0.1, -0.2, -0.01), new THREE.Vector3(-0.07, -0.26, 0), new THREE.Vector3(-0.03, -0.28, 0)],
    (u) => lerp(0.017, 0.008, u),
    40,
    10,
  ),
);

/** Tití mirando a +X, sentado o en cuatro patas, patas en y=0. */
export const Titi: React.FC<{
  t: number;
  sentado?: number;
  anda?: number;
  grita?: number;
  triste?: number;
  tiembla?: number;
  feliz?: number;
  come?: number;
  mira?: number;
  frota?: number;
  abraza?: number;
}> = ({t, sentado = 1, anda = 0, grita = 0, triste = 0, tiembla = 0, feliz = 0, come = 0, mira = 0, frota = 0, abraza = 0}) => {
  const cic = t * 11;
  const pata = (f: number) => Math.sin(cic + f) * 0.6 * anda;
  const temb = tiembla * Math.sin(t * 50) * 0.002;
  const bote = anda * Math.abs(Math.sin(cic)) * 0.006 + feliz * Math.abs(Math.sin(t * 8)) * 0.008;
  const incl = lerp(-Math.PI / 2 + 0.25, -0.15, sentado);
  const meneo = frota * Math.sin(t * 14) * 0.25;
  const resp = 1 + Math.sin(t * 3) * 0.03;
  return (
    <group position={[temb, bote, 0]} rotation={[0, meneo * 0.3, 0]}>
      {/* patas traseras */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.04, s * 0.026]} rotation={[0, 0, pata(s > 0 ? Math.PI : 0) + sentado * 1.1]}>
          <P geo={capsula(0.014, 0.03)} color={GRIS} position={[0, -0.02, 0]} />
          <P geo={esf(0.011, 8)} color={OSC} position={[0.008, -0.04, 0]} scale={[1.5, 0.6, 1]} />
        </group>
      ))}
      {/* cola anillada */}
      <group position={[-0.03, 0.04, 0]} rotation={[0, meneo, lerp(0.9, 0.3, sentado) + Math.sin(t * 1.6) * 0.06]}>
        <P geo={geoCola} color="#ffffff" mapa={texAnillos()} />
      </group>
      <group position={[0, 0.04, 0]} rotation={[0, 0, incl]}>
        {/* cuerpo */}
        <P geo={capsula(0.036, 0.055, 18)} color={GRIS} position={[0, 0.045, 0]} scale={[1, resp, 0.95]} />
        {[0.02, 0.04, 0.06].map((y, i) => (
          <P key={i} geo={capsula(0.004, 0.03)} color={OSC} position={[-0.034, y, 0]} rotation={[Math.PI / 2, 0, 0]} silueta={0} linea={0} />
        ))}
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ab = abraza * 1.2;
          const cm = s > 0 ? come * 1.6 : 0;
          return (
            <group key={s} position={[0.02, 0.075, s * 0.03]} rotation={[s * ab * 0.6, 0, -incl - Math.PI / 2 * (1 - sentado) + 0.3 + pata(s > 0 ? 0 : Math.PI) + cm + ab + (grita > 0 ? 1.4 : 0)]}>
              <P geo={capsula(0.01, 0.045)} color={GRIS} position={[0, -0.03, 0]} />
              <P geo={esf(0.01, 8)} color={OSC} position={[0.004, -0.058, 0]} />
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0.006, 0.11, 0]} rotation={[mira * 0.4, mira * 0.6, -incl - 0.1 - triste * 0.35]}>
          <P geo={esf(0.036, 26)} color={OSC} scale={[1, 0.98, 1.05]} />
          <P geo={esf(0.026, 18)} color={CARA} position={[0.02, -0.006, 0]} scale={[0.7, 0.95, 1]} silueta={0} />
          {/* mancha blanca de la frente */}
          <P geo={esf(0.008, 10)} color="#ffffff" position={[0.03, 0.022, 0]} scale={[0.6, 1, 0.8]} silueta={0} linea={0} />
          {/* ojos */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.033, 0.006, s * 0.013]}>
              <P geo={esf(0.0085, 12)} color="#2a1810" scale={[0.6, triste > 0.5 ? 0.6 : 1, 1]} silueta={0.5} />
              <P geo={esf(0.0025, 6)} color="#ffffff" position={[0.004, 0.003, s * 0.002]} silueta={0} linea={0} sombra={false} />
            </group>
          ))}
          <P geo={esf(0.005, 8)} color="#3a2a22" position={[0.044, -0.01, 0]} silueta={0} />
          {/* boca */}
          {grita > 0.05 ? (
            <P geo={esf(0.01, 10)} color="#8a2f30" position={[0.04, -0.022, 0]} scale={[0.8, 1.3 * grita, 1]} silueta={0} />
          ) : (
            <P geo={capsula(0.0018, 0.012)} color="#3a2a22" position={[0.042, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} silueta={0} linea={0} />
          )}
          {/* mechones blancos: audífonos */}
          {[-1, 1].map((s) => (
            <group key={s} position={[-0.004, 0.006, s * 0.04]}>
              {[0, 1, 2, 3, 4].map((k) => (
                <P key={k} geo={esf(0.016, 12)} color="#f6f2ea" position={[Math.cos(k * 1.25) * 0.012, Math.sin(k * 1.25) * 0.014, s * 0.008]} scale={[0.8, 1, 0.7]} silueta={k === 0 ? 1 : 0.6} />
              ))}
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const Platano: React.FC<{mordido?: number}> = ({mordido = 0}) => (
  <group>
    <P geo={G('platano', () => tuboAhusado([new THREE.Vector3(-0.05, 0.02, 0), new THREE.Vector3(-0.02, 0.0, 0), new THREE.Vector3(0.02, 0.0, 0), new THREE.Vector3(0.05, 0.02, 0)], (u) => 0.012 + Math.sin(u * Math.PI) * 0.006, 20, 10))} color="#f2d040" scale={[1 - mordido * 0.5, 1, 1]} />
    <P geo={capsula(0.003, 0.01)} color="#5a4020" position={[-0.055, 0.025, 0]} rotation={[0, 0, 0.6]} silueta={0} />
  </group>
);
const Germen: React.FC<{t: number; i: number}> = ({t, i}) => (
  <group rotation={[t + i, t * 1.3, 0]}>
    <P geo={esf(0.025, 12)} color="#8ad04a" />
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <P key={k} geo={capsula(0.004, 0.016)} color="#6ab034" position={[Math.cos(k) * 0.025, Math.sin(k * 1.7) * 0.025, Math.sin(k) * 0.02]} rotation={[k, k * 2, 0]} silueta={0.4} linea={0} />
    ))}
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.005, 6)} color="#1a1a1a" position={[0.022, 0.006, s * 0.008]} silueta={0} linea={0} />
    ))}
  </group>
);
const LamparaUV: React.FC<{o: number; t: number}> = ({o, t}) => {
  if (o <= 0.01) return null;
  return (
    <group scale={[o, 1, 1]}>
      <P geo={cajaR(0.5, 0.04, 0.09, 0.012)} color="#3e4048" position={[0, 0.03, 0]} />
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.44, 12]} />
        <meshBasicMaterial color="#d2b0ff" toneMapped={false} />
      </mesh>
      <Halo pos={[0, -0.05, 0.02]} o={0.35 * o} escala={0.3} color="#b47bff" />
      {Array.from({length: 5}, (_, i) => {
        const ph = (t * 0.9 + i / 5) % 1;
        return <Sprite key={i} tex={texEstrella()} pos={[-0.18 + i * 0.09, -0.05 - ph * 0.45, 0.04]} escala={[0.03, 0.03]} o={o * (1 - ph * 0.7)} rot={t * 3 + i} />;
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
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ESC = 1.6;
const TIO_X = -0.55;
const SOFA: V3 = [-1.25, 0.565, -1.4];
const TREP: V3 = [1.5, 0, -1.3];
const PLAT_ALTA: V3 = [TREP[0] - 0.45, 2.02, TREP[2] - 0.2];
const PLAT_BAJA: V3 = [TREP[0] + 0.45 + 0.1, 1.27, TREP[2] + 0.1 + 0.12];
const ALFEIZAR: V3 = [0.6, 1.2, -1.82];

type Tramo = 'tio' | 'cuarto' | 'grita' | 'familia' | 'sola' | 'familia2' | 'huele' | 'firma' | 'huesos' | 'solSelva' | 'lampara' | 'ventana' | 'suSol' | 'platano' | 'comida' | 'dulces' | 'importante' | 'germenes' | 'final' | 'selvaFinal';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'cuarto';
  if (t < ev.es1) return 'grita';
  if (t < ev.solo - 0.25) return 'familia';
  if (t < ev.familia - 0.6) return 'sola';
  if (t < ev.pero2 - 0.15) return 'familia2';
  if (t < ev.es2) return 'huele';
  if (t < ev.pero3 - 0.15) return 'firma';
  if (t < ev.es3) return 'huesos';
  if (t < ev.lampara - 0.6) return 'solSelva';
  if (t < ev.ventana - 1.0) return 'lampara';
  if (t < ev.sol2 - 0.8) return 'ventana';
  if (t < ev.pero4 - 0.15) return 'suSol';
  if (t < ev.es4) return 'platano';
  if (t < ev.dulces - 0.3) return 'comida';
  if (t < ev.pero5 - 0.15) return 'dulces';
  if (t < ev.es5) return 'importante';
  if (t < ev.ahora - 0.2) return 'germenes';
  if (t < ev.aunque - 0.2) return 'final';
  return 'selvaFinal';
};
const EN_SELVA = new Set<Tramo>(['familia', 'familia2', 'solSelva', 'comida', 'selvaFinal']);
const FAM: V3[] = [
  [-0.09, 0, 0.02],
  [0.09, 0, -0.01],
  [0.19, 0, 0.02],
];

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.7, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
  const m: React.ComponentProps<typeof Titi> = {t};
  let mp: V3 = SOFA;
  let mry = -0.4;
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let extra: React.ReactNode = null;
  let familia = false;
  let puerta = 0;
  let tio: React.ReactNode = null;
  const trep = t > ev.lampara - 0.6;
  const uv = tr === 'lampara' ? r(t, ev.especial - 0.4, 0.5) : tr === 'suSol' || (trep && tr !== 'ventana') ? 1 : 0;
  const rama: V3 = enRama(0.45);

  if (tr === 'tio') {
    const ff: V3 = [TIO_X + 0.02, 1.15, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.6, 1.75, 4.6], [-1.2, 1.25, 0], 40],
        orbP(ev.monito - 0.5, ff, 1.3, 0.3, 0.12, 30),
        orbP(ev.mechones - 0.4, mas(ff, [0.02, 0.1, 0]), 0.75, 0.6, 0.08, 26),
        [ev.felicidades - 0.25, [-0.3, 1.7, 3.9], [-0.55, 1.35, 0], 40],
      ],
      0.8,
    );
    m.mira = Math.sin(t * 1.4) * 0.5;
  } else if (tr === 'cuarto' || tr === 'platano') {
    mp = SOFA;
    mry = -0.4;
    m.come = 0.8 + Math.sin(t * 4) * 0.2;
    extra = (
      <group position={mas(SOFA, [0.075, 0.12, 0.05])} rotation={[0, -0.4, 1.2]} scale={1.4}>
        <Platano mordido={r(t, ev.platano, 2)} />
      </group>
    );
    if (tr === 'platano')
      extra = (
        <>
          {extra}
          <group position={mas(SOFA, [0.25, 0.0, 0.18])}>
            <Cuenco color="#f4efe6" comida="#f2d040" n={0} />
            {[0, 1, 2].map((i) => (
              <group key={i} position={[(i - 1) * 0.04, 0.05, 0]} rotation={[0, i * 0.6, 0.2]} scale={1.3}>
                <Platano />
              </group>
            ))}
          </group>
        </>
      );
    cam = tr === 'cuarto' ? orb(mas(SOFA, [0.05, 0.12, 0]), lerp(1.3, 1.15, r(t, ev.pones, 3)), 0.35, 0.14, 38) : orb(mas(SOFA, [0.12, 0.1, 0.05]), lerp(1.2, 1.0, r(t, ev.pero4, 2)), 0.4, 0.2, 38);
  } else if (tr === 'grita') {
    mp = SOFA;
    mry = -2.2;
    puerta = 1 - r(t, ev.sales - 0.2, 0.8);
    const tioSale = r(t, ev.pero1, 2.2);
    tio = (
      <group position={[lerp(-1.8, -3.2, tioSale), 0, lerp(0.2, 0.55, tioSale)]} rotation={[0, -Math.PI / 2, 0]} scale={tioSale < 0.95 ? 1 : 0}>
        <Tio2 t={t} anda={1} brazos={0} saluda={0} />
      </group>
    );
    m.grita = t > ev.grita - 0.1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 0;
    cam = poseCamara(t, [orbP(ev.pero1 - 0.15, [-2.2, 0.9, -0.5], 2.4, 0.85, 0.12, 42), orbP(ev.grita - 0.3, mas(SOFA, [-0.02, 0.12, 0]), 1.0, -0.25, 0.1, 36)], 0.8);
  } else if (tr === 'familia' || tr === 'familia2') {
    familia = true;
    mp = rama;
    mry = -1.1;
    m.abraza = 1;
    m.feliz = tr === 'familia2' ? 1 : 0;
    cam = tr === 'familia' ? poseCamara(t, [orbP(ev.es1, mas(rama, [0.05, 0.1, 0]), 1.6, 0.25, 0.05, 40), orbP(ev.abrazado - 0.5, mas(rama, [0.05, 0.08, 0]), 1.0, 0.3, 0.05, 36)], 0.9) : orb(mas(rama, [0.05, 0.09, 0]), lerp(1.0, 1.5, r(t, ev.familia - 0.6, 2.5)), 0.25, 0.05, 36);
  } else if (tr === 'sola') {
    mp = SOFA;
    mry = -0.3;
    m.triste = 1;
    m.tiembla = 1;
    m.grita = t > ev.desespera - 0.1 ? 0.5 + 0.3 * Math.abs(Math.sin(t * 10)) : 0;
    cam = orb(mas(SOFA, [0.05, 0.12, 0]), lerp(0.9, 1.1, r(t, ev.solo, 1.5)), 0.4, 0.12, 36);
  } else if (tr === 'huele' || tr === 'firma') {
    mp = SOFA;
    mry = tr === 'firma' ? 2.4 : -0.4;
    m.frota = tr === 'firma' ? ventana(t, ev.frota - 0.2, ev.muebles + 0.3, 0.2) : 0;
    m.feliz = tr === 'firma' && t > ev.firma - 0.4 ? 1 : 0;
    const olor = tr === 'huele' ? r(t, ev.huele - 0.3, 0.5) : r(t, ev.marca - 0.3, 0.5) * (1 - r(t, ev.suciedad, 0.5));
    extra = (
      <>
        {Array.from({length: 6}, (_, i) => {
          const base: V3 = i < 3 ? mas(SOFA, [-0.3 + i * 0.3, 0.1, 0.05]) : [0.2 + (i - 3) * 0.7, 0.5, -1.6];
          return <Sprite key={i} tex={texOndas()} pos={[base[0], base[1] + 0.15 + ((t * 0.3 + i * 0.2) % 0.2), base[2]]} escala={[0.12, 0.2]} o={olor * 0.9} rot={Math.PI / 2} />;
        })}
        {tr === 'firma' && t > ev.orina - 0.2 && (
          <mesh position={mas(SOFA, [-0.08, 0.002, 0.05])} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.05, 20]} />
            <meshBasicMaterial color="#e8d050" transparent opacity={0.7} depthWrite={false} />
          </mesh>
        )}
      </>
    );
    cam = tr === 'huele' ? orb(mas(SOFA, [0.3, 0.2, 0]), lerp(2.6, 2.3, r(t, ev.pero2, 3)), 0.45, 0.15, 42) : poseCamara(t, [orbP(ev.es2, mas(SOFA, [0.0, 0.12, 0]), 1.0, 0.4, 0.15, 36), orbP(ev.marca - 0.4, mas(SOFA, [0.2, 0.2, 0]), 2.0, 0.45, 0.15, 40), orbP(ev.firma - 0.6, mas(SOFA, [0.0, 0.12, 0]), 1.0, 0.45, 0.12, 36)], 0.9);
  } else if (tr === 'huesos') {
    const u = r(t, ev.pero3, 2.5);
    mp = [lerp(0.4, 0.0, u), 0, -0.8];
    mry = Math.PI;
    m.sentado = 0;
    m.anda = 0.6;
    m.tiembla = 0.6;
    m.triste = 1;
    cam = orb(mas(mp, [0, 0.08, 0]), 1.1, 0.5, 0.15, 36);
  } else if (tr === 'solSelva') {
    mp = rama;
    mry = -1.0;
    m.feliz = 1;
    cam = orb(mas(rama, [0, 0.12, 0]), 1.1, 0.35, 0.1, 36);
    extra = Array.from({length: 6}, (_, i) => {
      const ph = (t * 0.6 + i / 6) % 1;
      return <Sprite key={i} tex={texEstrella()} pos={[rama[0] - 0.2 + i * 0.08, rama[1] + 0.6 - ph * 0.5, rama[2] + 0.05]} escala={[0.04, 0.04]} o={1 - ph} rot={t + i} />;
    });
  } else if (tr === 'lampara' || tr === 'suSol') {
    mp = PLAT_BAJA;
    mry = -0.5;
    m.feliz = tr === 'suSol' ? 1 : r(t, ev.fuertes - 0.3, 0.3);
    cam = orb(mas(PLAT_BAJA, [0, 0.18, 0]), tr === 'lampara' ? 1.5 : lerp(1.3, 1.1, r(t, ev.sol2 - 0.8, 1.2)), 0.3, 0.1, 38);
  } else if (tr === 'ventana') {
    mp = ALFEIZAR;
    mry = Math.PI / 2;
    m.triste = r(t, ev.llega - 0.3, 0.3);
    cam = orb(mas(ALFEIZAR, [0, 0.15, 0.05]), 1.2, -0.5, 0.05, 38);
    extra = Array.from({length: 4}, (_, i) => {
      const ph = (t * 0.8 + i / 4) % 1;
      return <Sprite key={i} tex={texEstrella()} pos={[ALFEIZAR[0] - 0.3 + i * 0.18, 2.1 - ph * 0.3, -2.05]} escala={[0.05, 0.05]} o={1 - ph} rot={t + i} />;
    });
  } else if (tr === 'comida') {
    mp = rama;
    mry = 0.4;
    const goma = t > ev.goma - 0.4;
    m.come = goma ? 1 : 0.6 + 0.3 * Math.sin(t * 5);
    extra = (
      <>
        <group position={mas(rama, [0.22, 0.0, 0.03])} scale={r(t, ev.insectos - 0.3, 0.3) * 1.4}>
          <P geo={esf(0.012, 8)} color="#5a4020" scale={[1.6, 0.7, 0.8]} position={[0, 0.01, 0]} />
        </group>
        <group position={mas(rama, [-0.18, 0.02, 0.03])} scale={r(t, ev.frutas - 0.3, 0.3)}>
          {[0, 1, 2].map((i) => (
            <P key={i} geo={esf(0.025, 12)} color={['#e0453a', '#f2a03a', '#7a3a8a'][i]} position={[i * 0.04, 0.02, 0]} />
          ))}
        </group>
        {/* goma del árbol: gotas ámbar en el tronco */}
        <group position={[SEL + 0.0, 1.55, -0.6 + 0.22]} scale={r(t, ev.goma - 0.3, 0.4)}>
          {[0, 1, 2].map((i) => (
            <P key={i} geo={esf(0.025, 12)} color="#e8a030" position={[i * 0.02 - 0.02, -i * 0.04, 0]} scale={[0.8, 1.3, 0.6]} />
          ))}
        </group>
      </>
    );
    if (goma) {
      mp = [SEL + 0.15, 1.45, -0.6 + 0.22];
      mry = Math.PI * 0.85;
    }
    cam = poseCamara(t, [orbP(ev.es4, mas(rama, [0, 0.1, 0]), 1.2, 0.3, 0.1, 38), orbP(ev.goma - 0.5, [SEL + 0.1, 1.5, -0.35], 1.4, 0.45, 0.05, 38)], 0.8);
  } else if (tr === 'dulces') {
    mp = SOFA;
    mry = -0.4;
    m.come = t < ev.enferma - 0.3 ? 0.8 : 0;
    m.triste = r(t, ev.enferma - 0.3, 0.4);
    m.tiembla = m.triste;
    extra = (
      <group position={mas(SOFA, [0.22, 0.0, 0.15])}>
        {Array.from({length: 5}, (_, i) => (
          <group key={i} position={[(rnd(i) - 0.5) * 0.15, 0.015, (rnd(i + 3) - 0.5) * 0.15]}>
            <P geo={esf(0.018, 10)} color={['#ff6fa3', '#5fc1ff', '#ffd23a'][i % 3]} />
          </group>
        ))}
      </group>
    );
    cam = orb(mas(SOFA, [0.1, 0.1, 0.05]), 1.1, 0.4, 0.2, 36);
  } else if (tr === 'importante' || tr === 'germenes' || tr === 'final') {
    mp = PLAT_BAJA;
    mry = -0.5;
    m.feliz = tr === 'final' ? r(t, ev.feliz - 0.3, 0.3) : 0;
    if (tr === 'germenes') {
      tio = (
        <group position={[TREP[0] - 0.6, 0, TREP[2] + 0.25]} rotation={[0, Math.PI / 2 - 0.2, 0]}>
          <Tio2 t={t} anda={0} brazos={0} saluda={0} />
        </group>
      );
      const ida = r(t, ev.enfermedades - 0.5, 1.0);
      const vuelta = r(t, ev.ellos - 1.0, 1.0);
      const a: V3 = mas(PLAT_BAJA, [0.05, 0.15, 0.02]);
      const b: V3 = [TREP[0] - 0.45, 2.0, TREP[2] + 0.3];
      extra = [0, 1, 2].map((i) => {
        const u = vuelta > 0 ? 1 - vuelta : ida;
        const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.2 + i * 0.05, lerp(a[2], b[2], u) + i * 0.04] as V3;
        return (
          <group key={i} position={p} scale={(ida > 0 ? 1 : 0) * (1 - r(t, ev.ilegal - 0.5, 0.4)) * 1.2}>
            <Germen t={t} i={i} />
          </group>
        );
      });
      cam = orb([TREP[0] - 0.05, 1.5, TREP[2] + 0.25], 3.6, 0.1, 0.04, 42);
    } else cam = orb(mas(PLAT_BAJA, [0, 0.18, 0]), lerp(1.4, 1.2, r(t, tr === 'final' ? ev.ahora : ev.pero5, 3)), 0.3, 0.1, 38);
  } else {
    familia = true;
    mp = rama;
    mry = -1.1;
    m.abraza = 1;
    m.feliz = 1;
    cam = orb(mas(rama, [0.05, 0.09, 0]), lerp(1.0, 2.2, r(t, ev.aunque, 3.5)), 0.25, lerp(0.05, -0.1, r(t, ev.aunque, 3.5)), 38);
  }

  const luz = enSelva ? (
    <LucesSuaves area={4} centro={[SEL + 0.6, 1.2, -0.6]} dir={[0.5, 1, 0.5]} sol={1.25} cielo={2.3} tono="#fff2d8" />
  ) : (
    <LucesSuaves area={3.8} centro={[0.0, 0.8, -0.8]} dir={[-0.45, 1, 0.6]} sol={1.15} cielo={2.35} tono="#fff4e2" />
  );
  const enMano = tr === 'tio';

  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={enSelva ? 0.5 : 0.3} fuerza={0.35} />
      {!enSelva && <Sala t={t} noche={0} e={{puerta}} sinCama sinComida />}
      {!enSelva && trep && (
        <group position={TREP}>
          <Trepador />
        </group>
      )}
      {!enSelva && trep && (
        <group position={[PLAT_BAJA[0] - 0.05, PLAT_BAJA[1] + 0.55, PLAT_BAJA[2]]}>
          <LamparaUV o={uv} t={t} />
        </group>
      )}
      {enSelva && <Selva t={t} noche={0} colmena={0} flor={0} />}
      {familia &&
        FAM.map((f, i) => (
          <group key={i} position={mas(rama, [f[0] * 1.2, 0, f[2]])} rotation={[0, -1.1 + (i - 1) * 0.15, 0]} scale={ESC * (i === 2 ? 0.7 : 1)}>
            <Titi t={t + i * 0.7} abraza={1} feliz={0.5} mira={Math.sin(t + i) * 0.3} />
          </group>
        ))}
      {enMano && (
        <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
          <Tio2 t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.05, 0.64]} rotation={[0, -0.5, 0]} scale={1.6}>
            <Titi t={t} mira={m.mira} />
          </group>
        </group>
      )}
      {!enMano && (
        <group position={mp} rotation={[0, mry, 0]} scale={ESC}>
          <Titi {...m} />
        </group>
      )}
      {(m.grita ?? 0) > 0 && !enMano && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[mp[0] + 0.06 + i * 0.06, mp[1] + 0.3, mp[2] + 0.08]} escala={[0.06, 0.12]} o={1} rot={-1.2} />)}
      {tio}
      {extra}
    </ConAcabado>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  titi: (
    <g>
      <circle cx={50} cy={50} r={22} fill="#4a3c32" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={54} cy={54} rx={12} ry={14} fill="#e2d2bc" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <circle cx={50 + s * 26} cy={48} r={13} fill="#f6f2ea" stroke="#16171c" strokeWidth={3} />
          <circle cx={50 + s * 7} cy={50} r={3.5} fill="#16171c" />
        </g>
      ))}
      <circle cx={50} cy={36} r={4} fill="#fff" />
    </g>
  ),
  audifonos: (
    <g>
      <path d="M22 56 C22 22 78 22 78 56" fill="none" stroke="#16171c" strokeWidth={6} />
      <rect x={14} y={50} width={16} height={26} rx={6} fill="#f6f2ea" stroke="#16171c" strokeWidth={4} />
      <rect x={70} y={50} width={16} height={26} rx={6} fill="#f6f2ea" stroke="#16171c" strokeWidth={4} />
    </g>
  ),
  ardilla: (
    <g>
      <path d="M30 80 C10 70 14 30 36 30 C46 30 44 46 36 52" fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={58} cy={64} rx={16} ry={18} fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <circle cx={62} cy={40} r={11} fill="#c98a3e" stroke="#16171c" strokeWidth={4} />
      <circle cx={66} cy={38} r={2.5} fill="#16171c" />
    </g>
  ),
  platano: (
    <g>
      <path d="M20 40 C30 80 70 84 84 56 C70 70 40 66 30 36Z" fill="#f2d040" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M20 40 L24 30" stroke="#5a4020" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  firma: (
    <g>
      <rect x={14} y={30} width={72} height={46} rx={4} fill="#fff" stroke="#16171c" strokeWidth={4} />
      <path d="M22 64 C30 44 36 70 44 54 C50 44 54 66 62 56 C66 52 70 58 78 54" fill="none" stroke="#3a5aa8" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  germen: (
    <g>
      <circle cx={50} cy={50} r={20} fill="#8ad04a" stroke="#16171c" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <path key={k} d={`M${50 + Math.cos(k * 0.785) * 22} ${50 + Math.sin(k * 0.785) * 22} L${50 + Math.cos(k * 0.785) * 32} ${50 + Math.sin(k * 0.785) * 32}`} stroke="#16171c" strokeWidth={4} strokeLinecap="round" />
      ))}
      <circle cx={44} cy={46} r={3} fill="#16171c" />
      <circle cx={56} cy={46} r={3} fill="#16171c" />
    </g>
  ),
  goma: (
    <g>
      <rect x={18} y={10} width={30} height={84} fill="#7a5236" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={46} rx={9} ry={13} fill="#e8a030" stroke="#16171c" strokeWidth={3} />
      <ellipse cx={54} cy={68} rx={6} ry={9} fill="#e8a030" stroke="#16171c" strokeWidth={3} />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.brasil - 0.05, 'hoja', 'Brasil'],
  [ev.ardilla - 0.05, 'ardilla', 'tamaño de ardilla'],
  [ev.titi - 0.05, 'titi', 'tití', 'ok', ev.titi + 0.3],
  [ev.platano - 0.05, 'platano', 'plátano', 'ok', ev.listo],
  [ev.grita - 0.05, 'grito', 'grita sin parar'],
  [ev.familias - 0.05, 'familia', 'vive en familias'],
  [ev.solo - 0.05, 'triste', 'solo se desespera', 'no', ev.desespera],
  [ev.familia - 0.15, 'corazon', 'su familia', 'ok', ev.familia + 0.1],
  [ev.huele - 0.05, 'olor', 'huele raro'],
  [ev.orina - 0.05, 'gota', 'orina'],
  [ev.firma - 0.15, 'firma', 'su firma', 'ok', ev.firma + 0.1],
  [ev.huesos - 0.05, 'hueso', 'huesos débiles'],
  [ev.lampara - 0.05, 'uv', 'lámpara especial'],
  [ev.sol2 - 0.15, 'sol', 'su sol', 'ok', ev.sol2 + 0.1],
  [ev.insectos - 0.05, 'grillo', 'insectos'],
  [ev.goma - 0.05, 'goma', 'goma de los árboles'],
  [ev.importante - 0.05, 'corazon', 'lo más importante'],
  [ev.enfermedades - 0.05, 'germen', 'enfermedades'],
  [ev.feliz - 0.15, 'titi', 'tití feliz', 'ok', ev.feliz + 0.1],
  [ev.familia2 - 0.1, 'familia', 'con su familia', 'ok', ev.familia2 + 0.2],
];
const DER: Ic[] = [
  [ev.monito - 0.05, 'titi', 'un monito'],
  [ev.audifonos - 0.05, 'audifonos', 'como audífonos'],
  [ev.felicidades + 0.3, '', ''],
  [ev.cuarto - 0.05, 'cama', 'tu cuarto', 'ok', ev.listo],
  [ev.sales - 0.05, 'puerta', 'cuando sales'],
  [ev.abrazado - 0.05, 'corazon', 'siempre abrazado'],
  [ev.alcanzas - 0.05, 'mano', 'tú no alcanzas', 'no', ev.alcanzas + 0.3],
  [ev.frota - 0.05, 'cola', 'se frota la cola'],
  [ev.olor - 0.05, 'olor', 'marca con olor'],
  [ev.doblan - 0.05, 'hueso', 'se le doblan', 'no', ev.huesos + 0.3],
  [ev.sol - 0.05, 'sol', 'sol de verdad', 'ok', ev.sol + 0.4],
  [ev.ventana - 0.05, 'ventana', 'tras la ventana', 'no', ev.llega],
  [ev.platano2 - 0.05, 'platano', 'solo plátano', 'no', ev.platano2 + 0.3],
  [ev.frutas - 0.05, 'fruta', 'frutas'],
  [ev.dulces - 0.05, 'dulces', 'dulces', 'no', ev.enferma],
  [ev.ellos - 0.05, 'germen', 'y al revés'],
  [ev.ilegal - 0.05, 'ilegal', 'es ilegal', 'no', ev.ilegal + 0.3],
  [ev.selva2 - 0.05, 'arbol', 'su casa: la selva'],
];

const ROJAS = new Set([
  'brasil', 'monito', 'ardilla', 'mechones', 'blancos', 'orejas', 'audífonos', 'felicidades', 'tití', 'cuarto', 'plátano', 'listo', 'grita', 'parar', 'sales', 'selva', 'familias', 'abrazado', 'solo', 'desespera', 'familia',
  'alcanzas', 'huele', 'raro', 'frota', 'cola', 'orina', 'muebles', 'territorio', 'olor', 'suciedad', 'firma', 'doblan', 'huesos', 'sol', 'lámpara', 'especial', 'fuertes', 'ventana', 'llega', 'insectos', 'frutas', 'goma',
  'árboles', 'dulces', 'enferma', 'importante', 'enfermedades', 'ilegal', 'feliz',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const TitiVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const enSelva = EN_SELVA.has(tr);
  const fondo = enSelva ? 'linear-gradient(#8fd0ef, #d8f0d0 75%)' : '#cdd6de';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <div style={{position: 'absolute', inset: 0, background: '#9fe08a', mixBlendMode: 'multiply', opacity: tr === 'dulces' ? 0.18 * r(t, ev.enferma - 0.3, 0.3) : 0}} />
      <Confeti t={t} t0={ev.felicidades} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.familia2 + 0.3} texto="SU FAMILIA" sub="lo espera en la selva" color="#2f9e44" />
      <Audio src={staticFile('titi/voz.wav')} />
      <Audio src={staticFile('titi/musica.wav')} />
    </AbsoluteFill>
  );
};
