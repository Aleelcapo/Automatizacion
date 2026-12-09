import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/pinguino.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, ventana, tiemposPalabras} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texCopo, texEstrella, texOndas} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, texArena, texTela, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_PINGUINO = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  vuelve: T('vuelve'),
  peru1: T('perú', 1),
  pajaro: T('pájaro'),
  blanco: T('blanco'),
  camina: T('camina'),
  balanceandose: T('balanceándose'),
  traje: T('traje'),
  felicidades: T('felicidades'),
  pinguino1: T('pingüino', 1),
  pones: T('pones'),
  congelador: T('congelador'),
  hielo1: T('hielo', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  minutos: T('minutos'),
  temblando: T('temblando'),
  queriendo: T('queriendo'),
  salir: T('salir'),
  es1: T('es', 1),
  todos: T('todos'),
  hielo2: T('hielo', 2),
  humboldt: T('humboldt'),
  costas: T('costas'),
  peru2: T('perú', 2),
  chile: T('chile'),
  calor: T('calor'),
  afuera: T('afuera'),
  mar1: T('mar', 1),
  frio: T('frío'),
  nieve: T('nieve'),
  necesita2: T('necesita', 2),
  agua1: T('agua', 1),
  nadar1: T('nadar', 1),
  casa: T('casa'),
  pero2: T('pero', 2),
  estornudando: T('estornudando'),
  gotitas1: T('gotitas', 1),
  nariz: T('nariz'),
  es2: T('toma') - 0.22,
  toma: T('toma'),
  mar2: T('mar', 2),
  encima: T('encima'),
  ojos: T('ojos'),
  glandulas: T('glándulas'),
  sacan: T('sacan'),
  sal1: T('sal', 1),
  esas: T('esas'),
  gotitas2: T('gotitas', 2),
  sal2: T('sal', 2),
  filtro: T('filtro'),
  pero3: T('pero', 3),
  caer: T('caer'),
  plumas1: T('plumas', 1),
  comer1: T('comer', 1),
  es3: T('una', 1) - 0.18,
  ano: T('año'),
  cambia: T('cambia'),
  golpe: T('golpe'),
  semanas: T('semanas'),
  nadar2: T('nadar', 2),
  sin: T('sin', 1),
  moja: T('moja'),
  enfria: T('enfría'),
  antes: T('antes'),
  come: T('come'),
  muchisimo: T('muchísimo'),
  aguantar: T('aguantar'),
  comer2: T('comer', 2),
  muda: T('muda'),
  pero4: T('pero', 4),
  tampoco: T('tampoco'),
  solo1: T('solo', 1),
  es4: T('vive', 2) - 0.14,
  colonias: T('colonias'),
  cientos: T('cientos'),
  nido: T('nido'),
  cuevitas: T('cuevitas'),
  solo2: T('solo', 2),
  estresa: T('estresa'),
  ahora: T('ahora'),
  pinguino2: T('pingüino', 3),
  feliz: T('feliz'),
  pero5: T('pero', 5),
  quieres: T('quieres'),
  verlo: T('verlo'),
  costa: T('costa'),
};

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
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.round(cl(k) * 12) / 12).getHexString();
const sstep = THREE.MathUtils.smoothstep;

// ---------- pingüino de Humboldt (alto 1, mira a +Z, pies en y=0) ----------
const NEGRO = '#262a33';
const BLANCO = '#fbfaf5';
const ROSA = '#f2a0a0';
const MUDA_C = '#8d7f72';
/** Manchitas negras del pecho (ángulo desde el frente, altura). */
const MANCHAS: [number, number, number][] = [
  [0.25, 0.36, 0.018],
  [-0.3, 0.3, 0.015],
  [0.05, 0.27, 0.014],
  [-0.12, 0.4, 0.012],
  [0.42, 0.24, 0.013],
];
/** Color del cuerpo según posición (frente = +Z). */
const colorCuerpo = (x: number, y: number, z: number, muda: number) => {
  const ang = Math.atan2(x, z); // 0 = frente
  const f = Math.cos(ang);
  // panza blanca: hacia el frente; se angosta hacia arriba
  const lim = lerp(-0.15, 0.35, sstep(y, 0.45, 0.72));
  let blanco = sstep(f, lim - 0.06, lim + 0.06) * (1 - sstep(y, 0.7, 0.74));
  // banda negra del pecho en herradura: baja por los costados
  const yb = 0.56 - (1 - f) * 0.22;
  const banda = 1 - sstep(Math.abs(y - yb), 0.022, 0.034);
  blanco *= 1 - banda;
  for (const [a, h, rr] of MANCHAS) {
    const d = Math.hypot((ang - a) * 0.22, y - h);
    blanco *= sstep(d, rr * 0.7, rr);
  }
  const c = new THREE.Color(NEGRO).lerp(new THREE.Color(BLANCO), blanco);
  if (muda > 0) {
    // parches pardos de muda sobre todo el cuerpo
    const n = 0.5 + 0.5 * Math.sin(x * 37 + y * 23) * Math.sin(z * 31 - y * 17);
    c.lerp(new THREE.Color(MUDA_C), muda * (0.45 + 0.45 * n));
  }
  return c;
};
const PERFIL: [number, number][] = [
  [0.0, 0.06],
  [0.035, 0.14],
  [0.09, 0.205],
  [0.18, 0.245],
  [0.3, 0.255],
  [0.42, 0.235],
  [0.54, 0.2],
  [0.64, 0.16],
  [0.72, 0.13],
  [0.78, 0.115],
];
const PROF_N = 72;
const perfilPts = () => {
  const curva = new THREE.SplineCurve(PERFIL.map(([y, rr]) => new THREE.Vector2(rr, y)));
  const prof = curva.getPoints(PROF_N - 3);
  prof.unshift(new THREE.Vector2(0.0001, 0.0));
  prof.push(new THREE.Vector2(0.0001, 0.79));
  return prof;
};
const geoCuerpo = G('pingCuerpo', () => {
  const g = new THREE.LatheGeometry(perfilPts(), 96);
  g.scale(1, 1, 0.9);
  return g;
});
/** Pinta una textura evaluando el color en cada píxel (con caché por clave). */
const _texs = new Map<string, THREE.Texture>();
const texFuncion = (k: string, W: number, H: number, f: (u: number, v: number) => THREE.Color) => {
  let tx = _texs.get(k);
  if (tx) return tx;
  tx = canvasTex(W, H, (g) => {
    const img = g.createImageData(W, H);
    for (let py = 0; py < H; py++)
      for (let px = 0; px < W; px++) {
        const c = f((px + 0.5) / W, 1 - (py + 0.5) / H);
        const i = (py * W + px) * 4;
        img.data[i] = Math.round(c.r * 255);
        img.data[i + 1] = Math.round(c.g * 255);
        img.data[i + 2] = Math.round(c.b * 255);
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
  });
  tx.wrapS = THREE.RepeatWrapping;
  tx.wrapT = THREE.ClampToEdgeWrapping;
  _texs.set(k, tx);
  return tx;
};
const texCuerpo = (muda: number) => {
  const prof = perfilPts();
  return texFuncion(`cuerpo|${muda}`, 1024, 512, (u, v) => {
    const jf = v * (prof.length - 1);
    const j = Math.min(prof.length - 2, Math.floor(jf));
    const p = prof[j].clone().lerp(prof[j + 1], jf - j);
    const phi = u * Math.PI * 2;
    // colores en el espacio del modelo (sRGB: los paso como lineales para que el canvas guarde el tono pedido)
    return colorCuerpo(p.x * Math.sin(phi), p.y, p.x * Math.cos(phi), muda).convertLinearToSRGB();
  });
};
const CAB_Y = 0.83;
const CAB_R = 0.135;
/** Cabeza: cara negra con la franja blanca que pasa sobre el ojo y baja hasta la garganta. */
const colorCabeza = (v: THREE.Vector3, muda: number) => {
  const cen = new THREE.Vector3(0, -0.1, 1).normalize();
  const ve = new THREE.Vector3(v.x, (v.y + 0.12) * 1.45, v.z).normalize();
  const ang = Math.acos(THREE.MathUtils.clamp(ve.dot(cen), -1, 1));
  let w = sstep(ang, 0.86, 0.91) * (1 - sstep(ang, 1.17, 1.22));
  w *= 1 - sstep(v.y, 0.6, 0.66);
  const c = new THREE.Color(NEGRO).lerp(new THREE.Color(BLANCO), w);
  if (muda > 0) c.lerp(new THREE.Color(MUDA_C), muda * 0.35 * (0.5 + 0.5 * Math.sin(v.x * 9 + v.y * 7)));
  return c;
};
const geoCabeza = G('pingCabeza', () => new THREE.SphereGeometry(CAB_R, 64, 48));
const texCabeza = (muda: number) =>
  texFuncion(`cabeza|${muda}`, 512, 256, (u, vv) => {
    const phi = u * Math.PI * 2;
    const th = (1 - vv) * Math.PI;
    const d = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
    return colorCabeza(d, muda).convertLinearToSRGB();
  });
const geoPico = G('pingPico', () => {
  const g = new THREE.ConeGeometry(0.038, 0.13, 20, 1);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.075);
  g.scale(1, 0.85, 1);
  return g;
});
const geoAleta = G('pingAleta', () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.02);
  s.quadraticCurveTo(0.05, 0.0, 0.045, -0.15);
  s.quadraticCurveTo(0.03, -0.3, 0.0, -0.36);
  s.quadraticCurveTo(-0.03, -0.25, -0.035, -0.1);
  s.quadraticCurveTo(-0.03, 0.01, 0, 0.02);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 14});
  g.translate(0, 0, -0.01);
  g.rotateY(Math.PI / 2);
  return g;
});
const geoPie = G('pingPie', () => {
  const s = new THREE.Shape();
  s.moveTo(-0.03, 0);
  s.lineTo(-0.06, 0.09);
  s.quadraticCurveTo(-0.03, 0.1, -0.015, 0.075);
  s.quadraticCurveTo(0, 0.11, 0.015, 0.075);
  s.quadraticCurveTo(0.03, 0.1, 0.06, 0.09);
  s.lineTo(0.03, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2, curveSegments: 8});
  g.rotateX(Math.PI / 2);
  g.translate(0, 0.02, -0.02);
  return g;
});

export type EstadoPing = {
  anda?: number; // balanceo al caminar
  aletas?: number; // aletea (0..1)
  abre?: number; // aletas abiertas fijas
  tiembla?: number;
  mira?: number; // giro de cabeza
  cabeceo?: number; // cabeza arriba (+) / abajo (-)
  estornuda?: number; // 0..1 sacudida
  rocio?: number; // 0..1 gotitas del estornudo
  muda?: number; // 0..1 (plumas pardas y pelusa)
  gordo?: number; // 0..1
  frio?: number; // tinte azul
  mojado?: number; // gotea y se oscurece
  triste?: number;
  pico?: number; // abre el pico
  glandulas?: number; // brillo de las glándulas de sal
  sal?: number; // 0..1 granitos de sal que bajan al pico
  gota?: number; // 0..1 gotita de sal en la punta del pico
  pajarita?: number; // corbatín
  o?: number;
};
/** Pelusa de muda: mechones sobre el cuerpo. */
const PELUSA = Array.from({length: 46}, (_, i) => {
  const y = 0.12 + rnd(i * 3) * 0.66;
  const a = rnd(i * 3 + 1) * Math.PI * 2;
  let rr = 0.06;
  for (let k = 0; k < PERFIL.length - 1; k++) if (y >= PERFIL[k][0] && y <= PERFIL[k + 1][0]) rr = lerp(PERFIL[k][1], PERFIL[k + 1][1], (y - PERFIL[k][0]) / (PERFIL[k + 1][0] - PERFIL[k][0]));
  return {p: [Math.sin(a) * rr * 0.98, y, Math.cos(a) * rr * 0.9 * 0.98] as V3, s: 0.025 + rnd(i * 3 + 2) * 0.025};
});
const PICO_Z = CAB_R * 0.86;
const PUNTA: V3 = [0, -0.022, PICO_Z + 0.135];
const NARINA: V3 = [0, 0.004, PICO_Z + 0.03];
const GLAND = (s: number): V3 => [s * 0.082, 0.068, 0.1];

export const Pinguino: React.FC<{t: number; e?: EstadoPing}> = ({t, e = {}}) => {
  const {anda = 0, aletas = 0, abre = 0, tiembla = 0, mira = 0, cabeceo = 0, estornuda = 0, rocio = 0, muda = 0, gordo = 0, frio = 0, mojado = 0, triste = 0, pico = 0, glandulas = 0, sal = 0, gota = 0, pajarita = 0, o = 1} = e;
  const mq = Math.round(cl(muda) * 4) / 4;
  let tinte = frio > 0 ? mezcla('#ffffff', '#a9cfff', frio) : '#ffffff';
  if (mojado > 0) tinte = mezcla(tinte, '#a4adbd', mojado * 0.8);
  const balanceo = Math.sin(t * 7) * 0.16 * anda;
  const salto = Math.abs(Math.sin(t * 7)) * 0.02 * anda;
  const sacude = Math.sin(t * 55) * 0.025 * tiembla;
  const aleteo = Math.sin(t * 16) * 0.6 * aletas;
  // sacudida del estornudo: atrás y luego adelante de golpe
  const est = estornuda < 0.6 ? -0.35 * Math.sin((estornuda / 0.6) * Math.PI * 0.5) : -0.35 + 0.95 * Math.sin(((estornuda - 0.6) / 0.4) * Math.PI);
  const cabX = -cabeceo * 0.6 + (estornuda > 0 && estornuda < 1 ? est : 0) + triste * 0.45;
  const cuerpoS: V3 = [1 + gordo * 0.28, 1, 1 + gordo * 0.35];
  const ln = o < 1 ? 0 : 1;
  return (
    <group position={[sacude, salto, 0]} rotation={[triste * 0.12, 0, balanceo]}>
      {/* pies */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.075, Math.max(0, Math.sin(t * 7 + (s > 0 ? 0 : Math.PI))) * 0.03 * anda, 0.05]} rotation={[0, s * 0.25, 0]}>
          <P geo={geoPie} color="#4a3a40" opacity={o} linea={ln} silueta={ln} />
        </group>
      ))}
      <group scale={cuerpoS}>
        <P geo={geoCuerpo} color={tinte} mapa={texCuerpo(mq)} opacity={o} linea={0} silueta={ln} umbral={60} />
        {/* colita */}
        <P geo={G('pingCola', () => new THREE.ConeGeometry(0.05, 0.12, 12))} color={NEGRO} position={[0, 0.08, -0.2]} rotation={[-2.2, 0, 0]} opacity={o} linea={0} silueta={ln} />
      </group>
      {/* corbatín */}
      {pajarita > 0.01 && (
        <group position={[0, 0.69, 0.135 * (1 + gordo * 0.35)]} scale={pajarita}>
          {[-1, 1].map((s) => (
            <P key={s} geo={G('pingMono', () => new THREE.ConeGeometry(0.04, 0.07, 14))} color="#d8473c" position={[s * 0.035, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} scale={[1, 1, 0.45]} />
          ))}
          <P geo={esf(0.017, 12)} color="#b8352c" position={[0, 0, 0.005]} />
        </group>
      )}
      {/* aletas */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (0.225 + gordo * 0.06), 0.58, 0.0]} rotation={[0, 0, s * (0.18 + abre * 0.9 + Math.max(0, aleteo) * 1.0 + (aleteo < 0 ? aleteo * 0.2 : 0)) - s * triste * 0.08]}>
          <P geo={geoAleta} color={mezcla(NEGRO, MUDA_C, mq * 0.6)} opacity={o} linea={ln} silueta={ln} />
        </group>
      ))}
      {/* pelusa de muda */}
      {mq > 0 &&
        PELUSA.map((m, i) => (
          <P key={i} geo={esf(1, 10)} color={i % 3 ? '#a89a8c' : '#cfc6bb'} position={[m.p[0] * cuerpoS[0], m.p[1], m.p[2] * cuerpoS[2]]} scale={m.s * mq * (0.8 + 0.2 * Math.sin(t * 3 + i))} opacity={o} linea={0} silueta={ln * 0.8} sombra={false} />
        ))}
      {/* gotas que caen del cuerpo mojado */}
      {mojado > 0.05 &&
        [0, 1, 2, 3, 4].map((i) => {
          const ph = (t * 1.1 + i * 0.23) % 1;
          return <P key={`m${i}`} geo={esf(0.014, 8)} color="#8fd6f4" position={[(i - 2) * 0.09, 0.5 - ph * 0.5, 0.16 + (i % 2) * 0.05]} scale={[mojado, mojado * 1.4, mojado]} linea={0} silueta={0.6} sombra={false} />;
        })}
      {/* cabeza */}
      <group position={[0, CAB_Y - 0.08, 0.02]} rotation={[cabX, mira, 0]}>
        <group position={[0, 0.08, 0]}>
          <P geo={geoCabeza} color={tinte} mapa={texCabeza(mq)} opacity={o} linea={0} silueta={ln} />
          {/* pico negro con base rosada; se abre */}
          <group position={[0, -0.02, PICO_Z]} rotation={[-pico * 0.25, 0, 0]}>
            <P geo={geoPico} color="#2c2f37" opacity={o} linea={0} silueta={ln} />
            <P geo={esf(0.03, 14)} color={ROSA} position={[0, -0.006, 0.006]} scale={[1.25, 0.85, 0.7]} opacity={o} linea={0} silueta={0} />
            <P geo={capsula(0.004, 0.09, 6)} color="#d9d9d9" position={[0, -0.003, 0.07]} rotation={[Math.PI / 2, 0, 0]} opacity={o} linea={0} silueta={0} sombra={false} />
          </group>
          <group position={[0, -0.034, CAB_R * 0.8]} rotation={[pico * 0.35, 0, 0]}>
            <P geo={geoPico} color="#2e3038" scale={[0.8, 0.45, 0.72]} opacity={o} linea={0} silueta={ln * 0.6} />
            {pico > 0.2 && <P geo={esf(0.02, 10)} color="#d8606a" position={[0, 0.01, 0.03]} scale={[1, 0.4, 1.6]} linea={0} silueta={0} sombra={false} />}
          </group>
          {/* ojos con piel rosada alrededor */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.078, 0.022, 0.098]} rotation={[0, s * 0.62, 0]}>
              <P geo={esf(0.03, 16)} color={ROSA} scale={[1.15, 0.9, 0.45]} opacity={o} linea={0} silueta={0} />
              <P geo={esf(0.019, 14)} color="#2b1e16" position={[0, 0.002, 0.008]} scale={triste > 0.3 ? [1, 0.75, 1] : 1} opacity={o} linea={0} silueta={ln * 0.5} />
              <P geo={esf(0.007, 8)} color="#ffffff" position={[0.006 * s, 0.009, 0.022]} opacity={o} linea={0} silueta={0} sombra={false} />
              {/* párpado caído cuando está triste o con frío */}
              {(triste > 0.3 || frio > 0.5) && <P geo={esf(0.031, 14)} color={NEGRO} position={[0, 0.016, 0.002]} scale={[1.15, 0.5, 0.5]} rotation={[0, 0, s * 0.25]} linea={0} silueta={0} />}
            </group>
          ))}
          {/* glándulas de sal sobre los ojos */}
          {glandulas > 0.01 &&
            [-1, 1].map((s) => (
              <group key={`g${s}`} position={GLAND(s)} rotation={[0, s * 0.7, 0]}>
                <P geo={esf(0.024, 14)} color="#ffd23a" scale={[1.5, 0.62, 0.55].map((x) => x * glandulas) as V3} linea={0} silueta={ln * 0.7} sombra={false} />
                <Halo pos={[0, 0, 0.01]} o={glandulas * (0.55 + 0.25 * Math.sin(t * 7))} escala={0.12} color="#ffe27a" />
              </group>
            ))}
          {/* granitos de sal: de la glándula a la narina y por el pico */}
          {sal > 0 &&
            [-1, 1].map((s) =>
              [0, 1, 2, 3, 4].map((i) => {
                const u = cl(sal * 1.5 - i * 0.12);
                if (u <= 0 || u >= 1) return null;
                const g = GLAND(s);
                const n: V3 = [s * 0.016, NARINA[1], NARINA[2]];
                const p: V3 =
                  u < 0.55
                    ? (() => {
                        const k = u / 0.55;
                        return [lerp(g[0], n[0], k), lerp(g[1], n[1], k) + Math.sin(k * Math.PI) * 0.03, lerp(g[2], n[2], k) + Math.sin(k * Math.PI) * 0.02];
                      })()
                    : (() => {
                        const k = (u - 0.55) / 0.45;
                        return [lerp(n[0], PUNTA[0], k), lerp(n[1], PUNTA[1] + 0.012, k), lerp(n[2], PUNTA[2], k)];
                      })();
                return <P key={`${s}${i}`} geo={cajaR(0.022, 0.022, 0.022, 0.005)} color="#ffffff" position={p} rotation={[i, i * 2, 0]} linea={0} silueta={0.8} sombra={false} />;
              }),
            )}
          {/* gotita de sal que cuelga y cae */}
          {gota > 0 && gota < 1 && (
            <group position={[PUNTA[0], PUNTA[1] - 0.01 - (gota > 0.55 ? ((gota - 0.55) / 0.45) ** 2 * 0.5 : 0), PUNTA[2] - 0.005]}>
              <P geo={esf(0.026, 14)} color="#dff4ff" scale={[1, 1.35, 1].map((x) => x * Math.min(1, gota / 0.4)) as V3} linea={0} silueta={0.9} sombra={false} />
              {[0, 1, 2].map((i) => (
                <P key={i} geo={cajaR(0.006, 0.006, 0.006, 0.0015)} color="#ffffff" position={[(i - 1) * 0.006, -0.002 + (i % 2) * 0.006, 0.012]} rotation={[i, i, 0]} scale={Math.min(1, gota / 0.4)} linea={0} silueta={0} sombra={false} />
              ))}
            </group>
          )}
          {/* gotitas del estornudo */}
          {rocio > 0 &&
            rocio < 1 &&
            Array.from({length: 12}, (_, i) => {
              const a = (rnd(i + 40) - 0.5) * 1.2;
              const b = (rnd(i + 50) - 0.3) * 0.8;
              const d = rocio * (0.25 + rnd(i + 60) * 0.25);
              return <P key={`r${i}`} geo={esf(0.011, 8)} color="#bfe6ff" position={[NARINA[0] + Math.sin(a) * d, NARINA[1] + Math.sin(b) * d - rocio * rocio * 0.12, NARINA[2] + Math.cos(a) * d]} scale={1 - rocio * 0.6} linea={0} silueta={0.7} sombra={false} />;
            })}
        </group>
      </group>
    </group>
  );
};

/** Pingüino simple para las colonias lejanas (cuerpo, cabeza y pico). */
const PingSimple: React.FC<{t: number; i: number}> = ({t, i}) => {
  const bal = Math.sin(t * 2 + i) * 0.04;
  return (
    <group rotation={[0, 0, bal]}>
      <P geo={geoCuerpo} color="#ffffff" mapa={texCuerpo(0)} linea={0} silueta={0.8} umbral={60} />
      <group position={[0, CAB_Y, 0.02]} rotation={[Math.sin(t * 1.3 + i * 2) * 0.2, Math.sin(t * 0.7 + i) * 0.6, 0]}>
        <P geo={geoCabeza} color="#ffffff" mapa={texCabeza(0)} linea={0} silueta={0.8} />
        <P geo={geoPico} color="#2c2f37" position={[0, -0.02, PICO_Z]} linea={0} silueta={0.6} />
      </group>
      {[-1, 1].map((s) => (
        <P key={s} geo={geoAleta} color={NEGRO} position={[s * 0.225, 0.58, 0]} rotation={[0, 0, s * 0.2]} linea={0} silueta={0.8} />
      ))}
    </group>
  );
};

// ---------- tío Claudio de vuelta de la playa peruana ----------
let _camisa: THREE.CanvasTexture | null = null;
const texCamisa = () =>
  (_camisa ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#2aa6c2';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 16; i++) {
        const x = rnd(i + 3) * 512;
        const y = rnd(i + 9) * 512;
        g.fillStyle = '#2f8a4a';
        for (const a of [0.6, 2.4]) {
          g.beginPath();
          g.ellipse(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 26, 11, a, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = i % 2 ? '#ff7a8a' : '#ffd23a';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + i;
          g.beginPath();
          g.arc(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 13, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#fff1b0';
        g.beginPath();
        g.arc(x, y, 7, 0, Math.PI * 2);
        g.fill();
      }
    },
    [2, 2],
  ));
export const TioPlaya: React.FC<{t: number; anda: number; brazos?: number; saluda?: number; carga?: number; susto?: number; ofrece?: number; lente?: number; feliz?: number}> = ({
  t,
  anda,
  brazos = 0,
  saluda = 0,
  carga = 0,
  susto = 0,
  ofrece = 0,
  lente = 0,
  feliz = 0,
}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const SHORT = '#e3c48d';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.112, 0.2)} color={SHORT} position={[0, -0.16, 0]} />
          <P geo={capsula(0.08, 0.5)} color={PIEL} position={[0, -0.55, 0]} />
          {/* sandalia */}
          <P geo={cajaR(0.17, 0.035, 0.32, 0.015)} color="#7a4a2a" position={[0, -0.92, 0.07]} />
          <P geo={cajaR(0.13, 0.07, 0.2, 0.035)} color={PIEL} position={[0, -0.875, 0.09]} />
          <P geo={toro(0.07, 0.014)} color="#a8673a" position={[0, -0.875, 0.1]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.8, 1]} linea={0} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* torso con camisa floreada */}
        <P geo={capsula(0.31, 0.42, 24)} color="#ffffff" mapa={texCamisa()} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.3, 0.04)} color="#7a4a2a" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.15, 0.03, 0.11, 0.012)} color="#5cc4d8" position={[s * 0.08, 1.74, 0.2]} rotation={[-0.6, 0, s * -0.5]} />
        ))}
        {/* lentes de sol colgados de la camisa */}
        <group position={[0, 1.6, 0.275]}>
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.04, 12)} color="#1d2230" position={[s * 0.045, 0, 0]} scale={[1, 0.75, 0.3]} linea={0} />
          ))}
        </group>
        {/* brazos */}
        {[-1, 1].map((s) => {
          let ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          let oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          if (s < 0 && carga > 0) {
            ox = lerp(ox, 0, carga);
            oz = lerp(oz, -0.18, carga);
          }
          if (s > 0 && ofrece > 0) {
            ox = lerp(ox, -1.35, ofrece);
            oz = lerp(oz, 0.15, ofrece);
          }
          ox = lerp(ox, -2.5 + Math.sin(t * 18 + s) * 0.08, susto);
          oz = lerp(oz, -0.45, susto);
          ox = lerp(ox, -2.35, lente);
          oz = lerp(oz, 0.5, lente);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.088, 0.24)} color="#ffffff" mapa={texCamisa()} position={[0, -0.14, 0]} />
              <P geo={capsula(0.065, 0.3)} color={PIEL} position={[0, -0.48, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
              {s > 0 && ofrece > 0.05 && (
                <group position={[0, -0.8, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={1.6 * ofrece}>
                  <Pescado />
                </group>
              )}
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
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * (1.3 + feliz * 0.25)]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.45} depthWrite={false} />
            </mesh>
          ))}
          {lente < 0.5 &&
            [-1, 1].map((s) => (
              <group key={s}>
                <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, susto > 0.3 ? 1.35 : 1.15, 0.7]} silueta={1.2} />
                <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
                <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
                <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + susto * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
              </group>
            ))}
          {/* binoculares */}
          {lente > 0.05 && (
            <group position={[0, 0.07, 0.3 + 0.08 * lente]}>
              {[-1, 1].map((s) => (
                <P key={s} geo={cil(0.05, 0.055, 0.16, 16)} color="#2a2e36" position={[s * 0.07, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} />
              ))}
              <P geo={cajaR(0.1, 0.05, 0.08, 0.02)} color="#3a3f48" position={[0, 0, 0.05]} />
            </group>
          )}
          {/* sombrero de paja */}
          <P geo={cil(0.52, 0.55, 0.025, 48)} color="#ecd28c" position={[0, 0.17, 0]} rotation={[0.08, 0, 0]} />
          <P geo={cil(0.24, 0.28, 0.2, 32)} color="#ecd28c" position={[0, 0.28, -0.01]} />
          <P geo={esf(0.24, 28)} color="#ecd28c" position={[0, 0.37, -0.01]} scale={[1, 0.35, 1]} />
          <P geo={cil(0.282, 0.282, 0.06, 32)} color="#d8473c" position={[0, 0.215, -0.01]} linea={0} />
        </group>
      </group>
    </group>
  );
};

/** Anchoveta: pescadito plateado (mira a +X). */
const Pescado: React.FC = () => (
  <group>
    <P geo={esf(0.05, 16)} color="#a9bfd0" scale={[1.8, 0.6, 0.45]} />
    <P geo={esf(0.05, 12)} color="#5a7a9a" position={[0, 0.012, 0]} scale={[1.7, 0.35, 0.47]} linea={0} silueta={0} />
    <P geo={G('colaPesc', () => new THREE.ConeGeometry(0.035, 0.06, 3))} color="#8aa4bc" position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]} />
    <P geo={esf(0.008, 8)} color="#16171c" position={[0.065, 0.008, 0.018]} linea={0} silueta={0} />
  </group>
);

// ---------- caja de transporte ----------
const TW = 0.6;
const TH = 0.66;
const TD = 0.76;
const Transportadora: React.FC<{puerta?: number}> = ({puerta = 0}) => {
  const azul = '#4f86c6';
  const gris = '#e8e4dc';
  return (
    <group>
      {/* mitad de abajo y mitad de arriba (huecas: adelante está la puerta) */}
      <P geo={cajaR(TW, 0.04, TD, 0.02)} color={gris} position={[0, 0.02, 0]} />
      {[-1, 1].map((s) => (
        <P key={`b${s}`} geo={cajaR(0.035, TH * 0.45, TD, 0.015)} color={gris} position={[(s * (TW - 0.035)) / 2, TH * 0.225, 0]} />
      ))}
      <P geo={cajaR(TW, TH * 0.45, 0.035, 0.015)} color={gris} position={[0, TH * 0.225, -(TD - 0.035) / 2]} />
      {[-1, 1].map((s) => (
        <P key={`a${s}`} geo={cajaR(0.035, TH * 0.55, TD - 0.01, 0.015)} color={azul} position={[(s * (TW - 0.045)) / 2, TH * 0.72, 0]} />
      ))}
      <P geo={cajaR(TW - 0.01, TH * 0.55, 0.035, 0.015)} color={azul} position={[0, TH * 0.72, -(TD - 0.045) / 2]} />
      <P geo={cajaR(TW - 0.01, 0.04, TD - 0.01, 0.02)} color={azul} position={[0, TH - 0.02, 0]} />
      {/* marco de la puerta */}
      <P geo={cajaR(TW, 0.05, 0.04, 0.015)} color={azul} position={[0, TH - 0.03, TD / 2 - 0.01]} />
      <P geo={cajaR(TW, 0.05, 0.04, 0.015)} color={gris} position={[0, 0.03, TD / 2 - 0.01]} />
      <P geo={cajaR(TW + 0.03, 0.04, TD + 0.03, 0.015)} color="#3a5f8e" position={[0, TH * 0.45, 0]} />
      {/* ranuras de ventilación */}
      {[-1, 1].map((s) =>
        [0, 1, 2, 3].map((i) => <P key={`${s}${i}`} geo={cajaR(0.012, 0.16, 0.05, 0.006)} color="#1c2a3a" position={[s * (TW / 2 + 0.002), TH * 0.72, -0.21 + i * 0.12]} linea={0} silueta={0} />),
      )}
      {/* manija */}
      <P geo={G('manijaT', () => new THREE.TorusGeometry(0.11, 0.025, 12, 24, Math.PI))} color="#3a5f8e" position={[0, TH * 0.98, 0]} rotation={[0, Math.PI / 2, 0]} />
      {/* puerta de rejilla (bisagra a la izquierda) */}
      <group position={[-TW / 2 + 0.06, 0.06, TD / 2 + 0.01]} rotation={[0, -puerta * 1.9, 0]}>
        <group position={[(TW - 0.12) / 2, (TH - 0.14) / 2, 0]}>
          <P geo={cajaR(TW - 0.12, 0.03, 0.03, 0.01)} color="#b8bcc4" position={[0, (TH - 0.14) / 2, 0]} linea={0} />
          <P geo={cajaR(TW - 0.12, 0.03, 0.03, 0.01)} color="#b8bcc4" position={[0, -(TH - 0.14) / 2, 0]} linea={0} />
          {Array.from({length: 7}, (_, i) => (
            <P key={i} geo={cil(0.008, 0.008, TH - 0.14, 6)} color="#c8ccd4" position={[-(TW - 0.12) / 2 + (i * (TW - 0.12)) / 6, 0, 0]} linea={0} silueta={0.7} />
          ))}
          {[-0.12, 0.05, 0.2].map((y) => (
            <P key={y} geo={cil(0.007, 0.007, TW - 0.12, 6)} color="#c8ccd4" position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.7} />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- tramos ----------
type Tramo = 'tio' | 'congelador' | 'costa' | 'estornudo' | 'sal' | 'plumas' | 'antes' | 'aguanta' | 'solo' | 'colonia' | 'estresa' | 'feliz' | 'final';
const tramo = (t: number): Tramo =>
  t < ev.pones - 0.25
    ? 'tio'
    : t < ev.es1 - 0.12
      ? 'congelador'
      : t < ev.pero2 - 0.15
        ? 'costa'
        : t < ev.es2
          ? 'estornudo'
          : t < ev.pero3 - 0.12
            ? 'sal'
            : t < ev.antes - 0.3
              ? 'plumas'
              : t < ev.aguantar - 0.5
                ? 'antes'
                : t < ev.pero4 - 0.12
                  ? 'aguanta'
                  : t < ev.es4
                    ? 'solo'
                    : t < ev.solo2 - 0.1
                      ? 'colonia'
                      : t < ev.ahora - 0.12
                        ? 'estresa'
                        : t < ev.pero5 - 0.1
                          ? 'feliz'
                          : 'final';
const enCosta = (tr: Tramo) => tr === 'costa' || tr === 'sal' || tr === 'colonia' || tr === 'final';

const SP = 0.62; // tamaño del pingüino en casa (m ≈ unidades)

// ---------- escena 1: llega el tío ----------
const TIO_X = -0.45;
const CAJA_SUELO: V3 = [TIO_X - 0.78, 0, 0.3];
const pingTio = (t: number): {p: V3; ry: number; anda: number} => {
  const sale = ev.camina - 0.0;
  if (t < sale) return {p: [CAJA_SUELO[0], 0.03, CAJA_SUELO[2]], ry: 0, anda: 0};
  const k1 = r(t, sale, 0.7);
  const k2 = r(t, sale + 0.6, 1.9);
  const x = lerp(CAJA_SUELO[0], 0.45, k2);
  const z = lerp(CAJA_SUELO[2], CAJA_SUELO[2] + 0.75, k1);
  const gira = t < sale + 0.55 ? 0 : t < ev.felicidades - 0.4 ? lerp(0, Math.PI / 2, r(t, sale + 0.5, 0.25)) : lerp(Math.PI / 2, 0.15, r(t, ev.felicidades - 0.4, 0.4));
  const camina = t < ev.felicidades - 0.35 ? 1 : 1 - r(t, ev.felicidades - 0.35, 0.3);
  return {p: [x, k1 < 1 ? 0.03 * (1 - k1) : 0, z], ry: gira, anda: camina};
};
const EscenaTio: React.FC<{t: number}> = ({t}) => {
  const camina = r(t, 0, 2.3);
  const tioX = lerp(-2.9, TIO_X, camina);
  const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
  const baja = r(t, ev.camina - 0.45, 0.4);
  const puerta = r(t, ev.camina - 0.1, 0.35);
  const saluda = ventana(t, ev.felicidades - 0.1, ev.pones, 0.3);
  const pg = pingTio(t);
  const grita = r(t, ev.pinguino1 - 0.1, 0.15);
  const bocaGrito = grita * (0.55 + 0.45 * Math.abs(Math.sin((t - ev.pinguino1) * 9)));
  const traje = ventana(t, ev.traje - 0.1, ev.felicidades + 0.1, 0.2);
  // caja: en la mano izquierda (al costado) y después en el piso
  const enMano: V3 = [tioX + Math.cos(giro) * -0.62, 0.12 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.02 : 0), -Math.sin(giro) * -0.62];
  const cajaP: V3 = [lerp(enMano[0], CAJA_SUELO[0], baja), lerp(enMano[1], 0, baja), lerp(enMano[2], CAJA_SUELO[2], baja)];
  const cajaRy = lerp(giro, 0, baja);
  const cam = poseCamara(
    t,
    [
      [0, [-0.9, 1.5, 6.0], [-1.2, 1.05, 0], 42],
      orbP(ev.pajaro - 0.35, [CAJA_SUELO[0] + 0.1, 0.45, 0.2], 2.3, 0.15, 0.12, 34),
      [ev.felicidades - 0.25, [-0.2, 1.5, 6.3], [-0.2, 0.95, 0.4], 42],
      orbP(ev.pinguino1 - 0.3, [0.3, 0.42, 0.95], 3.6, 0.05, 0.16, 38),
    ],
    0.75,
  );
  // mientras camina, la cámara lo sigue de cerca (entero en el cuadro)
  const sigue = ventana(t, ev.camina - 0.35, ev.felicidades - 0.1, 0.45);
  if (sigue > 0) {
    const c2 = orb([Math.max(pg.p[0], -0.9), 0.24, pg.p[2]], 3.0, 0.12, 0.2, 38);
    cam.pos.lerp(c2.pos, sigue);
    cam.obj.lerp(c2.obj, sigue);
    cam.fov = lerp(cam.fov, c2.fov, sigue);
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[-0.6, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida e={{puerta: ventana(t, 0, 2.2, 0.5)}} />
      <group position={[tioX, 0, 0]} rotation={[0, giro, 0]}>
        <TioPlaya t={t} anda={t < 2.3 ? 1 : 0} carga={1 - baja} saluda={saluda} feliz={1} />
      </group>
      <group position={cajaP} rotation={[0, cajaRy, 0]}>
        <Transportadora puerta={puerta} />
        {t < ev.camina && (
          <group position={[0, 0.03, -0.04]} scale={SP * 0.9}>
            <Pinguino t={t} e={{mira: Math.sin(t * 1.5) * 0.4}} />
          </group>
        )}
      </group>
      {t >= ev.camina && (
        <group position={pg.p} rotation={[0, pg.ry, 0]} scale={SP}>
          <Pinguino t={t} e={{anda: pg.anda, pajarita: traje, cabeceo: grita * 0.9, pico: bocaGrito, abre: grita * 0.5, aletas: grita * 0.4, mira: pg.anda > 0.5 ? 0 : 0}} />
        </group>
      )}
      {traje > 0 && traje < 0.98 && t > ev.felicidades - 0.2 && [0, 1, 2].map((i) => <Sprite key={i} tex={texEstrella()} pos={[pg.p[0] - 0.15 + i * 0.15, 0.48 + (i % 2) * 0.08, pg.p[2] + 0.12]} escala={[0.09, 0.09]} o={1 - traje} rot={t * 4 + i} />)}
    </ConAcabado>
  );
};

// ---------- cocina con congelador ----------
const KX = 20;
const FZ: V3 = [KX + 0.25, 0, -0.75];
const FW = 1.3;
const FH = 0.82;
const FD = 0.74;
const FONDO = 0.1;
let _baldosaK: THREE.CanvasTexture | null = null;
const texBaldosaK = () =>
  (_baldosaK ??= canvasTex(
    512,
    512,
    (g) => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? '#f2ece0' : '#d9604a';
          g.fillRect(i * 128, j * 128, 128, 128);
        }
      g.strokeStyle = 'rgba(60,50,40,0.25)';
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
    [6, 5],
  ));
let _azulejoK: THREE.CanvasTexture | null = null;
const texAzulejoK = () =>
  (_azulejoK ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#f6f4ee';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          g.fillStyle = (i * 3 + j) % 5 === 0 ? '#bfe0d8' : '#e9efe9';
          g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
        }
    },
    [8, 3],
  ));
const Cubo: React.FC<{s?: number}> = ({s = 1}) => <P geo={cajaR(0.07, 0.07, 0.07, 0.015)} color="#d8f2ff" scale={s} linea={0} silueta={0.9} />;
const CUBOS = Array.from({length: 34}, (_, i) => ({p: [(rnd(i) - 0.5) * (FW - 0.2), FONDO + 0.035 + rnd(i + 2) * 0.05, (rnd(i + 4) - 0.5) * (FD - 0.2)] as V3, rot: [rnd(i + 5) * 3, rnd(i + 6) * 3, 0] as V3}));
const Congelador: React.FC<{t: number; tapa: number; escarcha: number; tiembla: number; hielo: number}> = ({t, tapa, escarcha, tiembla, hielo}) => {
  const sh = Math.sin(t * 40) * 0.008 * tiembla;
  const pared = 0.06;
  const blanco = mezcla('#f7f7f4', '#e6f4ff', escarcha);
  return (
    <group position={[FZ[0] + sh, 0, FZ[2]]}>
      {/* base y paredes (hueco: se ve adentro) */}
      <P geo={cajaR(FW, FONDO, FD, 0.03)} color={blanco} position={[0, FONDO / 2, 0]} />
      {[-1, 1].map((s) => (
        <P key={`x${s}`} geo={cajaR(pared, FH, FD, 0.025)} color={blanco} position={[(s * (FW - pared)) / 2, FH / 2, 0]} />
      ))}
      {[-1, 1].map((s) => (
        <P key={`z${s}`} geo={cajaR(FW, FH, pared, 0.025)} color={blanco} position={[0, FH / 2, (s * (FD - pared)) / 2]} />
      ))}
      {/* interior celeste helado */}
      <P geo={cajaR(FW - 2 * pared - 0.005, 0.01, FD - 2 * pared - 0.005, 0.004)} color="#bfe2f2" position={[0, FONDO + 0.006, 0]} linea={0} silueta={0} />
      {/* zócalo gris y perilla */}
      <P geo={cajaR(FW + 0.01, 0.07, FD + 0.01, 0.02)} color="#6d747e" position={[0, 0.035, 0]} />
      <group position={[FW / 2 - 0.16, 0.3, FD / 2 + 0.005]}>
        <P geo={cil(0.035, 0.035, 0.02, 16)} color="#9aa0a8" rotation={[Math.PI / 2, 0, 0]} />
        <P geo={cajaR(0.012, 0.045, 0.01, 0.004)} color="#2a2e36" position={[0, 0.0, 0.012]} linea={0} silueta={0} />
      </group>
      <P geo={esf(0.018, 10)} color="#4ccf6a" position={[-FW / 2 + 0.14, 0.32, FD / 2 + 0.005]} linea={0} />
      {/* hielo adentro */}
      {CUBOS.map((c, i) => (i / CUBOS.length < hielo ? (
        <group key={i} position={c.p} rotation={c.rot}>
          <Cubo />
        </group>
      ) : null))}
      {/* tapa con bisagra atrás */}
      <group position={[0, FH, -FD / 2]} rotation={[-tapa, 0, 0]}>
        <P geo={cajaR(FW + 0.02, 0.07, FD + 0.02, 0.03)} color={blanco} position={[0, 0.035, FD / 2]} />
        <P geo={cajaR(0.34, 0.035, 0.05, 0.015)} color="#8a9099" position={[0, 0.02, FD + 0.03]} />
        {escarcha > 0.1 && [0, 1, 2, 3, 4].map((i) => <P key={i} geo={G('carambano', () => new THREE.ConeGeometry(0.015, 0.07, 8))} color="#dff4ff" position={[-0.45 + i * 0.22, -0.035, FD + 0.012]} rotation={[Math.PI, 0, 0]} scale={escarcha} linea={0} silueta={0.8} />)}
      </group>
    </group>
  );
};
const Cocina: React.FC = () => (
  <group>
    <Plano w={10} h={8} tex={texBaldosaK()} position={[KX, 0, 1]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={10} h={4} tex={texAzulejoK()} position={[KX, 2, -1.3]} />
    <Plano w={8} h={4} tex={texAzulejoK()} position={[KX - 2.6, 2, 2]} rotation={[0, Math.PI / 2, 0]} />
    {/* mueble con mesada y lavaplatos */}
    <group position={[KX + 1.85, 0, -0.98]}>
      <P geo={cajaR(1.5, 0.86, 0.6, 0.03)} color="#7fb6a4" position={[0, 0.43, 0]} />
      <P geo={cajaR(1.56, 0.05, 0.64, 0.02)} color="#f2ede4" position={[0, 0.885, 0]} />
      {[-0.37, 0.37].map((x) => (
        <group key={x}>
          <P geo={cajaR(0.68, 0.7, 0.02, 0.02)} color="#8fc4b2" position={[x, 0.43, 0.305]} linea={0.6} />
          <P geo={cajaR(0.14, 0.025, 0.03, 0.01)} color="#d8dce2" position={[x, 0.7, 0.32]} />
        </group>
      ))}
      <P geo={cajaR(0.5, 0.02, 0.36, 0.02)} color="#c8ccd4" position={[0.3, 0.912, 0]} linea={0} />
      <P geo={cil(0.018, 0.018, 0.25, 10)} color="#c8ccd4" position={[0.3, 1.02, -0.2]} />
      <P geo={capsula(0.016, 0.14, 8)} color="#c8ccd4" position={[0.3, 1.14, -0.13]} rotation={[Math.PI / 2, 0, 0]} />
      {/* frutero */}
      <P geo={cil(0.16, 0.1, 0.07, 20)} color="#e0784a" position={[-0.4, 0.945, 0]} />
      {['#ffd23a', '#e0453a', '#7ac24a'].map((c, i) => (
        <P key={i} geo={esf(0.055, 14)} color={c} position={[-0.45 + i * 0.06, 1.0, (i - 1) * 0.04]} />
      ))}
    </group>
    {/* repisas arriba */}
    <group position={[KX + 1.85, 1.65, -1.12]}>
      <P geo={cajaR(1.5, 0.6, 0.35, 0.03)} color="#8fc4b2" />
      <P geo={cajaR(0.02, 0.56, 0.02, 0.01)} color="#6a9a8a" position={[0, 0, 0.18]} linea={0} />
    </group>
    {/* reloj de pared */}
    <group position={[KX - 0.6, 1.75, -1.28]}>
      <P geo={cil(0.2, 0.2, 0.05, 32)} color="#ffffff" rotation={[Math.PI / 2, 0, 0]} />
      <P geo={toro(0.2, 0.025)} color="#d8473c" linea={0} />
      <P geo={cajaR(0.015, 0.13, 0.01, 0.004)} color="#1a1b20" position={[0, 0.05, 0.03]} linea={0} silueta={0} />
      <P geo={cajaR(0.1, 0.015, 0.01, 0.004)} color="#1a1b20" position={[0.04, 0, 0.03]} linea={0} silueta={0} />
    </group>
  </group>
);
const TIO_K: V3 = [FZ[0] - 1.25, 0, FZ[2] + 0.2];
const EscenaCocina: React.FC<{t: number}> = ({t}) => {
  // el tío vuelca la caja sobre el congelador; el pingüino resbala adentro
  const vuelca = r(t, ev.pones - 0.2, 0.35) * (1 - r(t, ev.congelador + 0.15, 0.3));
  const cajaAbajo = r(t, ev.congelador + 0.15, 0.4);
  const desliza = r(t, ev.pones + 0.0, 0.55);
  const bolsa = ventana(t, ev.hielo1 - 0.45, ev.listo - 0.05, 0.15);
  const echa = r(t, ev.hielo1 - 0.1, 0.5);
  const tapa = t < ev.listo - 0.15 ? 1.75 : t < ev.pero1 ? lerp(1.75, 0, r(t, ev.listo - 0.15, 0.3)) : 0;
  // después: golpecitos, se abre un poco y luego del todo
  const golpes = t > ev.minutos - 0.1 && t < ev.temblando ? 0.12 * Math.abs(Math.sin((t - ev.minutos) * 13)) : 0;
  const abre1 = r(t, ev.temblando - 0.05, 0.3);
  const abre2 = r(t, ev.queriendo - 0.1, 0.35);
  const tapaF = t < ev.pero1 ? tapa : golpes + lerp(0, 0.65, abre1) + lerp(0, 1.15, abre2);
  const frio = r(t, ev.pero1, 0.6);
  const quiere = r(t, ev.queriendo - 0.1, 0.3);
  const saltito = quiere * Math.abs(Math.sin((t - ev.queriendo) * 8)) * 0.16;
  const adentro: V3 = [FZ[0] + 0.12, FONDO + 0.03 + saltito, FZ[2] - 0.02];
  // del borde de la caja al fondo del congelador
  const caja: V3 = [TIO_K[0] + 0.72, 1.25, TIO_K[2] - 0.05];
  const ping: V3 = desliza < 1 ? [lerp(caja[0] + 0.25, adentro[0], desliza), lerp(caja[1] - 0.1, adentro[1], desliza * desliza) + Math.sin(desliza * Math.PI) * 0.15, lerp(caja[2], adentro[2], desliza)] : adentro;
  const asoma = r(t, ev.temblando - 0.15, 0.3) * 0.16 + quiere * 0.06;
  const cam = poseCamara(
    t,
    [
      orbP(ev.pones - 0.25, [FZ[0] - 0.45, 0.75, FZ[2]], 5.0, 0.2, 0.42, 40),
      orbP(ev.hielo1 - 0.35, [FZ[0] - 0.05, 0.45, FZ[2]], 3.3, 0.12, 0.72, 38),
      orbP(ev.listo - 0.1, [FZ[0] - 0.45, 0.7, FZ[2]], 4.6, 0.18, 0.4, 40),
      orbP(ev.minutos - 0.2, [FZ[0], 0.55, FZ[2]], 3.4, 0.1, 0.32, 38),
      orbP(ev.temblando - 0.2, [FZ[0] + 0.05, 0.62, FZ[2]], 2.6, 0.08, 0.5, 36),
      orbP(ev.queriendo - 0.25, [FZ[0] - 0.05, 0.62, FZ[2]], 3.0, 0.1, 0.4, 38),
    ],
    0.7,
  );
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[KX, 0.6, -0.5]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />
      <PostAO radio={0.4} fuerza={0.35} />
      <Cocina />
      <Congelador t={t} tapa={tapaF} escarcha={frio} tiembla={golpes > 0 ? 1 : 0} hielo={t < ev.hielo1 ? 0 : echa} />
      <group position={TIO_K} rotation={[0, 1.25, 0]}>
        <TioPlaya t={t} anda={0} brazos={t < ev.pero1 ? lerp(0.2, 1, Math.max(vuelca, bolsa)) : 0.2} susto={t > ev.pero1 ? r(t, ev.temblando, 0.3) * 0.8 : 0} feliz={t < ev.pero1 ? 1 : 0} />
      </group>
      {/* caja de transporte: volcada sobre el congelador y después en el piso */}
      <group
        position={[lerp(caja[0], TIO_K[0] - 0.2, cajaAbajo), lerp(caja[1] - TH / 2, 0, cajaAbajo), lerp(caja[2], TIO_K[2] - 0.6, cajaAbajo)]}
        rotation={[0, Math.PI / 2 + 1.25 - Math.PI / 2, -vuelca * 0.9]}
      >
        <group rotation={[0, Math.PI / 2, 0]}>
          <Transportadora puerta={1} />
        </group>
      </group>
      {/* bolsa de hielo */}
      {bolsa > 0.01 && (
        <group position={[FZ[0] - 0.42, 1.25, FZ[2] + 0.02]} rotation={[0, 0, -echa * 1.6]} scale={bolsa}>
          <P geo={cajaR(0.24, 0.34, 0.16, 0.06)} color="#e8f4ff" position={[0, 0.0, 0]} />
          <P geo={cajaR(0.2, 0.08, 0.162, 0.02)} color="#3a8ad0" position={[0, 0.02, 0]} linea={0} />
          <P geo={esf(0.03, 10)} color="#ffffff" position={[0.0, 0.02, 0.085]} scale={[1.6, 1, 0.3]} linea={0} silueta={0} />
        </group>
      )}
      {echa > 0 &&
        echa < 1 &&
        Array.from({length: 14}, (_, i) => {
          const u = cl(echa * 1.6 - (i / 14) * 0.6);
          if (u <= 0 || u >= 1) return null;
          return (
            <group key={i} position={[FZ[0] - 0.42 + 0.2 + u * 0.35 + (rnd(i) - 0.5) * 0.2, 1.2 - u * u * 1.0, FZ[2] + (rnd(i + 3) - 0.5) * 0.4]} rotation={[u * 6 + i, u * 4, 0]}>
              <Cubo />
            </group>
          );
        })}
      {/* el pingüino (con hielo y, después, temblando) */}
      {t > ev.pones - 0.05 && (
        <group position={[ping[0], ping[1] + asoma, ping[2]]} rotation={[desliza < 1 ? -0.6 * (1 - desliza) : 0, desliza < 1 ? -1.2 : 0, 0]} scale={SP}>
          <Pinguino t={t} e={{frio, tiembla: t > ev.pero1 ? 1 : 0, aletas: quiere, abre: t < ev.pero1 ? 0 : 0.2 * frio, cabeceo: quiere * 0.4, mira: t < ev.pero1 ? Math.sin(t * 2) * 0.3 : 0}} />
        </group>
      )}
      {/* copitos de frío */}
      {frio > 0.05 &&
        Array.from({length: 14}, (_, i) => {
          const y = 0.4 + ((t * 0.25 + rnd(i) * 1.2) % 1.2);
          return <Sprite key={i} tex={texCopo()} pos={[FZ[0] + (rnd(i + 1) - 0.5) * 1.6, y, FZ[2] + 0.2 + (rnd(i + 2) - 0.5) * 0.8]} escala={[0.07, 0.07]} o={frio * 0.9 * (t > ev.temblando - 0.1 ? 1 : 0.4)} rot={t + i} />;
        })}
    </ConAcabado>
  );
};

// ---------- costa del Perú ----------
const CX = 60;
let _mar: THREE.CanvasTexture | null = null;
const texMar = () =>
  (_mar ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#2c86bf';
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(255,255,255,0.28)';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const x = rnd(i) * 512;
        const y = rnd(i + 30) * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 18, y - 8, x + 36, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(20,70,120,0.18)';
      for (let i = 0; i < 40; i++) {
        g.beginPath();
        g.ellipse(rnd(i + 60) * 512, rnd(i + 90) * 512, 40, 10, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    [20, 12],
  ));
type Roca = {p: V3; s: V3; c: string};
const ROCAS: Roca[] = [
  {p: [CX - 0.4, 0, -1.4], s: [1.35, 0.42, 0.75], c: '#8f8070'},
  {p: [CX + 1.05, 0, -0.95], s: [0.7, 0.34, 0.5], c: '#9d8c7a'},
  {p: [CX - 1.85, 0, -0.75], s: [0.62, 0.3, 0.5], c: '#a0907e'},
  {p: [CX + 0.35, 0, -2.6], s: [0.55, 0.38, 0.45], c: '#857668'},
  {p: [CX + 2.3, 0, -1.9], s: [0.85, 0.48, 0.6], c: '#948472'},
  {p: [CX - 2.9, 0, -1.9], s: [0.9, 0.55, 0.7], c: '#8a7b6c'},
  {p: [CX + 3.4, 0, -0.5], s: [0.5, 0.3, 0.4], c: '#a39380'},
];
/** Altura del suelo (arena o lomo de roca) en un punto. */
const suelo = (x: number, z: number) => {
  let y = 0.02;
  for (const rr of ROCAS) {
    const dx = (x - rr.p[0]) / rr.s[0];
    const dz = (z - rr.p[2]) / rr.s[2];
    const d = dx * dx + dz * dz;
    if (d < 1) y = Math.max(y, rr.s[1] * Math.sqrt(1 - d) * 0.92);
  }
  return y;
};
/** Pingüinos sobre las rocas de la costa. */
type PingC = {p: V3; ry: number; s?: number};
const PING_COSTA: PingC[] = [
  {p: [CX - 0.75, 0, -1.25], ry: 0.3},
  {p: [CX - 0.15, 0, -1.55], ry: -0.4},
  {p: [CX - 1.9, 0, -0.7], ry: 0.6},
  {p: [CX + 2.2, 0, -1.8], ry: -0.8},
  {p: [CX + 2.55, 0, -1.6], ry: 0.4},
  {p: [CX - 2.8, 0, -1.7], ry: 0.2},
  {p: [CX + 0.2, 0, -1.0], ry: 0.1},
].map((q) => ({...q, p: [q.p[0], suelo(q.p[0], q.p[2]), q.p[2]] as V3}));
const BARRANCO: V3 = [CX - 3.5, 0, 0.5];
/** Colonia: cientos de pingüinos (simples) en las rocas y la arena. */
const COLONIA: PingC[] = Array.from({length: 110}, (_, i) => {
  const x = CX - 4 + rnd(i * 7) * 8.5;
  const z = -2.6 + rnd(i * 7 + 1) * 3.6;
  return {p: [x, suelo(x, z), z] as V3, ry: (rnd(i * 7 + 2) - 0.5) * 2.4, s: 0.9 + rnd(i * 7 + 3) * 0.2};
}).filter((q) => Math.hypot(q.p[0] - BARRANCO[0], (q.p[2] - BARRANCO[2]) * 1.4) > 1.6);
const HUECOS: {a: number; e: number; s: number}[] = [
  {a: -0.55, e: 0.25, s: 1},
  {a: -0.15, e: 0.45, s: 0.9},
  {a: 0.25, e: 0.2, s: 1.05},
  {a: 0.6, e: 0.5, s: 0.85},
  {a: 0.05, e: 0.05, s: 0.95},
];
const BR: V3 = [1.7, 1.05, 1.1];
const enBarranco = (a: number, e: number, mas = 0): V3 => [BARRANCO[0] + Math.sin(a) * Math.cos(e) * (BR[0] + mas), BARRANCO[1] + Math.sin(e) * (BR[1] + mas), BARRANCO[2] + Math.cos(a) * Math.cos(e) * (BR[2] + mas)];
const Barranco: React.FC<{t: number}> = ({t}) => (
  <group>
    <P geo={esf(1, 40)} color="#c2ab88" position={BARRANCO} scale={BR} />
    {/* manchas de guano */}
    {Array.from({length: 14}, (_, i) => {
      const a = (rnd(i + 3) - 0.5) * 2.2;
      const e = 0.1 + rnd(i + 5) * 0.9;
      return <P key={i} geo={esf(0.06 + rnd(i) * 0.06, 10)} color="#efe8da" position={enBarranco(a, e, -0.02)} scale={[1, 0.35, 1]} linea={0} silueta={0} />;
    })}
    {HUECOS.map((h, i) => {
      const p = enBarranco(h.a, h.e, -0.04);
      return (
        <group key={i} position={p} rotation={[-h.e * 0.9, h.a, 0]} scale={h.s}>
          <P geo={esf(0.24, 24)} color="#2a201a" scale={[1, 0.78, 0.38]} linea={0} silueta={1} />
          <P geo={toro(0.24, 0.045)} color="#a8916f" scale={[1, 0.8, 1]} />
        </group>
      );
    })}
    {/* un pingüino asomado en su cuevita y un huevo en otra */}
    <group position={enBarranco(HUECOS[0].a, HUECOS[0].e, -0.3)} rotation={[0, HUECOS[0].a, 0]} scale={0.48}>
      <group position={[0, -0.5 + 0.12 * Math.max(0, Math.sin(t * 1.4)), 0.2]}>
        <PingSimple t={t} i={3} />
      </group>
    </group>
    <group position={enBarranco(HUECOS[2].a, HUECOS[2].e, -0.12)} rotation={[0, HUECOS[2].a, 0]}>
      <P geo={esf(0.05, 16)} color="#f4f0e4" position={[0, -0.12, 0.06]} scale={[1, 1.3, 1]} />
      <group position={[0.06, -0.12 - 0.05, -0.04]} scale={0.42}>
        <PingSimple t={t} i={8} />
      </group>
    </group>
  </group>
);
const Nadador: React.FC<{t: number; base: V3; vel: number; fase: number; ry: number}> = ({t, base, vel, fase, ry}) => {
  const x = ((t * vel + fase) % 10) - 5;
  const salto = Math.max(0, Math.sin(t * 3 + fase * 2)) * 0.18;
  const p: V3 = [base[0] + Math.cos(ry) * x, base[1] - 0.12 + salto, base[2] - Math.sin(ry) * x];
  return (
    <group position={p} rotation={[0, ry + Math.PI / 2, 0]} scale={0.55}>
      <group rotation={[Math.PI / 2 - Math.cos(t * 3 + fase * 2) * 0.35, 0, 0]}>
        <Pinguino t={t} e={{aletas: 0.5}} />
      </group>
    </group>
  );
};
const Costa: React.FC<{t: number; colonia?: boolean; costa?: boolean}> = ({t, colonia, costa = true}) => (
  <group>
    {/* mar */}
    <mesh position={[CX, 0, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 118]} />
      <meshToonMaterial map={texMar()} gradientMap={gradienteSuaveC()} />
    </mesh>
    {/* arena seca y húmeda */}
    <Plano w={80} h={40} tex={texArena()} color="#f3dcae" position={[CX, 0.02, 19]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={80} h={1.2} color="#c9ad80" position={[CX, 0.021, -0.4]} rotation={[-Math.PI / 2, 0, 0]} />
    {/* espuma de la orilla */}
    {Array.from({length: 30}, (_, i) => (
      <P key={i} geo={capsula(0.035, 0.5, 8)} color="#ffffff" position={[CX - 7.5 + i * 0.52, 0.02, -1.02 + Math.sin(t * 1.5 + i) * 0.05]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.6} sombra={false} />
    ))}
    {ROCAS.map((rr, i) => (
      <group key={i}>
        <P geo={esf(1, 28)} color={rr.c} position={rr.p} scale={rr.s} />
        {[0, 1, 2].map((k) => (
          <P key={k} geo={esf(0.08 + rnd(i * 5 + k) * 0.06, 10)} color="#f2ede2" position={[rr.p[0] + (rnd(i * 5 + k + 1) - 0.5) * rr.s[0], rr.s[1] * 0.85, rr.p[2] + (rnd(i * 5 + k + 2) - 0.5) * rr.s[2] * 0.8]} scale={[1, 0.25, 1]} linea={0} silueta={0} />
        ))}
      </group>
    ))}
    {/* acantilado de desierto a la izquierda y cerro lejano */}
    <P geo={esf(1, 36)} color="#c99a6a" position={[CX - 6.2, 0, -3]} scale={[2.6, 3.0, 6.5]} />
    <P geo={esf(1, 36)} color="#d6aa78" position={[CX - 5.4, 0, -0.5]} scale={[1.4, 1.5, 2.4]} />
    <P geo={esf(1, 36)} color="#e0bf90" position={[CX + 11, 0, -18]} scale={[8, 3.2, 3.5]} />
    <P geo={esf(1, 36)} color="#e7c99c" position={[CX - 2, 0, -26]} scale={[12, 2.4, 3]} />
    {/* sol */}
    <mesh position={[CX + 6, 11, -40]}>
      <circleGeometry args={[2.4, 40]} />
      <meshBasicMaterial color="#fff2a8" toneMapped={false} />
    </mesh>
    <Halo pos={[CX + 6, 11, -39.8]} o={0.7} escala={11} color="#ffe27a" />
    {costa && PING_COSTA.map((q, i) => (
      <group key={i} position={q.p} rotation={[0, q.ry, 0]} scale={0.55}>
        <Pinguino t={t + i * 0.7} e={{mira: Math.sin(t * 0.8 + i * 1.7) * 0.5, aletas: i % 3 === 0 ? ventana(((t + i) % 4), 0.2, 0.9, 0.2) * 0.6 : 0}} />
      </group>
    ))}
    {colonia &&
      COLONIA.map((q, i) => (
        <group key={i} position={q.p} rotation={[0, q.ry, 0]} scale={0.5 * (q.s ?? 1)}>
          <PingSimple t={t} i={i} />
        </group>
      ))}
    <Barranco t={t} />
    <Nadador t={t} base={[CX, 0, -3.6]} vel={0.6} fase={1} ry={0.1} />
    <Nadador t={t} base={[CX + 1, 0, -5.2]} vel={0.5} fase={4.5} ry={-0.15} />
    <Nadador t={t} base={[CX - 1, 0, -7]} vel={0.7} fase={7} ry={0.05} />
  </group>
);
let _gradC: THREE.Texture | null = null;
const gradienteSuaveC = () => {
  if (_gradC) return _gradC;
  const d = new Uint8Array([120, 180, 230, 255]);
  const tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  tx.minFilter = tx.magFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  _gradC = tx;
  return tx;
};
/** Pingüino protagonista en la costa (Humboldt de cerca, el que se zambulle). */
const PG: V3 = [CX + 0.95, suelo(CX + 0.95, -0.85), -0.85];
const ZAMB0 = () => ev.nadar1 - 0.55;
const EscenaCosta: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam;
  let extra: React.ReactNode = null;
  let costa = true;
  let colonia = false;
  if (tr === 'costa') {
    // se zambulle y nada
    const z = r(t, ZAMB0(), 0.5);
    const sale: V3 = [PG[0], PG[1], PG[2]];
    const agua: V3 = [PG[0] + 0.2, -0.08, PG[2] - 1.4];
    const nada = Math.max(0, t - (ZAMB0() + 0.5));
    const p: V3 =
      z < 1
        ? [lerp(sale[0], agua[0], z), lerp(sale[1], agua[1], z) + Math.sin(z * Math.PI) * 0.35, lerp(sale[2], agua[2], z)]
        : [agua[0] + nada * 0.35, -0.08 + Math.max(0, Math.sin(nada * 3.2)) * 0.12, agua[2] - nada * 0.4];
    const tumbado = r(t, ZAMB0() - 0.05, 0.35);
    const salpica = ventana(t, ZAMB0() + 0.45, ZAMB0() + 1.2, 0.12);
    const calor = ventana(t, ev.calor - 0.25, ev.mar1 - 0.1, 0.25);
    extra = (
      <>
        <group position={p} rotation={[0, Math.PI - 0.15, 0]} scale={0.55}>
          <group rotation={[tumbado * (Math.PI / 2 - (z >= 1 ? Math.cos(nada * 3.2) * 0.3 : 0)), 0, 0]}>
            <Pinguino t={t} e={{aletas: z >= 1 ? 0.6 : 0, abre: tumbado * 0.5, mira: t < ev.humboldt + 1 ? 0 : Math.sin(t * 1.2) * 0.3, pico: calor * (0.4 + 0.3 * Math.sin(t * 9))}} />
          </group>
        </group>
        {salpica > 0 &&
          Array.from({length: 12}, (_, i) => {
            const u = r(t, ZAMB0() + 0.45, 0.7);
            const a = (i / 12) * Math.PI * 2;
            return <P key={i} geo={esf(0.03, 8)} color="#dff4ff" position={[agua[0] + Math.cos(a) * (0.08 + u * 0.35), Math.sin(u * Math.PI) * (0.3 + rnd(i) * 0.2), agua[2] + Math.sin(a) * (0.08 + u * 0.3)]} scale={salpica} linea={0} silueta={0.6} sombra={false} />;
          })}
        {calor > 0 &&
          [0, 1, 2, 3, 4].map((i) => <Sprite key={i} tex={texOndas()} pos={[CX + 0.2 + i * 0.45, 0.35 + ((t * 0.5 + i * 0.3) % 0.4), 0.4 + (i % 2) * 0.3]} escala={[0.22, 0.45]} o={calor * 0.9} />)}
        {/* aire frío sobre el mar */}
        {ventana(t, ev.mar1 - 0.2, ev.nieve + 0.6, 0.3) > 0 &&
          Array.from({length: 10}, (_, i) => <Sprite key={`c${i}`} tex={texCopo()} pos={[CX - 1.5 + rnd(i) * 4, 0.15 + ((t * 0.2 + rnd(i + 1)) % 0.6), -2.6 - rnd(i + 2) * 2]} escala={[0.1, 0.1]} o={ventana(t, ev.mar1 - 0.2, ev.nieve + 0.6, 0.3) * 0.7} rot={t + i} />)}
      </>
    );
    // las rocas tienen los demás pingüinos; el protagonista es aparte
    cam = poseCamara(
      t,
      [
        orbP(ev.es1 - 0.12, [CX + 0.2, 0.7, -1.6], 9.5, 0.15, 0.22, 40),
        orbP(ev.humboldt - 0.3, [PG[0], PG[1] + 0.35, PG[2]], 2.1, 0.35, 0.1, 34),
        orbP(ev.costas - 0.3, [CX, 0.0, -3], 24, 0.5, 0.5, 44),
        orbP(ev.calor - 0.35, [CX + 1.2, 0.45, -0.3], 3.2, 0.2, 0.18, 38),
        orbP(ev.mar1 - 0.3, [CX + 0.5, 0.2, -3.2], 6.5, 0.15, 0.12, 40),
        orbP(ZAMB0() - 0.35, [PG[0] + 0.15, 0.25, PG[2] - 0.8], 3.6, 0.55, 0.18, 38),
        orbP(ev.casa - 0.45, [CX + 0.1, 0.5, -1.6], 8.5, 0.12, 0.28, 40),
      ],
      0.8,
    );
  } else if (tr === 'sal') {
    // toma agua de mar nadando, y de cerca: glándulas y gotita de sal
    const bebe = r(t, ev.toma - 0.15, 0.3) * (1 - r(t, ev.encima - 0.35, 0.3));
    const nadaP: V3 = [CX + 0.1 + (t - ev.es2) * 0.05, -0.04, -4.6 + (t - ev.es2) * 0.08];
    const gl = r(t, ev.glandulas - 0.25, 0.35);
    const sal = r(t, ev.sacan - 0.1, 1.1);
    const gota = r(t, ev.esas - 0.1, 1.3);
    extra = (
      <>
        {t < ev.encima - 0.2 && (
          <group position={nadaP} rotation={[0, 0.6, 0]} scale={0.55}>
            <group rotation={[Math.PI / 2 - 0.35, 0, 0]}>
              <Pinguino t={t} e={{aletas: 0.3, cabeceo: -bebe * 0.9, pico: bebe * (0.3 + 0.3 * Math.abs(Math.sin(t * 10)))}} />
            </group>
          </group>
        )}
        {t < ev.encima - 0.2 && bebe > 0 && [0, 1, 2, 3].map((i) => <P key={i} geo={toro(0.06 + ((t * 0.6 + i * 0.25) % 1) * 0.25, 0.008)} color="#d8f2ff" position={[nadaP[0] + Math.sin(0.6) * 0.5, 0.01, nadaP[2] + Math.cos(0.6) * 0.5]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} sombra={false} />)}
        {t >= ev.encima - 0.2 && (
          <group position={PG} rotation={[0, -0.25, 0]} scale={0.55}>
            <Pinguino t={t} e={{glandulas: gl, sal, gota, cabeceo: -0.05, mira: 0.1}} />
          </group>
        )}
        {gota > 0.5 && gota < 1 && [0, 1].map((i) => <Sprite key={i} tex={texEstrella()} pos={[PG[0] - 0.02 + i * 0.07, PG[1] + 0.41 - (gota - 0.5) * 0.3, PG[2] + 0.25]} escala={[0.05, 0.05]} o={1} rot={t * 5 + i} />)}
      </>
    );
    costa = t >= ev.encima - 0.2;
    const cabeza: V3 = [PG[0], PG[1] + 0.48, PG[2]];
    cam = poseCamara(
      t,
      [
        orbP(ev.pero3 - 10, [CX + 0.35, 0.05, -4.35], 2.0, 0.75, 0.22, 36),
        orbP(ev.encima - 0.2, [cabeza[0], cabeza[1] - 0.23, cabeza[2]], 1.65, -0.05, 0.05, 30),
        orbP(ev.sacan - 0.2, [cabeza[0], cabeza[1] - 0.23, cabeza[2] + 0.03], 1.65, -0.4, 0.04, 30),
        orbP(ev.esas - 0.2, [cabeza[0] - 0.03, cabeza[1] - 0.24, cabeza[2] + 0.05], 1.7, -0.7, 0.0, 30),
        orbP(ev.filtro - 0.35, [cabeza[0], cabeza[1] - 0.2, cabeza[2]], 1.6, -0.3, 0.06, 32),
      ],
      0.7,
    );
  } else if (tr === 'colonia') {
    colonia = true;
    costa = false;
    cam = poseCamara(
      t,
      [
        orbP(ev.es4, [CX + 0.2, 0.3, -1.0], 15, 0.35, 0.42, 42),
        orbP(ev.colonias - 0.1, [CX + 0.2, 0.3, -0.8], 11, 0.15, 0.55, 42),
        orbP(ev.nido - 0.5, enBarranco(0.0, 0.3, 0), 3.4, 0.12, 0.2, 38),
      ],
      0.9,
    );
  } else {
    // final: el tío mira la colonia con binoculares
    colonia = true;
    costa = false;
    const TIO_C: V3 = [CX - 0.9, 0, 2.1];
    extra = (
      <group position={TIO_C} rotation={[0, Math.PI + 0.3, 0]}>
        <TioPlaya t={t} anda={0} lente={r(t, ev.pero5, 0.4)} feliz={1} />
      </group>
    );
    cam = poseCamara(
      t,
      [
        orbP(ev.pero5 - 0.1, [CX - 1.0, 1.05, 1.6], 6.2, -1.35, 0.12, 40),
        orbP(ev.verlo - 0.4, [CX - 0.6, 0.8, 0.6], 8.6, -0.95, 0.22, 42),
      ],
      1.4,
    );
  }
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.3)} />
      <fog attach="fog" args={['#cfe8f5', 26, 95]} />
      <LucesSuaves area={9} centro={[CX, 0.4, -1]} dir={[0.4, 1, 0.5]} sol={1.45} cielo={2.1} tono="#fff1d6" />
      <Costa t={t} colonia={colonia} costa={costa} />
      {extra}
    </ConAcabado>
  );
};

// ---------- casa: piscinita y plumas ----------
const PIS: V3 = [1.15, 0, -0.45];
const PIS_R = 0.62;
const AGUA_Y = 0.24;
const Piscinita: React.FC<{t: number; ola?: number}> = ({t, ola = 0}) => (
  <group position={PIS}>
    <P geo={toro(PIS_R, 0.1)} color="#5cc4e8" position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={toro(PIS_R, 0.1)} color="#ffd23a" position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <P geo={cil(PIS_R, PIS_R, 0.02, 40)} color="#5cc4e8" position={[0, 0.01, 0]} />
    <mesh position={[0, AGUA_Y + Math.sin(t * 3) * 0.006 * (1 + ola * 4), 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[PIS_R - 0.02, 40]} />
      <meshBasicMaterial color="#8ed8f4" transparent opacity={0.72} depthWrite={false} />
    </mesh>
    {ola > 0 && [0, 1, 2].map((i) => <P key={i} geo={toro(0.1 + ((t * 0.7 + i * 0.33) % 1) * 0.4, 0.008)} color="#e6f8ff" position={[-0.1, AGUA_Y + 0.004, 0.05]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} sombra={false} />)}
  </group>
);
const PH: V3 = [0.05, 0, 0.2];
const BORDE: V3 = [PIS[0] - PIS_R - 0.22, 0, PIS[2] + 0.12];
const DENTRO: V3 = [PIS[0] - 0.12, AGUA_Y - 0.33 * SP, PIS[2] + 0.05];
type Pluma = {t0: number; desde: V3; hasta: V3; giro: number; burst: boolean};
const PLUMAS: Pluma[] = [
  ...Array.from({length: 18}, (_, i) => ({
    t0: 0,
    desde: [PH[0] + (rnd(i + 1) - 0.5) * 0.3, 0.2 + rnd(i + 2) * 0.3, PH[2] + (rnd(i + 3) - 0.5) * 0.2] as V3,
    hasta: [PH[0] + (rnd(i + 4) - 0.5) * 0.9, 0.012, PH[2] + (rnd(i + 5) - 0.3) * 0.7] as V3,
    giro: rnd(i + 6) * 6,
    burst: false,
  })),
  ...Array.from({length: 40}, (_, i) => ({
    t0: 0,
    desde: [PH[0] + (rnd(i + 70) - 0.5) * 0.25, 0.25 + rnd(i + 71) * 0.25, PH[2] + (rnd(i + 72) - 0.5) * 0.2] as V3,
    hasta: [PH[0] + Math.cos(i * 2.4) * (0.35 + rnd(i + 73) * 0.55), 0.012, PH[2] + Math.sin(i * 2.4) * (0.3 + rnd(i + 74) * 0.4) + 0.1] as V3,
    giro: rnd(i + 75) * 6,
    burst: true,
  })),
];
const tPluma = (i: number) => (PLUMAS[i].burst ? ev.golpe - 0.05 + rnd(i) * 0.15 : ev.caer - 0.1 + (i / 18) * 1.9);
const Plumas: React.FC<{t: number}> = ({t}) => (
  <group>
    {PLUMAS.map((pl, i) => {
      const t0 = tPluma(i);
      const dur = pl.burst ? 1.3 : 1.2;
      const k = cl((t - t0) / dur);
      if (k <= 0) return null;
      const alto = pl.burst ? 0.5 : 0.05;
      const p: V3 = [lerp(pl.desde[0], pl.hasta[0], pl.burst ? Math.sqrt(k) : k) + Math.sin(k * 12 + i) * 0.04 * (1 - k), lerp(pl.desde[1], pl.hasta[1], k * k) + Math.sin(k * Math.PI) * alto, lerp(pl.desde[2], pl.hasta[2], pl.burst ? Math.sqrt(k) : k)];
      const rot: V3 = k < 1 ? [Math.sin(k * 10 + i) * 0.8, pl.giro + k * 4, Math.cos(k * 9 + i) * 0.6] : [0, pl.giro, 0];
      return (
        <group key={i} position={p} rotation={rot}>
          <P geo={esf(1, 12)} color={i % 3 === 0 ? '#3a3e48' : i % 3 === 1 ? '#f4f2ec' : '#a89a8c'} scale={[0.045, 0.006, 0.018]} linea={0} silueta={0.7} sombra={false} />
          <P geo={cajaR(0.07, 0.004, 0.004, 0.001)} color="#8a8070" linea={0} silueta={0} sombra={false} />
        </group>
      );
    })}
  </group>
);
/** Estado del pingüino en casa según el tiempo. */
const pingCasa = (t: number, tr: Tramo): {p: V3; ry: number; e: EstadoPing; rx?: number} => {
  if (tr === 'estornudo') {
    const e1 = cl((t - (ev.estornudando - 0.25)) / 0.55);
    const e2 = cl((t - (ev.nariz - 0.35)) / 0.55);
    const est = e2 > 0 && e2 < 1 ? e2 : e1 > 0 && e1 < 1 ? e1 : 0;
    const roc = e2 > 0.55 ? (e2 - 0.55) / 0.45 : e1 > 0.55 && e1 < 1 ? (e1 - 0.55) / 0.45 : 0;
    return {p: PH, ry: 0.7, e: {estornuda: est, rocio: roc, mira: -0.2}};
  }
  if (tr === 'plumas') {
    const m1 = r(t, ev.caer - 0.1, 2.0) * 0.45;
    const m2 = r(t, ev.golpe - 0.08, 0.25);
    const muda = Math.max(m1, m2);
    const niega = ventana(t, ev.comer1 - 0.45, ev.es3 + 0.3, 0.25);
    if (t < ev.semanas - 0.3) return {p: PH, ry: 0.15, e: {muda, mira: niega * 1.2, cabeceo: niega * 0.15, tiembla: m2 > 0 && m2 < 1 ? 1 : 0, abre: m2 > 0 ? 0.2 : 0}};
    // camina al borde, se mete, se moja y sale temblando
    const va = r(t, ev.semanas - 0.3, 0.9);
    const entra = r(t, ev.moja - 0.3, 0.35);
    const sale = r(t, ev.enfria + 0.45, 0.35);
    const frio = r(t, ev.enfria - 0.2, 0.3);
    const borde: V3 = [lerp(PH[0], BORDE[0], va), 0, lerp(PH[2], BORDE[2], va)];
    let p: V3 = borde;
    if (entra > 0 && sale <= 0) p = [lerp(BORDE[0], DENTRO[0], entra), lerp(0, DENTRO[1], entra) + Math.sin(entra * Math.PI) * 0.3, lerp(BORDE[2], DENTRO[2], entra)];
    if (sale > 0) p = [lerp(DENTRO[0], BORDE[0], sale), lerp(DENTRO[1], 0, sale) + Math.sin(sale * Math.PI) * 0.3, lerp(DENTRO[2], BORDE[2], sale)];
    const mojado = entra > 0.5 ? 1 : 0;
    return {p, ry: va < 1 ? lerp(0.15, Math.PI / 2, r(t, ev.semanas - 0.3, 0.3)) : sale > 0.5 ? lerp(Math.PI / 2, 0.4, sale) : Math.PI / 2, e: {muda: 1, anda: va > 0 && va < 1 ? 1 : 0, cabeceo: va >= 1 && entra <= 0 ? -0.45 : 0, mojado, frio, tiembla: frio, abre: entra > 0 && sale <= 0 ? 0.6 : 0}};
  }
  if (tr === 'antes') {
    const g = r(t, ev.come - 0.1, 1.5);
    return {p: PH, ry: -0.35, e: {gordo: g, pico: ventana(t, ev.come - 0.2, ev.aguantar - 0.5, 0.1) * Math.abs(Math.sin((t - ev.come) * 9)), cabeceo: 0.25}};
  }
  if (tr === 'aguanta') {
    const g = lerp(1, 0.6, r(t, ev.aguantar - 0.3, 2.4));
    return {p: PH, ry: 0.25, e: {gordo: g, muda: 1, mira: ventana(t, ev.sin - 99, ev.comer2 + 0.4, 0.3) * 0 + ventana(t, ev.aguantar - 0.2, ev.muda - 0.3, 0.25) * 0.9}};
  }
  if (tr === 'solo') return {p: [PH[0] - 0.2, 0, PH[2] - 0.2], ry: -0.15, e: {triste: r(t, ev.pero4, 0.4)}};
  if (tr === 'estresa') {
    const x = Math.sin((t - ev.solo2) * 3.2) * 0.3;
    return {p: [PH[0] + x, 0, PH[2]], ry: Math.cos((t - ev.solo2) * 3.2) > 0 ? Math.PI / 2 : -Math.PI / 2, e: {anda: 1, tiembla: 0.4, aletas: 0.5}};
  }
  // feliz: nada en la piscinita con un amigo
  return {p: [PIS[0] - 0.2 + Math.sin(t * 1.4) * 0.12, AGUA_Y - 0.33 * SP + Math.sin(t * 3) * 0.01, PIS[2] + 0.1], ry: 0.3 + Math.sin(t * 1.4) * 0.3, e: {aletas: 0.6 + 0.4 * ventana(t, ev.feliz - 0.2, ev.feliz + 0.8, 0.2), cabeceo: 0.3}};
};
const TIO_H: V3 = [-1.05, 0, 0.55];
const EscenaCasa: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  const pc = pingCasa(t, tr);
  const enAgua = tr === 'feliz' || (tr === 'plumas' && t > ev.moja - 0.1 && t < ev.enfria + 0.65);
  let tio: React.ReactNode = null;
  if (tr === 'plumas' && t < ev.es3 + 0.5) tio = <TioPlaya t={t} anda={0} ofrece={ventana(t, ev.comer1 - 0.75, ev.es3 + 0.4, 0.25)} />;
  if (tr === 'antes') tio = <TioPlaya t={t} anda={0} brazos={0.3 + 0.6 * Math.abs(Math.sin((t - ev.come) * 4.4))} feliz={1} />;
  if (tr === 'feliz') tio = <TioPlaya t={t} anda={0} saluda={ventana(t, ev.feliz - 0.3, ev.pero5, 0.3)} feliz={1} />;
  // pescados: en 'antes' le tira varios; en 'aguanta' un balde lleno que no toca
  const peces: React.ReactNode[] = [];
  if (tr === 'antes')
    for (let k = 0; k < 6; k++) {
      const u = (t - (ev.come - 0.35 + k * 0.28)) / 0.38;
      if (u <= 0 || u >= 1) continue;
      const a: V3 = [TIO_H[0] + 0.45, 1.3, TIO_H[2] + 0.2];
      const b: V3 = [PH[0] - 0.05, 0.62 * SP + 0.12, PH[2] + 0.1];
      peces.push(
        <group key={k} position={[lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.35, lerp(a[2], b[2], u)]} rotation={[0, 0, (u - 0.5) * -2.4]} scale={1.3}>
          <Pescado />
        </group>,
      );
    }
  const balde = tr === 'aguanta' || (tr === 'plumas' && t > ev.comer1 - 0.6 && t < ev.semanas - 0.3);
  const cam =
    tr === 'estornudo'
      ? poseCamara(
          t,
          [
            orbP(ev.pero2 - 0.15, [PH[0] + 0.35, 0.3, PH[2] - 0.2], 3.4, 0.15, 0.22, 38),
            orbP(ev.estornudando - 0.4, [PH[0] + 0.05, 0.28, PH[2]], 2.3, 0.35, 0.1, 34),
          ],
          0.6,
        )
      : tr === 'plumas'
        ? poseCamara(
            t,
            [
              orbP(ev.pero3 - 0.12, [PH[0] - 0.05, 0.35, PH[2]], 3.2, 0.15, 0.22, 38),
              orbP(ev.caer - 0.1, [PH[0], 0.3, PH[2]], 2.4, 0.1, 0.2, 36),
              orbP(ev.comer1 - 0.9, [PH[0] - 0.5, 0.95, PH[2] + 0.35], 5.6, 0.1, 0.16, 40),
              orbP(ev.es3 + 0.2, [PH[0], 0.38, PH[2]], 2.2, 0.05, 0.18, 36),
              orbP(ev.semanas - 0.35, [PH[0] + 0.55, 0.42, PH[2] - 0.2], 3.4, 0.05, 0.3, 38),
              orbP(ev.moja - 0.4, [PIS[0] - 0.35, 0.35, PIS[2] + 0.1], 2.6, 0.1, 0.32, 36),
            ],
            0.6,
          )
        : tr === 'antes' || tr === 'aguanta'
          ? poseCamara(
              t,
              [
                orbP(ev.antes - 0.3, [PH[0] - 0.5, 0.95, PH[2] + 0.35], 5.7, 0.05, 0.16, 40),
                orbP(ev.aguantar - 0.5, [PH[0] + 0.05, 0.38, PH[2] + 0.05], 2.4, 0.05, 0.18, 36),
                orbP(ev.muda - 0.35, [PH[0] + 0.1, 0.45, PH[2]], 3.0, 0.1, 0.25, 38),
              ],
              0.6,
            )
          : tr === 'solo'
            ? poseCamara(t, [orbP(ev.pero4 - 0.12, [PH[0] + 0.1, 0.7, PH[2] - 0.4], 5.8, 0.25, 0.32, 40), orbP(ev.solo1 - 0.5, [PH[0] - 0.1, 0.5, PH[2] - 0.3], 4.6, 0.2, 0.3, 38)], 1.2)
            : tr === 'estresa'
              ? orb([PH[0], 0.24, PH[2]], 4.5, 0.05, 0.2, 38)
              : poseCamara(t, [orbP(ev.ahora - 0.12, [PIS[0] - 0.1, 0.3, PIS[2]], 3.4, 0.1, 0.5, 38), orbP(ev.feliz - 0.4, [PIS[0] - 0.75, 0.75, PIS[2] + 0.3], 5.6, 0.12, 0.3, 40)], 0.8);
  const estres = tr === 'estresa' ? 1 : 0;
  return (
    <ConAcabado>
      <Camara {...tele(cam, 1.9)} />
      <LucesSuaves area={4} centro={[0, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono={tr === 'antes' ? '#ffe2b8' : '#fff4e2'} />
      <PostAO radio={0.4} fuerza={0.35} />
      <Sala t={t} noche={0} sinCama sinComida />
      <Piscinita t={t} ola={enAgua ? 1 : 0} />
      {tr !== 'antes' && tr !== 'estornudo' && <Plumas t={t} />}
      {tio && (
        <group position={TIO_H} rotation={[0, 0.85, 0]}>
          {tio}
        </group>
      )}
      {peces}
      {balde && (
        <group position={[PH[0] - 0.42, 0, PH[2] + 0.35]}>
          <P geo={cil(0.13, 0.11, 0.2, 22)} color="#5fa8d8" position={[0, 0.1, 0]} />
          <P geo={toro(0.13, 0.012)} color="#3f7fae" position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[(i - 1.5) * 0.05, 0.22, (i % 2) * 0.04 - 0.02]} rotation={[0, i, 0.5]} scale={1.1}>
              <Pescado />
            </group>
          ))}
        </group>
      )}
      <group position={pc.p} rotation={[0, pc.ry, 0]} scale={SP}>
        <Pinguino t={t} e={pc.e} />
      </group>
      {/* el amigo de la piscinita */}
      {tr === 'feliz' && (
        <group position={[PIS[0] + 0.25 + Math.sin(t * 1.2 + 2) * 0.08, AGUA_Y - 0.3 * SP, PIS[2] - 0.15]} rotation={[0, -0.5 + Math.sin(t * 1.2) * 0.3, 0]} scale={SP * 0.95}>
          <Pinguino t={t + 1.3} e={{aletas: 0.7, cabeceo: 0.4, pico: 0.3 * Math.abs(Math.sin(t * 6))}} />
        </group>
      )}
      {/* garabatos de estrés */}
      {estres > 0 &&
        [0, 1, 2].map((i) => (
          <group key={i} position={[pc.p[0] + (i - 1) * 0.14, 0.62 + (i % 2) * 0.06, pc.p[2] + 0.05]} rotation={[0, 0, t * 6 + i * 2]}>
            <P geo={toro(0.035, 0.008)} color="#1a1b20" linea={0} silueta={0} sombra={false} />
          </group>
        ))}
      {tr === 'solo' && <Sprite tex={texNubeGris()} pos={[pc.p[0], 0.78, pc.p[2]]} escala={[0.42, 0.24]} o={r(t, ev.tampoco, 0.3)} />}
      {tr === 'solo' &&
        r(t, ev.tampoco, 0.3) > 0 &&
        [0, 1, 2, 3].map((i) => <P key={i} geo={esf(0.012, 8)} color="#7fc8f0" position={[pc.p[0] - 0.12 + i * 0.08, 0.72 - ((t * 0.9 + i * 0.27) % 0.3), pc.p[2]]} scale={[1, 1.6, 1]} linea={0} silueta={0.5} sombra={false} />)}
      {tr === 'feliz' && [0, 1, 2].map((i) => <Sprite key={i} tex={texCorazon()} pos={[PIS[0] - 0.1 + i * 0.18, 0.75 + ((t * 0.4 + i * 0.3) % 0.4), PIS[2] + 0.1]} escala={[0.1, 0.1]} o={r(t, ev.feliz - 0.2, 0.3)} />)}
    </ConAcabado>
  );
};
let _nubeG: THREE.CanvasTexture | null = null;
const texNubeGris = () =>
  (_nubeG ??= canvasTex(256, 140, (g) => {
    g.fillStyle = '#8f98a6';
    g.strokeStyle = '#2a2220';
    g.lineWidth = 8;
    g.beginPath();
    for (const [x, y, rr] of [
      [70, 85, 40],
      [120, 60, 50],
      [175, 80, 42],
      [120, 95, 40],
    ])
      g.moveTo(x + rr, y), g.arc(x, y, rr, 0, Math.PI * 2);
    g.stroke();
    g.fill();
  }));
let _corazon: THREE.CanvasTexture | null = null;
const texCorazon = () =>
  (_corazon ??= canvasTex(128, 128, (g) => {
    g.fillStyle = '#ff5a6e';
    g.strokeStyle = '#2a2220';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(64, 110);
    g.bezierCurveTo(10, 70, 10, 20, 40, 20);
    g.bezierCurveTo(55, 20, 64, 35, 64, 42);
    g.bezierCurveTo(64, 35, 73, 20, 88, 20);
    g.bezierCurveTo(118, 20, 118, 70, 64, 110);
    g.closePath();
    g.fill();
    g.stroke();
  }));

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  if (tr === 'tio') return <EscenaTio t={t} />;
  if (tr === 'congelador') return <EscenaCocina t={t} />;
  if (enCosta(tr)) return <EscenaCosta t={t} />;
  return <EscenaCasa t={t} />;
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  pinguino: (
    <g>
      <ellipse cx={50} cy={58} rx={24} ry={32} fill="#262a33" stroke="#16171c" strokeWidth={4} />
      <ellipse cx={50} cy={64} rx={16} ry={24} fill="#fbfaf5" />
      <path d="M36 54 C44 60 56 60 64 54" fill="none" stroke="#262a33" strokeWidth={4} />
      <circle cx={50} cy={28} r={16} fill="#262a33" stroke="#16171c" strokeWidth={4} />
      <path d="M38 24 C40 36 60 36 62 24" fill="none" stroke="#fbfaf5" strokeWidth={4} />
      <path d="M46 32 L50 44 L54 32Z" fill="#2c2f37" stroke="#16171c" strokeWidth={2} />
      <circle cx={44} cy={26} r={3} fill="#f2a0a0" />
      <circle cx={56} cy={26} r={3} fill="#f2a0a0" />
      <path d="M38 90 L46 86 M62 90 L54 86" stroke="#4a3a40" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  congelador: (
    <g>
      <rect x={10} y={40} width={80} height={46} rx={6} fill="#f7f7f4" stroke="#16171c" strokeWidth={4} />
      <rect x={6} y={30} width={88} height={14} rx={5} fill="#e6f4ff" stroke="#16171c" strokeWidth={4} />
      <path d="M30 56 L30 72 M24 60 L36 68 M24 68 L36 60" stroke="#5cb8e8" strokeWidth={4} strokeLinecap="round" />
      <path d="M62 56 L62 72 M56 60 L68 68 M56 68 L68 60" stroke="#5cb8e8" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  sal: (
    <g>
      <path d="M34 36 L66 36 L72 86 L28 86Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M34 36 C34 16 66 16 66 36" fill="#c8ccd4" stroke="#16171c" strokeWidth={4} />
      <circle cx={44} cy={26} r={2.5} fill="#16171c" />
      <circle cx={56} cy={26} r={2.5} fill="#16171c" />
      <circle cx={50} cy={20} r={2.5} fill="#16171c" />
      <text x={50} y={72} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={22} fill="#16171c">
        SAL
      </text>
    </g>
  ),
  cuevita: (
    <g>
      <path d="M6 86 C14 36 86 36 94 86Z" fill="#c2ab88" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={70} rx={20} ry={16} fill="#2a201a" />
      <ellipse cx={56} cy={78} rx={6} ry={7} fill="#f4f0e4" stroke="#16171c" strokeWidth={2} />
    </g>
  ),
  glandula: (
    <g>
      <circle cx={50} cy={50} r={36} fill="#262a33" stroke="#16171c" strokeWidth={4} />
      <circle cx={50} cy={56} r={11} fill="#f2a0a0" />
      <circle cx={50} cy={56} r={6} fill="#2b1e16" />
      <ellipse cx={50} cy={34} rx={16} ry={6} fill="#ffd23a" stroke="#16171c" strokeWidth={2} />
      <path d="M82 60 L98 64 L82 68Z" fill="#2c2f37" />
    </g>
  ),
});
const IZQ: Ic[] = [
  [ev.peru1 - 0.05, 'mapa', 'desde Perú'],
  [ev.blanco - 0.05, 'pinguino', 'blanco y negro'],
  [ev.pinguino1 - 0.05, 'pinguino', 'pingüino', 'ok', ev.pinguino1 + 0.3],
  [ev.congelador - 0.05, 'congelador', 'al congelador', 'ok', ev.listo],
  [ev.hielo2 - 0.05, 'hielo', 'no todos en el hielo', 'no', ev.hielo2 + 0.3],
  [ev.costas - 0.05, 'mapa', 'costas de Perú y Chile'],
  [ev.calor - 0.05, 'sol', 'calor afuera'],
  [ev.nieve - 0.05, 'copo', 'no necesita nieve', 'no', ev.nieve + 0.3],
  [ev.casa - 0.05, 'casa', 'su casa', 'ok', ev.casa + 0.3],
  [ev.toma - 0.05, 'agua', 'toma agua de mar'],
  [ev.sacan - 0.05, 'sal', 'le sacan la sal'],
  [ev.filtro - 0.05, 'filtro', 'su filtro', 'ok', ev.filtro + 0.3],
  [ev.ano - 0.05, 'calendario', 'una vez al año'],
  [ev.nadar2 - 0.05, 'agua', 'no puede nadar', 'no', ev.nadar2 + 0.3],
  [ev.come - 0.05, 'pez', 'come muchísimo'],
  [ev.muda - 0.05, 'muda', 'su muda', 'ok', ev.muda + 0.3],
  [ev.colonias - 0.05, 'grupo', 'colonias de cientos'],
  [ev.solo2 - 0.05, 'estres', 'solo se estresa', 'no', ev.estresa + 0.2],
  [ev.feliz - 0.05, 'feliz', 'pingüino feliz', 'ok', ev.feliz + 0.3],
];
const DER: Ic[] = [
  [ev.vuelve - 0.05, 'maleta', 'vuelve de viaje'],
  [ev.camina - 0.05, 'pinguino', 'camina balanceándose'],
  [ev.traje - 0.05, 'traje', 'como de traje'],
  [ev.felicidades + 0.3, '', ''],
  [ev.temblando - 0.05, 'temblar', 'tiembla de frío', 'no', ev.temblando + 0.3],
  [ev.humboldt - 0.05, 'pinguino', 'de Humboldt'],
  [ev.frio - 0.05, 'termometro', 'el mar es frío'],
  [ev.agua1 - 0.05, 'agua', 'agua fresca', 'ok', ev.nadar1],
  [ev.estornudando - 0.05, 'estornudo', 'estornuda gotitas'],
  [ev.glandulas - 0.05, 'glandula', 'glándulas de sal'],
  [ev.gotitas2 - 0.05, 'sal', 'gotitas de sal'],
  [ev.plumas1 - 0.05, 'plumaFuera', 'se le caen las plumas'],
  [ev.comer1 - 0.05, 'plato', 'no quiere comer', 'no', ev.comer1 + 0.3],
  [ev.enfria - 0.05, 'temblar', 'se moja y se enfría', 'no', ev.enfria + 0.3],
  [ev.aguantar - 0.05, 'plato', 'aguanta sin comer'],
  [ev.tampoco - 0.05, 'triste', 'no quiere estar solo'],
  [ev.cuevitas - 0.05, 'cuevita', 'nido en cuevitas'],
  [ev.costa - 0.05, 'playa', 'verlo en su costa', 'ok', ev.costa + 0.3],
];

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

const ROJAS = new Set(['claudio', 'perú', 'pájaro', 'blanco', 'negro', 'balanceándose', 'traje', 'felicidades', 'pingüino', 'congelador', 'hielo', 'listo', 'minutos', 'temblando', 'salir', 'humboldt', 'costas', 'chile', 'calor', 'mar', 'frío', 'nieve', 'agua', 'fresca', 'nadar', 'casa', 'estornudando', 'gotitas', 'nariz', 'ojos', 'glándulas', 'sal', 'filtro', 'plumas', 'comer', 'año', 'golpe', 'semanas', 'moja', 'enfría', 'muchísimo', 'aguantar', 'muda', 'solo', 'colonias', 'cientos', 'nido', 'cuevitas', 'estresa', 'feliz', 'costa']);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const PinguinoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = enCosta(tr) ? 'linear-gradient(#5fb4ea, #bfe4f6 48%, #f6e7c6)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 160, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      {tr === 'antes' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(120,80,30,0.35) 100%)'}} />}
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="HUMBOLDT" color="#ffffff" o={ventana(t, ev.humboldt - 0.1, ev.costas - 0.3, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="PERÚ Y CHILE" color="#ffd23a" o={ventana(t, ev.costas - 0.1, ev.calor - 0.4, 0.2)} y={430} size={120} fuente={FUENTE} />
      <Titulo texto="ANTES" color="#ffd23a" o={tr === 'antes' ? ventana(t, ev.antes - 0.3, ev.aguantar - 0.5, 0.2) : 0} y={430} size={130} fuente={FUENTE} />
      <Titulo texto="CIENTOS" color="#ffffff" o={ventana(t, ev.cientos - 0.1, ev.nido - 0.4, 0.2)} y={430} size={130} fuente={FUENTE} />
      <Confeti t={t} t0={ev.feliz - 0.1} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <Sello t={t} t0={ev.costa + 0.3} texto="EN SU COSTA" sub="de Perú y Chile" color="#2f9e44" top={380} />
      <NombreFlecha t={t} t0={ev.pinguino1 - 0.05} texto="PINGÜINO" x={540} y={1180} desde={[760, 1120]} punta={[640, 940]} hasta={ev.pones - 0.4} />
      <Audio src={staticFile('pinguino/voz.wav')} />
      <Audio src={staticFile('pinguino/musica.wav')} />
    </AbsoluteFill>
  );
};
