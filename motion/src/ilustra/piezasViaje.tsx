// Piezas de la tanda 31–38 (oso hormiguero, puercoespín):
//  - TioViaje: el tío vestido según el viaje (norte de Argentina: poncho salteño y sombrero; Tanzania: ropa de safari).
//  - Perro y Jaguar sencillos.
//  - Efectos 2D extra: Globo, Contador, Reloj, Ondas, Auch, Tacha.
import React from 'react';
import * as THREE from 'three';
import {G, P, cil, cl, esf, lerp, rnd} from './kit';
import {cajaR, capsula, toro} from './acabado';
import {FUENTE} from '../serie/tema';

// ---------- tío vestido para el viaje ----------
export type Traje = 'norte' | 'safari';
const G_GORRA = new THREE.SphereGeometry(0.305, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
export const TioViaje: React.FC<{
  t: number;
  traje: Traje;
  anda: number;
  brazos: number;
  saluda: number;
  toca?: number;
  susto?: number;
  cubre?: number;
  corre?: number;
}> = ({t, traje, anda, brazos, saluda, toca = 0, susto = 0, cubre = 0, corre = 0}) => {
  const vel = 9 + corre * 6;
  const paso = Math.sin(t * vel) * (0.5 + corre * 0.3) * anda;
  const PIEL = '#f0b694';
  const norte = traje === 'norte';
  const CAMISA = norte ? '#f4efe4' : '#c9b07c';
  const PANT = norte ? '#6a5a4a' : '#b89a64';
  const BOTA = norte ? '#5a3a24' : '#6a4a30';
  const resp = Math.sin(t * 2.2) * 0.008 + (corre ? Math.abs(Math.sin(t * vel)) * 0.04 : 0);
  return (
    <group rotation={[corre * 0.15, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          {norte ? (
            <P geo={capsula(0.11, 0.62)} color={PANT} position={[0, -0.4, 0]} />
          ) : (
            <>
              <P geo={capsula(0.115, 0.2)} color={PANT} position={[0, -0.15, 0]} />
              <P geo={capsula(0.07, 0.3)} color={PIEL} position={[0, -0.52, 0]} />
              <P geo={capsula(0.078, 0.12)} color="#ece6d6" position={[0, -0.76, 0]} />
            </>
          )}
          <P geo={cajaR(0.19, 0.16, 0.33, 0.05)} color={BOTA} position={[0, -0.88, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={CAMISA} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {norte ? (
          <>
            {/* poncho salteño: rojo con guarda negra */}
            <P geo={cil(0.36, 0.58, 0.55, 32)} color="#b8262a" position={[0, 1.5, 0]} scale={[1, 1, 0.78]} />
            <P geo={cil(0.585, 0.6, 0.09, 32)} color="#1c1a1e" position={[0, 1.24, 0]} scale={[1, 1, 0.78]} linea={0} />
            <P geo={toro(0.36, 0.035)} color="#1c1a1e" position={[0, 1.77, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.78, 1]} linea={0} />
            {Array.from({length: 7}, (_, i) => (
              <P key={i} geo={capsula(0.012, 0.06, 4)} color="#1c1a1e" position={[(i - 3) * 0.075, 1.17, 0.46]} linea={0} silueta={0.4} />
            ))}
          </>
        ) : (
          <>
            {/* camisa safari: bolsillos, pañuelo y binoculares */}
            {[-1, 1].map((s) => (
              <P key={s} geo={cajaR(0.13, 0.13, 0.03, 0.02)} color="#b89c64" position={[s * 0.13, 1.55, 0.265]} />
            ))}
            <P geo={toro(0.17, 0.045)} color="#d8442e" position={[0, 1.76, 0]} rotation={[Math.PI / 2, 0, 0]} />
            <P geo={G('panuelo', () => new THREE.ConeGeometry(0.08, 0.14, 3))} color="#d8442e" position={[0, 1.68, 0.17]} rotation={[Math.PI, 0, 0]} scale={[1, 1, 0.4]} />
            <P geo={capsula(0.012, 0.5, 4)} color="#3a2a20" position={[0, 1.55, 0.24]} rotation={[0, 0, 0]} scale={[1, 1, 1]} linea={0} />
            {[-1, 1].map((s) => (
              <P key={`b${s}`} geo={cil(0.045, 0.05, 0.13, 14)} color="#26282e" position={[s * 0.05, 1.36, 0.3]} rotation={[Math.PI / 2, 0, 0]} />
            ))}
            <P geo={cajaR(0.62, 0.07, 0.56, 0.03)} color="#7a5a36" position={[0, 1.0, 0]} scale={[1, 1, 0.9]} />
          </>
        )}
        {[-1, 1].map((s) => {
          const tapa = cubre * (1 - (s > 0 ? saluda : 0));
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * Math.max(brazos, s > 0 ? toca : 0) - (s > 0 ? toca * 0.2 : 0) - tapa * 2.2 + (corre ? Math.sin(t * vel) * s * 0.8 : 0);
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos) - tapa * 0.45;
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.16)} color={norte ? '#b8262a' : CAMISA} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={norte ? CAMISA : PIEL} position={[0, -0.45, 0]} />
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
          {/* bigote o boca */}
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {susto > 0.3 && <P geo={esf(0.04, 12)} color="#5a2a24" position={[0, -0.17, 0.262]} scale={[1, 1.2, 0.5]} linea={0} silueta={0.6} />}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + susto * 0.35, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} scale={1 - susto * 0.25} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + susto * 0.05, 0.27]} rotation={[0, 0, Math.PI / 2 + s * (0.15 - susto * 0.35)]} linea={0} silueta={0} />
            </group>
          ))}
          {norte ? (
            <>
              {/* sombrero de ala ancha */}
              <P geo={cil(0.5, 0.5, 0.03, 40)} color="#3a2a22" position={[0, 0.17, 0]} rotation={[0.08, 0, 0]} />
              <P geo={cil(0.22, 0.26, 0.2, 32)} color="#3a2a22" position={[0, 0.28, -0.01]} />
              <P geo={cil(0.262, 0.262, 0.05, 32)} color="#b8262a" position={[0, 0.21, -0.01]} linea={0} />
            </>
          ) : (
            <>
              {/* salacot de safari */}
              <P geo={G_GORRA} color="#e2d2a8" position={[0, 0.14, 0]} scale={[1.05, 1.05, 1.05]} />
              <P geo={cil(0.46, 0.46, 0.025, 40)} color="#e2d2a8" position={[0, 0.15, 0.02]} rotation={[0.1, 0, 0]} />
              <P geo={cil(0.322, 0.322, 0.045, 32)} color="#7a5a36" position={[0, 0.19, 0]} linea={0} />
            </>
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- perro ----------
const PERRO = '#d8a464';
const PERRO2 = '#f4e6cc';
/** Perro mediano (mira a +X, patas en y=0, largo ~0.75). */
export const Perro: React.FC<{t: number; anda?: number; olfatea?: number; susto?: number; pinchado?: number; venda?: boolean; cola?: number; corre?: number; gime?: number}> = ({
  t,
  anda = 0,
  olfatea = 0,
  susto = 0,
  pinchado = 0,
  venda = false,
  cola = 1,
  corre = 0,
  gime = 0,
}) => {
  const vel = 12 + corre * 8;
  const paso = (f: number) => Math.sin(t * vel + f) * 0.55 * Math.max(anda, corre);
  const cab = olfatea * Math.sin(t * 9) * 0.06 - olfatea * 0.3 + susto * 0.25 + gime * Math.sin(t * 20) * 0.05;
  const salto = corre * Math.abs(Math.sin(t * vel)) * 0.04;
  return (
    <group position={[0, salto, 0]}>
      {[
        [0.22, 0],
        [-0.2, 1.4],
      ].map(([x, f]) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.3, s * 0.09]} rotation={[0, 0, paso(f + (s > 0 ? Math.PI : 0))]}>
            <P geo={capsula(0.045, 0.2, 10)} color={PERRO} position={[0, -0.14, 0]} />
            <P geo={esf(0.05, 10)} color={PERRO2} position={[0.02, -0.27, 0]} scale={[1.3, 0.6, 1]} />
          </group>
        )),
      )}
      <P geo={capsula(0.15, 0.36, 20)} color={PERRO} position={[0, 0.38, 0]} rotation={[0, 0, Math.PI / 2]} />
      <P geo={esf(0.12, 16)} color={PERRO2} position={[0.2, 0.33, 0]} scale={[1, 0.9, 0.9]} />
      {/* cola */}
      <group position={[-0.32, 0.45, 0]} rotation={[Math.sin(t * 14) * 0.6 * cola, 0, 0.8 - susto * 1.6]}>
        <P geo={capsula(0.03, 0.18, 8)} color={PERRO} position={[0, 0.1, 0]} />
      </group>
      {/* cabeza */}
      <group position={[0.34, 0.56, 0]} rotation={[0, 0, -cab]}>
        <P geo={esf(0.13, 20)} color={PERRO} scale={[1.05, 1, 0.95]} />
        <P geo={capsula(0.065, 0.1, 12)} color={PERRO2} position={[0.14, -0.04, 0]} rotation={[0, 0, Math.PI / 2]} />
        <P geo={esf(0.03, 10)} color="#1c1614" position={[0.25, -0.02, 0]} linea={0} silueta={0.5} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.022, 10)} color="#1c1614" position={[0.09, 0.05, s * 0.07]} scale={[1, 1 + susto * 0.4, 1]} linea={0} silueta={0} />
            <group position={[-0.02, 0.09, s * 0.1]} rotation={[s * (0.5 + susto * 0.6), 0, 0.4 + susto * 0.6]}>
              <P geo={esf(0.07, 12)} color="#b07a44" position={[0, -0.06, 0]} scale={[0.6, 1.2, 0.3]} />
            </group>
          </group>
        ))}
        {pinchado > 0.01 &&
          [0, 1, 2, 3, 4].map((i) => (
            <group key={i} position={[0.17 + (i % 3) * 0.02, -0.05 + (i % 3) * 0.035, (i - 2) * 0.03]} rotation={[(i - 2) * 0.35, (i - 2) * 0.25, 0.1 + (i % 3) * 0.3]} scale={pinchado * 1.5}>
              <P geo={cil(0.006, 0.006, 0.16, 6)} color="#1e1a18" position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.6} />
              <P geo={cil(0.006, 0.006, 0.05, 6)} color="#f4f0e6" position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0.6} />
            </group>
          ))}
        {venda && <P geo={toro(0.07, 0.02)} color="#ffffff" position={[0.15, -0.04, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.85, 1]} />}
        <P geo={G('collar', () => new THREE.TorusGeometry(0.1, 0.018, 8, 24))} color="#d8402e" position={[-0.08, -0.08, 0]} rotation={[0, Math.PI / 2, 0.5]} linea={0} />
      </group>
    </group>
  );
};

export const Hueso: React.FC<{mordido?: number}> = ({mordido = 0}) => (
  <group>
    <P geo={cil(0.018, 0.018, 0.2 - mordido * 0.04, 10)} color="#f2ead6" rotation={[0, 0, Math.PI / 2]} position={[mordido * 0.02, 0, 0]} />
    {[-1, 1].map((s) =>
      [-1, 1].map((z) => (s < 0 || mordido < 0.6 ? <P key={`${s}${z}`} geo={esf(0.026, 10)} color="#f2ead6" position={[s * (0.1 - (s > 0 ? mordido * 0.04 : 0)), 0, z * 0.02]} /> : null)),
    )}
  </group>
);

export const CasitaPerro: React.FC = () => (
  <group>
    <P geo={cajaR(0.8, 0.55, 0.7, 0.03)} color="#d86a4a" position={[0, 0.275, 0]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.95, 0.05, 0.5, 0.02)} color="#7a4a34" position={[0, 0.7, s * 0.2]} rotation={[s * 0.75, 0, 0]} />
    ))}
    <mesh position={[0, 0.22, 0.352]}>
      <circleGeometry args={[0.17, 24]} />
      <meshBasicMaterial color="#2a1a16" />
    </mesh>
    <mesh position={[0, 0.14, 0.352]}>
      <planeGeometry args={[0.34, 0.16]} />
      <meshBasicMaterial color="#2a1a16" />
    </mesh>
  </group>
);

// ---------- jaguar ----------
const JAG = '#e8a84a';
/** Jaguar (mira a +X, patas en y=0, largo ~1.1). */
export const Jaguar: React.FC<{t: number; anda?: number; agazapa?: number; ruge?: number}> = ({t, anda = 0, agazapa = 0, ruge = 0}) => {
  const paso = (f: number) => Math.sin(t * 10 + f) * 0.5 * anda;
  const baja = agazapa * 0.1;
  return (
    <group>
      {[
        [0.3, 0],
        [-0.3, 1.4],
      ].map(([x, f]) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.36 - baja, s * 0.11]} rotation={[0, 0, paso(f + (s > 0 ? Math.PI : 0))]}>
            <P geo={capsula(0.06, 0.24 - baja, 10)} color={JAG} position={[0, -0.16 + baja / 2, 0]} />
            <P geo={esf(0.065, 10)} color="#f4e0b4" position={[0.02, -0.33 + baja, 0]} scale={[1.3, 0.6, 1]} />
          </group>
        )),
      )}
      <P geo={capsula(0.18, 0.55, 20)} color={JAG} position={[0, 0.46 - baja, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.95]} />
      {Array.from({length: 18}, (_, i) => (
        <P key={i} geo={toro(0.025, 0.008)} color="#2a1e16" position={[-0.4 + (i % 6) * 0.16, 0.46 - baja + (Math.floor(i / 6) - 1) * 0.11, (i % 2 ? 1 : -1) * (0.17 - Math.abs(Math.floor(i / 6) - 1) * 0.04)]} rotation={[0, 0, 0]} linea={0} silueta={0} sombra={false} />
      ))}
      <group position={[-0.5, 0.5 - baja, 0]} rotation={[Math.sin(t * 3) * 0.3, 0, 2.2]}>
        <P geo={capsula(0.035, 0.45, 8)} color={JAG} position={[0, 0.25, 0]} />
        <P geo={esf(0.04, 8)} color="#2a1e16" position={[0, 0.5, 0]} />
      </group>
      <group position={[0.55, 0.6 - baja * 1.5, 0]} rotation={[0, 0, -agazapa * 0.2]}>
        <P geo={esf(0.15, 20)} color={JAG} scale={[1.05, 0.95, 1]} />
        <P geo={esf(0.08, 14)} color="#f4e0b4" position={[0.11, -0.05, 0]} scale={[1, 0.8, 1.1]} />
        <P geo={esf(0.025, 8)} color="#3a2220" position={[0.18, -0.01, 0]} linea={0} silueta={0.5} />
        {ruge > 0.1 && <P geo={esf(0.05, 10)} color="#8a2a2a" position={[0.15, -0.1, 0]} scale={[1, ruge, 1]} linea={0} silueta={0.6} />}
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={esf(0.022, 8)} color="#e8d84a" position={[0.12, 0.05, s * 0.06]} linea={0} silueta={0.5} />
            <P geo={esf(0.012, 8)} color="#16171c" position={[0.14, 0.05, s * 0.062]} linea={0} silueta={0} />
            <P geo={esf(0.05, 10)} color={JAG} position={[-0.02, 0.13, s * 0.09]} scale={[0.5, 1, 1]} />
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------- efectos 2D extra ----------
const rebote = (a: number) => (a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.25 : 1);

/** Globo con texto (dato corto) que aparece con rebote. */
export const Globo: React.FC<{t: number; t0: number; t1: number; x: number; y: number; texto: string; color?: string; fondo?: string; size?: number; rot?: number; punta?: [number, number] | null}> = ({
  t,
  t0,
  t1,
  x,
  y,
  texto,
  color = '#16171c',
  fondo = '#fffdf6',
  size = 56,
  rot = -3,
  punta,
}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const a = cl((t - t0) / 0.3);
  const o = 1 - cl((t - t1) / 0.25);
  const k = cl((t - t0 - 0.05) / 0.2);
  return (
    <>
    {punta && k > 0 && (
      <svg style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: o}}>
        <line x1={x} y1={y + 30} x2={lerp(x, punta[0], k)} y2={lerp(y + 30, punta[1], k)} stroke="#16171c" strokeWidth={14} strokeLinecap="round" />
        <line x1={x} y1={y + 30} x2={lerp(x, punta[0], k)} y2={lerp(y + 30, punta[1], k)} stroke="#ffd23a" strokeWidth={7} strokeLinecap="round" />
        {k >= 1 && <circle cx={punta[0]} cy={punta[1]} r={11} fill="#ffd23a" stroke="#16171c" strokeWidth={5} />}
      </svg>
    )}
    <div style={{position: 'absolute', left: x - 400, top: y - 50, width: 800, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{transform: `scale(${rebote(a)}) rotate(${rot}deg)`, background: fondo, color, border: '6px solid #16171c', borderRadius: 999, padding: '8px 34px', fontFamily: FUENTE, fontWeight: 900, fontSize: size, boxShadow: '0 8px 0 rgba(0,0,0,0.25)', whiteSpace: 'nowrap'}}>
        {texto}
      </div>
    </div>
    </>
  );
};

/** Lupa: círculo con un dibujo ampliado (viewBox 0 0 200 200) unido con una línea al punto que muestra. */
export const Lupa: React.FC<{t: number; t0: number; t1: number; x: number; y: number; r?: number; punta?: [number, number] | null; children: React.ReactNode}> = ({t, t0, t1, x, y, r = 190, punta, children}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const a = cl((t - t0) / 0.3);
  const o = 1 - cl((t - t1) / 0.25);
  const ang = punta ? Math.atan2(punta[1] - y, punta[0] - x) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {punta && (
        <svg style={{position: 'absolute', inset: 0, width: 1080, height: 1920}}>
          <line x1={x + Math.cos(ang) * r} y1={y + Math.sin(ang) * r} x2={punta[0]} y2={punta[1]} stroke="#16171c" strokeWidth={12} strokeLinecap="round" opacity={a} />
          <line x1={x + Math.cos(ang) * r} y1={y + Math.sin(ang) * r} x2={punta[0]} y2={punta[1]} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={a} />
          <circle cx={punta[0]} cy={punta[1]} r={34} fill="none" stroke="#ffffff" strokeWidth={6} opacity={a} />
        </svg>
      )}
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, transform: `scale(${rebote(a)})`}}>
        <svg width={r * 2} height={r * 2} viewBox="0 0 200 200">
          <defs>
            <clipPath id="lupaC">
              <circle cx={100} cy={100} r={94} />
            </clipPath>
          </defs>
          <circle cx={100} cy={100} r={94} fill="#fbf4e4" />
          <g clipPath="url(#lupaC)">{children}</g>
          <circle cx={100} cy={100} r={94} fill="none" stroke="#16171c" strokeWidth={8} />
          <circle cx={100} cy={100} r={88} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.8} />
        </svg>
      </div>
    </div>
  );
};

/** Número que sube rápido de `de` a `a` (con etiqueta debajo). */
export const Contador: React.FC<{t: number; t0: number; t1: number; dur?: number; de?: number; a: number; x: number; y: number; etiqueta: string; miles?: boolean}> = ({t, t0, t1, dur = 1.2, de = 0, a, x, y, etiqueta, miles}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const k = cl((t - t0) / dur);
  const v = Math.round(lerp(de, a, 1 - (1 - k) * (1 - k)));
  const txt = miles ? v.toLocaleString('es-AR').replace(/,/g, '.') : String(v);
  const o = (1 - cl((t - t1) / 0.25)) * cl((t - t0) / 0.15);
  const late = k >= 1 ? 1 + 0.08 * Math.exp(-(t - t0 - dur) * 6) : 1;
  return (
    <div style={{position: 'absolute', left: x - 300, top: y - 80, width: 600, textAlign: 'center', fontFamily: FUENTE, opacity: o, transform: `scale(${late})`}}>
      <div style={{fontSize: 120, fontWeight: 900, lineHeight: 1, color: '#ffd23a', WebkitTextStroke: '12px #16171c', paintOrder: 'stroke', letterSpacing: -2}}>{txt}</div>
      <div style={{fontSize: 44, fontWeight: 800, color: '#fff', WebkitTextStroke: '8px #16171c', paintOrder: 'stroke', marginTop: 4}}>{etiqueta}</div>
    </div>
  );
};

/** Reloj de pared que da una vuelta (un minuto) entre t0 y t0+dur. */
export const Reloj: React.FC<{t: number; t0: number; t1: number; dur: number; x: number; y: number; r?: number; texto?: string}> = ({t, t0, t1, dur, x, y, r = 110, texto}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const a = cl((t - t0) / 0.3);
  const o = 1 - cl((t - t1) / 0.25);
  const k = cl((t - t0) / dur);
  const ang = k * Math.PI * 2 - Math.PI / 2;
  const s = r * 2 + 30;
  return (
    <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: o, transform: `scale(${rebote(a)})`}}>
      <svg width={s} height={s}>
        <circle cx={s / 2} cy={s / 2} r={r} fill="#fffdf6" stroke="#16171c" strokeWidth={10} />
        <path d={`M${s / 2} ${s / 2} L${s / 2} ${s / 2 - r + 12} A${r - 12} ${r - 12} 0 ${k > 0.5 ? 1 : 0} 1 ${s / 2 + Math.cos(ang) * (r - 12)} ${s / 2 + Math.sin(ang) * (r - 12)} Z`} fill="#ffd23a" opacity={k > 0.002 ? 0.9 : 0} />
        {Array.from({length: 12}, (_, i) => {
          const b = (i / 12) * Math.PI * 2;
          return <line key={i} x1={s / 2 + Math.cos(b) * (r - 10)} y1={s / 2 + Math.sin(b) * (r - 10)} x2={s / 2 + Math.cos(b) * (r - 24)} y2={s / 2 + Math.sin(b) * (r - 24)} stroke="#16171c" strokeWidth={6} strokeLinecap="round" />;
        })}
        <line x1={s / 2} y1={s / 2} x2={s / 2 + Math.cos(ang) * (r - 22)} y2={s / 2 + Math.sin(ang) * (r - 22)} stroke="#d8402e" strokeWidth={9} strokeLinecap="round" />
        <circle cx={s / 2} cy={s / 2} r={10} fill="#16171c" />
      </svg>
      {texto && (
        <div style={{position: 'absolute', top: s - 6, left: -100, width: s + 200, textAlign: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: 52, color: '#fff', WebkitTextStroke: '9px #16171c', paintOrder: 'stroke'}}>{texto}</div>
      )}
    </div>
  );
};

/** Ondas de sonido (arcos que salen de un punto hacia los dos lados). */
export const Ondas: React.FC<{t: number; t0: number; t1: number; x: number; y: number; r?: number; color?: string}> = ({t, t0, t1, x, y, r = 160, color = '#ffffff'}) => {
  if (t < t0 || t > t1 + 0.4) return null;
  const o = cl((t - t0) / 0.15) * (1 - cl((t - t1) / 0.4));
  return (
    <svg style={{position: 'absolute', left: x - r * 1.6, top: y - r * 1.6, width: r * 3.2, height: r * 3.2, opacity: o}}>
      {[0, 1, 2].map((i) => {
        const u = (t * 1.8 + i / 3) % 1;
        const rr = r * (0.35 + u * 1.1);
        const c = r * 1.6;
        return [-1, 1].map((s) => {
          const a0 = s > 0 ? -0.6 : Math.PI - 0.6;
          const a1 = a0 + 1.2;
          return (
            <path
              key={`${i}${s}`}
              d={`M${c + Math.cos(a0) * rr} ${c + Math.sin(a0) * rr} A${rr} ${rr} 0 0 1 ${c + Math.cos(a1) * rr} ${c + Math.sin(a1) * rr}`}
              fill="none"
              stroke={color}
              strokeWidth={12 * (1 - u) + 3}
              strokeLinecap="round"
              opacity={1 - u}
              style={{filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.6))'}}
            />
          );
        });
      })}
    </svg>
  );
};

/** Texto de historieta con estallido (¡AUCH!, ¡CRACK!). */
export const Auch: React.FC<{t: number; t0: number; t1: number; x: number; y: number; texto: string; color?: string; size?: number}> = ({t, t0, t1, x, y, texto, color = '#ffd23a', size = 110}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const a = cl((t - t0) / 0.25);
  const o = 1 - cl((t - t1) / 0.2);
  const tiembla = Math.sin(t * 60) * 3 * (1 - a);
  const n = 12;
  const R = size * 2.0;
  const pts = Array.from({length: n * 2}, (_, i) => {
    const rr = i % 2 ? R * 0.62 : R * (0.95 + rnd(i) * 0.15);
    const b = (i / (n * 2)) * Math.PI * 2;
    return `${R * 1.2 + Math.cos(b) * rr},${R * 0.8 + Math.sin(b) * rr * 0.62}`;
  }).join(' ');
  return (
    <div style={{position: 'absolute', left: x - R * 1.2, top: y - R * 0.8, width: R * 2.4, height: R * 1.6, opacity: o, transform: `scale(${rebote(a)}) rotate(${-6 + tiembla}deg)`}}>
      <svg width={R * 2.4} height={R * 1.6} style={{position: 'absolute', inset: 0}}>
        <polygon points={pts} fill="#ffffff" stroke="#16171c" strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: size, color, WebkitTextStroke: '12px #16171c', paintOrder: 'stroke', letterSpacing: -1}}>{texto}</div>
    </div>
  );
};

/** Tacha roja (X) sobre un punto: "no". */
export const Tacha: React.FC<{t: number; t0: number; t1: number; x: number; y: number; r?: number}> = ({t, t0, t1, x, y, r = 110}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const a = cl((t - t0) / 0.3);
  const o = 1 - cl((t - t1) / 0.2);
  const l1 = cl(a * 2);
  const l2 = cl(a * 2 - 1);
  return (
    <svg style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: o, overflow: 'visible'}}>
      {[
        [l1, 0.15, 0.15, 0.85, 0.85],
        [l2, 0.85, 0.15, 0.15, 0.85],
      ].map(([k, x1, y1, x2, y2], i) =>
        k > 0 ? (
          <g key={i}>
            <line x1={x1 * r * 2} y1={y1 * r * 2} x2={lerp(x1, x2, k) * r * 2} y2={lerp(y1, y2, k) * r * 2} stroke="#ffffff" strokeWidth={34} strokeLinecap="round" />
            <line x1={x1 * r * 2} y1={y1 * r * 2} x2={lerp(x1, x2, k) * r * 2} y2={lerp(y1, y2, k) * r * 2} stroke="#d8302a" strokeWidth={20} strokeLinecap="round" />
          </g>
        ) : null,
      )}
    </svg>
  );
};

// ---------- encuadre automático (pantalla vertical) ----------
export type V3 = [number, number, number];
export type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
/** Igual que `tele` de Fenec: aleja la cámara y cierra el lente. */
export const teleK = (c: Cam, k: number): Cam => {
  const d = c.pos.clone().sub(c.obj);
  const fov = (2 * Math.atan(Math.tan(((c.fov / 2) * Math.PI) / 180) / k) * 180) / Math.PI;
  return {pos: c.obj.clone().add(d.multiplyScalar(k)), obj: c.obj, fov};
};
/**
 * Cámara que deja todos los `puntos` dentro de la pantalla vertical, mirando desde el acimut `az` y la elevación `el`.
 * La zona útil va de `yhi` (arriba) a `ylo` (abajo) en coordenadas normalizadas: por defecto deja libre la parte de abajo (rótulo y subtítulo).
 * Devuelve la cámara SIN tele (se le aplica `tele(cam, k)` después, como en el resto de la serie).
 */
export const encuadrar = (puntos: V3[], az: number, el: number, fov: number, o: {k?: number; xlim?: number; ylo?: number; yhi?: number; aspecto?: number; minD?: number} = {}): Cam => {
  const {k = 1.9, xlim = 0.84, ylo = -0.28, yhi = 0.62, aspecto = 1080 / 1920, minD = 0.5} = o;
  const n = puntos.length;
  const c = new THREE.Vector3();
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  for (const p of puntos) {
    lo.min(new THREE.Vector3(...p));
    hi.max(new THREE.Vector3(...p));
  }
  c.addVectors(lo, hi).multiplyScalar(0.5);
  const atras = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const adelante = atras.clone().negate();
  const der = new THREE.Vector3().crossVectors(adelante, new THREE.Vector3(0, 1, 0)).normalize();
  const arriba = new THREE.Vector3().crossVectors(der, adelante).normalize();
  const fovE = (2 * Math.atan(Math.tan(((fov / 2) * Math.PI) / 180) / k) * 180) / Math.PI;
  const tV = Math.tan(((fovE / 2) * Math.PI) / 180);
  const tH = tV * aspecto;
  const medir = (D: number) => {
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(...puntos[i]).sub(c);
      const prof = D + v.dot(adelante);
      if (prof < 0.05) return null;
      const x = v.dot(der) / (prof * tH);
      const y = v.dot(arriba) / (prof * tV);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    return {x0, x1, y0, y1};
  };
  let a = minD * k;
  let b = 80;
  for (let it = 0; it < 40; it++) {
    const D = (a + b) / 2;
    const m = medir(D);
    const cabe = m && (m.x1 - m.x0) / 2 <= xlim && m.y1 - m.y0 <= yhi - ylo;
    if (cabe) b = D;
    else a = D;
  }
  const D = b;
  const m = medir(D)!;
  const obj = c
    .clone()
    .add(der.clone().multiplyScalar(((m.x0 + m.x1) / 2) * D * tH))
    .sub(arriba.clone().multiplyScalar(((yhi + ylo) / 2 - (m.y0 + m.y1) / 2) * D * tV));
  return {pos: obj.clone().add(atras.clone().multiplyScalar(D / k)), obj, fov};
};
/** Pose (para poseCamara) a partir de un encuadre. */
export const poseDe = (t: number, c: Cam): [number, V3, V3, number] => [t, [c.pos.x, c.pos.y, c.pos.z], [c.obj.x, c.obj.y, c.obj.z], c.fov];
/** Proyección a la pantalla 1080x1920 (con el mismo tele que el render). */
export const proyectar = (c: Cam, v: V3, k = 1.9): [number, number] => {
  const q = teleK(c, k);
  const cam = new THREE.PerspectiveCamera(q.fov, 1080 / 1920, 0.03, 200);
  cam.position.copy(q.pos);
  cam.lookAt(q.obj);
  cam.updateMatrixWorld();
  const p = new THREE.Vector3(...v).project(cam);
  return [((p.x + 1) / 2) * 1080, ((1 - p.y) / 2) * 1920];
};
/** Esquinas de una caja (centro de la base en `base`, girada `rot` en y). */
export const puntosCaja = (base: V3, w: number, h: number, d: number, rot = 0): V3[] => {
  const out: V3[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, h]) {
    const x = (sx * w) / 2;
    const z = (sz * d) / 2;
    out.push([base[0] + x * Math.cos(rot) + z * Math.sin(rot), base[1] + y, base[2] - x * Math.sin(rot) + z * Math.cos(rot)]);
  }
  return out;
};
/** Contorno del tío parado en `p` (con sombrero). */
export const puntosTio = (p: V3, alto = 2.55): V3[] => puntosCaja(p, 1.1, alto, 0.7);
