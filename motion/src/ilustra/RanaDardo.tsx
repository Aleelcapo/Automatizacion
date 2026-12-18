import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/rana_dardo.json';
import {Camara, G, P, Pose, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, tuboAhusado, ventana} from './kit';
import {Halo, Sprite, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, cajaR, capsula, toro} from './acabado';
import {Grillo, Sala, tele} from './Fenec';
import {SEL, Selva} from './selva';
import {FUENTE} from '../serie/tema';
import {Aliento, Calor, Cota, Impacto, LineasVel, Polvo, Tinte, texBola} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {TioColombia} from './tioViaje';

export const DURACION_RANA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  colombia: T('colombia'),
  ranita: T('ranita'),
  amarilla: T('amarilla'),
  brillante: T('brillante'),
  caramelo: T('caramelo'),
  tamano: T('tamaño'),
  dedo: T('dedo'),
  felicidades: T('felicidades'),
  rana1: T('rana', 1),
  pones: T('pones'),
  pecera: T('pecera'),
  grillos1: T('grillos', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  animas1: T('animas', 1),
  tocarla: T('tocarla'),
  es1: T('es', 1),
  venenosos: T('venenosos'),
  mundo: T('mundo'),
  indigenas: T('indígenas'),
  frotaban: T('frotaban'),
  punta: T('punta'),
  dardos: T('dardos'),
  espalda1: T('espalda', 1),
  cazar: T('cazar'),
  ese1: T('ese', 1),
  pero2: T('pero', 2),
  meses: T('meses'),
  tocas: T('tocas'),
  guante: T('guante'),
  nada: T('nada'),
  es2: T('fabrica') - 0.86,
  fabrica: T('fabrica'),
  hormigas: T('hormigas'),
  acaros: T('ácaros'),
  selva2: T('selva', 2),
  con: T('con', 2),
  tienda: T('tienda'),
  deja: T('deja'),
  venenosa2: T('venenosa', 2),
  su3: T('veneno', 3) - 0.14,
  comida: T('comida'),
  pero3: T('pero', 3),
  opaca: T('opaca'),
  arruga: T('arruga'),
  es3: T('respira') - 0.24,
  agua1: T('agua', 1),
  humedad: T('humedad'),
  nube: T('nube'),
  aire: T('aire'),
  seca2: T('seca', 2),
  esa: T('esa'),
  pero4: T('pero', 4),
  papa1: T('papá', 1),
  renacuajos1: T('renacuajos', 1),
  es4: T('muchas') - 0.32,
  papa2: T('papá', 2),
  lleva: T('lleva'),
  uno1: T('uno', 2),
  uno2: T('uno', 3),
  charquito: T('charquito'),
  asi: T('así'),
  rana2: T('rana', 3),
  miedo: T('miedo'),
  color2: T('color', 2),
  avisa: T('avisa'),
  veneno4: T('veneno', 4) - 0.14,
  selva3: T('selva', 3),
};

// ---------- rana dardo dorada (mira a +X, largo ~5 cm, patas en y=0) ----------
const ORO = new THREE.Color('#f6c414');
const OPACO = new THREE.Color('#b4a676');
const mezcla = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, Math.round(cl(k) * 20) / 20).getStyle();
const geoRenacuajo = G('renacuajo', () => tuboAhusado([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.004, 0, 0.001), new THREE.Vector3(-0.009, 0, -0.001), new THREE.Vector3(-0.013, 0, 0)], (u) => lerp(0.0034, 0.0006, u), 16, 8));
export const Renacuajo: React.FC<{t: number; nada?: number}> = ({t, nada = 0}) => (
  <group rotation={[0, Math.sin(t * 9) * 0.3 * nada, 0]}>
    <P geo={esf(0.0042, 10)} color="#2a2420" scale={[1.2, 0.8, 1]} linea={0} silueta={0.6} />
    <P geo={geoRenacuajo} color="#3a322a" linea={0} silueta={0.4} rotation={[0, Math.sin(t * 18) * 0.4, 0]} />
  </group>
);

type V3 = [number, number, number];
/** Cápsula orientada entre dos puntos. */
const Hueso: React.FC<{a: V3; b: V3; r: number; color: string}> = ({a, b, r: rr, color}) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const L = d.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const m = va.add(new THREE.Vector3(...b)).multiplyScalar(0.5);
  return <P geo={capsula(rr, Math.round(Math.max(0.001, L - rr) * 2000) / 2000, 8)} color={color} position={[m.x, m.y, m.z]} rotation={[e.x, e.y, e.z]} />;
};

export const Rana: React.FC<{
  t: number;
  opaca?: number;
  salto?: number; // 0..1 fase de un salto
  lengua?: number;
  infla?: number;
  carga?: number; // renacuajos en la espalda
  brillo?: number;
  parpadea?: number;
  anda?: number;
}> = ({t, opaca = 0, salto = 0, lengua = 0, infla = 0, carga = 0, brillo = 1, parpadea = 0, anda = 0}) => {
  const piel = mezcla(ORO, OPACO, opaca);
  const pielOsc = mezcla(new THREE.Color('#e8a810'), new THREE.Color('#9a8c60'), opaca);
  const s0 = salto > 0 && salto < 1 ? Math.sin(salto * Math.PI) : 0;
  const alto = s0 * 0.03;
  const estira = s0;
  const resp = 1 + Math.sin(t * 7) * 0.025 + infla * Math.abs(Math.sin(t * 9)) * 0.4;
  const enc = 1 - opaca * 0.08;
  const paso = Math.sin(t * 12) * 0.5 * anda;
  const ojo = parpadea > 0.5 ? 0.15 : 1;
  return (
    <group position={[0, alto, 0]} rotation={[0, 0, -estira * 0.35]}>
      {/* patas traseras plegadas (se estiran al saltar) */}
      {[-1, 1].map((s) => {
        const e = estira;
        const H: V3 = [-0.015, 0.013, s * 0.013];
        const K: V3 = [lerp(0.002, -0.034, e), lerp(0.007, 0.012, e), s * lerp(0.031 + paso * 0.004, 0.02, e)];
        const A: V3 = [lerp(-0.021, -0.058, e), lerp(0.004, 0.008, e), s * lerp(0.029, 0.019, e)];
        const F: V3 = [lerp(-0.004, -0.074, e), 0.0025, s * lerp(0.037, 0.02, e)];
        return (
          <group key={`t${s}`}>
            <Hueso a={H} b={K} r={0.0062} color={piel} />
            <Hueso a={K} b={A} r={0.0042} color={pielOsc} />
            <Hueso a={A} b={F} r={0.0028} color={pielOsc} />
            {[-1, 0, 1].map((k) => (
              <P key={k} geo={esf(0.0026, 8)} color="#2a2420" position={[F[0] + 0.002, 0.0025, F[2] + k * 0.004]} linea={0} silueta={0.4} />
            ))}
          </group>
        );
      })}
      {/* patas delanteras */}
      {[-1, 1].map((s) => {
        const S: V3 = [0.015, 0.013, s * 0.011];
        const M: V3 = [0.023 + estira * 0.012 + paso * s * 0.004, 0.0025 + estira * 0.006, s * 0.019];
        return (
          <group key={`d${s}`}>
            <Hueso a={S} b={M} r={0.0034} color={piel} />
            {[-1, 0, 1].map((k) => (
              <P key={k} geo={esf(0.0024, 8)} color="#2a2420" position={[M[0] + 0.003, 0.0022, M[2] + k * 0.0035]} linea={0} silueta={0.4} />
            ))}
          </group>
        );
      })}
      {/* cuerpo y cabeza */}
      <group scale={[1, resp * enc, 1]}>
        <P geo={esf(0.018, 28)} color={piel} position={[-0.002, 0.017, 0]} scale={[1.35, 0.82, 1.08]} />
        <P geo={esf(0.0145, 24)} color={piel} position={[0.017, 0.019, 0]} scale={[1.08, 0.78, 1.2]} />
        <P geo={esf(0.009, 14)} color={mezcla(new THREE.Color('#ffe25a'), OPACO, opaca)} position={[0.02, 0.0095 , 0]} scale={[1, 0.5 * (1 + infla * Math.abs(Math.sin(t * 9))), 1]} linea={0} silueta={0} />
      </group>
      {/* boca */}
      <P geo={capsula(0.0009, 0.02, 6)} color="#3a2a1a" position={[0.026, 0.0145, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
      {/* ojos grandes negros */}
      {[-1, 1].map((s) => (
        <group key={`o${s}`} position={[0.02, 0.027, s * 0.0098]}>
          <P geo={esf(0.0062, 16)} color="#121014" scale={[1, ojo, 1]} silueta={0.8} />
          {ojo > 0.5 && <P geo={esf(0.0017, 8)} color="#ffffff" position={[0.0035, 0.0028, s * 0.0024]} linea={0} silueta={0} sombra={false} />}
          {ojo < 0.5 && <P geo={esf(0.0064, 12)} color={piel} scale={[1.02, 0.5, 1.02]} position={[0, 0.0008, 0]} linea={0} silueta={0.6} />}
        </group>
      ))}
      {/* brillo de caramelo */}
      {brillo * (1 - opaca) > 0.05 &&
        [
          [-0.004, 0.031, 0.006, 0.0045],
          [0.006, 0.03, -0.007, 0.003],
          [0.02, 0.031, 0.0, 0.0022],
        ].map(([x, y, z, rr], i) => (
          <mesh key={`b${i}`} position={[x, y * enc, z]} scale={[1.6, 0.6, 1]}>
            <sphereGeometry args={[rr, 10, 8]} />
            <meshBasicMaterial color="#fffbe8" transparent opacity={0.85 * brillo * (1 - opaca)} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      {/* arrugas de piel seca */}
      {opaca > 0.15 &&
        Array.from({length: 6}, (_, i) => (
          <P key={`a${i}`} geo={capsula(0.0011, 0.016, 6)} color="#7a6a42" position={[-0.012 + i * 0.0055, 0.029 * enc - Math.abs(i - 2.5) * 0.0008, 0]} rotation={[Math.PI / 2, 0, 0.3 * Math.sin(i * 2)]} scale={[1, opaca, 1]} linea={0} silueta={0} />
        ))}
      {/* lengua */}
      {lengua > 0.02 && <P geo={capsula(0.0025, 0.05 * lengua, 8)} color="#e87a8a" position={[0.028 + 0.025 * lengua, 0.013, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]} linea={0} silueta={0.5} />}
      {/* renacuajos en la espalda */}
      {Array.from({length: Math.round(carga)}, (_, i) => (
        <group key={`r${i}`} position={[-0.01 + (i % 2) * 0.008, 0.031, (i - 1) * 0.008]} rotation={[0, 0.6 + i, 0]}>
          <group scale={1.5}>
            <Renacuajo t={t + i} />
          </group>
        </group>
      ))}
    </group>
  );
};

// ---------- utilería ----------
const W = 0.72;
const H = 0.44;
const D = 0.42;
let _hig: THREE.CanvasTexture | null = null;
const texHigrometro = () =>
  (_hig ??= canvasTex(128, 128, (g) => {
    g.fillStyle = '#fbf8f0';
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
    const arco = (a0: number, a1: number, c: string) => {
      g.strokeStyle = c;
      g.lineWidth = 16;
      g.beginPath();
      g.arc(64, 70, 42, a0, a1);
      g.stroke();
    };
    arco(Math.PI, Math.PI * 1.45, '#e8603a');
    arco(Math.PI * 1.45, Math.PI * 1.7, '#f2c42a');
    arco(Math.PI * 1.7, Math.PI * 2, '#3a9ad8');
    g.fillStyle = '#16171c';
    g.font = 'bold 22px sans-serif';
    g.textAlign = 'center';
    g.fillText('%', 64, 104);
  }));
const vidrio = new THREE.MeshBasicMaterial({color: '#d8f0f4', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide});

/** Terrario de vidrio para la rana: musgo, tronquito, platito de agua, higrómetro. */
const Pecera: React.FC<{t: number; humedad?: number; seco?: number; tapa?: number; nebulizador?: number; plantaHuevos?: boolean}> = ({t, humedad = 0.8, seco = 0, tapa = 0, nebulizador = 0, plantaHuevos}) => {
  const musgo = (k: number) => mezcla(new THREE.Color(k % 2 ? '#5aa04a' : '#4a8f3e'), new THREE.Color('#9a9050'), seco);
  return (
    <group>
      <P geo={cajaR(W + 0.03, 0.04, D + 0.03, 0.01)} color="#2a2c30" position={[0, 0.02, 0]} />
      <P geo={cajaR(W - 0.01, 0.06, D - 0.01, 0.01)} color="#6a4a32" position={[0, 0.06, 0]} linea={0} />
      {[
        [-0.2, -0.08, 0.13],
        [0.05, -0.1, 0.12],
        [0.22, 0.02, 0.1],
        [-0.08, 0.08, 0.1],
        [0.1, 0.1, 0.09],
        [-0.26, 0.12, 0.08],
      ].map(([x, z, rr], i) => (
        <P key={i} geo={esf(rr, 18)} color={musgo(i)} position={[x, 0.07, z]} scale={[1.2, 0.35, 1]} linea={0} />
      ))}
      {/* tronquito */}
      <P geo={capsula(0.035, 0.3, 12)} color="#7a5236" position={[-0.05, 0.11, -0.13]} rotation={[0.1, 0.2, Math.PI / 2]} />
      {/* plantita (bromelia chica) */}
      <group position={[0.25, 0.08, -0.12]}>
        {Array.from({length: 7}, (_, k) => (
          <P key={k} geo={capsula(0.012, 0.16, 6)} color={mezcla(new THREE.Color(k % 2 ? '#3f9a4a' : '#c8503a'), new THREE.Color('#8a8050'), seco)} position={[Math.cos(k * 0.9) * 0.04, 0.08, Math.sin(k * 0.9) * 0.04]} rotation={[Math.sin(k * 0.9) * 0.6, 0, -Math.cos(k * 0.9) * 0.6]} scale={[1, 1 - seco * 0.25, 0.4]} />
        ))}
        {plantaHuevos && [0, 1, 2, 3].map((k) => <P key={`h${k}`} geo={esf(0.008, 10)} color="#e8eef0" position={[-0.05 + k * 0.01, 0.03, 0.05]} linea={0} silueta={0.5} />)}
      </group>
      {/* platito de agua */}
      <group position={[-0.22, 0.1, 0.08]}>
        <P geo={cil(0.06, 0.05, 0.025, 20)} color="#cfd4d8" />
        <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 - seco * 0.7}>
          <circleGeometry args={[0.05, 20]} />
          <meshBasicMaterial color="#7ac4e8" transparent opacity={0.85} />
        </mesh>
      </group>
      {/* vidrios */}
      {[-1, 1].map((s) => (
        <mesh key={`v${s}`} position={[0, H / 2 + 0.04, (s * D) / 2]} material={vidrio}>
          <planeGeometry args={[W, H]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`w${s}`} position={[(s * W) / 2, H / 2 + 0.04, 0]} rotation={[0, Math.PI / 2, 0]} material={vidrio}>
          <planeGeometry args={[D, H]} />
        </mesh>
      ))}
      {/* aristas del vidrio */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <P key={`e${sx}${sz}`} geo={cajaR(0.02, H, 0.02, 0.005)} color="#2a2c30" position={[(sx * W) / 2, H / 2 + 0.04, (sz * D) / 2]} linea={0} silueta={0.8} />),
      )}
      {/* tapa de malla (se abre hacia atrás) */}
      <group position={[0, H + 0.04, -D / 2]} rotation={[-tapa * 1.3, 0, 0]}>
        <P geo={cajaR(W + 0.03, 0.02, 0.03, 0.006)} color="#2a2c30" position={[0, 0, D]} linea={0} silueta={0.8} />
        <P geo={cajaR(W + 0.03, 0.02, 0.03, 0.006)} color="#2a2c30" position={[0, 0, 0]} linea={0} silueta={0.8} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.03, 0.02, D, 0.006)} color="#2a2c30" position={[(s * W) / 2, 0, D / 2]} linea={0} silueta={0.8} />
        ))}
        <mesh position={[0, 0, D / 2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W, D]} />
          <meshBasicMaterial color="#3a3c40" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {nebulizador > 0.01 && (
          <group position={[-W / 2 + 0.08, 0.03, 0.08]} scale={nebulizador}>
            <P geo={cajaR(0.1, 0.05, 0.08, 0.015)} color="#f2f2f0" />
            <P geo={cil(0.012, 0.012, 0.06, 10)} color="#7a8a90" position={[0.03, -0.04, 0]} />
            <P geo={esf(0.01, 8)} color="#3ad06a" position={[-0.03, 0.03, 0.04]} linea={0} silueta={0} />
          </group>
        )}
      </group>
      {/* higrómetro pegado al vidrio */}
      <group position={[W / 2 - 0.1, 0.33, D / 2 + 0.006]}>
        <P geo={cil(0.055, 0.055, 0.012, 24)} color="#ffffff" rotation={[Math.PI / 2, 0, 0]} mapa={texHigrometro()} linea={0} />
        <mesh position={[0, 0, 0.0075]}>
          <circleGeometry args={[0.05, 24]} />
          <meshBasicMaterial map={texHigrometro()} toneMapped={false} />
        </mesh>
        <group position={[0, -0.005, 0.01]} rotation={[0, 0, lerp(1.4, -1.4, humedad) + Math.sin(t * 3) * 0.02]}>
          <P geo={capsula(0.0025, 0.035, 6)} color="#16171c" position={[0, 0.018, 0]} linea={0} silueta={0} />
        </group>
      </group>
    </group>
  );
};

/** Terrario de viaje chico (plástico con tapa verde agujereada y manija). */
const TerrarioViaje: React.FC = () => (
  <group>
    <P geo={cajaR(0.34, 0.03, 0.22, 0.01)} color="#2a9a4a" position={[0, 0.015, 0]} />
    <P geo={cajaR(0.32, 0.03, 0.2, 0.01)} color="#4a8f3e" position={[0, 0.04, 0]} linea={0} />
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.1, s * 0.11]} material={vidrio}>
        <planeGeometry args={[0.34, 0.18]} />
      </mesh>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={`l${s}`} position={[s * 0.17, 0.1, 0]} rotation={[0, Math.PI / 2, 0]} material={vidrio}>
        <planeGeometry args={[0.22, 0.18]} />
      </mesh>
    ))}
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.014, 0.18, 0.014, 0.004)} color="#2a9a4a" position={[sx * 0.17, 0.1, sz * 0.11]} linea={0} silueta={0.7} />))}
    <P geo={cajaR(0.36, 0.025, 0.24, 0.01)} color="#2a9a4a" position={[0, 0.2, 0]} />
    {Array.from({length: 8}, (_, i) => (
      <mesh key={`a${i}`} position={[-0.12 + (i % 4) * 0.08, 0.214, i < 4 ? -0.05 : 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.009, 10]} />
        <meshBasicMaterial color="#16301a" />
      </mesh>
    ))}
    <P geo={toro(0.05, 0.011)} color="#2a9a4a" position={[0, 0.23, 0]} scale={[1.4, 1, 1]} />
  </group>
);

/** Brazo (de quien mira) que entra desde `desde` hasta `hasta`; guante opcional. */
const Brazo: React.FC<{desde: THREE.Vector3; hasta: THREE.Vector3; piel?: string; guante?: string; manga?: string; grosor?: number}> = ({desde, hasta, piel = '#f0b694', guante, manga = '#e8604a', grosor = 0.05}) => {
  const dir = hasta.clone().sub(desde);
  const L = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const mid = desde.clone().add(hasta).multiplyScalar(0.5);
  const mano = guante ?? piel;
  return (
    <group>
      <group position={[mid.x, mid.y, mid.z]} rotation={[e.x, e.y, e.z]}>
        <P geo={cil(grosor * 0.8, grosor, L, 14)} color={guante ? mano : piel} umbral={40} />
        <P geo={cil(grosor * 1.25, grosor * 1.3, L * 0.35, 14)} color={manga} position={[0, -L * 0.35, 0]} umbral={40} />
      </group>
      <group position={[hasta.x, hasta.y, hasta.z]} rotation={[e.x, e.y, e.z]}>
        <P geo={esf(grosor * 1.15, 14)} color={mano} scale={[1.1, 0.9, 0.8]} linea={0} />
        <P geo={capsula(grosor * 0.32, grosor * 1.1, 8)} color={mano} position={[0, grosor * 1.2, 0]} linea={0} />
        <P geo={capsula(grosor * 0.3, grosor * 0.7, 8)} color={mano} position={[grosor * 0.9, grosor * 0.6, 0]} rotation={[0, 0, -0.7]} linea={0} />
      </group>
    </group>
  );
};

/** Dardo de cerbatana: palito, punta y motita de algodón. Apunta a +X. */
const Dardo: React.FC<{brilla?: number}> = ({brilla = 0}) => (
  <group>
    <P geo={cil(0.004, 0.004, 0.26, 8)} color="#c8a86a" rotation={[0, 0, Math.PI / 2]} />
    <P geo={G('puntaDardo', () => new THREE.ConeGeometry(0.005, 0.04, 8))} color={brilla > 0.3 ? '#d8f040' : '#a88a5a'} position={[0.15, 0, 0]} rotation={[0, 0, -Math.PI / 2]} />
    <P geo={esf(0.022, 12)} color="#f4f0e6" position={[-0.14, 0, 0]} scale={[1.2, 1, 1]} />
    {brilla > 0.02 && <Halo pos={[0.15, 0, 0]} o={0.8 * brilla} escala={0.12} color="#d8ff40" />}
  </group>
);

/** Hormiga (mira a +X) y ácaro rojo. */
const Hormiga: React.FC<{t: number}> = ({t}) => (
  <group>
    {[0.008, 0, -0.009].map((x, i) => (
      <P key={i} geo={esf(i === 2 ? 0.0055 : 0.004, 8)} color="#1a1410" position={[x, 0.005, 0]} scale={[1.2, 0.9, 1]} linea={0} silueta={0.4} />
    ))}
    {[-1, 1].map((s) => (
      <P key={s} geo={capsula(0.0008, 0.01, 4)} color="#1a1410" position={[0, 0.003, s * 0.005]} rotation={[s * 1.2 + Math.sin(t * 30) * 0.3, 0, 0]} linea={0} silueta={0} />
    ))}
  </group>
);
const Acaro: React.FC = () => <P geo={esf(0.0035, 8)} color="#d8302a" position={[0, 0.004, 0]} linea={0} silueta={0.4} />;

/** Pajarito de la selva (mira a +X); `aleteo` 0..1. */
const Pajaro: React.FC<{t: number; aleteo: number; susto?: number}> = ({t, aleteo, susto = 0}) => {
  const a = Math.sin(t * 28) * 0.9 * aleteo;
  return (
    <group>
      <P geo={esf(0.06, 18)} color="#3a7ad8" scale={[1.4, 1, 1]} />
      <P geo={esf(0.04, 16)} color="#f4f0e6" position={[0.02, -0.02, 0]} scale={[1.3, 0.8, 1.05]} linea={0} />
      <P geo={esf(0.042, 16)} color="#3a7ad8" position={[0.07, 0.04, 0]} />
      <P geo={G('pico', () => new THREE.ConeGeometry(0.013, 0.05, 10))} color="#f2a52a" position={[0.12, 0.035, 0]} rotation={[0, 0, -Math.PI / 2]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={esf(0.011, 10)} color="#ffffff" position={[0.095, 0.05, s * 0.026]} scale={[1, 1 + susto * 0.6, 1]} silueta={0.6} />
          <P geo={esf(0.006, 8)} color="#16171c" position={[0.103, 0.05, s * 0.03]} linea={0} silueta={0} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={`w${s}`} position={[0, 0.03, s * 0.05]} rotation={[s * (0.3 + a), 0, 0]}>
          <P geo={esf(0.05, 12)} color="#2a5ab0" position={[-0.01, 0, s * 0.04]} scale={[1.2, 0.2, 1]} />
        </group>
      ))}
      <P geo={esf(0.04, 10)} color="#2a5ab0" position={[-0.1, 0.0, 0]} scale={[1.2, 0.2, 0.7]} />
    </group>
  );
};

/** Bromelia grande con el charquito de agua en el centro. */
const Bromelia: React.FC<{t: number; ondas?: number[]}> = ({t, ondas = []}) => (
  <group>
    {Array.from({length: 11}, (_, k) => {
      const a = (k / 11) * Math.PI * 2;
      return (
        <group key={k} rotation={[0, a, 0]}>
          <P geo={capsula(0.05, 0.42, 8)} color={k % 3 === 0 ? '#c8503a' : k % 2 ? '#3f9a4a' : '#56b05a'} position={[0.13, 0.2, 0]} rotation={[0, 0, -0.55]} scale={[1, 1, 0.3]} />
        </group>
      );
    })}
    <P geo={cil(0.1, 0.06, 0.3, 16)} color="#3f8a44" position={[0, 0.15, 0]} />
    <mesh position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.095, 24]} />
      <meshBasicMaterial color="#5aaad0" />
    </mesh>
    {ondas.map((t0, i) => {
      const u = (t - t0) / 0.8;
      if (u < 0 || u > 1) return null;
      return (
        <mesh key={i} position={[0, 0.307, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.01 + u * 0.08, 0.014 + u * 0.08, 24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={1 - u} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);
const TRONCO: [number, number, number] = [SEL + 0.9, 0, 0.7];
const TroncoMusgo: React.FC = () => (
  <group>
    <P geo={capsula(0.16, 1.3, 20)} color="#6e4a30" position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]} />
    {Array.from({length: 9}, (_, i) => (
      <P key={i} geo={esf(0.08, 14)} color={i % 2 ? '#5aa04a' : '#4a8f3e'} position={[-0.6 + i * 0.15, 0.29, (rnd(i) - 0.5) * 0.1]} scale={[1.2, 0.35, 1]} linea={0} />
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.81, 0.16, 0]} rotation={[0, s * Math.PI / 2, 0]}>
        <circleGeometry args={[0.15, 20]} />
        <meshToonMaterial color="#c89a6a" />
      </mesh>
    ))}
  </group>
);
const EN_TRONCO = (dx: number): [number, number, number] => [TRONCO[0] + dx, 0.315, TRONCO[2]];
const BROM: [number, number, number] = [SEL + 1.48, 0, 1.2];

/** Calendario de pared con hojas que pasan. */
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN'];
const _cal: Record<string, THREE.CanvasTexture> = {};
const texMes = (m: string) =>
  (_cal[m] ??= canvasTex(128, 160, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = '#d8402e';
    g.fillRect(0, 0, 128, 40);
    g.fillStyle = '#ffffff';
    g.font = 'bold 30px sans-serif';
    g.textAlign = 'center';
    g.fillText(m, 64, 31);
    g.fillStyle = '#9a9890';
    for (let i = 0; i < 20; i++) g.fillRect(10 + (i % 5) * 23, 52 + Math.floor(i / 5) * 26, 16, 14);
  }));
const Calendario: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const u = cl((t - t0) / 1.4) * (MESES.length - 1);
  const k = Math.min(MESES.length - 1, Math.floor(u));
  const f = u - k;
  return (
    <group>
      <mesh>
        <planeGeometry args={[0.32, 0.4]} />
        <meshToonMaterial map={texMes(MESES[Math.min(MESES.length - 1, k + 1)])} />
      </mesh>
      {k < MESES.length - 1 && f > 0 && (
        <group position={[0, 0.2, 0.004]} rotation={[-f * 2.6, 0, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <planeGeometry args={[0.32, 0.4]} />
            <meshToonMaterial map={texMes(MESES[k])} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
      {(k === 0 && f === 0) && (
        <mesh position={[0, 0, 0.003]}>
          <planeGeometry args={[0.32, 0.4]} />
          <meshToonMaterial map={texMes(MESES[0])} />
        </mesh>
      )}
      <P geo={cil(0.008, 0.008, 0.3, 8)} color="#5a5e68" position={[0, 0.205, 0.01]} rotation={[0, 0, Math.PI / 2]} linea={0} />
    </group>
  );
};

/** Caja de grillos de tienda. */
let _cg: THREE.CanvasTexture | null = null;
const texCajaGrillos = () =>
  (_cg ??= canvasTex(256, 128, (g) => {
    g.fillStyle = '#f2b640';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#16171c';
    g.font = 'bold 44px sans-serif';
    g.textAlign = 'center';
    g.fillText('GRILLOS', 128, 60);
    g.font = 'bold 24px sans-serif';
    g.fillText('de tienda', 128, 100);
  }));
const CajaGrillos: React.FC = () => (
  <group>
    <P geo={cajaR(0.22, 0.14, 0.12, 0.015)} color="#f2b640" />
    <mesh position={[0, 0, 0.061]}>
      <planeGeometry args={[0.2, 0.1]} />
      <meshBasicMaterial map={texCajaGrillos()} toneMapped={false} />
    </mesh>
  </group>
);

/** Mesa del terrario. */
const MESA: [number, number, number] = [0.55, 0, -1.3];
const MesaT: React.FC = () => (
  <group>
    <P geo={cajaR(1.2, 0.05, 0.66, 0.015)} color="#b87a45" position={[0, 0.7, 0]} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.05, 0.68, 0.05, 0.01)} color="#9a6236" position={[sx * 0.54, 0.34, sz * 0.27]} />))}
  </group>
);
const PEC: [number, number, number] = [MESA[0], 0.725, MESA[2]];
const RP: [number, number, number] = [PEC[0] + 0.02, PEC[1] + 0.085, PEC[2] + 0.02];
const ESC = 3.2;

// ---------- cámaras ----------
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
const haciaCam = (az: number) => -Math.PI / 2 + az;

type Tramo = 'tio' | 'pecera' | 'notoca' | 'veneno' | 'guante' | 'hormigas' | 'tienda' | 'opaca' | 'humedad' | 'papa' | 'bromelia' | 'casa' | 'avisa';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'pecera';
  if (t < ev.es1 - 0.1) return 'notoca';
  if (t < ev.pero2 - 0.15) return 'veneno';
  if (t < ev.es2 - 0.1) return 'guante';
  if (t < ev.con - 0.1) return 'hormigas';
  if (t < ev.pero3 - 0.15) return 'tienda';
  if (t < ev.es3) return 'opaca';
  if (t < ev.pero4 - 0.15) return 'humedad';
  if (t < ev.es4 - 0.1) return 'papa';
  if (t < ev.asi - 0.15) return 'bromelia';
  if (t < ev.color2 - 0.35) return 'casa';
  return 'avisa';
};
const enSelva = (tr: Tramo) => tr === 'veneno' || tr === 'hormigas' || tr === 'bromelia' || tr === 'avisa';

/** Estado del terrario según el momento (lo que cambia queda cambiado). */
const estadoPecera = (t: number) => {
  const seco = ventana(t, ev.pero3 - 0.1, ev.humedad, 0.6) * 1 + (t > ev.aire - 0.1 && t < ev.esa ? ventana(t, ev.aire - 0.1, ev.esa, 0.3) * 0.6 : 0);
  const neb = r(t, ev.humedad - 0.5, 0.4);
  const vapor = r(t, ev.humedad - 0.2, 0.8) * (1 - ventana(t, ev.aire - 0.2, ev.esa - 0.1, 0.3));
  const humedad = t < ev.pero3 ? 0.85 : lerp(0.15, 0.95, vapor);
  return {seco: cl(seco), neb, vapor, humedad, grillos: t > ev.con};
};
const opacaRana = (t: number) => {
  const st = estadoPecera(t);
  return t < ev.pero3 ? 0 : cl(st.seco);
};

const Escena: React.FC<{t: number; ilustrado?: boolean}> = ({t, ilustrado}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[0.2, 0.8, -1]} dir={[0.4, 1, 0.7]} sol={1.25} cielo={2.3} tono="#fff4e2" />;

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const caja: V3 = [-0.55, 1.0, 0.62];
    const dedo = ventana(t, ev.dedo - 0.5, ev.felicidades - 0.1, 0.25);
    const caram = ventana(t, ev.caramelo - 0.15, ev.tamano - 0.1, 0.15);
    cosas = (
      <>
        <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
          <TioColombia t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 1.0 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
            <TerrarioViaje />
            <group position={[0.02, 0.055, 0]} rotation={[0, haciaCam(0.9), 0]} scale={1.8}>
              <Rana t={t} brillo={1} infla={0.4} parpadea={Math.sin(t * 1.7) > 0.97 ? 1 : 0} />
            </group>
          </group>
        </group>
        {/* caramelo para comparar el brillo */}
        {caram > 0.01 && (
          <group position={[caja[0] + 0.27, caja[1] + 0.12, caja[2] + 0.05]} scale={caram} rotation={[0, 0, Math.sin(t * 4) * 0.2]}>
            <P geo={esf(0.04, 18)} color="#f6c414" scale={[1.3, 1, 1]} />
            {[-1, 1].map((s) => (
              <P key={s} geo={G('envoltura', () => new THREE.ConeGeometry(0.03, 0.05, 10))} color="#f6c414" position={[s * 0.07, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]} />
            ))}
            <mesh position={[-0.015, 0.022, 0.025]}>
              <sphereGeometry args={[0.01, 8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        )}
        {/* pulgar para comparar el tamaño */}
        {dedo > 0.01 && (
          <group position={[caja[0] + 0.215 - (1 - dedo) * 0.3, caja[1] + 0.03, caja[2] + 0.06]}>
            <P geo={esf(0.05, 16)} color="#f0b694" scale={[1, 0.9, 0.9]} />
            <P geo={capsula(0.02, 0.05, 10)} color="#f0b694" position={[-0.005, 0.06, 0]} />
            <P geo={esf(0.012, 10)} color="#f8d8c8" position={[-0.012, 0.085, 0.012]} scale={[0.8, 1, 0.4]} linea={0} />
            <P geo={capsula(0.03, 0.12, 10)} color="#f0b694" position={[0.08, -0.05, 0]} rotation={[0, 0, 1.1]} />
          </group>
        )}
      </>
    );
    cam = poseCamara(
      t,
      [
        [0, [-0.7, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.ranita - 0.4, mas(caja, [0.05, 0.1, 0]), 1.3, 0.25, 0.15, 32),
        orbP(ev.brillante - 0.2, mas(caja, [0.02, 0.1, 0]), 0.75, 0.3, 0.2, 30),
        orbP(ev.caramelo - 0.3, mas(caja, [0.1, 0.1, 0]), 1.3, 0.15, 0.15, 30),
        orbP(ev.dedo - 0.5, mas(caja, [0.07, 0.06, 0]), 1.35, 0.15, 0.12, 30),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      ],
      0.6,
    );
  } else if (!enSelva(tr)) {
    const st = estadoPecera(t);
    let rana: React.ReactNode = null;
    let extra: React.ReactNode = null;
    let tapa = 0;
    let huevos = false;
    const op = opacaRana(t);
    const parp = Math.sin(t * 1.3) > 0.97 ? 1 : 0;
    const ranaEn = (p: V3, az: number, props: Partial<React.ComponentProps<typeof Rana>> = {}) => (
      <group position={p} rotation={[0, haciaCam(az + 0.65), 0]} scale={ESC}>
        <Rana t={t} opaca={op} parpadea={parp} {...props} />
      </group>
    );
    if (tr === 'pecera') {
      // la pone en la pecera y le echa grillos
      const baja = r(t, ev.pones - 0.4, 0.8);
      tapa = ventana(t, ev.pones - 0.5, ev.listo + 0.1, 0.3);
      const grillos = r(t, ev.grillos1 - 0.3, 0.6);
      rana = ranaEn([RP[0], lerp(RP[1] + 0.35, RP[1], baja), RP[2]], 0.3, {salto: baja < 1 ? 0 : 0});
      extra = (
        <>
          {[0, 1, 2].map((i) => {
            const u = cl((t - ev.grillos1 + 0.2 - i * 0.15) / 0.5);
            if (u <= 0) return null;
            const salta = Math.abs(Math.sin(t * 6 + i)) * 0.03 * (u >= 1 ? 1 : 0);
            return (
              <group key={i} position={[PEC[0] - 0.15 + i * 0.12, lerp(PEC[1] + 0.6, PEC[1] + 0.09, u) + salta, PEC[2] + 0.08 - i * 0.05]} rotation={[0, i * 2, 0]} scale={0.35}>
                <Grillo t={t + i} />
              </group>
            );
          })}
          {grillos > 0 && null}
        </>
      );
      cam = poseCamara(t, [orbP(ev.pones - 0.3, mas(PEC, [0, 0.3, 0]), 2.4, 0.25, 0.3, 38), orbP(ev.grillos1 - 0.4, mas(PEC, [0, 0.25, 0]), 2.1, 0.3, 0.32, 36)], 0.7);
    } else if (tr === 'notoca') {
      // una mano se acerca... y se arrepiente
      const ida = r(t, ev.pero1 - 0.1, 0.6) * (1 - r(t, ev.tocarla - 0.1, 0.35));
      tapa = ventana(t, ev.pero1 - 0.3, ev.es1, 0.25);
      const tiembla = Math.sin(t * 40) * 0.006 * ida;
      rana = ranaEn(RP, 0.3, {infla: 0.5});
      extra = <Brazo desde={new THREE.Vector3(RP[0] + 0.5, RP[1] + 0.9, RP[2] + 0.6)} hasta={new THREE.Vector3(lerp(RP[0] + 0.35, RP[0] + 0.1, ida) + tiembla, lerp(RP[1] + 0.55, RP[1] + 0.22, ida), RP[2] + lerp(0.3, 0.08, ida))} />;
      cam = orb(mas(PEC, [0.05, 0.3, 0]), 2.3, 0.35, 0.3, 38);
    } else if (tr === 'guante') {
      const toca = r(t, ev.tocas - 0.45, 0.5);
      const llega = r(t, ev.guante - 0.35, 0.6) * (1 - r(t, ev.nada + 0.35, 0.4));
      tapa = r(t, ev.tocas - 0.6, 0.3) * (1 - r(t, ev.es2 - 0.4, 0.3));
      rana = ranaEn(RP, 0.3, {parpadea: t > ev.nada - 0.2 && t < ev.nada + 0.1 ? 1 : 0});
      extra = (
        <>
          <group position={[MESA[0] - 0.72, 1.45, -1.97]}>
            <Calendario t={t} t0={ev.pero2 - 0.05} />
          </group>
          {toca > 0.01 && <Brazo desde={new THREE.Vector3(RP[0] + 0.45, RP[1] + 0.95, RP[2] + 0.55)} hasta={new THREE.Vector3(lerp(RP[0] + 0.3, RP[0] + 0.05, llega), lerp(RP[1] + 0.5, RP[1] + 0.13, llega), RP[2] + lerp(0.25, 0.03, llega))} guante="#4aa8e8" />}
        </>
      );
      cam = poseCamara(t, [orbP(ev.pero2 - 0.15, [MESA[0] - 0.22, 1.12, MESA[2]], 3.2, 0.2, 0.18, 40), orbP(ev.tocas - 0.5, mas(PEC, [0.05, 0.25, 0]), 2.0, 0.35, 0.3, 36)], 0.6);
    } else if (tr === 'tienda') {
      // grillos de tienda: el brillo se apaga de a poco
      const vierte = ventana(t, ev.con - 0.2, ev.tienda + 0.9, 0.3);
      rana = ranaEn(RP, 0.3, {lengua: ventana(t, ev.tienda + 0.6, ev.tienda + 1.0, 0.1), brillo: 1});
      extra = (
        <>
          <group position={[PEC[0] - 0.1, PEC[1] + 0.68, PEC[2] + 0.05]} rotation={[0, 0, -vierte * 1.6]}>
            <CajaGrillos />
          </group>
          {[0, 1, 2, 3].map((i) => {
            const u = cl((t - ev.grillos1 * 0 - ev.tienda - 0.1 - i * 0.12) / 0.45);
            if (u <= 0 || u >= 1.0 && i === 0 && t > ev.tienda + 0.9) return null;
            return (
              <group key={i} position={[PEC[0] - 0.12 + i * 0.07, lerp(PEC[1] + 0.6, PEC[1] + 0.09, u), PEC[2] + 0.06 - (i % 2) * 0.08]} rotation={[0, i * 2, 0]} scale={0.3}>
                <Grillo t={t + i} />
              </group>
            );
          })}
        </>
      );
      tapa = ventana(t, ev.con - 0.3, ev.tienda + 1.1, 0.25);
      cam = poseCamara(t, [orbP(ev.con - 0.1, mas(PEC, [0, 0.35, 0]), 2.4, 0.3, 0.3, 38), orbP(ev.deja - 0.4, mas(RP, [0, -0.04, 0]), 1.25, 0.3, 0.22, 34)], 0.7);
    } else if (tr === 'opaca') {
      rana = ranaEn(RP, 0.3);
      cam = poseCamara(t, [orbP(ev.pero3 - 0.15, mas(PEC, [0.05, 0.25, 0]), 1.8, 0.3, 0.28, 36), orbP(ev.opaca - 0.5, mas(RP, [0, -0.04, 0]), 1.25, 0.35, 0.25, 32)], 0.8);
    } else if (tr === 'humedad') {
      rana = ranaEn(RP, 0.3, {infla: 0.6});
      extra = (
        <>
          {/* gotitas que entran por la piel */}
          {t < ev.humedad &&
            Array.from({length: 8}, (_, i) => {
              const ph = ((t - ev.es3) * 0.9 + i / 8) % 1;
              const a = (i / 8) * Math.PI * 2;
              const d = lerp(0.18, 0.03, ph);
              return (
                <mesh key={i} position={[RP[0] + Math.cos(a) * d, RP[1] + 0.06 + Math.sin(a * 2) * 0.03 + (1 - ph) * 0.05, RP[2] + Math.sin(a) * d]} scale={[1, 1.4, 1]}>
                  <sphereGeometry args={[0.009, 10, 8]} />
                  <meshBasicMaterial color="#6ac0f0" transparent opacity={Math.sin(ph * Math.PI) * 0.95} depthWrite={false} />
                </mesh>
              );
            })}
        </>
      );
      cam = poseCamara(
        t,
        [
          orbP(ev.es3, mas(RP, [0, -0.04, 0]), 1.25, 0.3, 0.22, 32),
          orbP(ev.humedad - 0.5, mas(PEC, [0, 0.28, 0]), 2.1, 0.3, 0.25, 36),
          orbP(ev.aire - 0.4, mas(RP, [0, -0.04, 0]), 1.35, 0.25, 0.22, 32),
          orbP(ev.esa - 0.3, mas(PEC, [0, 0.12, 0]), 2.2, 0.35, 0.25, 36),
        ],
        0.7,
      );
    } else if (tr === 'papa') {
      huevos = true;
      rana = (
        <>
          {ranaEn(mas(RP, [-0.05, 0, 0]), 0.5, {carga: 3})}
          <group position={[PEC[0] + 0.2, PEC[1] + 0.085, PEC[2] - 0.02]} rotation={[0, haciaCam(-0.4), 0]} scale={ESC * 0.9}>
            <Rana t={t + 3} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(ev.pero4 - 0.15, mas(PEC, [0.05, 0.25, 0]), 1.9, 0.3, 0.3, 36), orbP(ev.renacuajos1 - 0.5, mas(RP, [-0.05, -0.03, 0]), 1.1, 0.35, 0.45, 32)], 0.7);
    } else {
      // casa: el tío mira la pecera; la rana brillante, sana
      rana = ranaEn(RP, 0.3, {infla: 0.4});
      extra = (
        <group position={[MESA[0] - 0.95, 0, MESA[2] + 0.7]} rotation={[0, 0.7, 0]}>
          <TioColombia t={t} anda={0} brazos={0} saluda={0} apunta={ventana(t, ev.miedo - 0.4, ev.color2, 0.3)} mochila={false} />
        </group>
      );
      cam = poseCamara(t, [orbP(ev.asi - 0.15, [MESA[0] - 0.5, 1.2, MESA[2] + 0.3], 5.0, 0.35, 0.15, 40), orbP(ev.miedo - 0.6, mas(RP, [0, -0.04, 0]), 1.25, 0.3, 0.22, 32)], 0.8);
    }
    const seco = tr === 'opaca' || tr === 'humedad' ? st.seco : 0;
    cosas = (
      <>
        <group position={MESA}>
          <MesaT />
        </group>
        <group position={PEC}>
          <Pecera t={t} humedad={tr === 'opaca' ? lerp(0.85, 0.15, r(t, ev.pero3, 1)) : st.humedad} seco={seco} tapa={tapa} nebulizador={st.neb} plantaHuevos={huevos} />
        </group>
        {t > ev.con && tr !== 'tienda' && (
          <group position={[PEC[0] + 0.48, PEC[1] + 0.07, PEC[2] + 0.1]} rotation={[0, -0.4, 0]}>
            <CajaGrillos />
          </group>
        )}
        {rana}
        {extra}
        {st.vapor > 0.02 && <Aliento t={t} desde={ev.humedad - 0.3} pos={[PEC[0] - 0.25, PEC[1] + 0.4, PEC[2] - 0.05]} dir={[0.8, -0.35, 0.3]} cada={0.45} escala={1.6 * st.vapor} />}
        {st.vapor > 0.02 &&
          Array.from({length: 7}, (_, i) => (
            <sprite key={`n${i}`} position={[PEC[0] - 0.25 + i * 0.08 + Math.sin(t * 0.8 + i) * 0.02, PEC[1] + 0.2 + rnd(i) * 0.18, PEC[2] - 0.12 + rnd(i + 3) * 0.24]} scale={[0.22, 0.16, 1]}>
              <spriteMaterial map={texBola()} color="#ffffff" transparent opacity={0.55 * st.vapor} depthWrite={false} />
            </sprite>
          ))}
      </>
    );
  } else {
    luz = <LucesSuaves area={5} centro={[SEL + 0.9, 0.4, 0.4]} dir={[0.5, 1, 0.6]} sol={1.2} cielo={2.2} tono="#f4ffe6" />;
    const parp = Math.sin(t * 1.3) > 0.97 ? 1 : 0;
    if (tr === 'veneno') {
      const RS = EN_TRONCO(0);
      const frota = ventana(t, ev.frotaban - 0.3, ev.cazar - 0.25, 0.25);
      const vuela = r(t, ev.cazar - 0.2, 0.45);
      const fx = Math.sin((t - ev.frotaban) * 7) * 0.06 * frota;
      const pDardo: V3 = vuela > 0 ? [lerp(RS[0] + fx, SEL + 0.12, vuela), lerp(RS[1] + 0.13, 0.95, vuela), lerp(RS[2], -0.4, vuela)] : [RS[0] + fx, RS[1] + 0.14 - frota * 0.02, RS[2]];
      const mano = frota > 0.01 || (t > ev.indigenas - 0.4 && vuela <= 0);
      const brilla = r(t, ev.punta - 0.2, 0.5);
      cosas = (
        <>
          <group position={TRONCO}>
            <TroncoMusgo />
          </group>
          <group position={RS} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
            <Rana t={t} parpadea={parp} infla={0.4} />
          </group>
          <Halo pos={[RS[0], RS[1] + 0.08, RS[2] + 0.05]} o={0.4 * ventana(t, ev.venenosos - 0.4, ev.indigenas, 0.3)} escala={0.45} color="#d8ff40" />
          {t > ev.indigenas - 0.4 && (
            <group position={pDardo} rotation={vuela > 0 ? [0, 0.75, 0.35] : [0, 0, 0]}>
              <group rotation={[0, Math.PI, 0]}>
                <Dardo brilla={brilla} />
              </group>
            </group>
          )}
          {mano && vuela <= 0 && <Brazo desde={new THREE.Vector3(pDardo[0] + 0.55, pDardo[1] + 0.45, pDardo[2] + 0.3)} hasta={new THREE.Vector3(pDardo[0] + 0.14, pDardo[1] + 0.03, pDardo[2] + 0.02)} piel="#a8714a" manga="#a8714a" grosor={0.045} />}
          {t > ev.cazar + 0.25 && (
            <group position={[SEL + 0.14, 0.95, -0.38]} rotation={[0, 0.75, 0.35]}>
              <group rotation={[0, Math.PI, 0]}>
                <Dardo brilla={brilla} />
              </group>
            </group>
          )}
        </>
      );
      cam = poseCamara(
        t,
        [
          orbP(ev.es1, mas(RS, [0, 0.15, 0]), 2.6, 0.35, 0.2, 40),
          orbP(ev.venenosos - 0.4, mas(RS, [0, -0.03, 0]), 1.1, 0.3, 0.2, 32),
          orbP(ev.indigenas - 0.4, mas(RS, [0.05, 0.12, 0]), 1.3, 0.3, 0.25, 34),
          orbP(ev.cazar - 0.3, [SEL + 0.5, 0.75, 0.1], 2.7, 0.45, 0.15, 40),
          orbP(ev.ese1 - 0.2, mas(RS, [0, -0.04, 0]), 1.15, 0.3, 0.2, 32),
        ],
        0.55,
      );
    } else if (tr === 'hormigas') {
      const RS = EN_TRONCO(0.1);
      const brilla = r(t, ev.hormigas, 1.8);
      const lengua = Math.max(0, Math.sin((t - ev.hormigas) * 4.2)) ** 6 * (t > ev.hormigas - 0.2 ? 1 : 0);
      cosas = (
        <>
          <group position={TRONCO}>
            <TroncoMusgo />
          </group>
          <group position={RS} rotation={[0, Math.PI, 0]} scale={ESC}>
            <Rana t={t} parpadea={parp} lengua={lengua} />
          </group>
          <Halo pos={[RS[0], RS[1] + 0.08, RS[2] + 0.05]} o={0.3 * brilla} escala={0.24 + 0.04 * Math.sin(t * 5)} color="#d8ff40" />
          {Array.from({length: 14}, (_, i) => {
            const u = ((t - ev.es2) * 0.11 + i / 14) % 1;
            const x = lerp(RS[0] - 0.75, RS[0] - 0.12, u);
            const y = 0.315 + Math.sin(u * 3) * 0.003;
            return (
              <group key={i} position={[x, y, RS[2] + Math.sin(u * 10 + i) * 0.03]} scale={ESC * 0.55}>
                {i % 4 === 3 ? <Acaro /> : <Hormiga t={t + i} />}
              </group>
            );
          })}
        </>
      );
      cam = poseCamara(t, [orbP(ev.es2, mas(RS, [-0.2, 0.1, 0]), 1.6, 0.25, 0.25, 36), orbP(ev.hormigas - 0.4, mas(RS, [-0.1, -0.02, 0]), 1.45, 0.2, 0.25, 32), orbP(ev.selva2 - 0.4, mas(RS, [-0.15, 0.1, 0]), 2.3, 0.3, 0.2, 40)], 0.7);
    } else if (tr === 'bromelia') {
      const c1 = ev.papa2 - 0.2;
      const c2 = ev.lleva + 0.1;
      const p0: V3 = EN_TRONCO(0.5);
      const p1: V3 = [BROM[0] - 0.06, 0.3, BROM[2] - 0.4];
      const p2: V3 = [BROM[0] - 0.02, 0.462, BROM[2] - 0.19];
      const s1 = cl((t - c1) / 0.5);
      const s2 = cl((t - c2) / 0.5);
      const p: V3 = s2 > 0 ? [lerp(p1[0], p2[0], s2), lerp(p1[1], p2[1], s2), lerp(p1[2], p2[2], s2)] : [lerp(p0[0], p1[0], s1), lerp(p0[1], p1[1], s1), lerp(p0[2], p1[2], s1)];
      const fase = s2 > 0 && s2 < 1 ? s2 : s1 > 0 && s1 < 1 ? s1 : 0;
      const sueltos = [ev.uno1 - 0.05, ev.uno2 - 0.2, ev.uno2 + 0.2];
      const carga = 3 - sueltos.filter((x) => t > x).length;
      cosas = (
        <>
          <group position={TRONCO}>
            <TroncoMusgo />
          </group>
          <group position={BROM} scale={1.5}>
            <Bromelia t={t} ondas={sueltos} />
            {sueltos.map((x, i) =>
              t > x ? (
                <group key={i} position={[Math.cos(i * 2.1) * 0.04, 0.308, Math.sin(i * 2.1) * 0.04]} rotation={[0, t * 0.8 + i * 2, 0]} scale={ESC}>
                  <Renacuajo t={t + i} nada={1} />
                </group>
              ) : null,
            )}
          </group>
          <group position={[p[0], p[1] + Math.sin(fase * Math.PI) * 0.12, p[2]]} rotation={[0, -Math.PI / 2 + 0.25, 0]} scale={ESC}>
            <Rana t={t} carga={carga} salto={fase} parpadea={parp} />
          </group>
        </>
      );
      cam = poseCamara(
        t,
        [
          orbP(ev.es4 - 0.1, [BROM[0] - 0.05, 0.28, BROM[2] - 0.3], 2.4, 1.35, 0.3, 38),
          orbP(ev.lleva - 0.2, [BROM[0] - 0.03, 0.34, BROM[2] - 0.25], 1.7, 1.1, 0.5, 34),
          orbP(ev.uno1 - 0.4, [BROM[0], 0.38, BROM[2] - 0.05], 1.35, 0.3, 0.95, 32),
          orbP(ev.charquito - 0.3, [BROM[0], 0.4, BROM[2] + 0.02], 1.15, 0.3, 1.15, 32),
        ],
        0.6,
      );
    } else {
      // avisa: un pájaro se acerca, ve el color y se va. Atrás, la selva con sus hormigas.
      const RS = EN_TRONCO(0);
      const u = (t - (ev.color2 - 0.35)) / 0.75;
      const ida = cl(u);
      const vuelta = r(t, ev.avisa + 0.5, 0.9);
      const pa: V3 = vuelta > 0 ? [lerp(RS[0] + 0.32, RS[0] + 1.6, vuelta), lerp(RS[1] + 0.22, RS[1] + 1.1, vuelta), RS[2] + 0.05] : [lerp(RS[0] + 1.4, RS[0] + 0.32, ida), lerp(RS[1] + 0.9, RS[1] + 0.22, ida), RS[2] + 0.05];
      cosas = (
        <>
          <group position={TRONCO}>
            <TroncoMusgo />
          </group>
          <group position={RS} rotation={[0, haciaCam(0.45), 0]} scale={ESC}>
            <Rana t={t} parpadea={parp} infla={0.5} />
          </group>
          <group position={pa} rotation={[0, vuelta > 0 ? 0 : Math.PI, 0]} scale={1.1}>
            <Pajaro t={t} aleteo={1} susto={ventana(t, ev.avisa - 0.2, ev.avisa + 0.8, 0.2)} />
          </group>
          {Array.from({length: 16}, (_, i) => {
            const k = ((t - ev.color2) * 0.1 + i / 16) % 1;
            return (
              <group key={i} position={[lerp(RS[0] - 1.6, RS[0] - 0.15, k), 0.315, RS[2] + Math.sin(k * 9 + i) * 0.03]} scale={ESC * 0.55}>
                {i % 4 === 3 ? <Acaro /> : <Hormiga t={t + i} />}
              </group>
            );
          })}
        </>
      );
      cam = poseCamara(t, [orbP(ev.color2 - 0.35, mas(RS, [0.12, -0.05, 0]), 1.6, 0.2, 0.15, 36), orbP(ev.veneno4 - 0.1, mas(RS, [-0.25, 0.12, -0.2]), 3.0, 0.35, 0.2, 42)], 1.0);
    }
  }

  return (
    <ConAcabado ilustrado={ilustrado}>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enSelva(tr) ? <Selva t={t} flor={0} colmena={0} /> : <Sala t={t} noche={0} sinCama sinComida />}
      {cosas}
      {ilustrado && <Efectos3D t={t} tr={tr} />}
    </ConAcabado>
  );
};

/** Gotitas que saltan del agua. */
const Gotitas: React.FC<{t: number; t0: number; pos: V3}> = ({t, t0, pos}) => {
  const u = (t - t0) / 0.5;
  if (u < 0 || u > 1) return null;
  return (
    <>
      {Array.from({length: 7}, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const v = 0.05 + rnd(i) * 0.03;
        return (
          <mesh key={i} position={[pos[0] + Math.cos(a) * v * u, pos[1] + 0.12 * u - 0.2 * u * u + 0.005, pos[2] + Math.sin(a) * v * u]}>
            <sphereGeometry args={[0.007, 8, 6]} />
            <meshBasicMaterial color="#9ad4f4" transparent opacity={1 - u} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
};

// ---------- efectos 3D por frase ----------
const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr === 'tio')
    return (
      <>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.7, -0.55, r(s, 0, 2.3)) + (i % 2 ? 0.12 : -0.12), 0, 0.05]} n={4} radio={0.12} color="#f0e6d8" />
        ))}
        {t > ev.brillante - 0.2 &&
          t < ev.caramelo + 0.6 &&
          [0, 1, 2, 3].map((i) => {
            const ph = (t * 1.3 + i / 4) % 1;
            return <Sprite key={i} tex={texEstrella()} pos={[-0.53 + (rnd(i) - 0.5) * 0.1, 1.08 + rnd(i + 2) * 0.05, 0.66]} escala={[0.035, 0.035]} o={Math.sin(ph * Math.PI)} rot={t * 3 + i} />;
          })}
      </>
    );
  if (tr === 'pecera') return <Polvo t={t} t0={ev.pones + 0.3} pos={[RP[0], PEC[1] + 0.07, RP[2]]} n={6} radio={0.12} color="#c8a878" />;
  if (tr === 'guante') return <Polvo t={t} t0={ev.nada - 0.1} pos={[RP[0], PEC[1] + 0.07, RP[2]]} n={5} radio={0.1} color="#c8a878" />;
  if (tr === 'opaca' || tr === 'humedad') {
    const seca = tr === 'opaca' ? r(t, ev.pero3, 0.5) : ventana(t, ev.aire - 0.1, ev.esa - 0.1, 0.3);
    return (
      <group position={[RP[0], RP[1] + 0.1, RP[2]]} scale={0.38}>
        <Calor t={t} o={seca} pos={[0, 0, 0]} ancho={0.4} />
      </group>
    );
  }
  if (tr === 'veneno') return <Polvo t={t} t0={ev.cazar + 0.22} pos={[SEL + 0.18, 0.95, -0.36]} n={8} radio={0.16} color="#c8a070" />;
  if (tr === 'bromelia')
    return (
      <>
        {[ev.uno1 - 0.05, ev.uno2 - 0.2, ev.uno2 + 0.2].map((x, i) => (
          <Gotitas key={i} t={t} t0={x} pos={[BROM[0], 0.46, BROM[2]]} />
        ))}
      </>
    );
  return null;
};

// ---------- capa 2D ----------
/** Calavera de advertencia (2D); `tacha` la cruza con una X roja. */
const Calavera: React.FC<{t: number; t0: number; t1: number; x: number; y: number; tacha?: number; s?: number}> = ({t, t0, t1, x, y, tacha = 0, s = 1}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const a = cl((t - t0) / 0.25);
  const o = 1 - cl((t - t1) / 0.3);
  const pulso = 1 + Math.sin(t * 9) * 0.04;
  const sc = (a < 1 ? 0.5 + a * 0.5 + Math.sin(a * Math.PI) * 0.25 : 1) * pulso * s;
  return (
    <svg style={{position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, opacity: o, transform: `scale(${sc})`}} viewBox="0 0 220 220">
      <g stroke="#16171c" strokeWidth={8} strokeLinejoin="round">
        <path d="M110 22 C58 22 34 58 38 96 C40 118 52 128 60 134 L62 160 L158 160 L160 134 C168 128 180 118 182 96 C186 58 162 22 110 22Z" fill="#fbf8ee" />
        <ellipse cx={82} cy={98} rx={20} ry={22} fill="#16171c" />
        <ellipse cx={138} cy={98} rx={20} ry={22} fill="#16171c" />
        <path d="M110 118 L100 136 L120 136Z" fill="#16171c" />
        <path d="M80 160 L80 184 M100 160 L100 186 M120 160 L120 186 M140 160 L140 184" />
      </g>
      {tacha > 0 && (
        <g stroke="#e0302a" strokeWidth={18} strokeLinecap="round">
          <line x1={30} y1={30} x2={30 + 160 * cl(tacha * 2)} y2={30 + 160 * cl(tacha * 2)} />
          {tacha > 0.5 && <line x1={190} y1={30} x2={190 - 160 * cl(tacha * 2 - 1)} y2={30 + 160 * cl(tacha * 2 - 1)} />}
        </g>
      )}
    </svg>
  );
};
/** Anillos de advertencia que laten alrededor de un punto. */
const Aviso: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1) return null;
  const o = cl((t - t0) / 0.2) * cl((t1 - t) / 0.3);
  return (
    <svg style={{position: 'absolute', left: x - 300, top: y - 300, width: 600, height: 600, opacity: o}}>
      {[0, 1, 2].map((i) => {
        const u = ((t - t0) * 1.4 + i / 3) % 1;
        return <circle key={i} cx={300} cy={300} r={60 + u * 220} fill="none" stroke="#ffd23a" strokeWidth={14 * (1 - u)} opacity={1 - u} />;
      })}
    </svg>
  );
};
const Interrogacion: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1) return null;
  const a = cl((t - t0) / 0.25);
  const o = cl((t1 - t) / 0.25);
  return (
    <div style={{position: 'absolute', left: x - 60, top: y - 80 - a * 20, width: 120, textAlign: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: 130, color: '#ffffff', WebkitTextStroke: '10px #16171c', paintOrder: 'stroke', opacity: o, transform: `scale(${0.6 + a * 0.4}) rotate(8deg)`}}>
      ?
    </div>
  );
};

const SubChico = crearSubtituloChico(datos);

export const RanaDardoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondoI = enSelva(tr) ? 'linear-gradient(#c9d8cc, #e4e6cc 75%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  const st = estadoPecera(t);
  return (
    <AbsoluteFill style={{background: fondoI}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} ilustrado />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.4 * ventana(t, ev.venenosos - 0.4, ev.indigenas, 0.3)} color="rgba(120,200,40,0.9)" />
      <Tinte o={0.4 * (tr === 'opaca' ? r(t, ev.pero3, 0.6) : tr === 'humedad' ? ventana(t, ev.aire - 0.1, ev.esa - 0.1, 0.3) : 0)} color="rgba(240,150,50,0.9)" />
      <Tinte o={0.35 * (tr === 'humedad' ? st.vapor * (t < ev.aire ? 1 : 0.5) : 0)} color="rgba(80,150,230,0.9)" />
      <Papel />
      <Cota t={t} t0={ev.dedo - 0.3} t1={ev.felicidades - 0.2} x1={200} y1={830} x2={520} y2={830} texto="5 cm" />
      <Calavera t={t} t0={ev.venenosos - 0.1} t1={ev.indigenas - 0.3} x={540} y={400} />
      <Calavera t={t} t0={ev.deja - 0.3} t1={ev.su3 - 0.2} x={540} y={460} tacha={r(t, ev.venenosa2 - 0.2, 0.6)} s={0.9} />
      <LineasVel t={t} t0={ev.tocarla - 0.15} t1={ev.tocarla + 0.5} y={700} alto={360} dir={1} />
      <LineasVel t={t} t0={ev.cazar - 0.2} t1={ev.cazar + 0.3} y={820} alto={420} dir={-1} />
      <Impacto t={t} t0={ev.cazar + 0.22} x={300} y={640} r={110} />
      <Impacto t={t} t0={ev.pones + 0.3} x={540} y={980} r={110} />
      <Interrogacion t={t} t0={ev.nada - 0.2} t1={ev.es2 - 0.15} x={760} y={560} />
      <Aviso t={t} t0={ev.avisa - 0.35} t1={ev.veneno4 - 0.1} x={320} y={790} />
      <LineasVel t={t} t0={ev.avisa + 0.5} t1={ev.avisa + 1.2} y={560} alto={360} dir={-1} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.rana1 - 0.05} t1={ev.pones - 0.4} chico="una" grande="rana dardo" />
      <Rotulo t={t} t0={ev.ese1 - 0.05} t1={ev.pero2 - 0.3} chico="su" grande="veneno" />
      <Rotulo t={t} t0={ev.su3 - 0.05} t1={ev.pero3 - 0.3} chico="su veneno es su" grande="comida" />
      <Rotulo t={t} t0={ev.esa - 0.05} t1={ev.pero4 - 0.3} chico="su" grande="piel" />
      <Rotulo t={t} t0={ev.color2 - 0.1} t1={ev.veneno4 - 0.2} chico="el color" grande="avisa" />
      <Rotulo t={t} t0={ev.veneno4 + 0.1} t1={DURACION_RANA} chico="el veneno viene de la" grande="selva" color="#d8402e" top={330} />
      <Audio src={staticFile('rana_dardo/voz.wav')} />
      <Audio src={staticFile('rana_dardo/musica.wav')} />
      <Audio src={staticFile('rana_dardo/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
