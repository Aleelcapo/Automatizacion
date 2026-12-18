// "Felicidades, tienes un tapir" (guion 37) — formato nuevo ilustrado (referencia: Armadillo.tsx).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/tapir.json';
import {Camara, G, P, Pose, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Sprite, texEstrella, texPasto} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, pinceladas, toro} from './acabado';
import {tele} from './Fenec';
import {SEL, Selva} from './selva';
import {Aliento, Cota, Impacto, LineasVel, Polvo, Tinte, texOnda} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {FUENTE} from '../serie/tema';

export const DURACION_TAPIR = (datos as any).duration as number;
const T = tiemposPalabras(datos);
const B: number[] = (datos as any).beats.map((b: any) => b.start);

const ev = {
  belice: T('belice'),
  animal: T('animal', 1),
  cerdito1: T('cerdito', 1),
  trompa1: T('trompa', 1),
  rayas1: T('rayas', 1),
  sandia: T('sandía'),
  felicidades: T('felicidades'),
  tapir1: T('tapir', 1),
  pones: T('pones'),
  patio: T('patio'),
  cubeta: T('cubeta'),
  listo: T('listo'),
  pero1: T('pero', 1),
  meses: T('meses'),
  rayas2: T('rayas', 2),
  entra: T('entra'),
  puerta: T('puerta'),
  bebe: T('bebé'),
  esconderse: T('esconderse'),
  sombras: T('sombras'),
  grande: T('grande'),
  rayas4: T('rayas', 4),
  pesar: T('pesar'),
  kilos: T('kilos'),
  tamano: T('tamaño'),
  notas: T('notas'),
  sale: T('sale'),
  inflable: T('inflable'),
  piscina1: T('piscina', 1),
  selva2: T('selva', 2),
  nadador: T('nadador'),
  mete: T('mete'),
  refrescarse: T('refrescarse'),
  escaparse: T('escaparse'),
  jaguares: T('jaguares'),
  bucear: T('bucear'),
  trompa2: T('trompa', 2),
  esnorquel: T('esnórquel'),
  trompa3: T('trompa', 3),
  llena: T('llena'),
  caca1: T('caca', 1),
  caca2: T('caca', 2),
  bueno: T('bueno'),
  come: T('come'),
  frutas: T('frutas'),
  camina: T('camina'),
  kilometros: T('kilómetros'),
  suelta: T('suelta'),
  semillas: T('semillas'),
  lejos: T('lejos'),
  jardinero1: T('jardinero', 1),
  importante: T('importante'),
  antiguo: T('antiguo'),
  tapires: T('tapires'),
  iguales: T('iguales'),
  millones: T('millones'),
  anos: T('años'),
  hoy: T('hoy'),
  pocos: T('pocos'),
  peligro: T('peligro'),
  asi: T('así'),
  tapir4: T('tapir', 4),
  cerdito2: T('cerdito', 2),
  trompa4: T('trompa', 4),
  jardinero2: T('jardinero', 2),
  selva5: T('selva', 5),
  necesita: T('necesita'),
};

// ---------- colores ----------
const hex = (c: THREE.Color) => '#' + c.getHexString();
const mezcla = (a: string, b: string, k: number) => hex(new THREE.Color(a).lerp(new THREE.Color(b), Math.round(cl(k) * 20) / 20));

// ---------- tapir centroamericano (mira a +X, largo ~1.75 m de adulto, patas en y=0) ----------
const CUERPO_BEBE = '#8a5634';
const CUERPO = '#4c4448';
const CLARO_BEBE = '#e8d6bc';
const CLARO = '#cfc2b2';
const RAYA = '#f6eee0';
const RAYAS: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  [-0.38, -0.08, 0.22, 0.5].forEach((el, fila) => {
    for (let k = 0; k < 6; k++) {
      const a = -1.15 + (k + (fila % 2) * 0.5) * 0.42 + (rnd(fila * 7 + k) - 0.5) * 0.12;
      if (a > 1.25) continue;
      out.push([a, el + (rnd(fila * 3 + k) - 0.5) * 0.06, fila, k]);
    }
  });
  return out;
})();
export const Tapir: React.FC<{
  t: number;
  crece?: number;
  rayas?: number;
  camina?: number;
  nada?: number;
  come?: number;
  mira?: number;
  olfatea?: number;
  esnorquel?: number;
  sienta?: number;
  sacude?: number;
}> = ({t, crece = 1, rayas, camina = 0, nada = 0, come = 0, mira = 0, olfatea = 0, esnorquel = 0, sienta = 0, sacude = 0}) => {
  const s = lerp(0.36, 1, crece);
  const ray = cl(rayas ?? 1 - crece);
  const cuerpo = mezcla(CUERPO_BEBE, CUERPO, crece);
  const claro = mezcla(CLARO_BEBE, CLARO, crece);
  const colRaya = mezcla(cuerpo, RAYA, ray);
  const paso = (f: number) => Math.sin(t * 9 + f) * 0.45 * camina + Math.sin(t * 13 + f) * 0.7 * nada;
  const bambo = Math.abs(Math.sin(t * 9)) * 0.012 * camina;
  const giroCab = mira + Math.sin(t * 16) * 0.35 * sacude;
  return (
    <group scale={s}>
      <group position={[0, bambo, 0]} rotation={[0, 0, sienta * 0.32]}>
        {/* patas */}
        {[
          [0.5, 0],
          [-0.5, 1.7],
        ].map(([x, f]) =>
          [-1, 1].map((z) => (
            <group key={`${x}${z}`} position={[x, 0.44, z * 0.2]} rotation={[0, 0, paso(f + (z > 0 ? Math.PI : 0))]}>
              <P geo={capsula(0.085, 0.24, 12)} color={cuerpo} position={[0, -0.2, 0]} />
              <P geo={esf(0.08, 12)} color="#2a2428" position={[0.02, -0.41, 0]} scale={[1.2, 0.45, 1.05]} linea={0} silueta={0.8} />
            </group>
          )),
        )}
        {/* cuerpo */}
        <group position={[0, 0.68, 0]}>
          <P geo={esf(0.45, 36)} color={cuerpo} scale={[1.9, 1.02, 0.86]} />
          <P geo={esf(0.3, 24)} color={claro} position={[0.25, -0.17, 0]} scale={[2.0, 0.6, 1.1]} linea={0} silueta={0} />
          {/* rayas y manchas de bebé */}
          {ray > 0.03 && (
            <group scale={[1.9, 1.02, 0.86]}>
              {[-1, 1].map((sd) =>
                RAYAS.map(([a, el, fila, k]) => {
                  const rr = 0.452;
                  const p: [number, number, number] = [Math.sin(a) * Math.cos(el) * rr, Math.sin(el) * rr, sd * Math.cos(a) * Math.cos(el) * rr];
                  const esPunto = fila === 3 && k % 2 === 0;
                  return (
                    <P
                      key={`${sd}${fila}${k}`}
                      geo={esf(0.042, 10)}
                      color={colRaya}
                      position={p}
                      scale={esPunto ? [0.5 * (0.5 + ray * 0.5), 0.55, 0.55] : [1.5 * (0.5 + ray * 0.5), 0.42, 0.5]}
                      linea={0}
                      silueta={0}
                      sombra={false}
                    />
                  );
                }),
              )}
            </group>
          )}
        </group>
        {/* colita */}
        <P geo={esf(0.05, 10)} color={cuerpo} position={[-0.86, 0.74, 0]} scale={[1, 0.8, 0.8]} />
        {/* cabeza */}
        <group position={[0.8, 0.86, 0]} rotation={[0, giroCab, -come * 0.75 + Math.sin(t * 8) * 0.05 * olfatea + esnorquel * 0.6]}>
          <P geo={esf(0.2, 28)} color={cuerpo} position={[0.12, -0.02, 0]} scale={[1.45, 1.0, 0.85]} />
          <P geo={esf(0.15, 20)} color={claro} position={[0.12, -0.1, 0]} scale={[1.45, 0.6, 0.9]} linea={0} silueta={0} />
          {/* orejas redondas con borde blanco */}
          {[-1, 1].map((z) => (
            <group key={z} position={[-0.02, 0.17, z * 0.1]} rotation={[z * -0.35, 0, 0.15]}>
              <P geo={esf(0.07, 14)} color={cuerpo} scale={[0.45, 1, 0.9]} />
              <P geo={toro(0.062, 0.013)} color="#f4f0ea" rotation={[0, Math.PI / 2, 0]} scale={[0.95, 1.05, 1]} linea={0} silueta={0.6} />
            </group>
          ))}
          {/* ojos */}
          {[-1, 1].map((z) => (
            <group key={z}>
              <P geo={esf(0.026, 12)} color="#16131a" position={[0.2, 0.06, z * 0.13]} linea={0} silueta={0.5} />
              <P geo={esf(0.007, 6)} color="#ffffff" position={[0.215, 0.07, z * 0.152]} linea={0} silueta={0} sombra={false} />
            </group>
          ))}
          {/* trompa */}
          <group position={[0.38, -0.03, 0]} rotation={[0, 0, -Math.PI / 2 - 0.45 + esnorquel * 1.6 + Math.sin(t * 5) * (0.08 + olfatea * 0.12)]} scale={[1, 1 + esnorquel * 0.9, 1]}>
            <P geo={capsula(0.07, 0.16, 14)} color={cuerpo} position={[0, 0.1, 0]} />
            <P geo={esf(0.068, 14)} color="#3a3236" position={[0, 0.22, 0]} scale={[1, 0.6, 1]} />
            {[-1, 1].map((z) => (
              <P key={z} geo={esf(0.014, 8)} color="#120e10" position={[0.02, 0.255, z * 0.025]} linea={0} silueta={0} sombra={false} />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- jaguar (mira a +X, largo ~1.5 m) ----------
const MANCHAS = Array.from({length: 34}, (_, i) => [rnd(i) * Math.PI * 2, (rnd(i + 40) - 0.35) * 1.2, (rnd(i + 80) - 0.5) * 1.7] as [number, number, number]);
const Jaguar: React.FC<{t: number; agacha?: number; ruge?: number; camina?: number}> = ({t, agacha = 0, ruge = 0, camina = 0}) => {
  const PIEL = '#e0a23e';
  const paso = (f: number) => Math.sin(t * 9 + f) * 0.5 * camina;
  return (
    <group position={[0, -agacha * 0.12, 0]}>
      {[
        [0.42, 0],
        [-0.42, 1.6],
      ].map(([x, f]) =>
        [-1, 1].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.42, z * 0.14]} rotation={[0, 0, paso(f + (z > 0 ? Math.PI : 0)) + agacha * 0.3]}>
            <P geo={capsula(0.065, 0.28, 10)} color={PIEL} position={[0, -0.2, 0]} />
            <P geo={esf(0.07, 10)} color="#f2dcb0" position={[0.03, -0.4, 0]} scale={[1.3, 0.5, 1]} />
          </group>
        )),
      )}
      <group position={[0, 0.58, 0]} rotation={[0, 0, -agacha * 0.12]}>
        <P geo={esf(0.3, 28)} color={PIEL} scale={[2.0, 0.85, 0.78]} />
        <P geo={esf(0.22, 20)} color="#f6e6c8" position={[0.1, -0.1, 0]} scale={[2.2, 0.6, 0.9]} linea={0} silueta={0} />
        {MANCHAS.map(([a, y, x], i) => (
          <P key={i} geo={esf(0.03, 8)} color="#2a1c12" position={[x * 0.3, Math.sin(y) * 0.24, Math.cos(a) > 0 ? 0.235 * Math.cos(y) : -0.235 * Math.cos(y)]} scale={[1.2, 1, 0.4]} linea={0} silueta={0} sombra={false} />
        ))}
      </group>
      {/* cola */}
      <P geo={capsula(0.035, 0.5, 8)} color={PIEL} position={[-0.75, 0.5, 0]} rotation={[0, 0, 1.0 + Math.sin(t * 3) * 0.2]} />
      <P geo={esf(0.04, 8)} color="#2a1c12" position={[-0.97, 0.33 + Math.sin(t * 3) * 0.05, 0]} />
      {/* cabeza */}
      <group position={[0.68, 0.74 - agacha * 0.08, 0]} rotation={[0, 0, -agacha * 0.2]}>
        <P geo={esf(0.18, 24)} color={PIEL} scale={[1.1, 0.95, 1]} />
        <P geo={esf(0.1, 16)} color="#f6e6c8" position={[0.14, -0.05, 0]} scale={[0.9, 0.7, 1.1]} />
        <P geo={esf(0.03, 8)} color="#2a1c12" position={[0.235, -0.0, 0]} />
        {ruge > 0.05 && <P geo={esf(0.07, 12)} color="#7a1c1c" position={[0.17, -0.12, 0]} scale={[0.9, ruge, 1]} linea={0} silueta={0.6} />}
        {[-1, 1].map((z) => (
          <group key={z}>
            <P geo={esf(0.05, 10)} color={PIEL} position={[-0.04, 0.16, z * 0.11]} scale={[0.5, 1, 1]} />
            <P geo={esf(0.026, 10)} color="#e8d020" position={[0.14, 0.05, z * 0.09]} linea={0} silueta={0.5} />
            <P geo={esf(0.012, 6)} color="#120e08" position={[0.163, 0.05, z * 0.098]} linea={0} silueta={0} />
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------- utilería ----------
/** Huacal de madera para el bebé (abre la reja de adelante). */
const Huacal: React.FC<{abre?: number}> = ({abre = 0}) => {
  const MAD = '#c8955a';
  const W = 0.9;
  const H = 0.5;
  const D = 0.52;
  return (
    <group>
      <P geo={cajaR(W, 0.04, D, 0.01)} color="#b8854a" position={[0, 0.02, 0]} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.05, H, 0.05, 0.01)} color="#a8753a" position={[sx * (W / 2 - 0.025), H / 2, sz * (D / 2 - 0.025)]} />))}
      {/* tablas de los lados largos */}
      {[-1, 1].map((sz) => [0.09, 0.45].map((y) => <P key={`l${sz}${y}`} geo={cajaR(W, 0.06, 0.025, 0.008)} color={MAD} position={[0, y, sz * (D / 2)]} />))}
      {/* atrás */}
      {[0.09, 0.45].map((y) => (
        <P key={`a${y}`} geo={cajaR(0.025, 0.07, D, 0.008)} color={MAD} position={[-W / 2, y, 0]} />
      ))}
      {/* techo */}
      {[-0.3, 0, 0.3].map((x) => (
        <P key={`t${x}`} geo={cajaR(0.08, 0.025, D, 0.008)} color={MAD} position={[x, H, 0]} />
      ))}
      {/* reja de adelante (bisagra abajo) */}
      <group position={[W / 2, 0.03, 0]} rotation={[0, 0, -abre * 1.45]}>
        {[-0.16, 0, 0.16].map((z) => (
          <P key={z} geo={cajaR(0.025, H - 0.05, 0.05, 0.008)} color={MAD} position={[0, (H - 0.05) / 2, z]} />
        ))}
        <P geo={cajaR(0.03, 0.06, D, 0.008)} color="#a8753a" position={[0, H - 0.08, 0]} />
      </group>
      {/* sello de envío */}
      <mesh position={[-0.25, 0.45, D / 2 + 0.015]}>
        <planeGeometry args={[0.2, 0.06]} />
        <meshBasicMaterial color="#d8402e" />
      </mesh>
    </group>
  );
};

const Cubeta: React.FC<{agua?: number}> = ({agua = 1}) => (
  <group>
    <P geo={cil(0.17, 0.13, 0.3, 24)} color="#3a8ad8" position={[0, 0.15, 0]} />
    <P geo={toro(0.17, 0.015)} color="#2a6ab8" position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
    {agua > 0.01 && (
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.155, 24]} />
        <meshBasicMaterial color="#9fdcf2" />
      </mesh>
    )}
    <P geo={G('asaCubeta', () => new THREE.TorusGeometry(0.17, 0.008, 6, 24, Math.PI))} color="#5a5e68" position={[0, 0.3, 0]} rotation={[0, 0, 0.3]} linea={0} />
  </group>
);

/** Caseta del patio: la puerta es para un tapir bebé. `roto` la deja rota para siempre. */
const Caseta: React.FC<{roto?: number}> = ({roto = 0}) => {
  const MAD = '#d88a4a';
  const W = 0.8;
  const H = 0.6;
  const D = 0.7;
  const k = cl(roto);
  return (
    <group>
      <P geo={cajaR(W + 0.06, 0.04, D + 0.06, 0.01)} color="#9a6a3a" position={[0, 0.02, 0]} />
      {/* atrás y lados */}
      <P geo={cajaR(W, H, 0.04, 0.01)} color={MAD} position={[0, H / 2, -D / 2]} />
      <group position={[-W / 2, 0, 0]} rotation={[0, 0, k * 0.35]}>
        <P geo={cajaR(0.04, H, D, 0.01)} color={MAD} position={[0, H / 2, 0]} />
      </group>
      <group position={[W / 2, 0, 0]} rotation={[0, 0, -k * 0.5]}>
        <P geo={cajaR(0.04, H, D, 0.01)} color={MAD} position={[0, H / 2, 0]} />
      </group>
      {/* frente con agujero (puerta) */}
      <group position={[0, 0, D / 2]}>
        <group position={[-0.28, 0, 0]} rotation={[k * 0.6, 0, k * 0.25]}>
          <P geo={cajaR(0.24, H, 0.04, 0.01)} color={MAD} position={[0, H / 2, 0]} />
        </group>
        <group position={[0.28, 0, 0]} rotation={[k * 0.9, 0, -k * 0.4]}>
          <P geo={cajaR(0.24, H, 0.04, 0.01)} color={MAD} position={[0, H / 2, 0]} />
        </group>
        <group position={[0, H, 0]} rotation={[k * 1.2, 0, k * 0.3]} visible={k < 0.98}>
          <P geo={cajaR(0.34, 0.18, 0.04, 0.01)} color={MAD} position={[0, -0.09, 0]} />
        </group>
        {k < 0.3 && <P geo={G('arcoCaseta', () => new THREE.TorusGeometry(0.16, 0.025, 8, 24, Math.PI))} color="#f4ead8" position={[0, H - 0.2, 0.025]} linea={0} />}
      </group>
      {/* techo de dos aguas */}
      <group position={[k * 0.35, H + k * 0.1, k * 0.25]} rotation={[k * 0.25, 0, -k * 0.55]}>
        {[-1, 1].map((sx) => (
          <P key={sx} geo={cajaR(0.56, 0.04, D + 0.16, 0.01)} color="#c0402e" position={[sx * 0.22, 0.17, 0]} rotation={[0, 0, -sx * 0.62]} />
        ))}
      </group>
      {/* astillas en el suelo */}
      {k > 0.4 &&
        Array.from({length: 7}, (_, i) => (
          <P key={i} geo={cajaR(0.14 + rnd(i) * 0.1, 0.02, 0.03, 0.005)} color={MAD} position={[(rnd(i + 2) - 0.5) * 1.2, 0.012, D / 2 + 0.15 + rnd(i + 5) * 0.35]} rotation={[0, rnd(i + 7) * 3, 0]} />
        ))}
      {/* letrero */}
      <group position={[0, H + 0.42, D / 2 + 0.05]} visible={k < 0.5}>
        <P geo={cajaR(0.3, 0.1, 0.02, 0.005)} color="#f4ead8" />
      </group>
    </group>
  );
};

/** Piscina inflable: `sucia` la llena de caca (y así se queda). */
const PISC_R = 1.05;
const Piscina: React.FC<{t: number; sucia?: number}> = ({t, sucia = 0}) => {
  const agua = mezcla('#8fd4ee', '#7a6a34', sucia);
  return (
    <group>
      <P geo={toro(PISC_R, 0.14)} color="#4aa0e0" position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <P geo={toro(PISC_R, 0.13)} color="#f4f0e6" position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[PISC_R, 48]} />
        <meshToonMaterial color={agua} />
      </mesh>
      {sucia > 0.05 &&
        Array.from({length: 16}, (_, i) => {
          const a = rnd(i) * Math.PI * 2;
          const d = 0.25 + rnd(i + 3) * 0.65;
          return (
            <P
              key={i}
              geo={capsula(0.035, 0.05, 8)}
              color="#4a3020"
              position={[Math.cos(a) * d, 0.35 + Math.sin(t * 2 + i) * 0.006, Math.sin(a) * d]}
              rotation={[Math.PI / 2, rnd(i + 5) * 3, 0]}
              scale={cl(sucia * 1.6 - rnd(i + 9) * 0.6)}
              linea={0}
              silueta={0.6}
            />
          );
        })}
    </group>
  );
};

const Cerca: React.FC = () => (
  <group>
    {Array.from({length: 26}, (_, i) => (
      <P key={i} geo={cajaR(0.16, 1.2, 0.04, 0.01)} color={i % 2 ? '#e8d4b0' : '#dcc6a0'} position={[-5 + i * 0.4, 0.6, 0]} />
    ))}
    {[0.3, 0.95].map((y) => (
      <P key={y} geo={cajaR(10.5, 0.08, 0.04, 0.01)} color="#c8b088" position={[0, y, -0.04]} linea={0} />
    ))}
  </group>
);
const ArbolPatio: React.FC = () => (
  <group>
    <P geo={cil(0.1, 0.14, 1.8, 16)} color="#8a5c38" position={[0, 0.9, 0]} />
    {[
      [0, 2.1, 0, 0.75],
      [0.45, 1.75, 0.2, 0.5],
      [-0.45, 1.8, -0.1, 0.55],
    ].map(([x, y, z, rr], i) => (
      <P key={i} geo={esf(rr, 24)} color={i % 2 ? '#6fae5a' : '#62a050'} position={[x, y, z]} />
    ))}
  </group>
);

// patio (alrededor del origen)
const CASETA: [number, number, number] = [-1.0, 0, -1.0];
const PISCINA: [number, number, number] = [1.0, 0, -0.5];
const CUBETA: [number, number, number] = [-0.05, 0, 0.25];
const Patio: React.FC<{t: number; roto: number; sucia: number; cubeta: number; piscina: number}> = ({t, roto, sucia, cubeta, piscina}) => (
  <group>
    <Plano w={18} h={14} tex={texPasto()} rotation={[-Math.PI / 2, 0, 0]} />
    <group position={[0, 0, -2.4]}>
      <Cerca />
    </group>
    <group position={[2.8, 0, -1.9]}>
      <ArbolPatio />
    </group>
    <group position={[-3.0, 0, -1.8]}>
      <ArbolPatio />
    </group>
    {[
      [-2.0, -2.05],
      [0.6, -2.1],
      [1.9, -2.05],
    ].map(([x, z], i) => (
      <P key={i} geo={esf(0.32, 20)} color="#5c9a4c" position={[x, 0.18, z]} scale={[1.4, 0.8, 0.9]} />
    ))}
    <group position={CASETA} rotation={[0, 0.25, 0]}>
      <Caseta roto={roto} />
    </group>
    {piscina > 0.01 && (
      <group position={PISCINA} scale={[1, piscina, 1]}>
        <Piscina t={t} sucia={sucia} />
      </group>
    )}
    {cubeta > 0.01 && (
      <group position={CUBETA} scale={cubeta}>
        <Cubeta />
      </group>
    )}
  </group>
);

// ---------- selva de Belice con río ----------
const RZ = 2.8; // centro del río (z)
const RIO_ANCHO = 2.6;
let _agua: THREE.CanvasTexture | null = null;
const texRio = () =>
  (_agua ??= canvasTex(
    512,
    512,
    (g) => {
      pinceladas(g, 512, 512, '#5aa6c0', ['#4a96b4', '#7cc0d4', '#68b2c8', '#9ad4e2'], 500, 60, 5, 31, 0.5);
    },
    [8, 2],
  ));
const Rio: React.FC<{t: number; sucia?: number}> = ({t, sucia = 0}) => (
  <group>
    <mesh position={[SEL, 0.02, RZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[30, RIO_ANCHO]} />
      <meshToonMaterial map={texRio()} color={mezcla('#ffffff', '#c8b890', sucia)} />
    </mesh>
    {/* orillas */}
    {[-1, 1].map((sd) => (
      <P key={sd} geo={cajaR(30, 0.06, 0.18, 0.03)} color="#8a7046" position={[SEL, 0.02, RZ + sd * (RIO_ANCHO / 2)]} linea={0} />
    ))}
    {Array.from({length: 8}, (_, i) => (
      <Sprite key={i} tex={texOndasRio()} pos={[SEL - 3 + i * 0.9, 0.04, RZ + (rnd(i) - 0.5) * 1.6]} escala={[0.35, 0.1]} o={0.35 + 0.25 * Math.sin(t * 2 + i)} rot={0} />
    ))}
  </group>
);
let _ondR: THREE.CanvasTexture | null = null;
const texOndasRio = () =>
  (_ondR ??= canvasTex(128, 32, (g) => {
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 4;
    g.beginPath();
    for (let x = 4; x < 124; x += 2) {
      const y = 16 + Math.sin(x / 9) * 5;
      x === 4 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }));

/** Árbol frutal (para "come frutas"). */
const ARBOL_F: [number, number, number] = [SEL - 2.1, 0, 0.0];
const ArbolFrutal: React.FC<{caen: number}> = ({caen}) => (
  <group position={ARBOL_F}>
    <P geo={cil(0.13, 0.18, 2.4, 16)} color="#7a5236" position={[0, 1.2, 0]} />
    {[
      [0, 2.6, 0, 0.9],
      [0.6, 2.3, 0.2, 0.6],
      [-0.6, 2.35, -0.1, 0.6],
    ].map(([x, y, z, rr], i) => (
      <P key={i} geo={esf(rr, 24)} color={i % 2 ? '#4f8f3e' : '#5fa048'} position={[x, y, z]} />
    ))}
    {Array.from({length: 10}, (_, i) => (
      <P key={i} geo={esf(0.07, 12)} color={i % 3 ? '#f08a2a' : '#e0402e'} position={[Math.cos(i * 2.1) * 0.75, 2.05 + rnd(i) * 0.5, 0.45 + Math.sin(i * 2.1) * 0.3]} />
    ))}
    {Array.from({length: 7}, (_, i) => (
      <P key={`c${i}`} geo={esf(0.07, 12)} color={i % 3 ? '#f08a2a' : '#e0402e'} position={[-0.25 + (rnd(i) - 0.5) * 0.5, 0.06, 0.95 + (rnd(i + 4) - 0.5) * 0.35]} scale={cl(caen * 3 - i * 0.2)} />
    ))}
  </group>
);

/** Brotes que crecen donde cayeron las semillas. */
const Brote: React.FC<{k: number}> = ({k}) =>
  k <= 0.01 ? null : (
    <group scale={k}>
      <P geo={capsula(0.012, 0.16, 6)} color="#5a9a3a" position={[0, 0.09, 0]} />
      {[-1, 1].map((sd) => (
        <P key={sd} geo={esf(0.05, 10)} color="#7ac04a" position={[sd * 0.05, 0.19, 0]} scale={[1.2, 0.35, 0.7]} rotation={[0, 0, sd * 0.4]} />
      ))}
    </group>
  );
const Semilla: React.FC = () => <P geo={esf(0.025, 8)} color="#5a3a1e" scale={[1.4, 0.8, 1]} linea={0} silueta={0.8} />;

/** Manchas de luz y sombra en el suelo de la selva (camuflaje). */
const Sombras: React.FC<{centro: [number, number, number]; t: number}> = ({centro, t}) => (
  <group position={centro}>
    {Array.from({length: 22}, (_, i) => (
      <mesh key={i} position={[(rnd(i) - 0.5) * 2.6, 0.006 + i * 0.0004, (rnd(i + 3) - 0.5) * 1.6]} rotation={[-Math.PI / 2, 0, rnd(i + 6) * 0.6 + Math.sin(t * 0.6 + i) * 0.05]}>
        <circleGeometry args={[0.18 + rnd(i + 9) * 0.12, 20]} />
        <meshBasicMaterial color={i % 2 ? '#fff2b0' : '#14301a'} transparent opacity={i % 2 ? 0.5 : 0.55} depthWrite={false} />
      </mesh>
    ))}
    {/* haces de luz */}
    {[0, 1, 2].map((i) => (
      <mesh key={`h${i}`} position={[-0.8 + i * 0.8, 1.6, -0.3]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[0.18, 3.4]} />
        <meshBasicMaterial color="#fff6c8" transparent opacity={0.18 + 0.05 * Math.sin(t + i)} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

/** Fósil de tapir en una laja de piedra acostada (casi igual al de hoy). */
const Fosil: React.FC<{sube: number; brillo?: number}> = ({sube, brillo = 0}) => {
  const HUESO = mezcla('#f2e6cc', '#fff6b0', brillo);
  return (
    <group position={[0, lerp(-0.3, 0, sube), 0]} rotation={[0.3, 0, 0]}>
      <P geo={cajaR(2.1, 0.16, 1.0, 0.06)} color="#a89a86" position={[0, 0.08, 0]} />
      <group position={[-0.1, 0.165, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* columna */}
        <P geo={capsula(0.03, 1.1, 6)} color={HUESO} position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]} />
        {/* costillas */}
        {Array.from({length: 7}, (_, i) => (
          <P key={i} geo={capsula(0.018, 0.24, 6)} color={HUESO} position={[-0.25 + i * 0.1, 0.05, 0]} rotation={[0, 0, 0.15]} scale={[1, 1, 0.4]} />
        ))}
        {/* cadera */}
        <P geo={esf(0.09, 12)} color={HUESO} position={[-0.6, 0.18, 0]} scale={[1, 0.8, 0.3]} />
        {/* cráneo con trompa */}
        <P geo={esf(0.12, 14)} color={HUESO} position={[0.72, 0.22, 0]} scale={[1.5, 0.85, 0.3]} />
        <P geo={capsula(0.028, 0.13, 6)} color={HUESO} position={[0.93, 0.12, 0]} rotation={[0, 0, 0.9]} scale={[1, 1, 0.4]} />
        <P geo={esf(0.022, 8)} color="#6a5e50" position={[0.78, 0.25, 0.03]} linea={0} silueta={0} />
        {/* patas */}
        {[-0.5, -0.35, 0.3, 0.45].map((x) => (
          <P key={x} geo={capsula(0.022, 0.32, 6)} color={HUESO} position={[x, -0.2, 0]} scale={[1, 1, 0.4]} />
        ))}
      </group>
    </group>
  );
};

// ---------- tío de Belice (explorador: casco, camisa caqui, shorts y binoculares) ----------
const TioBelice: React.FC<{t: number; anda: number; brazos: number; saluda: number; nariz?: number; jala?: number}> = ({t, anda, brazos, saluda, nariz = 0, jala = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const CAMISA = '#cdb27c';
  const SHORT = '#7a6a4a';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group rotation={[0, 0, jala * 0.12]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.11, 0.2)} color={SHORT} position={[0, -0.15, 0]} />
          <P geo={capsula(0.068, 0.3)} color={PIEL} position={[0, -0.52, 0]} />
          <P geo={capsula(0.074, 0.12)} color="#efe6d0" position={[0, -0.74, 0]} />
          <P geo={cajaR(0.19, 0.14, 0.33, 0.05)} color="#5a3a22" position={[0, -0.88, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={CAMISA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.3, 0.04)} color="#4a3420" position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {/* bolsillos y botones */}
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.14, 0.13, 0.03, 0.02)} color="#bba06a" position={[s * 0.15, 1.5, 0.245]} rotation={[0, s * 0.35, 0]} />
        ))}
        {[1.58, 1.45, 1.32].map((y, i) => (
          <P key={i} geo={esf(0.017, 8)} color="#6a5030" position={[0, y, 0.272 - i * 0.004]} linea={0} silueta={0} />
        ))}
        {/* binoculares colgando */}
        <P geo={toro(0.2, 0.012)} color="#3a2a1a" position={[0, 1.62, 0.06]} rotation={[1.2, 0, 0]} linea={0} />
        <group position={[0, 1.34, 0.29]}>
          {[-1, 1].map((s) => (
            <P key={s} geo={cil(0.04, 0.045, 0.12, 14)} color="#24262c" position={[s * 0.05, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
          ))}
        </group>
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * Math.max(brazos, jala) - (s < 0 && nariz > 0 ? 1.4 * nariz : 0);
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s < 0 && nariz > 0 ? -0.5 * nariz : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.088, 0.18)} color={CAMISA} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIEL} position={[0, -0.45, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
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
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 - nariz * 0.5, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 - nariz * 0.03, 0.27]} rotation={[0, 0, Math.PI / 2 + s * (0.15 + nariz * 0.3)]} linea={0} silueta={0} />
            </group>
          ))}
          {/* casco de explorador */}
          <P geo={G('cascoExpl', () => new THREE.SphereGeometry(0.31, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2))} color="#e8dcb8" position={[0, 0.1, 0]} scale={[1, 0.95, 1.05]} />
          <P geo={cil(0.46, 0.46, 0.02, 40)} color="#e8dcb8" position={[0, 0.11, 0.02]} rotation={[0.08, 0, 0]} />
          <P geo={toro(0.305, 0.028)} color="#2a6a3a" position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
          <P geo={esf(0.04, 10)} color="#e8dcb8" position={[0, 0.41, 0]} scale={[1, 0.5, 1]} />
        </group>
      </group>
    </group>
  );
};

// ---------- cámaras ----------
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
/** rotación Y para que un animal que mira a +X mire hacia la cámara en el acimut `az`. */
const haciaCam = (az: number) => -Math.PI / 2 + az;

type Tramo = 'tio' | 'patio' | 'crece' | 'rayas' | 'piscina' | 'nada' | 'caca' | 'jardin' | 'antiguo' | 'millones' | 'finalPatio' | 'finalSelva';
const tramo = (t: number): Tramo => {
  if (t < B[1]) return 'tio';
  if (t < B[2]) return 'patio';
  if (t < B[3]) return 'crece';
  if (t < B[4]) return 'rayas';
  if (t < B[5]) return 'piscina';
  if (t < B[6]) return 'nada';
  if (t < B[7]) return 'caca';
  if (t < B[8]) return 'jardin';
  if (t < B[9]) return 'antiguo';
  if (t < B[10]) return 'millones';
  if (t < ev.jardinero2 - 0.45) return 'finalPatio';
  return 'finalSelva';
};
const enSelva = (tr: Tramo) => tr === 'rayas' || tr === 'nada' || tr === 'jardin' || tr === 'antiguo' || tr === 'millones' || tr === 'finalSelva';

// posiciones en la selva
const CAMU: V3 = [SEL + 0.5, 0, 0.8];
const NADO: V3 = [SEL + 1.0, 0, RZ];
const COME: V3 = [SEL - 3.5, 0, 0.9];
const EXTRAS: V3[] = [
  [SEL - 0.6, -1.5, 0.3],
  [SEL + 0.9, -1.9, -0.2],
  [SEL + 2.0, -1.4, 0.5],
];
const FOSIL: V3 = [SEL + 0.6, 0, 0.7];
/** x del tapir mientras camina kilómetros (para la cámara y las semillas). */
const tapX = (tt: number) => lerp(COME[0], COME[0] + 3.2, r(tt, ev.camina - 0.2, ev.lejos + 0.4 - ev.camina));
const finX = (tt: number) => lerp(COME[0] + 0.2, COME[0] + 2.6, r(tt, ev.jardinero2 - 0.5, 4.0));
type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
const mezclaCam = (a: Cam, b: Cam, k: number): Cam => ({pos: a.pos.clone().lerp(b.pos, k), obj: a.obj.clone().lerp(b.obj, k), fov: lerp(a.fov, b.fov, k)});

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={5} centro={[0, 0.6, -0.5]} dir={[0.5, 1, 0.6]} sol={1.3} cielo={2.2} tono="#fff4e2" />;
  // estado del patio (lo roto queda roto, lo sucio queda sucio)
  const roto = t >= B[2] ? r(t, ev.puerta - 0.1, 0.35) : 0;
  const sucia = t >= B[6] ? r(t, ev.llena - 0.5, 0.9) : 0;
  let patio = {cubeta: 1, piscina: t >= B[4] ? 1 : 0};

  if (tr === 'tio') {
    const camina = r(t, 0, 2.6);
    const x = lerp(-3.0, -0.2, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.3, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, B[1], 0.3);
    patio = {cubeta: 0, piscina: 0};
    cosas = (
      <group position={[x, 0, 0.6]} rotation={[0, giro, 0]}>
        <TioBelice t={t} anda={camina < 1 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[0, 0.84 + (camina < 1 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
          <group position={[0.02, 0.04, 0]} rotation={[0, -0.4, 0]}>
            <Tapir t={t} crece={0} olfatea={0.5} mira={ventana(t, ev.cerdito1 - 0.3, ev.rayas1 - 0.2, 0.3) * 0.5} />
          </group>
          <Huacal />
        </group>
      </group>
    );
    const caja: V3 = [-0.2, 1.05, 1.22];
    cam = poseCamara(
      t,
      [
        [0, [-0.9, 1.7, 7.0], [-1.4, 1.2, 0.6], 40],
        orbP(ev.animal - 0.6, mas(caja, [0, -0.05, 0]), 3.4, 0.25, 0.1, 34),
        orbP(ev.trompa1 - 0.5, mas(caja, [-0.12, -0.05, 0.0]), 3.5, 0.5, 0.08, 34),
        orbP(ev.rayas1 - 0.3, mas(caja, [0.0, -0.05, 0.0]), 3.3, -0.15, 0.14, 34),
        [ev.felicidades - 0.25, [-0.1, 1.6, 6.4], [-0.2, 1.25, 0.6], 40],
      ],
      0.7,
    );
    return (
      <ConAcabado ilustrado>
        <Camara {...tele(cam, 1.9)} />
        {luz}
        <PostAO radio={0.4} fuerza={0.35} />
        <Patio t={t} roto={0} sucia={0} cubeta={0} piscina={0} />
        {cosas}
        <Efectos3D t={t} tr={tr} />
      </ConAcabado>
    );
  } else if (!enSelva(tr)) {
    // patio
    if (tr === 'patio') {
      const sale = r(t, ev.pones - 0.1, 0.9);
      const p: V3 = [lerp(-0.85, -0.45, sale), 0, lerp(0.75, 0.5, sale)];
      const cubeta = r(t, ev.cubeta - 0.3, 0.3);
      patio = {cubeta, piscina: 0};
      const tomaAgua = r(t, ev.listo - 0.6, 0.4);
      cosas = (
        <>
          <group position={[-1.25, 0, 0.5]} rotation={[0, -0.5, 0]}>
            <Huacal abre={r(t, B[1], 0.4)} />
          </group>
          <group position={p} rotation={[0, lerp(-0.5, -0.1, sale) + tomaAgua * 0.2, 0]}>
            <Tapir t={t} crece={0} camina={sale > 0 && sale < 1 ? 1 : 0} come={tomaAgua * 0.6} olfatea={1 - tomaAgua} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(B[1], [-0.85, 0.28, 0.55], 5.4, 0.3, 0.3, 36), orbP(ev.cubeta - 0.4, [-0.75, 0.25, 0.5], 5.4, 0.25, 0.35, 36)], 0.8);
    } else if (tr === 'crece') {
      // a los meses: crece, pierde las rayas y queda atorado en la puerta de su caseta
      const crece = r(t, ev.meses - 0.3, 1.5);
      const va = r(t, ev.entra - 0.9, 0.9);
      const empuja = ventana(t, ev.entra, B[3] + 1, 0.2);
      const ini: V3 = [0.4, 0, 0.6];
      const fin: V3 = [-0.6, 0, 0.42];
      const p: V3 = [lerp(ini[0], fin[0], va), 0, lerp(ini[2], fin[2], va)];
      cosas = (
        <group position={p} rotation={[0, lerp(-0.5, Math.PI / 2 + 0.25, va), 0]}>
          <group position={[Math.sin(t * 30) * 0.01 * empuja, 0, 0]}>
            <Tapir t={t} crece={crece} camina={va > 0 && va < 1 ? 1 : empuja} />
          </group>
        </group>
      );
      cam = poseCamara(t, [orbP(B[2], [0.5, 0.3, 0.6], 3.6, 0.6, 0.22, 38), orbP(ev.meses + 0.3, [0.5, 0.5, 0.6], 5.6, 0.6, 0.2, 40), orbP(ev.entra - 0.5, [-0.8, 0.5, -0.1], 6.8, 1.25, 0.24, 40)], 0.9);
    } else if (tr === 'piscina' || tr === 'caca') {
      // no sale de la piscina inflable (y luego queda llena de caca)
      const tioX = PISCINA[0] - 0.85;
      const jala = tr === 'piscina' ? ventana(t, ev.sale - 0.2, B[5], 0.3) : 0;
      const tapa = tr === 'caca' ? r(t, ev.llena - 0.1, 0.4) : 0;
      cosas = (
        <>
          <group position={[PISCINA[0] + 0.05, -0.22, PISCINA[2]]} rotation={[0, haciaCam(0.25) + 0.5, 0]}>
            <Tapir t={t} crece={1} sienta={0.6} sacude={tr === 'piscina' ? ventana(t, ev.sale - 0.1, ev.inflable + 0.3, 0.2) : 0} mira={0.3} />
          </group>
          <group position={[tioX, 0, PISCINA[2] + 1.3]} rotation={[0, 0.9, 0]}>
            <TioBelice t={t} anda={0} brazos={0} saluda={jala} nariz={tapa} />
          </group>
        </>
      );
      cam =
        tr === 'piscina'
          ? poseCamara(t, [orbP(B[4], mas(PISCINA, [-0.25, 0.75, 0.5]), 7.4, 0.35, 0.28, 40), orbP(ev.piscina1 - 0.4, mas(PISCINA, [-0.15, 0.65, 0.45]), 6.8, 0.25, 0.32, 40)], 0.9)
          : poseCamara(t, [orbP(B[6], mas(PISCINA, [-0.15, 0.6, 0.45]), 7.4, 0.3, 0.5, 40), orbP(ev.caca1 - 0.6, mas(PISCINA, [-0.15, 0.6, 0.45]), 7.0, 0.3, 0.42, 40)], 0.9);
    } else {
      // finalPatio: el tío junto a su tapir grande (caseta rota, piscina sucia)
      const AP: V3 = [-0.1, 0, 0.5];
      cosas = (
        <>
          <group position={AP} rotation={[0, haciaCam(0.3) + 0.6, 0]}>
            <Tapir t={t} crece={1} mira={-0.3} olfatea={0.5} />
          </group>
          <group position={[-1.5, 0, 0.6]} rotation={[0, 0.45, 0]}>
            <TioBelice t={t} anda={0} brazos={0} saluda={ventana(t, ev.asi, ev.tapir4 + 0.6, 0.3)} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(B[10], [-0.6, 1.0, 0.4], 7.2, 0.3, 0.18, 40), orbP(ev.cerdito2 - 0.5, mas(AP, [0.35, 0.55, 0]), 4.6, 0.75, 0.15, 38)], 0.9);
    }
    return (
      <ConAcabado ilustrado>
        <Camara {...tele(cam, 1.9)} />
        {luz}
        <PostAO radio={0.4} fuerza={0.35} />
        <Patio t={t} roto={roto} sucia={sucia} cubeta={patio.cubeta} piscina={patio.piscina} />
        {cosas}
        <Efectos3D t={t} tr={tr} />
      </ConAcabado>
    );
  } else {
    luz = <LucesSuaves area={6} centro={[SEL, 0.5, 0.8]} dir={[0.4, 1, 0.6]} sol={1.2} cielo={2.0} tono="#fff2d8" />;
    if (tr === 'rayas') {
      // bebé escondido entre sombras; de grande pierde las rayas
      const crece = r(t, ev.grande - 0.1, ev.rayas4 + 0.5 - ev.grande);
      const entra = r(t, B[3] - 0.5, 1.4);
      const p: V3 = [lerp(CAMU[0] - 0.6, CAMU[0], entra), 0, CAMU[2]];
      cosas = (
        <>
          <Sombras centro={[CAMU[0], 0, CAMU[2]]} t={t} />
          <group position={p} rotation={[0, haciaCam(0.35) + 0.9, 0]}>
            <Tapir t={t} crece={crece} camina={entra > 0 && entra < 1 ? 1 : 0} mira={-0.25} />
          </group>
        </>
      );
      cam = poseCamara(t, [orbP(B[3], mas(CAMU, [0, 0.2, 0]), 3.2, 0.35, 0.25, 36), orbP(ev.grande - 0.4, mas(CAMU, [0.15, 0.32, 0]), 6.2, 0.35, 0.18, 40), orbP(ev.tamano + 5, mas(CAMU, [0.15, 0.32, 0]), 6.2, 0.35, 0.18, 40)], 0.9);
    } else if (tr === 'nada') {
      // entra al agua, escapa del jaguar y bucea con la trompa afuera
      const entra = r(t, ev.mete - 0.2, 1.0);
      const hunde = r(t, ev.bucear - 0.3, 0.8);
      const escapa = r(t, ev.escaparse - 0.2, 1.4);
      const x = lerp(NADO[0] - 0.6, NADO[0] + 0.4, escapa);
      const z = lerp(RZ - 1.6, RZ, entra);
      const y = lerp(0, -0.55, entra) - hunde * 0.66 + Math.sin(t * 3) * 0.015 * entra;
      const nadaA = t < ev.mete - 0.2 ? 1 : 0;
      const jag = r(t, ev.escaparse - 0.6, 0.6);
      const vaJag = r(t, ev.bucear - 0.2, 0.8);
      const ruge = ventana(t, ev.jaguares - 0.1, ev.jaguares + 0.7, 0.15);
      const rot = t < ev.mete - 0.3 ? 0.0 : lerp(-Math.PI / 2 + 0.6, 0.1, escapa);
      // antes de "mete": ya nadando (gran nadador), cruzando de izquierda a derecha
      const pNada: V3 = [lerp(NADO[0] - 1.6, NADO[0] - 0.6, r(t, B[5], ev.mete - B[5])), -0.55, RZ + 0.2];
      const enAgua = t < ev.mete - 0.3;
      const pos: V3 = enAgua ? pNada : [x, y, z];
      cosas = (
        <>
          <group position={pos} rotation={[0, enAgua ? 0 : rot, 0]}>
            <Tapir t={t} crece={1} nada={enAgua || entra > 0.6 ? 1 : 0} camina={!enAgua && entra < 0.6 ? 1 : 0} esnorquel={hunde} mira={enAgua ? 0.3 : 0} />
          </group>
          {jag > 0.01 && vaJag < 0.99 && (
            <group position={[NADO[0] - 1.6 + jag * 0.6 - vaJag * 2.2, 0, RZ - 1.75 - vaJag * 0.6]} rotation={[0, 0.25 + vaJag * Math.PI * 0.85, 0]}>
              <Jaguar t={t} agacha={ruge} ruge={ruge} camina={(jag > 0 && jag < 1) || vaJag > 0 ? 1 : 0} />
            </group>
          )}
        </>
      );
      cam = poseCamara(
        t,
        [
          orbP(B[5], [NADO[0] - 1.1, 0.0, RZ + 0.2], 4.8, 0.15, 0.32, 38),
          orbP(ev.mete - 0.4, [NADO[0] - 0.6, 0.2, RZ - 0.9], 5.2, 0.35, 0.3, 40),
          orbP(ev.escaparse - 0.5, [NADO[0] - 0.45, 0.35, RZ - 1.0], 6.4, 0.2, 0.3, 40),
          orbP(ev.bucear - 0.2, [NADO[0] + 1.35, 0.12, RZ], 3.2, 0.45, 0.25, 34),
        ],
        0.8,
      );
    } else if (tr === 'jardin') {
      // caca en el agua → come frutas → camina kilómetros → suelta semillas → brotan plantitas
      const enRio = t < ev.selva2 - 0.2;
      if (enRio) {
        cosas = (
          <group position={[NADO[0], -0.45, RZ + 0.1]} rotation={[0, haciaCam(0.3) + 0.8, 0]}>
            <Tapir t={t} crece={1} mira={-0.2} />
          </group>
        );
        cam = orb([NADO[0] - 0.1, 0.25, RZ + 0.1], 4.6, 0.3, 0.33, 38);
      } else {
        const come = ventana(t, ev.come - 0.2, ev.camina - 0.1, 0.25);
        const anda = r(t, ev.camina - 0.2, ev.lejos + 0.4 - ev.camina);
        const p: V3 = [tapX(t), 0, lerp(COME[2], COME[2] + 0.1, anda)];
        cosas = (
          <group position={p} rotation={[0, 0, 0]}>
            <Tapir t={t} crece={1} come={come * (0.7 + 0.1 * Math.sin(t * 8))} camina={anda > 0 && anda < 1 ? 1 : 0} />
          </group>
        );
        const c1 = poseCamara(t, [orbP(ev.selva2 - 0.2, mas(COME, [0.4, 0.5, 0]), 6.0, 0.6, 0.22, 40), orbP(ev.come - 0.3, mas(COME, [0.6, 0.4, 0]), 5.4, 0.85, 0.2, 38)], 0.9);
        const c2 = orb([tapX(t) + 0.4, 0.45, COME[2]], 5.6, 0.9, 0.22, 40);
        const c3 = orb([COME[0] + 2.3, 0.12, COME[2] + 0.1], 6.0, -0.85, 0.36, 40);
        cam = mezclaCam(mezclaCam(c1, c2, r(t, ev.camina - 0.4, 0.7)), c3, r(t, ev.jardinero1 - 1.0, 0.8));
      }
    } else if (tr === 'antiguo' || tr === 'millones') {
      const sube = r(t, ev.importante - 0.2, 1.2);
      const vanse = (i: number) => r(t, ev.pocos - 0.45 + i * 0.15, 0.25);
      const grupo = r(t, ev.anos - 0.2, 0.4);
      cosas = (
        <>
          <group position={[FOSIL[0], 0, FOSIL[2] + 0.85]}>
            <Fosil sube={sube} brillo={ventana(t, ev.iguales - 0.2, ev.anos + 0.5, 0.3)} />
          </group>
          <group position={[FOSIL[0] - 0.05, 0, FOSIL[2] - 0.35]} rotation={[0, 0.05, 0]}>
            <Tapir t={t} crece={1} mira={0.4} olfatea={0.4} />
          </group>
          {grupo > 0.01 &&
            EXTRAS.map(([x, z, ry], i) => {
              const k = 1 - vanse(i);
              return k > 0.01 ? (
                <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]} scale={grupo * k}>
                  <Tapir t={t + i} crece={1} />
                </group>
              ) : null;
            })}
        </>
      );
      cam = poseCamara(t, [orbP(B[8], mas(FOSIL, [0.2, 0.35, 0.3]), 6.6, 0.15, 0.42, 40), orbP(ev.iguales - 0.5, mas(FOSIL, [0.2, 0.3, 0.35]), 6.0, 0.05, 0.5, 40), orbP(ev.anos - 0.5, mas(FOSIL, [0.4, 0.45, -0.5]), 7.8, 0.1, 0.38, 40)], 0.9);
    } else {
      // finalSelva: el jardinero camina por la selva y brota todo detrás
      const p: V3 = [finX(t), 0, COME[2] + 0.2];
      cosas = (
        <group position={p} rotation={[0, -0.15, 0]}>
          <Tapir t={t} crece={1} camina={1} mira={0.3} />
        </group>
      );
      cam = orb([finX(t) + 0.3, 0.45, COME[2] + 0.3], lerp(6.2, 5.4, r(t, ev.jardinero2, 3)), 0.85, 0.22, 40);
    }
  }

  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      <Selva t={t} flor={0} colmena={0} />
      <Rio t={t} sucia={tr === 'jardin' ? 0.3 * r(t, ev.caca2 - 0.2, 0.5) : 0} />
      <ArbolFrutal caen={tr === 'jardin' || tr === 'finalSelva' ? (tr === 'finalSelva' ? 1 : r(t, ev.come - 0.6, 0.8)) : 0} />
      <Siembra t={t} tr={tr} />
      {cosas}
      <Efectos3D t={t} tr={tr} />
    </ConAcabado>
  );
};

// ---------- semillas y brotes (jardinero) ----------
const T_SEM = (i: number) => ev.suelta + i * 0.18;
const SEMILLAS: V3[] = Array.from({length: 7}, (_, i) => [tapX(T_SEM(i)) - 0.85, 0, COME[2] + (rnd(i + 2) - 0.5) * 0.25]);
const Siembra: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr !== 'jardin' && tr !== 'finalSelva') return null;
  const fin = tr === 'finalSelva';
  return (
    <>
      {SEMILLAS.map((p, i) => {
        const cae = fin ? 1 : r(t, T_SEM(i), 0.3);
        const brota = fin ? 1 : r(t, ev.jardinero1 - 0.6 + i * 0.12, 0.5);
        if (cae <= 0.01) return null;
        return (
          <group key={i} position={p}>
            {brota < 0.5 && (
              <group position={[0, lerp(0.62, 0.02, cae), 0]}>
                <Semilla />
              </group>
            )}
            <Brote k={brota * (1.4 + rnd(i) * 0.6)} />
          </group>
        );
      })}
      {fin &&
        Array.from({length: 8}, (_, i) => {
          const x = COME[0] + 0.4 + i * 0.32;
          const xt = finX(t) - 0.9;
          return (
            <group key={`f${i}`} position={[x, 0, COME[2] + 0.75 + (rnd(i + 11) - 0.5) * 0.3]}>
              <Brote k={cl((xt - x) * 3) * (1.4 + rnd(i) * 0.6)} />
            </group>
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
          <Polvo key={i} t={t} t0={s} pos={[lerp(-3.0, -0.2, r(s, 0, 2.6)) + (i % 2 ? 0.12 : -0.12), 0, 0.65]} n={4} radio={0.12} color="#f0e6d8" />
        ))}
      </>
    );
  if (tr === 'patio')
    return (
      <>
        <Polvo t={t} t0={ev.pones + 0.2} pos={[-0.75, 0, 0.55]} n={6} radio={0.2} color="#e8f0d0" />
        <Polvo t={t} t0={ev.cubeta - 0.05} pos={[CUBETA[0], 0.3, CUBETA[2]]} n={7} radio={0.18} color="#bfe8f8" />
      </>
    );
  if (tr === 'crece')
    return (
      <>
        <Polvo t={t} t0={ev.puerta - 0.05} pos={[CASETA[0] + 0.2, 0.1, CASETA[2] + 0.5]} n={12} radio={0.55} color="#f0e0c0" />
        {[0, 1, 2].map((i) => (
          <Sprite key={i} tex={texEstrella()} pos={[CASETA[0] + 0.1 + i * 0.18, 1.05 + (i % 2) * 0.12, CASETA[2] + 0.7]} escala={[0.16, 0.16]} o={ventana(t, ev.puerta + 0.05, B[3], 0.15)} rot={t * 5 + i} />
        ))}
      </>
    );
  if (tr === 'rayas')
    return <Polvo t={t} t0={ev.kilos - 0.15} pos={[CAMU[0], 0, CAMU[2]]} n={12} radio={0.8} color="#d8c8a0" />;
  if (tr === 'piscina')
    return (
      <>
        {[0, 1, 2].map((i) => (
          <Polvo key={i} t={t} t0={ev.sale - 0.1 + i * 0.45} pos={[PISCINA[0] + 0.5 - i * 0.4, 0.38, PISCINA[2] + 0.4]} n={8} radio={0.4} color="#c8ecf8" />
        ))}
      </>
    );
  if (tr === 'nada') {
    const hunde = r(t, ev.bucear - 0.3, 0.8);
    const escapa = r(t, ev.escaparse - 0.2, 1.4);
    const x = lerp(NADO[0] - 0.6, NADO[0] + 0.4, escapa);
    return (
      <>
        <Polvo t={t} t0={ev.mete - 0.05} pos={[NADO[0] - 0.6, 0.05, RZ - 0.6]} n={12} radio={0.6} color="#d8f2fa" />
        <Polvo t={t} t0={ev.refrescarse} pos={[NADO[0] - 0.6, 0.05, RZ - 0.2]} n={8} radio={0.5} color="#d8f2fa" />
        <Polvo t={t} t0={ev.escaparse} pos={[NADO[0] - 0.4, 0.05, RZ]} n={10} radio={0.6} color="#d8f2fa" />
        <Burbujas t={t} o={hunde} pos={[x + 1.05, 0.03, RZ]} />
        <Estela t={t} o={t < ev.mete - 0.3 ? 1 : 0} pos={[lerp(NADO[0] - 1.6, NADO[0] - 0.6, r(t, B[5], ev.mete - B[5])) - 0.4, 0.04, RZ + 0.2]} />
      </>
    );
  }
  if (tr === 'caca') return <Olor t={t} o={r(t, ev.llena - 0.2, 0.4)} pos={[PISCINA[0] - 0.2, 0.85, PISCINA[2] + 0.5]} />;
  if (tr === 'jardin')
    return (
      <>
        <Plops t={t} t0={ev.caca2 - 0.1} pos={[NADO[0] - 0.75, 0.04, RZ + 0.1]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Polvo key={i} t={t} t0={ev.camina + i * 0.4} pos={[tapX(ev.camina + i * 0.4), 0, COME[2]]} n={4} radio={0.18} color="#c8b890" />
        ))}
        {SEMILLAS.map((p, i) => (
          <Polvo key={`b${i}`} t={t} t0={ev.jardinero1 - 0.5 + i * 0.12} pos={p} n={4} radio={0.12} color="#d8f0b0" />
        ))}
      </>
    );
  if (tr === 'antiguo' || tr === 'millones')
    return (
      <>
        <Polvo t={t} t0={ev.importante - 0.1} pos={[FOSIL[0], 0, FOSIL[2] + 0.85]} n={14} radio={1.0} color="#d8c8a8" />
        {[0, 1, 2].map((i) => (
          <Polvo key={i} t={t} t0={ev.pocos - 0.45 + i * 0.15} pos={[EXTRAS[i][0], 0.3, EXTRAS[i][1]]} n={7} radio={0.4} color="#e8e0d0" />
        ))}
      </>
    );
  if (tr === 'finalSelva') {
    return (
      <>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const s = ev.jardinero2 - 0.3 + i * 0.5;
          return <Polvo key={i} t={t} t0={s} pos={[finX(s), 0, COME[2] + 0.2]} n={4} radio={0.16} color="#c8b890" />;
        })}
        <Aliento t={t} desde={ev.necesita - 0.4} hasta={ev.necesita + 0.2} pos={[finX(t) + 1.3, 0.75, COME[2] + 0.2]} dir={[1, 0.1, 0.3]} escala={0.8} />
      </>
    );
  }
  return null;
};

const Burbujas: React.FC<{t: number; o: number; pos: V3}> = ({t, o, pos}) =>
  o <= 0.01 ? null : (
    <>
      {Array.from({length: 7}, (_, i) => {
        const u = (t * 0.8 + rnd(i)) % 1;
        return (
          <mesh key={i} position={[pos[0] + (rnd(i + 3) - 0.5) * 0.25, pos[1] + u * 0.25, pos[2] + (rnd(i + 5) - 0.5) * 0.25]}>
            <sphereGeometry args={[0.025 + rnd(i + 7) * 0.02, 10, 8]} />
            <meshBasicMaterial color="#e8f8ff" transparent opacity={o * (1 - u) * 0.9} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
const Estela: React.FC<{t: number; o: number; pos: V3}> = ({t, o, pos}) =>
  o <= 0.01 ? null : (
    <>
      {[0, 1, 2].map((i) => {
        const u = (t * 1.2 + i / 3) % 1;
        return <Sprite key={i} tex={texOndasRio()} pos={[pos[0] - u * 0.8, pos[1], pos[2] + (i - 1) * 0.12 * (1 + u)]} escala={[0.5 + u * 0.4, 0.12]} o={o * (1 - u)} rot={0} />;
      })}
    </>
  );
const Plops: React.FC<{t: number; t0: number; pos: V3}> = ({t, t0, pos}) => (
  <>
    {[0, 1, 2].map((i) => {
      const u = (t - t0 - i * 0.25) / 0.6;
      if (u < 0 || u > 1) return null;
      return (
        <mesh key={i} position={[pos[0] - i * 0.12, pos[1], pos[2] + (i - 1) * 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.05 + u * 0.25, 0.07 + u * 0.27, 24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={1 - u} depthWrite={false} />
        </mesh>
      );
    })}
  </>
);
/** Líneas de mal olor que suben. */
const Olor: React.FC<{t: number; o: number; pos: V3}> = ({t, o, pos}) =>
  o <= 0.01 ? null : (
    <>
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.6 + i / 4) % 1;
        return (
          <sprite key={i} position={[pos[0] + (i - 1.5) * 0.4, pos[1] + u * 0.6, pos[2] + 0.3]} scale={[0.16, 0.55, 1]}>
            <spriteMaterial map={texOnda()} color="#6a9a3a" transparent opacity={o * Math.sin(Math.PI * u)} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );

// ---------- capa 2D ----------
/** Pesa de "300 kg" que cae con golpe. */
const Pesa: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const k = cl((t - t0) / 0.3);
  const yy = lerp(y - 500, y, k * k);
  const o = 1 - cl((t - t1) / 0.3);
  return (
    <div style={{position: 'absolute', left: x - 140, top: yy - 110, width: 280, height: 220, opacity: o}}>
      <svg width={280} height={220}>
        <path d="M110 40 C110 10 170 10 170 40" fill="none" stroke="#16171c" strokeWidth={14} />
        <path d="M110 40 C110 10 170 10 170 40" fill="none" stroke="#5a5e68" strokeWidth={7} />
        <path d="M60 50 L220 50 L260 200 L20 200Z" fill="#3a3e48" stroke="#ffffff" strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 92, width: 280, textAlign: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: 62, color: '#ffffff'}}>300 kg</div>
    </div>
  );
};
/** Triángulo de peligro. */
const Peligro: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const k = cl((t - t0) / 0.35);
  const s = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 2) * Math.exp(-k * 4) * 0.4 - (1 - k) * 0.6;
  const o = 1 - cl((t - t1) / 0.3);
  return (
    <svg style={{position: 'absolute', left: 540 - 130, top: 300, width: 260, height: 240, opacity: o, transform: `scale(${s})`}}>
      <path d="M130 14 L246 224 L14 224Z" fill="#f6c832" stroke="#16171c" strokeWidth={14} strokeLinejoin="round" />
      <path d="M130 80 L130 160" stroke="#16171c" strokeWidth={22} strokeLinecap="round" />
      <circle cx={130} cy={196} r={13} fill="#16171c" />
    </svg>
  );
};

const SubChico = crearSubtituloChico(datos);

export const TapirVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = enSelva(tr) ? 'linear-gradient(#b8d4c8, #dfe6cc 75%)' : 'linear-gradient(#cfe2ea, #ece8d8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.5 * ventana(t, ev.esconderse - 0.3, ev.grande - 0.2, 0.4)} color="rgba(20,60,30,0.9)" />
      <Tinte o={0.45 * ventana(t, ev.importante - 0.3, ev.hoy - 0.2, 0.4)} color="rgba(150,100,40,0.9)" />
      <Tinte o={0.5 * ventana(t, ev.pocos - 0.2, B[10], 0.3)} color="rgba(200,40,30,0.9)" />
      <Papel />
      {/* líneas de velocidad: escapa del jaguar, camina kilómetros */}
      <LineasVel t={t} t0={ev.escaparse - 0.1} t1={ev.jaguares + 0.8} y={900} alto={420} dir={-1} />
      <LineasVel t={t} t0={ev.camina - 0.1} t1={ev.lejos} y={950} alto={360} dir={-1} />
      <LineasVel t={t} t0={ev.meses - 0.1} t1={ev.rayas2} y={900} alto={300} dir={1} />
      {/* impactos */}
      <Impacto t={t} t0={ev.puerta - 0.05} x={430} y={880} r={150} />
      <Impacto t={t} t0={ev.mete} x={480} y={980} r={130} color="#e8f8ff" />
      <Impacto t={t} t0={ev.jaguares} x={300} y={820} r={110} color="#fff4a0" />
      <Impacto t={t} t0={ev.kilos - 0.1} x={800} y={460} r={130} />
      <Impacto t={t} t0={ev.peligro - 0.05} x={540} y={430} r={170} color="#fff4a0" />
      <Impacto t={t} t0={ev.cubeta} x={520} y={900} r={100} color="#e8f8ff" />
      {/* cotas */}
      <Cota t={t} t0={ev.grande + 0.4} t1={ev.tamano + 0.45} x1={110} y1={1095} x2={110} y2={640} texto="1 m" />
      <Cota t={t} t0={ev.rayas4 + 0.2} t1={ev.tamano + 0.45} x1={170} y1={560} x2={990} y2={560} texto="2 m" />
      <Pesa t={t} t0={ev.kilos - 0.4} t1={ev.tamano + 0.4} x={800} y={400} />
      <Peligro t={t} t0={ev.peligro - 0.1} t1={B[10] - 0.1} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.tapir1 - 0.05} t1={B[1] - 0.2} chico="un" grande="tapir" />
      <Rotulo t={t} t0={ev.tamano - 0.3} t1={B[4] - 0.2} chico="su" grande="tamaño" />
      <Rotulo t={t} t0={ev.trompa3 - 0.3} t1={B[6] - 0.2} chico="su" grande="trompa" />
      <Rotulo t={t} t0={ev.jardinero1 - 0.2} t1={B[8] - 0.2} chico="el" grande="jardinero" />
      <Rotulo t={t} t0={ev.cerdito2 - 0.2} t1={ev.jardinero2 - 0.5} chico="no es un" grande="cerdito" color="#d8402e" />
      <Rotulo t={t} t0={ev.selva5 - 0.3} t1={DURACION_TAPIR} chico="es el jardinero de" grande="la selva" color="#d8402e" />
      <Audio src={staticFile('tapir/voz.wav')} />
      <Audio src={staticFile('tapir/musica.wav')} />
      <Audio src={staticFile('tapir/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
