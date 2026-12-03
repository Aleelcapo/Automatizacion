// Selva compartida (kinkajú, tití, coatí, cacatúa) con el acabado dibujado.
import React from 'react';
import * as THREE from 'three';
import {G, P, canvasTex, cil, esf, lerp, rnd, tuboAhusado} from './kit';
import {Plano, cajaR, capsula, pinceladas} from './acabado';
import {Sprite, texEstrella} from './mascotas';

export const SEL = -40;
/** rama principal: de A a B (mundo). */
export const RAMA_A: [number, number, number] = [SEL + 0.18, 1.6, -0.6];
export const RAMA_B: [number, number, number] = [SEL + 1.7, 1.75, -0.6];
export const RAMA_R = 0.065;
/** punto sobre la rama principal (u 0..1), ya en la superficie de arriba. */
export const enRama = (u: number): [number, number, number] => [lerp(RAMA_A[0], RAMA_B[0], u), lerp(RAMA_A[1], RAMA_B[1], u) + RAMA_R * 0.85, RAMA_A[2]];
export const HUECO: [number, number, number] = [SEL, 1.05, -0.6 + 0.2];
export const FLOR: [number, number, number] = [SEL + 1.25, 1.95, -0.45];
export const COLMENA: [number, number, number] = [SEL + 0.95, 1.38, -0.62];

let _suelo: THREE.CanvasTexture | null = null;
const texSuelo = () =>
  (_suelo ??= canvasTex(
    1024,
    1024,
    (g) => {
      pinceladas(g, 1024, 1024, '#6f9a48', ['#5f8a3e', '#7faa52', '#8a7a46', '#58803a'], 1800, 50, 8, 21, 0.4);
    },
    [6, 6],
  ));

const MADERA = '#7a5236';
const HOJAS = ['#4f8f3e', '#5fa048', '#468538', '#6aab50'];

const Tronco: React.FC<{h: number; r0: number; color?: string}> = ({h, r0, color = MADERA}) => (
  <P geo={cil(r0 * 0.75, r0, h, 18)} color={color} position={[0, h / 2, 0]} />
);
const Copa: React.FC<{r0: number; i: number}> = ({r0, i}) => (
  <group>
    {[0, 1, 2, 3].map((k) => (
      <P key={k} geo={esf(r0 * (0.75 + rnd(i * 4 + k) * 0.35), 22)} color={HOJAS[(i + k) % 4]} position={[Math.cos(k * 1.7 + i) * r0 * 0.7, (rnd(i + k * 3) - 0.3) * r0 * 0.6, Math.sin(k * 1.7 + i) * r0 * 0.5]} />
    ))}
  </group>
);
const Hoja: React.FC<{s: number; color: string}> = ({s, color}) => (
  <P geo={G('hojaGrande', () => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(0.08, 0.05, 0.16, 0.12, 0.22, 0.0);
    sh.bezierCurveTo(0.16, -0.1, 0.08, -0.06, 0, 0);
    return new THREE.ShapeGeometry(sh, 12);
  })} color={color} doble scale={s} silueta={0} linea={1} umbral={5} />
);
const Helecho: React.FC<{i: number}> = ({i}) => (
  <group>
    {Array.from({length: 7}, (_, k) => (
      <group key={k} rotation={[0, (k / 7) * Math.PI * 2 + i, 0]}>
        <group position={[0.02, 0.02, 0]} rotation={[0, 0, 0.5 + rnd(i + k) * 0.4]}>
          <Hoja s={1.2} color={HOJAS[(k + i) % 4]} />
        </group>
      </group>
    ))}
  </group>
);
const Liana: React.FC<{largo: number; i: number}> = ({largo, i}) => (
  <P
    geo={G(`liana|${largo}|${i}`, () =>
      tuboAhusado(
        Array.from({length: 6}, (_, k) => new THREE.Vector3(Math.sin(k * 1.3 + i) * 0.06, -k * (largo / 5), Math.cos(k * 1.1 + i) * 0.04)),
        () => 0.012,
        30,
        8,
      ),
    )}
    color="#4f7a34"
  />
);

/** Flor grande con néctar (para la lengua del kinkajú / tití). */
export const FlorGrande: React.FC = () => (
  <group>
    {Array.from({length: 6}, (_, k) => (
      <P key={k} geo={esf(0.05, 14)} color="#ff7aa8" position={[Math.cos((k / 6) * Math.PI * 2) * 0.05, 0, Math.sin((k / 6) * Math.PI * 2) * 0.05]} scale={[1.2, 0.35, 0.8]} rotation={[0, -(k / 6) * Math.PI * 2, 0]} />
    ))}
    <P geo={esf(0.03, 14)} color="#ffd23a" position={[0, 0.01, 0]} />
    <P geo={capsula(0.008, 0.3)} color="#4f7a34" position={[0, -0.16, 0]} />
  </group>
);
/** Colmena colgando. */
export const Colmena: React.FC = () => (
  <group>
    <P geo={capsula(0.006, 0.1)} color="#5a3a22" position={[0, 0.1, 0]} />
    {[0, 1, 2, 3].map((k) => (
      <P key={k} geo={esf(0.09 - k * 0.012, 20)} color={k % 2 ? '#f2b640' : '#e8a630'} position={[0, -k * 0.055, 0]} scale={[1, 0.55, 1]} />
    ))}
    <mesh position={[0, -0.07, 0.072]}>
      <circleGeometry args={[0.018, 14]} />
      <meshBasicMaterial color="#3a2410" />
    </mesh>
  </group>
);

/** Árbol principal con rama larga, hueco y lianas. */
const ArbolPrincipal: React.FC = () => {
  const geoRama = G('ramaPrincipal', () =>
    tuboAhusado(
      [new THREE.Vector3(...RAMA_A).sub(new THREE.Vector3(SEL, 0, 0)), new THREE.Vector3(lerp(RAMA_A[0], RAMA_B[0], 0.5) - SEL, lerp(RAMA_A[1], RAMA_B[1], 0.5) - 0.02, RAMA_A[2]), new THREE.Vector3(...RAMA_B).sub(new THREE.Vector3(SEL, 0, 0))],
      (u) => lerp(RAMA_R * 1.15, RAMA_R * 0.75, u),
      30,
      14,
    ),
  );
  return (
    <group>
      <group position={[0, 0, -0.6]}>
        <Tronco h={3.6} r0={0.22} />
        {/* raíces */}
        {[0, 1, 2, 3].map((k) => (
          <P key={k} geo={capsula(0.06, 0.25)} color={MADERA} position={[Math.cos(k * 1.6) * 0.22, 0.05, Math.sin(k * 1.6) * 0.22]} rotation={[Math.sin(k * 1.6) * 1.2, 0, -Math.cos(k * 1.6) * 1.2]} />
        ))}
        {/* hueco */}
        <mesh position={[0, 1.05, 0.188]}>
          <circleGeometry args={[0.11, 28]} />
          <meshBasicMaterial color="#2e1c12" />
        </mesh>
        <P geo={G('bordeHueco', () => new THREE.TorusGeometry(0.115, 0.018, 10, 32))} color="#8a6040" position={[0, 1.05, 0.19]} scale={[1, 1.15, 0.35]} />
        <group position={[0, 3.7, 0]}>
          <Copa r0={0.8} i={1} />
        </group>
        {/* rama alta al otro lado */}
        <P geo={capsula(0.045, 1.0)} color={MADERA} position={[-0.5, 2.5, 0]} rotation={[0, 0, 1.2]} />
        <group position={[-1.0, 2.8, 0]}>
          <Copa r0={0.5} i={4} />
        </group>
      </group>
      <P geo={geoRama} color={MADERA} />
      {/* hojitas en la punta de la rama */}
      {Array.from({length: 6}, (_, k) => (
        <group key={k} position={[RAMA_B[0] - SEL - 0.05 + k * 0.03, RAMA_B[1] + 0.02, RAMA_B[2] + (k % 2 ? 0.05 : -0.05)]} rotation={[k, k * 1.3, 0.3]}>
          <Hoja s={0.9} color={HOJAS[k % 4]} />
        </group>
      ))}
      {[0.35, 1.0, 1.45].map((x, i) => (
        <group key={i} position={[x, 3.0 - i * 0.2, -0.45 + i * 0.1]}>
          <Liana largo={1.1 + i * 0.3} i={i} />
        </group>
      ))}
    </group>
  );
};

/** Selva: árbol principal + árboles de fondo + helechos. noche apaga el cielo y prende luciérnagas. */
export const Selva: React.FC<{t: number; noche?: number; flor?: number; colmena?: number}> = ({t, noche = 0, flor = 1, colmena = 1}) => (
  <group>
    <group position={[SEL, 0, 0]}>
      <Plano w={30} h={20} tex={texSuelo()} rotation={[-Math.PI / 2, 0, 0]} />
      <ArbolPrincipal />
      {/* árboles de fondo */}
      {[
        [-1.8, -2.2, 3.4, 0.25],
        [1.0, -3.0, 4.0, 0.3],
        [2.6, -1.8, 3.2, 0.2],
        [-3.2, -1.0, 3.0, 0.2],
        [3.6, -3.6, 3.8, 0.28],
        [-0.6, -4.2, 4.2, 0.3],
        [2.0, 0.6, 3.0, 0.18],
      ].map(([x, z, h, rr], i) => (
        <group key={i} position={[x, 0, z]}>
          <Tronco h={h} r0={rr} color={i % 2 ? '#6e4a30' : '#80583a'} />
          <group position={[0, h + 0.1, 0]}>
            <Copa r0={0.9 + rnd(i) * 0.4} i={i + 2} />
          </group>
        </group>
      ))}
      {Array.from({length: 14}, (_, i) => (
        <group key={i} position={[(rnd(i) - 0.5) * 7, 0, -0.2 - rnd(i + 9) * 3.2]} scale={0.9 + rnd(i + 4) * 0.8}>
          <Helecho i={i} />
        </group>
      ))}
      {Array.from({length: 6}, (_, i) => (
        <P key={i} geo={esf(0.35, 18)} color={HOJAS[i % 4]} position={[-3 + i * 1.2, 0.15, -1.6 - (i % 2) * 0.6]} scale={[1.4, 0.7, 1]} />
      ))}
    </group>
    {flor > 0.01 && (
      <group position={FLOR} scale={flor}>
        <FlorGrande />
      </group>
    )}
    {colmena > 0.01 && (
      <group position={COLMENA} scale={colmena}>
        <Colmena />
      </group>
    )}
    {noche > 0.5 && (
      <>
        <mesh position={[SEL + 3, 6, -14]}>
          <circleGeometry args={[0.9, 40]} />
          <meshBasicMaterial color="#fff4d0" toneMapped={false} />
        </mesh>
        {Array.from({length: 10}, (_, i) => (
          <Sprite key={i} tex={texEstrella()} pos={[SEL - 1.5 + rnd(i) * 3.5, 0.6 + rnd(i + 3) * 2 + Math.sin(t * 1.5 + i) * 0.08, -0.4 - rnd(i + 6) * 2]} escala={[0.05, 0.05]} o={0.5 + 0.5 * Math.sin(t * 3 + i * 2)} rot={i} />
        ))}
      </>
    )}
  </group>
);

/** Estructura para trepar dentro de casa: postes, ramas, cuerdas y plataformas. */
export const Trepador: React.FC = () => (
  <group>
    {[
      [-0.45, -0.2],
      [0.45, 0.1],
    ].map(([x, z], i) => (
      <P key={i} geo={cil(0.05, 0.06, 2.3, 14)} color="#8a6040" position={[x, 1.15, z]} />
    ))}
    <P geo={capsula(0.035, 1.0)} color="#7a5236" position={[0, 1.5, -0.05]} rotation={[0.2, 0, Math.PI / 2 - 0.25]} />
    <P geo={capsula(0.035, 0.9)} color="#7a5236" position={[0, 0.95, -0.05]} rotation={[-0.2, 0, Math.PI / 2 + 0.2]} />
    {[
      [-0.45, 2.0, -0.2],
      [0.45, 1.25, 0.1],
    ].map(([x, y, z], i) => (
      <P key={i} geo={cajaR(0.42, 0.04, 0.42, 0.015)} color="#c89463" position={[x, y, z]} />
    ))}
    {[-0.15, 0.15].map((x, i) => (
      <P
        key={i}
        geo={G(`cuerda|${i}`, () => tuboAhusado(Array.from({length: 5}, (_, k) => new THREE.Vector3(Math.sin(k * 1.4 + i) * 0.03, -k * 0.22, 0)), () => 0.012, 24, 8))}
        color="#d9c08a"
        position={[x, 2.05, 0.15]}
      />
    ))}
  </group>
);
