// Tío Claudio vestido según el viaje (tanda 31–38): Colombia y Costa Rica.
import React from 'react';
import * as THREE from 'three';
import {G, P, canvasTex, cil, esf, lerp} from './kit';
import {cajaR, capsula, toro} from './acabado';

export type PoseTio = {
  t: number;
  anda: number;
  brazos: number; // 1 = sostiene algo adelante con los dos brazos
  saluda: number;
  toca?: number; // brazo derecho estirado hacia adelante (bajo)
  apunta?: number; // brazo derecho estirado hacia adelante (alto)
  susto?: number;
  canas?: number; // 0..1 envejece: pelo blanco, bigote blanco, anteojos
  sonrie?: number;
};

const PIEL = '#f0b694';

let _wayuu: THREE.CanvasTexture | null = null;
/** Franjas de colores de la mochila wayuu. */
const texWayuu = () =>
  (_wayuu ??= canvasTex(128, 128, (g) => {
    const c = ['#e0302a', '#f6d32a', '#1f6fd6', '#2a9a4a', '#f08a3a', '#7a3aa8'];
    for (let i = 0; i < 8; i++) {
      g.fillStyle = c[i % c.length];
      g.fillRect(0, i * 16, 128, 16);
      g.fillStyle = '#ffffff';
      for (let k = 0; k < 8; k++) {
        g.beginPath();
        g.moveTo(k * 16, i * 16 + 8);
        g.lineTo(k * 16 + 8, i * 16 + 2);
        g.lineTo(k * 16 + 16, i * 16 + 8);
        g.lineTo(k * 16 + 8, i * 16 + 14);
        g.closePath();
        if ((i + k) % 2 === 0) g.fill();
      }
    }
  }));
let _vueltiao: THREE.CanvasTexture | null = null;
/** Trenzado blanco y negro del sombrero vueltiao (anillos concéntricos). */
const texVueltiao = () =>
  (_vueltiao ??= canvasTex(256, 32, (g) => {
    g.fillStyle = '#f2e8cc';
    g.fillRect(0, 0, 256, 32);
    g.fillStyle = '#1e1a18';
    for (let i = 0; i < 16; i++) {
      if (i % 3 === 0) g.fillRect(0, i * 2, 256, 2);
      for (let k = 0; k < 16; k++) if ((k + i) % 4 === 0) g.fillRect(k * 16, i * 2, 6, 2);
    }
  }));
const geoAla = G('alaVueltiao', () => {
  const g = new THREE.RingGeometry(0.2, 0.58, 48, 6);
  g.rotateX(-Math.PI / 2);
  const uv = g.getAttribute('uv');
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const rr = Math.hypot(p.getX(i), p.getZ(i));
    uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) / Math.PI, (rr - 0.2) / 0.38);
  }
  return g;
});

/** Cuerpo común del tío; `ropa` dibuja camisa, sombrero y accesorios. */
const TioBase: React.FC<
  PoseTio & {
    camisa: string;
    manga: string;
    pantalon: string;
    zapato: string;
    corto?: boolean;
    cabeza?: React.ReactNode;
    torso?: React.ReactNode;
  }
> = ({t, anda, brazos, saluda, toca = 0, apunta = 0, susto = 0, canas = 0, camisa, manga, pantalon, zapato, corto, cabeza, torso}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const resp = Math.sin(t * 2.2) * 0.008;
  const pelo = new THREE.Color('#4b3326').lerp(new THREE.Color('#e8e6e0'), canas).getStyle();
  const encorva = canas * 0.12;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          {corto ? (
            <>
              <P geo={capsula(0.11, 0.26)} color={pantalon} position={[0, -0.18, 0]} />
              <P geo={capsula(0.07, 0.36)} color={PIEL} position={[0, -0.58, 0]} />
            </>
          ) : (
            <P geo={capsula(0.1, 0.66)} color={pantalon} position={[0, -0.43, 0]} />
          )}
          <P geo={cajaR(0.19, 0.12, 0.34, 0.05)} color={zapato} position={[0, -0.88, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]} rotation={[encorva, 0, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={camisa} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.3, 0.045)} color="#5a3e2a" position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} />
        {torso}
        {[-1, 1].map((s) => {
          let ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          let oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          if (s > 0) {
            ox = lerp(ox, -1.05, toca);
            oz = lerp(oz, 0.12, toca);
            ox = lerp(ox, -1.75, apunta);
            oz = lerp(oz, 0.1, apunta);
          }
          ox -= susto * 0.5;
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s + susto * s * 0.5]}>
              <P geo={capsula(0.09, 0.18)} color={manga} position={[0, -0.12, 0]} />
              <P geo={capsula(0.065, 0.34)} color={PIEL} position={[0, -0.46, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        <group position={[0, 2.04, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          {/* patillas (se ponen blancas con los años) */}
          {[-1, 1].map((s) => (
            <P key={`pt${s}`} geo={esf(0.09, 14)} color={pelo} position={[s * 0.25, 0.1, -0.08]} scale={[0.5, 1, 1.2]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color={pelo} position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + susto * 0.35, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} scale={[1 - susto * 0.3, 1 - susto * 0.3, 1]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color={pelo} position={[s * 0.1, 0.15 + susto * 0.05, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {canas > 0.5 && (
            <group>
              {[-1, 1].map((s) => (
                <P key={`l${s}`} geo={toro(0.055, 0.008)} color="#3a332c" position={[s * 0.1, 0.07, 0.3]} linea={0} silueta={0.5} />
              ))}
              <P geo={capsula(0.006, 0.06)} color="#3a332c" position={[0, 0.075, 0.31]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0} />
            </group>
          )}
          {cabeza}
        </group>
      </group>
    </group>
  );
};

/** Tío de vuelta de Colombia: guayabera blanca, sombrero vueltiao y mochila wayuu cruzada. */
export const TioColombia: React.FC<PoseTio & {mochila?: boolean}> = ({mochila = true, ...p}) => (
  <TioBase
    {...p}
    camisa="#f6f2e6"
    manga="#f6f2e6"
    pantalon="#d8c8a4"
    zapato="#6a4a32"
    corto
    torso={
      <>
        {/* pliegues de guayabera */}
        {[-1, 1].map((s) =>
          [0, 1].map((k) => <P key={`${s}${k}`} geo={capsula(0.008, 0.36)} color="#e4dccb" position={[s * (0.1 + k * 0.06), 1.38, 0.262 - k * 0.02]} linea={0} silueta={0} />),
        )}
        {[1.6, 1.48, 1.36, 1.24].map((y, i) => (
          <P key={i} geo={esf(0.016, 10)} color="#c8b890" position={[0, y, 0.27]} linea={0} silueta={0} />
        ))}
        {mochila && (
          <>
            {/* correa cruzada */}
            <P geo={capsula(0.025, 0.85, 6)} color="#e0302a" mapa={texWayuu()} position={[0.02, 1.42, 0.0]} rotation={[0, 0, 0.72]} scale={[1, 1, 1.32]} />
            <group position={[-0.34, 1.0, 0.08]}>
              <P geo={cil(0.13, 0.12, 0.26, 24)} color="#ffffff" mapa={texWayuu()} />
              <P geo={cil(0.135, 0.135, 0.03, 24)} color="#1f6fd6" position={[0, 0.13, 0]} />
              {[0, 1, 2].map((k) => (
                <P key={k} geo={capsula(0.01, 0.08, 6)} color={['#e0302a', '#f6d32a', '#2a9a4a'][k]} position={[-0.05 + k * 0.05, -0.18, 0.1]} linea={0} silueta={0.6} />
              ))}
            </group>
          </>
        )}
      </>
    }
    cabeza={
      <group position={[0, 0.16, 0]} rotation={[0.06, 0, 0]}>
        <mesh geometry={geoAla} castShadow>
          <meshToonMaterial map={texVueltiao()} side={THREE.DoubleSide} color="#ffffff" />
        </mesh>
        <P geo={toro(0.58, 0.012)} color="#1e1a18" linea={0} silueta={0.8} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={cil(0.2, 0.26, 0.24, 36)} color="#ffffff" mapa={texVueltiao()} position={[0, 0.12, 0]} />
        <P geo={esf(0.2, 24)} color="#f2e8cc" position={[0, 0.23, 0]} scale={[1, 0.3, 1]} />
      </group>
    }
  />
);

/** Tío de vuelta de Costa Rica: camisa de explorador verde oliva, binoculares, pañuelo y sombrero de ala. */
export const TioCostaRica: React.FC<PoseTio> = (p) => (
  <TioBase
    {...p}
    camisa="#8a9a5a"
    manga="#8a9a5a"
    pantalon="#d2b98a"
    zapato="#5a3e2a"
    corto
    torso={
      <>
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.15, 0.15, 0.035, 0.02)} color="#7a8a4a" position={[s * 0.15, 1.48, 0.245]} rotation={[0, s * 0.35, 0]} />
        ))}
        {[-1, 1].map((s) => (
          <P key={`b${s}`} geo={cajaR(0.17, 0.035, 0.04, 0.01)} color="#6a7a3a" position={[s * 0.15, 1.56, 0.255]} rotation={[0, s * 0.35, 0]} linea={0} />
        ))}
        {/* pañuelo rojo al cuello */}
        <P geo={toro(0.17, 0.04)} color="#d8402e" position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={G('panuelo', () => new THREE.ConeGeometry(0.08, 0.14, 3))} color="#d8402e" position={[0, 1.65, 0.2]} rotation={[Math.PI, 0, 0]} />
        {/* binoculares */}
        <group position={[0, 1.3, 0.28]}>
          {[-1, 1].map((s) => (
            <P key={s} geo={cil(0.045, 0.05, 0.14, 16)} color="#2a2c30" position={[s * 0.05, 0, 0]} />
          ))}
          <P geo={cajaR(0.06, 0.05, 0.05, 0.01)} color="#3a3c40" />
        </group>
        <P geo={capsula(0.01, 0.5, 6)} color="#2a2c30" position={[-0.16, 1.55, 0.17]} rotation={[0.2, 0, -0.5]} linea={0} />
        <P geo={capsula(0.01, 0.5, 6)} color="#2a2c30" position={[0.16, 1.55, 0.17]} rotation={[0.2, 0, 0.5]} linea={0} />
      </>
    }
    cabeza={
      <group>
        <P geo={cil(0.48, 0.5, 0.025, 48)} color="#5a6a3a" position={[0, 0.18, 0]} rotation={[0.06, 0, 0]} />
        <P geo={esf(0.27, 32)} color="#6a7a44" position={[0, 0.2, 0]} scale={[1, 0.8, 1]} />
        <P geo={toro(0.262, 0.03)} color="#3a2a1a" position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
      </group>
    }
  />
);
